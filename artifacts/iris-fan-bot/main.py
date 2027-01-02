"""fromis_9 팬봇 (Iris 버전)

실행: python main.py <IRIS_URL>
예:  python main.py 127.0.0.1:3000
"""

import sys
import os
import json
import re
import threading
import random
import math
import time
from datetime import datetime, timezone, timedelta

try:
    from iris import Bot, ChatContext
except ImportError:
    raise SystemExit("irispy-client가 필요합니다: pip install irispy-client")

IRIS_URL = sys.argv[1] if len(sys.argv) > 1 else "127.0.0.1:3000"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "data.json")

ADMIN_USER_IDS = ["874728"]

# ---- 퀴즈 은행 ----
QUIZ_QUESTIONS = [
    ("fromis_9 데뷔일은? (YYYY-MM-DD)", "2018-01-24"),
    ("fromis_9 멤버 수는?", "9"),
    ("fromis_9 팬덤 이름은?", "플로버"),
]

SONG_QUIZ = [
    ("'두근두근'의 가수는?", "fromis_9"),
    ("'Feel Good'의 가수는?", "fromis_9"),
]

CHOSUNG_QUIZ = [
    ("ㅋㄹㅇㅅ (fromis_9 노래)", "크로스"),
]

# ---- 시공표 (칸당 하루 1회 +100 EXP) ----
# (시, 분, 코드)
TIMETABLE = [
    (1, 7, "새롬시"), (1, 22, "서연시"), (1, 24, "데뷔시"),
    (2, 22, "222"), (3, 20, "지원시"), (3, 33, "333"),
    (4, 17, "지헌시"), (4, 44, "444"), (5, 14, "채영시"),
    (5, 55, "555"), (6, 1, "나경시"), (9, 29, "하영시"),
    (11, 11, "1111"), (11, 23, "지선시"), (12, 27, "규리시"),
    (0, 0, "0000"), (21, 0, "약속시"),
]

# ---- 생일 (MM-DD -> 멤버) ----
BIRTHDAYS = {
    "01-07": "이새롬", "01-22": "이서연", "03-20": "박지원",
    "04-17": "백지헌", "05-14": "이채영", "06-01": "이나경",
    "09-29": "송하영", "11-23": "노지선", "12-27": "장규리",
}

# ---- 포지션 ----
POSITIONS = {
    '이새롬': '팀장, 리드댄서, 보컬, 래퍼, 비주얼',
    '송하영': '부리더, 리드보컬, 메인댄서',
    '장규리': '리드보컬',
    '박지원': '메인보컬',
    '노지선': '리드댄서, 서브보컬',
    '이서연': '메인래퍼, 보컬',
    '이채영': '메인댄서, 리드래퍼, 서브보컬',
    '이나경': '리드댄서, 서브보컬, 비주얼',
    '백지헌': '서브보컬, 막내',
}

# ---- 역사 (월/일 -> 사건) ----
HISTORY = [
    {"month": 11, "day": 30, "text": "유리구두 발매일 (2017)"},
    {"month": 1, "day": 24, "text": "fromis_9 데뷔 (To. Heart, 2018)"},
    {"month": 10, "day": 10, "text": "LOVE BOMB 발매 (From.9, 2018)"},
    {"month": 4, "day": 1, "text": "fromis_9 일본 데뷔 (2026)"},
]

# ---- 상수 ----
SPAM_WINDOW_SEC = 10
SPAM_MAX_MSG = 5
JOIN_LEAVE_DEDUP_SEC = 5
AUTO_BACKUP_MESSAGES = 100

# ---- 입퇴장 시스템 문구 (긴 것부터) ----
JOIN_LEAVE_VERBS = sorted([
    ("채팅방을 나갔습니다", "leave"),
    ("방을 나갔습니다", "leave"),
    ("초대되었습니다", "join"),
    ("강퇴되었습니다", "leave"),
    ("추방되었습니다", "leave"),
    ("참여했습니다", "join"),
    ("입장했습니다", "join"),
    ("퇴장했습니다", "leave"),
    ("들어왔습니다", "join"),
    ("나갔습니다", "leave"),
], key=lambda item: len(item[0]), reverse=True)


def kst_now():
    return datetime.now(timezone.utc) + timedelta(hours=9)


def kst_day():
    return kst_now().date().isoformat()


# ---- DB ----
def load_db():
    if os.path.exists(DB_PATH):
        try:
            with open(DB_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {
        "users": {},
        "banned": {},
        "joinLog": {},
        "messageCount": 0,
        "dailyQuizRooms": {},
        "dailyQuizScores": {},
        "wrongQuizRooms": {},
        "timetableReminded": {},
        "birthdayAnnouncedDate": None,
        "quizWrong": {},
        "streakDays": {},
        "lastStreakDate": {},
        "msgWindowStart": {},
        "msgWindowCount": {},
        "unmatchedJoinLeave": [],
        "joinLeaveRecent": {},
        "lastMonthAnnounced": "",
        "backup": None,
    }


def save_db(db):
    with open(DB_PATH, "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, indent=2)


db = load_db()
db_lock = threading.Lock()

bot = Bot(IRIS_URL)


# ---- 안전 접근 헬퍼 ----
def safe_uid(chat):
    try:
        return str(chat.sender.id)
    except Exception:
        return ""


def safe_name(chat):
    try:
        n = chat.sender.name
        return n if n else ""
    except Exception:
        return ""


def safe_text(chat):
    try:
        m = chat.message.msg
        return (m or "").strip() if isinstance(m, str) else str(m or "").strip()
    except Exception:
        return ""


def safe_room_id(chat):
    try:
        return str(chat.room.id)
    except Exception:
        return ""


def is_admin(user_id):
    return str(user_id) in ADMIN_USER_IDS


def level_of(exp):
    return int(math.floor(math.sqrt(exp / 100.0))) + 1


# ---- 사용자 ----
def get_user(uid):
    return db.setdefault("users", {}).get(uid)


def ensure_user(uid, name):
    if uid not in db.setdefault("users", {}):
        db["users"][uid] = {"name": name, "exp": 0, "level": 1}
    else:
        if name:
            db["users"][uid]["name"] = name
    db["users"][uid].setdefault("badges", [])
    db["users"][uid].setdefault("quizWrong", [])
    db["users"][uid].setdefault("streakDays", 0)
    db["users"][uid].setdefault("lastStreakDate", None)


# ---- 스팸 방지 (롤링 윈도우) ----
def spam_blocked(uid):
    now = time.time()
    start = db.setdefault("msgWindowStart", {}).get(uid)
    count = db.setdefault("msgWindowCount", {}).get(uid, 0)
    if start is None or now - start > SPAM_WINDOW_SEC:
        db["msgWindowStart"][uid] = now
        db["msgWindowCount"][uid] = 1
        return False
    if count + 1 > SPAM_MAX_MSG:
        db["msgWindowCount"][uid] = count + 1
        return True
    db["msgWindowCount"][uid] = count + 1
    return False


# ---- 출석 스트릭 ----
def update_streak(uid):
    today = kst_day()
    streaks = db.setdefault("streakDays", {})
    last_dates = db.setdefault("lastStreakDate", {})
    if last_dates.get(uid) == today:
        return streaks.get(uid, 0)
    try:
        prev = datetime.fromisoformat(last_dates[uid]).date() if last_dates.get(uid) else None
        if prev and (kst_now().date() - prev).days == 1:
            streaks[uid] = streaks.get(uid, 0) + 1
        else:
            streaks[uid] = 1
    except Exception:
        streaks[uid] = 1
    last_dates[uid] = today
    return streaks[uid]


# ---- 입퇴장 파싱 ----
def parse_join_leave(text):
    t = str(text or "").strip()
    if not t:
        return None
    core = re.sub(r"[.。]$", "", t).strip()
    if t != core and t != core + "." and t != core + "。":
        return None
    for verb, kind in JOIN_LEAVE_VERBS:
        if len(core) <= len(verb):
            continue
        if not core.endswith(verb):
            continue
        prefix = core[:len(core) - len(verb)].strip()
        m = re.match(r"^(.+)\s*님(?:이)?\s*$", prefix)
        if not m:
            continue
        names = []
        bad = False
        for part in re.split(r"[,、·]", m.group(1).strip()):
            n = re.sub(r"님\s*$", "", part.strip()).strip()
            if not n:
                bad = True
                break
            if n not in names:
                names.append(n)
        if bad or not names:
            continue
        return {"names": names, "kind": kind}
    return None


def looks_like_join_leave(text):
    t = str(text or "").strip()
    if not t:
        return False
    if not re.search(r"님이\s*.+[다요。.]$", t):
        return False
    for kw in ("들어", "나갔", "입장", "퇴장", "참여", "초대", "강퇴", "추방"):
        if kw in t:
            return True
    return False


def record_unmatched_join_leave(text):
    lst = db.setdefault("unmatchedJoinLeave", [])
    for e in lst:
        if e.get("text") == text:
            return
    lst.append({"text": text, "at": time.time()})
    if len(lst) > 50:
        del lst[:len(lst) - 50]


def handle_join_leave(chat, names, kind, silent=False, dedup=True):
    if not db.get("joinLog") or not isinstance(db.get("joinLog"), dict):
        db["joinLog"] = {}
    room = safe_room_id(chat)
    room_log = db["joinLog"].setdefault(room, {})
    recent = db.setdefault("joinLeaveRecent", {})
    now = time.time()
    for k in list(recent.keys()):
        if now - recent[k] > JOIN_LEAVE_DEDUP_SEC * 2:
            del recent[k]
    for name in names:
        if not name:
            continue
        key = "%s:%s:%s" % (room, name, kind)
        if dedup and recent.get(key) is not None and now - recent[key] <= JOIN_LEAVE_DEDUP_SEC:
            continue
        recent[key] = now
        rec = room_log.setdefault(name, {"joins": 0, "leaves": 0})
        if kind == "join":
            rec["joins"] = rec.get("joins", 0) + 1
            welcome = "\n🎉 처음 오셨네요! 환영합니다 🍀" if rec["joins"] == 1 else ""
            if not silent:
                chat.reply(
                    "👋 " + name + "님이 들어왔습니다 "
                    "(입장 " + str(rec["joins"]) + "회 · 퇴장 " + str(rec.get("leaves", 0)) + "회)"
                    + welcome
                )
        else:
            rec["leaves"] = rec.get("leaves", 0) + 1
            if not silent:
                chat.reply(
                    "👋 " + name + "님이 나갔습니다 "
                    "(입장 " + str(rec.get("joins", 0)) + "회 · 퇴장 " + str(rec["leaves"]) + "회)"
                )


# ---- 이벤트 ----
@bot.on_event("message")
def on_message(chat: ChatContext):
    global db
    with db_lock:
        text = safe_text(chat)
        if not text:
            return

        uid = safe_uid(chat)
        jl = parse_join_leave(text)

        # 밴된 사용자는 메시지를 무시하되 입퇴장 횟수는 집계합니다.
        if uid in db.get("banned", {}):
            if jl:
                handle_join_leave(chat, jl["names"], jl["kind"], True)
                save_db(db)
            return

        # 월간 TOP3 뱃지 (월 1회)
        announce_monthly_top(chat)

        # 입퇴장 시스템 메시지 감지 (가입 여부와 무관)
        if jl:
            handle_join_leave(chat, jl["names"], jl["kind"])
            save_db(db)
            return

        # 집계되지 않은 입퇴장 형태 후보를 수집합니다.
        if looks_like_join_leave(text):
            record_unmatched_join_leave(text)
            save_db(db)

        # 스팸 방지
        if spam_blocked(uid):
            return

        # 출석 스트릭 갱신 (가입된 사용자)
        if uid in db.get("users", {}):
            update_streak(uid)

        # 생일 자동 축하 (하루 1회)
        try_birthday_announce(chat)

        if text.startswith("!") or text.startswith("！"):
            handle_command(chat, text, uid)
        else:
            room = safe_room_id(chat)
            daily_wrong = False
            dq = db.setdefault("dailyQuizRooms", {}).get(room)
            if dq and dq.get("date") == kst_day():
                daily_result = handle_daily_quiz_answer(chat, text, dq, uid)
                if daily_result is True:
                    save_db(db)
                    return
                if daily_result == "wrong":
                    daily_wrong = True
            wq = db.setdefault("wrongQuizRooms", {}).get(room)
            if wq:
                if handle_wrong_quiz_answer(chat, text, wq, room):
                    save_db(db)
                    return
            if daily_wrong:
                handle_daily_quiz_wrong(chat, dq, uid)
                save_db(db)
                return
            record_activity(uid)

        # 메시지 카운트 + 자동 백업 (100메시지마다)
        db["messageCount"] = db.get("messageCount", 0) + 1
        maybe_auto_backup(chat)

        save_db(db)


def record_activity(uid):
    if uid not in db.get("users", {}):
        return
    db["users"][uid]["exp"] = db["users"][uid].get("exp", 0) + 2
    db["users"][uid]["level"] = level_of(db["users"][uid]["exp"])


# ---- 명령어 ----
def handle_command(chat, text, uid):
    body = text.lstrip("!！").strip()
    if not body:
        return
    parts = body.split()
    cmd = parts[0]
    args = parts[1:]

    if cmd in ("가입", "회원가입"):
        handle_signup(chat, uid)
    elif cmd in ("정보", "내정보"):
        handle_info(chat, uid)
    elif cmd == "레벨":
        handle_level(chat, uid)
    elif cmd in ("퀴즈", "노래퀴즈"):
        handle_quiz(chat, uid)
    elif cmd == "일일퀴즈":
        handle_daily_quiz(chat)
    elif cmd == "오답노트":
        handle_wrong_notes(chat, uid)
    elif cmd == "오답퀴즈":
        handle_wrong_quiz(chat, uid)
    elif cmd == "노래퀴즈2":
        handle_song_quiz(chat)
    elif cmd == "초성퀴즈":
        handle_chosung_quiz(chat)
    elif cmd == "시공표":
        handle_timetable(chat)
    elif cmd == "프로필" and args:
        handle_profile(chat, args[0])
    elif cmd == "멤버":
        handle_members(chat)
    elif cmd == "역사":
        handle_history(chat)
    elif cmd == "입퇴장":
        handle_join_leave_stats(chat, args[0] if args else None)
    elif cmd == "입퇴장미집계":
        handle_unmatched_join_leave(chat)
    elif cmd == "입퇴장미집계초기화":
        handle_unmatched_join_leave_clear(chat)
    elif cmd == "시간확인":
        handle_time_check(chat, uid)
    elif cmd == "출석":
        handle_attendance(chat, uid)
    elif cmd == "백업":
        handle_backup(chat)
    elif cmd == "사용법" or cmd in ("도움말", "명령어", "help"):
        handle_help(chat)
    elif cmd == "강퇴" and args:
        handle_kick(chat, args[0])
    elif cmd == "밴해제" and args:
        handle_unban(chat, args[0])
    elif cmd == "밴목록":
        handle_banlist(chat)
    else:
        chat.reply("알 수 없는 명령어예요: " + cmd)


# ---- 가입/정보 ----
def handle_signup(chat, uid):
    name = safe_name(chat)
    if uid in db.get("users", {}):
        chat.reply("이미 가입되어 있어요.")
        return
    ensure_user(uid, name)
    chat.reply("가입 완료! 환영합니다 " + (name or ""))
    # 신규 사용자 가이드
    chat.reply(
        "[ 신규 가이드 ]\n"
        "!정보 / !레벨 / !퀴즈 / !일일퀴즈 / !출석\n"
        "메시지를 보내면 EXP +2, 레벨이 오릅니다."
    )


def handle_info(chat, uid):
    user = get_user(uid)
    if not user:
        chat.reply("먼저 !가입 해 주세요.")
        return
    chat.reply(
        "[ 내 정보 ]\n"
        "이름: " + str(user.get("name")) + "\n"
        "EXP: " + str(user.get("exp", 0)) + "\n"
        "레벨: " + str(user.get("level", 1)) + "\n"
        "출석 스트릭: " + str(user.get("streakDays", 0)) + "일\n"
        "뱃지: " + (", ".join(user.get("badges", [])) or "없음")
    )


def handle_level(chat, uid):
    user = get_user(uid)
    if not user:
        chat.reply("먼저 !가입 해 주세요.")
        return
    exp = user.get("exp", 0)
    user["level"] = level_of(exp)
    chat.reply("Lv." + str(user["level"]) + " (EXP " + str(exp) + ")")


# ---- 퀴즈 ----
def handle_quiz(chat, uid):
    q, a = random.choice(QUIZ_QUESTIONS)
    chat.reply("[ 퀴즈 ] " + q + "\n답을 채팅으로 보내 주세요.")
    # 힌트 단계: 길이
    chat.reply("힌트1: 글자 수 " + str(len(a)))


def _start_quiz(chat, bank, label):
    q, a = random.choice(bank)
    room = safe_room_id(chat)
    db.setdefault("wrongQuizRooms", {})[room] = {"q": q, "a": a}
    save_db(db)
    chat.reply("[ %s ] %s" % (label, q))


def handle_song_quiz(chat):
    _start_quiz(chat, SONG_QUIZ, "노래퀴즈")


def handle_chosung_quiz(chat):
    _start_quiz(chat, CHOSUNG_QUIZ, "초성퀴즈")


# ---- 일일퀴즈 ----
def handle_daily_quiz(chat):
    room = safe_room_id(chat)
    dq = db.setdefault("dailyQuizRooms", {}).get(room)
    today = kst_day()
    if not dq or dq.get("date") != today:
        q, a = random.choice(QUIZ_QUESTIONS)
        dq = {"date": today, "q": q, "a": a, "answered": []}
        db["dailyQuizRooms"][room] = dq
        save_db(db)
    chat.reply("[ 일일퀴즈 ] " + dq["q"] + "\n오늘의 문제예요.")


def handle_daily_quiz_answer(chat, text, dq, uid):
    if uid in (dq.get("answered") or []):
        return False
    ans = text.strip()
    if ans == str(dq.get("a", "")).strip():
        dq.setdefault("answered", []).append(uid)
        db.setdefault("dailyQuizScores", {}).setdefault(uid, 0)
        db["dailyQuizScores"][uid] += 10
        if uid in db.get("users", {}):
            db["users"][uid]["exp"] = db["users"][uid].get("exp", 0) + 10
            db["users"][uid]["level"] = level_of(db["users"][uid]["exp"])
        chat.reply("정답! +10점")
        return True
    # 다른 퀴즈(오답퀴즈)가 이 답을 처리할 수 있게 넘깁니다.
    return "wrong"


def handle_daily_quiz_wrong(chat, dq, uid):
    # 오답 노트 저장 + 힌트
    db.setdefault("quizWrong", {}).setdefault(uid, [])
    db["quizWrong"][uid].append({"q": dq["q"], "a": dq["a"]})
    a = str(dq.get("a", ""))
    chat.reply("오답. 정답은 " + a + "\n힌트: 첫 글자 '" + (a[:1] or "?") + "'")


# ---- 오답노트 ----
def handle_wrong_notes(chat, uid):
    notes = db.setdefault("quizWrong", {}).get(uid, [])
    if not notes:
        chat.reply("오답 노트가 비어 있어요.")
        return
    lines = ["[ 오답 노트 ]"]
    for n in notes[-10:]:
        lines.append("· " + n["q"] + " → " + n["a"])
    chat.reply("\n".join(lines))


def handle_wrong_quiz(chat, uid):
    notes = db.setdefault("quizWrong", {}).get(uid, [])
    if not notes:
        chat.reply("복습할 문제가 없어요.")
        return
    entry = random.choice(notes)
    room = safe_room_id(chat)
    db.setdefault("wrongQuizRooms", {})[room] = {"q": entry["q"], "a": entry["a"]}
    save_db(db)
    chat.reply("[ 오답퀴즈 ] " + entry["q"])


def handle_wrong_quiz_answer(chat, text, wq, room):
    if text.strip() == str(wq.get("a", "")).strip():
        chat.reply("정답!")
        if room in db.get("wrongQuizRooms", {}):
            del db["wrongQuizRooms"][room]
        return True
    a = str(wq.get("a", ""))
    chat.reply("오답. 정답은 " + a + "\n힌트: 글자 수 " + str(len(a)))
    return True


# ---- 시공표 ----
def handle_timetable(chat):
    lines = ["[ 시공표 ]"]
    for h, m, member in TIMETABLE:
        lines.append("%02d:%02d - %s" % (h, m, member))
    chat.reply("\n".join(lines))


def handle_time_check(chat, uid):
    now = kst_now()
    cur = (now.hour, now.minute)
    matched = None
    for h, m, member in TIMETABLE:
        if (h, m) == cur:
            matched = member
            break
    if matched:
        # 칸당 하루 1회 +100 EXP
        key = "timetable:%s:%s:%s" % (kst_day(), uid, matched)
        reminded = db.setdefault("timetableReminded", {})
        if key not in reminded:
            reminded[key] = True
            if uid in db.get("users", {}):
                db["users"][uid]["exp"] = db["users"][uid].get("exp", 0) + 100
                db["users"][uid]["level"] = level_of(db["users"][uid]["exp"])
            chat.reply("시공표 적중! (%s) +100 EXP" % matched)
        else:
            chat.reply("이미 오늘 적중 처리되었습니다.")
    else:
        # 현재 시각과 가장 가까운 시공표 안내
        chat.reply(
            "시공표 불일치.\n현재 KST: %02d:%02d\n시공표: %s"
            % (now.hour, now.minute, ", ".join("%02d:%02d" % (h, m) for h, m, _ in TIMETABLE))
        )


# ---- 출석 ----
def handle_attendance(chat, uid):
    user = get_user(uid)
    if not user:
        chat.reply("먼저 !가입 해 주세요.")
        return
    streak = update_streak(uid)
    user["streakDays"] = streak
    chat.reply("출석 완료! 연속 %d일" % streak)


# ---- 월간 TOP3 뱃지 ----
def announce_monthly_top(chat):
    now = kst_now()
    key = "%04d-%02d" % (now.year, now.month)
    if db.get("lastMonthAnnounced") == key:
        return
    db["lastMonthAnnounced"] = key
    rows = []
    for uid, u in (db.get("users") or {}).items():
        if not isinstance(u, dict):
            continue
        rows.append({"id": uid, "name": u.get("name", ""), "exp": u.get("exp", 0) or 0})
    rows.sort(key=lambda r: -r["exp"])
    if len(rows) < 3:
        return
    lines = ["🏆 이번 달 EXP 상위 3명"]
    for i in range(3):
        lines.append("%d위. %s — %d EXP" % (i + 1, rows[i]["name"], rows[i]["exp"]))
        winner = (db.get("users") or {}).get(rows[i]["id"])
        if winner is not None:
            badges = winner.setdefault("badges", [])
            badge = "월간 TOP%d" % (i + 1)
            if badge not in badges:
                badges.append(badge)
    chat.reply("\n".join(lines))


# ---- 자동 백업 ----
def maybe_auto_backup(chat):
    if db.get("messageCount", 0) < AUTO_BACKUP_MESSAGES:
        return
    db["messageCount"] = 0
    auto_snap = {
        "users": db.get("users", {}),
        "banned": db.get("banned", {}),
        "joinLog": db.get("joinLog", {}),
        "dailyQuizRooms": db.get("dailyQuizRooms", {}),
        "dailyQuizScores": db.get("dailyQuizScores", {}),
        "wrongQuizRooms": db.get("wrongQuizRooms", {}),
        "quizWrong": db.get("quizWrong", {}),
        "streakDays": db.get("streakDays", {}),
        "lastStreakDate": db.get("lastStreakDate", {}),
        "unmatchedJoinLeave": db.get("unmatchedJoinLeave", []),
        "timetableReminded": db.get("timetableReminded", {}),
        "at": time.time(),
    }
    db["backup"] = json.dumps(auto_snap, ensure_ascii=False)
    chat.reply("💾 메시지가 100개 쌓였어요. 자동 백업을 저장했어요.")


# ---- 생일 자동 축하 ----
def try_birthday_announce(chat):
    today = kst_now().strftime("%m-%d")
    if today not in BIRTHDAYS:
        return
    if db.get("birthdayAnnouncedDate") == kst_day():
        return
    member = BIRTHDAYS[today]
    db["birthdayAnnouncedDate"] = kst_day()
    try:
        chat.reply("🎂 생일 축하합니다! " + member)
    except Exception:
        pass


# ---- 백업 ----
def handle_backup(chat):
    try:
        s = json.dumps(db, ensure_ascii=False)
        db["backup"] = s
        save_db(db)
        chat.reply("백업 완료 (JSON 문자열 저장).")
    except Exception as e:
        chat.reply("백업 실패: " + str(e))


# ---- 프로필/멤버/역사 ----
def handle_profile(chat, name):
    name = name.strip()
    pos = POSITIONS.get(name)
    bd = None
    for k, v in BIRTHDAYS.items():
        if v == name:
            bd = k
            break
    if not pos and not bd:
        chat.reply("알 수 없는 멤버예요: " + name)
        return
    lines = ["[ " + name + " ]"]
    if pos:
        lines.append("포지션: " + pos)
    if bd:
        lines.append("생일: " + bd)
    chat.reply("\n".join(lines))


def handle_members(chat):
    chat.reply("fromis_9 멤버 9인:\n" + ", ".join(POSITIONS.keys()))


def handle_history(chat):
    now = kst_now()
    m, d = now.month, now.day
    found = [h for h in HISTORY if h["month"] == m and h["day"] == d]
    if found:
        chat.reply("[ 오늘의 역사 ]\n" + "\n".join(h["text"] for h in found))
    else:
        chat.reply("오늘의 역사가 없어요.")


# ---- 도움말 ----
def handle_help(chat):
    chat.reply(
        "fromis_9 팬봇 (Iris)\n"
        "!가입 — 가입\n"
        "!정보 — 내 정보\n"
        "!레벨 — 레벨 확인\n"
        "!퀴즈 — 퀴즈\n"
        "!일일퀴즈 — 오늘의 문제\n"
        "!오답노트 — 틀린 문제\n"
        "!오답퀴즈 — 오답 복습\n"
        "!노래퀴즈2 — 노래 퀴즈\n"
        "!초성퀴즈 — 초성 퀴즈\n"
        "!시공표 — 시공표\n"
        "!시간확인 — 시공표 적중 확인\n"
        "!프로필 <이름> — 멤버 프로필\n"
        "!멤버 — 멤버 목록\n"
        "!역사 — 오늘의 역사\n"
        "!입퇴장 — 입장/퇴장 기록 (전체)\n"
        "!입퇴장 방 — 이 방의 입장/퇴장 기록\n"
        "!입퇴장미집계 — 집계되지 않은 후보 목록\n"
        "!입퇴장미집계초기화 — 후보 목록 비우기\n"
        "!출석 — 출석\n"
        "!백업 — 백업\n"
        "!강퇴 <번호> — 차단 + 강퇴 시도 (관리자)\n"
        "!밴해제 <번호> — 차단 해제 (관리자)\n"
        "!밴목록 — 차단 목록 (관리자)"
    )


# ---- 밴 ----
def handle_kick(chat, target):
    if not is_admin(safe_uid(chat)):
        chat.reply("관리자만 사용할 수 있어요.")
        return
    target = target.strip()
    if not target.isdigit():
        chat.reply("회원번호는 숫자여야 해요: " + target)
        return
    db.setdefault("banned", {})[target] = True
    save_db(db)
    chat.reply("🚫 " + target + " 님을 차단했어요.")

    # 실제 강퇴 시도
    try:
        import requests

        endpoint = getattr(chat.api, "_endpoint", None) or getattr(chat.api, "iris_endpoint", None)
        if not endpoint:
            raise RuntimeError("endpoint 정보 없음")
        url = str(endpoint).rstrip("/") + "/room/%s/kick" % safe_room_id(chat)
        r = requests.post(url, json={"user_id": int(target)}, timeout=5)
        if r.status_code < 300:
            chat.reply("강퇴 요청을 보냈습니다.")
        else:
            chat.reply("강퇴 API 응답: " + str(r.status_code) + " " + r.text[:200])
    except Exception as e:
        chat.reply(
            "이 Iris 서버에서는 실제 강퇴 API를 지원하지 않을 수 있어요.\n"
            "소프트 밴(메시지 무시)만 적용되었습니다.\n오류: " + str(e)
        )


def handle_unban(chat, target):
    if not is_admin(safe_uid(chat)):
        chat.reply("관리자만 사용할 수 있어요.")
        return
    target = target.strip()
    if target in db.get("banned", {}):
        del db["banned"][target]
        save_db(db)
        chat.reply("✅ " + target + " 님의 차단을 해제했어요.")
    else:
        chat.reply("차단 목록에 없어요.")


def handle_banlist(chat):
    if not is_admin(safe_uid(chat)):
        chat.reply("관리자만 사용할 수 있어요.")
        return
    banned = db.get("banned", {})
    if not banned:
        chat.reply("차단된 사용자가 없어요.")
        return
    ids = list(banned.keys())
    chat.reply("🚫 차단 목록 (" + str(len(ids)) + "명)\n· " + "\n· ".join(ids))


# ---- 입퇴장 통계 / 미집계 후보 ----
def handle_join_leave_stats(chat, scope=None):
    room = safe_room_id(chat)
    if scope in ("방", "room"):
        rooms = [room]
    else:
        rooms = list((db.get("joinLog") or {}).keys())
    agg = {}
    for r in rooms:
        rlog = (db.get("joinLog") or {}).get(r)
        if not isinstance(rlog, dict):
            continue
        for n, rec in rlog.items():
            if not isinstance(rec, dict):
                continue
            row = agg.setdefault(n, {"joins": 0, "leaves": 0})
            row["joins"] += rec.get("joins", 0) or 0
            row["leaves"] += rec.get("leaves", 0) or 0
    if not agg:
        chat.reply("아직 입장/퇴장 기록이 없어요.")
        return
    names = sorted(
        agg.keys(),
        key=lambda n: (-(agg[n]["joins"] + agg[n]["leaves"]), n),
    )
    title = (
        "[ 입장 / 퇴장 기록 (이 방) ]"
        if scope in ("방", "room")
        else "[ 입장 / 퇴장 기록 (전체) ]"
    )
    lines = [title]
    for i, n in enumerate(names[:20]):
        row = agg[n]
        lines.append(
            "%d위. %s — 입장 %d회 · 퇴장 %d회"
            % (i + 1, n, row["joins"], row["leaves"])
        )
    chat.reply("\n".join(lines))


def handle_unmatched_join_leave(chat):
    lst = db.get("unmatchedJoinLeave") or []
    if not lst:
        chat.reply("집계되지 않은 입장/퇴장 후보가 없어요.")
        return
    lines = ["[ 집계되지 않은 후보 ]"]
    for i, e in enumerate(lst[:30]):
        t = e if isinstance(e, str) else (e.get("text", "") if isinstance(e, dict) else "")
        lines.append("%d. %s" % (i + 1, t))
    chat.reply("\n".join(lines))


def handle_unmatched_join_leave_clear(chat):
    db["unmatchedJoinLeave"] = []
    chat.reply("집계되지 않은 후보 목록을 비웠어요.")


# ---- 입퇴장 (이벤트 + 시스템 메시지 파싱) ----
@bot.on_event("new_member")
def on_new_member(chat: ChatContext):
    global db
    with db_lock:
        name = safe_name(chat)
        uid = safe_uid(chat)
        banned = uid in db.get("banned", {})
        if name:
            handle_join_leave(chat, [name], "join", silent=banned)
        # 신규 사용자 가이드
        if not banned and uid not in db.get("users", {}):
            chat.reply("[ 안내 ] !가입 으로 가입해 보세요.")
        save_db(db)


@bot.on_event("del_member")
def on_del_member(chat: ChatContext):
    global db
    with db_lock:
        name = safe_name(chat)
        uid = safe_uid(chat)
        banned = uid in db.get("banned", {})
        if name:
            handle_join_leave(chat, [name], "leave", silent=banned)
        save_db(db)


if __name__ == "__main__":
    print("Iris 팬봇 시작:", IRIS_URL)
    bot.run()


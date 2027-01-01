"""fromis_9 팬봇 (Iris 버전)

실행: python main.py <IRIS_URL>
예:  python main.py 127.0.0.1:3000
"""

import sys
import os
import json
import threading
import random
import math
from datetime import datetime, timezone, timedelta

try:
    from iris import Bot, ChatContext
except ImportError:
    raise SystemExit("irispy-client가 필요합니다: pip install irispy-client")

IRIS_URL = sys.argv[1] if len(sys.argv) > 1 else "127.0.0.1:3000"
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DB_PATH = os.path.join(BASE_DIR, "data.json")

ADMIN_USER_IDS = ["874728"]

QUIZ_QUESTIONS = [
    ("fromis_9 데뷔일은? (YYYY-MM-DD)", "2018-01-24"),
    ("fromis_9 멤버 수는?", "9"),
    ("fromis_9 팬덤 이름은?", "플로버"),
]


def kst_day():
    return (datetime.now(timezone.utc) + timedelta(hours=9)).date().isoformat()


def load_db():
    if os.path.exists(DB_PATH):
        try:
            with open(DB_PATH, "r", encoding="utf-8") as f:
                return json.load(f)
        except Exception:
            pass
    return {
        "users": {},
        "links": {},
        "banned": {},
        "joinLog": {},
        "roomExp": {},
        "messageCount": 0,
        "dailyQuizRooms": {},
        "dailyQuizScores": {},
        "wrongQuizRooms": {},
    }


def save_db(db):
    with open(DB_PATH, "w", encoding="utf-8") as f:
        json.dump(db, f, ensure_ascii=False, indent=2)


db = load_db()
db_lock = threading.Lock()

bot = Bot(IRIS_URL)


def is_admin(user_id):
    return str(user_id) in ADMIN_USER_IDS


def uid_of(chat):
    return str(chat.sender.id)


@bot.on_event("message")
def on_message(chat: ChatContext):
    global db
    with db_lock:
        text = (getattr(chat.message, "msg", "") or "").strip()
        if not text:
            return

        # 차단된 사용자는 무시합니다 (입퇴장 횟수는 new_member/del_member에서 집계).
        if uid_of(chat) in db.get("banned", {}):
            return

        if text.startswith("!") or text.startswith("！"):
            handle_command(chat, text)
        else:
            room = str(chat.room.id)
            dq = db.setdefault("dailyQuizRooms", {}).get(room)
            if dq and dq.get("date") == kst_day():
                if handle_daily_quiz_answer(chat, text, dq):
                    save_db(db)
                    return
            wq = db.setdefault("wrongQuizRooms", {}).get(room)
            if wq:
                if handle_wrong_quiz_answer(chat, text, wq):
                    save_db(db)
                    return
            record_activity(chat)

        save_db(db)


def handle_command(chat, text):
    body = text.lstrip("!！").strip()
    if not body:
        return
    parts = body.split()
    cmd = parts[0]
    args = parts[1:]

    if cmd in ("가입", "회원가입"):
        handle_signup(chat)
    elif cmd in ("정보", "내정보"):
        handle_info(chat)
    elif cmd == "레벨":
        handle_level(chat)
    elif cmd in ("퀴즈", "노래퀴즈"):
        handle_quiz(chat)
    elif cmd == "일일퀴즈":
        handle_daily_quiz(chat)
    elif cmd == "오답노트":
        handle_wrong_notes(chat)
    elif cmd == "오답퀴즈":
        handle_wrong_quiz(chat)
    elif cmd == "강퇴" and args:
        handle_kick(chat, args[0])
    elif cmd == "밴해제" and args:
        handle_unban(chat, args[0])
    elif cmd == "밴목록":
        handle_banlist(chat)
    elif cmd in ("사용법", "도움말", "명령어", "help"):
        chat.reply(
            "fromis_9 팬봇 (Iris)\n"
            "!가입 — 가입\n"
            "!정보 — 내 정보\n"
            "!레벨 — 레벨 확인\n"
            "!퀴즈 — 퀴즈\n"
            "!강퇴 <번호> — 차단 + 강퇴 시도 (관리자)\n"
            "!밴해제 <번호> — 차단 해제 (관리자)\n"
            "!밴목록 — 차단 목록 (관리자)"
        )
    else:
        chat.reply("알 수 없는 명령어예요: " + cmd)


def handle_signup(chat):
    uid = uid_of(chat)
    if uid in db["users"]:
        chat.reply("이미 가입되어 있어요.")
        return
    db["users"][uid] = {"name": chat.sender.name, "exp": 0, "level": 1}
    db.setdefault("links", {})[uid] = uid
    chat.reply("가입 완료! 환영합니다 " + (chat.sender.name or ""))


def handle_info(chat):
    uid = uid_of(chat)
    user = db["users"].get(uid)
    if not user:
        chat.reply("먼저 !가입 해 주세요.")
        return
    chat.reply(
        "[ 내 정보 ]\n"
        "이름: " + str(user.get("name")) + "\n"
        "EXP: " + str(user.get("exp", 0)) + "\n"
        "레벨: " + str(user.get("level", 1))
    )


def handle_level(chat):
    uid = uid_of(chat)
    user = db["users"].get(uid)
    if not user:
        chat.reply("먼저 !가입 해 주세요.")
        return
    exp = user.get("exp", 0)
    level = int(math.floor(math.sqrt(exp / 100.0))) + 1
    user["level"] = level
    chat.reply("Lv." + str(level) + " (EXP " + str(exp) + ")")


def handle_quiz(chat):
    q, a = random.choice(QUIZ_QUESTIONS)
    chat.reply("[ 퀴즈 ] " + q + "\n답을 채팅으로 보내 주세요.")
    # 간단히 정답을 저장하지 않고 안내만 합니다.
    chat.reply("정답: " + a)


def handle_daily_quiz(chat):
    room = str(chat.room.id)
    dq = db.setdefault("dailyQuizRooms", {}).get(room)
    today = kst_day()
    if not dq or dq.get("date") != today:
        q, a = random.choice(QUIZ_QUESTIONS)
        dq = {"date": today, "q": q, "a": a, "answered": []}
        db["dailyQuizRooms"][room] = dq
        save_db(db)
    chat.reply("[ 일일퀴즈 ] " + dq["q"] + "\n오늘의 문제예요.")


def handle_daily_quiz_answer(chat, text, dq):
    uid = uid_of(chat)
    if uid in (dq.get("answered") or []):
        return False
    ans = text.strip()
    if ans == str(dq.get("a", "")).strip():
        dq.setdefault("answered", []).append(uid)
        db.setdefault("dailyQuizScores", {}).setdefault(uid, 0)
        db["dailyQuizScores"][uid] += 10
        chat.reply("정답! +10점")
        return True
    # 오답 노트에 저장
    db.setdefault("quizWrong", {}).setdefault(uid, [])
    db["quizWrong"][uid].append({"q": dq["q"], "a": dq["a"]})
    chat.reply("오답. 정답은 " + str(dq["a"]))
    return True


def handle_wrong_notes(chat):
    uid = uid_of(chat)
    notes = db.setdefault("quizWrong", {}).get(uid, [])
    if not notes:
        chat.reply("오답 노트가 비어 있어요.")
        return
    lines = ["[ 오답 노트 ]"]
    for n in notes[-10:]:
        lines.append("· " + n["q"] + " → " + n["a"])
    chat.reply("\n".join(lines))


def handle_wrong_quiz(chat):
    uid = uid_of(chat)
    notes = db.setdefault("quizWrong", {}).get(uid, [])
    if not notes:
        chat.reply("복습할 문제가 없어요.")
        return
    entry = random.choice(notes)
    room = str(chat.room.id)
    db.setdefault("wrongQuizRooms", {})[room] = {"q": entry["q"], "a": entry["a"]}
    save_db(db)
    chat.reply("[ 오답퀴즈 ] " + entry["q"])


def handle_wrong_quiz_answer(chat, text, wq):
    if text.strip() == str(wq.get("a", "")).strip():
        chat.reply("정답!")
        room = str(chat.room.id)
        if room in db.get("wrongQuizRooms", {}):
            del db["wrongQuizRooms"][room]
        return True
    chat.reply("오답. 정답은 " + str(wq.get("a")))
    return True


def handle_kick(chat, target):
    if not is_admin(chat.sender.id):
        chat.reply("관리자만 사용할 수 있어요.")
        return
    target = target.strip()
    db.setdefault("banned", {})[target] = True
    save_db(db)
    chat.reply("🚫 " + target + " 님을 차단했어요.")

    # 실제 강퇴 시도 (Iris 서버가 지원하는 경우).
    try:
        import requests

        endpoint = getattr(chat.api, "_endpoint", None) or getattr(chat.api, "iris_endpoint", None)
        if not endpoint:
            raise RuntimeError("endpoint 정보 없음")
        url = str(endpoint).rstrip("/") + "/room/%s/kick" % chat.room.id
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
    if not is_admin(chat.sender.id):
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
    if not is_admin(chat.sender.id):
        chat.reply("관리자만 사용할 수 있어요.")
        return
    banned = db.get("banned", {})
    if not banned:
        chat.reply("차단된 사용자가 없어요.")
        return
    ids = list(banned.keys())
    chat.reply("🚫 차단 목록 (" + str(len(ids)) + "명)\n· " + "\n· ".join(ids))


def record_activity(chat):
    uid = uid_of(chat)
    if uid not in db["users"]:
        return
    db["users"][uid]["exp"] = db["users"][uid].get("exp", 0) + 2
    db["users"][uid]["level"] = int(math.floor(math.sqrt(db["users"][uid]["exp"] / 100.0))) + 1


@bot.on_event("new_member")
def on_new_member(chat: ChatContext):
    global db
    with db_lock:
        name = chat.sender.name or ""
        room = str(chat.room.id)
        db.setdefault("joinLog", {}).setdefault(room, {}).setdefault(
            name, {"joins": 0, "leaves": 0}
        )
        db["joinLog"][room][name]["joins"] += 1
        if uid_of(chat) not in db.get("banned", {}):
            chat.reply("👋 " + name + "님이 들어왔습니다")
        save_db(db)


@bot.on_event("del_member")
def on_del_member(chat: ChatContext):
    global db
    with db_lock:
        name = chat.sender.name or ""
        room = str(chat.room.id)
        db.setdefault("joinLog", {}).setdefault(room, {}).setdefault(
            name, {"joins": 0, "leaves": 0}
        )
        db["joinLog"][room][name]["leaves"] += 1
        if uid_of(chat) not in db.get("banned", {}):
            chat.reply("👋 " + name + "님이 나갔습니다")
        save_db(db)


if __name__ == "__main__":
    print("Iris 팬봇 시작:", IRIS_URL)
    bot.run()

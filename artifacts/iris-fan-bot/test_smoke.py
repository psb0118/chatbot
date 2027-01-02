"""Smoke test for the Iris fan bot (no real Iris server required)."""

import os
import sys
import tempfile
import types
import unittest
from datetime import datetime, timezone

# Fake iris module so main.py can be imported without irispy-client.
iris_mod = types.ModuleType("iris")


class FakeBot:
    def __init__(self, url):
        self.url = url

    def on_event(self, name):
        def decorator(func):
            return func
        return decorator

    def run(self):
        pass


class FakeChatContext:
    pass


iris_mod.Bot = FakeBot
iris_mod.ChatContext = FakeChatContext
sys.modules["iris"] = iris_mod

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)

import main  # noqa: E402


class FakeChat:
    def __init__(self, uid="1", name="tester", room="1", text="hi", api=None):
        self.sender = types.SimpleNamespace(id=uid, name=name)
        self.message = types.SimpleNamespace(msg=text)
        self.room = types.SimpleNamespace(id=room)
        self.api = api if api is not None else types.SimpleNamespace()
        self.replies = []

    def reply(self, msg, room_id=None, thread_id=None):
        self.replies.append(msg)


class SmokeTests(unittest.TestCase):
    def setUp(self):
        fd, path = tempfile.mkstemp(suffix=".json")
        os.close(fd)
        os.remove(path)
        main.DB_PATH = path
        main.db = main.load_db()
        main.db_lock = __import__("threading").Lock()
        self._orig_timetable = main.TIMETABLE
        self._orig_kst_now = main.kst_now

    def tearDown(self):
        main.TIMETABLE = self._orig_timetable
        main.kst_now = self._orig_kst_now
        try:
            os.remove(main.DB_PATH)
        except OSError:
            pass

    def test_safe_access(self):
        chat = FakeChat(uid="42", name="alice", room="7", text="hello")
        self.assertEqual(main.safe_uid(chat), "42")
        self.assertEqual(main.safe_name(chat), "alice")
        self.assertEqual(main.safe_text(chat), "hello")
        self.assertEqual(main.safe_room_id(chat), "7")

    def test_safe_access_missing(self):
        chat = types.SimpleNamespace()
        self.assertEqual(main.safe_uid(chat), "")
        self.assertEqual(main.safe_name(chat), "")
        self.assertEqual(main.safe_text(chat), "")
        self.assertEqual(main.safe_room_id(chat), "")

    def test_level_formula(self):
        self.assertEqual(main.level_of(0), 1)
        self.assertEqual(main.level_of(100), 2)
        self.assertEqual(main.level_of(400), 3)

    def test_command_routing_help(self):
        chat = FakeChat(uid="874728")
        main.handle_command(chat, "!사용법", "874728")
        self.assertTrue(any("팬봇" in r for r in chat.replies))

    def test_kick_non_numeric(self):
        chat = FakeChat(uid="874728")
        main.handle_kick(chat, "abc")
        self.assertTrue(any("숫자여야" in r for r in chat.replies))

    def test_kick_admin_only(self):
        chat = FakeChat(uid="999")
        main.handle_kick(chat, "123")
        self.assertTrue(any("관리자만" in r for r in chat.replies))

    def test_daily_quiz_correct(self):
        chat = FakeChat(uid="874728", text="2018-01-24")
        dq = {"date": main.kst_day(), "q": "fromis_9 데뷔일은? (YYYY-MM-DD)", "a": "2018-01-24", "answered": []}
        main.db["users"] = {"874728": {"name": "t", "exp": 0, "level": 1, "badges": [], "quizWrong": [], "streakDays": 0, "lastStreakDate": None}}
        res = main.handle_daily_quiz_answer(chat, "2018-01-24", dq, "874728")
        self.assertTrue(res)
        self.assertIn("874728", dq["answered"])
        self.assertEqual(main.db["users"]["874728"]["exp"], 10)

    def test_daily_quiz_wrong(self):
        chat = FakeChat(uid="874728", text="wrong")
        dq = {"date": main.kst_day(), "q": "fromis_9 데뷔일은? (YYYY-MM-DD)", "a": "2018-01-24", "answered": []}
        main.db["users"] = {"874728": {"name": "t", "exp": 0, "level": 1, "badges": [], "quizWrong": [], "streakDays": 0, "lastStreakDate": None}}
        res = main.handle_daily_quiz_answer(chat, "wrong", dq, "874728")
        self.assertEqual(res, "wrong")
        self.assertFalse(main.db.get("quizWrong", {}).get("874728"))
        main.handle_daily_quiz_wrong(chat, dq, "874728")
        self.assertTrue(main.db["quizWrong"]["874728"])
        self.assertTrue(any("오답" in r for r in chat.replies))

    def test_daily_quiz_wrong_does_not_block_wrong_quiz(self):
        uid = "874728"
        room = "r1"
        main.db["users"] = {uid: {"name": "t", "exp": 0, "level": 1, "badges": [], "quizWrong": [], "streakDays": 0, "lastStreakDate": None}}
        main.db["dailyQuizRooms"] = {room: {"date": main.kst_day(), "q": "D", "a": "daily-answer", "answered": []}}
        main.db["wrongQuizRooms"] = {room: {"q": "W", "a": "wrong-answer"}}
        chat = FakeChat(uid=uid, name="t", room=room, text="wrong-answer")
        main.on_message(chat)
        self.assertTrue(any("정답!" in r for r in chat.replies))
        self.assertNotIn(room, main.db["wrongQuizRooms"])
        self.assertFalse(main.db.get("quizWrong", {}).get(uid))

    def test_daily_quiz_wrong_reply_without_wrong_quiz(self):
        uid = "874728"
        room = "r1"
        main.db["users"] = {uid: {"name": "t", "exp": 0, "level": 1, "badges": [], "quizWrong": [], "streakDays": 0, "lastStreakDate": None}}
        main.db["dailyQuizRooms"] = {room: {"date": main.kst_day(), "q": "D", "a": "daily-answer", "answered": []}}
        chat = FakeChat(uid=uid, name="t", room=room, text="nope")
        main.on_message(chat)
        self.assertTrue(any("오답. 정답은" in r for r in chat.replies))
        self.assertTrue(main.db["quizWrong"][uid])

    def test_daily_quiz_already_answered(self):
        dq = {"date": main.kst_day(), "q": "q", "a": "a", "answered": ["874728"]}
        chat = FakeChat(uid="874728")
        res = main.handle_daily_quiz_answer(chat, "a", dq, "874728")
        self.assertFalse(res)

    def test_banned_user_ignored(self):
        uid = "777"
        main.db["banned"] = {uid: True}
        main.db["messageCount"] = 0
        chat = FakeChat(uid=uid, text="hello")
        main.on_message(chat)
        self.assertEqual(chat.replies, [])
        self.assertEqual(main.db["messageCount"], 0)

    def test_timetable_match(self):
        now = main.kst_now()
        main.TIMETABLE = [(now.hour, now.minute, "m")]
        chat = FakeChat(uid="874728")
        main.db["users"] = {"874728": {"name": "t", "exp": 0, "level": 1, "badges": [], "quizWrong": [], "streakDays": 0, "lastStreakDate": None}}
        main.handle_time_check(chat, "874728")
        self.assertTrue(any("적중" in r for r in chat.replies))

    def test_timetable_per_slot_daily(self):
        main.TIMETABLE = [(1, 7, "slot1"), (3, 20, "slot2")]
        main.db["users"] = {"874728": {"name": "t", "exp": 0, "level": 1, "badges": [], "quizWrong": [], "streakDays": 0, "lastStreakDate": None}}
        main.kst_now = lambda: datetime(2027, 1, 2, 1, 7, tzinfo=timezone.utc)
        main.handle_time_check(FakeChat(uid="874728"), "874728")
        self.assertEqual(main.db["users"]["874728"]["exp"], 100)
        main.handle_time_check(FakeChat(uid="874728"), "874728")
        self.assertEqual(main.db["users"]["874728"]["exp"], 100)
        main.kst_now = lambda: datetime(2027, 1, 2, 3, 20, tzinfo=timezone.utc)
        chat = FakeChat(uid="874728")
        main.handle_time_check(chat, "874728")
        self.assertEqual(main.db["users"]["874728"]["exp"], 200)
        self.assertTrue(any("적중" in r for r in chat.replies))

    def test_profile(self):
        chat = FakeChat(uid="874728")
        main.handle_profile(chat, "박지원")
        self.assertTrue(any("메인보컬" in r for r in chat.replies))

    def test_members(self):
        chat = FakeChat(uid="874728")
        main.handle_members(chat)
        self.assertTrue(any("fromis_9 멤버" in r for r in chat.replies))

    def test_history(self):
        chat = FakeChat(uid="874728")
        main.handle_history(chat)
        self.assertTrue(len(chat.replies) == 1)

    def test_parse_join_leave(self):
        res = main.parse_join_leave("철수님이 들어왔습니다")
        self.assertEqual(res, {"names": ["철수"], "kind": "join"})
        res = main.parse_join_leave("철수님, 영희님이 나갔습니다.")
        self.assertEqual(res, {"names": ["철수", "영희"], "kind": "leave"})
        res = main.parse_join_leave("철수님이 초대되었습니다")
        self.assertEqual(res, {"names": ["철수"], "kind": "join"})
        self.assertIsNone(main.parse_join_leave("철수님이 밥을 먹었습니다"))
        self.assertIsNone(main.parse_join_leave("  "))

    def test_on_message_join_leave_parsed(self):
        room = "r1"
        main.on_message(FakeChat(uid="999", name="철수", room=room, text="철수님이 들어왔습니다"))
        self.assertEqual(main.db["joinLog"][room]["철수"]["joins"], 1)
        chat = FakeChat(uid="999", name="철수", room=room, text="철수님이 나갔습니다")
        main.on_message(chat)
        self.assertEqual(main.db["joinLog"][room]["철수"]["leaves"], 1)
        self.assertTrue(any("나갔습니다" in r for r in chat.replies))

    def test_banned_user_join_leave_counted_silently(self):
        uid = "777"
        room = "r1"
        main.db["banned"] = {uid: True}
        chat = FakeChat(uid=uid, name="영희", room=room, text="영희님이 들어왔습니다")
        main.on_message(chat)
        self.assertEqual(chat.replies, [])
        self.assertEqual(main.db["joinLog"][room]["영희"]["joins"], 1)

    def test_unmatched_join_leave_recorded(self):
        chat = FakeChat(uid="999", name="철수", room="r1", text="철수님이 방에 초대되었어요")
        main.on_message(chat)
        self.assertTrue(any("초대되었어요" in e["text"] for e in main.db["unmatchedJoinLeave"]))

    def test_join_leave_stats_commands(self):
        main.db["joinLog"] = {
            "r1": {"철수": {"joins": 2, "leaves": 1}, "영희": {"joins": 1, "leaves": 0}},
            "r2": {"철수": {"joins": 1, "leaves": 0}, "민수": {"joins": 3, "leaves": 2}},
        }
        chat = FakeChat(uid="874728", room="r1")
        main.handle_command(chat, "!입퇴장 방", "874728")
        self.assertTrue(any("(이 방)" in r for r in chat.replies))
        self.assertFalse(any("민수" in r for r in chat.replies))
        self.assertTrue(any("철수 — 입장 2회 · 퇴장 1회" in r for r in chat.replies))

        chat_all = FakeChat(uid="874728", room="r1")
        main.handle_command(chat_all, "!입퇴장", "874728")
        self.assertTrue(any("(전체)" in r for r in chat_all.replies))
        self.assertTrue(any("1위. 민수 — 입장 3회 · 퇴장 2회" in r for r in chat_all.replies))
        self.assertTrue(any("철수 — 입장 3회 · 퇴장 1회" in r for r in chat_all.replies))

    def test_unmatched_join_leave_commands(self):
        main.db["unmatchedJoinLeave"] = [{"text": "철수님이 방에 초대되었어요", "at": 0}]
        chat = FakeChat(uid="874728")
        main.handle_command(chat, "!입퇴장미집계", "874728")
        self.assertTrue(any("1. 철수님이 방에 초대되었어요" in r for r in chat.replies))
        main.handle_command(chat, "!입퇴장미집계초기화", "874728")
        self.assertEqual(main.db["unmatchedJoinLeave"], [])
        chat2 = FakeChat(uid="874728")
        main.handle_command(chat2, "!입퇴장미집계", "874728")
        self.assertTrue(any("후보가 없어요" in r for r in chat2.replies))

    def test_monthly_top3_badges(self):
        main.db["users"] = {
            "1": {"name": "A", "exp": 500, "level": 3, "badges": []},
            "2": {"name": "B", "exp": 400, "level": 3, "badges": []},
            "3": {"name": "C", "exp": 300, "level": 2, "badges": []},
            "4": {"name": "D", "exp": 100, "level": 2, "badges": []},
        }
        chat = FakeChat(uid="999", room="r1")
        main.announce_monthly_top(chat)
        self.assertTrue(any("🏆 이번 달 EXP 상위 3명" in r for r in chat.replies))
        self.assertTrue(any("1위. A — 500 EXP" in r for r in chat.replies))
        self.assertTrue(any("3위. C — 300 EXP" in r for r in chat.replies))
        self.assertIn("월간 TOP1", main.db["users"]["1"]["badges"])
        self.assertIn("월간 TOP2", main.db["users"]["2"]["badges"])
        self.assertIn("월간 TOP3", main.db["users"]["3"]["badges"])
        self.assertEqual(main.db["users"]["4"]["badges"], [])
        chat2 = FakeChat(uid="999", room="r1")
        main.announce_monthly_top(chat2)
        self.assertEqual(chat2.replies, [])

    def test_auto_backup_every_100_messages(self):
        main.db["messageCount"] = 99
        chat = FakeChat(uid="874728", name="t", room="r1", text="!사용법")
        main.on_message(chat)
        self.assertEqual(main.db["messageCount"], 0)
        self.assertIsInstance(main.db["backup"], str)
        snap = __import__("json").loads(main.db["backup"])
        self.assertIn("users", snap)
        self.assertIn("at", snap)
        self.assertTrue(any("자동 백업" in r for r in chat.replies))


if __name__ == "__main__":
    unittest.main()
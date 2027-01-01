"""Smoke test for the Iris fan bot (no real Iris server required)."""

import os
import sys
import tempfile
import types
import unittest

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

    def tearDown(self):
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


if __name__ == "__main__":
    unittest.main()
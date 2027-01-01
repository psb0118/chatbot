hour: 1, minute: 11 },
        { code: '222', hour: 2, minute: 22 },
        { code: '333', hour: 3, minute: 33 },
        { code: '444', hour: 4, minute: 44 },
        { code: '555', hour: 5, minute: 55 },
        { code: '데뷔시', hour: 1, minute: 24 },
        { code: '약속시', hour: 21, minute: 0 },
        { code: '0000', hour: 0, minute: 0 },
        { code: '1111', hour: 11, minute: 11 }
    ];

    // =========================================================
    // TIME FUNCTIONS
    // =========================================================

    function nowMs() {
        return new Date().getTime();
    }

    function pad2(n) {
        return n < 10 ? '0' + n : String(n);
    }

    function kstDay(ms) {
        var d = new Date((ms || nowMs()) + 9 * 3600000);

        return d.getUTCFullYear() + '-' +
            pad2(d.getUTCMonth() + 1) + '-' +
            pad2(d.getUTCDate());
    }

    function kstHourMinute(ms) {
        var d = new Date((ms || nowMs()) + 9 * 3600000);

        return {
            hour: d.getUTCHours(),
            minute: d.getUTCMinutes()
        };
    }

    // =========================================================
    // LEVEL
    // =========================================================

    function levelForExp(exp) {
        return Math.floor(
            Math.sqrt(Math.max(0, exp) / 100)
        ) + 1;
    }

    function expForLevel(level) {
        var step = Math.max(1, level) - 1;
        return 100 * step * step;
    }

    // =========================================================
    // USER IDENTITY
    // =========================================================

    function identityOf(msg) {
        var author = msg.author || {};
        var hash = author.hash;

        if (hash) {
            return 'h:' + hash;
        }

        return 'n:' + msg.room + ':' +
            (author.name || '알수없음');
    }

    function displayNameOf(msg) {
        var name = (msg.author && msg.author.name) || '알수없음';

        return String(name).replace(/^\s+|\s+$/g, '');
    }

    // =========================================================
    // UTILITIES
    // =========================================================

    function matchMember(text) {
        var raw = String(text || '')
            .replace(/\s/g, '')
            .toLowerCase();

        if (!raw) return null;

        var exact = null;
        var partial = [];

        for (var i = 0; i < MEMBERS.length; i++) {
            var flat = MEMBERS[i]
                .replace(/\s/g, '')
                .toLowerCase();

            if (flat === raw) {
                exact = MEMBERS[i];
            } else if (flat.indexOf(raw) >= 0) {
                partial.push(MEMBERS[i]);
            }
        }

        if (exact) return exact;
        if (partial.length === 1) return partial[0];

        return null;
    }

    function parseDateInput(text) {
        var raw = String(text || '').replace(/\s/g, '');

        var m = raw.match(
            /^(\d{4})[-./]?(\d{1,2})[-./]?(\d{1,2})$/
        );

        if (!m) return null;

        var year = Number(m[1]);
        var month = Number(m[2]);
        var day = Number(m[3]);

        if (month < 1 || month > 12 || day < 1 || day > 31) {
            return null;
        }

        var probe = new Date(Date.UTC(year, month - 1, day));

        if (
            probe.getUTCFullYear() !== year ||
            probe.getUTCMonth() + 1 !== month ||
            probe.getUTCDate() !== day
        ) {
            return null;
        }

        return year + '-' + pad2(month) + '-' + pad2(day);
    }

    function pick(list) {
        return list[Math.floor(Math.random() * list.length)];
    }

    function makeMemberId(db) {
        for (var attempt = 0; attempt < 300; attempt++) {
            var id = String(
                100000 + Math.floor(Math.random() * 900000)
            );

            if (!db.users[id]) return id;
        }

        var seq = 100000;

        while (db.users[String(seq)]) {
            seq++;
        }

        return String(seq);
    }

    // =========================================================
    // DATABASE
    // =========================================================

    function emptyDb() {
        return {
            version: 5,
            users: {},
            links: {},
            songQuizRooms: {},
            songQuizScores: {},
            memberQuizScores: {},
            chosungQuizScores: {},
            joinLog: {},
            unmatchedJoinLeave: [],
            roomExp: {},
            birthdayAnnouncedDate: '',
            wrongQuizRooms: {},
            timetableReminded: { date: '', slot: -1 },
            backup: null,
            settings: { expDailyCap: 0, expRoomCap: 0 },
            timeBypassActive: false,
            messageCount: 0,
            dailyQuizRooms: {},
            dailyQuizScores: {},
            lastMonthAnnounced: '',
            adminAlerts: [],
            banned: {}
        };
    }

    function loadDb() {
        var raw = null;

        try {
            if (Database.exists(CONFIG.DB_NAME)) {
                raw = Database.readObject(CONFIG.DB_NAME);
            }
        } catch (e) {
            Log.e('DB 읽기 실패: ' + e, false);
        }

        if (!raw || typeof raw !== 'object') {
            return emptyDb();
        }

        var db = emptyDb();

        db.version = raw.version || 5;

        db.users = raw.users &&
            typeof raw.users === 'object'
            ? raw.users
            : {};

        db.links = raw.links &&
            typeof raw.links === 'object'
            ? raw.links
            : {};

        db.songQuizRooms = raw.songQuizRooms &&
            typeof raw.songQuizRooms === 'object'
            ? raw.songQuizRooms
            : {};

        db.songQuizScores = raw.songQuizScores &&
            typeof raw.songQuizScores === 'object'
            ? raw.songQuizScores
            : {};

        // joinLog 마이그레이션: 예전 평면 구조 {name:{joins,leaves}} 는
        // '__all__' 방 아래로 옮깁니다.
        if (raw.joinLog && typeof raw.joinLog === 'object') {
            var migratedJoinLog = {};
            var hasOld = false;
            for (var jk in raw.joinLog) {
                if (!raw.joinLog.hasOwnProperty(jk)) continue;
                var jv = raw.joinLog[jk];
                if (jv && typeof jv === 'object' &&
                    (jv.joins !== undefined || jv.leaves !== undefined) &&
                    jv.joins !== undefined && typeof jv.joins === 'number') {
                    hasOld = true;
                    break;
                }
            }
            if (hasOld) {
                migratedJoinLog['__all__'] = raw.joinLog;
                db.joinLog = migratedJoinLog;
            } else {
                db.joinLog = raw.joinLog;
            }
        } else {
            db.joinLog = {};
        }

        db.memberQuizScores = raw.memberQuizScores &&
            typeof raw.memberQuizScores === 'object'
            ? raw.memberQuizScores
            : {};

        db.chosungQuizScores = raw.chosungQuizScores &&
            typeof raw.chosungQuizScores === 'object'
            ? raw.chosungQuizScores
            : {};

        db.unmatchedJoinLeave = raw.unmatchedJoinLeave &&
            Array.isArray(raw.unmatchedJoinLeave)
            ? raw.unmatchedJoinLeave
            : [];

        db.roomExp = raw.roomExp &&
            typeof raw.roomExp === 'object'
            ? raw.roomExp
            : {};

        db.birthdayAnnouncedDate = typeof raw.birthdayAnnouncedDate === 'string'
            ? raw.birthdayAnnouncedDate : '';

        db.wrongQuizRooms = raw.wrongQuizRooms && typeof raw.wrongQuizRooms === 'object'
            ? raw.wrongQuizRooms : {};

        if (raw.timetableReminded && typeof raw.timetableReminded === 'object') {
            db.timetableReminded = {
                date: typeof raw.timetableReminded.date === 'string' ? raw.timetableReminded.date : '',
                slot: typeof raw.timetableReminded.slot === 'number' ? raw.timetableReminded.slot : -1
            };
        } else {
            db.timetableReminded = { date: '', slot: -1 };
        }

        db.backup = (raw.backup && typeof raw.backup === 'object')
            ? raw.backup
            : null;

        if (raw.settings && typeof raw.settings === 'object') {
            db.settings = {
                expDailyCap: typeof raw.settings.expDailyCap === 'number'
                    ? raw.settings.expDailyCap : 0,
                expRoomCap: typeof raw.settings.expRoomCap === 'number'
                    ? raw.settings.expRoomCap : 0
            };
        } else {
            db.settings = { expDailyCap: 0, expRoomCap: 0 };
        }

        db.timeBypassActive = raw.timeBypassActive === true;

        db.messageCount = typeof raw.messageCount === 'number' ? raw.messageCount : 0;

        db.dailyQuizRooms = raw.dailyQuizRooms && typeof raw.dailyQuizRooms === 'object'
            ? raw.dailyQuizRooms : {};

        db.dailyQuizScores = raw.dailyQuizScores && typeof raw.dailyQuizScores === 'object'
            ? raw.dailyQuizScores : {};

        db.lastMonthAnnounced = typeof raw.lastMonthAnnounced === 'string'
            ? raw.lastMonthAnnounced : '';

        db.adminAlerts = Array.isArray(raw.adminAlerts) ? raw.adminAlerts : [];

        db.banned = raw.banned && typeof raw.banned === 'object' ? raw.banned : {};

        return db;
    }

    function saveDb(db) {
        try {
            Database.writeObject(CONFIG.DB_NAME, db);
            return true;
        } catch (e) {
            Log.e('DB 저장 실패: ' + e, false);
            return false;
        }
    }

    // =========================================================
    // MESSAGE
    // =========================================================

    function say(msg, text) {
        try {
            msg.reply(String(text));
        } catch (e) {
            Log.e('답장 실패: ' + e, false);
        }
    }

    // =========================================================
    // USER MANAGEMENT
    // =========================================================

    function currentUser(db, msg) {
        var id = db.links[identityOf(msg)];

        if (!id || !db.users[id]) {
            return null;
        }

        var u = db.users[id];
        if (typeof u.streakDays !== 'number') u.streakDays = 0;
        if (typeof u.lastStreakDate !== 'string') u.lastStreakDate = '';
        if (!Array.isArray(u.quizWrong)) u.quizWrong = [];
        if (!Array.isArray(u.badges)) u.badges = [];
        if (typeof u.msgWindowStart !== 'number') u.msgWindowStart = 0;
        if (typeof u.msgWindowCount !== 'number') u.msgWindowCount = 0;
        if (typeof u.expDate !== 'string') u.expDate = '';
        if (typeof u.expToday !== 'number') u.expToday = 0;

        return u;
    }

    function needUser(db, msg) {
        var user = currentUser(db, msg);

        if (!user) {
            say(msg, '아직 가입하지 않았어요.\n"!가입" 을 먼저 보내 주세요.');
            return null;
        }

        return user;
    }

    var CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

    function pruneCaches(db) {
        var now = nowMs();
        var cutoff = now - CACHE_TTL_MS;

        // 입퇴장 후보: 30일 지난 항목 제거 (문자열/객체 모두 지원)
        if (Array.isArray(db.unmatchedJoinLeave)) {
            var kept = [];
            for (var i = 0; i < db.unmatchedJoinLeave.length; i++) {
                var e = db.unmatchedJoinLeave[i];
                var at = (typeof e === 'object' && e) ? (e.at || 0) : now;
                if (at === 0 || at >= cutoff) kept.push(e);
            }
            db.unmatchedJoinLeave = kept;
        }

        // 오답 노트: 30일 지난 항목 제거
        for (var id in db.users || {}) {
            if (!db.users.hasOwnProperty(id)) continue;
            var u = db.users[id];
            if (!u || !Array.isArray(u.quizWrong)) continue;
            var kq = [];
            for (var q = 0; q < u.quizWrong.length; q++) {
                var w = u.quizWrong[q];
                var wat = (w && typeof w.at === 'number') ? w.at : now;
                if (wat >= cutoff) kq.push(w);
            }
            u.quizWrong = kq;
        }
    }

    function currentWeekKey() {
        var d = new Date(nowMs() + 9 * 3600000);
        var jan1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        var days = Math.floor((d.getTime() - jan1.getTime()) / 86400000);
        var week = Math.floor((days + jan1.getUTCDay()) / 7);
        return d.getUTCFullYear() + '-W' + week;
    }

    function announceMonthlyTop(db, msg) {
        var d = new Date(nowMs() + 9 * 3600000);
        var key = d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1);
        if (db.lastMonthAnnounced === key) return;
        db.lastMonthAnnounced = key;
        var rows = [];
        for (var id in db.users || {}) {
            if (!db.users.hasOwnProperty(id)) continue;
            var u = db.users[id];
            if (!u) continue;
            rows.push({ id: id, name: u.name, exp: u.totalExp || 0 });
        }
        rows.sort(function (a, b) { return b.exp - a.exp; });
        if (rows.length < 3) return;
        var lines = ['🏆 이번 달 EXP 상위 3명'];
        for (var i = 0; i < 3; i++) {
            lines.push((i + 1) + '위. ' + rows[i].name + ' — ' + rows[i].exp + ' EXP');
            var winner = db.users[rows[i].id];
            if (winner) {
                if (!Array.isArray(winner.badges)) winner.badges = [];
                var badgeName = '월간 TOP' + (i + 1);
                if (winner.badges.indexOf(badgeName) === -1) {
                    winner.badges.push(badgeName);
                }
            }
        }
        say(msg, lines.join('\n'));
    }

    function addExp(user, amount) {
        user.totalExp = Math.max(
            0,
            (user.totalExp || 0) + amount
        );
    }

    function recordActivity(db, msg) {
        var user = currentUser(db, msg);

        if (!user) return;

        var now = nowMs();

        if (
            now - (user.lastMessageAt || 0) <
            CONFIG.MESSAGE_COOLDOWN_MS
        ) {
 
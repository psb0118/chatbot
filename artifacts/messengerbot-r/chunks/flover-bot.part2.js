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
            version: 6,
            users: {},
            links: {},
            songQuizRooms: {},
            songQuizScores: {},
            memberQuizScores: {},
            chosungQuizScores: {},
            joinLog: {},
            joinEvents: [],
            unmatchedJoinLeave: [],
            roomExp: {},
            birthdayAnnounced: {},
            timetableReminded: {},
            backup: null,
            settings: { expDailyCap: 0, expRoomCap: 0 },
            timeBypassActive: false,
            messageCount: 0,
            dailyQuizRooms: {},
            dailyQuizScores: {},
            lastMonthAnnounced: {},
            adminAlerts: []
        };
    }

    function loadDb() {
        var raw = null;
        var loadFailed = false;

        try {
            if (Database.exists(CONFIG.DB_NAME)) {
                raw = Database.readObject(CONFIG.DB_NAME);
                if (!raw || typeof raw !== 'object') loadFailed = true;
            }
        } catch (e) {
            loadFailed = true;
            Log.e('DB 읽기 실패: ' + e, false);
        }

        if (!raw || typeof raw !== 'object') {
            var empty = emptyDb();
            // 읽기 오류 때 빈 DB로 원본을 덮어쓰지 않도록 표시합니다.
            if (loadFailed) empty._loadFailed = true;
            return empty;
        }

        var db = emptyDb();

        db.version = 6;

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

        db.joinEvents = Array.isArray(raw.joinEvents) ? raw.joinEvents : [];

        db.roomExp = raw.roomExp &&
            typeof raw.roomExp === 'object'
            ? raw.roomExp
            : {};

        db.birthdayAnnounced = raw.birthdayAnnounced &&
            typeof raw.birthdayAnnounced === 'object'
            ? raw.birthdayAnnounced
            : {};

        db.timetableReminded = raw.timetableReminded &&
            typeof raw.timetableReminded === 'object' &&
            !Array.isArray(raw.timetableReminded)
            ? raw.timetableReminded
            : {};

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

        db.lastMonthAnnounced = raw.lastMonthAnnounced &&
            typeof raw.lastMonthAnnounced === 'object' &&
            !Array.isArray(raw.lastMonthAnnounced)
            ? raw.lastMonthAnnounced
            : {};

        db.adminAlerts = Array.isArray(raw.adminAlerts) ? raw.adminAlerts : [];

        return db;
    }

    function saveDb(db) {
        if (db && db._loadFailed) {
            Log.e('DB 읽기 실패 상태라 저장을 막았습니다.', false);
            return false;
        }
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

        // 입퇴장 이벤트: 30일 지난 항목 제거
        if (Array.isArray(db.joinEvents)) {
            var keptEvents = [];
            for (var ei = 0; ei < db.joinEvents.length; ei++) {
                var ev = db.joinEvents[ei];
                if (ev && typeof ev.at === 'number' && ev.at >= cutoff) keptEvents.push(ev);
            }
            db.joinEvents = keptEvents.slice(-500);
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

    function currentMonthKey() {
        var d = new Date(nowMs() + 9 * 3600000);
        return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1);
    }

    function announceMonthlyTop(db, msg) {
        var key = currentMonthKey();
        var room = quizRoomKey(msg);
        if (!db.lastMonthAnnounced || typeof db.lastMonthAnnounced !== 'object')
            db.lastMonthAnnounced = {};
        if (db.lastMonthAnnounced[room] === key) return;
        var rows = [];
        for (var id in db.users || {}) {
            if (!db.users.hasOwnProperty(id)) continue;
            var u = db.users[id];
            if (!u) continue;
            var exp = u.expMonthKey === key ? (u.monthExp || 0) : 0;
            rows.push({ name: u.name, exp: exp });
        }
        rows.sort(function (a, b) { return b.exp - a.exp; });
        if (rows.length < 3 || rows[0].exp <= 0) return;
        db.lastMonthAnnounced[room] = key;
        var lines = ['🏆 이번 달 EXP 상위 3명'];
        for (var i = 0; i < 3; i++) {
            lines.push((i + 1) + '위. ' + rows[i].name + ' — ' + rows[i].exp + ' EXP');
        }
        say(msg, lines.join('\n'));
    }

    function addExp(user, amount) {
        user.totalExp = Math.max(
            0,
            (user.totalExp || 0) + amount
        );
        var mk = currentMonthKey();
        if (user.expMonthKey !== mk) {
            user.expMonthKey = mk;
            user.monthExp = 0;
        }
        user.monthExp = Math.max(0, (user.monthExp || 0) + amount);
    }

    function recordActivity(db, msg) {
        var user = currentUser(db, msg);

        if (!user) return;

        var now = nowMs();

        if (
            now - (user.lastMessageAt || 0) <
            CONFIG.MESSAGE_COOLDOWN_MS
        ) {
            return;
        }

        var cap = (db.settings && typeof db.settings.expDailyCap === 'number')
            ? db.settings.expDailyCap : 0;
        var roomCap = (db.settings && typeof db.settings.expRoomCap === 'number')
            ? db.settings.expRoomCap : 0;
        var day = kstDay(now);

        if (cap > 0) {
            if (user.expDate !== day) {
                user.expDate = day;
                user.expToday = 0;
            }
            if ((user.expToday || 0) + CONFIG.EXP_PER_MESSAGE > cap) {
                return;
            }
        }

        if (roomCap > 0) {
            if (!db.roomExp || typeof db.roomExp !== 'object') db.roomExp = {};
            var room = quizRoomKey(msg);
            if (!db.roomExp[room] || typeof db.roomExp[room] !== 'object')
                db.roomExp[room] = {};
            if (db.roomExp[room].date !== day) {
                db.roomExp[room] = { date: day, amount: 0 };
            }
            if (db.roomExp[room].amount + CONFIG.EXP_PER_MESSAGE > roomCap) {
                return;
            }
            db.roomExp[room].amount += CONFIG.EXP_PER_MESSAGE;
        }

        var today = day;
        if (user.lastStreakDate !== today) {
            var yesterday = kstDay(now - 86400000);
            if (user.lastStreakDate === yesterday) {
                user.streakDays = (user.streakDays || 0) + 1;
            } else {
                user.streakDays = 1;
            }
            user.lastStreakDate = today;
        }

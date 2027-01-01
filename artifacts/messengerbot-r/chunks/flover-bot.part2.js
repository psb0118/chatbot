            songQuizScores: {},
            memberQuizScores: {},
            chosungQuizScores: {},
            joinLog: {},
            unmatchedJoinLeave: [],
            roomExp: {},
            backup: null,
            settings: { expDailyCap: 0, expRoomCap: 0 },
            timeBypassActive: false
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

        return db.users[id];
    }

    function needUser(db, msg) {
        var user = currentUser(db, msg);

        if (!user) {
            say(msg, '아직 가입하지 않았어요.\n"!가입" 을 먼저 보내 주세요.');
            return null;
        }

        return user;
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

        user.lastMessageAt = now;
        addExp(user, CONFIG.EXP_PER_MESSAGE);
        if (cap > 0) {
            user.expToday = (user.expToday || 0) + CONFIG.EXP_PER_MESSAGE;
        }
    }

    // =========================================================
    // SIGN UP
    // =========================================================

    function handleSignUp(db, msg) {
        var identity = identityOf(msg);
        var linked = db.links[identity];

        if (linked && db.users[linked]) {
            say(
                msg,
                '🎉 이미 가입한 회원이에요 🍀\n👤 이름 : ' + db.users[linked].name +
                '\n🆔 회원번호 : ' + linked
            );
            return;
        }

        var name = displayNameOf(msg);

        if (!name || name === '알수없음') {
            say(msg, '닉네임을 읽을 수 없어요.');
            return;
        }

        if (name.length > CONFIG.NAME_MAX) {
            name = name.slice(0, CONFIG.NAME_MAX);
        }

        var id = makeMemberId(db);

        db.users[id] = {
            name: name,
            fav: '',
            since: '',
            totalExp: 0,
            lastMessageAt: 0,
            timeSlots: {}
        };

        db.links[identity] = id;

        saveDb(db);

        say(
            msg,
            '🎉 회원가입 완료 🍀\n👤 이름 : ' + name +
            '\n🆔 회원번호 : ' + id
        );
    }

    // =========================================================
    // LINK
    // =========================================================

    function handleLink(db, msg, args) {
        var code = String(args[0] || '')
            .replace(/[^0-9]/g, '');

        if (!code) {
            say(msg, '사용법: !연동 회원번호');
            return;
        }

        var user = db.users[code];

        if (!user) {
            say(msg, '해당 회원번호를 찾을 수 없어요.');
            return;
        }

        var identity = identityOf(msg);
        var linked = db.links[identity];

        if (linked && linked !== code && db.users[linked]) {
            say(msg, '이미 다른 회원번호로 연결되어 있어요.');
            return;
        }

        db.links[identity] = code;

        saveDb(db);

        say(
            msg,
            '🔗 연동 완료 🍀\n👤 이름 : ' + user.name +
            '\n🆔 회원번호 : ' + code
        );
    }

    // =========================================================
    // INFO
    // =========================================================

    function handleInfo(db, msg) {
        var user = needUser(db, msg);

        if (!user) return;

        var id = db.links[identityOf(msg)];

        say(
            msg,
            '👤 내 정보\n' +
            '👤 이름 : ' + user.name +
            '\n🆔 회원번호 : ' + id +
            '\n💖 최애 : ' + (user.fav || '없음') +
            '\n🗓️ 입덕 : ' + (user.since || '없음') +
            '\n📈 레벨 : Lv.' + levelForExp(user.totalExp) +
            '\n📈 EXP : ' + user.totalExp +
            '\n⬆️ 다음 레벨까지 ' + Math.max(0, expForLevel(levelForExp(user.totalExp) + 1) - (user.totalExp || 0)) + ' EXP' +
            '\n💬 채팅 +2 EXP (1초 쿨다운) · 시공표 +100 EXP'
        );
    }

    // =========================================================
    // FAVORITE
    // =========================================================

    function handleFav(db, msg) {
        var user = needUser(db, msg);

        if (!user) return;

        say(
            msg,
            user.fav
                ? '💖 내 최애 : ' + user.fav
                : '아직 최애를 등록하지 않았어요.\n!최애등록 멤버'
        );
    }

    function handleSetFav(db, msg, args) {
        var user = needUser(db, msg);

        if (!user) return;

        var text = args.join(' ');
        var member = matchMember(text);

        if (!member) {
            say(
                msg,
                '멤버를 찾을 수 없어요.\n' +
                MEMBERS.join(', ')
            );
            return;
        }

        user.fav = member;

        saveDb(db);

        say(msg, '😍 최애를 ' + member + ' 님으로 등록했어요!');
    }

    // =========================================================
    // DEBUT DATE
    // =========================================================

    function handleSince(db, msg) {

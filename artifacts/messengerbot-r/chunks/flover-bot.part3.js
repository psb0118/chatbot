ntinue;
                if (db.users[bid].name === rows[i].name) {
                    if (!Array.isArray(db.users[bid].badges)) db.users[bid].badges = [];
                    var badgeName = '월간 TOP' + (i + 1);
                    if (db.users[bid].badges.indexOf(badgeName) === -1) {
                        db.users[bid].badges.push(badgeName);
                    }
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
            return;
        }

        // 도배 방지: 10초 안에 8개 이상 메시지면 EXP를 주지 않습니다.
        if (!Array.isArray(user.recentMsgs)) user.recentMsgs = [];
        var floodCutoff = now - 10000;
        var keptMsgs = [];
        for (var fi = 0; fi < user.recentMsgs.length; fi++) {
            if (user.recentMsgs[fi] >= floodCutoff) keptMsgs.push(user.recentMsgs[fi]);
        }
        user.recentMsgs = keptMsgs;
        if (user.recentMsgs.length >= 8) {
            user.lastMessageAt = now;
            return;
        }
        user.recentMsgs.push(now);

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
            timeSlots: {},
            streakDays: 0,
            lastStreakDate: '',
            quizWrong: [],
            badges: [],
            recentMsgs: []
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
            '\n🔥 연속 출석 ' + (user.streakDays || 0) + '일' +
            '\n🏅 뱃지 : ' + ((user.badges && user.badges.length) ? user.badges.join(', ') : '없음') +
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
        var user = needUser(db, msg);

        if (!user) return;

        say(
            msg,
            user.since
                ? '🗓️ 입덕일 : ' + user.since
                : '아직 입덕일을 등록하지 않았어요.'
        );
    }

    function handleSetSince(db, msg, args) {
        var user = needUser(db, msg);

        if (!user) return;

        var day = parseDateInput(args.join(' '));

        if (!day) {
            say(msg, '사용법: !입덕등록 2021-05-04');
            return;
        }

        user.since = day;

        saveDb(db);

        say(msg, '🗓️ 입덕일을 ' + day + ' 로 저장했어요!');
    }

    // =========================================================
    // RENAME
    // =========================================================

    function handleRename(db, msg, args) {
        var user = needUser(db, msg);

        if (!user) return;

        var name = args.join(' ')
            .replace(/^\s+|\s+$/g, '');

        if (!name) {
            say(msg, '사용법: !이름변경 이름');
            return;
        }

        if (name.length > CONFIG.NAME_MAX) {
            say(msg, '이름은 ' + CONFIG.NAME_MAX + '자 이내로 정해 주세요.');
            return;
        }

        var before = user.name;

        user.name = name;

        saveDb(db);

        say(msg, '🆔 이름을 ' + before + ' → ' + name + ' 으로 바꿨어요!');
    }

    // =========================================================
    // SONG RECOMMENDATION
    // =========================================================

    function handleRecommend(db, msg) {
        if (SONGS.length === 0) {
            say(msg, '추천곡 목록이 비어 있어요.');
            return;
        }

        var song = pick(SONGS);

        say(
            msg,
            '🎵 오늘의 추천곡\n' +
            song.title +
            ' — fromis_9\n' +
            '💿 ' + song.album
        );
    }

    // =========================================================
    // TIMETABLE
    // =========================================================

    function timeText(slot) {
        return pad2(slot.hour) + ':' + pad2(slot.minute);
    }

    function findSlot(text) {
        var raw = String(text || '').replace(/\s/g, '');

        for (var i = 0; i < TIMETABLE.length; i++) {
            if (TIMETABLE[i].code === raw) {
                return TIMETABLE[i];
            }
        }

        return null;
    }

    function isTimeBypassAdmin(db, msg) {
        var linkedId = db.links[identityOf(msg)];
        if (!linkedId || !db.users[linkedId]) return false;

        var admins = CONFIG.ADMIN_USER_IDS || [];

        for (var i = 0; i < admins.length; i++) {
            var adminId = String(admins[i] || '').replace(/\s/g, '');

            if (adminId && adminId === String(linkedId)) {
                return true;
            }
        }

        return false;
    }

    function handleTimeBypass(db, msg) {
        if (!isTimeBypassAdmin(db, msg)) {
            return;
        }

        if (db.timeBypassActive) {
            db.timeBypassActive = false;
            saveDb(db);
            say(
                msg,
                '🔓 무력화가 해제되었어요.\n' +
                '이제 모든 가입 회원이 원래 명령어와 시공표를 사용할 수 있어요.'
            );
            return;
        }

        db.timeBypassActive = true;
        saveDb(db);

        say(
            msg,
            '🔒 무력화가 활성화되었어요.\n' +
            '관리자를 제외한 모든 회원의 명령어와 시공표가 정지됩니다.\n' +
            '이 상태는 관리자가 다시 !무력화를 입력할 때까지 유지돼요.'
        );
    }

    function claimSlot(db, msg, slot) {
        var now = nowMs();
        var hm = kstHourMinute(now);

        if (!db.timeBypassActive && (
            hm.hour !== slot.hour ||
            hm.minute !== slot.minute
        )) {
            say(
                msg,
                '⏰ 지금은 ' + pad2(hm.hour) + ':' + pad2(hm.minute) + ' (KST) 이에요.\n' +
                slot.code + ' 시공표는 ' + timeText(slot) + ' 에만 적중해요.'
            );
            return;
        }

        var user = currentUser(db, msg);

        if (!user) {
            say(msg, '시공표는 가입한 회원만 이용할 수 있어요.');
            return;
        }

        var today = kstDay(now);
        if (!user.timeSlots) user.timeSlots = {};
        if (user.timeSlots[slot.code] === today) {
            say(msg, '⏳ 〈' + slot.code + '〉 은 오늘 이미 받았어요. 내일 다시 만나요 🍀');
            return;
        }

        user.timeSlots[slot.code] = today;
        addExp(user, CONFIG.TIMETABLE_EXP);
        saveDb(db);

        say(
            msg,
            '⏳ 시공표 적중!\n' +
            slot.code +
            ' +' + CONFIG.TIMETABLE_EXP + ' EXP\n' +
            '📈 Lv.' + levelForExp(user.totalExp) +
            ' · ' + user.totalExp + ' EXP'
        );
    }

    function handleTimetable(msg) {
        var lines = [
            '[ 시공표 ]',
            '한국 시간 기준 · 칸마다 하루 한 번',
            '적립 EXP: ' + CONFIG.TIMETABLE_EXP
        ];

        for (var i = 0; i < TIMETABLE.length; i++) {
            lines.push(
                '· ' + TIMETABLE[i].code +
                ' — ' + timeText(TIMETABLE[i])
            );
        }

        say(msg, lines.join('\n'));
    }

    function handleTimeCheck(msg) {
        var now = nowMs();
        say(msg,
            '[ 시간 확인 ]\n' +
            '현재 KST: ' + formatKst(now) + '\n' +
            '폰 시간대가 한국(UTC+9)이 아니면 시공표가 어긋날 수 있어요.'
        );
    }

    // =========================================================
    // LEVEL
    // =========================================================

    // =========================================================
    // JOIN / LEAVE (입장 / 퇴장)
    // =========================================================

    // 카카오톡 시스템 알림의 정확한 문구 (긴 것부터 정렬).
    var JOIN_LEAVE_VERBS = [
        { v: '채팅방을 나갔습니다', kind: 'leave' },
        { v: '방을 나갔습니다', kind: 'leave' },
        { v: '초대되었습니다', kind: 'join' },
        { v: '강퇴되었습니다', kind: '
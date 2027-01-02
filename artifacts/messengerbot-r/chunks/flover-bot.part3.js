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
        var linked = linkedUserId(db, msg);

        if (linked === false) {
            say(msg, '같은 닉네임으로 연결된 기존 계정이 여러 개 있어요. 중복 가입을 막기 위해 가입을 중단했어요. 기존 회원번호로 !연동을 진행해 주세요.');
            return;
        }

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
            quizWrong: []
        };

        db.links[identity] = id;
        rememberIdentityAliases(db, msg, id);

        if (!saveDb(db)) {
            say(msg, '회원가입 정보 저장에 실패했어요. 잠시 후 다시 !가입을 시도해 주세요.');
            return;
        }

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
        if (isConfiguredAdminId(code) && !isTrustedAdminIdentity(db, msg, code)) {
            say(msg, '관리자 계정은 기존에 등록된 기기에서만 연동할 수 있어요.');
            return;
        }
        var linked = linkedUserId(db, msg);
        var changed = !!(linked && linked !== code && db.users[linked]);

        db.links[identity] = code;
        rememberIdentityAliases(db, msg, code);

        if (!saveDb(db)) {
            say(msg, '회원 연동 정보 저장에 실패했어요. 잠시 후 다시 !연동을 시도해 주세요.');
            return;
        }

        say(
            msg,
            (changed ? '기존 연결을 새 회원번호로 바꿨어요.\n' : '') +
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

        var id = linkedUserId(db, msg);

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
        if (!saveOrNotify(db, msg)) return;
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
        if (!saveOrNotify(db, msg)) return;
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
        var oldIdentity = identityOf(msg);
        var oldId = linkedUserId(db, msg);

        user.name = name;

        // hash가 없는 구버전 앱에서도 이름 변경 뒤 같은 계정으로 이어지게 합니다.
        if (!(msg.author && msg.author.hash) && oldId) {
            var newIdentity = 'n:' + msg.room + ':' + name;
            if (oldIdentity !== newIdentity) {
                delete db.links[oldIdentity];
                db.links[newIdentity] = oldId;
            }
        }

        if (!saveOrNotify(db, msg)) return;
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

    function slotHour12(slot) {
        var h = slot.hour % 12;
        return h === 0 ? 12 : h;
    }

    function slotPeriod(slot) {
        return slot.hour < 12 ? 'AM' : 'PM';
    }

    function slotTimeText(slot, period) {
        return (period || slotPeriod(slot)) + ' ' +
            pad2(slotHour12(slot)) + ':' + pad2(slot.minute);
    }

    function slotBothText(slot) {
        return 'AM ' + pad2(slotHour12(slot)) + ':' + pad2(slot.minute) +
            ' / PM ' + pad2(slotHour12(slot)) + ':' + pad2(slot.minute);
    }

    function slotOccurrenceHour(slot, period) {
        var h12 = slotHour12(slot);
        var base = h12 === 12 ? 0 : h12;
        return period === 'PM' ? base + 12 : base;
    }

    function timeText(slot) {
        return slotBothText(slot);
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

    function isConfiguredAdminId(id) {
        var admins = CONFIG.ADMIN_USER_IDS || [];
        for (var i = 0; i < admins.length; i++) {
            if (String(admins[i] || '').replace(/\s/g, '') === String(id)) return true;
        }
        return false;
    }

    function isTrustedAdminIdentity(db, msg, adminId) {
        var identity = identityOf(msg);
        var keys = CONFIG.ADMIN_IDENTITY_KEYS || [];
        for (var i = 0; i < keys.length; i++) {
            if (String(keys[i] || '') === identity) return true;
        }
        var pins = db.adminIdentityPins && db.adminIdentityPins[String(adminId)];
        return Array.isArray(pins) && pins.indexOf(identity) >= 0;
    }

    function isTimeBypassAdmin(db, msg) {
        var linkedId = linkedUserId(db, msg);
        if (!linkedId || !db.users[linkedId] || !isConfiguredAdminId(linkedId)) return false;
        return isTrustedAdminIdentity(db, msg, linkedId);
    }

    function requireAdmin(db, msg) {
        if (isTimeBypassAdmin(db, msg)) return true;
        say(msg, '관리자만 사용할 수 있어요.');
        return false;
    }

    function handleTimeBypass(db, msg) {
        if (!requireAdmin(db, msg)) {
            return;
        }

        if (db.timeBypassActive) {
            db.timeBypassActive = false;
            if (!saveOrNotify(db, msg)) { db.timeBypassActive = true; return; }
            say(
                msg,
                '🔓 무력화가 해제되었어요.\n' +
                '이제 모든 가입 회원이 원래 명령어와 시공표를 사용할 수 있어요.'
            );
            return;
        }

        db.timeBypassActive = true;
        if (!saveOrNotify(db, msg)) { db.timeBypassActive = false; return; }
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
        var period = hm.hour < 12 ? 'AM' : 'PM';
        var expectedHour = slotOccurrenceHour(slot, period);

        if (!db.timeBypassActive && (
            hm.hour !== expectedHour ||
            hm.minute !== slot.minute
        )) {
            var nowHour12 = hm.hour % 12;
            if (nowHour12 === 0) nowHour12 = 12;
            say(
                msg,
                '⏰ 지금은 ' + period + ' ' + pad2(nowHour12) + ':' + pad2(hm.minute) + ' (KST) 이에요.\n' +
                slot.code + ' 시공표는 ' + slotBothText(slot) + ' 에 적중해요.'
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
        var rec = user.timeSlots[slot.code];

        // 예전에는 날짜 문자열만 저장했습니다. 오늘 기록이면 원래 시간대만 인정합니다.
        if (typeof rec === 'string') {
            if (rec === today) {

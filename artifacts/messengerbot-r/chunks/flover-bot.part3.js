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
        { v: '강퇴되었습니다', kind: 'leave' },
        { v: '추방되었습니다', kind: 'leave' },
        { v: '참여했습니다', kind: 'join' },
        { v: '입장했습니다', kind: 'join' },
        { v: '퇴장했습니다', kind: 'leave' },
        { v: '들어왔습니다', kind: 'join' },
        { v: '나갔습니다', kind: 'leave' }
    ].sort(function (a, b) { return b.v.length - a.v.length; });

    function parseJoinLeave(text) {
        var t = String(text || '').trim();
        if (!t) return null;

        // 마침표 하나만 허용합니다.
        var core = t.replace(/[.。]$/, '').trim();
        if (t !== core && t !== core + '.' && t !== core + '。') return null;

        for (var i = 0; i < JOIN_LEAVE_VERBS.length; i++) {
            var item = JOIN_LEAVE_VERBS[i];
            var v = item.v;
            if (core.length <= v.length) continue;
            if (core.slice(-v.length) !== v) continue;

            var nameMatch = core.slice(0, core.length - v.length).trim()
                .match(/^(.+)\s*님(?:이)?\s*$/);
            if (!nameMatch) continue;

            var names = [];
            var bad = false;
            var parts = nameMatch[1].trim().split(/[,、·]/);
            for (var p = 0; p < parts.length; p++) {
                var n = parts[p].trim().replace(/님\s*$/, '').trim();
                if (!n) { bad = true; break; }
                if (names.indexOf(n) < 0) names.push(n);
            }
            if (bad || names.length === 0) continue;

            return { names: names, kind: item.kind };
        }

        return null;
    }

    function looksLikeJoinLeave(text) {
        var t = String(text || '').trim();
        if (!t) return false;
        if (t.indexOf('님이') < 0) return false;
        var keywords = ['들어', '나갔', '입장', '퇴장', '참여', '초대', '강퇴', '추방', '방'];
        for (var i = 0; i < keywords.length; i++) {
            if (t.indexOf(keywords[i]) >= 0) return true;
        }
        return false;
    }

    function recordUnmatchedJoinLeave(db, text) {
        if (!db.unmatchedJoinLeave || !Array.isArray(db.unmatchedJoinLeave))
            db.unmatchedJoinLeave = [];
        if (db.unmatchedJoinLeave.indexOf(text) >= 0) return;
        db.unmatchedJoinLeave.push(text);
        if (db.unmatchedJoinLeave.length > 50) {
            db.unmatchedJoinLeave = db.unmatchedJoinLeave.slice(-50);
        }
    }


    function handleJoinLeave(db, msg, names, kind) {
        if (!db.joinLog || typeof db.joinLog !== 'object') db.joinLog = {};
        var room = quizRoomKey(msg);
        if (!db.joinLog[room] || typeof db.joinLog[room] !== 'object')
            db.joinLog[room] = {};
        var roomLog = db.joinLog[room];

        for (var i = 0; i < names.length; i++) {
            var name = names[i];

            if (!roomLog[name]) roomLog[name] = { joins: 0, leaves: 0 };
            var rec = roomLog[name];

            if (kind === 'join') {
                rec.joins = (rec.joins || 0) + 1;

                say(
                    msg,
                    '👋 ' + name + '님이 들어왔습니다 ' +
                    '(입장 ' + rec.joins + '회 · 퇴장 ' + (rec.leaves || 0) + '회)'
                );
            } else {
                rec.leaves = (rec.leaves || 0) + 1;

                say(
                    msg,
                    '👋 ' + name + '님이 나갔습니다 ' +
                    '(입장 ' + (rec.joins || 0) + '회 · 퇴장 ' + rec.leaves + '회)'
                );
            }
        }
    }

    function handleJoinLeaveStats(db, msg, scope) {
        var room = quizRoomKey(msg);
        var rooms = [];
        if (scope === '방' || scope === 'room') {
            rooms = [room];
        } else {
            for (var r in db.joinLog || {}) {
                if (db.joinLog.hasOwnProperty(r)) rooms.push(r);
            }
        }

        // 이름별로 집계합니다.
        var agg = {};
        for (var ri = 0; ri < rooms.length; ri++) {
            var rlog = (db.joinLog || {})[rooms[ri]];
            if (!rlog || typeof rlog !== 'object') continue;
            for (var n in rlog) {
                if (!rlog.hasOwnProperty(n)) continue;
                var rec = rlog[n];
                if (!agg[n]) agg[n] = { joins: 0, leaves: 0 };
                agg[n].joins += (rec.joins || 0);
                agg[n].leaves += (rec.leaves || 0);
            }
        }

        var names = [];
        for (var nk in agg) {
            if (agg.hasOwnProperty(nk)) names.push(nk);
        }

        if (names.length === 0) {
            say(msg, '아직 입장/퇴장 기록이 없어요.');
            return;
        }

        names.sort(function (a, b) {
            var ta = (agg[a].joins || 0) + (agg[a].leaves || 0);
            var tb = (agg[b].joins || 0) + (agg[b].leaves || 0);
            if (tb !== ta) return tb - ta;
            return a < b ? -1 : (a > b ? 1 : 0);
        });

        var title = (scope === '방' || scope === 'room')
            ? '[ 입장 / 퇴장 기록 (이 방) ]'
            : '[ 입장 / 퇴장 기록 (전체) ]';
        var lines = [title];

        for (var i = 0; i < names.length && i < 20; i++) {
            var r = agg[names[i]];
            lines.push(
                (i + 1) + '위. ' + names[i] +
                ' — 입장 ' + (r.joins || 0) + '회 · 퇴장 ' + (r.leaves || 0) + '회'
            );
        }

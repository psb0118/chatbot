            return;
        }

        rec[period] = true;
        user.timeSlots[slot.code] = rec;
        addExp(user, CONFIG.TIMETABLE_EXP);
        saveDb(db);

        say(
            msg,
            '⏳ 시공표 적중! (' + slotTimeText(slot, period) + ')\n' +
            slot.code +
            ' +' + CONFIG.TIMETABLE_EXP + ' EXP\n' +
            '📈 Lv.' + levelForExp(user.totalExp) +
            ' · ' + user.totalExp + ' EXP'
        );
    }

    function handleTimetable(msg) {
        var lines = [
            '[ 시공표 ]',
            '한국 시간 기준 · AM/PM 각각 하루 한 번',
            '적립 EXP: ' + CONFIG.TIMETABLE_EXP
        ];

        for (var i = 0; i < TIMETABLE.length; i++) {
            lines.push(
                '· ' + TIMETABLE[i].code +
                ' — ' + slotBothText(TIMETABLE[i])
            );
        }

        say(msg, lines.join('\n'));
    }

    function handleTimeCheck(msg) {
        var now = nowMs();
        var hm = kstHourMinute(now);
        var period = hm.hour < 12 ? 'AM' : 'PM';
        var h12 = hm.hour % 12;
        if (h12 === 0) h12 = 12;
        say(msg,
            '[ 시간 확인 ]\n' +
            '현재 KST: ' + formatKst(now) + ' (' + period + ' ' + pad2(h12) + ':' + pad2(hm.minute) + ')\n' +
            '시공표는 한국 시간(UTC+9) 기준 AM/PM에 맞춰 동작해요.'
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
        { v: '채팅방을 나가셨습니다', kind: 'leave' },
        { v: '방을 나갔습니다', kind: 'leave' },
        { v: '방을 나가셨습니다', kind: 'leave' },
        { v: '강퇴되었습니다', kind: 'leave' },
        { v: '강퇴하셨습니다', kind: 'leave' },
        { v: '내보내졌습니다', kind: 'leave' },
        { v: '내보냈습니다', kind: 'leave' },
        { v: '추방되었습니다', kind: 'leave' },
        { v: '추방했습니다', kind: 'leave' },
        { v: '초대되었습니다', kind: 'join' },
        { v: '초대받았습니다', kind: 'join' },
        { v: '초대했습니다', kind: 'join' },
        { v: '초대하셨습니다', kind: 'join' },
        { v: '참여했습니다', kind: 'join' },
        { v: '참여하셨습니다', kind: 'join' },
        { v: '입장했습니다', kind: 'join' },
        { v: '입장하셨습니다', kind: 'join' },
        { v: '퇴장했습니다', kind: 'leave' },
        { v: '퇴장하셨습니다', kind: 'leave' },
        { v: '들어왔습니다', kind: 'join' },
        { v: '들어오셨습니다', kind: 'join' },
        { v: '나갔습니다', kind: 'leave' },
        { v: '나가셨습니다', kind: 'leave' }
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

            var prefix = core.slice(0, core.length - v.length).trim();
            // "방장님이 OO님을 내보냈습니다"처럼 행동한 사람이 앞에 있으면 대상만 남깁니다.
            var actor = prefix.match(/^.+님이\s+(.+)$/);
            if (actor) prefix = actor[1].trim();

            var nameMatch = prefix.match(/^(.+?)\s*님(?:이|을|를|에게|께)?\s*$/);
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
        // 문장 끝이어야 하고, '님'과 동사 꼬리가 있어야 합니다.
        if (!/님(?:이|을|를|에게|께)?\s*.+[다요。.!]$/.test(t)) return false;
        var keywords = ['들어', '나가', '입장', '퇴장', '참여', '초대', '강퇴', '추방', '내보'];
        for (var i = 0; i < keywords.length; i++) {
            if (t.indexOf(keywords[i]) >= 0) return true;
        }
        return false;
    }

    function recordUnmatchedJoinLeave(db, text) {
        if (!db.unmatchedJoinLeave || !Array.isArray(db.unmatchedJoinLeave))
            db.unmatchedJoinLeave = [];
        for (var i = 0; i < db.unmatchedJoinLeave.length; i++) {
            var e = db.unmatchedJoinLeave[i];
            var t = (typeof e === 'string') ? e : (e && e.text);
            if (t === text) return;
        }
        db.unmatchedJoinLeave.push({ text: text, at: nowMs() });
        if (db.unmatchedJoinLeave.length > 50) {
            db.unmatchedJoinLeave = db.unmatchedJoinLeave.slice(-50);
        }
    }

    function unmatchedText(e) {
        return (typeof e === 'string') ? e : (e && e.text) || '';
    }


    function handleJoinLeave(db, msg, names, kind) {
        if (!db.joinLog || typeof db.joinLog !== 'object') db.joinLog = {};
        var room = quizRoomKey(msg);
        if (!db.joinLog[room] || typeof db.joinLog[room] !== 'object')
            db.joinLog[room] = {};
        var roomLog = db.joinLog[room];

        if (!Array.isArray(db.joinEvents)) db.joinEvents = [];
        var eventAt = nowMs();

        for (var i = 0; i < names.length; i++) {
            var name = names[i];

            if (!roomLog[name]) roomLog[name] = { joins: 0, leaves: 0 };
            var rec = roomLog[name];

            db.joinEvents.push({
                at: eventAt,
                room: room,
                name: name,
                kind: kind
            });

            if (kind === 'join') {
                rec.joins = (rec.joins || 0) + 1;

                var welcome = rec.joins === 1
                    ? '\n🎉 처음 오셨네요! 환영합니다 🍀'
                    : '';

                say(
                    msg,
                    '👋 ' + name + '님이 들어왔습니다 ' +
                    '(입장 ' + rec.joins + '회 · 퇴장 ' + (rec.leaves || 0) + '회)' +
                    welcome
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

        if (db.joinEvents.length > 500) {
            db.joinEvents = db.joinEvents.slice(-500);
        }
    }

    function handleJoinLeaveStats(db, msg, scope) {
        var room = quizRoomKey(msg);
        var onlyRoom = (scope === '방' || scope === 'room');
        var rooms = [];
        if (onlyRoom) {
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

        var events = [];
        var allEvents = Array.isArray(db.joinEvents) ? db.joinEvents : [];
        for (var ei = allEvents.length - 1; ei >= 0 && events.length < 15; ei--) {
            var ev = allEvents[ei];
            if (!ev || !ev.name) continue;
            if (onlyRoom && ev.room !== room) continue;
            events.push(ev);
        }

        if (names.length === 0 && events.length === 0) {
            say(msg, '아직 입장/퇴장 기록이 없어요.');
            return;
        }

        names.sort(function (a, b) {
            var ta = (agg[a].joins || 0) + (agg[a].leaves || 0);
            var tb = (agg[b].joins || 0) + (agg[b].leaves || 0);
            if (tb !== ta) return tb - ta;
            return a < b ? -1 : (a > b ? 1 : 0);
        });

        var title = onlyRoom
            ? '[ 입장 / 퇴장 기록 (이 방) ]'
            : '[ 입장 / 퇴장 기록 (전체) ]';
        var lines = [title];
        if (names.length === 0) lines.push('아직 집계된 입장/퇴장 횟수가 없어요.');

        for (var i = 0; i < names.length && i < 20; i++) {
            var r = agg[names[i]];
            lines.push(
                (i + 1) + '위. ' + names[i] +
                ' — 입장 ' + (r.joins || 0) + '회 · 퇴장 ' + (r.leaves || 0) + '회'
            );
        }

        if (events.length > 0) {
            lines.push('');
            lines.push('[ 최근 입퇴장 ]');
            for (var e = 0; e < events.length; e++) {
                var item = events[e];
                lines.push('· ' + formatKst(item.at) + ' ' +
                    (item.kind === 'join' ? '입장' : '퇴장') + ' ' + item.name +
                    (onlyRoom ? '' : ' · ' + item.room));
            }
        }

        say(msg, lines.join('\n'));
    }

    function handleUnmatchedJoinLeave(db, msg) {
        var list = db.unmatchedJoinLeave || [];
        if (list.length === 0) {
            say(msg, '집계되지 않은 입장/퇴장 후보가 없어요.');
            return;
        }
        var lines = ['[ 집계되지 않은 후보 ]'];
        for (var i = 0; i < list.length && i < 30; i++) {
            lines.push((i + 1) + '. ' + unmatchedText(list[i]));
        }
        say(msg, lines.join('\n'));
    }

    function handleUnmatchedJoinLeaveClear(db, msg) {
        db.unmatchedJoinLeave = [];
        say(msg, '집계되지 않은 후보 목록을 비웠어요.');
    }

    function handleAdminCheck(db, msg) {
        var identity = identityOf(msg);
        var linkedId = db.links[identity];
        var isAdmin = isTimeBypassAdmin(db, msg);
        var lines = ['[ 관리자 확인 ]'];
        lines.push('현재 계정: ' + (linkedId || '미가입'));
        lines.push('관리자 여부: ' + (isAdmin ? '예' : '아니오'));
        lines.push('등록된 관리자 수: ' + ((CONFIG.ADMIN_USER_IDS || []).length));
        if (!isAdmin) {
            lines.push('!정보 로 회원번호를 확인한 뒤 ADMIN_USER_IDS 배열에 추가하세요.');
        }
        var alerts = db.adminAlerts || [];
        if (alerts.length > 0) {
            lines.push('');
            lines.push('[ 최근 알림 ]');
            for (var ai = Math.max(0, alerts.length - 5); ai < alerts.length; ai++) {
                lines.push('· ' + alerts[ai]);
            }
        }
        say(msg, lines.join('\n'));
    }

    function handleBackup(db, msg) {
        var snapshot = {
            version: db.version,
            users: db.users,
            links: db.links,
            songQuizRooms: db.songQuizRooms,
            songQuizScores: db.songQuizScores,
            memberQuizScores: db.memberQuizScores,
            chosungQuizScores: db.chosungQuizScores,
            joinLog: db.joinLog,
            joinEvents: db.joinEvents,
            unmatchedJoinLeave: db.unmatchedJoinLeave,
            roomExp: db.roomExp,
            birthdayAnnounced: db.birthdayAnnounced,
            timetableReminded: db.timetableReminded,
            settings: db.settings,
            timeBypassActive: db.timeBypassActive,
            messageCount: db.messageCount,
            dailyQuizRooms: db.dailyQuizRooms,
            dailyQuizScores: db.dailyQuizScores,
            lastMonthAnnounced: db.lastMonthAnnounced,
            adminAlerts: db.adminAlerts
        };
        db.backup = { at: nowMs(), json: JSON.stringify(snapshot) };
        saveDb(db);
        say(msg, '데이터를 백업했어요.\n백업 시각: ' + formatKst(db.backup.at));
    }

    function handleRestore(db, msg) {
        if (!db.backup || typeof db.backup.json !== 'string') {
            say(msg, '복원할 백업이 없어요. 먼저 !백업 을 실행해 주세요.');
            return;
        }
        var d;
        try { d = JSON.parse(db.backup.json); } catch (e) { say(msg, '백업 데이터가 손상되었어요.'); return; }
        db.users = d.users || {};
        db.links = d.links || {};
        db.songQuizRooms = d.songQuizRooms || {};
        db.songQuizScores = d.songQuizScores || {};
        db.memberQuizScores = d.memberQuizScores || {};
        db.chosungQuizScores = d.chosungQuizScores || {};
        db.joinLog = d.joinLog || {};
        db.joinEvents = Array.isArray(d.joinEvents) ? d.joinEvents : [];
        db.unmatchedJoinLeave = Array.isArray(d.unmatchedJoinLeave) ? d.unmatchedJoinLeave : [];
        db.roomExp = d.roomExp || {};
        db.birthdayAnnounced = d.birthdayAnnounced || {};
        db.timetableReminded = d.timetableReminded || {};
        db.settings = d.settings || db.settings;
        db.timeBypassActive = d.timeBypassActive === true;
        db.messageCount = typeof d.messageCount === 'number' ? d.messageCount : 0;
        db.dailyQuizRooms = d.dailyQuizRooms || {};
        db.dailyQuizScores = d.dailyQuizScores || {};
        db.lastMonthAnnounced = d.lastMonthAnnounced && typeof d.lastMonthAnnounced === 'object'
            ? d.lastMonthAnnounced : {};
        db.adminAlerts = Array.isArray(d.adminAlerts) ? d.adminAlerts : [];
        saveDb(db);
        say(msg, '백업 데이터를 복원했어요.\n백업 시각: ' + formatKst(db.backup.at));
    }

    function handleBackupInfo(db, msg) {
        if (!db.backup || typeof db.backup.json !== 'string') {
            say(msg, '백업이 없어요. !백업 으로 생성해 주세요.');
            return;
        }
        say(msg, '백업 시각: ' + formatKst(db.backup.at));
    }

    function handleCap(db, msg, args) {
        if (!db.settings || typeof db.settings !== 'object')
            db.settings = { expDailyCap: 0, expRoomCap: 0 };
        var sub = args[0];
        var n = parseInt(args[1], 10);
        if (sub === '일일') {
            if (isNaN(n) || n < 0) { say(msg, '사용법: !상한 일일 <숫자>'); return; }
            db.settings.expDailyCap = n;
            say(msg, '일일 EXP 상한을 ' + (n === 0 ? '해제' : n + ' EXP') + '로 설정했어요.');
        } else if (sub === '방') {
            if (isNaN(n) || n < 0) { say(msg, '사용법: !상한 방 <숫자>'); return; }
            db.settings.expRoomCap = n;
            say(msg, '방 EXP 상한을 ' + (n === 0 ? '해제' : n + ' EXP') + '로 설정했어요.');
        } else if (sub === '상태') {
            say(msg,
                '[ EXP 상한 ]\n' +

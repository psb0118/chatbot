    function looksLikeJoinLeave(text) {
        var t = String(text || '').trim();
        if (!t) return false;
        // 문장 끝이어야 하고, '님이'와 동사 꼬리가 있어야 합니다.
        if (!/님이\s*.+[다요。.]$/.test(t)) return false;
        var keywords = ['들어', '나갔', '입장', '퇴장', '참여', '초대', '강퇴', '추방'];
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
            lines.push((i + 1) + '. ' + list[i]);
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
        var isAdmin = !!(linkedId && (CONFIG.ADMIN_USER_IDS || []).indexOf(linkedId) >= 0);
        var lines = ['[ 관리자 확인 ]'];
        lines.push('현재 계정: ' + (linkedId || '미가입'));
        lines.push('관리자 여부: ' + (isAdmin ? '예' : '아니오'));
        lines.push('등록된 관리자 수: ' + ((CONFIG.ADMIN_USER_IDS || []).length));
        if (!isAdmin) {
            lines.push('!정보 로 회원번호를 확인한 뒤 ADMIN_USER_IDS 배열에 추가하세요.');
        }
        say(msg, lines.join('\n'));
    }

    function handleBackup(db, msg) {
        var snapshot = {
            users: db.users,
            links: db.links,
            songQuizRooms: db.songQuizRooms,
            songQuizScores: db.songQuizScores,
            memberQuizScores: db.memberQuizScores,
            chosungQuizScores: db.chosungQuizScores,
            joinLog: db.joinLog,
            unmatchedJoinLeave: db.unmatchedJoinLeave,
            settings: db.settings,
            timeBypassActive: db.timeBypassActive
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
        db.unmatchedJoinLeave = d.unmatchedJoinLeave || [];
        db.settings = d.settings || db.settings;
        db.timeBypassActive = d.timeBypassActive === true;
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
                '일일: ' + (db.settings.expDailyCap || 0) + '\n' +
                '방: ' + (db.settings.expRoomCap || 0) + '\n' +
                '0이면 해제입니다.'
            );
        } else {
            say(msg, '사용법: !상한 일일/방 <숫자> 또는 !상한 상태');
        }
    }

    function formatKst(ms) {
        var d = new Date((ms || 0) + 9 * 3600000);
        return d.getUTCFullYear() + '-' +
            pad2(d.getUTCMonth() + 1) + '-' +
            pad2(d.getUTCDate()) + ' ' +
            pad2(d.getUTCHours()) + ':' + pad2(d.getUTCMinutes());
    }

    function handleFavRanking(db, msg) {
        var counts = {};
        for (var id in db.users) {
            if (!db.users.hasOwnProperty(id)) continue;
            var u = db.users[id];
            if (!u || !u.fav) continue;
            counts[u.fav] = (counts[u.fav] || 0) + 1;
        }
        var names = [];
        for (var n in counts) {
            if (counts.hasOwnProperty(n)) names.push(n);
        }
        if (names.length === 0) {
            say(msg, '아직 최애를 등록한 회원이 없어요.');
            return;
        }
        names.sort(function (a, b) {
            if (counts[b] !== counts[a]) return counts[b] - counts[a];
            return a < b ? -1 : (a > b ? 1 : 0);
        });
        var lines = ['[ 최애 순위 ]'];
        for (var i = 0; i < names.length && i < 10; i++) {
            lines.push((i + 1) + '위. ' + names[i] + ' — ' + counts[names[i]] + '명');
        }
        say(msg, lines.join('\n'));
    }

    function handleRoomStats(db, msg) {
        var room = quizRoomKey(msg);
        var totalExp = 0;
        var userCount = 0;
        for (var id in db.users) {
            if (!db.users.hasOwnProperty(id)) continue;
            totalExp += (db.users[id].totalExp || 0);
            userCount++;
        }
        var joinCount = 0;
        var leaveCount = 0;
        var log = db.joinLog || {};
        for (var r in log) {
            if (!log.hasOwnProperty(r)) continue;
            var rlog = log[r];
            for (var n in rlog) {
                if (!rlog.hasOwnProperty(n)) continue;
                joinCount += (rlog[n].joins || 0);
                leaveCount += (rlog[n].leaves || 0);
            }
        }
        var favCounts = {};
        for (var id2 in db.users) {
            if (!db.users.hasOwnProperty(id2)) continue;
            var u2 = db.users[id2];
            if (u2 && u2.fav) favCounts[u2.fav] = (favCounts[u2.fav] || 0) + 1;
        }
        var topFav = '';
        var topFavCount = 0;
        for (var f in favCounts) {
            if (favCounts[f] > topFavCount) { topFav = f; topFavCount = favCounts[f]; }
        }
        var lines = ['[ 방/전체 통계 ]'];
        lines.push('회원 수: ' + userCount);
        lines.push('총 EXP: ' + totalExp);
        lines.push('입장: ' + joinCount + '회 · 퇴장: ' + leaveCount + '회');
        if (topFav) lines.push('최다 최애: ' + topFav + ' (' + topFavCount + '명)');
        say(msg, lines.join('\n'));
    }

    function handleQuizWrongNotes(db, msg) {
        var user = needUser(db, msg);
        if (!user) return;
        var list = user.quizWrong || [];
        if (list.length === 0) {
            say(msg, '오답 노트가 비어 있어요.');
            return;
        }
        var lines = ['[ 오답 노트 ]'];
        for (var i = 0; i < list.length && i < 10; i++) {
            var e = list[i];
            lines.push((i + 1) + '. 정답: ' + (e.correct || '') + ' (내 답: ' + (e.yours || '') + ')');
        }
        say(msg, lines.join('\n'));
    }

    function handleTodayHistory(msg) {
        var now = nowMs();
        var d = new Date(now + 9 * 3600000);
        var m = d.getUTCMonth() + 1;
        var day = d.getUTCDate();
        var lines = ['[ 오늘의 fromis_9 역사 ]'];
        var found = false;
        for (var i = 0; i < HISTORY.length; i++) {
            if (HISTORY[i].month === m && HISTORY[i].day === day) {
                lines.push('· ' + HISTORY[i].text);
                found = true;
            }
        }
        if (!found) lines.push('오늘은 특별한 기록이 없어요.');
        say(msg, lines.join('\n'));
    }

    function handleProfile(db, msg, args) {
        var name = args.join(' ').trim();
        var member = matchMember(name);
        if (!member && name) member = null;
        if (!member) {
            // 이름을 못 찾으면 인자 그대로 시도
            for (var i = 0; i < MEMBERS.length; i++) {
                if (MEMBERS[i].indexOf(name) >= 0) { member = MEMBERS[i]; break; }
            }
        }
        if (!member) {
            say(msg, '멤버를 찾을 수 없어요.\n' + MEMBERS.join(', '));
            return;
        }
        var bd = null;
        for (var b = 0; b < BIRTHDAYS.length; b++) {
            if (BIRTHDAYS[b].name === member) { bd = BIRTHDAYS[b]; break; }
        }
        var lines = ['[ ' + member + ' 프로필 ]'];
        if (bd) lines.push('🎂 생일: ' + bd.month + '월 ' + bd.day + '일');
        lines.push('🎤 포지션: ' + (POSITIONS[member] || '정보 없음'));
        say(msg, lines.join('\n'));
    }

    function announceBirthdays(db, msg) {
        var today = kstDay(nowMs());
        if (db.birthdayAnnouncedDate === today) return;
        var d = new Date(nowMs() + 9 * 3600000);
        var m = d.getUTCMonth() + 1;
        var day = d.getUTCDate();
        var names = [];
        for (var i = 0; i < BIRTHDAYS.length; i++) {
            if (BIRTHDAYS[i].month === m && BIRTHDAYS[i].day === day) {
                names.push(BIRTHDAYS[i].name);
            }
        }
        if (names.length === 0) {
            db.birthdayAnnouncedDate = today;
            return;
        }
        db.birthdayAnnouncedDate = today;
        say(msg, '🎂 오늘은 ' + names.join(', ') + '의 생일이에요! 축하해 주세요 🎉');
    }

    function checkTimetableReminder(db, msg) {
        var now = nowMs();
        var hm = kstHourMinute(now);
        var today = kstDay(now);
        if (!db.timetableReminded || typeof db.timetableReminded !== 'object')
            db.timetableReminded = { date: '', slot: -1 };

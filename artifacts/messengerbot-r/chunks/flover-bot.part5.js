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

        // 방별 활동 비교
        var roomRows = [];
        for (var rr in log) {
            if (!log.hasOwnProperty(rr)) continue;
            var rlog2 = log[rr];
            var rj = 0, rl = 0;
            for (var rn in rlog2) {
                if (!rlog2.hasOwnProperty(rn)) continue;
                rj += (rlog2[rn].joins || 0);
                rl += (rlog2[rn].leaves || 0);
            }
            roomRows.push({ room: rr, total: rj + rl, joins: rj, leaves: rl });
        }
        roomRows.sort(function (a, b) { return b.total - a.total; });
        if (roomRows.length > 1) {
            lines.push('');
            lines.push('[ 방별 활동 (상위 5) ]');
            for (var ri = 0; ri < roomRows.length && ri < 5; ri++) {
                lines.push((ri + 1) + '. ' + roomRows[ri].room +
                    ' — 입장 ' + roomRows[ri].joins + ' · 퇴장 ' + roomRows[ri].leaves);
            }
        }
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
            var q = String(e.q || '').trim();
            lines.push((i + 1) + '. ' + (q ? '[' + q + '] ' : '') +
                '정답: ' + (e.correct || '') + ' (내 답: ' + (e.yours || '') + ')');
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
        var room = quizRoomKey(msg);
        if (!db.birthdayAnnounced || typeof db.birthdayAnnounced !== 'object')
            db.birthdayAnnounced = {};
        if (db.birthdayAnnounced[room] === today) return;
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
            db.birthdayAnnounced[room] = today;
            return;
        }
        db.birthdayAnnounced[room] = today;
        say(msg, '🎂 오늘은 ' + names.join(', ') + '의 생일이에요! 축하해 주세요 🎉');
    }

    function checkTimetableReminder(db, msg) {
        var now = nowMs();
        var hm = kstHourMinute(now);
        var today = kstDay(now);
        var room = quizRoomKey(msg);
        if (!db.timetableReminded || typeof db.timetableReminded !== 'object')
            db.timetableReminded = {};
        var roomRem = db.timetableReminded[room];
        if (!roomRem || typeof roomRem !== 'object' || roomRem.date !== today) {
            roomRem = { date: today, keys: {} };
            db.timetableReminded[room] = roomRem;
        }
        if (!roomRem.keys || typeof roomRem.keys !== 'object') roomRem.keys = {};
        var periods = ['AM', 'PM'];
        for (var i = 0; i < TIMETABLE.length; i++) {
            var slot = TIMETABLE[i];
            for (var p = 0; p < periods.length; p++) {
                var period = periods[p];
                var slotMin = slotOccurrenceHour(slot, period) * 60 + slot.minute;
                var nowMin = hm.hour * 60 + hm.minute;
                var diff = slotMin - nowMin;
                var key = i + ':' + period;
                if (diff > 0 && diff <= 5 && roomRem.keys[key] !== today) {
                    roomRem.keys[key] = today;
                    say(msg, '⏰ ' + slot.code + ' 시공표가 ' + diff + '분 후입니다! (' +
                        slotTimeText(slot, period) + ')');
                    return;
                }
            }
        }
    }

    function handleEasterEgg(msg, text) {
        if (!CONFIG.EASTER_EGGS) return false;
        var eggs = {
            '프롬이': '🍀 프롬이와 함께!',
            'fromis': '🍀 fromis_9!',
            '클로버': '🍀 Clover!'
        };
        for (var k in eggs) {
            if (text.toLowerCase().indexOf(k.toLowerCase()) >= 0) {
                say(msg, eggs[k]);
                return true;
            }
        }
        return false;
    }

    function handleDataInfo(db, msg) {
        say(msg,
            '[ 데이터 정보 ]\n' +
            '회원: ' + Object.keys(db.users || {}).length + '명\n' +
            '연동: ' + Object.keys(db.links || {}).length + '개\n' +
            '노래 퀴즈 점수: ' + Object.keys(db.songQuizScores || {}).length + '명\n' +
            '멤버 퀴즈 점수: ' + Object.keys(db.memberQuizScores || {}).length + '명\n' +
            '초성 퀴즈 점수: ' + Object.keys(db.chosungQuizScores || {}).length + '명\n' +
            '입퇴장 후보: ' + ((db.unmatchedJoinLeave || []).length) + '건\n' +
            '백업: ' + (db.backup ? formatKst(db.backup.at) : '없음')
        );
    }

    function levelLines(id, user) {
        var exp = Math.max(0, user.totalExp || 0);
        var level = levelForExp(exp);
        var next = expForLevel(level + 1);

        return [
            '🎚️ 레벨 조회 · ' + id,
            '👤 이름 : ' + user.name,
            '📈 Lv.' + level + ' · ' + exp + ' EXP',
            '⬆️ 다음 레벨까지 ' + Math.max(0, next - exp) + ' EXP'
        ];
    }

    function handleLevel(db, msg, args) {
        var given = String(args[0] || '');
        var code = given.replace(/[^0-9]/g, '');

        if (given && !code) {
            say(msg, '회원번호는 숫자로 입력해 주세요.');
            return;
        }

        if (!code) {
            var mine = currentUser(db, msg);

            if (!mine) {
                say(msg, '사용법: !레벨 회원번호');
                return;
            }

            var myId = db.links[identityOf(msg)];

            say(msg, levelLines(myId, mine).join('\n'));
            return;
        }

        var user = db.users[code];

        if (!user) {
            say(msg, '회원번호를 찾을 수 없어요.');
            return;
        }

        say(msg, levelLines(code, user).join('\n'));
    }

    // =========================================================
    // DAILY QUIZ
    // =========================================================

    function dailyQuizSongIndex() {
        var d = new Date(nowMs() + 9 * 3600000);
        var start = new Date(Date.UTC(d.getUTCFullYear(), 0, 0));
        var dayOfYear = Math.floor((d.getTime() - start.getTime()) / 86400000);
        if (SONGS.length === 0) return -1;
        return dayOfYear % SONGS.length;
    }

    function handleDailyQuiz(db, msg) {
        var user = needUser(db, msg);
        if (!user) return;
        var today = kstDay(nowMs());
        if (user.dailyQuizDate === today) {
            say(msg, '오늘의 일일 퀴즈는 이미 완료했어요. 내일 다시 만나요 🍀');
            return;
        }
        var idx = dailyQuizSongIndex();
        if (idx < 0) { say(msg, '퀴즈에 사용할 노래 목록이 비어 있어요.'); return; }
        var room = quizRoomKey(msg);
        if (db.songQuizRooms && db.songQuizRooms[room]) {
            say(msg, '이 방에는 이미 진행 중인 퀴즈가 있어요.\n먼저 그 퀴즈를 끝내 주세요.');
            return;
        }
        if (!db.dailyQuizRooms || typeof db.dailyQuizRooms !== 'object') db.dailyQuizRooms = {};
        db.dailyQuizRooms[room] = { date: today, songIndex: idx, hintStage: 0 };
        var song = SONGS[idx];
        saveDb(db);
        say(msg,
            '[ 오늘의 일일 퀴즈 ]\n' +
            '다음 정보를 보고 노래 제목을 맞혀 보세요!\n' +
            getSongQuizOpeningHint(song) + '\n' +
            '정답은 채팅으로 노래 제목을 입력하면 돼요.\n' +
            '!힌트 / !포기 / 보상: +50 EXP'
        );
    }

    function handleDailyQuizAnswer(db, msg, answer) {
        var room = quizRoomKey(msg);
        var quiz = db.dailyQuizRooms && db.dailyQuizRooms[room];
        if (!quiz) return false;
        var today = kstDay(nowMs());
        if (quiz.date !== today) { delete db.dailyQuizRooms[room]; return false; }
        var song = SONGS[quiz.songIndex];
        if (!song) return false;
        if (!songAnswerMatches(answer, song)) {
            say(msg, '아쉽지만 정답이 아니에요. 다시 맞혀 보세요!');
            return true;
        }
        var userId = db.links[identityOf(msg)];
        if (!userId || !db.users[userId]) {
            say(msg, '정답 기록을 남기려면 먼저 !가입을 해 주세요.');
            return true;
        }
        var user = db.users[userId];
        if (user.dailyQuizDate === today) {
            say(msg, '오늘의 일일 퀴즈는 이미 완료했어요.');
            return true;
        }
        user.dailyQuizDate = today;
        addExp(user, 50);
        if (!db.dailyQuizScores || typeof db.dailyQuizScores !== 'object') db.dailyQuizScores = {};
        var wk = currentWeekKey();
        if (!db.dailyQuizScores[userId] || db.dailyQuizScores[userId].week !== wk) {
            db.dailyQuizScores[userId] = { week: wk, count: 0 };
        }
        db.dailyQuizScores[userId].count = (db.dailyQuizScores[userId].count || 0) + 1;
        delete db.dailyQuizRooms[room];
        saveDb(db);
        say(msg, '정답입니다! 오늘의 일일 퀴즈 완료 🎉\n' + song.title + '\n+50 EXP 적립!\n주간 순위: !일일퀴즈순위');
        return true;
    }

    function handleDailyQuizRanking(db, msg) {
        var wk = currentWeekKey();
        var rows = [];
        for (var id in db.dailyQuizScores || {}) {
            if (!db.dailyQuizScores.hasOwnProperty(id)) continue;
            var s = db.dailyQuizScores[id];
            if (!s || s.week !== wk) continue;
            var u = db.users[id];
            if (!u) continue;
            rows.push({ name: u.name, count: s.count || 0 });
        }
        rows.sort(function (a, b) { return b.count - a.count; });
        if (rows.length === 0) {
            say(msg, '이번 주 일일 퀴즈 정답 기록이 없어요.');
            return;
        }
        var lines = ['[ 일일 퀴즈 주간 순위 ]'];
        for (var i = 0; i < rows.length && i < 10; i++) {
            lines.push((i + 1) + '위. ' + rows[i].name + ' — ' + rows[i].count + '일');
        }
        say(msg, lines.join('\n'));
    }

    // =========================================================
    // USAGE
    // =========================================================

    function usageText(isAdmin) {
        var lines = [
            '[ FLOVER BOT 사용법 ]',
            '',
            '!가입 — 회원가입',
            '!정보 — 내 정보',
            '!연동 회원번호 — 계정 연동',
            '!이름변경 이름 — 이름 변경',
            '!레벨 [회원번호] — 레벨 확인',
            '!최애 / !최애등록 멤버 / !최애순위',
            '!입덕 / !입덕등록 날짜',
            '!프로필 멤버 — 멤버 프로필',
            '!추천곡 — 랜덤 추천곡',
            '!오늘의역사 — 오늘의 fromis_9 역사',
            '!노래퀴즈 / !앨범퀴즈 / !연도퀴즈',
            '!멤버퀴즈 / !초성퀴즈',

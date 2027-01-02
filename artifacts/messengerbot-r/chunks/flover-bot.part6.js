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
        if (!saveOrNotify(db, msg)) return true;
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
            '!힌트 / !포기 — 진행 중인 퀴즈 힌트·정답',
            '!퀴즈순위 / !멤버퀴즈순위 / !초성퀴즈순위',
            '!일일퀴즈 / !일일퀴즈순위',
            '!오답노트 — 틀린 퀴즈 복습',
            '!시공표 / !시간확인 — 시공표 목록·현재 시간',
            '!입퇴장 [방] — 입장/퇴장 기록',
            '!방통계 / !데이터정보 — 통계·데이터 현황',
            '!사용법 — 명령어 확인'
        ];

        if (isAdmin) {
            lines.push('');
            lines.push('[ 관리자 명령어 ]');
            lines.push('!관리자 / !관리자확인 — 관리자 여부 확인');
            lines.push('!무력화 — 비관리자 명령어·시공표 정지/해제');
            lines.push('!상한 일일/방 <숫자> / !상한 상태 — EXP 상한');
            lines.push('!백업 / !복원 / !백업정보 — 데이터 백업·복원');
            lines.push('!입퇴장미집계 / !입퇴장미집계초기화 — 미집계 후보');
        }

        return lines.join('\n');
    }

    // =========================================================
    // TYPO CORRECTION
    // =========================================================

    var COMMON_COMMANDS = [
        '가입','회원가입','연동','정보','내정보','최애','최애순위','최애등록',
        '입덕','입덕등록','이름변경','추천곡','노래퀴즈','퀴즈','앨범퀴즈',
        '연도퀴즈','멤버퀴즈','초성퀴즈','멤버퀴즈순위','초성퀴즈순위','힌트',
        '포기','퀴즈순위','오답노트','레벨','시공표','시간확인','입퇴장',
        '프로필','오늘의역사','역사','방통계','데이터정보','사용법','도움말',
        '명령어','help','일일퀴즈','일일퀴즈순위'
    ];
    var ADMIN_COMMANDS = [
        '관리자','관리자확인','입퇴장미집계','입퇴장미집계초기화',
        '무력화','백업','복원','백업정보','상한'
    ];

    function levenshtein(a, b) {
        a = String(a || ''); b = String(b || '');
        if (a === b) return 0;
        if (!a.length) return b.length;
        if (!b.length) return a.length;
        var prev = [];
        for (var j = 0; j <= b.length; j++) prev[j] = j;
        for (var i = 1; i <= a.length; i++) {
            var cur = [i];
            for (var j2 = 1; j2 <= b.length; j2++) {
                var cost = a.charAt(i - 1) === b.charAt(j2 - 1) ? 0 : 1;
                cur[j2] = Math.min(prev[j2] + 1, cur[j2 - 1] + 1, prev[j2 - 1] + cost);
            }
            prev = cur;
        }
        return prev[b.length];
    }

    function suggestCommands(input, isAdmin) {
        var cmd = String(input || '').toLowerCase();
        if (!cmd) return [];
        var list = isAdmin
            ? COMMON_COMMANDS.concat(ADMIN_COMMANDS)
            : COMMON_COMMANDS;
        var scored = [];
        for (var i = 0; i < list.length; i++) {
            var c = list[i];
            var d = levenshtein(cmd, c.toLowerCase());
            scored.push({ cmd: c, d: d });
        }
        scored.sort(function (a, b) { return a.d - b.d; });
        var out = [];
        for (var k = 0; k < scored.length && k < 3; k++) {
            if (scored[k].d <= 3) out.push(scored[k].cmd);
        }
        return out;
    }

    // =========================================================
    // MESSAGE HANDLER
    // =========================================================

    function handleMessage(msg) {
        if (!msg || typeof msg.content !== 'string') {
            return;
        }

        var text = msg.content.replace(/^\s+|\s+$/g, '');

        if (!text) return;

        var db = loadDb();
        var command = '';

        try {

            // 생일·시공표 예고 (가입 여부와 무관)
            announceBirthdays(db, msg);
            checkTimetableReminder(db, msg);
            announceMonthlyTop(db, msg);
            pruneCaches(db);
            saveDb(db);

            // 입장/퇴장 시스템 메시지 감지 (가입 여부와 무관하게 동작)
            var jl = parseJoinLeave(text);

            if (jl) {
                handleJoinLeave(db, msg, jl.names, jl.kind);
                return;
            }

            // 집계되지 않은 입장/퇴장 형태 후보를 수집합니다.
            if (looksLikeJoinLeave(text)) {
                recordUnmatchedJoinLeave(db, text);
                saveDb(db);
            }

            var admin = isTimeBypassAdmin(db, msg);

            if (db.timeBypassActive && !admin) {
                return;
            }

            var signupMatch = text.match(/^[!！]\s*(가입|회원가입)\s*$/);
            var registeredUser = currentUser(db, msg);
            var preCommand = text.replace(/^[!！]\s*/, '').split(/\s+/)[0] || '';
            var preAllowed = signupMatch ||
                preCommand === '사용법' || preCommand === '도움말' ||
                preCommand === '명령어' || preCommand === 'help' ||
                preCommand === '연동';

            if (!registeredUser && !preAllowed) {
                return;
            }

            recordActivity(db, msg);

            // 자동 백업 리마인더 (100메시지마다)
            db.messageCount = (db.messageCount || 0) + 1;
            if (db.messageCount >= 100) {
                db.messageCount = 0;
                if (admin) {
                    say(msg, '💾 메시지가 100개 쌓였어요. !백업 으로 데이터를 백업해 두세요.');
                }
            }

            var slot = findSlot(text);

            if (slot) {
                claimSlot(db, msg, slot);
                return;
            }

            if (
                text.indexOf('!') !== 0 &&
                text.indexOf('！') !== 0
            ) {
                var room = quizRoomKey(msg);
                var dailyQuiz = db.dailyQuizRooms && db.dailyQuizRooms[room];
                if (dailyQuiz && dailyQuiz.date === kstDay(nowMs())) {
                    if (handleDailyQuizAnswer(db, msg, text)) return;
                }
                var activeQuiz = db.songQuizRooms && db.songQuizRooms[room];
                if (!activeQuiz && handleEasterEgg(msg, text)) {
                    return;
                }
                handleSongQuizAnswer(db, msg, text);
                return;
            }

            var body = text.replace(/^[!！]\s*/, '');

            if (!body) return;

            var parts = body.split(/\s+/);

            command = parts[0];

            var args = parts.slice(1);

            switch (command) {
                case '가입':
                case '회원가입':
                    handleSignUp(db, msg);
                    break;

                case '연동':
                    handleLink(db, msg, args);
                    break;

                case '정보':
                case '내정보':
                    handleInfo(db, msg);
                    break;

                case '최애':
                    handleFav(db, msg);
                    break;

                case '최애순위':
                    handleFavRanking(db, msg);
                    break;

                case '최애등록':
                    handleSetFav(db, msg, args);
                    break;

                case '입덕':
                    handleSince(db, msg);
                    break;

                case '입덕등록':
                    handleSetSince(db, msg, args);
                    break;

                case '이름변경':
                    handleRename(db, msg, args);
                    break;

                case '추천곡':
                    handleRecommend(db, msg);
                    break;

                case '노래퀴즈':
                case '퀴즈':
                    handleSongQuiz(db, msg, 'song', args[0]);
                    break;

                case '앨범퀴즈':
                    handleSongQuiz(db, msg, 'album', args[0]);
                    break;

                case '연도퀴즈':
                    handleSongQuiz(db, msg, 'year', args[0]);
                    break;

                case '멤버퀴즈':
                    handleSongQuiz(db, msg, 'member', args[0]);
                    break;

                case '초성퀴즈':
                    handleSongQuiz(db, msg, 'chosung', args[0]);
                    break;

                case '일일퀴즈':
                    handleDailyQuiz(db, msg);
                    break;

                case '일일퀴즈순위':
                    handleDailyQuizRanking(db, msg);
                    break;

                case '멤버퀴즈순위':
                    handleMemberQuizRanking(db, msg);
                    break;

                case '초성퀴즈순위':
                    handleChosungQuizRanking(db, msg);
                    break;

                case '힌트':
                    handleSongQuizHint(db, msg);
                    break;

                case '포기':
                    handleSongQuizGiveUp(db, msg);
                    break;

                case '퀴즈순위':
                    handleSongQuizRanking(db, msg);
                    break;

                case '오답노트':
                    handleQuizWrongNotes(db, msg);
                    break;

                case '레벨':
                    handleLevel(db, msg, args);
                    break;

                case '관리자':
                case '관리자확인':
                    handleAdminCheck(db, msg);
                    break;

                case '시공표':
                    handleTimetable(msg);
                    break;

                case '시간확인':
                    handleTimeCheck(msg);
                    break;

                case '입퇴장':
                    handleJoinLeaveStats(db, msg, args[0]);
                    break;

                case '입퇴장미집계':
                    if (!requireAdmin(db, msg)) break;
                    handleUnmatchedJoinLeave(db, msg);
                    break;

                case '입퇴장미집계초기화':
                    if (!requireAdmin(db, msg)) break;
                    handleUnmatchedJoinLeaveClear(db, msg);
                    break;

                case '무력화':
                    handleTimeBypass(db, msg);
                    break;

                case '프로필':
                    handleProfile(db, msg, args);
                    break;

                case '오늘의역사':
                case '역사':
                    handleTodayHistory(msg);
                    break;

                case '방통계':
                    handleRoomStats(db, msg);
                    break;

                case '데이터정보':
                    handleDataInfo(db, msg);
                    break;

                case '백업':
                    if (!requireAdmin(db, msg)) break;
                    handleBackup(db, msg);
                    break;

                case '복원':
                    if (!requireAdmin(db, msg)) break;
                    handleRestore(db, msg);
                    break;

                case '백업정보':
                    if (!requireAdmin(db, msg)) break;
                    handleBackupInfo(db, msg);
                    break;

                case '상한':
                    if (!requireAdmin(db, msg)) break;
                    handleCap(db, msg, args);
                    break;

                case '사용법':
                case '도움말':
                case '명령어':
                case 'help':
                    say(msg, usageText(admin));
                    break;

                default:
                    var sugg = suggestCommands(command, admin);
                    var msg2 = '알 수 없는 명령어예요: ' + command;
                    if (sugg.length > 0) {
                        msg2 += '\n혹시 ' + sugg.map(function (c) { return '!' + c; }).join(', ') + ' 를 의미하셨나요?';
                    }
                    msg2 += '\n"!사용법" 을 확인해 주세요.';
                    say(msg, msg2);
                    break;
            }

        } catch (e) {
            Log.e(
                '명령 처리 실패 (' + command + '): ' + e,
                false
            );

            if (!db.adminAlerts || !Array.isArray(db.adminAlerts)) db.adminAlerts = [];
            db.adminAlerts.push('[' + command + '] ' + String(e));
            if (db.adminAlerts.length > 20) db.adminAlerts = db.adminAlerts.slice(-20);

            say(msg, '처리 중 문제가 발생했어요.');
        } finally {
            saveDb(db);
        }
    }

    // =========================================================
    // BOT START
    // =========================================================

    try {
        var bot = BotManager.getCurrentBot();

        if (!bot) {
            Log.e('현재 봇을 가져오지 못했습니다.', false);
            return;
        }

        bot.addListener(Event.MESSAGE, handleMessage);

        Log.i('FLOVER BOT 준비 완료');

    } catch (e) {
        Log.e('FLOVER BOT 실행 실패: ' + e, false);
    }

})();

        }
        return prev[b.length];
    }

    function suggestCommands(input) {
        var cmd = String(input || '').toLowerCase();
        if (!cmd) return [];
        var scored = [];
        for (var i = 0; i < ALL_COMMANDS.length; i++) {
            var c = ALL_COMMANDS[i];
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
                saveDb(db);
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

            if (!registeredUser && !signupMatch) {
                return;
            }

            recordActivity(db, msg);

            // 자동 백업 리마인더 (100메시지마다)
            db.messageCount = (db.messageCount || 0) + 1;
            if (db.messageCount >= 100) {
                db.messageCount = 0;
                say(msg, '💾 메시지가 100개 쌓였어요. !백업 으로 데이터를 백업해 두세요.');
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
                    handleUnmatchedJoinLeave(db, msg);
                    break;

                case '입퇴장미집계초기화':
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
                    handleBackup(db, msg);
                    break;

                case '복원':
                    handleRestore(db, msg);
                    break;

                case '백업정보':
                    handleBackupInfo(db, msg);
                    break;

                case '상한':
                    handleCap(db, msg, args);
                    break;

                case '사용법':
                case '도움말':
                case '명령어':
                case 'help':
                    say(msg, usageText());
                    break;

                default:
                    var sugg = suggestCommands(command);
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

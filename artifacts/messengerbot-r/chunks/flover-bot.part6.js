틀린 문제로 복습 퀴즈',
            '!힌트 — 진행 중인 퀴즈 힌트',
            '!포기 — 퀴즈 정답 공개 및 종료',
            '!퀴즈순위 — 노래 퀴즈 순위',
            '!멤버퀴즈순위 — 멤버 퀴즈 순위',
            '!초성퀴즈순위 — 초성 퀴즈 순위',
            '!레벨 — 내 레벨 확인',
            '!레벨 회원번호 — 다른 회원 레벨 확인',
            '!시공표 — 시공표 목록',
            '!입퇴장 — 입장/퇴장 기록 (전체)',
            '!입퇴장 방 — 이 방의 입장/퇴장 기록',
            '!방통계 — 방/전체 통계',
            '!무력화 — 관리자 전용, 비관리자 명령어 및 시공표 정지/해제',
            '!사용법 — 명령어 확인',
            '',
            '[ 추가 명령어 ]'
        ];

        for (var i = 0; i < EXTRA_COMMANDS.length; i++) {
            lines.push(EXTRA_COMMANDS[i]);
        }

        return lines.join('\n');
    }

    // =========================================================
    // TYPO CORRECTION
    // =========================================================

    var ALL_COMMANDS = [
        '가입','회원가입','연동','정보','내정보','최애','최애순위','최애등록',
        '입덕','입덕등록','이름변경','추천곡','노래퀴즈','퀴즈','앨범퀴즈',
        '연도퀴즈','멤버퀴즈','초성퀴즈','멤버퀴즈순위','초성퀴즈순위','힌트',
        '포기','퀴즈순위','오답노트','레벨','관리자','관리자확인','시공표',
        '시간확인','입퇴장','입퇴장미집계','입퇴장미집계초기화','무력화',
        '프로필','오늘의역사','역사','방통계','데이터정보','백업','복원',
        '백업정보','상한','사용법','도움말','명령어','help','일일퀴즈','일일퀴즈순위'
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

            // 밴된 사용자는 모든 처리(입퇴장 포함)를 무시합니다.
            var earlyLinkedId = db.links[identityOf(msg)];
            if (earlyLinkedId && db.banned && db.banned[earlyLinkedId]) {
                // 입퇴장 횟수는 계속 집계합니다 (메시지만 무시).
                var jlBanned = parseJoinLeave(text);
                if (jlBanned) {
                    handleJoinLeave(db, msg, jlBanned.names, jlBanned.kind, true);
                }
                saveDb(db);
                return;
            }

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
                // 자동 백업 스냅샷 생성
                var autoSnap = {
                    users: db.users,
                    links: db.links,
                    songQuizScores: db.songQuizScores,
                    memberQuizScores: db.memberQuizScores,
                    chosungQuizScores: db.chosungQuizScores,
                    joinLog: db.joinLog,
                    roomExp: db.roomExp,
                    settings: db.settings,
                    dailyQuizScores: db.dailyQuizScores,
                    at: nowMs()
                };
                db.backup = { at: nowMs(), json: JSON.stringify(autoSnap) };
                say(msg, '💾 메시지가 100개 쌓였어요. 자동 백업을 저장했어요. !복원 으로 되돌릴 수 있어요.');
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
                var dailyWrong = false;
                var dailyQuiz = db.dailyQuizRooms && db.dailyQuizRooms[room];
                if (dailyQuiz && dailyQuiz.date === kstDay(nowMs())) {
                    var dailyResult = handleDailyQuizAnswer(db, msg, text);
                    if (dailyResult === true) return;
                    if (dailyResult === 'wrong') dailyWrong = true;
                }
                var wrongQuiz = db.wrongQuizRooms && db.wrongQuizRooms[room];
                if (wrongQuiz) {
                    if (handleWrongQuizAnswer(db, msg, text)) return;
                }
                var activeQuiz = db.songQuizRooms && db.songQuizRooms[room];
                if (!activeQuiz && handleEasterEgg(msg, text)) {
                    return;
                }
                if (handleSongQuizAnswer(db, msg, text)) return;
                if (dailyWrong) {
                    say(msg, '정답이 아니에요. 다시 시도해 보세요.');
                    return;
                }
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

                case '오답퀴즈':
                    handleWrongQuiz(db, msg);
                    break;


                case '레벨':
                    handleLevel(db, msg, args);
                    break;

                case '관리자':
                case '관리자확인':
                    handleAdminCheck(db, msg);
                    break;

                case '강퇴':
                    handleBan(db, msg, args);
                    break;

                case '밴해제':
                    handleUnban(db, msg, args);
                    break;

                case '밴목록':
                case '밴리스트':
                    handleBanList(db, msg);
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

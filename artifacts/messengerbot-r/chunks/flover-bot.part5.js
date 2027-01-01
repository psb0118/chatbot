        var now = nowMs();
        var hm = kstHourMinute(now);
        var today = kstDay(now);
        if (!db.timetableReminded || typeof db.timetableReminded !== 'object')
            db.timetableReminded = { date: '', slot: -1 };
        if (db.timetableReminded.date !== today) {
            db.timetableReminded.date = today;
            db.timetableReminded.slot = -1;
        }
        for (var i = 0; i < TIMETABLE.length; i++) {
            var slot = TIMETABLE[i];
            var slotMin = slot.hour * 60 + slot.minute;
            var nowMin = hm.hour * 60 + hm.minute;
            var diff = slotMin - nowMin;
            if (diff > 0 && diff <= 5 && db.timetableReminded.slot !== i) {
                db.timetableReminded.slot = i;
                say(msg, '⏰ ' + slot.code + ' 시공표가 ' + diff + '분 후입니다! (' + timeText(slot) + ')');
                return;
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
    // USAGE
    // =========================================================

    function usageText() {
        var lines = [
            '[ FLOVER BOT 사용법 ]',
            '',
            '!가입 — 회원가입',
            '!연동 회원번호 — 계정 연동',
            '!정보 — 내 정보',
            '!최애 — 내 최애',
            '!최애등록 멤버 — 최애 등록',
            '!최애순위 — 최애 멤버 순위',
            '!입덕 — 입덕일 확인',
            '!입덕등록 날짜 — 입덕일 등록',
            '!이름변경 이름 — 이름 변경',
            '!추천곡 — 랜덤 추천곡',
            '!노래퀴즈 — 프로미스나인 노래 제목 맞히기',
            '!앨범퀴즈 — 수록곡을 보고 앨범 이름 맞히기',
            '!연도퀴즈 — 앨범을 보고 발매 연도 맞히기',
            '!멤버퀴즈 — 멤버 이름 맞히기',
            '!초성퀴즈 — 노래 제목 초성 맞히기',
            '!오답노트 — 틀린 퀴즈 복습',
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

                case '멤버퀴즈':
                    handleSongQuiz(db, msg, 'member');
                    break;

                case '초성퀴즈':
                    handleSongQuiz(db, msg, 'chosung');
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

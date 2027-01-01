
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
            '!입덕 — 입덕일 확인',
            '!입덕등록 날짜 — 입덕일 등록',
            '!이름변경 이름 — 이름 변경',
            '!추천곡 — 랜덤 추천곡',
            '!노래퀴즈 — 프로미스나인 노래 제목 맞히기',
            '!앨범퀴즈 — 수록곡을 보고 앨범 이름 맞히기',
            '!연도퀴즈 — 앨범을 보고 발매 연도 맞히기',
            '!멤버퀴즈 — 멤버 이름 맞히기',
            '!초성퀴즈 — 노래 제목 초성 맞히기',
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
                    handleSongQuiz(db, msg, 'song');
                    break;

                case '앨범퀴즈':
                    handleSongQuiz(db, msg, 'album');
                    break;

                case '연도퀴즈':
                    handleSongQuiz(db, msg, 'year');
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

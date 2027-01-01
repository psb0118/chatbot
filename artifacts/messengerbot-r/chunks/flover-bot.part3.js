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

    function handleJoinLeave(db, msg, names, kind) {
        if (!db.joinLog || typeof db.joinLog !== 'object') db.joinLog = {};

        for (var i = 0; i < names.length; i++) {
            var name = names[i];

            if (!db.joinLog[name]) db.joinLog[name] = { joins: 0, leaves: 0 };
            var rec = db.joinLog[name];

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

    function handleJoinLeaveStats(db, msg) {
        var log = db.joinLog || {};
        var names = [];

        for (var n in log) {
            if (!log.hasOwnProperty(n)) continue;
            names.push(n);
        }

        if (names.length === 0) {
            say(msg, '아직 입장/퇴장 기록이 없어요.');
            return;
        }

        names.sort(function (a, b) {
            var ta = (log[a].joins || 0) + (log[a].leaves || 0);
            var tb = (log[b].joins || 0) + (log[b].leaves || 0);
            if (tb !== ta) return tb - ta;
            return a < b ? -1 : (a > b ? 1 : 0);
        });

        var lines = ['[ 입장 / 퇴장 기록 ]'];

        for (var i = 0; i < names.length && i < 20; i++) {
            var r = log[names[i]];
            lines.push(
                (i + 1) + '위. ' + names[i] +
                ' — 입장 ' + (r.joins || 0) + '회 · 퇴장 ' + (r.leaves || 0) + '회'
            );
        }

        say(msg, lines.join('\n'));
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
            '!힌트 — 진행 중인 퀴즈 힌트',
            '!포기 — 퀴즈 정답 공개 및 종료',
            '!퀴즈순위 — 노래 퀴즈 순위',
            '!레벨 — 내 레벨 확인',
            '!레벨 회원번호 — 다른 회원 레벨 확인',
            '!시공표 — 시공표 목록',
            '!입퇴장 — 입장/퇴장 기록',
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

                case '시공표':
                    handleTimetable(msg);
                    break;

                case '입퇴장':
                    handleJoinLeaveStats(db, msg);
                    break;

                case '무력화':
                    handleTimeBypass(db, msg);
                    break;

                case '사용법':
                case '도움말':
                case '명령어':
                case 'help':
                    say(msg, usageText());
                    break;

                default:
                    say(
                        msg,
                        '알 수 없는 명령어예요: ' +
                        command +
                        '\n"!사용법" 을 확인해 주세요.'
                    );
                    break;
            }

        } catch (e) {
            Log.e(
                '명령 처리 실패 (' + command + '): ' + e,
                false
            );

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

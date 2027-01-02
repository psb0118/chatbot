            say(msg, '이 방에는 진행 중인 일일 퀴즈가 있어요.\n먼저 일일 퀴즈를 끝내 주세요.');
            return;
        }

        var quiz = { mode: mode, hintStage: 0, startedAt: nowMs() };

        if (mode === 'member') {
            if (!MEMBERS || MEMBERS.length === 0) {
                say(msg, '멤버 목록이 비어 있어요.');
                return;
            }
            var mi = Math.floor(Math.random() * MEMBERS.length);
            quiz.kind = 'member';
            quiz.memberIndex = mi;
            quiz.shuffled = shuffleString(MEMBERS[mi].replace(/\s+/g, ''));
        } else {
            if (!SONGS || SONGS.length === 0) {
                say(msg, '퀴즈에 사용할 노래 목록이 비어 있어요.');
                return;
            }
            var song = pick(SONGS);
            quiz.kind = 'song';
            quiz.songIndex = SONGS.indexOf(song);
            if (mode === 'chosung') quiz.mode = 'chosung';
        }

        quiz.question = getQuizQuestionFromQuiz(quiz);
        quiz.difficulty = difficulty;
        db.songQuizRooms[room] = quiz;
        saveDb(db);
        say(msg, quiz.question + '\n난이도: ' + difficultyLabel(difficulty));
    }

    function getQuizQuestionFromQuiz(quiz) {
        if (quiz.kind === 'member') {
            var name = MEMBERS[quiz.memberIndex];
            return '[ 멤버 맞히기 ]\n' +
                '다음 글자들을 재배열해 멤버 이름을 맞혀 보세요!\n' +
                quiz.shuffled + '\n' +
                '정답은 채팅으로 멤버 이름을 입력하면 돼요.\n' +
                '!힌트 — 추가 정보 공개 / !포기 — 정답 공개';
        }
        var song = SONGS[quiz.songIndex];
        var mode = quiz.mode || 'song';
        if (mode === 'chosung') {
            return '[ 초성 맞히기 ]\n' +
                '다음 초성을 보고 노래 제목을 맞혀 보세요!\n' +
                chosungOf(song.title) + '\n' +
                '정답은 채팅으로 노래 제목을 입력하면 돼요.\n' +
                '!힌트 — 추가 정보 공개 / !포기 — 정답 공개';
        }
        return getQuizQuestion(song, mode);
    }

    function getQuizAnswerFromQuiz(quiz) {
        if (quiz.kind === 'member') {
            return MEMBERS[quiz.memberIndex];
        }
        var song = SONGS[quiz.songIndex];
        var mode = quiz.mode || 'song';
        if (mode === 'chosung') return song.title;
        return getQuizAnswer(song, mode);
    }

    function handleSongQuizHint(db, msg) {
        var room = quizRoomKey(msg);
        var quiz = db.songQuizRooms && db.songQuizRooms[room];
        if (!quiz) {
            var daily = db.dailyQuizRooms && db.dailyQuizRooms[room];
            var todayHint = kstDay(nowMs());
            if (daily && daily.date === todayHint && SONGS[daily.songIndex]) {
                daily.hintStage = Math.min((daily.hintStage || 0) + 1, 3);
                saveDb(db);
                say(msg, '[ 일일 퀴즈 추가 힌트 ' + daily.hintStage + ' ]\n' +
                    getSongQuizHint(SONGS[daily.songIndex], daily.hintStage));
                return;
            }
            say(msg, '현재 진행 중인 퀴즈가 없어요.\n!노래퀴즈, !앨범퀴즈, !연도퀴즈, !멤버퀴즈, !초성퀴즈 또는 !일일퀴즈로 시작해 주세요.');
            return;
        }
        if (quiz.kind !== 'member' && (typeof quiz.songIndex !== 'number' || !SONGS[quiz.songIndex])) {
            say(msg, '현재 진행 중인 퀴즈가 없어요.\n!노래퀴즈, !앨범퀴즈, !연도퀴즈, !멤버퀴즈 또는 !초성퀴즈로 시작해 주세요.');
            return;
        }
        quiz.hintStage = Math.min((quiz.hintStage || 0) + 1, 3);
        saveDb(db);

        if (quiz.kind === 'member') {
            var mname = MEMBERS[quiz.memberIndex];
            var hstage = quiz.hintStage || 0;
            var mhint = hstage === 1
                ? '이름 길이: ' + mname.length + '글자'
                : hstage === 2
                    ? '첫 글자: ' + mname.charAt(0)
                    : 'fromis_9 멤버 중 한 명이에요.';
            say(msg, '[ 추가 힌트 ' + hstage + ' ]\n' + mhint);
            return;
        }

        var song = SONGS[quiz.songIndex];
        var mode = quiz.mode || 'song';
        if (mode === 'chosung') {
            var chint = quiz.hintStage === 1
                ? '앨범명: ' + getSongAlbumInfo(song).name
                : quiz.hintStage === 2
                    ? '제목 길이: ' + song.title.length + '글자'
                    : 'fromis_9의 노래 제목이에요.';
            say(msg, '[ 추가 힌트 ' + (quiz.hintStage || 0) + ' ]\n' + chint);
            return;
        }
        var album = getSongAlbumInfo(song);
        var hint;

        if (mode === 'album') {
            hint = quiz.hintStage === 1
                ? '발매 연도: ' + (album.year || '정보 없음')
                : quiz.hintStage === 2
                    ? '앨범에 수록된 곡 중 하나는 ' + song.title + ' 입니다.'
                    : '앨범명은 ' + album.name.length + '글자(공백 포함)입니다.';
        } else if (mode === 'year') {
            hint = quiz.hintStage === 1
                ? '앨범명: ' + album.name
                : quiz.hintStage === 2
                    ? 'fromis_9의 활동 시기와 앨범 발매 흐름을 떠올려 보세요.'
                    : '정답은 네 자리 숫자입니다.';
        } else {
            hint = getSongQuizHint(song, quiz.hintStage);
        }

        say(msg, '[ 추가 힌트 ' + quiz.hintStage + ' ]\n' + hint);
    }

    function handleSongQuizGiveUp(db, msg) {
        var room = quizRoomKey(msg);
        var quiz = db.songQuizRooms && db.songQuizRooms[room];
        if (!quiz) {
            var daily = db.dailyQuizRooms && db.dailyQuizRooms[room];
            var todayGiveUp = kstDay(nowMs());
            if (daily && daily.date === todayGiveUp && SONGS[daily.songIndex]) {
                var dailyAnswer = SONGS[daily.songIndex].title;
                delete db.dailyQuizRooms[room];
                saveDb(db);
                say(msg, '일일 퀴즈 종료! 정답은 ' + dailyAnswer + ' 입니다.\n내일 다시 만나요 🍀');
                return;
            }
            say(msg, '현재 진행 중인 퀴즈가 없어요.');
            return;
        }
        if (quiz.kind !== 'member' && (typeof quiz.songIndex !== 'number' || !SONGS[quiz.songIndex])) {
            say(msg, '현재 진행 중인 퀴즈가 없어요.');
            return;
        }
        var answer = getQuizAnswerFromQuiz(quiz);
        delete db.songQuizRooms[room];
        saveDb(db);
        say(msg, '퀴즈 종료! 정답은 ' + answer + ' 입니다.\n다음 퀴즈: !노래퀴즈 / !앨범퀴즈 / !연도퀴즈 / !멤버퀴즈 / !초성퀴즈');
    }

    function getQuizProblemSummary(quiz) {
        if (quiz.kind === 'member') return '재배열: ' + quiz.shuffled;
        var song = SONGS[quiz.songIndex];
        if (!song) return '';
        var mode = quiz.mode || 'song';
        if (mode === 'chosung') return '초성: ' + chosungOf(song.title);
        if (mode === 'album') {
            var picks = getRelatedAlbumSongs(song).slice(0, 4);
            if (picks.length === 0) picks = [song.title];
            return '수록곡: ' + picks.join(', ');
        }
        if (mode === 'year') return '앨범: ' + getSongAlbumInfo(song).name;
        return getSongQuizOpeningHint(song).replace(/\n+/g, ' / ');
    }

    function handleSongQuizAnswer(db, msg, answer) {
        var room = quizRoomKey(msg);
        var quiz = db.songQuizRooms && db.songQuizRooms[room];
        if (!quiz) return false;
        if (quiz.kind !== 'member' && (typeof quiz.songIndex !== 'number' || !SONGS[quiz.songIndex])) return false;
        var userId = db.links[identityOf(msg)];
        if (!userId || !db.users[userId]) {
            say(msg, '정답 기록을 남기려면 먼저 !가입을 해 주세요.');
            return true;
        }
        var user = db.users[userId];
        var mode = quiz.mode || 'song';
        var expected = getQuizAnswerFromQuiz(quiz);
        var isCorrect;
        if (quiz.kind === 'member') {
            isCorrect = normalizeSongAnswer(answer) === normalizeSongAnswer(expected);
        } else if (mode === 'chosung') {
            isCorrect = normalizeSongAnswer(answer) === normalizeSongAnswer(expected);
        } else if (mode === 'song') {
            isCorrect = songAnswerMatches(answer, SONGS[quiz.songIndex]);
        } else {
            isCorrect = normalizeSongAnswer(answer) === normalizeSongAnswer(expected);
        }

        if (isCorrect) {
            var scoreKey = 'songQuizScores';
            if (quiz.kind === 'member') scoreKey = 'memberQuizScores';
            else if (mode === 'chosung') scoreKey = 'chosungQuizScores';
            if (!db[scoreKey] || typeof db[scoreKey] !== 'object') db[scoreKey] = {};
            if (!db[scoreKey][userId]) db[scoreKey][userId] = { correct: 0 };
            db[scoreKey][userId].correct = (db[scoreKey][userId].correct || 0) + 1;
            addExp(db.users[userId], quizReward(quiz.difficulty || 'normal'));
            delete db.songQuizRooms[room];
            saveDb(db);
            var ans = getQuizAnswerFromQuiz(quiz);
            say(msg,
                '정답입니다!\n' + ans + '\n' +
                '+' + quizReward(quiz.difficulty || 'normal') + ' EXP 적립!\n다음 퀴즈: !노래퀴즈 / !멤버퀴즈 / !초성퀴즈'
            );
        } else {
            if (!Array.isArray(user.quizWrong)) user.quizWrong = [];
            var wrongEntry = {
                q: getQuizProblemSummary(quiz),
                yours: String(answer || ''),
                correct: getQuizAnswerFromQuiz(quiz),
                at: nowMs()
            };
            user.quizWrong.push(wrongEntry);
            if (user.quizWrong.length > 20) user.quizWrong = user.quizWrong.slice(-20);
            saveDb(db);
            say(msg, '아쉽지만 정답이 아니에요. 다시 맞혀 보세요!');
        }
        return true;
    }

    function handleSongQuizRanking(db, msg) {
        handleQuizRanking(db, msg, 'songQuizScores', '노래 퀴즈', '곡');
    }

    function handleMemberQuizRanking(db, msg) {
        handleQuizRanking(db, msg, 'memberQuizScores', '멤버 퀴즈', '문제');
    }

    function handleChosungQuizRanking(db, msg) {
        handleQuizRanking(db, msg, 'chosungQuizScores', '초성 퀴즈', '곡');
    }

    function handleQuizRanking(db, msg, scoreKey, title, unit) {
        var scores = db[scoreKey] || {};
        var rows = [];
        for (var id in scores) {
            if (!scores.hasOwnProperty(id)) continue;
            var user = db.users[id];
            if (!user) continue;
            rows.push({ id: id, name: user.name, correct: scores[id].correct || 0 });
        }
        rows.sort(function (a, b) {
            if (b.correct !== a.correct) return b.correct - a.correct;
            return a.name < b.name ? -1 : (a.name > b.name ? 1 : 0);
        });
        if (rows.length === 0) {
            say(msg, '아직 ' + title + ' 정답 기록이 없어요.');
            return;
        }
        var lines = ['[ ' + title + ' 순위 ]'];
        for (var i = 0; i < rows.length && i < 10; i++) {
            lines.push((i + 1) + '위. ' + rows[i].name + ' — ' + rows[i].correct + (unit || '문제'));
        }
        say(msg, lines.join('\n'));
    }

    // =========================================================
    // TIMETABLE
    // =========================================================

    var TIMETABLE = [
        { code: '새롬시', hour: 1, minute: 7 },
        { code: '서연시', hour: 1, minute: 22 },
        { code: '지원시', hour: 3, minute: 20 },
        { code: '지헌시', hour: 4, minute: 17 },
        { code: '채영시', hour: 5, minute: 14 },
        { code: '나경시', hour: 6, minute: 1 },
        { code: '하영시', hour: 9, minute: 29 },
        { code: '지선시', hour: 11, minute: 23 },
        { code: '규리시', hour: 12, minute: 27 },
        { code: '111', hour: 1, minute: 11 },
        { code: '222', hour: 2, minute: 22 },
        { code: '333', hour: 3, minute: 33 },
        { code: '444', hour: 4, minute: 44 },
        { code: '555', hour: 5, minute: 55 },
        { code: '데뷔시', hour: 1, minute: 24 },
        { code: '약속시', hour: 21, minute: 0 },
        { code: '0000', hour: 0, minute: 0 },
        { code: '1111', hour: 11, minute: 11 }
    ];

    // =========================================================
    // TIME FUNCTIONS
    // =========================================================

    function nowMs() {
        return new Date().getTime();
    }

    function pad2(n) {
        return n < 10 ? '0' + n : String(n);
    }

    function kstDay(ms) {
        var d = new Date((ms || nowMs()) + 9 * 3600000);

        return d.getUTCFullYear() + '-' +
            pad2(d.getUTCMonth() + 1) + '-' +
            pad2(d.getUTCDate());
    }

    function kstHourMinute(ms) {
        var d = new Date((ms || nowMs()) + 9 * 3600000);

        return {
            hour: d.getUTCHours(),
            minute: d.getUTCMinutes()
        };
    }

    // =========================================================
    // LEVEL
    // =========================================================

    function levelForExp(exp) {
        return Math.floor(
            Math.sqrt(Math.max(0, exp) / 100)
        ) + 1;
    }

    function expForLevel(level) {
        var step = Math.max(1, level) - 1;
        return 100 * step * step;
    }

    // =========================================================
    // USER IDENTITY
    // =========================================================

    function identityOf(msg) {
        var author = msg.author || {};
        var hash = author.hash;

        if (hash) {
            return 'h:' + hash;
        }

        return 'n:' + msg.room + ':' +
            (author.name || '알수없음');
    }

    function displayNameOf(msg) {
        var name = (msg.author && msg.author.name) || '알수없음';

        return String(name).replace(/^\s+|\s+$/g, '');
    }

    // =========================================================
    // UTILITIES
    // =========================================================

    function matchMember(text) {
        var raw = String(text || '')
            .replace(/\s/g, '')
            .toLowerCase();

        if (!raw) return null;

        var exact = null;
        var partial = [];

        for (var i = 0; i < MEMBERS.length; i++) {
            var flat = MEMBERS[i]
                .replace(/\s/g, '')
                .toLowerCase();

            if (flat === raw) {
                exact = MEMBERS[i];
            } else if (flat.indexOf(raw) >= 0) {
                partial.push(MEMBERS[i]);
            }
        }

        if (exact) return exact;
        if (partial.length === 1) return partial[0];

        return null;
    }

    function parseDateInput(text) {
        var raw = String(text || '')
            .replace(/\s/g, '')
            .replace(/년/g, '-')
            .replace(/월/g, '-')
            .replace(/일/g, '');

        var m = raw.match(
            /^(\d{4})[-./]?(\d{1,2})[-./]?(\d{1,2})$/
        );

        if (!m) return null;

        var year = Number(m[1]);
        var month = Number(m[2]);
        var day = Number(m[3]);

        if (month < 1 || month > 12 || day < 1 || day > 31) {
            return null;
        }


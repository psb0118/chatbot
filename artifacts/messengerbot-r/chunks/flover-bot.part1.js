  return '곡 제목 구성 힌트: ' + getSongTitleProfile(song);
        }

        return '더 이상 제공할 정보 힌트가 없어요.\n정답을 입력하거나 !포기로 정답을 확인해 주세요.';
    }

    function getQuizAnswer(song, mode) {
        var album = getSongAlbumInfo(song);
        if (mode === 'album') return album.name;
        if (mode === 'year') return String(album.year || '');
        return song.title;
    }

    function getQuizQuestion(song, mode) {
        var album = getSongAlbumInfo(song);
        var related = getRelatedAlbumSongs(song);

        if (mode === 'album') {
            var picks = related.slice(0, 4);
            if (picks.length === 0) picks = [song.title];
            return '[ 앨범 맞히기 ]\n' +
                '다음 수록곡이 들어 있는 앨범의 이름을 맞혀 보세요!\n' +
                '수록곡: ' + picks.join(', ') + '\n' +
                '정답은 앨범명만 입력하면 돼요.\n!힌트 / !포기';
        }

        if (mode === 'year') {
            return '[ 발매 연도 맞히기 ]\n' +
                '다음 앨범이 발매된 연도를 숫자로 입력해 보세요!\n' +
                '앨범: ' + album.name + '\n' +
                '정답 예시: 2021\n!힌트 / !포기';
        }

        return '[ fromis_9 노래 퀴즈 ]\n' +
            '다음 정보를 보고 노래 제목을 맞혀 보세요!\n' +
            getSongQuizOpeningHint(song) + '\n' +
            '정답은 채팅으로 노래 제목을 입력하면 돼요.\n' +
            '!힌트 — 추가 정보 공개 / !포기 — 정답 공개';
    }

    function shuffleString(s) {
        var arr = String(s || '').split('');
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var tmp = arr[i];
            arr[i] = arr[j];
            arr[j] = tmp;
        }
        return arr.join('');
    }

    function chosungOf(text) {
        var initials = ['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
        var out = '';
        for (var i = 0; i < (text || '').length; i++) {
            var c = text.charCodeAt(i);
            if (c >= 0xAC00 && c <= 0xD7A3) {
                var idx = Math.floor((c - 0xAC00) / 588);
                out += initials[idx] || '';
            } else {
                out += text.charAt(i);
            }
        }
        return out;
    }

    function difficultyLabel(difficulty) {
        if (difficulty === 'easy') return '쉬움 (+5 EXP)';
        if (difficulty === 'hard') return '어려움 (+20 EXP)';
        return '보통 (+10 EXP)';
    }

    function normalizeDifficulty(value) {
        var v = String(value || '').trim();
        if (v === '쉬움' || v === 'easy') return 'easy';
        if (v === '어려움' || v === 'hard') return 'hard';
        return 'normal';
    }

    function quizReward(difficulty) {
        if (difficulty === 'easy') return 5;
        if (difficulty === 'hard') return 20;
        return 10;
    }

    function handleSongQuiz(db, msg, mode, difficulty) {
        var user = needUser(db, msg);
        if (!user) return;
        mode = mode || 'song';
        difficulty = normalizeDifficulty(difficulty);
        if (!db.songQuizRooms || typeof db.songQuizRooms !== 'object') db.songQuizRooms = {};
        var room = quizRoomKey(msg);
        if (db.songQuizRooms[room]) {
            say(msg, '이 방에는 이미 진행 중인 퀴즈가 있어요.\n!힌트 또는 !포기로 진행해 주세요.');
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
            say(msg, '현재 진행 중인 퀴즈가 없어요.\n!노래퀴즈, !앨범퀴즈, !연도퀴즈, !멤버퀴즈 또는 !초성퀴즈로 시작해 주세요.');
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
        var wq = db.wrongQuizRooms && db.wrongQuizRooms[room];
        if (wq) {
            delete db.wrongQuizRooms[room];
            saveDb(db);
            say(msg, '퀴즈 종료! 정답은 ' + wq.correct + ' 입니다.\n계속 복습: !오답퀴즈');
            return;
        }
        var quiz = db.songQuizRooms && db.songQuizRooms[room];
        if (!quiz) {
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

    function handleSongQuizAnswer(db, msg, answer) {
        var room = quizRoomKey(msg);
        var quiz = db.songQuizRooms && db.songQuizRooms[room];
        if (!quiz) return false;
        if (quiz.kind !== 'member' && (typeof quiz.songIndex !== 'number' || !SONGS[quiz.songIndex])) return false;
        var userId = db.links[identityOf(msg)];
        var user = userId && db.users[userId];
        if (!user) {
            say(msg, '정답 기록을 남기려면 먼저 !가입을 해 주세요.');
            return true;
        }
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
            addExp(user, quizReward(quiz.difficulty || 'normal'));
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
                q: String(quiz.question || '').split('\n')[1] || '',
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
        handleQuizRanking(db, msg, 'songQuizScores', '노래 퀴즈');
    }

    function handleMemberQuizRanking(db, msg) {
        handleQuizRanking(db, msg, 'memberQuizScores', '멤버 퀴즈');
    }

    function handleChosungQuizRanking(db, msg) {
        handleQuizRanking(db, msg, 'chosungQuizScores', '초성 퀴즈');
    }

    function handleQuizRanking(db, msg, scoreKey, title) {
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
            lines.push((i + 1) + '위. ' + rows[i].name + ' — ' + rows[i].correct + '곡');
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
        { code: '111', 
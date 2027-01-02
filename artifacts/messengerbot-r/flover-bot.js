(function () {

    // =========================================================
    // FLOVER BOT - CONFIG
    // =========================================================

    var CONFIG = {
        DB_NAME: 'flover_data.json',
        NAME_MAX: 20,
        EXP_PER_MESSAGE: 2,
        MESSAGE_COOLDOWN_MS: 1000,
        TIMETABLE_EXP: 100,
        EASTER_EGGS: true,

        // !무력화 명령어를 사용할 수 있는 관리자 회원번호
        // !정보 명령어로 본인 회원번호를 확인한 뒤 아래 배열에 문자열로 입력하세요.
        ADMIN_USER_IDS: ['874728'],
        // 선택 사항: 기존 관리자 연결이 모호할 때 신뢰할 기기 키를 직접 고정합니다.
        // 예: ['h:기기식별해시'] — 공개 채팅에 공유하지 마세요.
        ADMIN_IDENTITY_KEYS: []

        // 무력화는 관리자가 다시 !무력화를 입력할 때까지 유지됩니다.
    };

    // =========================================================
    // MEMBERS
    // =========================================================

    var MEMBERS = [
        '이새롬',
        '송하영',
        '장규리',
        '박지원',
        '노지선',
        '이서연',
        '이채영',
        '이나경',
        '백지헌'
    ];

    // =========================================================
    // BIRTHDAYS (월/일)
    // =========================================================

    var BIRTHDAYS = [
        { name: '이새롬', month: 1, day: 7 },
        { name: '송하영', month: 9, day: 29 },
        { name: '장규리', month: 12, day: 27 },
        { name: '박지원', month: 3, day: 20 },
        { name: '노지선', month: 11, day: 23 },
        { name: '이서연', month: 1, day: 22 },
        { name: '이채영', month: 5, day: 14 },
        { name: '이나경', month: 6, day: 1 },
        { name: '백지헌', month: 4, day: 17 }
    ];

    // =========================================================
    // HISTORY (월/일 → 사건)
    // =========================================================

    var HISTORY = [
        { month: 11, day: 30, text: '유리구두 발매일 (2017)' },
        { month: 1, day: 24, text: 'fromis_9 데뷔 (To. Heart, 2018)' },
        { month: 10, day: 10, text: 'LOVE BOMB 발매 (From.9, 2018)' },
        { month: 4, day: 1, text: 'fromis_9 일본 데뷔 (2026)' }
    ];

    var POSITIONS = {
        '이새롬': '팀장, 리드댄서, 보컬, 래퍼, 비주얼',
        '송하영': '부리더, 리드보컬, 메인댄서',
        '장규리': '리드보컬',
        '박지원': '메인보컬',
        '노지선': '리드댄서, 서브보컬',
        '이서연': '메인래퍼, 보컬',
        '이채영': '메인댄서, 리드래퍼, 서브보컬',
        '이나경': '리드댄서, 서브보컬, 비주얼',
        '백지헌': '서브보컬, 막내'
    };

    // =========================================================
    // SONGS
    // =========================================================

    var SONGS = [
        { title: '유리구두 (Glass Shoes)', album: '유리구두 · 2017-11-30' },

        { title: '나에게로 오는 길 (Intro.)', album: 'To. Heart · 2018' },
        { title: 'To Heart', album: 'To. Heart · 2018' },
        { title: '환상속의 그대 (Miracle)', album: 'To. Heart · 2018' },
        { title: '피노키오 (Pinocchio)', album: 'To. Heart · 2018' },
        { title: 'Be With You', album: 'To. Heart · 2018' },
        { title: '유리구두 (MAMA Ver.)', album: 'To. Heart · 2018' },

        { title: '다가가고 싶어 (Close To You)', album: 'To. Day · 2018' },
        { title: '너를 따라, 너에게 (Think of You)', album: 'To. Day · 2018' },
        { title: '두근두근 (DKDK)', album: 'To. Day · 2018' },
        { title: '22세기 소녀 (22Century Girl)', album: 'To. Day · 2018' },
        { title: 'CLOVER', album: 'To. Day · 2018' },
        { title: 'FIRST LOVE', album: 'To. Day · 2018' },

        { title: 'LOVE BOMB', album: 'From.9 · 2018' },
        { title: 'DANCING QUEEN', album: 'From.9 · 2018' },
        { title: '물들어 (Coloring)', album: 'From.9 · 2018' },
        { title: '두근두근 (From.9 Ver.)', album: 'From.9 · 2018' },
        { title: '22세기 소녀 (From.9 Ver.)', album: 'From.9 · 2018' },

        { title: 'FUN!', album: 'FUN FACTORY · 2019' },
        { title: 'LOVE RUMPUMPUM', album: 'FUN FACTORY · 2019' },
        { title: 'FLY HIGH', album: 'FUN FACTORY · 2019' },

        { title: 'Feel Good (SECRET CODE)', album: 'My Little Society · 2020' },
        { title: 'Weather', album: 'My Little Society · 2020' },
        { title: '별의 밤 (Starry Night)', album: 'My Little Society · 2020' },
        { title: 'Somebody to love', album: 'My Little Society · 2020' },
        { title: '물고기 (Mulgogi)', album: 'My Little Society · 2020' },

        { title: 'Airplane Mode', album: '9 WAY TICKET · 2021' },
        { title: 'WE GO', album: '9 WAY TICKET · 2021' },
        { title: 'Promise', album: '9 WAY TICKET · 2021' },

        { title: 'Talk & Talk', album: 'Talk & Talk · 2021' },

        { title: 'Escape Room', album: 'Midnight Guest · 2022' },
        { title: 'DM', album: 'Midnight Guest · 2022' },
        { title: 'Love is Around', album: 'Midnight Guest · 2022' },
        { title: 'Hush Hush', album: 'Midnight Guest · 2022' },
        { title: '0g', album: 'Midnight Guest · 2022' },

        { title: 'Up And', album: 'from our Memento Box · 2022' },
        { title: 'Stay This Way', album: 'from our Memento Box · 2022' },
        { title: 'Blind Letter', album: 'from our Memento Box · 2022' },
        { title: 'Cheese', album: 'from our Memento Box · 2022' },
        { title: 'Rewind', album: 'from our Memento Box · 2022' },

        { title: 'Attitude', album: 'Unlock My World · 2023' },
        { title: '#menow', album: 'Unlock My World · 2023' },
        { title: 'Wishlist', album: 'Unlock My World · 2023' },
        { title: 'In the Mirror', album: 'Unlock My World · 2023' },
        { title: "Don't Care", album: 'Unlock My World · 2023' },
        { title: 'Prom Night', album: 'Unlock My World · 2023' },
        { title: 'Bring It On', album: 'Unlock My World · 2023' },
        { title: 'What I Want', album: 'Unlock My World · 2023' },
        { title: 'My Night Routine', album: 'Unlock My World · 2023' },
        { title: '눈맞춤 (Eye Contact)', album: 'Unlock My World · 2023' },

        { title: 'Supersonic', album: 'Supersonic · 2024' },
        { title: 'Beat the Heat', album: 'Supersonic · 2024' },
        { title: 'Take A Chance', album: 'Supersonic · 2024' },

        { title: 'from', album: 'from · 2024' },

        { title: 'LIKE YOU BETTER', album: "From Our 20's · 2025" },
        { title: 'REBELUTIONAL', album: "From Our 20's · 2025" },
        { title: 'Love=Disaster', album: "From Our 20's · 2025" },
        { title: 'Strawberry Mimosa', album: "From Our 20's · 2025" },
        { title: 'Twisted Love', album: "From Our 20's · 2025" },
        { title: 'Merry Go Round', album: "From Our 20's · 2025" },

        { title: '하얀 그리움 (White Memories)', album: '하얀 그리움 · 2025' },

        { title: 'LIKE YOU BETTER (Japanese ver.)', album: 'Japan 1st EP · 2026-04-01' },
        { title: 'Love=Disaster (Japanese ver.)', album: 'Japan 1st EP · 2026-04-01' },
        { title: 'Sky Runner', album: 'Japan 1st EP · 2026-04-01' },

        { title: 'ETERNAL', album: 'Glow ME · 2026' },
        { title: 'Vitamin ME', album: 'Glow ME · 2026' },
        { title: 'Pocket Treat', album: 'Glow ME · 2026' },
        { title: 'Blue Heart', album: 'Glow ME · 2026' },
        { title: 'Screen Time', album: 'Glow ME · 2026' },
        { title: 'Teacher', album: 'Glow ME · 2026' },
        { title: 'Cold Blood', album: 'Glow ME · 2026' },
        { title: 'Why do I cry?', album: 'Glow ME · 2026' },
        { title: 'DAY1', album: 'Glow ME · 2026' },
        { title: 'Wonderland', album: 'Glow ME · 2026' },

        { title: '별 (Star)', album: 'Cyworld BGM · 2021' },
        { title: 'Stay Alive', album: '크레이지 러브 OST · 2022' },
        { title: '달빛바다 (Sea of Moonlight)', album: '여름방학 프로젝트 · 2022' },
        { title: 'Love Me Back', album: 'Operation: True Love OST · 2023' },
        { title: 'Touchdown', album: 'The Winning Try OST · 2025' },
        { title: 'Swipe It Out', album: '월간남친 OST · 2026' }
    ];

    // =========================================================
    // SONG QUIZ
    // =========================================================

    function quizRoomKey(msg) {
        return String(msg.room || 'default');
    }

    function normalizeSongAnswer(value) {
        return String(value || '')
            .toLowerCase()
            .replace(/\([^)]*\)/g, '')
            .replace(/[\s\-_.!?,:;~'"`#=＋+＆&]/g, '')
            .replace(/[^가-힣a-z0-9]/g, '');
    }

    function songAnswerMatches(answer, song) {
        var raw = String(answer || '').toLowerCase().replace(/^\s+|\s+$/g, '');
        var title = String(song.title || '');
        var variants = [title];
        var parens = title.match(/\(([^)]+)\)/g);
        if (parens) {
            for (var i = 0; i < parens.length; i++) {
                variants.push(parens[i].replace(/[()]/g, ''));
            }
        }
        var normalized = normalizeSongAnswer(raw);
        if (!normalized) return false;
        for (var j = 0; j < variants.length; j++) {
            var candidate = normalizeSongAnswer(variants[j]);
            if (candidate && normalized === candidate) return true;
        }
        return false;
    }

    function getSongAlbumInfo(song) {
        var raw = String(song.album || '앨범 정보 없음').replace(/^\s+|\s+$/g, '');
        var separator = raw.lastIndexOf(' · ');
        var name = raw;
        var year = '';

        if (separator >= 0) {
            name = raw.substring(0, separator).replace(/^\s+|\s+$/g, '');
            year = raw.substring(separator + 3).replace(/^\s+|\s+$/g, '');
        }

        var yearMatch = year.match(/^\d{4}/);

        return {
            name: name,
            year: yearMatch ? yearMatch[0] : '',
            full: raw
        };
    }

    function getRelatedAlbumSongs(song) {
        var related = [];
        var seen = {};

        for (var i = 0; i < SONGS.length; i++) {
            var candidate = SONGS[i];

            if (!candidate || candidate.album !== song.album) continue;
            if (candidate.title === song.title) continue;
            if (seen[candidate.title]) continue;

            seen[candidate.title] = true;
            related.push(candidate.title);
        }

        return related;
    }

    function getSongTitleProfile(song) {
        var title = String(song.title || '').replace(/\([^)]*\)/g, '').replace(/^\s+|\s+$/g, '');
        var words = title ? title.split(/\s+/) : [];
        var details = [];

        details.push('공백 기준 ' + words.length + '개 단어');

        if (/[가-힣]/.test(title) && /[a-z]/i.test(title)) {
            details.push('한글과 영문이 함께 사용된 제목');
        } else if (/[가-힣]/.test(title)) {
            details.push('한글로 표기된 제목');
        } else if (/[a-z]/i.test(title)) {
            details.push('영문으로 표기된 제목');
        }

        if (/\d/.test(title)) details.push('숫자가 포함된 제목');
        if (/[#=]/.test(title)) details.push('특수기호가 포함된 제목');

        return details.join(', ');
    }

    function getSongQuizOpeningHint(song) {
        var album = getSongAlbumInfo(song);
        var albumMatchesTitle = normalizeSongAnswer(album.name) === normalizeSongAnswer(song.title);
        var lines = ['[ 첫 번째 정보 힌트 ]'];

        if (albumMatchesTitle) {
            lines.push('발매 연도: ' + (album.year || '연도 정보 없음'));
            lines.push('앨범명과 곡명이 같은 이름인 작품입니다.');
        } else {
            lines.push('수록 앨범: ' + album.name);
            if (album.year) lines.push('발매 연도: ' + album.year);
        }

        return lines.join('\n');
    }

    function getSongQuizHint(song, stage) {
        var album = getSongAlbumInfo(song);
        var related = getRelatedAlbumSongs(song);

        if (stage === 1) {
            if (related.length > 0) {
                var examples = [];
                var count = Math.min(3, related.length);

                for (var i = 0; i < count; i++) {
                    examples.push(related[i]);
                }

                return '같은 앨범에 수록된 다른 곡: ' + examples.join(', ');
            }

            return '앨범 정보: ' + album.full + '\n이 앨범에 수록된 곡을 떠올려 보세요.';
        }

        if (stage === 2) {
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
        var dailyActive = db.dailyQuizRooms && db.dailyQuizRooms[room];
        if (dailyActive && dailyActive.date === kstDay(nowMs())) {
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
        if (!saveOrNotify(db, msg)) { delete db.songQuizRooms[room]; return; }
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
                if (!saveOrNotify(db, msg)) return;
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
        if (!saveOrNotify(db, msg)) return;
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
                if (!saveOrNotify(db, msg)) return;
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
        if (!saveOrNotify(db, msg)) return;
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
        var userId = linkedUserId(db, msg);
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
            if (!saveOrNotify(db, msg)) return true;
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
            if (!saveOrNotify(db, msg)) return true;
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
        if (author.hash) return 'h:' + author.hash;
        // hash가 없으면 방 이름과 닉네임을 함께 사용해 다른 방의 동명이인과 분리합니다.
        var name = String(author.name || '알수없음').replace(/^\s+|\s+$/g, '');
        return 'n:' + String(msg.room || 'default') + ':' + name;
    }

    function rememberIdentityAliases(db, msg, userId) {
        var author = msg.author || {};
        var name = String(author.name || '').replace(/^\s+|\s+$/g, '');
        if (!name || name === '알수없음' || !userId || !db.users[userId]) return;
        var nameKey = 'n:' + String(msg.room || 'default') + ':' + name;
        var existing = db.links[nameKey];
        if (existing === '__AMBIGUOUS__') return;
        if (existing && db.users[existing] && existing !== userId) {
            db.links[nameKey] = '__AMBIGUOUS__';
            return;
        }
        db.links[nameKey] = userId;
    }

    function linkedUserId(db, msg) {
        var identity = identityOf(msg);
        var direct = db.links[identity];
        if (direct === '__AMBIGUOUS__') return false;
        if (direct && db.users[direct]) {
            rememberIdentityAliases(db, msg, direct);
            return direct;
        }
        var author = msg.author || {};
        var authorName = String(author.name || '').replace(/^\s+|\s+$/g, '');
        if (!authorName || authorName === '알수없음') return null;
        var roomNameKey = 'n:' + String(msg.room || 'default') + ':' + authorName;
        var alias = db.links[roomNameKey];
        if (alias === '__AMBIGUOUS__') return false;
        if (alias && db.users[alias]) {
            db.links[identity] = alias;
            rememberIdentityAliases(db, msg, alias);
            return alias;
        }
        // 구버전 전역 닉네임 키는 hash가 없는 기기에서만 한 번 이전합니다.
        if (!author.hash) {
            var legacyNameKey = 'n:' + authorName;
            var legacyAlias = db.links[legacyNameKey];
            if (legacyAlias === '__AMBIGUOUS__') return false;
            if (legacyAlias && db.users[legacyAlias]) {
                db.links[identity] = legacyAlias;
                var pins = db.adminIdentityPins && db.adminIdentityPins[legacyAlias];
                if (Array.isArray(pins)) {
                    for (var pi = 0; pi < pins.length; pi++) {
                        if (pins[pi] === legacyNameKey) pins[pi] = identity;
                    }
                }
                rememberIdentityAliases(db, msg, legacyAlias);
                return legacyAlias;
            }
        }
        return null;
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

        var probe = new Date(Date.UTC(year, month - 1, day));

        if (
            probe.getUTCFullYear() !== year ||
            probe.getUTCMonth() + 1 !== month ||
            probe.getUTCDate() !== day
        ) {
            return null;
        }

        return year + '-' + pad2(month) + '-' + pad2(day);
    }

    function pick(list) {
        return list[Math.floor(Math.random() * list.length)];
    }

    function makeMemberId(db) {
        for (var attempt = 0; attempt < 300; attempt++) {
            var id = String(
                100000 + Math.floor(Math.random() * 900000)
            );

            if (!db.users[id]) return id;
        }

        var seq = 100000;

        while (db.users[String(seq)]) {
            seq++;
        }

        return String(seq);
    }

    // =========================================================
    // DATABASE
    // =========================================================

    function emptyDb() {
        return {
            version: 7,
            users: {},
            links: {},
            songQuizRooms: {},
            songQuizScores: {},
            memberQuizScores: {},
            chosungQuizScores: {},
            joinLog: {},
            joinEvents: [],
            unmatchedJoinLeave: [],
            roomExp: {},
            birthdayAnnounced: {},
            timetableReminded: {},
            backup: null,
            settings: { expDailyCap: 0, expRoomCap: 0 },
            timeBypassActive: false,
            messageCount: 0,
            dailyQuizRooms: {},
            dailyQuizScores: {},
            lastMonthAnnounced: {},
            adminAlerts: [],
            adminIdentityPins: {}
        };
    }

    function loadDb() {
        var raw = null;
        var loadFailed = false;

        try {
            if (Database.exists(CONFIG.DB_NAME)) {
                raw = Database.readObject(CONFIG.DB_NAME);
                if (!raw || typeof raw !== 'object') loadFailed = true;
            }
        } catch (e) {
            loadFailed = true;
            Log.e('DB 읽기 실패: ' + e, false);
        }

        if (!raw || typeof raw !== 'object') {
            var empty = emptyDb();
            // 읽기 오류 때 빈 DB로 원본을 덮어쓰지 않도록 표시합니다.
            if (loadFailed) empty._loadFailed = true;
            return empty;
        }

        var db = emptyDb();

        db.version = 7;

        db.users = raw.users &&
            typeof raw.users === 'object'
            ? raw.users
            : {};

        db.links = raw.links && typeof raw.links === 'object' && !Array.isArray(raw.links) ? raw.links : {};

        db.adminIdentityPins = raw.adminIdentityPins && typeof raw.adminIdentityPins === 'object' && !Array.isArray(raw.adminIdentityPins)
            ? raw.adminIdentityPins : {};
        // 관리자 연결이 단일 해시로 확인될 때만 해당 기기를 자동 고정합니다.
        var configuredAdminIds = CONFIG.ADMIN_USER_IDS || [];
        for (var api = 0; api < configuredAdminIds.length; api++) {
            var adminId = String(configuredAdminIds[api] || '');
            if (!adminId || Object.prototype.hasOwnProperty.call(db.adminIdentityPins, adminId)) continue;
            var hashKeys = [], nameKeys = [];
            for (var lk in db.links) {
                if (!db.links.hasOwnProperty(lk) || db.links[lk] !== adminId) continue;
                if (lk.indexOf('h:') === 0) hashKeys.push(lk);
                else if (lk.indexOf('n:') === 0) nameKeys.push(lk);
            }
            var candidates = hashKeys.length ? hashKeys : nameKeys;
            db.adminIdentityPins[adminId] = candidates.length === 1 ? [candidates[0]] : [];
        }

        db.songQuizRooms = raw.songQuizRooms &&
            typeof raw.songQuizRooms === 'object'
            ? raw.songQuizRooms
            : {};

        db.songQuizScores = raw.songQuizScores &&
            typeof raw.songQuizScores === 'object'
            ? raw.songQuizScores
            : {};

        // joinLog 마이그레이션: 예전 평면 구조 {name:{joins,leaves}} 는
        // '__all__' 방 아래로 옮깁니다.
        if (raw.joinLog && typeof raw.joinLog === 'object') {
            var migratedJoinLog = {};
            var hasOld = false;
            for (var jk in raw.joinLog) {
                if (!raw.joinLog.hasOwnProperty(jk)) continue;
                var jv = raw.joinLog[jk];
                if (jv && typeof jv === 'object' &&
                    (jv.joins !== undefined || jv.leaves !== undefined) &&
                    jv.joins !== undefined && typeof jv.joins === 'number') {
                    hasOld = true;
                    break;
                }
            }
            if (hasOld) {
                migratedJoinLog['__all__'] = raw.joinLog;
                db.joinLog = migratedJoinLog;
            } else {
                db.joinLog = raw.joinLog;
            }
        } else {
            db.joinLog = {};
        }

        db.memberQuizScores = raw.memberQuizScores &&
            typeof raw.memberQuizScores === 'object'
            ? raw.memberQuizScores
            : {};

        db.chosungQuizScores = raw.chosungQuizScores &&
            typeof raw.chosungQuizScores === 'object'
            ? raw.chosungQuizScores
            : {};

        db.unmatchedJoinLeave = raw.unmatchedJoinLeave &&
            Array.isArray(raw.unmatchedJoinLeave)
            ? raw.unmatchedJoinLeave
            : [];

        db.joinEvents = Array.isArray(raw.joinEvents) ? raw.joinEvents : [];

        db.roomExp = raw.roomExp &&
            typeof raw.roomExp === 'object'
            ? raw.roomExp
            : {};

        db.birthdayAnnounced = raw.birthdayAnnounced &&
            typeof raw.birthdayAnnounced === 'object'
            ? raw.birthdayAnnounced
            : {};

        db.timetableReminded = raw.timetableReminded &&
            typeof raw.timetableReminded === 'object' &&
            !Array.isArray(raw.timetableReminded)
            ? raw.timetableReminded
            : {};

        db.backup = (raw.backup && typeof raw.backup === 'object')
            ? raw.backup
            : null;

        if (raw.settings && typeof raw.settings === 'object') {
            db.settings = {
                expDailyCap: typeof raw.settings.expDailyCap === 'number'
                    ? raw.settings.expDailyCap : 0,
                expRoomCap: typeof raw.settings.expRoomCap === 'number'
                    ? raw.settings.expRoomCap : 0
            };
        } else {
            db.settings = { expDailyCap: 0, expRoomCap: 0 };
        }

        db.timeBypassActive = raw.timeBypassActive === true;

        db.messageCount = typeof raw.messageCount === 'number' ? raw.messageCount : 0;

        db.dailyQuizRooms = raw.dailyQuizRooms && typeof raw.dailyQuizRooms === 'object'
            ? raw.dailyQuizRooms : {};

        db.dailyQuizScores = raw.dailyQuizScores && typeof raw.dailyQuizScores === 'object'
            ? raw.dailyQuizScores : {};

        db.lastMonthAnnounced = raw.lastMonthAnnounced &&
            typeof raw.lastMonthAnnounced === 'object' &&
            !Array.isArray(raw.lastMonthAnnounced)
            ? raw.lastMonthAnnounced
            : {};

        db.adminAlerts = Array.isArray(raw.adminAlerts) ? raw.adminAlerts : [];

        return db;
    }

    function saveDb(db) {
        if (db && db._loadFailed) {
            Log.e('DB 읽기 실패 상태라 저장을 막았습니다.', false);
            return false;
        }
        try {
            Database.writeObject(CONFIG.DB_NAME, db);
            return true;
        } catch (e) {
            Log.e('DB 저장 실패: ' + e, false);
            return false;
        }
    }

    function saveOrNotify(db, msg) {
        if (saveDb(db)) return true;
        say(msg, '데이터 저장에 실패했어요. 잠시 후 다시 시도해 주세요.');
        return false;
    }

    // =========================================================
    // MESSAGE
    // =========================================================

    function say(msg, text) {
        try {
            msg.reply(String(text));
        } catch (e) {
            Log.e('답장 실패: ' + e, false);
        }
    }

    // =========================================================
    // USER MANAGEMENT
    // =========================================================

    function currentUser(db, msg) {
        var id = linkedUserId(db, msg);

        if (!id || !db.users[id]) {
            return null;
        }

        var u = db.users[id];
        if (typeof u.streakDays !== 'number') u.streakDays = 0;
        if (typeof u.lastStreakDate !== 'string') u.lastStreakDate = '';
        if (!Array.isArray(u.quizWrong)) u.quizWrong = [];
        if (typeof u.expDate !== 'string') u.expDate = '';
        if (typeof u.expToday !== 'number') u.expToday = 0;

        return u;
    }

    function needUser(db, msg) {
        var user = currentUser(db, msg);

        if (!user) {
            say(msg, '아직 가입하지 않았어요.\n"!가입" 을 먼저 보내 주세요.');
            return null;
        }

        return user;
    }

    var CACHE_TTL_MS = 30 * 24 * 60 * 60 * 1000;

    function pruneCaches(db) {
        var now = nowMs();
        var cutoff = now - CACHE_TTL_MS;

        // 입퇴장 후보: 30일 지난 항목 제거 (문자열/객체 모두 지원)
        if (Array.isArray(db.unmatchedJoinLeave)) {
            var kept = [];
            for (var i = 0; i < db.unmatchedJoinLeave.length; i++) {
                var e = db.unmatchedJoinLeave[i];
                var at = (typeof e === 'object' && e) ? (e.at || 0) : now;
                if (at === 0 || at >= cutoff) kept.push(e);
            }
            db.unmatchedJoinLeave = kept;
        }

        // 입퇴장 이벤트: 30일 지난 항목 제거
        if (Array.isArray(db.joinEvents)) {
            var keptEvents = [];
            for (var ei = 0; ei < db.joinEvents.length; ei++) {
                var ev = db.joinEvents[ei];
                if (ev && typeof ev.at === 'number' && ev.at >= cutoff) keptEvents.push(ev);
            }
            db.joinEvents = keptEvents.slice(-500);
        }

        // 오답 노트: 30일 지난 항목 제거
        for (var id in db.users || {}) {
            if (!db.users.hasOwnProperty(id)) continue;
            var u = db.users[id];
            if (!u || !Array.isArray(u.quizWrong)) continue;
            var kq = [];
            for (var q = 0; q < u.quizWrong.length; q++) {
                var w = u.quizWrong[q];
                var wat = (w && typeof w.at === 'number') ? w.at : now;
                if (wat >= cutoff) kq.push(w);
            }
            u.quizWrong = kq;
        }
    }

    function currentWeekKey() {
        var d = new Date(nowMs() + 9 * 3600000);
        var jan1 = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
        var days = Math.floor((d.getTime() - jan1.getTime()) / 86400000);
        var week = Math.floor((days + jan1.getUTCDay()) / 7);
        return d.getUTCFullYear() + '-W' + week;
    }

    function currentMonthKey() {
        var d = new Date(nowMs() + 9 * 3600000);
        return d.getUTCFullYear() + '-' + pad2(d.getUTCMonth() + 1);
    }

    function announceMonthlyTop(db, msg) {
        var key = currentMonthKey();
        var room = quizRoomKey(msg);
        if (!db.lastMonthAnnounced || typeof db.lastMonthAnnounced !== 'object')
            db.lastMonthAnnounced = {};
        if (db.lastMonthAnnounced[room] === key) return;
        var rows = [];
        for (var id in db.users || {}) {
            if (!db.users.hasOwnProperty(id)) continue;
            var u = db.users[id];
            if (!u) continue;
            var exp = u.expMonthKey === key ? (u.monthExp || 0) : 0;
            rows.push({ name: u.name, exp: exp });
        }
        rows.sort(function (a, b) { return b.exp - a.exp; });
        if (rows.length < 3 || rows[0].exp <= 0) return;
        db.lastMonthAnnounced[room] = key;
        var lines = ['🏆 이번 달 EXP 상위 3명'];
        for (var i = 0; i < 3; i++) {
            lines.push((i + 1) + '위. ' + rows[i].name + ' — ' + rows[i].exp + ' EXP');
        }
        say(msg, lines.join('\n'));
    }

    function addExp(user, amount) {
        user.totalExp = Math.max(
            0,
            (user.totalExp || 0) + amount
        );
        var mk = currentMonthKey();
        if (user.expMonthKey !== mk) {
            user.expMonthKey = mk;
            user.monthExp = 0;
        }
        user.monthExp = Math.max(0, (user.monthExp || 0) + amount);
    }

    function recordActivity(db, msg) {
        var user = currentUser(db, msg);

        if (!user) return;

        var now = nowMs();

        if (
            now - (user.lastMessageAt || 0) <
            CONFIG.MESSAGE_COOLDOWN_MS
        ) {
            return;
        }

        var cap = (db.settings && typeof db.settings.expDailyCap === 'number')
            ? db.settings.expDailyCap : 0;
        var roomCap = (db.settings && typeof db.settings.expRoomCap === 'number')
            ? db.settings.expRoomCap : 0;
        var day = kstDay(now);

        if (cap > 0) {
            if (user.expDate !== day) {
                user.expDate = day;
                user.expToday = 0;
            }
            if ((user.expToday || 0) + CONFIG.EXP_PER_MESSAGE > cap) {
                return;
            }
        }

        if (roomCap > 0) {
            if (!db.roomExp || typeof db.roomExp !== 'object') db.roomExp = {};
            var room = quizRoomKey(msg);
            if (!db.roomExp[room] || typeof db.roomExp[room] !== 'object')
                db.roomExp[room] = {};
            if (db.roomExp[room].date !== day) {
                db.roomExp[room] = { date: day, amount: 0 };
            }
            if (db.roomExp[room].amount + CONFIG.EXP_PER_MESSAGE > roomCap) {
                return;
            }
            db.roomExp[room].amount += CONFIG.EXP_PER_MESSAGE;
        }

        var today = day;
        if (user.lastStreakDate !== today) {
            var yesterday = kstDay(now - 86400000);
            if (user.lastStreakDate === yesterday) {
                user.streakDays = (user.streakDays || 0) + 1;
            } else {
                user.streakDays = 1;
            }
            user.lastStreakDate = today;
        }

        user.lastMessageAt = now;
        addExp(user, CONFIG.EXP_PER_MESSAGE);
        if (cap > 0) {
            user.expToday = (user.expToday || 0) + CONFIG.EXP_PER_MESSAGE;
        }
    }

    // =========================================================
    // SIGN UP
    // =========================================================

    function handleSignUp(db, msg) {
        var identity = identityOf(msg);
        var linked = linkedUserId(db, msg);

        if (linked === false) {
            say(msg, '같은 닉네임으로 연결된 기존 계정이 여러 개 있어요. 중복 가입을 막기 위해 가입을 중단했어요. 기존 회원번호로 !연동을 진행해 주세요.');
            return;
        }

        if (linked && db.users[linked]) {
            say(
                msg,
                '🎉 이미 가입한 회원이에요 🍀\n👤 이름 : ' + db.users[linked].name +
                '\n🆔 회원번호 : ' + linked
            );
            return;
        }

        var name = displayNameOf(msg);

        if (!name || name === '알수없음') {
            say(msg, '닉네임을 읽을 수 없어요.');
            return;
        }

        if (name.length > CONFIG.NAME_MAX) {
            name = name.slice(0, CONFIG.NAME_MAX);
        }

        var id = makeMemberId(db);

        db.users[id] = {
            name: name,
            fav: '',
            since: '',
            totalExp: 0,
            lastMessageAt: 0,
            timeSlots: {},
            streakDays: 0,
            lastStreakDate: '',
            quizWrong: []
        };

        db.links[identity] = id;
        rememberIdentityAliases(db, msg, id);

        if (!saveDb(db)) {
            say(msg, '회원가입 정보 저장에 실패했어요. 잠시 후 다시 !가입을 시도해 주세요.');
            return;
        }

        say(
            msg,
            '🎉 회원가입 완료 🍀\n👤 이름 : ' + name +
            '\n🆔 회원번호 : ' + id
        );
    }

    // =========================================================
    // LINK
    // =========================================================

    function handleLink(db, msg, args) {
        var code = String(args[0] || '')
            .replace(/[^0-9]/g, '');

        if (!code) {
            say(msg, '사용법: !연동 회원번호');
            return;
        }

        var user = db.users[code];

        if (!user) {
            say(msg, '해당 회원번호를 찾을 수 없어요.');
            return;
        }

        var identity = identityOf(msg);
        if (isConfiguredAdminId(code) && !isTrustedAdminIdentity(db, msg, code)) {
            say(msg, '관리자 계정은 기존에 등록된 기기에서만 연동할 수 있어요.');
            return;
        }
        var linked = linkedUserId(db, msg);
        var changed = !!(linked && linked !== code && db.users[linked]);

        db.links[identity] = code;
        rememberIdentityAliases(db, msg, code);

        if (!saveDb(db)) {
            say(msg, '회원 연동 정보 저장에 실패했어요. 잠시 후 다시 !연동을 시도해 주세요.');
            return;
        }

        say(
            msg,
            (changed ? '기존 연결을 새 회원번호로 바꿨어요.\n' : '') +
            '🔗 연동 완료 🍀\n👤 이름 : ' + user.name +
            '\n🆔 회원번호 : ' + code
        );
    }

    // =========================================================
    // INFO
    // =========================================================

    function handleInfo(db, msg) {
        var user = needUser(db, msg);

        if (!user) return;

        var id = linkedUserId(db, msg);

        say(
            msg,
            '👤 내 정보\n' +
            '👤 이름 : ' + user.name +
            '\n🆔 회원번호 : ' + id +
            '\n💖 최애 : ' + (user.fav || '없음') +
            '\n🗓️ 입덕 : ' + (user.since || '없음') +
            '\n📈 레벨 : Lv.' + levelForExp(user.totalExp) +
            '\n📈 EXP : ' + user.totalExp +
            '\n⬆️ 다음 레벨까지 ' + Math.max(0, expForLevel(levelForExp(user.totalExp) + 1) - (user.totalExp || 0)) + ' EXP' +
            '\n🔥 연속 출석 ' + (user.streakDays || 0) + '일' +
            '\n💬 채팅 +2 EXP (1초 쿨다운) · 시공표 +100 EXP'
        );
    }

    // =========================================================
    // FAVORITE
    // =========================================================

    function handleFav(db, msg) {
        var user = needUser(db, msg);

        if (!user) return;

        say(
            msg,
            user.fav
                ? '💖 내 최애 : ' + user.fav
                : '아직 최애를 등록하지 않았어요.\n!최애등록 멤버'
        );
    }

    function handleSetFav(db, msg, args) {
        var user = needUser(db, msg);

        if (!user) return;

        var text = args.join(' ');
        var member = matchMember(text);

        if (!member) {
            say(
                msg,
                '멤버를 찾을 수 없어요.\n' +
                MEMBERS.join(', ')
            );
            return;
        }

        user.fav = member;
        if (!saveOrNotify(db, msg)) return;
        say(msg, '😍 최애를 ' + member + ' 님으로 등록했어요!');
    }

    // =========================================================
    // DEBUT DATE
    // =========================================================

    function handleSince(db, msg) {
        var user = needUser(db, msg);

        if (!user) return;

        say(
            msg,
            user.since
                ? '🗓️ 입덕일 : ' + user.since
                : '아직 입덕일을 등록하지 않았어요.'
        );
    }

    function handleSetSince(db, msg, args) {
        var user = needUser(db, msg);

        if (!user) return;

        var day = parseDateInput(args.join(' '));

        if (!day) {
            say(msg, '사용법: !입덕등록 2021-05-04');
            return;
        }

        user.since = day;
        if (!saveOrNotify(db, msg)) return;
        say(msg, '🗓️ 입덕일을 ' + day + ' 로 저장했어요!');
    }

    // =========================================================
    // RENAME
    // =========================================================

    function handleRename(db, msg, args) {
        var user = needUser(db, msg);

        if (!user) return;

        var name = args.join(' ')
            .replace(/^\s+|\s+$/g, '');

        if (!name) {
            say(msg, '사용법: !이름변경 이름');
            return;
        }

        if (name.length > CONFIG.NAME_MAX) {
            say(msg, '이름은 ' + CONFIG.NAME_MAX + '자 이내로 정해 주세요.');
            return;
        }

        var before = user.name;
        var oldIdentity = identityOf(msg);
        var oldId = linkedUserId(db, msg);

        user.name = name;

        // hash가 없는 구버전 앱에서도 이름 변경 뒤 같은 계정으로 이어지게 합니다.
        if (!(msg.author && msg.author.hash) && oldId) {
            var newIdentity = 'n:' + msg.room + ':' + name;
            if (oldIdentity !== newIdentity) {
                delete db.links[oldIdentity];
                db.links[newIdentity] = oldId;
            }
        }

        if (!saveOrNotify(db, msg)) return;
        say(msg, '🆔 이름을 ' + before + ' → ' + name + ' 으로 바꿨어요!');
    }

    // =========================================================
    // SONG RECOMMENDATION
    // =========================================================

    function handleRecommend(db, msg) {
        if (SONGS.length === 0) {
            say(msg, '추천곡 목록이 비어 있어요.');
            return;
        }

        var song = pick(SONGS);

        say(
            msg,
            '🎵 오늘의 추천곡\n' +
            song.title +
            ' — fromis_9\n' +
            '💿 ' + song.album
        );
    }

    // =========================================================
    // TIMETABLE
    // =========================================================

    function slotHour12(slot) {
        var h = slot.hour % 12;
        return h === 0 ? 12 : h;
    }

    function slotPeriod(slot) {
        return slot.hour < 12 ? 'AM' : 'PM';
    }

    function slotTimeText(slot, period) {
        return (period || slotPeriod(slot)) + ' ' +
            pad2(slotHour12(slot)) + ':' + pad2(slot.minute);
    }

    function slotBothText(slot) {
        return 'AM ' + pad2(slotHour12(slot)) + ':' + pad2(slot.minute) +
            ' / PM ' + pad2(slotHour12(slot)) + ':' + pad2(slot.minute);
    }

    function slotOccurrenceHour(slot, period) {
        var h12 = slotHour12(slot);
        var base = h12 === 12 ? 0 : h12;
        return period === 'PM' ? base + 12 : base;
    }

    function timeText(slot) {
        return slotBothText(slot);
    }

    function findSlot(text) {
        var raw = String(text || '').replace(/\s/g, '');

        for (var i = 0; i < TIMETABLE.length; i++) {
            if (TIMETABLE[i].code === raw) {
                return TIMETABLE[i];
            }
        }

        return null;
    }

    function isConfiguredAdminId(id) {
        var admins = CONFIG.ADMIN_USER_IDS || [];
        for (var i = 0; i < admins.length; i++) {
            if (String(admins[i] || '').replace(/\s/g, '') === String(id)) return true;
        }
        return false;
    }

    function isTrustedAdminIdentity(db, msg, adminId) {
        var identity = identityOf(msg);
        var keys = CONFIG.ADMIN_IDENTITY_KEYS || [];
        for (var i = 0; i < keys.length; i++) {
            if (String(keys[i] || '') === identity) return true;
        }
        var pins = db.adminIdentityPins && db.adminIdentityPins[String(adminId)];
        return Array.isArray(pins) && pins.indexOf(identity) >= 0;
    }

    function isTimeBypassAdmin(db, msg) {
        var linkedId = linkedUserId(db, msg);
        if (!linkedId || !db.users[linkedId] || !isConfiguredAdminId(linkedId)) return false;
        return isTrustedAdminIdentity(db, msg, linkedId);
    }

    function requireAdmin(db, msg) {
        if (isTimeBypassAdmin(db, msg)) return true;
        say(msg, '관리자만 사용할 수 있어요.');
        return false;
    }

    function handleTimeBypass(db, msg) {
        if (!requireAdmin(db, msg)) {
            return;
        }

        if (db.timeBypassActive) {
            db.timeBypassActive = false;
            if (!saveOrNotify(db, msg)) { db.timeBypassActive = true; return; }
            say(
                msg,
                '🔓 무력화가 해제되었어요.\n' +
                '이제 모든 가입 회원이 원래 명령어와 시공표를 사용할 수 있어요.'
            );
            return;
        }

        db.timeBypassActive = true;
        if (!saveOrNotify(db, msg)) { db.timeBypassActive = false; return; }
        say(
            msg,
            '🔒 무력화가 활성화되었어요.\n' +
            '관리자를 제외한 모든 회원의 명령어와 시공표가 정지됩니다.\n' +
            '이 상태는 관리자가 다시 !무력화를 입력할 때까지 유지돼요.'
        );
    }

    function claimSlot(db, msg, slot) {
        var now = nowMs();
        var hm = kstHourMinute(now);
        var period = hm.hour < 12 ? 'AM' : 'PM';
        var expectedHour = slotOccurrenceHour(slot, period);

        if (!db.timeBypassActive && (
            hm.hour !== expectedHour ||
            hm.minute !== slot.minute
        )) {
            var nowHour12 = hm.hour % 12;
            if (nowHour12 === 0) nowHour12 = 12;
            say(
                msg,
                '⏰ 지금은 ' + period + ' ' + pad2(nowHour12) + ':' + pad2(hm.minute) + ' (KST) 이에요.\n' +
                slot.code + ' 시공표는 ' + slotBothText(slot) + ' 에 적중해요.'
            );
            return;
        }

        var user = currentUser(db, msg);

        if (!user) {
            say(msg, '시공표는 가입한 회원만 이용할 수 있어요.');
            return;
        }

        var today = kstDay(now);
        if (!user.timeSlots) user.timeSlots = {};
        var rec = user.timeSlots[slot.code];

        // 예전에는 날짜 문자열만 저장했습니다. 오늘 기록이면 원래 시간대만 인정합니다.
        if (typeof rec === 'string') {
            if (rec === today) {
                var oldPeriod = slotPeriod(slot);
                rec = {
                    date: today,
                    AM: oldPeriod === 'AM',
                    PM: oldPeriod === 'PM'
                };
            } else {
                rec = null;
            }
        }
        if (!rec || typeof rec !== 'object' || rec.date !== today) {
            rec = { date: today, AM: false, PM: false };
        }

        if (rec[period]) {
            say(msg, '⏳ 〈' + slot.code + '〉 ' + period + ' 은 오늘 이미 받았어요.\n' +
                slotBothText(slot) + ' 중 반대 시간대에 다시 받을 수 있어요 🍀');
            return;
        }

        rec[period] = true;
        user.timeSlots[slot.code] = rec;
        addExp(user, CONFIG.TIMETABLE_EXP);
        if (!saveOrNotify(db, msg)) return;
        say(
            msg,
            '⏳ 시공표 적중! (' + slotTimeText(slot, period) + ')\n' +
            slot.code +
            ' +' + CONFIG.TIMETABLE_EXP + ' EXP\n' +
            '📈 Lv.' + levelForExp(user.totalExp) +
            ' · ' + user.totalExp + ' EXP'
        );
    }

    function handleTimetable(msg) {
        var lines = [
            '[ 시공표 ]',
            '한국 시간 기준 · AM/PM 각각 하루 한 번',
            '적립 EXP: ' + CONFIG.TIMETABLE_EXP
        ];

        for (var i = 0; i < TIMETABLE.length; i++) {
            lines.push(
                '· ' + TIMETABLE[i].code +
                ' — ' + slotBothText(TIMETABLE[i])
            );
        }

        say(msg, lines.join('\n'));
    }

    function handleTimeCheck(msg) {
        var now = nowMs();
        var hm = kstHourMinute(now);
        var period = hm.hour < 12 ? 'AM' : 'PM';
        var h12 = hm.hour % 12;
        if (h12 === 0) h12 = 12;
        say(msg,
            '[ 시간 확인 ]\n' +
            '현재 KST: ' + formatKst(now) + ' (' + period + ' ' + pad2(h12) + ':' + pad2(hm.minute) + ')\n' +
            '시공표는 한국 시간(UTC+9) 기준 AM/PM에 맞춰 동작해요.'
        );
    }

    // =========================================================
    // LEVEL
    // =========================================================

    // =========================================================
    // JOIN / LEAVE (입장 / 퇴장)
    // =========================================================

    // 카카오톡 시스템 알림의 정확한 문구 (긴 것부터 정렬).
    var JOIN_LEAVE_VERBS = [
        { v: '채팅방을 나갔습니다', kind: 'leave' },
        { v: '채팅방을 나가셨습니다', kind: 'leave' },
        { v: '방을 나갔습니다', kind: 'leave' },
        { v: '방을 나가셨습니다', kind: 'leave' },
        { v: '강퇴되었습니다', kind: 'leave' },
        { v: '강퇴하셨습니다', kind: 'leave' },
        { v: '내보내졌습니다', kind: 'leave' },
        { v: '내보냈습니다', kind: 'leave' },
        { v: '추방되었습니다', kind: 'leave' },
        { v: '추방했습니다', kind: 'leave' },
        { v: '초대되었습니다', kind: 'join' },
        { v: '초대받았습니다', kind: 'join' },
        { v: '초대했습니다', kind: 'join' },
        { v: '초대하셨습니다', kind: 'join' },
        { v: '참여했습니다', kind: 'join' },
        { v: '참여하셨습니다', kind: 'join' },
        { v: '입장했습니다', kind: 'join' },
        { v: '입장하셨습니다', kind: 'join' },
        { v: '퇴장했습니다', kind: 'leave' },
        { v: '퇴장하셨습니다', kind: 'leave' },
        { v: '들어왔습니다', kind: 'join' },
        { v: '들어오셨습니다', kind: 'join' },
        { v: '나갔습니다', kind: 'leave' },
        { v: '나가셨습니다', kind: 'leave' }
    ].sort(function (a, b) { return b.v.length - a.v.length; });

    function parseJoinLeave(text) {
        var t = String(text || '').trim();
        if (!t) return null;

        // 마침표 하나만 허용합니다.
        var core = t.replace(/[.。]$/, '').trim();
        if (t !== core && t !== core + '.' && t !== core + '。') return null;

        for (var i = 0; i < JOIN_LEAVE_VERBS.length; i++) {
            var item = JOIN_LEAVE_VERBS[i];
            var v = item.v;
            if (core.length <= v.length) continue;
            if (core.slice(-v.length) !== v) continue;

            var prefix = core.slice(0, core.length - v.length).trim();
            // "방장님이 OO님을 내보냈습니다"처럼 행동한 사람이 앞에 있으면 대상만 남깁니다.
            var actor = prefix.match(/^.+님이\s+(.+)$/);
            if (actor) prefix = actor[1].trim();

            var nameMatch = prefix.match(/^(.+?)\s*님(?:이|을|를|에게|께)?\s*$/);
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

    function looksLikeJoinLeave(text) {
        var t = String(text || '').trim();
        if (!t) return false;
        // 문장 끝이어야 하고, '님'과 동사 꼬리가 있어야 합니다.
        if (!/님(?:이|을|를|에게|께)?\s*.+[다요。.!]$/.test(t)) return false;
        var keywords = ['들어', '나가', '입장', '퇴장', '참여', '초대', '강퇴', '추방', '내보'];
        for (var i = 0; i < keywords.length; i++) {
            if (t.indexOf(keywords[i]) >= 0) return true;
        }
        return false;
    }

    function recordUnmatchedJoinLeave(db, text) {
        if (!db.unmatchedJoinLeave || !Array.isArray(db.unmatchedJoinLeave))
            db.unmatchedJoinLeave = [];
        for (var i = 0; i < db.unmatchedJoinLeave.length; i++) {
            var e = db.unmatchedJoinLeave[i];
            var t = (typeof e === 'string') ? e : (e && e.text);
            if (t === text) return;
        }
        db.unmatchedJoinLeave.push({ text: text, at: nowMs() });
        if (db.unmatchedJoinLeave.length > 50) {
            db.unmatchedJoinLeave = db.unmatchedJoinLeave.slice(-50);
        }
    }

    function unmatchedText(e) {
        return (typeof e === 'string') ? e : (e && e.text) || '';
    }


    function handleJoinLeave(db, msg, names, kind) {
        if (!db.joinLog || typeof db.joinLog !== 'object') db.joinLog = {};
        var room = quizRoomKey(msg);
        if (!db.joinLog[room] || typeof db.joinLog[room] !== 'object') db.joinLog[room] = {};
        var roomLog = db.joinLog[room];
        if (!Array.isArray(db.joinEvents)) db.joinEvents = [];
        var eventAt = nowMs(), welcomeNeeded = false, leaveReplies = [];
        for (var i = 0; i < names.length; i++) {
            var name = names[i], duplicate = false;
            var checkFrom = Math.max(0, db.joinEvents.length - 30);
            for (var j = db.joinEvents.length - 1; j >= checkFrom; j--) {
                var previous = db.joinEvents[j];
                if (previous && previous.room === room && previous.name === name &&
                    previous.kind === kind && typeof previous.at === 'number' &&
                    Math.abs(eventAt - previous.at) <= 3000) {
                    duplicate = true;
                    break;
                }
            }
            if (duplicate) continue;
            if (!roomLog[name] || typeof roomLog[name] !== 'object' || Array.isArray(roomLog[name]))
                roomLog[name] = { joins: 0, leaves: 0 };
            var rec = roomLog[name];
            db.joinEvents.push({ at: eventAt, room: room, name: name, kind: kind });
            if (kind === 'join') {
                rec.joins = (rec.joins || 0) + 1;
                welcomeNeeded = true;
            } else {
                rec.leaves = (rec.leaves || 0) + 1;
                leaveReplies.push('👋 ' + name + '님이 나갔습니다 ' +
                    '(입장 ' + (rec.joins || 0) + '회 · 퇴장 ' + rec.leaves + '회)');
            }
        }
        if (db.joinEvents.length > 500) db.joinEvents = db.joinEvents.slice(-500);
        if (!saveDb(db)) {
            say(msg, '입퇴장 기록을 저장하지 못했어요.');
            return;
        }
        if (welcomeNeeded) say(msg, '🍀 안녕하세요! 어서 오세요.');
        for (var r = 0; r < leaveReplies.length; r++) say(msg, leaveReplies[r]);
    }

    function handleJoinLeaveStats(db, msg, scope) {
        var room = quizRoomKey(msg);
        var onlyRoom = (scope === '방' || scope === 'room');
        var rooms = [];
        if (onlyRoom) {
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

        var events = [];
        var allEvents = Array.isArray(db.joinEvents) ? db.joinEvents : [];
        for (var ei = allEvents.length - 1; ei >= 0 && events.length < 15; ei--) {
            var ev = allEvents[ei];
            if (!ev || !ev.name) continue;
            if (onlyRoom && ev.room !== room) continue;
            events.push(ev);
        }

        if (names.length === 0 && events.length === 0) {
            say(msg, '아직 입장/퇴장 기록이 없어요.');
            return;
        }

        names.sort(function (a, b) {
            var ta = (agg[a].joins || 0) + (agg[a].leaves || 0);
            var tb = (agg[b].joins || 0) + (agg[b].leaves || 0);
            if (tb !== ta) return tb - ta;
            return a < b ? -1 : (a > b ? 1 : 0);
        });

        var title = onlyRoom
            ? '[ 입장 / 퇴장 기록 (이 방) ]'
            : '[ 입장 / 퇴장 기록 (전체) ]';
        var lines = [title];
        if (names.length === 0) lines.push('아직 집계된 입장/퇴장 횟수가 없어요.');

        for (var i = 0; i < names.length && i < 20; i++) {
            var r = agg[names[i]];
            lines.push(
                (i + 1) + '위. ' + names[i] +
                ' — 입장 ' + (r.joins || 0) + '회 · 퇴장 ' + (r.leaves || 0) + '회'
            );
        }

        if (events.length > 0) {
            lines.push('');
            lines.push('[ 최근 입퇴장 ]');
            for (var e = 0; e < events.length; e++) {
                var item = events[e];
                lines.push('· ' + formatKst(item.at) + ' ' +
                    (item.kind === 'join' ? '입장' : '퇴장') + ' ' + item.name +
                    (onlyRoom ? '' : ' · ' + item.room));
            }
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
            lines.push((i + 1) + '. ' + unmatchedText(list[i]));
        }
        say(msg, lines.join('\n'));
    }

    function handleUnmatchedJoinLeaveClear(db, msg) {
        db.unmatchedJoinLeave = [];
        say(msg, '집계되지 않은 후보 목록을 비웠어요.');
    }

    function handleAdminCheck(db, msg) {
        var identity = identityOf(msg);
        var linkedId = linkedUserId(db, msg);
        var isAdmin = isTimeBypassAdmin(db, msg);
        var lines = ['[ 관리자 확인 ]'];
        lines.push('현재 계정: ' + (linkedId || '미가입'));
        lines.push('관리자 여부: ' + (isAdmin ? '예' : '아니오'));
        lines.push('등록된 관리자 수: ' + ((CONFIG.ADMIN_USER_IDS || []).length));
        if (!isAdmin) {
            lines.push('!정보 로 회원번호를 확인한 뒤 ADMIN_USER_IDS 배열에 추가하세요.');
        }
        var alerts = db.adminAlerts || [];
        if (alerts.length > 0) {
            lines.push('');
            lines.push('[ 최근 알림 ]');
            for (var ai = Math.max(0, alerts.length - 5); ai < alerts.length; ai++) {
                lines.push('· ' + alerts[ai]);
            }
        }
        say(msg, lines.join('\n'));
    }

    function handleBackup(db, msg) {
        var snapshot = {
            version: db.version,
            users: db.users,
            links: db.links,
            songQuizRooms: db.songQuizRooms,
            songQuizScores: db.songQuizScores,
            memberQuizScores: db.memberQuizScores,
            chosungQuizScores: db.chosungQuizScores,
            joinLog: db.joinLog,
            joinEvents: db.joinEvents,
            unmatchedJoinLeave: db.unmatchedJoinLeave,
            roomExp: db.roomExp,
            birthdayAnnounced: db.birthdayAnnounced,
            timetableReminded: db.timetableReminded,
            settings: db.settings,
            timeBypassActive: db.timeBypassActive,
            messageCount: db.messageCount,
            dailyQuizRooms: db.dailyQuizRooms,
            dailyQuizScores: db.dailyQuizScores,
            lastMonthAnnounced: db.lastMonthAnnounced,
            adminAlerts: db.adminAlerts,
            adminIdentityPins: db.adminIdentityPins
        };
        var previousBackup = db.backup;
        db.backup = { at: nowMs(), json: JSON.stringify(snapshot) };
        if (!saveDb(db)) {
            db.backup = previousBackup;
            say(msg, '백업 데이터를 저장하지 못했어요.');
            return;
        }
        say(msg, '데이터를 백업했어요.\n백업 시각: ' + formatKst(db.backup.at));
    }

    function handleRestore(db, msg) {
        if (!db.backup || typeof db.backup.json !== 'string') {
            say(msg, '복원할 백업이 없어요. 먼저 !백업 을 실행해 주세요.');
            return;
        }
        var d;
        try { d = JSON.parse(db.backup.json); } catch (e) { say(msg, '백업 데이터가 손상되었어요.'); return; }
        if (!d || typeof d !== 'object' || Array.isArray(d) ||
            !d.users || typeof d.users !== 'object' || Array.isArray(d.users) ||
            !d.links || typeof d.links !== 'object' || Array.isArray(d.links)) {
            say(msg, '백업 데이터의 구조가 올바르지 않아 복원을 중단했어요.');
            return;
        }
        db.users = d.users;
        db.links = d.links || {};
        db.songQuizRooms = d.songQuizRooms || {};
        db.songQuizScores = d.songQuizScores || {};
        db.memberQuizScores = d.memberQuizScores || {};
        db.chosungQuizScores = d.chosungQuizScores || {};
        db.joinLog = d.joinLog || {};
        db.joinEvents = Array.isArray(d.joinEvents) ? d.joinEvents : [];
        db.unmatchedJoinLeave = Array.isArray(d.unmatchedJoinLeave) ? d.unmatchedJoinLeave : [];
        db.roomExp = d.roomExp || {};
        db.birthdayAnnounced = d.birthdayAnnounced || {};
        db.timetableReminded = d.timetableReminded || {};
        db.settings = d.settings || db.settings;
        db.timeBypassActive = d.timeBypassActive === true;
        db.messageCount = typeof d.messageCount === 'number' ? d.messageCount : 0;
        db.dailyQuizRooms = d.dailyQuizRooms || {};
        db.dailyQuizScores = d.dailyQuizScores || {};
        db.lastMonthAnnounced = d.lastMonthAnnounced && typeof d.lastMonthAnnounced === 'object'
            ? d.lastMonthAnnounced : {};
        db.adminAlerts = Array.isArray(d.adminAlerts) ? d.adminAlerts : [];
        db.adminIdentityPins = d.adminIdentityPins && typeof d.adminIdentityPins === 'object' && !Array.isArray(d.adminIdentityPins)
            ? d.adminIdentityPins : db.adminIdentityPins;
        if (!saveOrNotify(db, msg)) return;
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
            if (!saveOrNotify(db, msg)) return;
            say(msg, '일일 EXP 상한을 ' + (n === 0 ? '해제' : n + ' EXP') + '로 설정했어요.');
        } else if (sub === '방') {
            if (isNaN(n) || n < 0) { say(msg, '사용법: !상한 방 <숫자>'); return; }
            db.settings.expRoomCap = n;
            if (!saveOrNotify(db, msg)) return;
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

            var myId = linkedUserId(db, msg);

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
        if (!saveOrNotify(db, msg)) { delete db.dailyQuizRooms[room]; return; }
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
        var userId = linkedUserId(db, msg);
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

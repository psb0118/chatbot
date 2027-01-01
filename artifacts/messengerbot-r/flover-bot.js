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

        // !무력화 명령어를 사용할 수 있는 관리자 회원번호
        // !정보 명령어로 본인 회원번호를 확인한 뒤 아래 배열에 문자열로 입력하세요.
        ADMIN_USER_IDS: ['192350']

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
    // EXTRA COMMANDS
    // =========================================================

    var EXTRA_COMMANDS = [
        '· !레벨 회원번호 — 해당 회원의 레벨 확인'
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

        return {
            name: name,
            year: /^\d{4}$/.test(year) ? year : '',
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

    function handleSongQuiz(db, msg, mode) {
        var user = needUser(db, msg);
        if (!user) return;
        if (!SONGS || SONGS.length === 0) {
            say(msg, '퀴즈에 사용할 노래 목록이 비어 있어요.');
            return;
        }
        if (!db.songQuizRooms || typeof db.songQuizRooms !== 'object') db.songQuizRooms = {};
        var room = quizRoomKey(msg);
        if (db.songQuizRooms[room]) {
            say(msg, '이 방에는 이미 진행 중인 퀴즈가 있어요.\n!힌트 또는 !포기로 진행해 주세요.');
            return;
        }
        mode = mode || 'song';
        var song = pick(SONGS);
        db.songQuizRooms[room] = {
            songIndex: SONGS.indexOf(song),
            mode: mode,
            hintStage: 0,
            startedAt: nowMs()
        };
        saveDb(db);
        say(msg, getQuizQuestion(song, mode));
    }

    function handleSongQuizHint(db, msg) {
        var room = quizRoomKey(msg);
        var quiz = db.songQuizRooms && db.songQuizRooms[room];
        if (!quiz || typeof quiz.songIndex !== 'number' || !SONGS[quiz.songIndex]) {
            say(msg, '현재 진행 중인 퀴즈가 없어요.\n!노래퀴즈, !앨범퀴즈 또는 !연도퀴즈로 시작해 주세요.');
            return;
        }
        quiz.hintStage = Math.min((quiz.hintStage || 0) + 1, 3);
        saveDb(db);

        var song = SONGS[quiz.songIndex];
        var mode = quiz.mode || 'song';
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
        if (!quiz || typeof quiz.songIndex !== 'number' || !SONGS[quiz.songIndex]) {
            say(msg, '현재 진행 중인 퀴즈가 없어요.');
            return;
        }
        var song = SONGS[quiz.songIndex];
        var answer = getQuizAnswer(song, quiz.mode || 'song');
        delete db.songQuizRooms[room];
        saveDb(db);
        say(msg, '퀴즈 종료! 정답은 ' + answer + ' 입니다.\n다음 퀴즈: !노래퀴즈 / !앨범퀴즈 / !연도퀴즈');
    }

    function handleSongQuizAnswer(db, msg, answer) {
        var room = quizRoomKey(msg);
        var quiz = db.songQuizRooms && db.songQuizRooms[room];
        if (!quiz || typeof quiz.songIndex !== 'number' || !SONGS[quiz.songIndex]) return false;
        var userId = db.links[identityOf(msg)];
        if (!userId || !db.users[userId]) {
            say(msg, '정답 기록을 남기려면 먼저 !가입을 해 주세요.');
            return true;
        }
        var song = SONGS[quiz.songIndex];
        var mode = quiz.mode || 'song';
        var expected = getQuizAnswer(song, mode);
        var isCorrect = mode === 'song'
            ? songAnswerMatches(answer, song)
            : normalizeSongAnswer(answer) === normalizeSongAnswer(expected);

        if (isCorrect) {
            if (!db.songQuizScores || typeof db.songQuizScores !== 'object') db.songQuizScores = {};
            if (!db.songQuizScores[userId]) db.songQuizScores[userId] = { correct: 0 };
            db.songQuizScores[userId].correct = (db.songQuizScores[userId].correct || 0) + 1;
            addExp(db.users[userId], 10);
            delete db.songQuizRooms[room];
            saveDb(db);
            say(msg,
                '정답입니다!\n' + song.title + ' — ' + song.album + '\n' +
                '+10 EXP 적립!\n다음 퀴즈: !노래퀴즈'
            );
        } else {
            say(msg, '아쉽지만 정답이 아니에요. 다시 맞혀 보세요!');
        }
        return true;
    }

    function handleSongQuizRanking(db, msg) {
        var scores = db.songQuizScores || {};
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
            say(msg, '아직 노래 퀴즈 정답 기록이 없어요.');
            return;
        }
        var lines = ['[ 노래 퀴즈 순위 ]'];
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
        var raw = String(text || '').replace(/\s/g, '');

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
            version: 4,
            users: {},
            links: {},
            songQuizRooms: {},
            songQuizScores: {},
            joinLog: {},
            timeBypassActive: false
        };
    }

    function loadDb() {
        var raw = null;

        try {
            if (Database.exists(CONFIG.DB_NAME)) {
                raw = Database.readObject(CONFIG.DB_NAME);
            }
        } catch (e) {
            Log.e('DB 읽기 실패: ' + e, false);
        }

        if (!raw || typeof raw !== 'object') {
            return emptyDb();
        }

        var db = emptyDb();

        db.version = raw.version || 4;

        db.users = raw.users &&
            typeof raw.users === 'object'
            ? raw.users
            : {};

        db.links = raw.links &&
            typeof raw.links === 'object'
            ? raw.links
            : {};

        db.songQuizRooms = raw.songQuizRooms &&
            typeof raw.songQuizRooms === 'object'
            ? raw.songQuizRooms
            : {};

        db.songQuizScores = raw.songQuizScores &&
            typeof raw.songQuizScores === 'object'
            ? raw.songQuizScores
            : {};

        db.joinLog = raw.joinLog &&
            typeof raw.joinLog === 'object'
            ? raw.joinLog
            : {};

        db.timeBypassActive = raw.timeBypassActive === true;

        return db;
    }

    function saveDb(db) {
        try {
            Database.writeObject(CONFIG.DB_NAME, db);
            return true;
        } catch (e) {
            Log.e('DB 저장 실패: ' + e, false);
            return false;
        }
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
        var id = db.links[identityOf(msg)];

        if (!id || !db.users[id]) {
            return null;
        }

        return db.users[id];
    }

    function needUser(db, msg) {
        var user = currentUser(db, msg);

        if (!user) {
            say(msg, '아직 가입하지 않았어요.\n"!가입" 을 먼저 보내 주세요.');
            return null;
        }

        return user;
    }

    function addExp(user, amount) {
        user.totalExp = Math.max(
            0,
            (user.totalExp || 0) + amount
        );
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

        user.lastMessageAt = now;
        addExp(user, CONFIG.EXP_PER_MESSAGE);
    }

    // =========================================================
    // SIGN UP
    // =========================================================

    function handleSignUp(db, msg) {
        var identity = identityOf(msg);
        var linked = db.links[identity];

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
            timeSlots: {}
        };

        db.links[identity] = id;

        saveDb(db);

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
        var linked = db.links[identity];

        if (linked && linked !== code && db.users[linked]) {
            say(msg, '이미 다른 회원번호로 연결되어 있어요.');
            return;
        }

        db.links[identity] = code;

        saveDb(db);

        say(
            msg,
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

        var id = db.links[identityOf(msg)];

        say(
            msg,
            '👤 내 정보\n' +
            '👤 이름 : ' + user.name +
            '\n🆔 회원번호 : ' + id +
            '\n💖 최애 : ' + (user.fav || '없음') +
            '\n🗓️ 입덕 : ' + (user.since || '없음') +
            '\n📈 레벨 : Lv.' + levelForExp(user.totalExp) +
            '\n📈 EXP : ' + user.totalExp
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

        saveDb(db);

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

        saveDb(db);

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

        user.name = name;

        saveDb(db);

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

    function timeText(slot) {
        return pad2(slot.hour) + ':' + pad2(slot.minute);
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

    function isTimeBypassAdmin(db, msg) {
        var linkedId = db.links[identityOf(msg)];
        if (!linkedId || !db.users[linkedId]) return false;

        var admins = CONFIG.ADMIN_USER_IDS || [];

        for (var i = 0; i < admins.length; i++) {
            var adminId = String(admins[i] || '').replace(/\s/g, '');

            if (adminId && adminId === String(linkedId)) {
                return true;
            }
        }

        return false;
    }

    function handleTimeBypass(db, msg) {
        if (!isTimeBypassAdmin(db, msg)) {
            return;
        }

        if (db.timeBypassActive) {
            db.timeBypassActive = false;
            saveDb(db);
            say(
                msg,
                '🔓 무력화가 해제되었어요.\n' +
                '이제 모든 가입 회원이 원래 명령어와 시공표를 사용할 수 있어요.'
            );
            return;
        }

        db.timeBypassActive = true;
        saveDb(db);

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

        if (!db.timeBypassActive && (
            hm.hour !== slot.hour ||
            hm.minute !== slot.minute
        )) {
            return;
        }

        var user = currentUser(db, msg);

        if (!user) {
            say(msg, '시공표는 가입한 회원만 이용할 수 있어요.');
            return;
        }

        var today = kstDay(now);
        if (!user.timeSlots) user.timeSlots = {};
        if (user.timeSlots[slot.code] === today) {
            say(msg, '⏳ 〈' + slot.code + '〉 은 오늘 이미 받았어요. 내일 다시 만나요 🍀');
            return;
        }

        user.timeSlots[slot.code] = today;
        addExp(user, CONFIG.TIMETABLE_EXP);
        saveDb(db);

        say(
            msg,
            '⏳ 시공표 적중!\n' +
            slot.code +
            ' +' + CONFIG.TIMETABLE_EXP + ' EXP\n' +
            '📈 Lv.' + levelForExp(user.totalExp) +
            ' · ' + user.totalExp + ' EXP'
        );
    }

    function handleTimetable(msg) {
        var lines = [
            '[ 시공표 ]',
            '한국 시간 기준 · 칸마다 하루 한 번',
            '적립 EXP: ' + CONFIG.TIMETABLE_EXP
        ];

        for (var i = 0; i < TIMETABLE.length; i++) {
            lines.push(
                '· ' + TIMETABLE[i].code +
                ' — ' + timeText(TIMETABLE[i])
            );
        }

        say(msg, lines.join('\n'));
    }

    // =========================================================
    // LEVEL
    // =========================================================

    // =========================================================
    // JOIN / LEAVE (입장 / 퇴장)
    // =========================================================

    var JOIN_TRIGGERS = [
        '들어왔', '나갔', '입장했', '퇴장했', '참여했',
        '초대되었', '강퇴되었', '추방되었', '방을 나갔', '채팅방을 나갔'
    ];
    var LEAVE_TRIGGERS = [
        '나갔', '퇴장했', '강퇴되었', '추방되었', '방을 나갔', '채팅방을 나갔'
    ];

    // 카카오톡이 보내는 시스템 알림의 정확한 문구만 인정합니다.
    var JOIN_VERBS = [
        '들어왔습니다', '들어왔어요',
        '입장했습니다', '입장했어요',
        '참여했습니다', '참여했어요',
        '초대되었습니다', '초대되었어요',
        '방에 들어왔습니다', '방에 들어왔어요'
    ];
    var LEAVE_VERBS = [
        '나갔습니다', '나갔어요',
        '퇴장했습니다', '퇴장했어요',
        '강퇴되었습니다', '강퇴되었어요',
        '추방되었습니다', '추방되었어요',
        '방을 나갔습니다', '방을 나갔어요',
        '채팅방을 나갔습니다', '채팅방을 나갔어요'
    ];

    function parseJoinLeave(text) {
        var t = String(text || '').trim();
        if (!t) return null;

        // 뒤에 마침표 하나만 허용합니다.
        var core = t.replace(/\.\s*$/, '').trim();
        if (t !== core && t !== core + '.' && t !== core + '。') {
            // 마침표 외의 꼬리가 있으면 시스템 알림이 아닙니다.
            return null;
        }

        // 가장 긴 동사부터 시도합니다.
        var allVerbs = [];
        for (var i = 0; i < JOIN_VERBS.length; i++) allVerbs.push({ v: JOIN_VERBS[i], kind: 'join' });
        for (var j = 0; j < LEAVE_VERBS.length; j++) allVerbs.push({ v: LEAVE_VERBS[j], kind: 'leave' });
        allVerbs.sort(function (a, b) { return b.v.length - a.v.length; });

        for (var k = 0; k < allVerbs.length; k++) {
            var v = allVerbs[k].v;
            if (core.length <= v.length) continue;
            if (core.slice(-v.length) !== v) continue;

            var before = core.slice(0, core.length - v.length).trim();
            var nameMatch = before.match(/^(.+)\s*님(?:이)?\s*$/);
            if (!nameMatch) continue;

            var namePart = nameMatch[1].trim();
            if (!namePart) continue;

            var names = [];
            var parts = namePart.split(/[,、·]/);
            var bad = false;
            for (var p = 0; p < parts.length; p++) {
                var n = parts[p].trim().replace(/님\s*$/, '').trim();
                // 카카오톡 표시 이름은 보통 공백이 없습니다.
                // 공백이 있으면 일반 채팅으로 보고 집계하지 않습니다.
                if (!n || /\s/.test(n)) { bad = true; break; }
                if (names.indexOf(n) < 0) names.push(n);
            }
            if (bad || names.length === 0) continue;

            return { names: names, kind: allVerbs[k].kind };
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

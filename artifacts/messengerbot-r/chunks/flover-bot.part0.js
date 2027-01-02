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
        ADMIN_USER_IDS: ['874728']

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

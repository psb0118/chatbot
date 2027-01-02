'use strict';

// Node.js 회귀 테스트. 실제 MessengerBot R/Rhino 기기 테스트가 아닙니다.
const assert = require('assert');
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const RealDate = Date;
let fakeNow = RealDate.UTC(2027, 0, 1, 17, 0, 0); // 2027-01-02 02:00 KST

class FakeDate extends RealDate {
    constructor() {
        if (arguments.length === 0) {
            super(fakeNow);
        } else {
            super(...arguments);
        }
    }
    static now() {
        return fakeNow;
    }
}
global.Date = FakeDate;

let handler = null;
global.BotManager = {
    getCurrentBot: function () {
        return {
            addListener: function (event, fn) {
                assert.strictEqual(event, 'message');
                handler = fn;
            }
        };
    }
};
global.Event = { MESSAGE: 'message' };
global.Log = { e: function () {}, i: function () {} };

const DB_NAME = 'flover_data.json';
const store = {};
let failWrites = false;
global.Database = {
    exists: function (name) {
        return Object.prototype.hasOwnProperty.call(store, name);
    },
    readObject: function (name) {
        return JSON.parse(store[name]);
    },
    writeObject: function (name, obj) {
        if (failWrites) throw new Error('simulated write failure');
        store[name] = JSON.stringify(obj);
    }
};

vm.runInThisContext(fs.readFileSync(path.join(__dirname, 'flover-bot.js'), 'utf8'), {
    filename: 'flover-bot.js'
});
assert.ok(handler, 'message handler must be registered');

function setKst(year, month, day, hour, minute) {
    fakeNow = RealDate.UTC(year, month - 1, day, hour - 9, minute, 0);
}

function baseDb() {
    return {
        version: 6,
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
        adminAlerts: []
    };
}

function seedUser(db, id, name, extra) {
    db.users[id] = Object.assign({
        name: name,
        fav: '',
        since: '',
        totalExp: 0,
        lastMessageAt: 0,
        timeSlots: {},
        streakDays: 0,
        lastStreakDate: '',
        quizWrong: []
    }, extra || {});
}

function readDb() {
    return JSON.parse(store[DB_NAME]);
}

function resetDb(db) {
    store[DB_NAME] = JSON.stringify(db || baseDb());
}

function send(content, opts) {
    opts = opts || {};
    const replies = [];
    handler({
        room: opts.room || 'roomA',
        content: content,
        author: Object.assign({ name: '테스터', hash: 'user-1' }, opts.author || {}),
        reply: function (text) {
            replies.push(String(text));
        }
    });
    return replies;
}

function has(replies, text) {
    return replies.some(function (r) { return r.indexOf(text) >= 0; });
}

function last(replies) {
    return replies.length ? replies[replies.length - 1] : '';
}

let passed = 0;
const failed = [];

function test(name, fn) {
    try {
        failWrites = false;
        setKst(2027, 1, 2, 2, 0);
        resetDb(baseDb());
        fn();
        passed++;
        console.log('PASS ' + name);
    } catch (e) {
        failed.push({ name: name, error: e });
        console.error('FAIL ' + name + ' :: ' + e.message);
    }
}

test('가입 전 !사용법/!도움말/!연동 동작, 일반 명령은 무응답', function () {
    const db = baseDb();
    seedUser(db, '123456', '기존회원');
    resetDb(db);
    const newAuthor = { name: '새사람', hash: 'new-user' };

    const usage = send('!사용법', { author: newAuthor });
    assert.ok(has(usage, '[ FLOVER BOT 사용법 ]'));
    assert.ok(!has(usage, '[ 관리자 명령어 ]'));
    assert.ok(!has(usage, '!백업'));
    assert.ok(!has(usage, '추가 명령어'));

    const help = send('!도움말', { author: newAuthor });
    assert.ok(has(help, '[ FLOVER BOT 사용법 ]'));

    const link = send('!연동 123456', { author: newAuthor });
    assert.ok(has(link, '연동 완료'));
    assert.strictEqual(readDb().links['h:new-user'], '123456');

    const info = send('!정보', { author: { name: '다른사람', hash: 'other' } });
    assert.strictEqual(info.length, 0);
});

test('!연동은 가입 후에도 다른 회원번호로 복구 가능', function () {
    const db = baseDb();
    seedUser(db, '111111', '첫계정');
    seedUser(db, '222222', '복구계정');
    db.links['h:relink'] = '111111';
    resetDb(db);

    const r = send('!연동 222222', { author: { name: '첫계정', hash: 'relink' } });
    assert.ok(has(r, '기존 연결을 새 회원번호로 바꿨어요'));
    assert.ok(has(r, '222222'));
    assert.strictEqual(readDb().links['h:relink'], '222222');
});

test('관리자 명령은 관리자만 사용하고, 사용법은 관리자에게만 보임', function () {
    const db = baseDb();
    seedUser(db, '111111', '일반회원');
    seedUser(db, '874728', '관리자');
    db.links['h:normal'] = '111111';
    db.links['h:admin'] = '874728';
    resetDb(db);

    const normalUsage = send('!사용법', { author: { name: '일반회원', hash: 'normal' } });
    assert.ok(has(normalUsage, '[ FLOVER BOT 사용법 ]'));
    assert.ok(!has(normalUsage, '[ 관리자 명령어 ]'));
    assert.ok(!has(normalUsage, '!상한'));
    assert.ok(!has(normalUsage, '!백업'));

    assert.ok(readDb().adminIdentityPins['874728'].indexOf('h:admin') >= 0);
    const hijack = send('!연동 874728', { author: { name: '일반회원', hash: 'normal' } });
    assert.ok(has(hijack, '관리자 계정은 기존에 등록된 기기에서만 연동할 수 있어요'));
    assert.strictEqual(readDb().links['h:normal'], '111111');

    const adminUsage = send('!사용법', { author: { name: '관리자', hash: 'admin' } });
    assert.ok(has(adminUsage, '[ 관리자 명령어 ]'));
    assert.ok(has(adminUsage, '!백업'));

    ['!상한 일일 10', '!백업', '!복원', '!백업정보', '!입퇴장미집계', '!입퇴장미집계초기화', '!무력화'].forEach(function (cmd) {
        const r = send(cmd, { author: { name: '일반회원', hash: 'normal' } });
        assert.ok(has(r, '관리자만 사용할 수 있어요'), cmd + ' must be admin-only');
    });
    assert.strictEqual(readDb().settings.expDailyCap, 0);
    assert.strictEqual(readDb().backup, null);
    assert.strictEqual(readDb().timeBypassActive, false);

    const cap = send('!상한 일일 10', { author: { name: '관리자', hash: 'admin' } });
    assert.ok(has(cap, '일일 EXP 상한을 10 EXP'));
    assert.strictEqual(readDb().settings.expDailyCap, 10);

    const on = send('!무력화', { author: { name: '관리자', hash: 'admin' } });
    assert.ok(has(on, '무력화가 활성화'));
    assert.strictEqual(readDb().timeBypassActive, true);
    const off = send('!무력화', { author: { name: '관리자', hash: 'admin' } });
    assert.ok(has(off, '무력화가 해제'));
    assert.strictEqual(readDb().timeBypassActive, false);
});

test('입퇴장 문구를 집계하고 최근 기록에 누가 나갔는지 표시', function () {
    const db = baseDb();
    seedUser(db, '222222', '조회자');
    db.links['h:user-1'] = '222222';
    resetDb(db);

    assert.ok(has(send('철수님이 들어왔습니다.'), '🍀 안녕하세요! 어서 오세요.'));
    assert.ok(has(send('영희님이 나가셨습니다.'), '영희님이 나갔습니다'));
    assert.ok(has(send('민수님이 나갔습니다.'), '민수님이 나갔습니다'));
    assert.ok(has(send('방장님이 철수님을 내보냈습니다.'), '철수님이 나갔습니다'));
    assert.ok(has(send('지수님이 초대되었습니다.'), '🍀 안녕하세요! 어서 오세요.'));

    const saved = readDb();
    assert.deepStrictEqual(saved.joinLog.roomA['철수'], { joins: 1, leaves: 1 });
    assert.deepStrictEqual(saved.joinLog.roomA['영희'], { joins: 0, leaves: 1 });
    assert.deepStrictEqual(saved.joinLog.roomA['민수'], { joins: 0, leaves: 1 });
    assert.deepStrictEqual(saved.joinLog.roomA['지수'], { joins: 1, leaves: 0 });
    assert.strictEqual(saved.joinEvents.length, 5);

    const stats = send('!입퇴장', { author: { name: '조회자', hash: 'user-1' } });
    assert.ok(has(stats, '[ 최근 입퇴장 ]'));
    assert.ok(has(stats, '퇴장 영희'));
    assert.ok(has(stats, '퇴장 민수'));
    assert.ok(has(stats, '퇴장 철수'));

    const roomStats = send('!입퇴장 방', { author: { name: '조회자', hash: 'user-1' } });
    assert.ok(has(roomStats, '(이 방)'));
    assert.ok(has(roomStats, '[ 최근 입퇴장 ]'));
    assert.ok(has(roomStats, '퇴장 민수'));
});


test('여러 명 입장 인사는 한 번만 보내고 3초 이내 중복 이벤트는 집계하지 않음', function () {
    const first = send('철수, 영희님이 들어왔습니다.');
    assert.strictEqual(first.length, 1);
    assert.ok(has(first, '🍀 안녕하세요! 어서 오세요.'));
    const second = send('철수, 영희님이 들어왔습니다.');
    assert.strictEqual(second.length, 0);
    const db = readDb();
    assert.strictEqual(db.joinLog.roomA['철수'].joins, 1);
    assert.strictEqual(db.joinLog.roomA['영희'].joins, 1);
    assert.strictEqual(db.joinEvents.length, 2);
});

test('hash가 없는 동일 닉네임은 방이 다르면 서로 다른 회원으로 취급', function () {
    const db = baseDb();
    seedUser(db, '765432', '동명이인');
    db.links['n:roomA:동명이인'] = '765432';
    resetDb(db);
    const inA = send('!정보', { room: 'roomA', author: { name: '동명이인', hash: null } });
    assert.ok(has(inA, '765432'));
    const inB = send('!정보', { room: 'roomB', author: { name: '동명이인', hash: null } });
    assert.strictEqual(inB.length, 0);
});


test('관리자 계정이 여러 기기에 연결되어 있으면 임의로 관리자 권한을 부여하지 않음', function () {
    const db = baseDb();
    seedUser(db, '874728', '관리자');
    db.links['h:owner-a'] = '874728';
    db.links['h:owner-b'] = '874728';
    resetDb(db);
    const r = send('!백업', { author: { name: '관리자', hash: 'owner-a' } });
    assert.ok(has(r, '관리자만 사용할 수 있어요'));
    assert.deepStrictEqual(readDb().adminIdentityPins['874728'], []);
});

test('백업 구조가 잘못되면 기존 회원 데이터를 덮어쓰지 않음', function () {
    const db = baseDb();
    seedUser(db, '874728', '관리자');
    db.links['h:admin'] = '874728';
    seedUser(db, '111111', '보존회원');
    db.backup = { at: fakeNow, json: JSON.stringify({ users: [], links: {} }) };
    resetDb(db);
    const r = send('!복원', { author: { name: '관리자', hash: 'admin' } });
    assert.ok(has(r, '백업 데이터의 구조가 올바르지 않아 복원을 중단했어요'));
    assert.strictEqual(readDb().users['111111'].name, '보존회원');
});

test('데이터 저장 실패 시 최애 등록 성공 메시지를 보내지 않음', function () {
    const db = baseDb();
    seedUser(db, '222222', '저장테스트');
    db.links['h:save-test'] = '222222';
    resetDb(db);
    failWrites = true;
    const r = send('!최애등록 이새롬', { author: { name: '저장테스트', hash: 'save-test' } });
    failWrites = false;
    assert.ok(has(r, '데이터 저장에 실패했어요'));
    assert.strictEqual(readDb().users['222222'].fav, '');
});

test('hash가 없어도 !이름변경 후 계정이 유지됨', function () {
    const db = baseDb();
    seedUser(db, '555555', '옛이름');
    db.links['n:roomA:옛이름'] = '555555';
    resetDb(db);

    const rename = send('!이름변경 새이름', { author: { name: '옛이름', hash: null } });
    assert.ok(has(rename, '옛이름 → 새이름'));
    const saved = readDb();
    assert.strictEqual(saved.links['n:roomA:새이름'], '555555');
    assert.strictEqual(saved.links['n:roomA:옛이름'], undefined);

    const info = send('!정보', { author: { name: '새이름', hash: null } });
    assert.ok(has(info, '새이름'));
    assert.ok(has(info, '555555'));
});

test('시공표는 AM/PM 각각 한 번씩만 인정', function () {
    const db = baseDb();
    seedUser(db, '777777', '시공표회원');
    db.links['h:tt'] = '777777';
    resetDb(db);

    setKst(2027, 1, 2, 1, 7);
    let r = send('새롬시', { author: { name: '시공표회원', hash: 'tt' } });
    assert.ok(has(r, '시공표 적중! (AM 01:07)'));
    assert.strictEqual(readDb().users['777777'].totalExp, 102); // 시공표 +100, 메시지 활동 +2

    r = send('새롬시', { author: { name: '시공표회원', hash: 'tt' } });
    assert.ok(has(r, 'AM 은 오늘 이미 받았어요'));

    setKst(2027, 1, 2, 13, 7);
    r = send('새롬시', { author: { name: '시공표회원', hash: 'tt' } });
    assert.ok(has(r, '시공표 적중! (PM 01:07)'));
    const saved = readDb();
    assert.strictEqual(saved.users['777777'].totalExp, 204);
    assert.deepStrictEqual(saved.users['777777'].timeSlots['새롬시'], { date: '2027-01-02', AM: true, PM: true });

    r = send('새롬시', { author: { name: '시공표회원', hash: 'tt' } });
    assert.ok(has(r, 'PM 은 오늘 이미 받았어요'));

    const table = send('!시공표', { author: { name: '시공표회원', hash: 'tt' } });
    assert.ok(has(table, 'AM 01:07 / PM 01:07'));
    assert.ok(has(table, 'AM 09:00 / PM 09:00'));
    assert.ok(has(table, 'AM/PM 각각 하루 한 번'));

    const timeCheck = send('!시간확인', { author: { name: '시공표회원', hash: 'tt' } });
    assert.ok(has(timeCheck, 'PM 01:07'));
});

test('시공표 예전 날짜 문자열 기록도 AM/PM으로 이어짐', function () {
    const db = baseDb();
    seedUser(db, '888888', '기존시공표', { timeSlots: { '새롬시': '2027-01-02' } });
    db.links['h:old'] = '888888';
    resetDb(db);

    setKst(2027, 1, 2, 1, 7);
    assert.ok(has(send('새롬시', { author: { name: '기존시공표', hash: 'old' } }), 'AM 은 오늘 이미 받았어요'));

    setKst(2027, 1, 2, 13, 7);
    assert.ok(has(send('새롬시', { author: { name: '기존시공표', hash: 'old' } }), '시공표 적중! (PM 01:07)'));
});

test('시공표 예고는 AM과 PM 모두 한 번씩, 방마다 따로 동작', function () {
    setKst(2027, 1, 2, 1, 5);
    let r = send('!사용법', { room: 'remindA' });
    assert.ok(has(r, '새롬시 시공표가 2분 후입니다! (AM 01:07)'));
    r = send('!사용법', { room: 'remindA' });
    assert.ok(!has(r, '새롬시 시공표가'));

    r = send('!사용법', { room: 'remindB' });
    assert.ok(has(r, '새롬시 시공표가 2분 후입니다! (AM 01:07)'));

    setKst(2027, 1, 2, 13, 5);
    r = send('!사용법', { room: 'remindA' });
    assert.ok(has(r, '새롬시 시공표가 2분 후입니다! (PM 01:07)'));
});

test('생일과 월간 TOP3는 방마다 따로 한 번 안내', function () {
    const db = baseDb();
    seedUser(db, '1', '가', { expMonthKey: '2027-01', monthExp: 30 });
    seedUser(db, '2', '나', { expMonthKey: '2027-01', monthExp: 20 });
    seedUser(db, '3', '다', { expMonthKey: '2027-01', monthExp: 10 });
    resetDb(db);

    setKst(2027, 1, 7, 2, 0);
    let a = send('!사용법', { room: 'birthA' });
    assert.ok(has(a, '이새롬의 생일'));
    assert.ok(has(a, '이번 달 EXP 상위 3명'));
    const b = send('!사용법', { room: 'birthB' });
    assert.ok(has(b, '이새롬의 생일'));
    assert.ok(has(b, '이번 달 EXP 상위 3명'));
    const aAgain = send('!사용법', { room: 'birthA' });
    assert.ok(!has(aAgain, '이새롬의 생일'));
    assert.ok(!has(aAgain, '이번 달 EXP 상위 3명'));
});

test('연도 퀴즈가 날짜가 붙은 앨범 연도를 인식', function () {
    const db = baseDb();
    seedUser(db, '333333', '퀴즈회원');
    db.links['h:quiz'] = '333333';
    resetDb(db);

    const oldRandom = Math.random;
    Math.random = function () { return 0; };
    try {
        const q = send('!연도퀴즈', { author: { name: '퀴즈회원', hash: 'quiz' } });
        assert.ok(has(q, '[ 발매 연도 맞히기 ]'));
        const answer = send('2017', { author: { name: '퀴즈회원', hash: 'quiz' } });
        assert.ok(has(answer, '정답입니다!'));
        assert.ok(has(answer, '2017'));
    } finally {
        Math.random = oldRandom;
    }
});

test('오답 노트에 문제가 보이고 퀴즈 순위 단위가 맞음', function () {
    const db = baseDb();
    seedUser(db, '333333', '퀴즈회원', {
        memberQuizScores: { correct: 2 },
        songQuizScores: { correct: 3 }
    });
    db.links['h:quiz'] = '333333';
    db.memberQuizScores['333333'] = { correct: 2 };
    db.songQuizScores['333333'] = { correct: 3 };
    resetDb(db);

    const oldRandom = Math.random;
    Math.random = function () { return 0; };
    try {
        send('!노래퀴즈', { author: { name: '퀴즈회원', hash: 'quiz' } });
        const wrong = send('틀린답', { author: { name: '퀴즈회원', hash: 'quiz' } });
        assert.ok(has(wrong, '아쉽지만 정답이 아니에요'), JSON.stringify(wrong));
        const note = send('!오답노트', { author: { name: '퀴즈회원', hash: 'quiz' } });
        assert.ok(has(note, '발매 연도: 2017'));
        assert.ok(has(note, '정답: 유리구두 (Glass Shoes)'));
    } finally {
        Math.random = oldRandom;
    }

    const memberRank = send('!멤버퀴즈순위', { author: { name: '퀴즈회원', hash: 'quiz' } });
    assert.ok(has(memberRank, '2문제'));
    const songRank = send('!퀴즈순위', { author: { name: '퀴즈회원', hash: 'quiz' } });
    assert.ok(has(songRank, '3곡'));
});

test('일일 퀴즈 오답 응답, 힌트, 포기, 완료 후 다른 사람 퀴즈 유지', function () {
    const db = baseDb();
    seedUser(db, '444444', '첫회원');
    seedUser(db, '555555', '둘째회원');
    db.links['h:daily1'] = '444444';
    db.links['h:daily2'] = '555555';
    resetDb(db);

    let r = send('!일일퀴즈', { author: { name: '첫회원', hash: 'daily1' } });
    assert.ok(has(r, '[ 오늘의 일일 퀴즈 ]'));
    r = send('절대아닌답', { author: { name: '첫회원', hash: 'daily1' } });
    assert.ok(has(r, '아쉽지만 정답이 아니에요'));
    assert.ok(readDb().dailyQuizRooms.roomA, 'wrong answer must not remove daily quiz');

    r = send('!힌트', { author: { name: '첫회원', hash: 'daily1' } });
    assert.ok(has(r, '[ 일일 퀴즈 추가 힌트 1 ]'));

    r = send('!포기', { author: { name: '첫회원', hash: 'daily1' } });
    assert.ok(has(r, '일일 퀴즈 종료! 정답은 '));
    const match = r.join('\n').match(/일일 퀴즈 종료! 정답은 (.+?) 입니다\./);
    assert.ok(match, 'daily quiz answer must be shown');
    const answer = match[1];

    r = send('!일일퀴즈', { author: { name: '첫회원', hash: 'daily1' } });
    assert.ok(has(r, '[ 오늘의 일일 퀴즈 ]'));
    r = send(answer, { author: { name: '첫회원', hash: 'daily1' } });
    assert.ok(has(r, '오늘의 일일 퀴즈 완료'));
    assert.strictEqual(readDb().users['444444'].dailyQuizDate, '2027-01-02');
    r = send('!일일퀴즈', { author: { name: '첫회원', hash: 'daily1' } });
    assert.ok(has(r, '이미 완료했어요'));

    r = send('!일일퀴즈', { author: { name: '둘째회원', hash: 'daily2' } });
    assert.ok(has(r, '[ 오늘의 일일 퀴즈 ]'));
    r = send(answer, { author: { name: '첫회원', hash: 'daily1' } });
    assert.ok(has(r, '이미 완료했어요'));
    assert.ok(readDb().dailyQuizRooms.roomA, 'completed user must not remove room quiz');

    r = send(answer, { author: { name: '둘째회원', hash: 'daily2' } });
    assert.ok(has(r, '오늘의 일일 퀴즈 완료'));
    assert.strictEqual(readDb().dailyQuizRooms.roomA, undefined);
});

test('입덕일은 한국어 날짜 형식도 허용', function () {
    const db = baseDb();
    seedUser(db, '666666', '입덕회원');
    db.links['h:since'] = '666666';
    resetDb(db);
    const r = send('!입덕등록 2021년 5월 4일', { author: { name: '입덕회원', hash: 'since' } });
    assert.ok(has(r, '2021-05-04'));
    assert.strictEqual(readDb().users['666666'].since, '2021-05-04');
});

test('백업·복원은 입퇴장 이벤트와 방/일일 퀴즈 상태를 보존', function () {
    const db = baseDb();
    seedUser(db, '874728', '관리자');
    db.links['h:admin'] = '874728';
    db.joinEvents = [{ at: fakeNow, room: 'roomA', name: '기존', kind: 'join' }];
    db.roomExp = { roomA: { date: '2027-01-02', amount: 4 } };
    db.dailyQuizRooms = { roomA: { date: '2027-01-02', songIndex: 0, hintStage: 1 } };
    db.dailyQuizScores = { '874728': { week: '2027-W1', count: 2 } };
    db.birthdayAnnounced = { roomA: '2027-01-02' };
    db.timetableReminded = { roomA: { date: '2027-01-02', keys: { '0:AM': '2027-01-02' } } };
    db.lastMonthAnnounced = { roomA: '2027-01' };
    db.adminAlerts = ['예전 알림'];
    db.messageCount = 7;
    resetDb(db);

    const backup = send('!백업', { author: { name: '관리자', hash: 'admin' } });
    assert.ok(has(backup, '데이터를 백업했어요'));
    const snapshot = JSON.parse(readDb().backup.json);
    assert.strictEqual(snapshot.joinEvents.length, 1);
    assert.ok(snapshot.roomExp);
    assert.ok(snapshot.dailyQuizRooms);
    assert.ok(snapshot.dailyQuizScores);
    assert.ok(snapshot.birthdayAnnounced);
    assert.ok(snapshot.timetableReminded);
    assert.ok(snapshot.lastMonthAnnounced);

    send('새사람님이 들어왔습니다.', { author: { name: '새사람', hash: 'new' } });
    assert.strictEqual(readDb().joinEvents.length, 2);

    const restore = send('!복원', { author: { name: '관리자', hash: 'admin' } });
    assert.ok(has(restore, '백업 데이터를 복원했어요'));
    const restored = readDb();
    assert.strictEqual(restored.joinEvents.length, 1);
    assert.strictEqual(restored.joinEvents[0].name, '기존');
    assert.strictEqual(restored.dailyQuizRooms.roomA.songIndex, 0);
    assert.strictEqual(restored.dailyQuizScores['874728'].count, 2);
    assert.strictEqual(restored.lastMonthAnnounced.roomA, '2027-01');
    assert.strictEqual(restored.messageCount, 8); // !백업 메시지까지 포함해 7 -> 8
});

test('오타 추천은 일반 회원에게 관리자 명령을 노출하지 않음', function () {
    const db = baseDb();
    seedUser(db, '111111', '일반회원');
    seedUser(db, '874728', '관리자');
    db.links['h:normal'] = '111111';
    db.links['h:admin'] = '874728';
    resetDb(db);

    const normal = send('!백업ㅈ', { author: { name: '일반회원', hash: 'normal' } });
    assert.ok(has(normal, '알 수 없는 명령어'));
    assert.ok(!has(normal, '!백업'));

    const admin = send('!백업ㅈ', { author: { name: '관리자', hash: 'admin' } });
    assert.ok(has(admin, '알 수 없는 명령어'));
    assert.ok(has(admin, '!백업'));
});

console.log('\n' + passed + ' passed, ' + failed.length + ' failed');
if (failed.length > 0) {
    failed.forEach(function (f) {
        console.error('\n' + f.name + '\n' + (f.error && f.error.stack || f.error));
    });
    process.exit(1);
}

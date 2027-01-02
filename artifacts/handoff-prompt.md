# 인수인계 프롬프트 (Handoff Prompt)

아래 내용을 새 Freebuff 프로젝트의 첫 메시지로 붙여 넣으세요.

---

## 프로젝트 개요
fromis_9 팬 카카오톡 봇입니다. 두 버전이 있습니다.
1. MessengerBot R 버전: `artifacts/messengerbot-r/flover-bot.js` (Rhino JS, ES5, 단일 파일)
2. Iris 버전: `artifacts/iris-fan-bot/main.py` (Python, irispy-client)

새 프로젝트에서는 Iris 버전을 중심으로 개발하고, MessengerBot R 버전의 기능을 모두 포팅합니다.

## MessengerBot R 버전 구현 기능 (기준)
- `!가입`: 정확히 3줄 출력.
- 레벨 공식: `floor(sqrt(EXP/100)) + 1`.
- 시공표: 칸당 하루 1회 +100 EXP (멤버 9인).
- 채팅 EXP: 메시지당 +2, 1초 쿨다운, 하루 상한 없음, 입덕일 제한 없음. EXP 경로는 채팅 + 시공표.
- 일일 퀴즈: 오답 시 짧은 안내 메시지. 일일퀴즈·노래퀴즈 동시 진행 시 일일퀴즈 오답이 노래퀴즈 답을 가로채지 않음(다른 퀴즈가 처리하고, 아무 퀴즈도 처리하지 못할 때만 오답 안내).
- 노래 퀴즈: 오답 처리 버그 수정됨 (`user` -> `db.users[userId]`).
- Rhino strict 호환: `handleJoinLeaveStats`의 중복 `var r` 제거(`var row` 사용).
- 시공표: 정확한 시·분에만 적중. 불일치 시 현재 KST와 시공표 시각 함께 표시.
- 백업: JSON 문자열로 직렬화.
- 후속 기능 (간소화 적용):
  - 오답 재출제 (wrong quiz retry)
  - 출석 스트릭 (attendance streak)
  - 생일 자동 축하 (birthday auto celebration)
  - 도배 방지: 롤링 윈도우 (spam prevention rolling window)
  - 단계별 힌트 (step hints)
  - 월간 TOP3 뱃지: ID 매칭 (monthly TOP3 badge by ID)
  - 신규 사용자 가이드 (new user guide)
  - 자동 백업 (auto backup)
- 소프트 밴: `!강퇴` / `!밴해제` / `!밴목록`. MessengerBot R에는 실제 강퇴 API가 없음.
- 차단된 사용자의 입퇴장 메시지는 무시하되 횟수는 집계 (`handleJoinLeave` silent 플래그).
- `JOIN_LEAVE_VERBS`: 채팅방을 나갔습니다, 방을 나갔습니다, 초대되었습니다, 강퇴되었습니다, 추방되었습니다, 참여했습니다, 입장했습니다, 퇴장했습니다, 들어왔습니다, 나갔습니다.
- `ADMIN_USER_IDS: ['874728']`.
- `emptyDb`/`loadDb`: joinLog, memberQuizScores, chosungQuizScores, unmatchedJoinLeave, roomExp, birthdayAnnouncedDate, wrongQuizRooms, timetableReminded, backup, messageCount, dailyQuizRooms, dailyQuizScores, lastMonthAnnounced, adminAlerts, banned.
- 사용자 스키마: badges, quizWrong, streakDays, lastStreakDate, msgWindowStart, msgWindowCount.

## Iris 버전 현재 구현
- 가입, `!정보`, `!레벨`, `!퀴즈`, `!일일퀴즈`, `!오답노트`, `!오답퀴즈`
- `!노래퀴즈2`, `!초성퀴즈`
- `!시공표`, `!시간확인`, `!출석`, `!백업` (JSON 문자열)
- 월간 TOP3 뱃지: 월 1회 공지, EXP 상위 3명에게 `월간 TOP1~3` 뱃지 (Iris에는 `totalExp`가 없어 `exp` 기준)
- 자동 백업: 100메시지마다 JSON 문자열 스냅샷 저장 + 안내
- `!강퇴`, `!밴해제`, `!밴목록` (소프트 밴 + Iris 강퇴 엔드포인트 시도, 비숫자 ID 검증)
- `!프로필 <이름>`, `!멤버`, `!역사`
- 입퇴장 횟수 집계 (new_member / del_member + `JOIN_LEAVE_VERBS` 메시지 파싱, 중복 방지 5초, 미매칭 후보 수집, 밴 사용자 무음 집계)
- `!입퇴장` / `!입퇴장 방` (전체/이 방 통계), `!입퇴장미집계`, `!입퇴장미집계초기화`
- 메시지당 +2 EXP, 레벨 자동 계산
- KST 기준 일일퀴즈, 생일 자동 축하, 스팸 방지(롤링 윈도우), 신규 가이드
- 일일퀴즈 오답이 오답퀴즈 답을 가로채지 않음(오답퀴즈가 먼저 처리, 아니면 일일퀴즈 오답 안내)
- 시공표 적립 키에 칸 코드 포함 → 칸마다 하루 1회 +100 EXP
- 안전 접근 헬퍼(safe_uid 등)로 irispy-client 속성 보호
- 실제 TIMETABLE/BIRTHDAYS/POSITIONS/HISTORY 데이터
- 스모크 테스트 `test_smoke.py` (25 tests)

## 아직 포팅/구현해야 할 기능 (Iris 버전)
- `check.sh` 수준의 구문/동기화 검증
- `!복원` / `!백업정보` 명령어 — 미포팅

## 규칙
- 답변은 한국어.
- 요청 없는 기능 추가 금지.
- 비밀키는 `.env`만.
- `pnpm-workspace.yaml` 수정 금지.
- 커밋 footer: `🤖 Generated with Codebuff` + `Co-Authored-By: Codebuff <noreply@codebuff.com>`.
- 폰 전용 API2 단일 파일(Rhino ES5) 유지 (MessengerBot R 버전).
- Rhino 호환: `var`, 문자열 연결.

## 저장소
- MessengerBot R: `psb0118/chatbot` → `artifacts/messengerbot-r/`
- Iris: `psb0118/chatbot2` (루트)

---

위 내용을 기준으로 작업을 이어가 주세요.
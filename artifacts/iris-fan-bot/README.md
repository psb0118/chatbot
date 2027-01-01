# fromis_9 팬봇 (Iris 버전)

메신저봇R 버전(`artifacts/messengerbot-r`)의 Iris 포트입니다.
Iris는 카카오톡 DB 기반 봇 프레임워크로, HTTP 서버와 Android Iris 클라이언트가 필요합니다.

## 특징

- 실제 강퇴 시도: `!강퇴 <회원번호>`가 Iris 서버의 강퇴 엔드포인트를 호출합니다.
  서버가 지원하지 않으면 소프트 밴(메시지 무시)만 적용됩니다.
- 소프트 밴: `!밴해제`, `!밴목록`.
- 가입, 입퇴장 횟수 집계.

## 설치

1. Android 기기에 Iris 앱을 설치하고 카카오톡과 연결합니다.
2. Python 3.10+ 환경에서 의존성을 설치합니다.

   ```
   pip install -r requirements.txt
   ```

3. 봇을 실행합니다.

   ```
   python main.py <IRIS_URL>
   ```

   예: `python main.py 127.0.0.1:3000`

## 관리자 설정

`main.py`의 `ADMIN_USER_IDS` 리스트에 관리자 회원번호를 추가하세요.

## 제한 사항

- Iris 서버가 강퇴 엔드포인트(`/room/{id}/kick`)를 지원해야 실제 강퇴가 동작합니다.
  지원하지 않으면 메시지 무시(소프트 밴)만 적용됩니다.
- 메신저봇R 버전의 모든 기능(퀴즈, EXP, 시공표 등)은 아직 포팅되지 않았습니다.
  필요하면 main.py에 추가 구현하세요.

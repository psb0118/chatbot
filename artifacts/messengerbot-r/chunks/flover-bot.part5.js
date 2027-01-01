
                case '입퇴장미집계':
                    handleUnmatchedJoinLeave(db, msg);
                    break;

                case '입퇴장미집계초기화':
                    handleUnmatchedJoinLeaveClear(db, msg);
                    break;

                case '무력화':
                    handleTimeBypass(db, msg);
                    break;

                case '백업':
                    handleBackup(db, msg);
                    break;

                case '복원':
                    handleRestore(db, msg);
                    break;

                case '백업정보':
                    handleBackupInfo(db, msg);
                    break;

                case '상한':
                    handleCap(db, msg, args);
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

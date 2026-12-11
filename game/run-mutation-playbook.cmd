@echo off
rem Pixel Pigskin - MUTATION CHECK of the ACCOUNT PLAYBOOK rules (double-click this file)
rem It first runs the test on the real candidate (must PASS), then breaks one rule at a time in COPIES (D:\Pigskin\mut\) and runs the test on each: it MUST FAIL every time.
rem It writes only D:\Pigskin\playbook-mut-out.txt and the copies and logs in D:\Pigskin\mut\. Nothing is published.
chcp 65001 >nul
setlocal enabledelayedexpansion
set "DIR=D:\Pigskin"
set "OUT=%DIR%\playbook-mut-out.txt"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  Account playbook mutation check - about ten minutes (22 runs). Please wait.
echo.
if not exist "%DIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %DIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  goto :end
)
cd /d "%DIR%"
node mutate-rules-playbook.mjs > "%OUT%" 2>&1
if errorlevel 1 (
  echo ERROR: mutate-rules-playbook.mjs failed, see %OUT%
  goto :end
)
set "GOOD=0"
set "BAD=0"
set "RULES_FILE=firestore.rules.playbook-candidate"
call "%DIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test rules.playbook.test.mjs" > "%DIR%\mut\playbook-base-log.txt" 2>&1
if errorlevel 1 (echo BASELINE: FAILED - the test fails on the real candidate; the mutation results mean nothing. >> "%OUT%") else (echo BASELINE: PASSED on the real candidate. >> "%OUT%")
for %%M in (a b c d e f g h i j k l m n o p q r s t u) do (
  set "RULES_FILE=mut/firestore.rules.playbook-mut-%%M"
  call "%DIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test rules.playbook.test.mjs" > "%DIR%\mut\playbook-mut-%%M-log.txt" 2>&1
  if errorlevel 1 (echo MUTATION %%M: CAUGHT - the test failed, as it must. >> "%OUT%") else (echo MUTATION %%M: NOT CAUGHT - the test still passed with the rule broken. THIS IS A PROBLEM. >> "%OUT%")
)
echo ===== mutation run finished ===== >> "%OUT%"
:end
echo.
echo  DONE. Result file: %OUT%
echo  Tell Claude "playbook mutation run finished" in the build chat.
echo.
pause
endlocal

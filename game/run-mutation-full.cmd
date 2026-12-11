@echo off
rem Pixel Pigskin v2.60 - MUTATION CHECK of the FULL-league rules (double-click; run run-emulator-full.cmd first, it must pass)
rem It breaks the changed size rule on purpose in COPIES (D:\Pigskin\mut\), runs the test against each, and the test MUST FAIL each time.
chcp 65001 >nul
setlocal enabledelayedexpansion
set "DIR=D:\Pigskin"
set "OUT=%DIR%\full-mut-out.txt"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  FULL-league mutation check - about four minutes. Please wait.
echo.
if not exist "%DIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %DIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  goto :end
)
cd /d "%DIR%"
node mutate-rules-full.mjs > "%OUT%" 2>&1
if errorlevel 1 (
  echo ERROR: mutate-rules-full.mjs failed, see %OUT%
  goto :end
)
for %%M in (a b c d) do (
  set "RULES_FILE=mut/firestore.rules.full-mut-%%M"
  call "%DIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test rules.full.test.mjs" > "%DIR%\mut\full-mut-%%M-log.txt" 2>&1
  if errorlevel 1 (echo MUTATION %%M: CAUGHT - the test failed, as it must. >> "%OUT%") else (echo MUTATION %%M: NOT CAUGHT - the test still passed with the rule broken. THIS IS A PROBLEM. >> "%OUT%")
)
:end
echo.
echo  DONE. Result file: %OUT%
echo  Tell Claude "full mutation run finished" in the build chat.
echo.
pause
endlocal

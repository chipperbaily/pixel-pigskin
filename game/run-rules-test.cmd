@echo off
rem Pixel Pigskin - THE rules test (v5.31, bulletin #301): rules.test.mjs against D:\Pigskin\firestore.rules on the Firestore emulator  (double-click this file)
rem It writes NOTHING except D:\Pigskin\rules-test-out.txt. It uses the firebase tools and node_modules already in D:\Pigskin. Nothing is published.
chcp 65001 >nul
setlocal
set "DIR=D:\Pigskin"
set "OUT=%DIR%\rules-test-out.txt"
set "RULES_FILE=firestore.rules"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  Rules test - about two minutes. Please wait.
echo.
if not exist "%DIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %DIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  echo ERROR: %DIR%\node_modules\.bin\firebase.cmd was not found.
  goto :end
)
cd /d "%DIR%"
call "%DIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test rules.test.mjs" > "%OUT%" 2>&1
set "RC=%ERRORLEVEL%"
echo.>> "%OUT%"
echo ===== emulator command finished, exit code %RC% ===== >> "%OUT%"
:end
echo.
echo  DONE.  Exit code: %RC%   (0 = all passed)
echo  Result file: %OUT%
echo  Tell Claude "rules test finished" in the build chat.
echo.
pause
endlocal

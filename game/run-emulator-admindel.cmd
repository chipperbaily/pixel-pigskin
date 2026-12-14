@echo off
rem Pixel Pigskin - run the ADMIN-DELETE rules test (Dec 14, bulletin #113; it also runs the privacy and part tests against the new candidate) against D:\Pigskin\firestore.rules.admin-delete-candidate  (double-click this file)
rem It writes NOTHING except D:\Pigskin\admindel-emu-out.txt. It uses the firebase tools and node_modules already in D:\Pigskin. Nothing is published.
chcp 65001 >nul
setlocal
set "DIR=D:\Pigskin"
set "OUT=%DIR%\admindel-emu-out.txt"
set "RULES_FILE=firestore.rules.admin-delete-candidate"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  Admin-delete rules test - about one minute. Please wait.
echo.
if not exist "%DIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %DIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  echo ERROR: %DIR%\node_modules\.bin\firebase.cmd was not found.
  goto :end
)
cd /d "%DIR%"
call "%DIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test rules.admindel.test.mjs rules.privacy.test.mjs rules.part.test.mjs" > "%OUT%" 2>&1
set "RC=%ERRORLEVEL%"
echo.>> "%OUT%"
echo ===== emulator command finished, exit code %RC% ===== >> "%OUT%"
:end
echo.
echo  DONE.  Exit code: %RC%   (0 = all passed)
echo  Result file: %OUT%
echo  Tell Claude "admin-delete rules run finished" in the build chat.
echo.
pause
endlocal

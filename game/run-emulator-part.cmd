@echo off
rem Pixel Pigskin - run the PART rules test (v4.34, bulletin #85; it also runs the privacy test against the new candidate) against D:\Pigskin\firestore.rules.part-candidate  (double-click this file)
rem It writes NOTHING except D:\Pigskin\part-emu-out.txt. It uses the firebase tools and node_modules already in D:\Pigskin. Nothing is published.
chcp 65001 >nul
setlocal
set "DIR=D:\Pigskin"
set "OUT=%DIR%\part-emu-out.txt"
set "RULES_FILE=firestore.rules.part-candidate"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  Part rules test - about one minute. Please wait.
echo.
if not exist "%DIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %DIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  echo ERROR: %DIR%\node_modules\.bin\firebase.cmd was not found.
  goto :end
)
cd /d "%DIR%"
call "%DIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test rules.part.test.mjs rules.privacy.test.mjs" > "%OUT%" 2>&1
set "RC=%ERRORLEVEL%"
echo.>> "%OUT%"
echo ===== emulator command finished, exit code %RC% ===== >> "%OUT%"
:end
echo.
echo  DONE.  Exit code: %RC%   (0 = all passed)
echo  Result file: %OUT%
echo  Tell Claude "part rules run finished" in the build chat.
echo.
pause
endlocal

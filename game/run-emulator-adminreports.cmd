@echo off
rem Pixel Pigskin - run the ADMIN-REPORTS rules test against D:\Pigskin\firestore.rules.admin-reports-candidate  (double-click this file)
rem It writes NOTHING except D:\Pigskin\adminreports-emu-out.txt. It uses the firebase tools and node_modules already in D:\Pigskin. Nothing is published.
chcp 65001 >nul
setlocal
set "DIR=D:\Pigskin"
set "OUT=%DIR%\adminreports-emu-out.txt"
set "RULES_FILE=firestore.rules.admin-reports-candidate"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  Admin reports rules test - about one minute. Please wait.
echo.
if not exist "%DIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %DIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  echo ERROR: %DIR%\node_modules\.bin\firebase.cmd was not found.
  goto :end
)
cd /d "%DIR%"
call "%DIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test rules.adminreports.test.mjs" > "%OUT%" 2>&1
set "RC=%ERRORLEVEL%"
echo.>> "%OUT%"
echo ===== emulator command finished, exit code %RC% ===== >> "%OUT%"
:end
echo.
echo  DONE.  Exit code: %RC%   (0 = all passed)
echo  Result file: %OUT%
echo  Tell Claude "adminreports rules run finished" in the build chat.
echo.
pause
endlocal

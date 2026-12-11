@echo off
rem Pixel Pigskin HQ 0.13 - run the emulator test against D:\PigskinHQ\firestore.rules.hq09-candidate  (double-click this file)
rem It writes NOTHING into D:\Pigskin (it only READS the firebase tools and node_modules there). Results: D:\PigskinHQ\tests\emu-out.txt
chcp 65001 >nul
setlocal
set "HQDIR=D:\PigskinHQ"
set "GAMEDIR=D:\Pigskin"
set "OUT=%HQDIR%\tests\emu-out.txt"
set "HQ_REPORT=%HQDIR%\tests\emu-report.txt"
set "HQ_HTML=%HQDIR%\hq.html"
set "RULES_FILE=%HQDIR%\firestore.rules.hq09-candidate"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  HQ 0.13 emulator test - this takes about four minutes. Please wait.
echo.
if not exist "%GAMEDIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %GAMEDIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  echo ERROR: %GAMEDIR%\node_modules\.bin\firebase.cmd was not found.
  goto :end
)
rem the test needs the modules that live in D:\Pigskin\node_modules: a junction (a link, nothing is copied) lets it find them from here
if not exist "%HQDIR%\node_modules" mklink /J "%HQDIR%\node_modules" "%GAMEDIR%\node_modules" >nul
if not exist "%HQDIR%\node_modules" (
  echo ERROR: could not create the link %HQDIR%\node_modules > "%OUT%"
  echo ERROR: could not create the link %HQDIR%\node_modules
  goto :end
)
if exist "%HQ_REPORT%" del "%HQ_REPORT%"
cd /d "%HQDIR%"
call "%GAMEDIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test tests\hq-emulator.test.mjs" > "%OUT%" 2>&1
set "RC=%ERRORLEVEL%"
echo.>> "%OUT%"
echo ===== emulator command finished, exit code %RC% ===== >> "%OUT%"
if exist "%HQ_REPORT%" (
  type "%HQ_REPORT%" >> "%OUT%"
) else (
  echo ===== no report was written: the test did not reach its end ===== >> "%OUT%"
)
:end
echo.
echo  DONE.  Exit code: %RC%
echo  Result file: %OUT%
echo  Tell Claude "emulator run finished" in the HQ chat.
echo.
pause
endlocal

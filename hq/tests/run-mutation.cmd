@echo off
rem Pixel Pigskin HQ 0.7 - MUTATION CHECK of the changed rules (double-click this file; run run-emulator.cmd first, it must pass)
rem It breaks each changed rule on purpose in a COPY (tests\mut\...), runs the matching test areas against it, and the test MUST FAIL each time.
rem a, b = the two rules of 0.6 (area joining). c, d, e, f, g = the rules of 0.7 (areas big32, big60). h, i, j, k, l, m = the rules of 0.13 (area parity).
rem It writes NOTHING into D:\Pigskin. Result: D:\PigskinHQ\tests\mut-out.txt
chcp 65001 >nul
setlocal
set "HQDIR=D:\PigskinHQ"
set "GAMEDIR=D:\Pigskin"
set "OUT=%HQDIR%\tests\mut-out.txt"
set "HQ_HTML=%HQDIR%\hq.html"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  HQ 0.13 mutation check - about fifteen minutes. Please wait.
echo.
if not exist "%GAMEDIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %GAMEDIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  goto :end
)
if not exist "%HQDIR%\node_modules" mklink /J "%HQDIR%\node_modules" "%GAMEDIR%\node_modules" >nul
cd /d "%HQDIR%"
node tests\mutate-rules.mjs > "%OUT%" 2>&1
if errorlevel 1 (
  echo ERROR: tests\mutate-rules.mjs failed, see %OUT%
  goto :end
)
for %%M in (a b c d e f g h i j k l m) do (
  set "RULES_FILE=%HQDIR%\tests\mut\firestore.rules.hq09-mut-%%M"
  set "HQ_REPORT=%HQDIR%\tests\mut-%%M-report.txt"
  set "HQ_AREAS=big32,big60"
  if "%%M"=="h" set "HQ_AREAS=parity"
  if "%%M"=="i" set "HQ_AREAS=parity"
  if "%%M"=="j" set "HQ_AREAS=parity"
  if "%%M"=="k" set "HQ_AREAS=parity"
  if "%%M"=="l" set "HQ_AREAS=parity"
  if "%%M"=="m" set "HQ_AREAS=parity"
  if "%%M"=="a" set "HQ_AREAS=joining"
  if "%%M"=="b" set "HQ_AREAS=joining"
  if exist "%HQDIR%\tests\mut-%%M-report.txt" del "%HQDIR%\tests\mut-%%M-report.txt"
  call "%GAMEDIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test tests\hq-emulator.test.mjs" > "%HQDIR%\tests\mut-%%M-log.txt" 2>&1
  if errorlevel 1 (echo MUTATION %%M: CAUGHT - the test failed, as it must. >> "%OUT%") else (echo MUTATION %%M: NOT CAUGHT - the test still passed with the rule broken. THIS IS A PROBLEM. >> "%OUT%")
  if exist "%HQDIR%\tests\mut-%%M-report.txt" findstr /b /c:"  FAIL" "%HQDIR%\tests\mut-%%M-report.txt" >> "%OUT%"
)
:end
echo.
echo  DONE. Result file: %OUT%
echo  Tell Claude "mutation run finished" in the HQ chat.
echo.
pause
endlocal

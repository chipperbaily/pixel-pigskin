@echo off
rem Pixel Pigskin HQ 0.16 - MUTATION CHECK of the league-code rules (double-click this file; run run-emulator-codes5.cmd first, it must pass)
rem It breaks each code rule on purpose in a COPY (tests\mut\firestore.rules.codes5-mut-a ... i), runs the codes5 area of the emulator test against it, and the test MUST FAIL each time.
rem a = any shape valid, b = only 6 characters, c = only 5 digits, d = a leading 0 valid, e = 4 to 6 digits valid, f = get without a shape check,
rem g = create without commish == me, h = delete by anyone, i = any signed-in person lists.
rem It writes NOTHING into D:\Pigskin. Result: D:\PigskinHQ\tests\mut-codes5-out.txt
chcp 65001 >nul
setlocal
set "HQDIR=D:\PigskinHQ"
set "GAMEDIR=D:\Pigskin"
set "OUT=%HQDIR%\tests\mut-codes5-out.txt"
set "HQ_HTML=%HQDIR%\hq.html"
set "RULES_JSON=D:\PigskinLeague\rules.json"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  HQ 0.16 mutation check (codes5) - about five minutes. Please wait.
echo.
if not exist "%GAMEDIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %GAMEDIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  goto :end
)
if not exist "%HQDIR%\node_modules" mklink /J "%HQDIR%\node_modules" "%GAMEDIR%\node_modules" >nul
cd /d "%HQDIR%"
node tests\mutate-rules-codes5.mjs > "%OUT%" 2>&1
if errorlevel 1 (
  echo ERROR: tests\mutate-rules-codes5.mjs failed, see %OUT%
  goto :end
)
for %%M in (a b c d e f g h i) do (
  set "RULES_FILE=%HQDIR%\tests\mut\firestore.rules.codes5-mut-%%M"
  set "HQ_REPORT=%HQDIR%\tests\mut-codes5-%%M-report.txt"
  set "HQ_AREAS=codes5"
  if exist "%HQDIR%\tests\mut-codes5-%%M-report.txt" del "%HQDIR%\tests\mut-codes5-%%M-report.txt"
  call "%GAMEDIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test tests\hq-emulator-codes5.test.mjs" > "%HQDIR%\tests\mut-codes5-%%M-log.txt" 2>&1
  if errorlevel 1 (echo MUTATION %%M: CAUGHT - the test failed, as it must. >> "%OUT%") else (echo MUTATION %%M: NOT CAUGHT - the test still passed with the rule broken. THIS IS A PROBLEM. >> "%OUT%")
  if exist "%HQDIR%\tests\mut-codes5-%%M-report.txt" findstr /b /c:"  FAIL" "%HQDIR%\tests\mut-codes5-%%M-report.txt" >> "%OUT%"
)
:end
echo.
echo  DONE. Result file: %OUT%
echo  Tell Claude "codes5 mutation run finished" in the HQ chat.
echo.
pause
endlocal

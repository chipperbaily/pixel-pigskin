@echo off
rem Pixel Pigskin HQ 0.17 - MUTATION CHECK of the Top 25 rules (double-click this file; run run-emulator-college.cmd first, it must pass)
rem It breaks each Top 25 rule on purpose in a COPY (tests\mut\firestore.rules.college-mut-a ... h), runs the college area of the emulator test against it, and the test MUST FAIL each time.
rem a = pl not an allowed key, b = any keys in pl, c = w may be negative, d = w not a whole number, e = w without an upper limit,
rem f = r of any length, g = p of any length, h = pl not looked at.
rem It writes NOTHING into D:\Pigskin. Result: D:\PigskinHQ\tests\mut-college-out.txt
chcp 65001 >nul
setlocal
set "HQDIR=D:\PigskinHQ"
set "GAMEDIR=D:\Pigskin"
set "OUT=%HQDIR%\tests\mut-college-out.txt"
set "HQ_HTML=%HQDIR%\hq.html"
set "RULES_JSON=D:\PigskinLeague\rules.json"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  HQ 0.17 mutation check (college) - about five minutes. Please wait.
echo.
if not exist "%GAMEDIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %GAMEDIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  goto :end
)
if not exist "%HQDIR%\node_modules" mklink /J "%HQDIR%\node_modules" "%GAMEDIR%\node_modules" >nul
cd /d "%HQDIR%"
node tests\mutate-rules-college.mjs > "%OUT%" 2>&1
if errorlevel 1 (
  echo ERROR: tests\mutate-rules-college.mjs failed, see %OUT%
  goto :end
)
for %%M in (a b c d e f g h) do (
  set "RULES_FILE=%HQDIR%\tests\mut\firestore.rules.college-mut-%%M"
  set "HQ_REPORT=%HQDIR%\tests\mut-college-%%M-report.txt"
  set "HQ_AREAS=college"
  if exist "%HQDIR%\tests\mut-college-%%M-report.txt" del "%HQDIR%\tests\mut-college-%%M-report.txt"
  call "%GAMEDIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test tests\hq-emulator-college.test.mjs" > "%HQDIR%\tests\mut-college-%%M-log.txt" 2>&1
  if errorlevel 1 (echo MUTATION %%M: CAUGHT - the test failed, as it must. >> "%OUT%") else (echo MUTATION %%M: NOT CAUGHT - the test still passed with the rule broken. THIS IS A PROBLEM. >> "%OUT%")
  if exist "%HQDIR%\tests\mut-college-%%M-report.txt" findstr /b /c:"  FAIL" "%HQDIR%\tests\mut-college-%%M-report.txt" >> "%OUT%"
)
:end
echo.
echo  DONE. Result file: %OUT%
echo  Tell Claude "college mutation run finished" in the HQ chat.
echo.
pause
endlocal

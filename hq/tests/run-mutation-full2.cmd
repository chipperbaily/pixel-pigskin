@echo off
rem Pixel Pigskin HQ 0.15 - MUTATION CHECK of the full2 rules (double-click this file; run run-emulator-full2.cmd first, it must pass)
rem It breaks each new rule on purpose in a COPY (tests\mut\firestore.rules.full2-mut-a ... i), runs the full2 emulator test against it, and the test MUST FAIL each time.
rem a = no check of a team document's entries, b = the owner may not write his entries, c = anyone signed in may edit a team document, d = any dp,
rem e = no cap on the pool fa, f = the league document may not carry dr, g = dr of any type, h = unknown keys in an entry, i = no cap on the draft wish list.
rem It writes NOTHING into D:\Pigskin. Result: D:\PigskinHQ\tests\mut-full2-out.txt
chcp 65001 >nul
setlocal
set "HQDIR=D:\PigskinHQ"
set "GAMEDIR=D:\Pigskin"
set "OUT=%HQDIR%\tests\mut-full2-out.txt"
set "HQ_HTML=%HQDIR%\hq.html"
set "RULES_JSON=D:\PigskinLeague\rules.json"
set "NO_COLOR=1"
set "FORCE_COLOR=0"
echo.
echo  HQ 0.15 mutation check (full2) - about fifteen minutes. Please wait.
echo.
if not exist "%GAMEDIR%\node_modules\.bin\firebase.cmd" (
  echo ERROR: %GAMEDIR%\node_modules\.bin\firebase.cmd was not found. > "%OUT%"
  goto :end
)
if not exist "%HQDIR%\node_modules" mklink /J "%HQDIR%\node_modules" "%GAMEDIR%\node_modules" >nul
cd /d "%HQDIR%"
node tests\mutate-rules-full2.mjs > "%OUT%" 2>&1
if errorlevel 1 (
  echo ERROR: tests\mutate-rules-full2.mjs failed, see %OUT%
  goto :end
)
for %%M in (a b c d e f g h i) do (
  set "RULES_FILE=%HQDIR%\tests\mut\firestore.rules.full2-mut-%%M"
  set "HQ_REPORT=%HQDIR%\tests\mut-full2-%%M-report.txt"
  set "HQ_AREAS=full2"
  if exist "%HQDIR%\tests\mut-full2-%%M-report.txt" del "%HQDIR%\tests\mut-full2-%%M-report.txt"
  call "%GAMEDIR%\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test tests\hq-emulator-full2.test.mjs" > "%HQDIR%\tests\mut-full2-%%M-log.txt" 2>&1
  if errorlevel 1 (echo MUTATION %%M: CAUGHT - the test failed, as it must. >> "%OUT%") else (echo MUTATION %%M: NOT CAUGHT - the test still passed with the rule broken. THIS IS A PROBLEM. >> "%OUT%")
  if exist "%HQDIR%\tests\mut-full2-%%M-report.txt" findstr /b /c:"  FAIL" "%HQDIR%\tests\mut-full2-%%M-report.txt" >> "%OUT%"
)
:end
echo.
echo  DONE. Result file: %OUT%
echo  Tell Claude "full2 mutation run finished" in the HQ chat.
echo.
pause
endlocal

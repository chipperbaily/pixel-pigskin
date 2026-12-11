@echo off
rem Pixel Pigskin HQ: tidy the folder. MOVES (does not delete) the files the test runs make again each time into D:\PigskinHQ\_to_delete.
rem Moved: test result texts (emu-*, mut-*), the mutation rule copies (tests\mut), firestore-debug.log.
rem Kept: all sources, tests, rules candidates, notes, backups, hq.html.
setlocal
set "HQDIR=%~dp0"
if "%HQDIR:~-1%"=="\" set "HQDIR=%HQDIR:~0,-1%"
set "TRASH=%HQDIR%\_to_delete"
if not exist "%TRASH%\tests" mkdir "%TRASH%\tests"
move "%HQDIR%\tests\emu-*-out.txt" "%TRASH%\tests\" >nul 2>&1
move "%HQDIR%\tests\emu-*-report.txt" "%TRASH%\tests\" >nul 2>&1
move "%HQDIR%\tests\mut-*-log.txt" "%TRASH%\tests\" >nul 2>&1
move "%HQDIR%\tests\mut-*-report.txt" "%TRASH%\tests\" >nul 2>&1
move "%HQDIR%\tests\mut-*-out.txt" "%TRASH%\tests\" >nul 2>&1
if exist "%HQDIR%\tests\mut" move "%HQDIR%\tests\mut" "%TRASH%\tests\mut" >nul 2>&1
move "%HQDIR%\firestore-debug.log" "%TRASH%\" >nul 2>&1
echo.
echo Done. Moved into %TRASH%
echo Check it, then delete the _to_delete folder yourself. The test runs make these files again when you run them.
echo.
pause

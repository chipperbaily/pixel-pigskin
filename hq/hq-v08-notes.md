# HQ 0.8 notes (Nov 24)
Started from hq.html 0.7 (272,310 bytes). Delivered hq.html 0.8, 294,188 bytes. lg-std 1.4 embedded, lg-cloud.js and the rules unchanged.

DONE
- Standings for every shape (from STD.standings): conference tabs + ALL TEAMS, division boxes (NFL 4 x 4), one conference table with a CONF column (COLLEGE 6 x 10). Opens on my conference. The 8-team league looks as before.
- Playoffs for every shape (from STD.nextGames / STD.roundName): round names, BYE tags, the field per bracket, rounds filling in as played, CHAMPION and RUNNER-UP. The schedule lists the real round names.
- A league the phone made opens like one HQ made: standings, schedule, roster, LOOK. MY LEAGUES says IN YOUR ACCOUNT. If the account owns a slot, OPEN lands on that team page (MY TEAM).
- Injuries: if the league record has them, the roster and player page show OUT n WEEKS and the league page shows the setting.
- The league page, team page and schedule no longer assume 8 teams or 2 divisions.

TESTS: the 9 sandbox suites pass (pins updated for lg-std 1.4 and IN YOUR ACCOUNT), plus the new tests/hq-v08-screens.test.mjs (54 checks: NFL 32, COLLEGE 60, injuries, 8 teams). No emulator run needed.

LIMITS / NEXT
- The phone B+C build is not delivered yet, so phone-made leagues were tested as layout-2 leagues made with the same lg-cloud.js and a commissioner slot.
- Cloud leagues cannot store injuries yet (meta has no inj key). Needs an lg-cloud + rules change and a publish. Creating with injuries is not done.
- The unit strengths on the team page still count a hurt starter (a note says so).
- The offseason lookup limit of 0.7 (about 19 human teams) is still open.

OWNER STEP: upload hq.html (only).

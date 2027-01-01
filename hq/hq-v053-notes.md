# Pixel Pigskin HQ and ADMIN 0.53 (Jan 1, 2027), saved in D:\PigskinHQ, NOT released

**HQ 0.53 must be live before, or together with, the game version that has #987 or #992.** It holds 0.52 and is safe with the older game. Live is 0.51.

- **#992, LEAGUE LOOP's bundle 5, the shared files**, in D:\PigskinLeague and in HQ: lg-std.js 1.15 and rules.json (rules.sn = 1: games the computer plays end on usual football scores; 0 = off), cloud\lg-cloud.js 1.14 (a team joined and left at once no longer brings its old men back; "other team" on player cards; cut men in YOUR PLAYERS). A league that is running keeps its scores. No new Firestore rules. HQ never writes a team, so the new stx.cs is safe from it.
- **#982 and #990, COACH IQ:** lg-drive.js 1.8 in D:\PigskinLeague, byte for byte from D:\PigskinGame\ready\coach-iq. HQ doesn't hold this file.
- HQ's own code is as in 0.52. The admin page changes only its version number.

Checked on v7.00's source with the bundle in: its nine tests, v694pl, v694mv, v676lgs, v676lg, v684ft, v684nm, v684tie, v675lg, v675lgp, v608lg OK; v676lgp red at one line, as LEAGUE LOOP says (its loop must be changed). Leagues stored by the 0.52 files read the same by the new ones; the other way round the same too, apart from the new mark tj that the old files leave out. HQ and admin tests OK, except hq-lab-experimental, whose file is not in this workspace; shared.js --strict OK; no private key.
TRAP: the game's page tests read /home/claude/pp/index.html unless PP_INDEX says which page.
Not checked: a real account league, a phone, signed-in live HQ.
Backups: D:\PigskinHQ\backups\*.pre_0.53*; D:\PigskinLeague\backups: lg-std.pre_992.js, lg-cloud.pre_992.js, rules.pre_992.json, lg-drive.pre_1.8.js.

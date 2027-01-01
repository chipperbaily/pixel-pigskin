# Pixel Pigskin HQ and ADMIN 0.52 (Jan 1, 2027), saved in D:\PigskinHQ, not released, replaced by 0.53

**HQ 0.52 must be live before, or together with, the game version that has #987.** It is safe with the older game.

- **#987, LEAGUE LOOP's bundle 4, the shared files**, in D:\PigskinLeague and in HQ: lg-std.js 1.14, lg-full.js 1.11 (only its VERSION text), cloud\lg-cloud.js 1.12. A FULL COLLEGE league opens in its offseason again; with playoffs by rank the stored TOP 25 is the field; the champion ends a college season as number 1; a FULL league, and any league before its first playoff game, can be moved to the account again. No new Firestore rules.
- **HQ's own change:** after the national final the TOP 25 says FINAL RANKING and "The champion is number 1." Without it HQ would have named a playoff round there. HQ 0.51 beside a game with #987 reads the leagues right, only that line is wrong.
- The admin page changes only its version number.

Checked: v694pl 10, v694mv 6, v676lgs 12, v684ft 8, v675lg 16, v684nm 5, v608lg OK on these files; 90 leagues stored by the new files read the same by the old ones, and the other way round wherever the old files could store them at all; all HQ and admin tests (v018 has a new line for FINAL RANKING); shared.js --strict OK on a v6.88 page with the four files in; no private key.
v684tie and v676lg were red in this workspace only because it tested an old page (fixed Jan 1, PP_INDEX); they are green.
Not checked: a real account league, a phone, signed-in live HQ.
Backups: D:\PigskinHQ\backups\*.pre_0.52*; D:\PigskinLeague\backups: lg-std.pre_987.js, lg-full.pre_987.js, lg-cloud.pre_987.js.

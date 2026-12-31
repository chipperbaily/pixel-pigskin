# Pixel Pigskin HQ and ADMIN 0.51 (Dec 31, 2026), saved in D:\PigskinHQ, NOT released

**HQ 0.51 must be live before, or together with, the game version that has #933 and #955.** It is safe with the older game.

- **#955, LEAGUE LOOP's bundle 2, the shared files of parts B and C**, in D:\PigskinLeague and in HQ: lg-std.js (the better team counts twice as much in games the computer plays, `sf` 2; weak teams catch up, `cu` 0.5), lg-full.js (no two men of one name in a team), rules.json, lg-cloud.js (people's teams get no free training in the offseason of a STANDARD league). Off switches: rules.sf 1, rules.cu 0, HUM_TRAIN = true. No new Firestore rules.
- The scripts left the VERSION texts alone: the files still say lg-std 1.12, lg-full 1.10, lg-cloud 1.9, though they are 1.13, 1.11 and 1.10. Compare the files, not the texts.
- HQ's own code is as in 0.50. The admin page changes only its version number.

Checked: v676lgs 21 (beside the files before), v684ft and v675lg OK on these files; 20 leagues made by the old files read the same; all HQ and admin tests; shared.js --strict OK with std.js patched; no private key. Not checked: a real account league, a phone, signed-in live HQ.
Backups: D:\PigskinHQ\backups\*.pre_0.51*; D:\PigskinLeague\backups: lg-std.pre_955.js, lg-full.pre_955.js, lg-cloud.pre_955.js, rules.pre_955.json.

# HQ / ADMIN 0.45 (Dec 26, 2026): which phones struggle, hidden errors by version, and the phone's 81 plays (board #538, #528, #548)

In D:\PigskinHQ. **Not released.** Backups: `backups\*.pre_0.45`. No rules change. `pigskin-library.html` not touched.

**Admin page, REPORTS tab (two new boxes above ALL REPORTS ADDED UP; look only, no extra cloud reads)**
- **WHICH PHONES STRUGGLE (#538):** adds up the `SPEED {json}` line of each automatic report by phone, screen, what drew it (PIXEL, STADIUM SPRITES, STADIUM 3D) and version. Worst first. Under 40 frames a second is marked SLOW; under 600 frames is marked LITTLE PLAY and goes last.
- **HIDDEN ERRORS BY VERSION (#528):** adds up the `QUIET {json}` line: count and place (file:function), newest version first, 12 places a version.
- Both cover the 50 newest reports, like the rest of the tab. Phones send these lines from v5.90 on; until then the boxes say so.

**PLAYBOOK (HQ) and LIBRARY (admin), #548**
- The library is the phone's NFLC block of v5.90, copied unchanged: 81 plays (was 68), with the card lines.
- New routes OPTION, SLUGGO, STUTTER-GO, OUT-AND-UP. Before this, a player's own play with one of them was left out of MY PLAYBOOK.
- A play keeps all the phone's fields (ds, scr, nai, sit, pa, run, qp), and SAVE AS GAME CODE writes them back byte for byte.
- A run by the QB (QB SNEAK, SINGLE WING) shows his arrow. MAX POST DIG was listed as a SCREEN; it is DEEP now.

**Guesses:** 40 frames a second as the SLOW line; 600 frames as the least worth judging.

**Checks (sandbox, made-up reports):** all 24 suites pass. New tests\hq-v045-speed-quiet.test.mjs. v026, v027 and v032 now read the play count and the version instead of fixed numbers, and v032 compares every drawn route with the phone's own code. shared.js --strict: SHARED OK. 0 occurrences of `"private_key"`.

**Not seen:** a real v5.90 report (v5.90 is not released).

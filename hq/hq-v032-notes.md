# HQ 0.32 / ADMIN 0.32 (Dec 10 2026): brought up to date with Build v3.33

- Checked, no change needed: lg-cloud.js, lg-engine.js, lg-std.js, lg-full.js and the league rules (rules.json) are byte-identical to the phone game's (HQ's embedded copies too).
- PLAYBOOK (HQ) and LIBRARY (admin): the standard library is now the phone's 68 plays (pd.js v3.33 NFLC, copied unchanged, new alignments and block routes included). RUN plays (DIVE, TOSS, DRAW, JET SWEEP) show the yellow carrier arrow (hole, then 4 yd upfield); PA POST and PA SEAMS are PLAY ACTION. New kind buttons RUN and PLAY ACTION; detail view has a note. A playbook read from the account keeps run and pa.
- LIBRARY editor: limit 80 -> 120 plays. SAVE AS GAME CODE writes the v3.20 layout (run:{k,c,h}, pa:1, carrier t:'run',d:0) and an unchanged export equals the phone's NFLC block byte for byte. Run carrier row and hole are locked (as in the phone: run plays cannot be edited yet); the other receivers can be edited.
- firestore.rules.pb120-candidate and firestore.rules.admin-reports-candidate copied from D:\Pigskin byte for byte (HQ did not write or edit them).
- Tests: new hq-v032-runplays (27); hq-v026-library (11 + 41), hq-v024-admin (63), hq-v031 keep tests (8 + 8) pass. Suites that need D:\PigskinLeague / D:\Pigskin were not run.

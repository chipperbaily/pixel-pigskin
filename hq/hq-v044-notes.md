# HQ / ADMIN 0.44 (Dec 26, 2026): HQ runs the same league files as the phones (board #309)

Committed to D:\PigskinHQ. **Not released.** Backups: `backups\*.pre_0.44`. Rules not touched. `pigskin-library.html` not touched.

**What changed**
- hq.html now holds lg-std 1.11, lg-full 1.8 and lg-cloud 1.7 (it had 1.8, 1.6, 1.6): playoffs by rank = the top N, gentler aging and AGING ON / OFF, regular-season overtime, and the account move.
- The LEAGUE page has two new lines: **Aging** (ON / OFF) and **Game engine** (PIXEL / STADIUM, from opts.eng, phone v5.80).
- **One home:** src\build.mjs and src\build-admin.mjs read every shared file from D:\PigskinLeague, lg-cloud.js from its cloud\ folder. Nothing reads src\lg-cloud.js any more. `PIGSKIN_LEAGUE` = another League folder.
- **hq.html is built from src again** (`node src\build.mjs`, then `node src\build-admin.mjs`). No more hand patches. The version comes from package.json.

**The trap that was in src**
- src held the "work5" layout trials (small page titles, one-line team header, color swatches, playoff games counted in W-L-T) that never went into hq.html. A plain rebuild would have shipped them.
- src now equals what was live in 0.43. Checked: src with the old league files builds the 0.43 page, apart from 9 lines of admin-only CSS it does not use.
- The trials are kept in hq-work.html and in backups\ (part-v02, part-ui, part-look, part-browse, style.css, each .pre_0.44).

**Checks (sandbox, fake SDK)**
- `shared.js --strict`: SHARED OK, all four files byte for byte.
- New tests\hq-v044-league.test.mjs 12/12: the files, both new lines, an older league, a finished by-rank league, a half-moved league, no writes.
- The other 22 suites: 19 pass. v026 (1 check), v027 (1) and v032 (3) fail the same way on 0.43: v027 pins an old footer; v026 and v032 compare HQ's 68 plays with the phone's library, which now has 81.
- 0 occurrences of `"private_key"`.

**Not done**
- HQ's PLAYBOOK is 13 plays behind the phone: posted on the board as its own row.
- 11 old firestore.rules.*-candidate files, the emulator and mutation scripts, and src\lg-cloud.js are still in the folder: the computer bridge can't move or delete files. The owner has a PowerShell block for it.

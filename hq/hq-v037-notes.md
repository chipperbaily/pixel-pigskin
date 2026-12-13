# HQ / admin v0.37 (Dec 13, 2026): DEFENSIVE STYLE on every league team page (board #62, Build v4.12)

The team OVERVIEW (and the MY TEAMS full page) now has a line right under PERSONALITY: "DEFENSIVE STYLE: RUN-STOPPER. They load the box to stop the run. (WORKED OUT FROM THE TEAM NAME, THE SAME AS ON THE PHONE)". Look only; nothing is stored or written.

- Rule (phone, v4.12): the team's saved `dsty` if it has one (none is saved today), else DS_KEYS[dsHash(team NAME) % 6] (not the id). Six styles: BLITZ-HAPPY, BEND-DON'T-BREAK, MAN PRESS, RUN-STOPPER, DISGUISE-HEAVY, BALANCED.
- The hash (32-bit FNV-1a over the name's characters), the key order and the six names and lines are copied from the phone's src\ds.js (read only, v4.12: dsHash, DS_KEYS, DS_STY). The v4.12 note gives the rule but not the hash itself, so I read ds.js and scout.js (D:\Pigskin\src, read only) to copy it exactly. If ds.js changes them, DSTY in hq.html and src\part-look.js must change too. A saved style shows "(SAVED WITH THE LEAGUE)".
- The league reader keeps `dsty` (a string, else null) and the raw team name `nmRaw` for the hash (src\part-v02.js, hq.html).
- Needs the phone game >= v4.12 to match what the phone shows (v4.12 and later are not released yet).
- Admin page rebuilt only for the version number (0.37); no other change.

Files: hq.html (title and HQ_VERSION 0.37), pigskin-admin.html, package.json (0.37.0, chain + hq-v037-dstyle), src\part-look.js, src\part-v02.js, tests\hq-v037-dstyle.test.mjs (9 checks), tests\ds-v412-ref.js (a copy of the phone's ds.js, the test's reference), footers in hq-v020/v024/v026 tests say v0.37. Backups: backups\*.pre_0.37.
Tests (sandbox): hq-v037-dstyle 9/9, hq-v036-health 19, hq-v035-autodata 37, hq-v033-recs 26, hq-v024-admin 63, hq-v026-library 11 + 41, keep tests 8 + 8, hq-v032-runplays 27. NOT run: hq-v020, hq-v021, hq-v025 (they need the League files in D:\PigskinLeague, which this session can't read), so the team page was tested by running the page's own league reader and team card on made-up league documents (16 teams), not through a full league. Main script of hq.html passes node --check; no private_key. Not released.

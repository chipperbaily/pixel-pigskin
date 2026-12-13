# HQ / admin v0.36 (Dec 12, 2026): HEALTH VIEW box (board #47)

A small box at the top of every admin tab (not LIBRARY), titled THE LAST 7 DAYS (a rolling 7 days). Read only; it uses only data the page already reads (the shared inbox adminReports, newest 50, and the play data list once the RECORDINGS tab has loaded it). No new query, no write.

- PLAYERS (PHONES OR ACCOUNTS): distinct senders in those reports (the `from` e-mail, lower-cased; a report with no e-mail counts by its phone id `by`) plus the senders of loaded play data.
- GAMES FINISHED (OF n STARTED): from the USAGE "GAMES mode s/f/q" lines of the reports in the week, all modes.
- ERRORS: the ERRORS SINCE THE LAST REPORT counts, plus the old-style ERRORS count for reports without sections; the top 3 lines by count (times, version, message).
- VERSIONS IN USE: each player counted once, on the latest version he sent (report `v`, play data `v`): "V4.07 x3, V4.02 x1".
- Honest limits, printed in the box: only signed-in phones with SHARE PLAY DATA on send anything, so the numbers are floors; if all 50 loaded reports are still inside the 7 days, a CUT OFF line says the week may be larger.
- No field is missing on the phone for this: nothing to ask Build for. (If you want the whole week beyond 50 reports, a date-range read could be added later.)
- If the reports can't be read: one line, no numbers. Not the admin account: no box, nothing read.
- The reports now load on any tab after sign-in (not only REPORTS), because the box needs them; REFRESH in the box reads them again.

Files: pigskin-admin.html, src/admin.js, src/style.css, hq.html (title and HQ_VERSION 0.36), package.json (0.36.0, test chain + hq-v036-health), tests/hq-v036-health.test.mjs (19 checks), footers in hq-v020/v024/v026 tests say v0.36. Backups: backups\*.pre_0.36.
Tests (sandbox, jsdom + fake SDK): hq-v036-health 19/19, hq-v035-autodata 37, hq-v033-recs 26, hq-v024-admin 63, hq-v026-library 11 + 41, keep tests 8 + 8, hq-v032-runplays 27; hq-v020 not run (needs D:\PigskinLeague). node --check passed; no private_key. Not released.

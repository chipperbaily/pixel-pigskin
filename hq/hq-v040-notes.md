# HQ / admin 0.40 (Dec 14, board #158 from Main, full check item 11) - not released

Words only, signed-out view of pigskin-admin.html (built from src/admin.js; hq.html gets the version only).
1. The header line and the sign-in card no longer say "look only ... never changes, deletes or sends anything" (untrue since 0.39's CLEAR DOWNLOADED). The card now says: "Reads reports and stats. Deletes only items you have downloaded, after you confirm."
2. The admin Google address is gone from the signed-out page. The card is titled SIGN IN WITH THE OWNER ACCOUNT.
3. Signed out, every tab except LIBRARY (which needs no sign-in) shows the card plus one line: "AFTER YOU SIGN IN, THIS TAB SHOWS ..." (a different line per tab).
Not changed: the "THIS IS NOT THE ADMIN ACCOUNT" notes (shown only after signing in with some other Google account) still name the admin address; the tab sub lines on BALANCE, LEAGUES AND LOGINS and HEALTH keep "Look only" because those tabs only read.
Tests: new tests/hq-v040-signin (12). Version strings 0.40 in v020, v024, v026. All admin suites pass in the sandbox (v039-clear 18, v039-reports-errors 25, v038 21, v037 9, v036 19, v035 37, v033 26, v024 63, v026 11+41, keep 8+8, runplays 27). hq-v019 and hq-v034 were already stale.
Backups: *.pre_0.40 in backups\. pigskin-library.html untouched.

# HQ / admin 0.39 (Dec 14, owner's message 12:04 PM) - not released

Owner's words: "admin: need to be able to clear out old balance downloads and old recordings. how do i get the reports. i can see that they are there on the admin page, but can't download them. 10294 ERRORS - it says this, but i don't know what they are, if they are current, or if it matters."

## What changed (pigskin-admin.html, built from src/admin.js; hq.html only gets the version)
1. REPORTS tab: DOWNLOAD on every row and on an opened report (saves the text exactly as the phone sent it: pigskin-report-YYYYMMDD-HHMM-v<ver>-<who>.txt). DOWNLOAD ALL NEW (n) saves all the new ones as ONE file, a header line before each report. A NEW tag; the saved ids are kept in this browser (localStorage pp-admin-repdl, cap 400), nothing in the cloud. OLD reports are included.
2. HEALTH box, ERRORS explained: a plain note (what errors are, the total, the biggest one, how many phones, how many come from the newest version), a card "ERRORS IN THE NEWEST VERSION", and a table of the top 5 with TIMES, PHONES, VERSION, NEWEST?/OLDER, LAST SENT, message. "4.07" and "4.07-beta" count as one version. The old card labels and ids (#hvErrs, #hvNoErr, #hvNote) are unchanged.
3. CLEAR DOWNLOADED (n) on REPORTS and RECORDINGS: deletes from the cloud only the items already SAVED on this computer, after a red two-step confirm (cannot be undone; the "saved" list lives in this browser; check the downloads folder). One cloudDelete() function holds the page's only deleteDoc call, limited to adminReports and gameRecs, one document at a time, stopping at the first refusal. OLD (users/{uid}/reports) reports are never deleted.
4. Texts: the sub lines and the footer ("Looks, downloads, and clears only what you confirm.") no longer say "look only".

## Needs Build (board #113)
Under the current rules only the sender can delete (`mySent()`), so CLEAR DOWNLOADED is refused until `adminReports/{id}` and `gameRecs/{id}` allow `delete: if reportsAdmin()`. A refusal deletes nothing and says so. Rules are published by the owner.

## Guesses (owner can correct)
- "old balance downloads" = the balance reports in adminReports that were already downloaded; "old" = already saved on this computer.
- Reports download as .txt, all-new as one combined file.

## Tests
New: hq-v039-reports-errors (25), hq-v039-clear (18). tests/admin-fake.mjs: doc() joins path segments; deleteDoc allowed for the admin on the two collections (w.deletes, w.badDeletes; w.adminDelete=false = rules refuse). The "no deleteDoc" assertions in v024, v026, v033, v035, v038 now allow only that one call (checked in v039-clear). Version strings 0.39 in v020, v024, v026. hq-v019 and hq-v034 were already stale before this version.
Backups: *.pre_0.39 in backups\. pigskin-library.html untouched.

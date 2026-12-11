# HQ 0.31 (Fri 2026-12-04): pigskin-admin.html reads the shared admin inbox
- REPORTS tab reads adminReports/{id} = {txt, t, v, by, from} (order by t desc, limit 50, one getDocs; REFRESH LIST as before). Shows FROM (sender e-mail) in every row and above the full text; the DIGEST has a new by-sender table.
- Also reads the OLD users/{uid}/reports once (second getDocs, read only); those rows show OLD in the FROM column. If the cloud refuses that read, they are just not shown.
- Not signed in as micah.bennett@gmail.com: one line ("THIS IS NOT THE ADMIN ACCOUNT ...") and nothing is read. Refused read keeps the note THE NEW RULES MAY NOT BE PUBLISHED YET (now names firestore.rules.admin-reports-candidate).
- HEALTH: new first probe THE ADMIN INBOX (ADMINREPORTS): expects ALLOWED for the admin account, REFUSED for any other (so a non-admin sees OK when the rules hold). Six probes now.
- Look only: no write, delete, mark or new button that changes anything. Sign-in text says to use the admin account.
- Tests: hq-v024-admin 63/63 (new: from shown, OLD rows, newest first across both inboxes, sender digest, wrong-account note with zero reads of the inbox, refused note, probe, zero writes); fake Firestore (tests/admin-fake.mjs) gets the adminReports rule. v020 26/26, v025 27/27, v026 11/11, v027 3/3.
- Version: source is 0.31 (admin and library pages say v0.31). hq.html itself was NOT rebuilt (still 0.30; hq-work.html is the labelled test copy).
- Owner steps: (1) publish D:\Pigskin\firestore.rules.admin-reports-candidate FIRST (Firebase console, Firestore, Rules, replace all, Publish), (2) then upload pigskin-admin.html (the library page pigskin-library.html is rebuilt too, same code, optional).

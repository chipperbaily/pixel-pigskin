# ADMIN 0.33 / HQ 0.33 (Dec 10 2026): RECORDINGS tab on the admin page

- New tab RECORDINGS (second, after REPORTS). It reads `gameRecs` (Build v3.36 layout: z, t, v, from, mode, snaps, flags, kb), orderBy t desc, 50 a page, MORE button. Read only: no write, no delete. Admin account only (the same check as REPORTS).
- Row: time (local), from, version, mode, snaps, flags, size, a NEW tag, OPEN and DOWNLOAD. NEW = the id is not yet in this computer's localStorage key `pp-admin-recdl` (a device preference, never the cloud).
- DOWNLOAD gunzips `z` with DecompressionStream and saves the exact JSON as pigskin-rec-YYYYMMDD-HHMM-v<version>-<tester>.json (tester = the e-mail before the @). DOWNLOAD ALL NEW does the same one file at a time.
- OPEN shows a summary read from the JSON: score at the last snap, live snaps, passes, runs, completions, sacks, interceptions, and the flagged plays (snap, down and distance, call, defense, reason, result).
- A refused read says THE NEW RULES MAY NOT BE PUBLISHED YET and names firestore.rules.recs-candidate. Empty state: the text from the prompt.
- Tests: hq-v033-recs (26): order, NEW tag, download equals the original JSON, file name, all-new, summary, flags, bad data, refused, empty, other account, paging, no writes. hq-v024 (63, now six tabs), hq-v026 (11 + 41), keep suites (8 + 8), hq-v032-runplays (27) pass.
- firestore.rules.recs-candidate copied from D:\Pigskin byte for byte (HQ did not write or edit it). Not tested on real data.

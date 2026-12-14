# HQ / admin v0.38 (Dec 13, 2026): ALSO SEND GAMES LEFT EARLY (board #87, Build v4.34)

Owner (Dec 13): "make it share even if it's not a completed game, if it's played at least a quarter. at least let me toggle on that mode". Build did the phone side as v4.34 (not released); this is the admin page's switch.

## AUTO DATA box (RECORDINGS tab)
- New checkbox next to the two numbers: ALSO SEND GAMES LEFT EARLY: ON / OFF. A help line under the box says what it does (at least one full quarter, sent when the player leaves, marked not finished, phones on v4.34 or later).
- SAVE writes config/recs = {on, every, rep} and, only when the checkbox is on, part: true. Turned off, the whole-document write simply leaves part out, so the field is gone (Build: missing = off). That also means the write is accepted by the old rules while the box is off, and by firestore.rules.part-candidate in both cases.
- The NOW line and the SAVED note add "GAMES LEFT AFTER THE FIRST QUARTER ARE SENT TOO" when part is on. A stored part that is not a bool counts as off. The checkbox shows what is stored even when the master switch is OFF.
- It is still the page's only write (one setDoc, on config/recs).
- Guess: the page writes part only when true instead of part:false, so nothing changes for the current rules and a missing field is the single "off" form.

## An opened recording
- Build's partial recordings carry done:false (and part = quarters played) inside z. The summary now shows, above the head line, "NOT A FINISHED GAME: 2 QUARTERS PLAYED, THEN THE PLAYER LEFT." (or "THE PLAYER LEFT BEFORE THE END." with no part). Finished (done true) and older recordings (no done field) show nothing extra. The list is unchanged (reading the flag needs the unpacked recording, so it is only on the opened one).

## Rules
- HQ's copy of D:\Pigskin\firestore.rules.part-candidate is re-copied byte for byte (65,842 bytes). The fake SDK's setDoc is a copy of its config/{id} block (keys on, every, rep, part; part a bool). Build's rules.part.test.mjs covers the rule; the real emulator was not run here. Nothing published by HQ.

## Tests
New hq-v038-part (21): the checkbox, save without and with part, turning it off, a fresh page, a stored non-bool, master OFF, a refused write, done / part / old / no-part recordings, one write call. hq-v035-autodata 37, hq-v037-dstyle 9, hq-v036-health 19, hq-v033-recs 26, hq-v024-admin 63 (its one-write check updated to the new setDoc form), hq-v026-library 5 + 41 (same as at 0.37), keep tests 8 + 8, hq-v032-runplays 27 pass. Not run: hq-v020 / v021 / v025 (need D:\PigskinLeague). hq-v020's footer check pointed at v0.35; now v0.38.
Backups: backups\*.pre_0.38. pigskin-library.html NOT touched (owner, Dec 10).

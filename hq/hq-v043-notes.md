# HQ / ADMIN 0.43 (Dec 18, 2026): the RECORDINGS tab reads replays (board #282)

Committed to D:\PigskinHQ. **Not released.** Backups: `*.pre_0.43` in `D:\PigskinHQ\backups\`. Rules not touched. `pigskin-library.html` not touched.

**What Build sent (v5.24, #257):** SEND THIS GAME (developer switch) writes a `gameRecs` doc with the same 8 keys. `z` is the gzipped REPLAY (`fmt:'pp-replay'`, from rpf.js) and `snaps` = number of plays. The old SEND PLAY DATA recording is the other kind of `z`.

**What the admin page does now (RECORDINGS tab, read only, no new cloud calls):**
- The list opens each recording quietly in the background and tags the replays **REPLAY** (next to the mode). A one-line note says what REPLAY means and that SNAPS = plays.
- **DOWNLOAD** saves a replay exactly as sent, named `pigskin-replay-YYYYMMDD-HHMM-v<version>-<sender>.json`. The old format keeps `pigskin-rec-...`. DOWNLOAD ALL NEW and CLEAR DOWNLOADED work the same for both.
- Opening a replay shows **SUMMARY: A REPLAY**: app, source, level, style, game id, a line saying to open the file in `D:\Pigskin\tools\replay.html` or run analyze.js; cards PLAYS / PASS PLAYS / RUN PLAYS / SCORE AT THE END / GAME OVER; and one row per play: down and distance (TRY for a try, OT marked), the call (a run snap shows RUN (CALLED <play>), a kneel shows KNEEL), defense, result with gain and reason, score, number of events and inputs.
- The old recording summary is unchanged.

**Guesses (one line each):**
- The page does not draw the replay. replay.html and analyze.js do that, so the admin only lists the plays.
- A try and a kneel are counted as neither a pass nor a run.
- Reading the file layout from rpf.js's header comment (D:\Pigskin\src\rpf.js), since the v5.24 note gives only the `fmt` check. I have not seen a real SEND THIS GAME document, so the first real one will confirm it.

**Checks (sandbox, fake SDK):** new `tests/hq-v043-replay.test.mjs` 20/20 (REPLAY tag, names, exact download, summary rows, run/try/kneel, empty and junk replays, old summary unchanged, no writes). Re-run and passing: v042-ranked 17, v040-signin 15, v039-clear 18, v039-reports-errors 25, v038-part 21, v037-dstyle 9, v036-health 19, v035-autodata 37, v033-recs 26, v031-keep 8, v031-hqkeep 8, v032-runplays 27, v024-admin 63, v026-library 11 + 41. 0 occurrences of `"private_key"`.

Admin v0.43, hq.html v0.43. HQ/admin 0.36 to 0.43 are only in D:\PigskinHQ; a "release" or "quick release" would ship them.

# Pixel Pigskin HQ 0.4 — milestone 2 notes (the week)

**File:** `D:\PigskinHQ\hq.html` — 214,268 bytes, md5 0945def92311c7785c7478e4e3a4ae69. The 0.3 file is kept as `backups\hq.pre_0.4.html` (184,988 bytes, md5 27e9dfd305f7ca00b78919296ed70601), with the other replaced files next to it (`part-cloud`, `part-ui`, `part-v02`, `style`, `hq-m1.test`, `package`, all named `.pre_0.4`). lg-std 1.2 and lg-engine 2.22 are embedded unchanged (same bytes and md5 as in the 0.3 notes). `index.html` (v0.2) is still untouched.

## What works in 0.4
New menu entries THE WEEK and AUDIT (they appear only when a linked league is open).

**THE WEEK** (the commissioner has buttons; a watcher sees the same screen read only)
- The 4 games of the week or playoff round, each with a status: ENGINE (no person), NOT PLAYED, PLAYED, PLAYED (CHOSEN), CONFLICT, SIM MARKED. A person is a team with a claimed slot. Human against AI and human against human both work.
- Submissions are shown per game (who, score home - away, time). If both people of a game sent different scores, both show, the earlier one is tagged EARLIER, and the commissioner must press USE THIS ONE on one of them. Advancing is blocked until then (a button is disabled and says why).
- VOID asks first (YES, VOID IT / KEEP), then deletes the sub document.
- MARK SIM / CLEAR SIM writes meta `ovr` ("season-week-gameIndex", at most 20). A player's result for a SIM-marked game is shown struck out and ignored; it stays in the cloud for audit.
- ADVANCE: first lists who has not played (`STD.pendingGames`). If any game with a person is neither played nor SIM-marked, only two buttons exist: ADVANCE AND SIM THE MISSING GAMES, or WAIT (meta `hold` true). If everything is played or marked, plain ADVANCE (hold false). CLEAR THE WAIT clears hold without advancing.
- A tied human playoff result is refused with a message naming both teams and the score.
- After an advance the screen shows the games with their source (players or engine), how many documents were read and written.

**AUDIT**: one panel per team with its `up` lines, the rating changes found against the baseline, and a verdict (NO CHANGES, ALL EXPLAINED, N TO CHECK, NO BASELINE).

## How ADVANCE is written (one transaction)
One Firestore transaction does: read meta and refuse if it is not the meta the screen showed (season, week, phase and updatedAt must match) → read all 8 team chunks and all 8 slots again → read the week document (it must not exist) → read the submissions → rebuild L → call `playWeekWith` or `playoffRoundWith` ONCE → write the week document and the new meta together.
- **get() count:** 1 meta + 8 chunks + 8 slots + 1 week + up to 8 subs = 26 reads (a first advance in a fresh page adds the past weeks it does not have yet: at most 16 more, then they are cached). **Writes:** 2. **Rule lookups at commit:** 2 (one `getAfter` of the meta per write; the limit is 20).
- **Race guard:** the transaction. Two tabs pressing ADVANCE together: one writes, the other sees the changed meta, refuses with "The league changed since this screen was loaded" and writes nothing. Tested. An old screen cannot SIM-mark either.
- **Failed commit:** nothing is half written (a transaction commits as one). Tested with a connection failure; pressing ADVANCE again works.
- Nothing is stored for XP. After a whole season the 8 chunks are byte-identical to the ones created. XP is worked out from the results.
- Week documents: regular weeks are `season-0`..`season-13`; playoffs are `season-100` (semifinals) and `season-101` (final). Sub documents use the same week number: `season-week-team`. A submission is found by its key (one read per team that plays), so the page never lists the whole `subs` collection.

## New in the cloud documents (read this before the game build)
- **Team chunk field `bl`** (baseline): `{ playerId: [rating values in rules.ratingKeys order] }`, written by the commissioner when the chunk is made (create now, offseason in 0.5). The candidate rules let a friend change only `ro`, `cr` and `up`, so `bl` is the reference the audit compares against. A league made by HQ 0.3 has no `bl`: its season 1 is checked against the league made again from `rs`; later seasons say NO BASELINE. A chunk with `bl` is about 3.1 KB (was 2.65); team 0 about 5.0 KB.
- **`up` line shape** (HQ's proposal, the game build must write exactly this): `{ s: season, w: week, id: player id, k: rating key, from: old value, to: new value }`. A rating change is EXPLAINED when the lines for that player and rating chain from the baseline to the current value. A line whose final `to` the roster does not show is listed as unmatched. Credits (`cr`) are not audited.
- Real sizes unchanged: meta 1,722 chars, week doc 225 chars, sub doc 83 chars, hist doc 352 chars (limit 1,048,576).

## Tests (all pass in the sandbox)
`npm test` runs four files: `hq-m1` (109), `hq-v02-regression` (32), `hq-m2-cloud` (58), `hq-m2-page` (28).
- `hq-m2-cloud`: a scripted season with 3 human slots (a conflict, a pick, WAIT, a void, SIM marks, an ignored result for a SIM-marked game, auto-sim of missing games, all playoffs): the cloud league is byte-identical to a local lg-std season after every step; 20 seeds × a full season with playoffs (1,280 games) byte-identical; the race test; a failed commit; a tied playoff result; XP not stored; the AUDIT cases; a non-commissioner and a watcher are refused.
- An `applyWeek` rebuild of a 14-week league equals the original: every step of those comparisons is exactly that (the cloud always rebuilds with `applyWeek`, never by simulating).
- `hq-m2-page`: the screens in jsdom against the fake: statuses, conflict block, USE THIS ONE, VOID confirm, WAIT, SIM mark, ADVANCE report with 2 writes, a second window with an old screen refused, AUDIT flagged and then explained, watcher read only.

## What only the real rules or the emulator can check
The fake copies the candidate rules in JavaScript; it is not the rules engine. Still open: the real `getAfter` in a two-write commit, the limits in a real transaction, real sub-document rules (`ownsSlot` on a sub), `list` on `slots` for the week screen, a real second tab's transaction retry, and Google sign-in in Chrome. The emulator test file comes with the last milestone and has not been run.

## Where the next chat picks up
Milestone 3 (HQ 0.5): OFFSEASON (`STD.offseason(L, STD.newCtx())`, 8 chunks including a fresh `bl` and without `up` + meta + hist doc in one batch of 10 writes, 9 rule lookups), REASSIGN slot / rename / joining, CHAMPIONS and HISTORY from hist docs, the ABOUT THIS LEAGUE text, offseason tests (20 seeds × 3 seasons), then `tests\hq-emulator.test.mjs`, the REQUEST list for the rules, and the owner's steps. In the code: add the offseason beside `advanceWeek` in `src\part-cloud.js` and a button on THE WEEK when `nextGames(L).kind === 'done'` (the screen already shows "The season is over").

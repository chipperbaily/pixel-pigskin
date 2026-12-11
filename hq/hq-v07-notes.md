# HQ 0.7 - notes (Nov 24)

Started from hq.html 0.6 (235,204 bytes). Delivered hq.html 0.7 (272,310 bytes). **I could NOT run the real emulator** (the sandbox cannot download it). The new rules are checked only against my own JavaScript copy of them; the real check is yours (steps below).

## What changed
1. **src\lg-cloud.js (49,213 bytes) is now the ONE cloud layer.** Plain script, no page code, version string at the top (`lg-cloud 1.0`). It takes the adapter `ad` as before. hq.html embeds it byte for byte at build time (checked: once, identical). `src\part-cloud.js` is gone (old copy in backups\).
2. **New cloud league layout ("layout 2"), every NEW league, any size (8, NFL 32, COLLEGE 60, custom 4-64):**
   - `lgs/{lg}` = the LEAGUE DOCUMENT: meta + ALL computer-run teams (`ts`), `n`, `lay:2`, `rtd`, and the shape. Written only by the commissioner.
   - `lgs/{lg}/teams/{idx}` exists only for a team a PERSON owns, written only by its owner (as today). A team is human when its slot exists.
   - A friend takes a computer team: ONE transaction on his phone writes his slot and his team document (copied from the league document's `ts`, plus the baseline `bl`). The commissioner's next ADVANCE drops that team from `ts`. If he leaves, his document stays until the next advance/offseason/FREE, which moves the team back into `ts` and deletes the document.
   - Create = 2 documents (league + code). ADVANCE = 2 writes (week + league document). OFFSEASON = league document + each human team document + history.
   - Old 8-team leagues (one document per team) keep working; both layouts are read; nothing is converted (a league cannot change `lay` or `n`).
3. **Create screen** has a size box (8 / NFL 32 / COLLEGE 60). CODE AND SLOTS, audit, champions and the advance/offseason texts follow the league's own team count.
4. **firestore.rules.hq07-candidate** (new; D:\Pigskin\firestore.rules untouched). Against the published 0.6 rules: league document update keeps `commish`, `lay`, `n`; league create allows the new fields (v 2, lay 2, n 4..64, ts, rtd, shape); slot index bound = the league's own `n` (`int(i) < n`, one `getAfter` of the league document); team create: layout 1 commissioner only, layout 2 owner (in the same commit as his slot) or commissioner, id = idx, idx < n; team update unchanged (commissioner, or owner of ro/cr/up); team delete: commissioner, layout 2 only; weeks/subs accept up to n teams; the 0.6 "list your own leagues" and closed-joining rules are kept. Loosened slightly: the history document's team-id bound is a fixed 64 in both layouts (fewer lookups; commissioner-only data).

## Findings
- League document size: 8 teams about 25 KB, NFL 32 about 95 KB, COLLEGE 60 about 177 KB as JSON (limit 1,048,576). Every shape up to 64 teams fits. Full leagues are the game's business, not HQ's (HQ handles Standard).
- A season through the cloud equals the same season played locally by lg-std (results and champion) for 8, 32, 60 and a custom 12; the offseason rosters equal too.
- **Limit found by the stand-in probe: ONE offseason batch with 20 human teams in a 32-team league was refused ("more than 20 document access calls").** Each human team costs one lookup. Up to about 19 human teams per league should work. The real emulator run prints this probe (area bigprobe, a NOTE, not a failure). If real Firestore refuses too, a later chat must split the offseason into two batches.
- Unverified in real rules until your run: `int()` on the slot id string, and whether repeated `getAfter` of the same document counts once. If the run shows permission errors in big32/big60, those are the first suspects.
- If a friend takes a team and leaves BEFORE the commissioner advances once, his document stays (harmless; the next taker inherits it).

## Not done (next HQ chat)
HQ's own standings and playoff screens (`buildStd`, `poState` in part-v02.js) are still 8-team style: a 32/60-team league opens, advances and plays correctly but those two screens do not show the real conferences/brackets yet.

## Sandbox tests (all pass)
hq-m1 110, v02-regression 32, m2-cloud 58, m2-page 28, m3-cloud 29, m3-page 23, m4-cloud 37, m4-page 33, new hq-v07-cloud 105 (8/32/60/custom 12: create, take, own-team-only, league document refused, slot n refused, season, offseason, FREE, LEAVE, old layout). Emulator test against my stand-in: 119/119 steps. Mutations a-g on the stand-in: all caught. Old suites test the old layout (planCreate gets layout 1 in lib.mjs / the emulator test).

## YOUR STEPS (plain)
1. Double-click `D:\PigskinHQ\tests\run-emulator.cmd` (about 3 minutes). Tell me "emulator run finished". Or by hand (redirect OUTSIDE the quotes):
   `cd D:\PigskinHQ`
   `$env:HQ_REPORT="D:\PigskinHQ\tests\emu-report.txt"; $env:RULES_FILE="D:\PigskinHQ\firestore.rules.hq07-candidate"`
   `& "D:\Pigskin\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test tests\hq-emulator.test.mjs" *> tests\emu-out.txt`
2. When it passes, double-click `tests\run-mutation.cmd` (about 10 minutes; breaks 7 rules one at a time, every one must say CAUGHT). Tell me "mutation run finished".
3. Then I copy the candidate over `D:\Pigskin\firestore.rules` (when the game chat is not mid-build) and you publish.

## What the game build chat must do to embed lg-cloud.js
- Embed `D:\PigskinHQ\src\lg-cloud.js` byte for byte (the block between `HQ CLOUD LAYER BEGIN` and `END` markers); delete the game's own copy of the cloud code in lk.js.
- Provide the globals it needs before it: `LGE`, `LGSTD` (lg-std 1.3), `STD = LGSTD.make(LGE)`, `STD_RULES`.
- Give it the game's own adapter: `ad = makeSdkAdapter(X, db)` (X = the Firestore functions, db = the game's Firestore).
- Use: `planCreate` + `createLeague` (new leagues are layout 2), `readParts` + `buildLeague` (both layouts), `takeSlot` (layout 2: slot + team document), `teamCount(meta)`, `isClosed`, `myCloudLeagues`. Read `n`, `ts`, `shape` from the league document. The friend's own writes (ro, up, cr) go to `teams/{idx}` as before.
- lg-full.js: nothing to copy for HQ (HQ embeds lg-std only).

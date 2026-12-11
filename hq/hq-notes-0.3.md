# Pixel Pigskin HQ 0.3 — milestone 1 notes

**File:** `D:\PigskinHQ\hq.html` — 184988 bytes, md5 27e9dfd305f7ca00b78919296ed70601. v0.2 stays untouched as `index.html` (99,408 bytes).
Embedded byte for byte: lg-engine.js v2.22 (9,339 bytes, md5 8f0b6e9cde4d86c0888705ab8b910551) and lg-std.js "lg-std 1.2 (round 5)" (32,648 bytes, md5 69b9847a6fc891f1cc87aab92917af82). The footer shows STD.version. STD_RULES is rules.json without the `full` section (same text as the game's v2.31).

## What works in 0.3
- Read-only viewer exactly as in v0.2 (backup code, league file, all-leagues backup). The regression test compares every screen with v0.2 on the same inputs.
- Opening the page makes NO network request. Panel C offers SIGN IN WITH GOOGLE and WATCH A LEAGUE (anonymous sign-in, named app only). The Firebase SDK (10.14.1, from gstatic.com) loads only when one of those buttons is pressed.
- Firebase app is the NAMED app `hq` (initializeApp(config,'hq'), getAuth(appHq), getFirestore(appHq)). The default app is never used.
- CREATE A LEAGUE: name, random rs from crypto, STD.makeLeague, then ONE atomic batch: meta + 8 team chunks + leagueCodes/{code} = {lg, commish} (10 writes, 8 rule lookups, limit 20). A code that is already taken is re-drawn. RESUME and START OVER exist for a failed or interrupted create (works after a reload).
- CODE AND SLOTS screen: the code in big letters, the 8 team names, OPEN/CLAIMED per slot (nm, g, since), a live listener on meta (stopped on sign-out and on leaving the screen), the v0.2 league screens on the rebuilt league.
- MY LEAGUES (local list) and OPEN BY CODE.
- Sign out clears the list. The only thing in localStorage is key `pphq.leagues.v1`: id, name, code, role, last opened; written after sign-in.

## Decisions
- **My leagues uses the local list.** The candidate rules allow no list/query on `lgs` or `leagueCodes`, so no query of own leagues is possible (see REQUEST 1 in the final report).
- Code alphabet: ACDEFGHJKMNPQRTUVWXY23456789 (28 characters, no look-alikes; fits the rules' pattern).
- A cloud rebuild applies stored week docs with applyWeek and never re-simulates.
- Firestore cannot hold a list inside a list, so: the schedule is regenerated from rs; player `cr` is stored flat [season,games,...]; retired list `rtd` is stored as "season:id" strings on the team chunks; rules are stored as a JSON string in meta.rules; hist `st` is a list of maps. Team chunk `id` is a STRING (the rules require it). Chunk `rc` is always the season-start zeros.
- Playoff week docs use keys `season-100` and `season-101`.

## Real sizes (measured on a made league)
meta doc 1,722 chars (rules string about 1.3 KB). Team chunk about 2,650 chars; team 0 can reach about 5,000 once it also holds the burn-in retired list. Week doc (4 games) 225. Sub doc 83. Hist doc (8 teams) 352. The Firestore limit is 1,048,576 per document.
Cost of showing a league: 12 reads (1 meta snapshot + 8 chunks + 1 week + 2 slots), then one read per change.

## Tests (sandbox, node + jsdom)
- `tests/hq-m1.test.mjs`: 109 checks. File integrity (md5 and sizes printed), 20-seed create then rebuild byte-identical (also with shuffled keys), create writes, code collision retry, resume from partial states, no network before the button, named app only, sign-out clears the list.
- `tests/hq-v02-regression.test.mjs`: 32 checks, v0.2 against 0.3 on the built-in sample, both league files, real game backup codes (made by the game's own bkPack in jsdom), an all-leagues backup, bad inputs.
- Run: `cd D:\PigskinHQ` then `npm install` then `npm test`. Rebuild: `node src\build.mjs`.

## What only the real rules or the emulator can check
The fake store holds a JS copy of the candidate rules; it is not the real rules engine. Only the emulator or the live project confirms: the exact rule evaluation (getAfter / existsAfter), the 20-access limit in a real batch, Google sign-in popup behavior in Chrome (popup timing after the async SDK import is untested), and anonymous sign-in. The emulator test file arrives with the final milestone and has not been run by me.

## Where the next chat picks up
Milestone 2 (HQ 0.4): submissions panel, SIM marks, void, hold and ADVANCE in one batch with a race guard, AUDIT. The pure functions `advance` and `offseason` go into the cloud layer between the CLOUD LAYER BEGIN and END markers in `src/part-cloud.js`.

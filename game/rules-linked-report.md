# Pixel Pigskin: linked-leagues Firestore rules, report (Nov 23, 2026, RULES chat)

NOTHING is published. `firebase deploy` was never run. No service-account key was asked for or used.

## 1. READ THIS FIRST: the new rules have NOT been run in the emulator yet

The workspace this chat ran in cannot download the Firestore emulator (its network blocks the host the Firebase CLI downloads the jar from), and my request to read the jar already cached on this PC was declined. So:

- The candidate rules and the tests are written and syntax-checked as JavaScript only. **No test, old or new, has been run by me.** Do not publish anything until `npm run test:linked` passes on this PC.
- To run them: open a terminal in D:\Pigskin and run `npm test` (old suite against the published text) and then `npm run test:linked` (old suite + new tests against the candidate). Paste the result (or just the failing lines) into the chat and I will fix rules or tests.
- Or copy the emulator jar (usually C:\Users\<you>\.cache\firebase\emulators\cloud-firestore-emulator-v1.xx.jar) into D:\Pigskin\tools\ and tell me; I can then run everything here.

## 2. Files

| File | State |
|---|---|
| D:\Pigskin\firestore.rules | the PUBLISHED text, 18,067 bytes, md5 5e26a9e38cbc1d4cd6d007a922e5d861 (checked) |
| D:\Pigskin\backups\firestore.rules.pre_linked | the old stale local file, 5,822 bytes, md5 c70e0f8449e10656d473de440a738c77 |
| D:\Pigskin\firestore.rules.linked-candidate | published text + new blocks, first line `// NOT PUBLISHED ...`, 32,133 bytes, md5 ab71ce293878a847c703b6150d8fd81d |
| D:\Pigskin\rules.test.mjs | the old tests, unchanged, plus new tests (see 4); the only edit to old lines is that the rules file name is now read from `RULES_FILE` (default `firestore.rules`) |
| D:\Pigskin\rules.linked.test.mjs | 4-line wrapper that points the same file at the candidate |
| D:\Pigskin\package.json | one script added: `test:linked` (nothing else changed) |

Diff of candidate against published: ADDITIONS ONLY (0 lines removed, 246 lines added): one comment line at the top, and one block of helper functions and `match` blocks inserted just before the final deny-all `match /{document=**}`, which stays last. The first 281 lines of the published text, every existing block and the fallback are untouched.

## 3. Step 0: the stale local file

The old local firestore.rules (5,822 bytes) is the first 71 lines of the published text: the published text only ADDS the rooms and rtclink blocks. So the old tests (which only touch leagues, userLinks, gameStats and unknown paths) should give the same result on both texts; no old test depends on the missing blocks. **This is from reading the diff, not from a run.** Please run `npm test` and tell me which, if any, old tests fail; I would fix only the tests, never the published behavior.

## 4. Tests

| | count |
|---|---|
| old tests (unchanged) | 18 |
| new regression tests for rooms and rtclink (they had none) | 2 |
| new linked-league tests | 30 |
| `npm test` (published text) runs | 20 (the 30 linked tests are skipped) |
| `npm run test:linked` (candidate) runs | 50 |

Emulator version: not known (not run). The package.json asks for firebase-tools ^15.37.0, which downloads cloud-firestore-emulator v1.22.0.

The 30 new tests cover: not-signed-in refused on every path (read, list, write, delete); anonymous users cannot create leagueCodes, lgs, weeks, hist; a non-commissioner Google user cannot write meta or weeks; commish cannot change; two users claiming one slot (second fails); owner may change only ro/cr/up and never id, nm, ed, rc; a result for a game neither of his teams is in is refused; scores 57, negative and fractional refused (subs 0..56, weeks 0..80); oversized docs refused (players 61, up 201, ovr 21, strings); takeover by matching verified email works and non-matching, unverified or sloppy takeovers fail; commissioner batches (creation, advance, offseason, offseason plus a week) pass and a non-commissioner's identical batches fail; SIM override (the commissioner sets meta.ovr, no player can); list of lgs and leagueCodes refused; everything else under lgs / leagueCodes denied.

## 5. What the rules do (decisions made)

- **Google check:** `request.auth.token.firebase.sign_in_provider == 'google.com'`. Players stay anonymous (or linked).
- **Commissioner check for every child document (slots, teams, weeks, subs, hist) is ONE `getAfter()` of `lgs/{lg}`** (`meta.commish == request.auth.uid`). I used `getAfter` and not `get` so the commissioner can create the league in ONE batch (meta + 8 teams + code + own slot): a plain `get` would still see "no meta yet" and refuse the teams.
- **meta (`lgs/{lg}`) is `get` only, no list.** The design said "read by any signed-in user"; a list on `lgs` would let anyone enumerate every league id and defeat the unguessable id. Children (slots, teams, weeks, subs, hist) allow get and list for signed-in users.
- **leagueCodes/{code}:** document is exactly `{lg, commish}` (commish is needed so the delete rule can say "that commissioner" without another read). Code: 6 characters from the same alphabet as recovery codes (A-Z without I, L, O; 2-9). League id `lg`: exactly 20 letters or digits.
- **slots:** `{uid, g, nm, since}`; idx `0..7`. Create: `uid == auth.uid`, the league meta must exist (or be created in the same commit). A second claim is an update, which only (a) the owner, (b) the commissioner or (c) a matching verified email can do. **`g` may only hold the writer's own verified Google email (or null)**, so nobody can plant someone else's email; the commissioner is exempt when reassigning. Takeover changes only `uid`, to the caller.
- **teams:** the commissioner writes (chunk must have id, nm, ro; at most 16 keys; nm 1..40; ro at most 60 players; up at most 200; cr a number). The slot owner may change only `ro`, `cr`, `up`, and `ro` must keep the same number of players. No delete.
- **weeks:** key `season-week` (`^[0-9]{1,4}-[0-9]{1,3}$`, playoff rounds fit, e.g. `3-100`). Doc `{games, by, t}`, 1 to 4 rows, each row `{a, b, pa, pb, src}` with a/b team indexes 0..7 (a = home, a != b), scores whole numbers 0..80, src one of sim, hand, pc, sub. Commissioner create/update only; no delete.
- **subs:** key `season-week-team` (team 0..7). Doc exactly `{a, b, pa, pb, uid, t, gi}`; whole scores 0..56; `uid == auth.uid`; gi 0..3; the caller must own slot a or slot b. An opponent with no slot (an AI team) is fine. Commissioner deletes (void).
- **hist:** key `season`. Doc `{ch, ru, st, t?}`; ch/ru a team index 0..7 or a short string (team id); st a list of at most 8. Commissioner only; no delete.
- **meta:** exactly `{v, nm, rs, season, wk, ph, rules, commish, opts, hold, ovr, updatedAt}`; limits: v 1..99, nm 1..40, rs a number, season 1..9999, wk 0..99, ph 1..12 characters, rules a string up to 8,000 characters or a map up to 60 keys, opts a map up to 20 keys, hold a bool, ovr at most 20 strings of the form `season-week-game` (digits, up to 16 characters), updatedAt at most 5 minutes in the future. commish cannot change. No delete.

### Two things the HQ and game chats MUST know

1. **Firestore does not allow a list directly inside a list.** The design's `games:[[a,b,pa,pb,src],...]` cannot be stored. Rows are MAPS: `games: [{a,b,pa,pb,src}, ...]`. The same applies to anything in `hist.st` (use maps) and to a team's `rc` ([w,l,t,pf,pa] is a flat list, fine).
2. Field contracts above (key formats, `{lg, commish}` code doc, the `g` rule, slots created after the meta exists, `ovr` string format) are what the rules enforce; the HQ chat should build to them or the rules must be changed first.

### Limits of these rules (said plainly)

- Rules cannot loop, so inside `ro` they cannot check individual ratings: a slot owner can in principle edit any field of his own players (not add or remove players). The `up` list and the commissioner page are the audit, as in the design.
- Rules cannot measure bytes. The "about 40 KB" team limit is enforced as list-length caps (60 players, 200 up entries, 16 keys); Firestore's own 1 MiB per document is the hard backstop.
- A player can still submit a false score; the commissioner can void it.
- One person claiming two slots in a league is not enforceable by rules (no list of children); the game must check.

## 6. get() / document-access count of the heaviest write

Heaviest write: the commissioner's OFFSEASON batch: 8 team chunks + meta + hist = 10 operations. Each team write and the hist write costs one `getAfter(lgs/{lg})`; the meta write costs none (it checks its own existing doc). **Total 9 document-access calls; limits are 20 per batch and 10 per single operation.** Even if Firestore does not de-duplicate repeated reads of the same document (it may), 9 fits. Adding the last week doc to the same commit (12 writes) is 10, still fine. The ADVANCE batch (week + meta) is 1. A player's submission costs at most 4 (exists + get on each of two slots, short-circuiting after the first match). Because the commissioner path is checked before the owner path, a commissioner never pays for slot reads.

## 7. What the owner switches on in the Firebase console (project pixel-pigskin)

1. Build > Authentication > Sign-in method > **Google** > Enable (choose a support email) > Save. Keep **Anonymous** on (the game uses it).
2. Authentication > Settings > **Authorized domains**: add the HQ page's host name once it exists (the domain only, for example `something.github.io`, no path). `localhost` is already there.
3. Nothing else: no indexes are needed, and no billing change (no server code).

## 8. Plain steps to publish the candidate AFTER the HQ page exists and `npm run test:linked` has passed

1. Open D:\Pigskin\firestore.rules.linked-candidate in Notepad. Delete the first line (the `// NOT PUBLISHED` comment) so the published text does not say it is unpublished. The remaining text is 32,009 bytes, md5 11f01e58fd53599337ce023ee07f10b3.
2. Select all and copy.
3. Firebase console > Firestore Database > **Rules** tab > select all in the editor > paste (replace everything) > **Publish**.
4. Test the game's online play (play a friend, cloud save) once.

**WARNING:** publishing a rules text built from the OLD local firestore.rules (the 5,822-byte file, now saved as backups\firestore.rules.pre_linked) would delete the rooms and rtclink blocks and BREAK online play. D:\Pigskin\firestore.rules now holds the published text; never run `firebase deploy` from this folder. Publishing the candidate before the HQ page exists is harmless (nothing uses the new blocks).

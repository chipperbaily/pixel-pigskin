# Pixel Pigskin HQ 0.5 — milestone 3 notes (offseason, slots, history) and final hand-over

**File:** `D:\PigskinHQ\hq.html` — **229,703 bytes**, md5 6c22b9d15642d3d304e436e0a4519f99. HQ_VERSION is 0.5. The 0.4 file is kept as `backups\hq.pre_0.5.html` (214,268 bytes, md5 0945def92311c7785c7478e4e3a4ae69), with the other replaced files next to it (`part-cloud`, `part-ui`, `part-v02`, `style`, `package`, all named `.pre_0.5`). lg-std 1.2 (32,648 bytes, md5 69b9847a6fc891f1cc87aab92917af82) and lg-engine 2.22 (9,339 bytes, md5 8f0b6e9cde4d86c0888705ab8b910551) are embedded byte for byte; the footer shows STD.version. `index.html` (v0.2, 99,408 bytes) is untouched. The page uses only relative paths, no service worker, and makes no network connection until a sign-in button is pressed. Firebase SDK pinned at 10.14.1, app name `hq`.

**How big the page is:** 229,703 bytes (about 224 KB): v0.2 viewer, lg-std, lg-engine, the cloud layer, the screens and the style, in one file. Milestones: 0.3 = 184,988; 0.4 = 214,268; 0.5 = 229,703.

## What is new in 0.5
**OFFSEASON** (commissioner only; button on THE WEEK once the final is played, `nextGames(L).kind === 'done'`)
- One Firestore transaction: read meta (refused if it is not the meta the screen showed: season, week, phase and updatedAt must match), read the 8 chunks, the 8 slots and the week documents, run `STD.offseason(L, STD.newCtx())` once, then write ONE batch of **10 documents**: 8 new team chunks (each with a fresh baseline `bl` and no `up` lines), the new meta (season + 1, week 0, phase `reg`, hold false, `ovr` cleared) and one hist document. Rule lookups at commit: 9 (limit 20).
- Reads: 11 documents in the tested case (the page may read the 14 regular weeks it does not have yet; they are cached afterwards). Writes: 10.
- Before the playoffs are over the offseason is refused with a plain message. Two tabs pressing it together: one runs it, the other is refused as stale. A failed commit leaves nothing half written (all 10 or none).
- The screen shows the report: who retired and was replaced (22 players in the tested league), plus the champion.
- Hist document: season, champion, runner-up, the 8 final records `{w,l,t,pf,pa}`, `t`. Real size: **345 characters** (352 in a league with longer team names).

**SLOTS**: REASSIGN SLOT (the commissioner frees a slot so the team is OPEN again; a friend can then claim it), TAKE AN OPEN TEAM (the commissioner plays it himself), RENAME (a slot's display name). Under the candidate rules a slot can be created only by its own uid, so the commissioner cannot create a slot for a friend: tested. See REQUEST 3.

**RENAME LEAGUE** writes `meta.nm` only (spaces tidied); nothing else changes. Another Google user is refused.

**JOINING**: HQ shows the code and the open teams. It cannot close joining: the candidate rules have no switch, so anybody with the code can still claim an OPEN team. HQ says so on the screen (REQUEST 2).

**CHAMPIONS / HISTORY**: titles, finals and every season's records from the hist documents (a watcher sees them too).

**ABOUT THIS LEAGUE**: a text to send to friends (code, how to join, how it works, the honor system) with a COPY button.

**MY LEAGUES**: the short list lives in this browser's localStorage only (league code and name, nothing else). The rules give no list or query on `lgs` or `leagueCodes`. SIGN OUT clears it. No service-account key is asked for or stored anywhere.

## Real sizes
Meta 1,722 characters. Team chunk about 3,064 with `bl` (3,136 after an offseason with a new class); team 0 about 5,032. Week document 225. Sub document 83. Hist document 345 to 352. (Firestore limit per document: 1,048,576 bytes.)

## Tests (all pass in the sandbox: 279 checks)
`npm test` runs six files: `hq-m1` 109, `hq-v02-regression` 32, `hq-m2-cloud` 58, `hq-m2-page` 28, `hq-m3-cloud` 29, `hq-m3-page` 23.
- `hq-m3-cloud`: 20 seeds × 3 seasons (play, offseason, rebuild): the cloud league equals the local lg-std league byte for byte; 60 offseasons each wrote exactly 10 documents; a fresh baseline and no `up` lines after each; refusals (too early, stale, other user); failed commit; the hist document; slot and rename rules.
- `hq-m3-page`: the screens in jsdom against the fake: offseason button and report, slot buttons, rename, about text, champions; a watcher sees none of the commissioner tools.
- `tests\hq-emulator.test.mjs` is the emulator test. **IT WAS NOT RUN** — the sandbox cannot download the Firebase emulator. It was only syntax-checked and its logic checked against a shim over the fake store. Treat it as untested until you run it.

**To run it (Windows):**
```
copy D:\PigskinHQ\tests\hq-emulator.test.mjs D:\Pigskin\hq-emulator.test.mjs
cd D:\Pigskin
npx firebase emulators:exec --only firestore --project demo-pixel-pigskin "node --test hq-emulator.test.mjs"
```
It reads `D:\PigskinHQ\hq.html` (override with HQ_HTML) and `firestore.rules.linked-candidate` from the same folder as the test (that is where it lives in `D:\Pigskin`). Nothing else in `D:\Pigskin` changes.

## What only the real rules or the emulator can check
The fake copies the candidate rules in JavaScript; it is not the rules engine. Still open:
1. the real `getAfter` in a two-write commit and in the 10-write offseason batch (9 lookups; limit 20);
2. the 10-operation and 20-lookup limits in a real batch and a real transaction;
3. real sub-document rules (`ownsSlot` on a sub) and the commissioner's sub delete;
4. `list` on `slots` for THE WEEK and for the slot buttons;
5. a real second tab's transaction retry;
6. a friend unable to change `bl` (only `ro`, `cr`, `up`, same `ro` size);
7. Google sign-in in Chrome (popup timing, popup blockers), and the authorized domains;
8. leagueCodes `get` only (no list) as the page uses it.
Also untested: the page on a phone, and a league larger or older than the ones the tests make.

## Known limits (said plainly)
- A league made by HQ 0.3 has no `bl`. Its season 1 is audited against the league made again from `rs`; later seasons say NO BASELINE until the first offseason made by 0.4 or later.
- The audit can only compare rating changes to `up` lines. The game build must write `up` exactly as `{ s, w, id, k, from, to }` (see the 0.4 notes). Credits (`cr`) are not audited.
- The commissioner cannot make a slot for a friend; joining cannot be closed; "My leagues" is a local list.

## REQUESTS for the rules (`firestore.rules.linked-candidate`; HQ did NOT edit it; HQ works without any of these)
1. **My leagues as a real list (optional).** Add, inside `match /leagueCodes/{code}`:
   `allow list: if google() && resource.data.commish == request.auth.uid;`
   (the `leagueCodes` doc already holds `commish`, written by HQ on create). Then HQ can offer MY LEAGUES from the cloud on a new device instead of the local list.
2. **Closing joining.** In the slot `create` rule add: `&& !(get(/databases/$(database)/documents/lgs/$(lg)).data.opts.get('closed', false))`. HQ 0.6 would then write `opts.closed` from a CLOSE JOINING button (and show OPEN JOINING to undo it). This adds one rule lookup to a slot create only.
3. **Commissioner creates a slot for a friend (optional).** The slot `create` rule requires the new slot's uid to equal the writer. Allowing `getAfter(meta).data.commish == request.auth.uid` as a second way to create would let the commissioner assign a friend by uid. Not needed if friends always claim their own team.
4. **No change needed** for `bl` (commissioner writes it with the chunk) or for `up` (friends may write `up` of their own chunk already). The only requirement is on the game build: write each `up` line as `{ s, w, id, k, from, to }`.

## The owner's steps, in plain words
1. In the Firebase console (project pixel-pigskin) open Authentication → Sign-in method and turn on **Google**.
2. In Authentication → Settings → Authorized domains, check that **chipperbaily.github.io** and **localhost** are in the list.
3. Publish the candidate rules: copy `firestore.rules.linked-candidate` over `firestore.rules` in `D:\Pigskin` and deploy (`npx firebase deploy --only firestore:rules`), after you have run the rules tests (`rules-linked-report.md`). Do this before using the linked tools; the rules are not changed by HQ.
4. Run the emulator test (the three commands above) and tell the next chat the result. It has never run.
5. Upload `hq.html` together with the new `sw.js` (`claude/pixel-pigskin-sw-hq-ready.js` in the project, which leaves hq.html alone) to the GitHub Pages repo, next to `index.html`. The page will be at chipperbaily.github.io/pixel-pigskin/hq.html. Bump nothing else; `index.html` is unchanged.
6. Open the page, press the sign-in button, make a test league, and try THE WEEK with a second Google account (a friend or a second browser) before inviting players.

## Where the next chat picks up
HQ is complete as briefed (0.3, 0.4, 0.5). Next: the emulator result; any fixes it finds; HQ 0.6 for REQUEST 1 and 2 if the owner adopts them; and the game build's JOIN LEAGUE button and `up` lines.

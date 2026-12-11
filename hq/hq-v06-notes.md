# Pixel Pigskin HQ 0.6 - notes (Nov 23, 2026)

Starting point checked: `D:\Pigskin\firestore.rules` = 32,006 bytes, md5 235756043a3797039f8fa445fea43858 (matches). Live HQ 0.5 = 229,703 bytes, md5 6c22b9d15642d3d304e436e0a4519f99 (matches). Nothing was written into `D:\Pigskin`.

## Files (all in D:\PigskinHQ)
| file | size | md5 |
|---|---|---|
| `hq.html` (0.6, built from `src\`) | 235,204 | 734eb3ceda50ffc98a16fcb7998c6f10 |
| `firestore.rules.hq06-candidate` | 32,457 | a59de6a4b2fb43f955c90b94c1acd90a |

Also new or changed: `src\part-cloud.js`, `src\part-ui.js`, `src\part-v02.js` (version 0.6), `firebase.json` (a small emulator config for the test, port 8086), `package.json`, and in `tests\`: `hq-emulator.test.mjs` (v3, new area "joining"), `hq-m4-cloud.test.mjs`, `hq-m4-page.test.mjs`, `fake-firestore.mjs`, `emu-shim.mjs`, `hq-m3-page.test.mjs`, `hq-m3-cloud.test.mjs`, `run-emulator.cmd` (rewritten), `run-mutation.cmd`, `mutate-rules.mjs`. The 0.5 versions of everything that changed are in `backups\` with `pre_0.6` in the name.

## 1. The rules change (diff against the published file; only these changes)
```
@@ match /leagueCodes/{code} {
-      // get by exact code only; no list, so codes can never be enumerated
+      // get by exact code only. List: only a Google-signed-in commissioner and only his own codes. The query MUST carry
+      // where('commish', '==', uid) (Firestore checks the rule against the query), so other leagues' codes can never be enumerated.
       allow get: if signedIn() && validLgCode(code);
+      allow list: if google() && resource.data.commish == request.auth.uid;
@@ slot create
-        // the league must exist (or be created in the same commit)
+        // the league must exist (or be created in the same commit); and joining must not be closed (meta opts.closed true refuses NEW slots only)
...
-                      && existsAfter(/databases/$(database)/documents/lgs/$(lg));
+                      && existsAfter(/databases/$(database)/documents/lgs/$(lg))
+                      && getAfter(/databases/$(database)/documents/lgs/$(lg)).data.opts.get('closed', false) != true;
```
- Meta update rule: **no change needed.** The commissioner already writes the whole meta; `opts` only has to be a map with at most 20 keys, and `opts.closed` fits. Nobody else can update the meta.
- I used `getAfter` (not `get`) next to the existing `existsAfter`, so the check looks at the league as it is after the commit, the same way the slot rule already does. It costs one more lookup per slot create (2 of the 10 allowed).
- Effect: closed = a NEW slot (a `create`) is refused. Existing slots (update, delete, play, send, credits) are not touched. Side effects you should know: while closed, a friend who LEAVES cannot come back, a slot the commissioner FREED cannot be re-claimed, and the commissioner cannot take an open team himself (HQ says so in plain words).

## 2. HQ 0.6 - what changed
- **MY LEAGUES (cloud).** After SIGN IN WITH GOOGLE, HQ asks the cloud for `leagueCodes where commish == my uid` and reads the name of each league from its main document. The result is merged with the local list: no duplicates (by league id and by code), a league that is only in the cloud shows a CLOUD tag (and only OPEN, no REMOVE). A CLOUD league joins the local list once you open it. SIGN OUT still clears the local list.
- **Old rules / refused query:** HQ works exactly like 0.5. One plain line appears in panel D ("The cloud list of your leagues needs the new rules, which are not published yet..."), no red error, sign-in still succeeds. A connection failure shows a similar one-line note.
- **CLOSE JOINING / OPEN JOINING** button on the commissioner's CODE AND SLOTS screen (panel JOINING). One meta update writing `opts.closed` true/false, with the same guards as rename (commissioner only, stale-screen check). The state (JOINING CLOSED / JOINING OPEN) is shown next to the code; the ABOUT THIS LEAGUE text says JOINING IS CLOSED / OPEN.
- **"Needs the new rules" - which way I chose (you asked me to say):** no setting to flip. HQ reads it from the list query: if the query works, the new rules are published (both rules are in one file); if it is refused, the note under the button says "Needs the new rules ... it changes nothing for joiners yet"; if HQ could not tell (connection), it says so. So it fixes itself the moment you publish the rules and sign in again.
- **Spectator** (watching by code): sees JOINING OPEN / CLOSED next to the code, read only, no button; the screen updates by itself when the commissioner switches it.
- **Stale text fixed (small, you did not ask):** HQ still said "JOIN LEAGUE arrives in a later game build" (screen note and ABOUT text) although game v2.34 has it. Now: "press JOIN LEAGUE, type this code, pick an OPEN team". Panel D's old sentence "the cloud rules do not let a signed-in person list his own leagues" is replaced. The 0.5 tests that asserted the old texts were updated on purpose (2 checks).
- Unchanged: create, slots, week, audit, offseason, reassign, rename, champions, the cloud layer's existing functions (the game's `lk.js` copy stays compatible: I only ADDED `listWhere`, `myCloudLeagues`, `mergeMine`, `isClosed`, `setJoining`).

## 3. Tests - what ran where
**Run in my sandbox (all pass):** the 0.5 suites 109 + 32 + 58 + 28 + 29 + 23 = 279 checks (two checks reworded as above); new `hq-m4-cloud` 37 checks and `hq-m4-page` 33 checks (cloud list merge: cloud only, local only, both, duplicates, refused query, network failure; close/open: state, guards, stale, other user refused; spectator; old-rules behavior). These use an in-memory fake that carries a JavaScript COPY of the rules - it is not the rules engine.

**The emulator test (new area "joining", 11 steps, plus the 73 old steps = 84):** in the sandbox it passes 84/84 only against the stand-in (`emu-shim.mjs`), which proves the test logic and nothing about the real rules. **I could not run the real emulator** (the sandbox cannot download it). The steps: a commissioner lists exactly his own leagues; the other commissioner lists only his; a list without the `commish` filter (or with another uid or field) is refused; an anonymous / unsigned user cannot list; slot create works when open; the commissioner closes; a new slot is refused (friend, and commissioner for himself); existing slots still send, change credits, are edited by the commissioner, are taken over by verified email, ADVANCE plays the week, and a friend can leave; coming back after leaving is refused; only the commissioner can write `opts.closed` (another Google user, a friend with a slot, a spectator, unsigned, an anonymous token with the commissioner's uid are refused); reopening lets a new slot in.

**Mutation check:** in the sandbox I broke each new rule in the stand-in (list without the commish filter; slot create without the closed check) and the matching steps failed (rule (a): "a list WITHOUT the commish filter is refused"; rule (b): "a NEW slot is refused", "after leaving a new create is refused", and "reopening" as a follow-on). For the REAL rules text, `run-mutation.cmd` makes the two broken copies of your candidate and runs the emulator against each; both must be reported CAUGHT.

## 4. What YOU do (in this order)
1. Double-click `D:\PigskinHQ\tests\run-emulator.cmd`. It runs the emulator test against `D:\PigskinHQ\firestore.rules.hq06-candidate` and writes `D:\PigskinHQ\tests\emu-out.txt`. It needs `D:\Pigskin\node_modules` (it only READS there) and creates one link, `D:\PigskinHQ\node_modules`, pointing at it (a junction; nothing is copied). If you ever delete that link, use `rmdir D:\PigskinHQ\node_modules` (no `/s`), and do not run `npm install` in D:\PigskinHQ while the link exists. Tell me "emulator run finished" in the HQ chat and I read the result.
   By hand in PowerShell (the redirect is outside the quotes):
   ```
   cd D:\PigskinHQ
   $env:HQ_REPORT="D:\PigskinHQ\tests\emu-report.txt"; $env:RULES_FILE="D:\PigskinHQ\firestore.rules.hq06-candidate"
   & "D:\Pigskin\node_modules\.bin\firebase.cmd" emulators:exec --only firestore --project demo-pixel-pigskin "node --test tests\hq-emulator.test.mjs" *> tests\emu-out.txt
   ```
   (needs the link above; `cmd /c mklink /J D:\PigskinHQ\node_modules D:\Pigskin\node_modules` once.)
2. Then double-click `tests\run-mutation.cmd`. Result in `tests\mut-out.txt`: both lines must say CAUGHT.
3. Only if both pass: copy `D:\PigskinHQ\firestore.rules.hq06-candidate` over `D:\Pigskin\firestore.rules` (this is the one step that touches that folder; do it when the game chat is not mid-build), then Firebase console, Firestore Database, Rules, replace the text, Publish.
4. Upload `D:\PigskinHQ\hq.html` (0.6) the way you did for 0.5. Open HQ, sign in with Google: the MY LEAGUES note disappears and your leagues appear; the "Needs the new rules" note under CLOSE JOINING disappears too.
5. You can upload hq.html before publishing the rules: HQ then behaves as 0.5 plus the notes. Publishing the rules before HQ 0.6 is also safe (the game does not use the list and a league is open by default).

## 5. Old-rules behavior (until step 3)
Sign-in, create, open, week, everything as 0.5. Panel D shows only the leagues this browser opened plus one line "needs the new rules". CLOSE JOINING works (the meta is written, HQ and watchers show JOINING CLOSED) but does nothing for joiners; the button note says so.

## 6. For the GAME build chat (request 3, not built here)
The game's JOIN flow reads the league's main document before it creates a slot. It should read `opts.closed` (`meta.opts && meta.opts.closed === true`) and show JOINING IS CLOSED instead of the wrong "someone just took this team" when the slot create is refused. Also: when a returning player's create is refused while closed, the same message applies. Nothing else in the game changes; existing players are not affected by closing.

## 7. Real emulator result (Nov 24, 2026, owner's PC, run-emulator.cmd, real rules engine)
84 passed, 0 failed, 0 skipped (the 73 old steps + 11 "joining" steps). Items 1-6 and 8-11 CONFIRMED (item 7, Google sign-in in Chrome, is not testable there). An earlier run showed 82/2: both failures were a test-helper bug (`codesOf` relied on a return value from `withSecurityRulesDisabled`, which the real library does not give); fixed in the test only, rules and hq.html unchanged. Mutation check (run-mutation.cmd): rule (a) CAUGHT (3 failing checks), rule (b) CAUGHT (5) - first run, before the helper fix; re-run after the fix pending.

## 8. Rules published (Nov 24, 2026, about 8:50 pm, by Claude in the Firebase console on the owner's instruction)
Emulator 84/84 passed first. `D:\Pigskin\firestore.rules` was replaced by the candidate (32,457 bytes, md5 a59de6a4b2fb43f955c90b94c1acd90a; the published text of Nov 23 is saved as `D:\PigskinHQ\backups\firestore.rules.published_nov23`). In the console the live text was the linked-candidate (32,133 bytes, identical to the old file except two comment lines); the three rule changes were applied in the editor, checked to equal the candidate byte for byte (sha256 afc78962...), and Published. After a reload the console shows the 32,457-byte text with no unpublished changes. To roll back: Rules, History, pick the earlier version, or paste the backup file. NOT yet done: the hq.html 0.6 upload to GitHub Pages (hq.html on GitHub is still 0.5).

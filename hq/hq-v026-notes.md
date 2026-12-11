# HQ 0.26 notes (look only)
- pigskin-admin.html gets a fifth tab, LIBRARY: edits a copy of the game's 35-play standard offense library (NFLC in pd.js). Works signed out; nothing is read or written in the cloud.
- Edit: name (max 14, A-Z 0-9 space & -), five routes (type, depth 3-30, FLIP), live diagram; NEW, DUPLICATE, DELETE, MOVE, UNDO (40 steps), RESET.
- SAVE AS GAME CODE writes pixel-pigskin-library.js (a `const NFLC=[ mkPlay(...) ]` block plus a comment listing the changes). SAVE DRAFT / OPEN A DRAFT keep work between visits. Disabled while names are empty or duplicated, or over 80 plays.
- The route code is copied from HQ's PLAYBOOK block at build time (build-admin.mjs, @@PB@@), so it matches the game as of HQ's copy.
- Only the Build chat can change the game's library: it replaces NFLC in pd.js and raises libv. Existing books keep their copies. NFLC also feeds the computer's RANDOM call.
- Tests: new hq-v026-library (36), v024/v020 updated for v0.26; all suites pass. Backups *.pre_0.26.

# Save-safety pack (#141, Dec 14, 2026)

Each `vNNN.json` is one phone's storage, made by an OLD build with `node saves/mksaves.js <old index.html> saves/vNNN.json`. The old builds come from `D:\Pigskin\backups\vX.YY\index.html`, which holds the build before X.YY.
- v329: made by v3.29.
- v429: made by v4.29.
- v460: made by v4.60.

## What each sample holds
- a franchise (one game played);
- a CLASSIC NFL league (3 sims);
- a Standard 8 league (4 sims) with a game in progress;
- a Standard COLLEGE league (2 sims);
- a Full NFL league in the offseason (draft step);
- the account playbook with one custom play (MY OLD PLAY);
- a BACK UP ALL code of all of it.

## What `saves.js` checks (in the full suite) for every sample
1. Every league is listed.
2. Each league opens with the same team, season, week, record, phase, teams and roster.
3. The game in progress is still offered.
4. Each league saves again in the current save version with nothing lost.
5. The custom play is still in the playbook.
6. HOME opens with no error.
7. The old backup code imports every league and the playbook on an empty phone.
8. The previous build (PP_PREV, default /home/claude/prev/index.html) opens what this build saved, when the save version didn't change.

## Not in the pack yet
- A cloud league record (a linked league).
- A LEAGUE CODE.

Both need the cloud. They can come from the lk tests' fake Firestore later.

## Rule
A save-format change (SAVE_VERSION, a new field that old builds would drop, a new key) adds a sample made by the build before the change.

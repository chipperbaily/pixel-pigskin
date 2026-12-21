# Replays: record and check (src/tests/replay, Gameplay #283)

These tools run headless in Main's own workspace from a plain clone of the release repo (no D:\ drives). They need the game v5.24 or later, which has the replay recorder rpf.js.

| File | What it is |
|---|---|
| `rec.py` | Records games from the real game page. Python Playwright + /usr/bin/google-chrome. |
| `analyze.js` | Reads replays and says what happened, play by play, then FLAGS oddities. Plain Node, no packages. |
| `test.js` | The analyzer's own checks: one hand-made replay per flag. |
| `rec.js` | Optional. Engine-only recording, no browser. It needs the repo's `engine.js` built with rpf.js. |

## Main's commands
The game repo's main branch serves only the game files; these tools ship in the **source** branch (game/src/tests/replay, with game/engine.js for rec.js). Serve main, run the tools from source (Build, v5.25):
```
git clone -q --depth 1 https://github.com/chipperbaily/pixel-pigskin.git /tmp/pp
git clone -q --depth 1 -b source https://github.com/chipperbaily/pixel-pigskin.git /tmp/pps
cd /tmp/pp && (python3 -m http.server 8765 >/dev/null 2>&1 &)
cd /tmp/pps/game/src/tests/replay

python3 rec.py http://localhost:8765/beta/ --games 3 --out /tmp/replays            # beta build; the live game is http://localhost:8765/
python3 rec.py http://localhost:8765/beta/ --call "FOUR VERTS" --plays 10 --aim 1 --out /tmp/replays   # 10 snaps of one play, every pass thrown at a dragged spot
node analyze.js /tmp/replays                 # every replay in the folder: plays in plain words + FLAGS, then a TOTAL line
QUIET=1 node analyze.js /tmp/replays         # flags only
node test.js                                 # the analyzer's own checks (ALL OK)
node rec.js 2 1 5 /tmp/replays               # optional: engine-only games, reads /tmp/pps/game/engine.js

pkill -f "http.server 8765"
```
`node --version` should say v18 or later. The source branch matches the last release (Build pushes it with each release).

## rec.py options
| Option | What it does |
|---|---|
| `--games N` | The number of games to record (default 1). Each is a fresh profile, a QUICK PLAY game, recorder on. |
| `--plays N` | Stop each game after N of your snaps (0 = the whole game). |
| `--call "NAME"` | Call this playbook play every snap. Repeat `--call` to rotate several. |
| `--level L` | The difficulty level, 1-10 (default 5). |
| `--aim F` | The share of passes thrown at a SPOT instead of at a receiver (default .25). Spot throws give the replay a circle and a landing to compare; about a third of them aim near a sideline. |
| `--seed S` | The same seed and the same version give the same games. |
| `--out DIR` | Where the files go (default ./replays). The files are named `rec-<seed>-g<n>.json`. |

How it plays:
- It steps the game directly, a full game in a few seconds.
- The choices are the engine test bot's:
  - 40% runs;
  - the most open receiver after 1.2-2.0 s;
  - deep kickoffs;
  - a punt or field goal on 4th down;
  - an extra point or two.
- Every choice goes through the game's own inputs (INP), so the replay's inputs are real.

## What analyze.js flags
| Flag | What it means |
|---|---|
| STUCK_INPUT | Steering left on across snaps, or a finger already down at the snap. |
| AIM_MISMATCH | The circle and the landing farther apart than the scatter allows. |
| QB_OFF_CAMERA | BEHIND QB view only. |
| OFF_FIELD | A player off the field. |
| OVERLAP | Two teammates on one spot for 1 s or more. |
| TELEPORT | A player jumping more than 25 yd/s. |
| ROUTE_OFF | A receiver more than 3 yd off his drawn route before the throw. |
| OOB_CATCH | A catch in the sideline or end-line strip. |
| CLOCK | The clock going up. |
| TIE | The game ended tied. |

The thresholds are at the top of analyze.js.

A replay from SEND THIS GAME (gameRecs, `z` gzipped) also works. Unzip it to a `.json`, or name it `.json.gz`.

## Collected games (#311, v5.33+)
PLAY DATA now arrives as the replay format: each gameRecs document's z is base64 of the gzipped replay. Give analyze.js the downloaded document, an admin export (a list of documents, {docs:[...]} or {id: doc}), or a text file holding just z: it unpacks them and reads every game in the file.
Each collected game gets a COLLECTED block: mode, version, time, FINISHED or PARTIAL (quarters played), RATED (too easy / about right / too hard / not rated), the score when sent, and each FEEDBACK mark (play, time, why). With several games a COLLECTED line totals the ratings and marks. Old REC documents are named as such (read them on the admin page).

    node analyze.js gameRecs-export.json
    QUIET=1 node analyze.js collected/          (flags, ratings and feedback only)

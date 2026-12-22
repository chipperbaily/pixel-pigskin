# WALK PACK (v5.24, bulletin #256)

A release walk without the browser pane. One command runs the game headless and writes a folder that Main reads as files and pictures.

## What it writes (`walkpack/v<version>/`)
- **report.md** has three parts:
  - The scripted steps (`steps/*.js`), one line each, PASS / FAIL with the numbers read.
  - The screens that changed since the previous pack.
  - What needs sign-in and is not in the pack.
- **sheet-<size>-<theme>.png** are contact sheets of every screen that look.js knows. That's about 57 screens: HOME, hub tabs, settings, the game screen mid-play, call sheets, CHECK, the defense pick, halftime, final, season end, RANKED, FRIENDS, DAILY, the lobby, JOIN GAME, MY RANKED TEAM and the team-colour screens. Each picture is labeled, and changed screens have a red outline and a red label.
- **words.md** is the words check. It lists:
  - the same thing named two ways;
  - lowercase brand names and unit oddities;
  - the same button with different labels;
  - text cut off or a word broken across lines.
  
  It fixes nothing. Main turns the findings into rows.
- **shots/** holds one PNG per screen. The next pack compares against these.

## On the owner's PC or in Build (D:\Pigskin)
```
cd D:\Pigskin\src\tests
sh run.sh walkpack            # all three sizes, dark and light: about 8-10 min
sh run.sh walkpack --quick    # 844x390 only: about 4 min
```
The pack goes to `D:\Pigskin\walkpack\v<version>\`. The newest earlier pack is compared automatically.

This needs Python 3, `pip install playwright pillow`, and Chrome at /usr/bin/google-chrome. On Windows, set `CHROME` to chrome.exe's path.

## In Main's workspace (no D:\Pigskin, no browser pane)
The game comes from the release repo. The pack (this folder plus look.js) comes from its `source` branch.
```
git clone -q --depth 1 https://github.com/chipperbaily/pixel-pigskin.git /tmp/pp
git clone -q --depth 1 -b source https://github.com/chipperbaily/pixel-pigskin.git /tmp/pps
cd /tmp/pp && (python3 -m http.server 8765 >/dev/null 2>&1 &)
python3 /tmp/pps/game/src/tests/walkpack/walkpack.py --url http://localhost:8765/beta/ --outroot /tmp/walkpack [--prev /tmp/walkpack/v5.23] [--quick]
pkill -f "http.server 8765"
```
Then read `report.md` and `words.md`, and look at the sheets with Read.

To compare with the last release, run the pack on the live root (`--url http://localhost:8765/`) first, then on `beta/` with `--prev` pointing at the first pack.

Main's workspace already has Python Playwright and /usr/bin/google-chrome. Real Google sign-in does not work there (accounts.google.com is blocked), so the signed-in part runs against local emulators (next section).

## Signed in, two players (v5.26, #291)
`--emu 8085:9199` adds a signed-in walk with two fake Google users against local Firebase emulators (online.py). Nothing touches the real project or a real account. It walks: sign in, PICK A NICKNAME, friend code, ADD and SEND REQUEST, WAITING FOR YOU and ACCEPT, both LEADERBOARDs, PLAY (invite), the WANTS TO PLAY popup, JOIN GAME, the lobby (JOINED, team names), START GAME (both phones in the game), a short two-phone game with bots on both phones where every state must match on both (score, clock, spot, down, distance, half, possession; v5.34 #300) and a leave (FRIEND LEFT), and SEND THIS GAME (developer switch) with the gameRecs document read back from the emulator. From v5.33 (#304) also PLAY DATA: config/recs is set on (every game), a third player finishes a game and rates it, and the collected gameRecs document is read back and unpacked: the replay format (fmt pp-replay) with the rating inside. The game must be served on **localhost** (the game honours `?cloudemu=` only there).
```
# once: firebase-tools 13 (14+ needs Java 25) and the Firestore emulator jar
npm i -g firebase-tools@13        # or set FIREBASE=/path/to/node_modules/.bin/firebase
mkdir -p ~/.cache/firebase/emulators   # cloud-firestore-emulator-v1.19.8.jar goes here; a sandbox that can't download it copies it from the owner's PC (C:\Users\micah\.cache\firebase\emulators)
sh /tmp/pps/game/src/tests/walkpack/emu.sh /tmp/pps/game/firestore.rules
python3 /tmp/pps/game/src/tests/walkpack/walkpack.py --url http://localhost:8765/beta/ --outroot /tmp/walkpack --emu 8085:9199 [--quick]
sh /tmp/pps/game/src/tests/walkpack/emu.sh stop
```
The results are in report.md under "Signed in, two players". Use firestore.rules: the one rules file (v5.31, #301). firestore.rules.published is what is live.

## Adding a walk step
Every Build or Gameplay job that adds a feature also adds its walk step, the way a bug fix adds a test (house rules #213).

A step is a small file `steps/NN-name.js`: the body of an async function with `pp` (the game's `__pp` hooks), `W(ms)` (wait) and `ok(condition, 'what a person would check, with the number read')`. Each step file gets a fresh page (STANDARD, dark, 844x390, signed out, a fixed clock).

Example:
```js
// DAILY: the same day gives the same challenge
ok(JSON.stringify(pp.dlMake(20261218))===JSON.stringify(pp.dlMake(20261218)),'the same day gives the same challenge');
```

## Not in the pack yet (do by hand or add a step)
These were in the walk-pack prompt but have no step yet:
- RESUME after a reload (needs a page reload; tests/v514rk.js covers it).

Added in v5.27 (#292): 06-casual-suggest (no QB-path play suggested, 1,440 situations), 07-ranked-stakes (the close-win table and the RANKED stakes line), 08-ranked-ot (no ties). The signed-in two-player walk is online.py (--emu).

Added in v5.28: 09-ranked-camera, 10-playoff-line, 11-behind-qb-scramble (Main's, #297; the QB scramble also covers steering), 12-ranked-coin-toss (#299).
Added in v5.40 (#322): 16-battery-saver (pre-snap about 30 frames a second, live play 60, MENU over the game draws nothing, SETTINGS > DEVICE > Battery saver makes play about 30).
Added in v5.38 (#295): 14-sideline-circle (an aimed throw lands inside its ring near either sideline; past it THROW AWAY goes out; side view and FLIP), 15-play-card-window (every PLAYBOOK card opens the play window with its own name, SIMPLE / BASIC / ADVANCED).
Added in v5.34: the two-phone game and FRIEND LEFT in online.py (#300 stage 1; the full online test is tests/olt.js via olserve.js).
Added in v5.33: the collected-game round trip in online.py (#304).
Added in v5.30: 13-scramble-stick (#305: the move-finger ring and dot in side view, FLIP and BEHIND QB).

The release gate already covers the theme contrast scan (kit-sweep, theme-check).

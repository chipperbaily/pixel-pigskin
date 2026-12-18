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

Main's workspace already has Python Playwright and /usr/bin/google-chrome. Sign-in does not work there because accounts.google.com is blocked. The pack never signs in.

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
- BEHIND QB keeps the QB in view on a scramble.
- The sideline throw circle matches the landing spot.
- Steering after a scramble.
- The playoff record line.
- Every play card matches its play window.
- A ranked tie goes to overtime, and RESUME works after a reload.
- The ranked camera default.
- No CASUAL rollouts across all situations.

The release gate already covers the theme contrast scan (kit-sweep, theme-check).

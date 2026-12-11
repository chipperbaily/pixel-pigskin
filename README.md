# Pixel Pigskin: source snapshots

This branch holds the source at each release. The live site is the `main` branch (GitHub Pages); nothing on this branch is published.

- `game/` is D:\Pigskin (the phone game: `src/` parts, `build.sh`, tests, rules candidates), without backups, installed packages, logs, emulator output, keys or player data.
- `hq/` is D:\PigskinHQ (Team HQ and the admin page), with the same exclusions.

Build the game: `cd game/src && sh build.sh` writes `index.html` (the script expects the workspace layout; see `game/src/build.sh`).

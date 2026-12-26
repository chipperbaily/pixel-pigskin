# Pixel Pigskin: source snapshots

This branch holds the source at each release. The live site is the `main` branch (GitHub Pages); nothing on this branch is published.

- `game/` is D:\Pigskin (the phone game: `src/` parts, `build.sh`, tests, rules candidates), without backups, installed packages, logs, emulator output, keys or player data.
- `hq/` is D:\PigskinHQ (Team HQ and the admin page), with the same exclusions.

Build the game: `cd game/src && sh build.sh` writes `index.html` (the script expects the workspace layout; see `game/src/build.sh`).

## Rights

Pixel Pigskin's own code, art, music and words are © 2026 the maker of Pixel Pigskin. All rights reserved.
The pieces made by others (sounds, fonts, the 3D player model, motion data and code libraries) keep their own licenses. They are listed at https://chipperbaily.github.io/pixel-pigskin/credits.html

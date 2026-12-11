# HQ 0.11 notes (Wed Nov 25): PLAYBOOK now has a DEFENSE tab (view only)

- PLAYBOOK has two buttons, OFFENSE (the 35 plays of 0.10, unchanged) and DEFENSE. Upload hq.html only.
- DEFENSE = the game's own 14 defense cards: ZONE (5), MAN (2), PRESSURE (5), SPECIAL (2: 46 BEAR, PREVENT), each with its picture, name, BEST VS and WEAK VS, and a KEY.
- Tap a defense: big picture with L1-L3 (linebackers) and D1-D4 (backs) marked, a table of every defender (where he lines up, his job: rush, man on WR 1/2/3/RB, or zone with depth, side and width), how many rush (4 linemen + extras), shell (no/one/two deep safeties), PREVIOUS / NEXT / BACK.
- Nothing is redrawn by hand: the scheme table (DEFD), the layout, the pixel drawing and the BEST VS / WEAK VS text are copied from the game (index.html v2.30) and the test compares them with the game's own code: same layout, same canvas calls pixel for pixel, all 14.
- Defenses are the game's, the same for every league and save (a save does not carry its own defenses).
- Not shown: the pre-snap disguise as a picture (a note says it exists), which defense the game calls on a snap, the RB/TE pickup (the key says it may happen).
- Editing: not for defenses; the game has no defense designer. Offense editing still waits on a cloud place for plays (lg-cloud + rules + phone).
- Files: hq.html, src/part-defense.js (new), part-playbook.js, build.mjs, style.css, package.json (0.11.0), tests/hq-v011-defense.test.mjs (22), hq-v010-playbook.test.mjs (version check widened). Backups: backups/*.pre_0.11.*
- Tests: 13 suites green.

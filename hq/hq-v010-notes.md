# HQ 0.10 notes (Wed Nov 25): PLAYBOOK, view only

- New menu entry PLAYBOOK (with a league open, after MY STATS). Upload hq.html only.
- 35 standard plays from the game (play designer, pd.js) as data; the route math is the game's routePath, copied unchanged and tested against pd.js (528 cases).
- Each play is drawn as on the phone: blue line of scrimmage, five linemen, QB in white, receivers 1-5 in the phone's colors, an arrow when the route keeps going, a bar when it stops, a bar at a blocker.
- Click a play: large diagram + table (receiver, where he lines up, route, depth, flipped), PREVIOUS / NEXT / BACK.
- Filters QUICK / MEDIUM / DEEP / SCREEN: HQ's own grouping by the deepest route (a flat does not count), SCREEN = blockers.
- A league opened from a game save or backup code that carries S.plays shows THIS SAVE'S PLAYBOOK first, the library one click away. Broken plays are dropped; old 4-receiver plays get the TE curl as on the phone.
- Cloud leagues carry no playbook, so they show the library.
- EDITING (later): plays must be stored in the cloud league. That means a new key in lg-cloud.js + a rules check + the phone reading it back. lg-cloud.js and the rules are NOT touched in 0.10. Needs the phone chat.
- Not shown: defenses; the called play (S.call).
- Tests: 12 suites green; new tests/hq-v010-playbook.test.mjs (26). Two old checks widened (SVG namespace name allowed in the "only web address" check; footer check accepts v0.9 or later).
- Files: hq.html, src/part-playbook.js (new), part-ui.js, build.mjs, style.css, package.json (0.10.0). Backups in backups/*.pre_0.10.*

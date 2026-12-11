# HQ 0.9 notes (Nov 25)
Started from hq.html 0.8 (294,292 bytes, with the version fix). Delivered hq.html 0.9, 317,121 bytes. lg-std 1.4, lg-cloud.js and the rules unchanged.

DONE
- Home = MY LEAGUES: sign in first; once signed in the list of leagues (IN YOUR ACCOUNT) comes first with CREATE A LEAGUE on it. No code column. Backup code, league file and the sample are folded under OTHER WAYS TO OPEN A LEAGUE.
- Every league opens on STANDINGS; a click on a team opens it; a MY TEAM button shows when the account owns a slot. The menu is STANDINGS, TEAM, SCHEDULE, PLAYER, MY STATS, LEAGUE; the code, slots, week, audit, history and share text sit under a CODE AND ADMIN heading.
- UNIFORMS card on every team page: HOME, AWAY and (when neither color is white) WHITE, drawn from PRIMARY and SECONDARY with the phone's rules and figures. The commissioner edits the team name and the two colors (palette, HEX, any color, RANDOM, UNDO) and SAVE writes them to the cloud (the team document, or the league document for a computer team). Friends and watchers see the card without SAVE.
- The version is now one place: package.json "version" (the footer and the tab title read it).

TESTS: 9 older suites (pins moved to the new landing page; the v0.2 regression compares the six league screens as before) + new tests/hq-v09-screens.test.mjs (27 checks). The drawing was checked with a recording canvas, not looked at; no emulator run (the saves use the same paths as the existing rules allow the commissioner).

NOT DONE / NEXT
- Piece-by-piece wardrobe (single helmets, jerseys, pants, socks, your own extra uniforms): the cloud team stores only two colors. Needs a new key in lg-cloud + rules + the phone embed. A friend editing his own team also needs a rules change (owners may only change ro, cr, up).
- Injuries still cannot be stored in a cloud league (see v0.8 note).

OWNER STEP: upload hq.html (only).

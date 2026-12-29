# Pixel Pigskin HQ and ADMIN 0.46 (Dec 27, 2026), saved in D:\PigskinHQ, NOT released

Board #593, #612, #613, #615, #616. Backups: D:\PigskinHQ\backups\*.pre_0.46*.

- **iPad and iPhone connection (#615):** on every browser of an iPhone or iPad and on Safari on a Mac, HQ and the admin page ask for whole answers (`initializeFirestore`, `experimentalForceLongPolling`) instead of a stream. Chrome, Edge, Android and Firefox stay as they were. One function, `openDb` in src\part-ui.js; build-admin.mjs copies that line.
- **MY TEAM looks (#593):** a team page's UNIFORMS shows the new uniforms as big players (styles, stripes, logo, emblem on the helmet and sleeve), the worn one marked, then team colors, logo and home field. The plain colors that the players wear in games are folded below. A team without a new look is shown as before. src\part-kit.js reads and checks `wd.k`; src\teamart.js is a byte copy of the game's file: **copy it again when Art or Build changes it.**
- The emblems come from the game's own `seasons/` folder beside the page. Without it (hq.html opened from the disk) the words still say which emblem it is. A logo from a pack is not drawn: the plain logo shows.
- **Names (#612):** the LEAGUE page says Game engine GRIDIRON; the admin's phone table says GRIDIRON 3D and GRIDIRON SPRITES. Saved keys stay. Neither page had the words QUICK PLAY (#613).
- **Numbers only (#616):** no ABC button beside the league code and no word about letters. An old code that is typed or pasted still opens.
- New codes for old leagues are the phone's job: claude/pixel-pigskin-old-league-codes.md.

Checked: the suites of `npm test` pass (the lab page test was not run), the new hq-v046-looks too (19 checks: damaged and hostile looks, six browsers, looking writes nothing); shared.js --strict OK; no private key; a look in Chrome at 1100 and 500 px with the real season emblems. hq-v031-porec left `npm test`: it tests playoff games in the W-L-T, a trial that was taken out in 0.44 (it fails the same on the live 0.45).
Not checked: a real iPad or iPhone, a real team made on a phone with v5.95, signed-in live HQ.

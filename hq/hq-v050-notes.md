# Pixel Pigskin HQ and ADMIN 0.50 (Dec 31, 2026), saved in D:\PigskinHQ, NOT released

**HQ 0.50 must be live before, or together with, the game version that has #933.** An older HQ can't read a new league from it. HQ 0.50 alone is safe with today's game.

- **#933, LEAGUE LOOP's bundle 1, the shared files:** lg-std 1.12, lg-full 1.10, lg-cloud 1.9 and rules.json ("sched": 2) are in D:\PigskinLeague and in HQ. 26 of the bundle's 46 changes; the other 20 are BUILD's own files. No new Firestore rules.
- **#934, SPEED LOOP's schedule.patch** is in the same lg-std.js: 120 leagues of 10 shapes came out exactly the same with and without it, in about half the time. BUILD needs only home-page.patch now.
- **#832, the playbook:** the play list of v6.60 on. 29 of the 89 plays say GRIDIRON ONLY; a line says that 60 are on PIXEL. TIGHT VERTS bends its routes, and a back's hitch stops past the line, as in the game.
- **LEFT:** HQ's DEFENSE book still has 14 calls; PIXEL has 22 and GRIDIRON more.

Checked: LEAGUE LOOP's test v675lg 16 of 16 on these files; 20 leagues made by the old files read the same with the new ones; all HQ and admin tests; shared.js --strict OK with the patched game files; no private key. Not checked: a real account league, a phone, signed-in live HQ, LEAGUE LOOP's page test (BUILD's part).
Backups: D:\PigskinHQ\backups\*.pre_0.50*; D:\PigskinLeague\backups: lg-std.pre_1.12.js, lg-full.pre_1.10.js, lg-cloud.pre_1.9.js, rules.pre_sched.json.

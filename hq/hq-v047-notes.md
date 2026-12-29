# Pixel Pigskin HQ and ADMIN 0.47 (Dec 28, 2026), saved in D:\PigskinHQ, NOT released

Board #616 and #641. HQ 0.46's work is in it (iPad connection, MY TEAM looks, GRIDIRON, number codes). Backups: *.pre_0.47* in D:\PigskinHQ\backups; lg-full.pre_1.9.js, lg-cloud.pre_1.8.js and lc-tail.pre_1.8.js in D:\PigskinLeague\backups.

- **lg-cloud 1.8 (#616):** Build's file from D:\Pigskin\src (renewCode) and lc-tail.js are now in D:\PigskinLeague\cloud and in hq.html, so shared-sync can't put 1.7 back.
- **lg-full 1.9 (#641):** when the computer picks in the draft (its own teams, pick-for-me, rounds after a 10 BEST MEN list, an empty wish list in a linked league), it takes no kicker while the team has one. A person's own choice is never changed. A better kicker can still be signed in free agency.
- hq.html is rebuilt on both. The admin page changes only its version number.

Checked: 72 offseasons of computer teams, 3,456 picks: 136 spare kickers were taken while other men were left before, 0 now. A few still go at the very end, when only kickers are left. Kickers and rosters are as good as before. A person's wish for a kicker is kept. The new-code tests pass on Build's file (18). The HQ and admin tests pass. The League's full-league tests give the same result as with 1.8: 42 pass, and the same 2 fail in both (they expect a person's team and a computer team to come out equal).
The game's copy of lg-full is still 1.8: Build's next build copies 1.9 in by itself. Until then tests/shared.js says FAIL for lg-full.js.
Not checked: a phone, the real cloud.

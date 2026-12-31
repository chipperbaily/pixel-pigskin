# Pixel Pigskin HQ and ADMIN 0.49 (Dec 30, 2026), saved in D:\PigskinHQ, NOT released (live is 0.48)

- **League folder (#781, #775):** the game's newer lg-drive.js (field goals before time runs out, no punt in the last chance, no fumbles; v6.52) is now in D:\PigskinLeague too. The old file there would have undone it at the next shared-sync. Its VERSION text still says 1.7. The same for engine\lg-engine.js: one help text, SIM is SKIP now. **Whoever changes a shared file in D:\Pigskin\src must have it copied to D:\PigskinLeague.** Backups there: backups\lg-drive.pre_781.js, backups\lg-engine.pre_skip.js.
- **MY TEAM on HQ's team page (v6.29 on):** a pattern's own second color (h2, j2, p2), the stripes of sleeves (as, ac) and socks (ks), the colors of the helmet stripes in words; teamart.js is the game's newest file again.
- **Playbook:** 89 plays as in v6.58 (8 new: BACK LINE, STACK SPLIT, BACK SHOULDER, TE POP, SWITCH, RUB SLANT, BACK ANGLE, DOUBLE CROSS), JET SWEEP's new hole, FLAT routes that settle near the sideline.
- The admin page has the same new play list. Backups: D:\PigskinHQ\backups\*.pre_0.49*.
- Checked: all HQ and admin tests, shared.js --strict OK against the game's source, no private key, a look in Chrome at the uniforms and a new play. Not checked: a real team with these looks, signed-in live HQ, a phone.
- To know: GRIDIRON has plays of its own (COUNTER, TRAP, SPLIT ZONE); HQ shows only the list both engines share.
- Correction: HQ 0.46 to 0.48 said "same files as the game"; lg-engine.js differed since Dec 28 by that one help text. Nothing a player could notice.

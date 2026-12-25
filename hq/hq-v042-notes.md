# HQ / admin 0.42 (Dec 17, board #250, owner: yes to win rate by rank on the admin page) - not released

New RANKED tab on pigskin-admin.html (after BALANCE). Read only. Design: claude/pixel-pigskin-prompt-ranked-v2.md section 6; data shape from Build's claude/pixel-pigskin-updates-v516.md item 6.
- Data: the ranked games the phones send into gameStats (s:2 docs with d.lg.type 'ranked', d.rk = {r0, r1, pl, ff, lv, margin, ...}, d.g points). The tab uses the SAME reading as BALANCE (READ FROM THE CLOUD, 500 at a time, cap as BALANCE; a read on either tab fills both; each game one read). A JSONL opened on BALANCE works; a CSV has no ranked games. BALANCE's tables still leave ranked games out (they have no 31-number row).
- Table: PLACEMENT (first game) then COPPER 100-199 ... HALL OF FAME 1000+ (the hundreds of the rating before the game). Per row: GAMES, a FEW tag under 10 games, WIN %, AVG MARGIN (your points minus the bot's, signed), AVG RATING CHANGE (after minus before; for placement minus 200), FORFEITS, PLAYERS.
- Finished games only in GAMES, WIN % and margin; a forfeit (a loss by 20) is counted in its own column. Cards: ranked games, players, placement games, forfeits. Testers stay unnamed.
- No verdict words ("too easy") on purpose: the page shows the numbers and marks small samples, the reading is the owner's.
- Duplicates: like BALANCE, identical game documents are dropped as duplicates; ranked games carry per-game stats (d.st) so two real games should not collide.
- Signed-out card: RANKED gets its "after you sign in" line.
Tests: new hq-v042-ranked (17); hq-v024 tab list, hq-v040 line count and version strings updated. All admin suites pass in the sandbox. Real data was not seen; the layout of d.rk comes from Build's note (a first real ranked game will confirm it).
Backups: *.pre_0.42 in backups\. pigskin-library.html untouched.

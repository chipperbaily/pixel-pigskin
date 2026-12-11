# HQ 0.12 notes (look and feel, phone, standings say why)
Started from hq.html 0.11 (350,912 bytes); delivered 357,617 bytes. OWNER STEP: upload hq.html only.
- Menu: current page = #2b3a55 fill, white text, 4 px white bar (left on PC, bottom on phone); it keeps white on hover and focus; focus ring #4ea3ff 3 px. Selected choice buttons = white fill, dark text. Yellow only for the one action and for "yours". Headings cream. All in style.css.
- PC menu is sticky and window-high (checked in real Chrome). Phone (under 900 px): one scrolling row, league name above, 92 px tall; pages fit 390 px with no sideways scroll (checked in Chrome).
- Phone tables: standings keep #, TEAM, W-L-T, PLAYOFFS (DIF dropped on ALL TEAMS too, simplest); starters drop XP and show % only; playbook 2 across.
- TECH DETAILS (closed): league id, rs, rules, edge, burn-in, fmt, engine version, offline line (LEAGUE); formula table (TEAM); player id (PLAYER). Footer = "Pixel Pigskin HQ v0.12". EDGE left the team boxes.
- PLAYOFFS column: "1 DIV", "5 WC" (STD's own seeding), "OUT, TIEBREAK"; fixed column widths. Text fixed: "The top seed ... skips".
- Playbook groups by median route depth (QUICK <=6, MEDIUM <=14, DEEP). Nudge: the running back and blockers do not count, and a receiver's flat counts as 2 yd (its stored depth is sideways run). STICK is MEDIUM. The game has no FOUR GOS / DEEP SHOTS plays; FOUR VERTS and HAIL MARY are DEEP.
- Landing: subtitle line, TRY THE SAMPLE LEAGUE button, wider code box, title PIXEL PIGSKIN HQ (MY LEAGUES is the menu item), wrong code = "No league with that code..." (real network failure keeps its own message).
- SCHEDULE: MY GAMES THIS SEASON lists every week; played first, then the rest, the next marked NEXT GAME.
- Player stats in season: the league holds no per-game player lines for sim games, so nothing was changed.
- Not touched: lg-cloud.js, rules, lg-std, cloud writes, commissioner tools, sign-in, readers, the game.
- Tests: all 14 suites pass; new tests/hq-v012-ux.test.mjs (56). Old pins updated: footer, menu order, home title, v0.2 regression ignores the moved items.

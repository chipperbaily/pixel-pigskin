# HQ 0.30 notes (look only): the full-screen TEAM page
- New view `teampage` (view label TEAM): a bar (< BACK TO THE LEAGUE, < MY TEAMS when you came from there, the league name, a team picker), the team's colors and name, then the team's 8 tabs across the top (OVERVIEW, ROSTER, GAMES, SEASON STATS, UNIFORMS, TECH DETAILS, PAST SEASONS, ALL DATA). No league list, no row of league tabs, full width.
- Ways in: TEAMS page (OPEN beside every team name, and OPEN FULL SCREEN beside the team's title); MY TEAMS cards go straight to it. Team links on the full page stay on the full page. Older (non-Standard) leagues keep the old TEAMS page.
- BACK TO THE LEAGUE = the league's TEAMS page with the same team picked. A game opened from the team page returns to it.
- Same code as vTeamStd (one source for both pages). Only change to the TEAMS list: OPEN link beside the record, list column a little wider.
- hq-work.html is the same build as hq.html (0.30), so it can be uploaded next to the live hq.html and tried without replacing it.
- Tests: v025 updated (27) for the team page, backups *.pre_0.30. All suites pass.

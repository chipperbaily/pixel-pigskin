# HQ / admin v0.35 (Dec 11, 2026): AUTO DATA box, report sections, ALL REPORTS summary

Prompt: claude/pixel-pigskin-prompt-admin-recs-switch.md (with Build v3.50: config/recs now has `rep`). Admin page and HQ footer 0.35. Library page not touched.

## RECORDINGS tab: AUTO DATA box (was AUTO-RECORDING)
- ON/OFF (both), PLAY DATA: 1 GAME IN EVERY [1-20], BALANCE REPORT: 1 REPORT EVERY [1-20] GAMES.
- SAVE writes `config/recs = {on, every, rep}` and nothing else (the page's only write, whole-document setDoc). Bad numbers are refused by the page.
- Opens showing the stored values. Missing document: OFF, every 5, rep 1. A missing or bad `rep` in the document shows as 1.
- Help line: "Phones read this when a game starts. Play data is about 150 KB a game; a report is a few KB."
- What is stored: recordings (count and sum of kb) and REPORTS STORED (count of adminReports); each is one count query, counts fail soft.

## REPORTS tab
- Opening a report shows tables above the full text: play calls (my calls, OTHER line, defenses faced), ratings, USAGE (modes, settings, league, upgrades, playbook, screens, sessions), ERRORS (count, version, message), DEVICE. Older reports without the sections show only their text.
- ALL REPORTS ADDED UP (above the list, from the loaded reports that have the sections): ratings, modes with quit-early share, suggested-play rate, top 10 errors (message + version), most and least called plays and defenses (top 10 each). Tables only.
- Read from the report text (Build v3.48/v3.50 line formats: "PLAY CALLS SINCE THE LAST REPORT", "MY CALLS", "DEFENSES FACED", "RATINGS", "USAGE SINCE THE LAST REPORT", "ERRORS SINCE THE LAST REPORT", "DEVICE"). Guess: "least called" only covers plays that made each report's top-40 list.

## Rules
- The page's write fits Build's `config/{id}` block in firestore.rules.recs-candidate (on, every, optional rep; admin only). HQ's copy re-copied byte for byte from D:\Pigskin. Build's rules.recs.test.mjs (cf-1, cf-2) covers it; the HQ fake setDoc is a copy of the rule. The real emulator was not run here. Nothing published.

## Tests
hq-v035-autodata 37/37 (replaces hq-v034-autorec, retired from the chain); hq-v024-admin 63; hq-v026-library 11 + 41; keep tests 8 + 8; hq-v032-runplays 27; hq-v033-recs 26. Backups: backups\*.pre_0.35.

# Retired suites (one line why)
v318b  v4.57 (#135): STARTER / ALL PLAYS removed; it tested the SIMPLE ALL PLAYS sheet (68/77 SHOWN, filter chips there). Filters are covered at ADVANCED by v417 / v440.
v315   v4.57 (#135): same sheet: it tapped plays by index on the SIMPLE ALL PLAYS list. Calling a play is covered by v417 / v457 / v440.
v448mot  v4.55: replaced by v455mot (there-and-back motion), as Gameplay asked.
v455kneel  v4.56: replaced by v456kneel (the new KNEEL gates), as Gameplay asked.
v322  v4.57/4.58: pins the v3.22 corner button and call tag (CALL PLAY text, tag naming CORNER POST); the button and tag changed since; v457/v458 cover the CALL PLAY button.
v323  balance pin: DRAW gain ranges measured on v3.21; the run game was retuned several times since (Bots measures balance now).
v324  save migration pin: a libv 7 book to libv 8 with 68 plays; the library is libv 13 with 78 plays.
v325  pin: defense jobs "identical to v3.24" on a seeded snap; defenses changed on purpose since (cheats, coverage checks).
v326  pins BASIC defense = the 14 originals; BASIC is 15 since v4.05.
v328  pins the v3.28 fake field goal formation (gunners man to man, 7 rush); the kick formation changed since.
v329  seeded onside-kick pin (RECOVERED on a fixed seed); the seed path changed with later engine work; onside rules covered by scens.
v330  pin: defense jobs "identical to v3.29" on a seeded snap; changed on purpose since.
v335  pin: MAX POST DIG hook depths vs v3.34; coverage depths retuned since.
v336  v3.36 recorder screen layout (element order); the recorder moved into SETTINGS > DEVELOPER.
v336b  v3.36 recording buttons on the old pause sheet; moved since.
v337b  pins "no NFL in the page markup" and DEFENSE ONLY under the old switch; both changed on purpose.
v341b  v3.41 CASUAL settings rows and league nav; replaced by the v4.57 CASUAL page (v457).
v342  pin: undisguised snap jobs "same as v3.41"; changed on purpose since.
v345  pin: EVERYONE roster screen byte for byte the v3.44 one; the roster screen changed since.
v346  pins "More league types" link and the v3.46 hub "Coach upgraded" line; NEW LEAGUE and the CASUAL hub changed (v4.54, v4.58: v458).
v348  pins the v3.48 play-data doc to 8 fields; the doc grew (partial games, v4.34).
v351  v3.51 iPad HOME and the backup nag position; HOME is new in v4.58 (v458, v438home).
v355  v3.55 DEVICE account lines; the account rows moved (ACCOUNT category, CASUAL page).
v355a  hangs (400 s) on the old sign-in flow; sign-in is a step since v4.58 (v352, v354 cover it).
v358  closes its own browser mid-run (Target closed) on the old online lobby flow; online covered by olt / ol suites.
v359  pins the 4th-down tip vs THEIR LAST CALL sharing the top line; tips go through the moments queue since v4.45.
v360  pins the v3.60 "last 2 minutes" timeout question and an offline line; v4.42 scaled late-half rules with the quarter.
v363  pin: overlay jobs = card jobs for 19 of 41 schemes; schemes changed since.
v365  pins defense cards at 150 px or less; v4.54 made them playbook-size (v454).
v372  pins the 68 play names byte for byte and old SETTINGS lines; the library is 78 plays, SETTINGS is the registry.
v373  pins a PRIVACY button in DEVICE > HELP; moved since.
v375  old save-maintenance flow (a removed helper); covered by sv / bkt.
v376  slant timing pins (0.3 s / 0.15 s) from v3.76; line play retuned since.
v380  old contrast walk on screens that changed (clicks a removed button).
v385  pins 560 px SETTINGS cards on 4 tabs; SETTINGS is the rail since v4.38.
v388  pins situation lists of v3.88; the tendency reader changed since.
v389  check 15 pins the AI recap card markup (WRITTEN BY AI); failed since v4.5x; recaps covered by v397 / rcp suites.
v392  pins "p4.js writes nothing in G"; p4.js was split (v4.50) and the PLAYS sheet sets G.mode on purpose.
v398  pins the v4.25 HOME share link spot; HOME is new in v4.58.
v418dm  needs /home/claude/w2/engine.js (a one-off workspace).
v421  pins MUSIC default 35; it is 18 since v4.40 (owner).
v428  pins MENU as a yellow BACK in SETTINGS; v4.53 hid MENU on its own sheet (owner).
v431  pins rail labels EXHIB./EXHIBITION; renamed QUICK PLAY in v4.39.
lagspd  timing against a fixed baseline in this container: failed its first run in most full runs since v4.26 (noise, not a real slowdown). The performance budget moves to tests/perf.js (foundation #142).
v333  v5.33 (#304): the old game recorder (RECORD NEXT GAME, REC format) is gone; every game is recorded in the replay format (rpf.js). Covered by v533.
v334  v5.33 (#304): FLAG A PLAY in the old REC format; FEEDBACK now marks the play in the replay (v533 6).
v334b v5.33 (#304): the FEEDBACK button with the old recorder; v533 covers it on the replay.
v333  v5.33 (#304): SEND RECORDING (the old REC format); PLAY DATA and SEND THIS GAME send the replay (v533, walkpack online.py round trip).
sit   v5.37 (#310): v4.33 situation presets: the developer form under KICK OFF moved (SETTINGS > DEVELOPER) and the late-half timeout question was rescaled with the quarter in v4.42 (same reason as v360); situations are covered by scens.

v438home  v6.31 (#680): HOME's small row of v4.38; HOME was redrawn (v600home).
v458-home  v6.31 (#680): the parts of v458 on the old HOME, QUICK PLAY, GAME tab and CALL YOUR DEFENSE (v600home, v608lg, v656gs, v592def); the rest of v458 stays.
v562  v6.31 (#680): the CAMERA chip and FLIP FIELD on the field are gone (walk step 25, v660st).
v515cam  v6.37 (#691): RANKED's own camera (rkcam) and the HOW RANKED WORKS page it looked for are gone; the ranks and how it works are v603rk's.

/* ROUND 6 (1.5) CHANGES from 1.4: the same API, ctx and result shape; ADDITIVE result members only (`tag`, `tags`, `kneels`, and on a play `go` / the new play types 'spike' and 'kneel'). OUTSIDE the late-game cases below a drive draws exactly the same numbers in the same order as 1.4
   (every new term acts only inside its own window; a style at its defaults is unchanged bit for bit). (1) TWO-MINUTE DRILL: trailing, in the last drWindow of a half (P.drHalfQ quarters) or, down by P.drBig or more, in the last P.drGameQ quarters of the game: faster plays (drTime), more passes (drPass), deeper and riskier
   throws (drDepth, drInt), sideline catches that stop the clock (drSide), and a spike after a first down in the last P.spikeQ quarters (spikeP). (2) MILK THE CLOCK: leading in the last P.milkQ quarters of the game: fewer passes (milkPass) and a slower clock (milkT); and a KNEEL (a play of its own, ty 'kneel', -1 yard,
   P.tKneel seconds, no draw) when the downs left cannot give the other side the ball back (each of the other side's timeouts, ctx.timeouts.def, takes seconds off what the kneels cover). (3) FOURTH DOWN AND KICKS BY THE SITUATION: trailing in the last P.goLateQ quarters the offense kicks a field goal that ties or takes the lead and otherwise goes for it
   (any spot, distance up to goLateTg, moved by aggr); a field goal at the end of a half or when leading late; early in a game it takes the points instead of going for it unless aggr is P.earlyKickAggr or more; after a touchdown that leaves it down 2 late it tries for two (twoSmart). (4) STRONGER PERSONALITY: pass, depth and the tempo gap
   are read P.styleAmp (1.5) times as far from neutral (the clamps of the record stay: only the drive reads it bigger); passComp refitted (.14 to .08) so the five examples still score within about 2% of neutral. */
/* ROUND 5 (1.4) CHANGES from 1.3: the same API, ctx and result shape; NO member added or changed. (A) TUNE: the fit was redone against a clean reference (the v2.36 game's own old-roll drives, 360 games a cell, independent seeds): 66 fitted values (the 65 of 1.2/1.3 refitted, plus one new fitted
   term, stallS: the 3rd down of a drive's second series is stopped one yard short with that chance, so drives that make one first down punt on the sixth play more often, as the game's do), the targets of the round 5 prompt (points a drive, the 3-play share of punt drives, plays a drive by level, TD share by start group,
   late trailing plays, FG share of non-cut drives) and the late-game guards. (B) ZONE CARDS: the five zone rows of DC_T (c3, c2, t2, c4, c6) are the rows of def-tilt-v3.json (Design A, the table only); blitzBal re-balanced to .05 (blitzK stays .6). (C) PERSONALITY: one new SET term, passComp (yards of every play x (1 - passComp x pass),
   exactly 1 at pass 0), and the aggr 4th-down rule is graded (exactly the old rule at aggr .5, no random draw there). A default style still equals no style bit for bit (the selftest proves it inside this file). */
/* ROUND 4 (1.3) CHANGES from 1.2: the same API, ctx and result shape; ADDITIVE members only (the helpers styleDefault() and styleNormalize(rec), and on a touchdown the result members `try` and `tryGood`). NEUTRAL MEANS UNCHANGED:
   with no style, or a style at its defaults ({pass:0, depth:0, aggr:.5, two:0, tempo:1, hurry:0, blitz:0}, on offense and on defense), simDrive draws exactly the same numbers in the same order as 1.2 (every new term is multiplied by the
   style value, and the new random draws are made only when a style asks for them). The round-3 fit did not move (65 fitted values, unchanged). The new terms are SET, not fitted to the game (the game has no such styles), and tuned
   by the symmetric-pair balance (a style pair +d / -d scores the same on average). (1) depth: shifts the pass completion bands, their yards, the incompletion, interception and sack chances (depthB, depthY, depthInc, depthInt, depthSack).
   (2) hurry: scales the late-trailing clock factor, the late pass lean, the sack and the incompletion chance (hurryT, hurryPass, hurrySack, hurryInc). (3) two: after a touchdown the offense tries for two with chance two x a situation chart
   (twoP, twoBig, twoLate); result.try = 'xp' | 'two', result.tryGood; result.pts is 7 or 6 for an extra point as before, 8 or 6 for a two-point try. (4) blitz (the DEFENSE's style): with no call, moves the touchdown, field-goal and
   turnover factors along the zone to pressure family averages of the call table (blitzK, blitzPW) plus a small touchdown term that keeps a blitz-heavy defense from being a better one (blitzBal); a player call overrides it. */
/* ROUND 3 (1.2) CHANGES from 1.1: the same API, ctx and result shape; two ADDITIVE members on the returned object (tiltV2, tiltTable), nothing existing changed.
   (1) THE START SPOT: the real game's drives keep their length from a start at the middle of the field and shorten only near the goal. New terms: a cap on the start effect on the yard scale (fpYsCap), a start effect on the
   3rd / 4th down carry (cvS, cvCap), a longer field-goal range from a long start (fgStartK, fgStartS), more turnovers from inside the 25 (toLoK), a power on the far-start turnover factor (toFarP), a kick instead of a go-for-it from
   goMaxSpot on. (2) THE TURNOVER RAMP is a bent line through the 1st, 2nd and 3rd snap (toR0..toR3) and then straight to the full chance at toRN plays. (3) THREE-PLAY PUNT DRIVES: the 3rd down of a drive's first series is carried
   more often (cvF) and the carry reaches farther (cvTg). (4) the next spot after a turnover: toRet refitted. (5) THE CALL YOUR DEFENSE TILT (claude/pixel-pigskin-scheme-tilt-spec.md edits E1 to E3): the table DC_T for each scheme and style,
   the switch DC_TILT_V2 and the members LGD.tiltV2(on) and LGD.tiltTable(). 65 fitted values (51 in 1.1). */
/* ROUND 2 (1.1) CHANGES from 1.0: the same API, the same ctx and the same result shape. Refitted to 48,681 REAL opponent drives of the v2.29 game (the game's own contexts replayed) plus the round-1 table.
   New structure: (1) a turnover RAMP: the first snap of a drive has toR0 of the full turnover chance, rising in a line to the full chance after toRN plays (game drives have no first-snap turnover);
   (2) the field-goal range grows with the effective edge (fgDistE yards per edge unit); (3) the upgrade shift counts only toSh of its size toward the turnover chance; (4) the turnover chance falls for long
   starts (toFarS, toFarK); (5) a 3rd or 4th down play that fell short of a short distance is carried to the first down with chance cv3 / cv4 (fewer 3-and-outs, longer drives). 51 fitted values (39 in 1.0). */
/* lg-drive 1.3 (styles) [1.2 was round 3, 1.1 round 2, 1.0 the prototype]: the shared DRIVE SIMULATOR for Pixel Pigskin.
   Plain JavaScript. No S, G, DOM, localStorage, Math.random, Date or timers: the ONLY randomness is the `rng` you pass in (a function returning [0,1), for example the
   league engine's lgMulberry32 stream). The same ctx and the same rng sequence give the same plays on every device.
   The game's own opponent drive (simOpp + odApply + odCut) rolls the RESULT first and writes plays to fit it. This file does it the other way round: it draws the PLAYS
   (run or pass, yards, sacks, incompletions, turnovers, the kick decision on 4th down, the clock) and the result EMERGES. Named players are not credited.
   Interface (design note, section 3):
     1.7: ctx.snap(state) = a call for each down, ctx.tick(dt, state) = a timeout; without them nothing changes, draw for draw.
     simDrive(ctx, rng) -> { plays, result, kind, sub, pts, endSpot, endClock, nextSpot, next, time, stop, cut, stats }
     simGame(A, B, ctx, rng) -> { drives, score:[pa,pb], ot, stats }
   ctx (every number in yards and game seconds):
     offense, defense : {off, def, style}. A drive reads offense.off and defense.def (the unit strengths the game already uses; the CALLER decides whether they carry the
                        league edge or not). style = a team style record (below) or null = neutral (what the game plays today with no tendency).
     start            : the offense's start spot, yards from its own goal line (default 25).
     qLen             : seconds in one quarter (default 90).
     clockGame        : seconds left in the GAME (default 4 x qLen, the whole game). clockHalf (optional) = seconds left in the HALF; if absent it is
                        derived (first half: clockGame - 2 x qLen, second half: clockGame). The half and the game end are hard stops (v2.21 rule, below).
     diff             : offense score minus defense score.  home: 1 offense is the home team, -1 away, 0 neutral (true/false also accepted).
     ot               : true = overtime, no clock limit.  timeouts: {off, def} timeouts left, 0 = the option is off (only off's is used, see P.toUse).
     tilt             : {k, sh, call}. k = difficulty levels (level - 5), sh = the upgrade shift (levels, negative = relief; the game's upShift()), call = the CALL YOUR DEFENSE
                        tilt {id:'c3'|... or family:'Z'|'M'|'P'|'B'|'V', style:'PASS'|'RUN'}. All optional.
     driveStyle       : 'PASS' | 'RUN' | null, the style of THIS drive when there is no call (with a call, call.style is used).
     down, toGo       : optional, the down and distance the drive starts with (default 1st and 10, or goal to go). Used by the tests (4th and goal).
     keepPlays        : false = do not build the plays list (faster; the counts and the result are the same, the draws are the same).
   THE v2.21 STOP RULE, as the simulator's own rule: the half and the game end are hard stops. A play that STARTS with time left is played. If it is the drive's last play
   (a touchdown, a kick, a turnover, a loss on downs) the drive counts and its clock cost is capped at the time left; if it is not the last play and it reaches the stop the drive
   is CUT there: nothing is scored, kind/sub 'cut', time = exactly the time left (stop = the clock value it ends on: the halftime line or 0). A drive that starts with 0 seconds
   left has no plays and is cut. The quarter lines (1st/2nd and 3rd/4th) are not stops: the clock HOLDS there (a play that would cross one ends on it).
   TEAM STYLE record (team-style spec, section 2): {v, pass, tend, depth, aggr, two, tempo, hurry, blitz}. A drive reads offense.style: pass = offset on the pass chance (-.4..+.4, 0 neutral), depth = -1 short and quick .. +1 deep (0),
   aggr = 0..1 4th-down aggression (.5), two = 0..1 habit of going for two after a touchdown (0), tempo = clock multiplier .5..1.5 (1), hurry = 0..1 extra hurry-up when trailing late (0); and defense.style: blitz = -1 coverage-heavy
   .. +1 blitz-heavy (0; ignored when a call exists in tilt.call). `tend` (CALL YOUR DEFENSE's drive-style chance) is not read here: the game turns it into ctx.driveStyle. styleFor(team) builds one from the SAME hash the game uses for
   dcTend: pass-heavy / balanced / run-heavy = pass +.06 / 0 / -.06 (the average effect of the game's dcPickStyle tendency .7/.5/.3). Helpers: styleDefault() the default record, styleNormalize(rec) fill + clamp + freeze.
   Result members added in 1.3: on a touchdown `try` ('xp' or 'two') and `tryGood` (true when the try scored); pts is 6 + the try's points (7, 6, 8). */
const LGD=(function(){
'use strict';
const VERSION='lg-drive 1.8 (coach)';

/* ===================== PARAMETERS: every number the simulator uses is here ===================== */
const P={
 /* --- strengths to an "effective edge" (edge units: off - def; the game's TD chance moves about .052 a unit) --- */
 kEq:0.65834,        /* difficulty levels -> edge units. FITTED (starts at .62, derived from simOpp's coefficients: pTD .03/.052=.58, pFG .006/.008=.75, pTO .008/.012=.67, yards .02/.035=.57) */
 shEq:0.54558,       /* upgrade / relief levels -> edge units. FITTED (starts at .58: simOpp puts the shift only in pTD, .03/.052) */
 homeEq:0.45946,     /* home flag -> edge units. FITTED (starts at .48: simOpp's +-.025 pTD / .052) */
 lateTrailEq:0.67831, /* the late-trail bonus in edge units. FITTED (starts at 1.15 = the game's .06 pTD / .052; lower here because the two-minute drill also changes the plays) */
 edgeMax:12,     /* the edge is clamped to +-this so absurd inputs cannot break a probability */
 /* --- play calling (copied from od.js odPassP; the constants are the game's) --- */
 passBase:0.5279, passStyle:.15, passLateTrail:0.05701, passLateLead:0.09606, /* passLateTrail and passLateLead FITTED (the game uses .2 and .2) */  pass3rdLong:0.2727, passShortYd:-0.2316, passMin:.12, passMax:.92,
 lateQ:1.2,      /* "late" = at most this many quarters left in the game (the game's late flag, G.clock <= qLen*1.2) */
 tempoTrail:0.76087, tempoLead:1.33745, /* clock multipliers when trailing / leading in the last lateQ quarters. FITTED (the game uses .8 and 1.3) */
 /* --- run: [chance, low, high] yard bands (integer uniform), as od.js; a positive gain is multiplied by the yard scale --- */
 runMix:[[0.04,-2,0],[0.7630535240843384,1,5],[0.1684730946517726,6,11],[0.028473381263888976,12,28]],
 /* --- pass: sack chance, interception chance, incompletion chance (each moves with the effective edge), then completion yard bands --- */
 sack0:0.06952, sackE:-0.00587, inc0:0.28355, incE:-0.01139, int0:0.06201,
 passMix:[[0.5681016815156767,2,8],[0.2786620044655544,9,17],[0.15323631401876894,18,40]],
 /* --- yard scale, as the game's ys = clamp(1 + edge*.035 + ..) --- */
 ys0:1.06082, ysE:0.02709, ysMin:.75, ysMax:1.35, runYs:1.09864, passYs:1.07585,
 fpYsCap:10, /* round 3: the start effect on the yard scale above the 25 stops growing after this many yards (a 75 = no cap, as 1.1). FITTED */
 fpYsLo:0, fpYsHi:0.00294, /* the start spot's effect on the yard scale, per yard below / above the 25 (the game's start-spot rule: a good start is worth more than a bad one costs) */
 /* --- turnovers: a pass attempt is intercepted with int0, a run / completion / sack is fumbled away with fum0; both are scaled by exp(-toE * edge) and the call's TO factor --- */
 fgLastQ:.075, lastQ:.28, /* #781 (Check, Dec 29), in quarters. fgLastQ: no time for another play: a field goal on ANY down at the end of a half, or tied / behind by up to 3 at the end of the game. lastQ: behind and it will not see the ball again (three kneels and a punt take as long): on 4th down it never punts, whatever the distance, and never kicks when a field goal is not enough. 0 = off */
 fumOn:0,   /* #775 (owner, Dec 29: 'no more fumbles'): 0 = a lost fumble's dice are still drawn, but the play simply counts; 1 = fumbles as before. FUM_ON (p2.js) is the same switch for the plays on the field */
 fum0:0.00781, toE:0.13182, intDepth:[0,2],
 toR0:0, toR1:0.14825, toR2:0.54062, toR3:0.70807, toRN:8, /* the turnover RAMP. Round 2 had a straight line from toR0 (first snap) to the full chance at toRN plays. Round 3: a bent line through the share of the full chance at 0, 1, 2 and 3 plays so far (toR0, toR1, toR2, toR3), then a straight line up to the full chance at toRN plays (toRN 3 or less = full at 3). The game's own drives have almost no turnover on the first two snaps and then turn the ball over more and more often as they run. FITTED */    /* round 2: a turnover ramp. The first snap of a drive is a small fraction (toR0) of the full turnover chance, rising in a straight line to the full chance after toRN plays (the game's own drives have no turnover on the first snap and few on the second). FITTED */
 fgDistE:1.96412,           /* round 2: the longest field goal grows by this many yards per unit of effective edge, so good offenses kick from farther (the game's FG share rises with level). FITTED */
 toSh:0.73943,  /* round 2: how much of the upgrade shift (tilt.sh) counts toward the turnover chance (0 = none, 1 = all, as 1.0). The game's own turnover share does not fall as the player's upgrades rise. FITTED */
 toLoK:0.97365, /* round 3: a start inside the offense's own 25 raises the turnover chance by toLoK x (25 - start) / 25 (a drive from its own goal line gives the ball away more). FITTED */
 toFarP:0.55621, /* round 3: the far-start factor is raised to this power (1 = the straight line of 1.1; above 1 the chance falls away faster past the knee). FITTED */
 toFarS:49, toFarK:0,  /* round 2: the game's own drives from a long start (about the opponent 40 and beyond) rarely or never turn the ball over: the turnover chance is scaled by max(0, 1 - toFarK x (start - toFarS)). FITTED */
 cvCap:27.99577, /* the start effect on the carry stops growing at this many yards past the 25 (round 3). FITTED */
 stallS:0.66222, /* round 5 (1.4a): the 3rd down of a drive's SECOND series (the sixth play of a drive that made its first first down on the third play) that would have made the distance is stopped one yard short with this chance (the game's drives that make one first down mostly punt on the sixth play, the plain yard draws let them go on). FITTED */
 cvF:0.17705, /* round 3: the 3rd down of a drive's FIRST series (the third play of the drive) is carried to the first down with this extra chance at any distance (the game's drives are three-and-out less often than the plain yard draws give, but only at the start of a drive). FITTED */
 cvS:2.09514, /* round 3: the carry chance (cv3, cv4) is multiplied by exp(cvS x (start - 25) / 30): a long start carries more often, a deep start less (the game's drives from the middle of the field keep going, its drives from their own goal line do not). FITTED */
 cv3:0.06335, cv4:0.10578, cvTg:12, /* round 2: a 3rd (cv3) or 4th (cv4) down play that fell short of the distance (distance cvTg or less, not a sack or turnover) is carried to the first down with this chance: fewer 3-and-outs and longer drives at the same yards a play. FITTED */
 toDeep:0.55104,      /* turnovers are most likely early in a drive: the chance is scaled by exp(-toDeep x yards gained / 30). The game's own rolled turnover happens about 22 yards past the start whatever the start; this keeps that */
 /* --- the clock: seconds of game time per play (the play plus the 3 s run-off, or the stopped clock), at qLen 90; scaled by qLen/90 and a +-tJit jitter --- */
 tRun:4.93645, tComp:5.08153, tInc:0.95645, tSack:8.85342, tInt:3.9681, tKick:2.67068, tJit:0.26104,
 /* --- 4th down --- */
 fgDistMax:51.83526,   /* the longest field goal attempted: distance = yards to goal + 17. FITTED */
 fgStartK:0.59309, fgStartS:42.00709, /* round 3: from a start past fgStartS the longest field goal grows by fgStartK yards per yard of start (the game's drives from the opponent's half almost never punt). FITTED */
 fgP0:0.98444, fgSlope:0.01138, fgD0:27.59498, fgMin:.3,  /* FITTED fgP0, fgSlope (fgSlope sits on its limit of .012: the game's made chance does not fall with distance). Made chance = clamp(fgP0 - fgSlope * max(0, dist - fgD0), fgMin, .99) */
 goMaxSpot:88.42871, /* round 3: from this spot on (yards from the offense's goal line) the offense kicks the field goal instead of going for it on 4th down (100 = never, as 1.1). FITTED */
 goTg:2.36806, goTgAggr:2, goSpotMin:50.85175, /* FITTED goTg, goSpotMin. Go for it on 4th and <= goTg + goTgAggr*(aggr-.5)*2 yards from this spot or beyond (own half: never) */
 desperate:0,   /* trailing late (diff<0) with this many seconds or fewer left until the stop: go for it on 4th down, never punt. FITTED to 0 = OFF: the real game never does this, and any value above 0 moved the late rows away from it */
 puntLo:34, puntHi:46, puntRet:8, puntNextMax:60, tbNext:20, /* punt: gross distance uniform, return 0..puntRet yards, touchback puts the ball on tbNext */
 toRet:22.60942, toNextMin:5, toNextMax:80,  /* a turnover: the other team starts at 100 - spot + 0..toRet */
 fgmAdd:7, fgmNextMin:20, fgmNextMax:70, /* a missed field goal: the other team starts at 100 - min(spot,85) + fgmAdd */
 downsNextMax:95, /* a loss on downs: the other team starts at 100 - spot */
 xp:.93,         /* a touchdown is worth 7 with this chance, else 6 (as simOpp) */
 /* --- the CALL YOUR DEFENSE tilt: factors [pTD, pFG, pTO] by family and style (copied from dc.js DC_F, DC_C4RUN, DC_PV_*) turned into play-level effects --- */
 callTdEq:6.07857,  /* a TD factor f -> edge units: (f-1) x callTdEq (the game's TD chance is about .32, so .32/.052) */
 callFgRange:17.64623, /* a field-goal factor f -> the field-goal range moves (f-1) x callFgRange yards */
 /* --- the game --- */
 kickSpot:25, maxPlays:26, otMaxDrives:12, otPoss:5, /* 1.6 otPoss: the most possessions in a regular-season overtime (both teams get one, then sudden death); 0 = the old rule (a level score stands) */ toUse:.5, /* toUse: chance the trailing offense (timeouts > 0, late) stops the clock after a play: no run-off that play */
 timeoutSave:2.5, /* seconds saved by a timeout after a play */
 /* --- ROUND 4 (1.3) STYLE TERMS. SET by hand and balanced by simulation (symmetric pairs score the same), not fitted to the game. Each is multiplied by the style value (0 at the default), so a neutral style adds exactly zero. --- */
 depthB:[-0.25,0,0.25],   /* depth: the weight of pass completion band i (2-8, 9-17, 18-40 yards) is multiplied by exp(depthB[i] x depth) and the three weights are put back to a sum of 1 (deep: more 18-40 completions, fewer 2-8) */
 depthY:0.055,    /* depth: the yards of a completion are multiplied by exp(depthY x depth) (deep: farther inside each band) */
 depthInc:0.06, /* depth: the incompletion chance moves by depthInc x depth (deep: fewer completions) */
 depthInt:0.15, /* depth: the interception chance is multiplied by 1 + depthInt x depth (deep throws are picked off more) */
 depthSack:0.006, /* depth: the sack chance moves by depthSack x depth (a deep pass takes longer to develop) */
 hurryT:0.3,    /* hurry: the late-trailing clock factor tempoTrail is multiplied by 1 - hurryT x hurry (faster clock) */
 hurryPass:0.12, /* hurry: the late-trailing pass chance gets + hurryPass x hurry (the game's own late-trailing lean is .2; passLateTrail is fitted to 0 in 1.2) */
 hurrySack:0.01, /* hurry: the sack chance when trailing late moves by hurrySack x hurry (rushed blocking) */
 hurryInc:0.03,  /* hurry: the incompletion chance when trailing late moves by hurryInc x hurry (rushed and thrown-away passes; they stop the clock) */
 twoP:0.47,     /* two: the chance a two-point try is good (the league's recent rate is 47 to 50 percent; 2 x .47 = .94 points against .93 for the extra point, so the average points stay put) */
 twoBig:14,     /* two: no try for two when the offense leads by this many points or more AFTER the touchdown, before the try (two scores and more: leading big, zero) */
 twoLate:1.5,   /* two: trailing late (still behind after the touchdown, at most lateQ quarters left): the chance is multiplied by this (capped at 1) */
 blitzK:0.6,    /* blitz: at blitz +1 (-1) the touchdown, field-goal and turnover factors move by blitzK x (pressure family average - zone family average) toward the pressure (zone) side: 60 percent of the spread */
 blitzBal:0.05, /* blitz: added to the touchdown factor per unit of blitz (more big plays allowed when it rises). The family averages alone make blitz +1 a 5 percent better defense and -1 a 5 percent worse one (the pressure cards win turnovers and give the touchdown back only against the pass); .06 makes both sides score the same as neutral on average, so a blitz-heavy defense is a different defense, not a better one. 0 = the pure family recipe. */
 blitzPW:0.55,  /* blitz: with no drive style, the pass rows get this weight and the run rows 1 - blitzPW when the family averages are taken (the neutral pass chance) */
 /* --- ROUND 6 (1.5): the late game and stronger personalities. SET by hand, checked by the quick run of claude/pixel-pigskin-lg-drive-15-note.md. Windows are in quarters (x qLen seconds): the game's quarter is 90 s of game time, so the real 2:00 of a half is about 0.5 quarter here. --- */
 cHurryQ:.45, cHurrySpot:30, cKneelQ:.14, cOneQ:.5, cThrowQ:.17, /* 1.8 COACH. cHurryQ, cHurrySpot: tied late (or before the half) he plays fast from this spot on. cKneelQ: deep in his own half with this little left in the half he takes a knee. cOneQ: more than this left in the game and one score behind, he still trusts his defense */
 styleAmp:1.5, /* pass, depth and the tempo deviation are read this many times as far from neutral (a default style stays exactly neutral) */
 drHalfQ:0.5, drGameQ:1.0, drBig:9, /* the two-minute drill: trailing in the last drHalfQ quarters of a half, or down by drBig or more in the last drGameQ quarters of the game */
 drPass:0.12, drTime:0.88, drSide:0.25, drSideT:2.0, drDepth:0.2, drInt:1.25, drHurryShare:0.6, /* more passes, clock per play x drTime, a sideline catch (chance drSide) takes only drSideT seconds, deeper throws, interceptions x drInt */
 spikeQ:0.22, spikeP:0.45, tSpike:1.4, /* a spike after a first down when at most spikeQ quarters are left in the half (chance spikeP), tSpike seconds, one down */
 milkQ:1.0, milkPass:0.14, milkT:1.18, /* leading in the last milkQ quarters of the game: pass chance - milkPass, clock per play x milkT */
 tKneel:4.6, kneelTO:3.0, /* a kneel takes tKneel seconds (x qLen/90); each timeout the other side has left takes kneelTO seconds off what the kneels can cover */
 goLateQ:0.8, goLateTg:8, goLateAggr:8, eohQ:0.3, tieFgQ:0.3, earlyKickAggr:0.65, earlyKickDist:38, /* 4th down: trailing in the last goLateQ quarters: kick the tie or lead, else go for it up to goLateTg yards (+ goLateAggr x (aggr-.5) x 2); a field goal in the last eohQ quarters of a half; the tying field goal (down 3) only in the last tieFgQ quarters, so the late game does not end in a tie more often; early: kick unless aggr >= earlyKickAggr */
 twoSmart:0.75, /* down 2 after a touchdown, late: the chance of the try for two is at least this */
 passComp:0.08,   /* round 5 (1.4), SET by hand: the yards of every play are multiplied by (1 - passComp x style.pass), so a run-heavy team (pass < 0) gains a little a snap and a pass-heavy one (pass > 0) gives a little back; at pass 0 the factor is exactly 1 (neutral unchanged). Set so that the five examples and the pass pair score within +-2.5% of neutral. */
};
/* the parameters that were FITTED to the step 1 table (the rest are copied from the game or derived; see their comments) */
const P_FITTED=["stallS", "callFgRange", "callTdEq", "desperate", "fgDistMax", "fgP0", "fgSlope", "fpYsHi", "fpYsLo", "fum0", "goSpotMin", "goTg", "homeEq", "inc0", "incE", "int0", "intDepth", "kEq", "lateTrailEq", "passLateLead", "passLateTrail", "passMix", "passYs", "runMix", "runYs", "sack0", "sackE", "shEq", "tComp", "tInc", "tInt", "tKick", "tRun", "tSack", "tempoLead", "tempoTrail", "toDeep", "toE", "toR0", "toRN", "fgDistE", "toSh", "toFarS", "toFarK", "cv3", "cv4", "passBase", "pass3rdLong", "passShortYd", "tJit", "ys0", "ysE", "fpYsCap", "toR1", "toR2", "toR3", "toFarP", "cvS", "cvCap", "goMaxSpot", "cvF", "fgStartK", "fgStartS", "toLoK", "cvTg", "toRet"];
const DC_FAM={c3:'Z',c2:'Z',t2:'Z',c4:'Z',c6:'Z',c1:'M',c2m:'M',c0:'P',b1:'P',fz:'P',six:'P',sb:'P',bear:'B',pv:'V'};
const DC_F={Z:{PASS:[.95,1,1],RUN:[1.12,1,1]},M:{PASS:[.90,1,1.15],RUN:[1.10,1,.95]},P:{PASS:[1.10,.90,1.45],RUN:[.88,1,1.15]},B:{PASS:[1.07,1,1],RUN:[.85,1,1.20]}};
const DC_C4RUN=[1.18,1,1],DC_PV_LATE=[.60,1.40,.90],DC_PV_EARLY=[1.30,1.10,.80];
/* v2.34 CALL YOUR DEFENSE round 2: factors [pTD, pFG, pTO] for EACH scheme and drive style (claude/pixel-pigskin-scheme-tilt-spec.md). The family table DC_F stays: it is the exact v2.33 behavior when DC_TILT_V2 is false. PREVENT (pv) keeps DC_PV_*. */
const DC_T={
 c3:{PASS:[.76,1.46,1],RUN:[1.22,1.3,1.01]},
 c2:{PASS:[.8,1.52,1.03],RUN:[1.16,1.34,1]},
 t2:{PASS:[.68,1.5,1.02],RUN:[1.3,1.3,1]},
 c4:{PASS:[.64,1.5,.98],RUN:[1.35,1.28,.97]},
 c6:{PASS:[.72,1.48,.99],RUN:[1.26,1.32,1]},
 c1:{PASS:[.94,.97,1.19],RUN:[1.07,1,.97]},
 c2m:{PASS:[.86,1.03,1.11],RUN:[1.13,1,.93]},
 c0:{PASS:[1.17,.84,1.62],RUN:[.83,.97,1.21]},
 b1:{PASS:[1.04,.91,1.42],RUN:[.94,1,1.15]},
 fz:{PASS:[1.09,.95,1.34],RUN:[.88,1.01,1.11]},
 six:{PASS:[1.13,.88,1.52],RUN:[.85,1,1.17]},
 sb:{PASS:[1.07,.92,1.35],RUN:[.9,1.02,1.11]},
 bear:{PASS:[1.07,1,1],RUN:[.85,1,1.2]}};
let DC_TILT_V2=true; /* false = the v2.33 family table, exactly (the proof switch; tests flip it through __pp.tiltV2) */

/* ===================== small helpers ===================== */
const num=(x,d)=>typeof x==='number'&&x===x&&x!==Infinity&&x!==-Infinity?x:d;
const clamp=(v,a,b)=>v<a?a:v>b?b:v;
const sgn=h=>h===true?1:h===false?-1:typeof h==='number'&&h===h?(h>0?1:h<0?-1:0):0;
/* the game's dcHash (FNV-1a then a murmur finish), exactly as dc.js */
function dcHash(s){let h=2166136261>>>0;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
 h^=h>>>16;h=Math.imul(h,2246822507)>>>0;h^=h>>>13;h=Math.imul(h,3266489909)>>>0;h^=h>>>16;return h>>>0}
const dcTend=o=>dcHash('dc'+(o&&o.id!=null?'i'+o.id:'n'+((o&&o.name)||'')))%3; /* 0 pass-heavy, 1 balanced, 2 run-heavy: the game's dcTend */
const NEUTRAL={pass:0,aggr:.5,tempo:1,blitz:0,two:0};
function styleFor(team){const t=dcTend(team);return{pass:[.06,0,-.06][t],aggr:.5,tempo:1,blitz:0,two:0}}
const NEUTRAL_IN=Object.freeze({pass:0,aggr:.5,tempo:1,blitz:0,two:0,depth:0,hurry:0}); /* what a drive reads when there is no style (NEUTRAL, the exported one, stays as 1.2 had it) */
function normStyle(s){if(!s||typeof s!=='object')return NEUTRAL_IN;
 return{pass:clamp(num(s.pass,0),-.4,.4),aggr:clamp(num(s.aggr,.5),0,1),tempo:clamp(num(s.tempo,1),.5,1.5),blitz:clamp(num(s.blitz,0),-1,1),two:clamp(num(s.two,0),0,1),depth:clamp(num(s.depth,0),-1,1),hurry:clamp(num(s.hurry,0),0,1)}}
/* 1.5: the drive reads pass, depth and the tempo gap P.styleAmp times as far from neutral (neutral stays exactly neutral) */
function ampStyle(s){const A=P.styleAmp;if(A===1||(s.pass===0&&s.depth===0&&s.tempo===1))return s;
 return{pass:clamp(s.pass*A,-.6,.6),aggr:s.aggr,tempo:clamp(1+(s.tempo-1)*A,.35,1.75),blitz:s.blitz,two:s.two,depth:clamp(s.depth*A,-1.5,1.5),hurry:s.hurry}}
/* the team style RECORD of the spec (section 2): default, and fill + clamp + freeze */
function styleDefault(){return{v:1,pass:0,tend:'hash',depth:0,aggr:.5,two:0,tempo:1,hurry:0,blitz:0}}
function styleNormalize(r){
 if(r==null||typeof r!=='object')return null;
 const tn=typeof r.tend==='number'&&r.tend===r.tend&&r.tend!==Infinity&&r.tend!==-Infinity?clamp(r.tend,.1,.9):'hash';
 return Object.freeze({v:1,pass:clamp(num(r.pass,0),-.4,.4),tend:tn,depth:clamp(num(r.depth,0),-1,1),aggr:clamp(num(r.aggr,.5),0,1),two:clamp(num(r.two,0),0,1),
  tempo:clamp(num(r.tempo,1),.5,1.5),hurry:clamp(num(r.hurry,0),0,1),blitz:clamp(num(r.blitz,0),-1,1)})}
/* the DEFENSE's blitz habit as factors [pTD, pFG, pTO] (used only when there is no call): 1 + blitz x blitzK x (pressure family average - zone family average), taken from the same table the calls use
   (DC_T, the cards of the zone family c3 c2 t2 c4 c6 and of the pressure family c0 b1 fz six sb; with the switch OFF the family numbers DC_F). A drive style PASS or RUN picks that row; with none the rows are mixed blitzPW to 1 - blitzPW. */
const DC_ZONE=['c3','c2','t2','c4','c6'],DC_PRESS=['c0','b1','fz','six','sb'];
function famAvg(ids,sty,c){if(!DC_TILT_V2){const t=DC_F[DC_FAM[ids[0]]];return t[sty][c]}let a=0;for(const id of ids)a+=DC_T[id][sty][c];return a/ids.length}
function blitzFactors(b,dsty){
 const pw=dsty==='PASS'?1:dsty==='RUN'?0:P.blitzPW,out=[1,1,1];
 for(let c=0;c<3;c++){
  const pr=pw*famAvg(DC_PRESS,'PASS',c)+(1-pw)*famAvg(DC_PRESS,'RUN',c),zo=pw*famAvg(DC_ZONE,'PASS',c)+(1-pw)*famAvg(DC_ZONE,'RUN',c);
  out[c]=1+b*P.blitzK*(pr-zo)+(c===0?b*P.blitzBal:0)}
 return out}
function callFactors(call,lateTrail){
 if(!call||typeof call!=='object')return null;
 const fam=call.family||DC_FAM[call.id];if(!fam)return null;
 if(fam==='V')return lateTrail?DC_PV_LATE:DC_PV_EARLY;
 if(DC_TILT_V2){const s=DC_T[call.id];if(s)return s[call.style]||s.PASS}
 if(call.id==='c4'&&call.style==='RUN')return DC_C4RUN;
 const t=DC_F[fam];return t?(t[call.style]||t.PASS):null}
/* ROUND 7 (1.7, #578): A CALL FOR EACH DOWN. What a defense does to ONE play, by scheme id, else by family. SET by hand and balanced by simulation (tests/v593dd.js): the same zone or man call on every down
   gives about as many points as no call; the same pressure, bear or prevent call on every down gives more. Not used unless ctx.snap is given: today's table (DC_T) is made for a whole drive and is wrong for a single down.
   run = the yards of a run that gains x this; stuff = the chance a run is stopped for -1 to 1; sack, inc = added to those chances; int = the interception chance x this;
   deep = the weight of the 18-40 yard completions x this (a third of it goes to the 9-17 yard ones). lean = what the offense adds to its pass chance after three calls of the same family in a row. */
const DN_F={Z:{run:1.16,stuff:0,sack:0,int:1.1,inc:0,deep:.45},M:{run:1.02,stuff:0,sack:0,int:1,inc:.03,deep:1.15},P:{run:1.1,stuff:.06,sack:.03,int:1.2,inc:0,deep:2.1},B:{run:.85,stuff:.26,sack:-.01,int:.85,inc:-.07,deep:1.35},V:{run:1.32,stuff:0,sack:-.02,int:.9,inc:-.04,deep:.04}};
const DN_T={
 c2:{run:1.15,deep:.55,inc:.004},c3:{run:1.1,deep:.58,int:1.05},t2:{run:1.2,deep:.45,inc:.012},c4:{run:1.27,deep:.32},c6:{run:1.22,deep:.36},under:{run:1.07,deep:.76},drop8:{run:1.28,deep:.3,inc:.045,sack:-.03},
 c2m:{run:1.12,deep:.72,inc:.022},'2mrat':{run:1.14,deep:.78,inc:.03,sack:-.005},
 c0:{stuff:.09,sack:.05,int:1.3,deep:2.9},b1:{stuff:.05,sack:.025,deep:1.75},fz:{stuff:.05,sack:.028,int:1.35,deep:1.95},six:{stuff:.08,sack:.04,deep:2.35},sb:{stuff:.06,sack:.032,deep:2.05},
 creep:{run:1.08,stuff:.03,sack:.012,int:1.2,deep:1.75},gl62:{run:.78,stuff:.33,inc:-.1,deep:1.7}};
const DN_LEAN={Z:-.12,M:0,P:.08,B:.18,V:-.2};
function downEffect(id,fam){const f=fam||DC_FAM[id],b=DN_F[f];return b?Object.assign({},b,DN_T[id]||null):null}
/* the families called so far in this drive -> the lean of the next play */
function downLean(fams){const n=fams.length;return n>=3&&fams[n-1]===fams[n-2]&&fams[n-1]===fams[n-3]?DN_LEAN[fams[n-1]]||0:0}
const dnMix=(w,k)=>{const a=w[0][0],b=w[1][0]*(1+(k-1)*.35),c=w[2][0]*k,q=a+b+c;return[[a/q,w[0][1],w[0][2]],[b/q,w[1][1],w[1][2]],[c/q,w[2][1],w[2][2]]]};
const pickMix=(mix,rng)=>{let r=rng(),i=0;for(;i<mix.length-1;i++){if(r<mix[i][0])break;r-=mix[i][0]}const b=mix[i];return b[1]+Math.floor(rng()*(b[2]-b[1]+1))};

/* 1.8: GOING FOR TWO. d = his lead after the touchdown, before the try. Late (the last 1.2 quarters) only where two points change what the next score is worth:
   down 2 ties; down 5 makes it a field goal; down 10 makes it one score; up 1 makes it a field goal to tie; up 5 makes it a touchdown to tie; up 12 makes it two touchdowns. With no time left only down 2 matters. */
function twoWant(d,clock,qLen){if(clock>P.lateQ*qLen)return false;return d===-2||(clock>0&&(d===-10||d===-5||d===1||d===5||d===12))}

/* ===================== one drive ===================== */
function simDrive(ctx,rng){
 ctx=ctx&&typeof ctx==='object'?ctx:{};
 const of=ctx.offense||{},df=ctx.defense||{},tl=ctx.tilt||{};
 const qLen=clamp(num(ctx.qLen,90),1,10000),qs=qLen/90;
 const ot=!!ctx.ot,start=clamp(Math.round(num(ctx.start,25)),1,99);
 const clockGame=Math.max(0,num(ctx.clockGame,4*qLen));
 let left=Infinity;if(!ot){const ch=num(ctx.clockHalf,NaN);left=Math.max(0,ch===ch?ch:(clockGame>2*qLen?clockGame-2*qLen:clockGame))}
 const diff=num(ctx.diff,0),home=sgn(ctx.home),CO=ctx.coach&&typeof ctx.coach==='object'?ctx.coach:{}; /* 1.8: the COACH rules, each with its own switch (fourth, two, hurry); absent = 1.7 exactly */
 const sty=ampStyle(normStyle(of.style)),bl=df.style&&typeof df.style==='object'?clamp(num(df.style.blitz,0),-1,1):0; /* bl: the defense's blitz habit (read only when there is no call) */
 const k=num(tl.k,0),sh=num(tl.sh!=null?tl.sh:tl.shift,0);
 const late=!ot&&clockGame<=P.lateQ*qLen,trail=diff<0,lead=diff>0;
 const dsty=(tl.call&&tl.call.style)||ctx.driveStyle||null;
 const cf=tl.call?callFactors(tl.call,late&&trail):(bl!==0?blitzFactors(bl,dsty):null);
 const fTD=cf?cf[0]:1,fFG=cf?cf[1]:1,fTO=cf?cf[2]:1;
 let e=clamp(num(of.off,4)-num(df.def,4),-P.edgeMax,P.edgeMax)+P.kEq*k+P.shEq*sh+P.homeEq*home+(late&&trail?P.lateTrailEq:0)+P.callTdEq*(fTD-1);
 e=clamp(e,-P.edgeMax*2,P.edgeMax*2);
 const ys=clamp(clamp(P.ys0+P.ysE*e,P.ysMin,P.ysMax)*(1+(start>25?P.fpYsHi*Math.min(start-25,P.fpYsCap):P.fpYsLo*(start-25)))*(1-P.passComp*sty.pass),.5,2),toM=Math.exp(-P.toE*(e-(1-P.toSh)*P.shEq*sh))*fTO;
 const hu=late&&trail?sty.hurry:0; /* the hurry-up only counts when trailing late */
 const sack=clamp(P.sack0+P.sackE*e+P.depthSack*sty.depth+P.hurrySack*hu,.01,.2),inc=clamp(P.inc0+P.incE*e+P.depthInc*sty.depth+P.hurryInc*hu,.08,.6),pint=clamp(P.int0*toM*(1+P.depthInt*sty.depth),0,.2),pfum=clamp(P.fum0*toM,0,.2);
 const dMix=sty.depth===0?P.passMix:depthMix(sty.depth),dYm=sty.depth===0?1:Math.exp(P.depthY*sty.depth);
 /* 1.5: the same terms for a play in the two-minute drill (deeper, a full hurry, more interceptions) */
 const lam=1-P.drHurryShare*hu,dDepth=clamp(sty.depth+P.drDepth*lam,-1.5,1.5),sackD=clamp(P.sack0+P.sackE*e+P.depthSack*dDepth+P.hurrySack*hu,.01,.2),incD=clamp(P.inc0+P.incE*e+P.depthInc*dDepth+P.hurryInc*hu,.08,.6),pintD=clamp(P.int0*toM*(1+P.depthInt*dDepth)*(1+(P.drInt-1)*lam),0,.25),tmD=1-(1-P.drTime)*lam,dMixD=depthMix(dDepth),dYmD=Math.exp(P.depthY*dDepth);
 const fgMax=P.fgDistMax+P.fgDistE*e+P.callFgRange*(fFG-1)+P.fgStartK*Math.max(0,start-P.fgStartS);
 const tempo=sty.tempo*(late&&lead?P.tempoLead:late&&trail?P.tempoTrail*(1-P.hurryT*sty.hurry):1),tScale=qs*tempo;
 const passOff=P.passBase+sty.pass+(dsty==='PASS'?P.passStyle:dsty==='RUN'?-P.passStyle:0)+(late&&trail?P.passLateTrail+P.hurryPass*sty.hurry:0)-(late&&lead?P.passLateLead:0);
 const cvM=Math.exp(P.cvS*(start>25?Math.min(start-25,P.cvCap):start-25)/30);
 const rampM=n=>n<=0?P.toR0:n===1?P.toR1:n===2?P.toR2:n===3?P.toR3:n>=P.toRN?1:P.toR3+(1-P.toR3)*(n-3)/(P.toRN-3);
 const keep=ctx.keepPlays!==false,plays=keep?[]:null;
 const tos=ctx.timeouts&&typeof ctx.timeouts==='object'?num(ctx.timeouts.off,0):0;let toLeft=tos>0?Math.floor(tos):0;
 let spot=start,down=clamp(Math.round(num(ctx.down,1)),1,4),tg=clamp(Math.round(num(ctx.toGo,Math.min(10,100-spot))),1,Math.max(1,100-spot)),t=0,np=0,yd0=start;
 let sub=null,pts=0,next=P.kickSpot,tryK=null,tryG=null,justFD=false,stood=false,kneels=0,nDrill=0,nMilk=0,wentFor=0,fgWhy=null;
 const jit=()=>1+P.tJit*(2*rng()-1);
 if(left<=0){return finish('cut',0)}
 function secs(base,m){m=m||1; /* the time a play takes: base x qLen/90 x tempo x jitter; the clock holds on the quarter lines (not the half line, which is the stop) */
  let d=base*tScale*m*jit();
  if(!ot){const g=clockGame-t;for(const L of[3*qLen,qLen]){if(g>L&&g-d<L){d=g-L;break}}}
  return d}
 function rec(dn,tg0,sp,ty,res,y,dt,fd,td){if(keep){const o={dn,tg:tg0,sp,ty,res,y,t:+dt.toFixed(2),fd:!!fd,td:!!td};if(dn===4&&(ty==='run'||ty==='pass'))o.go=true;plays.push(o)}}
 function finish(s){
  sub=s;const timeUsed=Math.min(t,left);
  const kind=s==='td'?'td':s==='fg'?'fg':s==='to'?'to':s==='cut'?'cut':'pt';
  const endSpot=clamp(Math.round(spot),0,100),yd=Math.max(0,Math.min(spot,100)-yd0);
  const nx=s==='cut'?P.kickSpot:next;
  const out={plays:plays||[],result:s,kind,sub:s,pts,endSpot,endClock:Math.max(0,clockGame-timeUsed),nextSpot:nx,next:nx,time:timeUsed,
   stop:s==='cut'&&!ot?clockGame-left:null,cut:s==='cut'?1:0,stats:{plays:np,yd:Math.round(yd),time:timeUsed}};
  if(tryK){out.try=tryK;out.tryGood=tryG}
  const tg_=[];if(kneels)tg_.push('KNEEL');if(nDrill)tg_.push('TWO-MINUTE DRILL');if(fgWhy)tg_.push(fgWhy);if(wentFor)tg_.push('GO FOR IT');if(nMilk)tg_.push('MILKING THE CLOCK');
  if(tg_.length){out.tag=tg_[0];out.tags=tg_}if(kneels)out.kneels=kneels;
  return out}
 function kickFG(dist){const dt=secs(P.tKick);t+=dt;const made=rng()<clamp(P.fgP0-P.fgSlope*Math.max(0,dist-P.fgD0),P.fgMin,.99);
     rec(down,tg,spot,'fg','fg',0,dt,0,0);
     if(made){pts=3;next=P.kickSpot;return finish('fg')}
     next=clamp(100-Math.min(spot,85)+P.fgmAdd,P.fgmNextMin,P.fgmNextMax);return finish('fgm')}
 for(;;){
  if(np>=P.maxPlays){ /* the 26-play cap: the drive ends as a punt from here (never seen in 100,000 drives) */
   const dt=secs(P.tKick);t+=dt;const land=spot+puntLen();next=land>=100?P.tbNext:clamp(100-land+Math.floor(rng()*(P.puntRet+1)),5,P.puntNextMax);rec(down,tg,spot,'punt','punt',0,dt,0,0);return finish('punt')}
  /* 1.5: what the clock says at the start of this play (none of it exists in overtime) */
  const gRem=ot?Infinity:clockGame-t,hRem=ot?Infinity:left-t;
  const hEnd=!!CO.hurry&&!ot&&gRem-hRem>.01,dr=!ot&&((trail&&(hRem<=P.drHalfQ*qLen||(diff<=-P.drBig&&gRem<=P.drGameQ*qLen)))||(!!CO.hurry&&!trail&&hRem<=P.cHurryQ*qLen&&spot>=P.cHurrySpot&&(hEnd||diff===0))),mk=!ot&&lead&&gRem<=P.milkQ*qLen; /* 1.8: tied at the end, or any score before the half, he hurries too, unless he is deep in his own half */
  const toGo=Math.min(10,100-spot);
  const eog=!ot&&gRem-hRem<.01,lastCh=eog&&trail&&gRem<=P.lastQ*qLen;
  if(down<4&&!ot&&hRem<=P.fgLastQ*qLen&&(!eog||(diff<=0&&diff>=-3))&&100-spot+17<=fgMax){   /* #781: the last play is the kick */
   if(eog)fgWhy=diff===-3?'FIELD GOAL TO TIE':'FIELD GOAL TO TAKE THE LEAD';return kickFG(100-spot+17)}
  if(down===4){
   const rem=100-spot,dist=rem+17,canFG=dist<=fgMax,desp=trail&&late&&(left-t)<=P.desperate;
   const shiftA=P.goTgAggr*(sty.aggr-.5)*2; /* round 5 (1.4): the aggr rule is graded. At aggr .5 (shiftA 0) it is the fitted rule, tg <= goTg, with no random draw; otherwise a 4th down one yard past the whole-yard limit is gone for with chance floor(goTg) + 1 + shiftA - tg (0..1), so aggr .3 and .35 differ and .6 is a little bolder than .5 */
   let goFor=false;
   if(spot>=P.goSpotMin&&spot<P.goMaxSpot){if(shiftA===0)goFor=tg<=P.goTg;else{const pg=Math.floor(P.goTg)+1+shiftA-tg;goFor=pg>=1?true:pg<=0?false:rng()<pg}}
   /* 1.5: the situation (the end of the clock, the score) can overrule the plain rule */
   if(!ot&&!desp){
    if(trail&&gRem<=P.goLateQ*qLen){ /* trailing late: a field goal that ties or takes the lead, otherwise go for it */
     if(canFG&&diff>=-3&&(diff>-3||gRem<=P.tieFgQ*qLen)){if(goFor)goFor=false;fgWhy=diff===-3?'FIELD GOAL TO TIE':'FIELD GOAL TO TAKE THE LEAD'}
     else if(lastCh&&!(canFG&&(diff>=-3||diff<-8)))goFor=true;
     else if(!goFor&&tg<=clamp(P.goLateTg+P.goLateAggr*(sty.aggr-.5)*2,2,14))goFor=true}
    else if(canFG&&(hRem<=P.eohQ*qLen||(lead&&gRem<=P.milkQ*qLen)))goFor=false; /* take the points at the end of a half, or when leading late */
    else if(goFor&&canFG&&tg>1&&dist<=P.earlyKickDist&&gRem>P.lateQ*qLen&&sty.aggr<P.earlyKickAggr)goFor=false; /* take the points early in a game: a short field goal is nearly sure */}
   if(CO.fourth){const c=coach4(goFor,rem,canFG,dist,gRem,lastCh,hRem);if(c!==goFor){goFor=c}fgWhy=!goFor&&canFG&&trail&&diff>=-3&&gRem<=P.goLateQ*qLen?(diff===-3?'FIELD GOAL TO TIE':'FIELD GOAL TO TAKE THE LEAD'):null}
   if(goFor)wentFor++;
   if(!goFor&&!desp){
    if(canFG)return kickFG(dist); /* field goal */
    const dt=secs(P.tKick);t+=dt;const land=spot+puntLen();
    next=land>=100?P.tbNext:clamp(100-land+Math.floor(rng()*(P.puntRet+1)),5,P.puntNextMax);rec(4,tg,spot,'punt','punt',0,dt,0,0);return finish('punt')}
  }
  if(!ot&&lead&&down<=3&&clockGame<=2*qLen){ /* KNEEL: the downs left cannot give the other side the ball back */
   const dTO=ctx.timeouts&&typeof ctx.timeouts==='object'?Math.max(0,Math.floor(num(ctx.timeouts.def,0))):0,tKn=P.tKneel*qs;
   if(P.tKneel>0&&gRem<=(4-down)*tKn-dTO*P.kneelTO*qs){
    t+=tKn;np++;kneels++;const yk=spot>1?-1:0;rec(down,tg,spot,'kneel','kneel',yk,tKn,0,0);spot+=yk;down++;tg-=yk;
    if(t>=left)return finish('cut');continue}}
  if(CO.hurry&&hEnd&&down<=3&&spot<P.cHurrySpot&&hRem<=P.cKneelQ*qLen){ /* 1.8: nothing to win before the half this deep: a knee */
   const tKn=Math.min(hRem,P.tKneel*qs);t+=tKn;np++;kneels++;const yk=spot>1?-1:0;rec(down,tg,spot,'kneel','kneel',yk,tKn,0,0);spot+=yk;down++;tg-=yk;
   if(t>=left)return finish('cut');continue}
  if(dr&&justFD&&!(CO.hurry&&stood)&&down===1&&hRem<=P.spikeQ*qLen&&rng()<P.spikeP){ /* SPIKE: stop the clock after a first down */
   const dt=secs(P.tSpike);t+=dt;np++;nDrill++;rec(1,tg,spot,'spike','spike',0,dt,0,0);down=2;justFD=false;
   if(!ot&&t>=left)return finish('cut');continue}
  /* a scrimmage play */
  let pp=passOff+(down>=3&&tg>=7?P.pass3rdLong:0)+(tg<=2?P.passShortYd:0);if(dr)pp+=P.drPass*lam;if(mk)pp-=P.milkPass;if(CO.hurry&&mk&&gRem<=P.cOneQ*qLen)pp=down>=3&&tg>=5?Math.min(pp,.4):tg>=3&&down===3?Math.min(pp,.25):0;else{pp=clamp(pp,P.passMin,P.passMax);if(CO.hurry&&dr&&hRem<=P.cThrowQ*qLen&&!(diff>=-3&&spot>=72))pp=Math.max(pp,diff<-3||hRem<=P.fgLastQ*qLen?.98:.85)} /* 1.8: the last seconds are for throwing, unless a kick already does it. Ahead in the last half quarter he runs; an incomplete pass would stop the clock for the other side */
  const mS=Math.pow(Math.max(0,1-P.toFarK*Math.max(0,start-P.toFarS)),P.toFarP)*(1+P.toLoK*Math.max(0,25-start)/25),mY=mS*(P.toDeep>0?Math.exp(-P.toDeep*Math.max(0,spot-start)/30):1)*rampM(np),pint_=(dr?pintD:pint)*mY,pfum_=pfum*mY,sk=dr?sackD:sack,ic=dr?incD:inc,mixX=dr?dMixD:dMix,dYX=dr?dYmD:dYm,tm=dr?tmD:mk?P.milkT:1;
  if(dr)nDrill++;else if(mk)nMilk++;
  let E=null;
  if(ctx.snap){ /* 1.7: the defense is called for this down. ctx.snap(state) gives {id, family, lean} (or an effect of its own), null = no call, or 'stop' = no call made yet: the drive stops here and says where it stands. The same seed and the same calls always give the same drive, so the next try goes on from here. */
   const c=ctx.snap({down,tg,spot,t,n:np,plays:plays||[]});
   if(c==='stop')return{stopped:true,plays:plays||[],at:{down,tg,spot:Math.round(spot),t,n:np,clock:clockGame-t}};
   if(c){E=c.run!=null?c:downEffect(c.id,c.family);if(E&&c.lean)pp=clamp(pp+c.lean,P.passMin,P.passMax)}}
  stood=false;const isPass=rng()<pp,dn=down,tg0=tg,sp0=spot;let y=0,res,ty=isPass?'pass':'run',dt,turn=0;
  if(isPass){
   const r=rng(),sk1=E?clamp(sk+E.sack,.01,.3):sk,pi1=E?pint_*E.int:pint_,ic1=E?clamp(ic+E.inc,.05,.7):ic;
   if(r<sk1){y=-(3+Math.floor(rng()*7));res='sack';dt=secs(P.tSack,tm);if(rng()<pfum_&&P.fumOn){turn=2}}
   else if(r<sk1+pi1){res='int';dt=secs(P.tInt,tm);turn=1;y=P.intDepth[0]+Math.floor(rng()*(P.intDepth[1]-P.intDepth[0]+1))}
   else if(r<sk1+pi1+ic1){res='inc';dt=secs(P.tInc,tm)}
   else{y=Math.max(1,Math.round(pickMix(E?dnMix(mixX,E.deep):mixX,rng)*ys*P.passYs*dYX));res='comp';dt=secs(P.tComp,tm);if(y<100-spot&&rng()<pfum_&&P.fumOn)turn=2}
  }else{
   y=pickMix(P.runMix,rng);if(y>0)y=Math.round(y*ys*P.runYs*(E?E.run:1));if(E&&E.stuff&&rng()<E.stuff)y=Math.min(y,Math.floor(rng()*3)-1);res='run';dt=secs(P.tRun,tm);if(rng()<pfum_&&P.fumOn)turn=2}
  if(!turn&&res!=='sack'&&y<tg&&(tg<=P.cvTg||(P.cvF>0&&np===2&&down===3))){let cv=(down===3?P.cv3:down===4?P.cv4:0)*cvM;if(P.cvF>0&&np===2&&down===3)cv=1-(1-cv)*(1-P.cvF);if(cv>0&&rng()<cv){y=tg;if(res==='inc')res='comp'}}
  if(P.stallS>0&&!turn&&np===5&&down===3&&y>=tg&&y<100-spot&&rng()<P.stallS){y=Math.max(0,tg-1)}
  if(dr&&!turn&&res==='comp'&&rng()<P.drSide*lam)dt=secs(P.drSideT); /* a sideline catch stops the clock */
  if(spot+y<1)y=1-spot;
  if(ctx.tick&&!turn&&res!=='inc'&&spot+y<100){const d0=dt;dt=ctx.tick(dt,{t,n:np,res,spot:spot+y,over:down===4&&y<tg,first:y>=tg,diff});stood=dt<d0} /* 1.7: a timeout right after this play gives some of its time back */
  t+=dt;np++;
  if(turn){ /* an interception or a lost fumble: the ball changes hands where the play ended (an interception: downfield) */
   rec(dn,tg0,sp0,ty,turn===1?'int':'fum',turn===1?0:Math.max(0,y),dt,0,0);
   spot=Math.min(spot+(y>0?y:0),95);next=clamp(100-spot+Math.floor(rng()*(P.toRet+1)),P.toNextMin,P.toNextMax);
   return finish('to')}
  if(spot+y>=100){y=100-spot;spot=100;rec(dn,tg0,sp0,ty,res,y,dt,0,1);const tw=twoChance(sty.two,diff+6,clockGame-Math.min(t,left));
   if(tw>0&&rng()<tw){const g=rng()<P.twoP;pts=g?8:6;tryK='two';tryG=g}else{pts=rng()<P.xp?7:6;tryK='xp';tryG=pts===7}
   next=P.kickSpot;return finish('td')}
  const fd=y>=tg;spot+=y;rec(dn,tg0,sp0,ty,res,y,dt,fd,0);
  justFD=fd&&res!=='inc';if(fd){down=1;tg=Math.min(10,100-spot)}else{down++;tg-=y;if(down>4){next=clamp(100-spot,P.toNextMin,P.downsNextMax);return finish('to')}}
  if(toLeft>0&&trail&&late&&res!=='inc'&&rng()<P.toUse){toLeft--;t-=P.timeoutSave*tScale}
  if(!ot&&t>=left)return finish('cut')
 }
/* 1.8 COACH, 4th DOWN by the score, the clock and the spot. Overtime: the first score wins, so a kick in good range wins it; behind in overtime (a league's second possession) a punt loses it.
    Behind late: three points that tie or lead are taken; deep in his own half he punts as long as he will see the ball again; the less time and the more points, the farther back he goes for it. */
 function coach4(go,rem,canFG,dist,gRem,lastCh,hRem){
  const q=gRem/qLen,bold=Math.round((sty.aggr-.5)*6);
  if(ot){if(trail)return!(canFG&&diff>=-3);return canFG&&dist<=50?false:go}
  if(gRem>P.lateQ*qLen&&hRem>P.eohQ*qLen){ /* the ordinary part of the game: 4th and goal at the 1 he goes, and on the edge of kick range a punt wins only 20 yards */
   if(rem<=2&&tg<=1&&sty.aggr>=.3)return true;
   if(!canFG&&spot>=57&&tg<=4+bold)return true}
  if(!trail)return go;
  const one=diff>=-8,two=diff>=-16;
  if(lastCh)return!(canFG&&(diff>=-3||(!one&&diff>=-11&&tg>2)));
  if(q<=P.goLateQ){
   if(diff>=-3&&canFG)return false;
   if(one){if(canFG&&q>P.cOneQ&&tg>3+bold)return false;
    if(q>P.cOneQ)return spot>=58?tg<=8+bold:spot>=50?tg<=4+bold:spot>=42?tg<=1:false;
    return spot>=50?tg<=10+bold:spot>=35?tg<=5+bold:false}
   if(two){if(canFG&&diff>=-11&&tg>3)return false;return spot>=45?tg<=12:spot>=25?tg<=7+bold:tg<=1}
   return spot>=25?true:tg<=5}
  if(!two&&q<=1.5)return spot>=40?tg<=6+bold:go;
  return go}
 function puntLen(){return P.puntLo+Math.floor(rng()*(P.puntHi-P.puntLo+1))}
 /* the chance of a try for two after a touchdown: two x the situation chart (0 leading big, twoLate trailing late, 1 otherwise), capped at 1. 0 draws nothing. */
 function twoChance(two,dAfter,clockNow){if(CO.two&&!ot){const w=twoWant(dAfter,clockNow,qLen);if(w)return 1}if(dAfter===-2&&!ot&&clockNow<=P.lateQ*qLen)return Math.max(Math.min(1,two*P.twoLate),P.twoSmart); /* 1.5: down 2 late, the extra point leaves it behind, two ties */
 if(!(two>0)||dAfter>=P.twoBig)return 0;const c=!ot&&dAfter<0&&clockNow<=P.lateQ*qLen?P.twoLate:1;return Math.min(1,two*c)}
 /* the pass completion bands moved by depth (weights x exp(depthB x depth), put back to a sum of 1) */
 function depthMix(d){const m=P.passMix,w=[0,0,0];let sm=0;for(let i=0;i<3;i++){w[i]=m[i][0]*Math.exp(P.depthB[i]*d);sm+=w[i]}return[[w[0]/sm,m[0][1],m[0][2]],[w[1]/sm,m[1][1],m[1][2]],[w[2]/sm,m[2][1],m[2][2]]]}
}

/* ===================== one game ===================== */
function simGame(A,B,ctx,rng){
 ctx=ctx&&typeof ctx==='object'?ctx:{};A=A||{};B=B||{};
 const T=[A,B],qLen=clamp(num(ctx.qLen,90),1,10000),hA=sgn(ctx.home),noTie=!!ctx.noTie,keep=ctx.keepPlays===true;
 const score=[0,0],st=[{dr:0,pl:0,yd:0,td:0,fg:0,pt:0,to:0,cut:0,time:0},{dr:0,pl:0,yd:0,td:0,fg:0,pt:0,to:0,cut:0,time:0}],drives=keep?[]:null;
 const first=rng()<.5?0:1;let poss=first,spot=P.kickSpot,clock=4*qLen,n=0;
 const secondHalfRecv=1-first;
 const run=(p,start,clk,ot)=>{
  const c={offense:T[p],defense:T[1-p],start,qLen,clockGame:clk,diff:score[p]-score[1-p],home:p===0?hA:-hA,ot,tilt:ctx.tilt,keepPlays:keep,
   timeouts:ctx.timeouts,driveStyle:null};
  const dif0=c.diff,d=simDrive(c,rng);score[p]+=d.pts;const s=st[p];s.dr++;s.pl+=d.stats.plays;s.yd+=d.stats.yd;s.time+=d.time;
  if(d.sub==='td')s.td++;else if(d.sub==='fg')s.fg++;else if(d.sub==='to')s.to++;else if(d.sub==='cut')s.cut++;else s.pt++;
  if(drives){const r={team:p,start,sub:d.sub,pts:d.pts,plays:d.stats.plays,yd:d.stats.yd,time:d.time,plays_list:d.plays,clk,diff:dif0};if(d.tags){r.tag=d.tag;r.tags=d.tags}if(d.kneels)r.kneels=d.kneels;drives.push(r)}
  return d};
 while(clock>0&&n++<400){
  const half1=clock>2*qLen,d=run(poss,spot,clock,false);
  const nc=d.cut?(half1?2*qLen:0):Math.max(0,clock-d.time);
  if(half1&&nc<=2*qLen){clock=2*qLen;poss=secondHalfRecv;spot=P.kickSpot;continue} /* the half: the other team kicks off, the ball goes to the 25 */
  clock=nc;poss=1-poss;spot=d.nextSpot}
 let ot=false;
 if(score[0]===score[1]&&!noTie&&P.otPoss>0){ /* 1.6: REGULAR-SEASON OVERTIME (ties allowed). NFL style: a coin toss, both teams get one possession, then sudden death, at most
   P.otPoss possessions (overtime drives, no clock). A real 10-minute period is about 4 to 6 possessions; this sim plays about 13 drives a game, so its own clock would allow only 2. Level at the end = a tie. */
  ot=true;let p=rng()<.5?0:1,sp=P.kickSpot;
  for(let i=0;i<P.otPoss;i++){const d=run(p,sp,0,true);if(i>=1&&score[0]!==score[1])break;p=1-p;sp=d.nextSpot}}
 if(score[0]===score[1]&&noTie){
  ot=true;let p=rng()<.5?0:1,sp=P.kickSpot,i=0;
  for(;i<P.otMaxDrives&&score[0]===score[1];i++){const d=run(p,sp,0,true);p=1-p;sp=d.nextSpot}
  if(score[0]===score[1]){if(rng()<.5)score[0]+=3;else score[1]+=3}}
 return{drives:drives||[],score:[score[0],score[1]],ot,stats:{A:st[0],B:st[1],first}}}

return{version:VERSION,twoWant,P,fitted:P_FITTED,simDrive,simGame,styleFor,dcHash,dcTend,neutralStyle:NEUTRAL,callFactors,downEffect,downLean,downTable:()=>({F:DN_F,T:DN_T}),tiltV2:on=>{DC_TILT_V2=!!on},tiltTable:()=>DC_T,styleDefault,styleNormalize}})();
if(typeof module!=='undefined'&&module.exports)module.exports=LGD;   /* Node, the league tool and HQ load this same text; inside the game's IIFE `module` does not exist and this line does nothing */

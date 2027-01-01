/* Pixel Pigskin play pack, sprite.js, L3D 2.49 (PC 3D chat): PPNEW.spriteView(canvas, overlay, opts), the SPRITES look (same calls as PPNEW.view). Uses PPSPR (the game's sprites.js) when loaded. */
(function () {
var L3D_VERSION = '2.49';
/* config.js - every constant. Each block names the project doc it came from.
   RULES = pixel-pigskin-rules-constants.md (read from index.html v2.18; NEWEST, wins over every other doc).
   Docs: DESIGN = pixel-pigskin-design.md, DEFENSE = pixel-pigskin-defense.md, PLAYBOOK = pixel-pigskin-playbook.md,
   U144 = pixel-pigskin-updates-v144-v153.md, U161/U162/U165/U174/U187 = the update notes of those versions,
   BOT = pixel-pigskin-bot-smart.md, DATA = pixel-pigskin-data-model-draft.md. "mine" = not in the docs, my choice.
   Where an old design doc and a newer update note differ, the NEWER note is used (named below). */
const PC_VERSION = '1.72';

const PHONE_Y0 = (53.3 - 40) / 2;   /* shift from the phone's 0..40 field to the 0..53.3 field */
const CFG = {
  DT: 1 / 60,                       /* fixed step (PC plan rule 1) */
  /* ---- field, yards. x along the field (offense goes +x), y across, 0..53.3. */
  FIELD_LEN: 120, FIELD_W: 53.3,    /* mock-up: 120 x 53.3 */
  LOS: 35,                          /* mine: ball on the offense's 25 (10 end zone + 25) */
  GOAL_X: 110,                      /* mine: ball is dead at the goal line (no scoring in 0.1) */
  MAX_PLAY_T: 25,                   /* RULES whistle: 25 s */
  /* ---- pace. The phone game runs live play at 0.61 of "game seconds" (DESIGN, Game speed v1.28). All speeds
     below are per game second. The CALLER (lab.js) multiplies real time by this; the sim never does. */
  GAME_SPEED: 0.61,

  /* ---- speeds (DESIGN "Defense speed", U144 v1.46, U174 v1.74) */
  WR_SPD_BASE: 7.6, WR_SPD_PER: 0.34, /* receiver speed = 7.6 + .34 * spd */
  TE_SPD_MULT: 0.93,                  /* TE runs at .93 of a WR (PLAYBOOK, tight end v1.34) */
  RB_SPD_BASE: 8, RB_SPD_PER: 0.3,    /* RB = 8 + .3 * run */
  DEF_SPD_BASE: 8, DEF_SPD_PER: 0.34, /* defender top speed (after the catch) = (8 + .34 * def) * DEF_BOOST */
  DEF_BOOST: 1.19, RUN_BOOST: 1.2,    /* RULES 4: DEF_BOOST 1.19 (docs 1.25), RUN_BOOST 1.2 */
  SPD_NOISE: 0.35, DEF_ROLL: [0.95, 1.04], /* RULES 3, 4: receiver +-.35 per snap; defender roll .95 to 1.04 */
  PRE_DEF: 0.95,                      /* RULES 4: until the catch every defender runs at avg WR speed * .95 */
  TRACK_MULT: 1.15, TRACK_DEF: 0.95,  /* RULES 3, 4: receivers go to the ball at spd*1.15; defenders at wrS*1.15*.95 */
  LB_ON_TE: 0.9,                      /* LB covering the TE closes at 90% (U162) */

  /* ---- throwing (U144 v1.46 to v1.50, DESIGN) */
  ARM_BASE: 20, ARM_PER: 2.2,         /* ball speed = (20 + 2.2 * arm) * mult */
  LOB_MULT: 1.265, BULLET_MULT: 1.8,  /* RULES 1; v0.24: lob 1.15 x 1.1 (phone v2.72 PASS_K 1.1: a regular throw flies 10% faster, bullet unchanged) */
  THROW_K: 0.95,                      /* RULES 1: ball speed also x .95 (ballK = 1 at the default .61 pace) */
  MAX_THROW_BASE: 28, MAX_THROW_PER: 3, /* max throw = 28 + 3 * arm */
  BULLET_RANGE: 0.7, BULLET_RING: 0.88, BULLET_PC: 0.06,   /* v0.25 = phone v3.13 (was .12) */
  /* BUL = {rng .7, rad .88, pc .12} (U144 v1.47) */
  MIN_FLIGHT: 0.3,                    /* DESIGN Ball speed */
  ARC_K: 0.1, ARC_C: 1,               /* lob arc height = .1 * distance + 1 (DESIGN) */
  ARC_BULLET_K: 0.03, ARC_BULLET_C: 0.4, /* mine: a bullet is flat */
  FLOAT_FROM: 10, FLOAT_SPAN: 15, FLOAT_SLOW: 0.18, FLOAT_ARC: 0.9, /* U161: deep lobs float, never a bullet */
  SCATTER_BASE: 0.2, SCATTER_PER: 0.06, SCATTER_D0: 30, /* RULES 1: uniform +-(.2 + (10-acc)*.06) * (.5 + d/30) in x and y */

  /* ---- catch ring and catch chance (U144: catchR(); DESIGN Catch chance; U160, U161) */
  RING_BASE: 1.02, RING_ACC: 0.12, RING_MIN: 0.9, RING_MAX: 2.5, /* catchR = clamp(1.02 + .12*acc, .9, 2.5) */
  CATCH_BASE: 0.64,   /* v0.25: +.04 as phone v3.13 (.70 -> .74); the lab keeps its own .10 lower calibration */
  CATCH_MISS: 0.05, CATCH_MISS_FROM: 1.5, /* RULES 2: base .70 (docs .60) */ CATCH_GAP: 0.076, CATCH_REC: 0.04, CATCH_QB: 0.025,
  CATCH_DEPTH_FROM: 22, CATCH_DEPTH: 0.01, CATCH_DEF: 0.015,
  CONTEST_FROM: 2.2, CONTEST_K: 0.04, CONTEST_K_DEEP: 0.07, CONTEST_DEEP: 15, /* U160: -max(0, 2.2 - dd) * .04; v0.25 = phone v3.13: .07 when the ball lands 15+ yd past the line */
  OPEN_DD: 4.5, OPEN_PC: 0.995,       /* U161: wide open (4.5 yd) catches >= 99.5%, a bullet -.12 */
  PC_MIN: 0.10, PC_MAX: 0.98,
  /* ---- interceptions (DEFENSE "Interceptions"; failed-catch chance .14 from U160) */
  LOOSE_R: 1.8, INT_OPEN: 0.80,       /* RULES 2: no receiver in the ring: .80 + .03*(def-5) */
  CONTEST_R: 1.7, CONTEST_EDGE: 0.5, CONTEST_P: 0.32, /* receiver in the ring: .32 + .03*(def-5) + .01*(5-acc) */
  FAIL_R: 1.9, INT_FAIL: 0.12,        /* catch roll fails: .28 + .03*(def-5) + .01*(5-acc) */
  INT_DEF_K: 0.03, INT_QB_K: 0.01,
  OOB_MARGIN: 1.0,                    /* RULES: landing within .8 of the sideline (40-wide units) is out; scaled to 53.3 */

  /* ---- pass rush (DESIGN Pass rush, U144 v1.50, U165 v1.65, U187) */
  RUSH_BASE: 3, RUSH_K: 0.35, RUSH_NOISE: 0.5, RUSH_MIN: 2, RUSH_MAX: 6.5, /* p.T = clamp(3 + .35*(OL - DEF) +- .5, 2, 6.5) */
  CROWD: 1,                           /* v0.11: the crowd factor on the sack clock (home 1.05, away .93 in the phone); 1 = neutral (practice). A game sets it from which side I am. */
  RUSH_SPEED: 0.78,                   /* RULES 5 (.78; v1.65 note said .72). Crowd factor (home 1.05, away .93) left out: neutral field */
  QB_DROP: 3, QB_DROP_T: 0.6,         /* RULES 5: QB stands at LOS - 5 - min(t, .6) * 3 */
  RUSHT: [1.0, 0.9, 0.8, 0.7],        /* v0.25: no longer used for the sack clock (PROT below replaces it) */
  ADV: { DROP_DL: 0.55, BANJO_T: 0.5, SEP: 1.52, SEP_GAP: 1.56, DEEP_AT: 15 },      /* v0.27 ADVANCED (phone df.js): a fake blitz's dropping lineman moves at .55 in zone (v3.25), the banjo re-match at .5 s (v3.07), sepDef keeps defenders 1.52 apart, a zone of depth 15+ is deep for the v3.09 pickup */
  PROT: { free: 0.75, even: 0.85, step: 0.1, max: 1.4 }, PROT_NEAR: 9.5, PROT_SCREEN: 12, /* v0.25 = phone v3.13/v3.15 protT: blockers (5 OL + backs/TE on BLOCK within 9.5 yd, none if one is 12+ wide) minus rushers: <0 .75, 0 .85, else 1+.1*(n-1) up to 1.4 */
         /* by rushers: 4, 5, 6, 7 (DEFENSE); v0.15: LIVE DEFENSE = FULL uses all four (BASIC always rushes 4 = RUSHT[0]) */
  LIVE: { DISGUISE: 0.5, DISG_K: 0.08, DISG_OPP: 0.7, DISG_OPP_K: 0.04 },   /* v0.15 (E4): the phone's disguise: a look differs from the real alignment with chance .5 + .08 * (difficulty - 5), clamped .1 to .92; of those .7 + .04 * (difficulty - 5) show the opposite-high shell (v0.15.1: the phone's real numbers) */
  RUSH_HOLD: 0.35,                    /* BOT: rushers stand still for the first .35 s */
  RUSH_LOCK: 0.7,
  QBM: { SPD: 7.2, ACC: 7, PUMP_T: 0.35, PUMP_SLOW: 0.3, ESC_Y: 3.0, ESC_BACK: 3.0, CHASE_DELAY: 0.5, CHASE_K: 0.92, SACK_R: 1.0, SACK_P: 0.62, RUN_SCATTER: 0.07, POW_T: [0.05, 0.35], POW_SPD: [0.85, 0.3], POW_RNG: [0.65, 0.45] },      /* v0.35 HOLD TO POWER (v0.37: full at 0.4 s, owner): held 0.05 s = 0, 0.4 s = full; speed x .85 to 1.15, range x .65 to 1.10 */      /* v0.33: the QB on the move: 7.2 yd/s; a pump fake .35 s (he slows to 30%); 3 yd to the side or 3 yd deeper than his drop = out of the pocket (the rushers get off their blocks and chase him after .5 s, at 92% of their speed; a sack is a tackle within 1 yd, 62% + .045 x (def - 5)); each yd/s he is moving adds 7% to the throw's scatter */                     /* mine: how far a blocked rusher gets toward the QB before the winner breaks free */

  /* ---- man and zone (DEFENSE, U162, U174) */
  MAN_CUSHION: 7,                     /* DEFENSE: man defenders start 7 yd off */
  MAN_OFF: 1.1, MAN_SPD: 0.95,        /* RULES 4: man defender follows receiver spot +1.1 yd at that receiver's speed * .95 */
  MAN_CATCH: 0.95, MAN_CATCH_D: 4,       /* v0.24 = phone v2.93: more than 4 yd from his aim point he runs spdFull*PRE_DEF (.95) until within 4 (was .85 beyond 2.5 yd from the receiver) */
  MAN_CATCH_T: 1.2,  /* v0.25 = phone v3.13: the catch-up only in the first 1.2 s */
  MAN_DRIVE_X: 7, MAN_DRIVE_VX: 3, MAN_DRIVE_D: 2, MAN_DRIVE_OFF: 0.6, /* v0.25 = phone v3.32: 2+ yd deeper than a short route (< 7 yd out, vx < 3): drive on him at full speed */
  MAN_BLIND: 0.45, MAN_BLIND_X: 12, MAN_UNDER: 0.5, /* v0.25 = phone v3.19: a man defender does not see a throw landing 12+ yd out for .45 s; then breaks at 1.0 (not 1.15) when underneath his man */
  SAFE_LONG: 12, SAFE_MAN: ['c1', 'c2m'], /* v0.25 = phone v3.13/v3.21: no safe moment after a catch 12+ yd out or against man (BASIC MAN, COVER 1 MAN, COVER 2 MAN) */
  MAN_BAIL_VX: 3, MAN_BAIL_LEAD: 0.5, MAN_BAIL_SPD: 0.8,  /* v0.24 = phone v3.01: receiver going downfield (vx > 3) and DB deeper than his aim point: aim max(r.x+1.1, d.x+vx*.5) at .8 x man speed (he bails, never comes forward) */
  PICKUP_LOOK: 1.2,                     /* v0.2: seconds down the RB route used to pick the LB who covers him (0 = RB spot at the snap) */
  REACT: [0.12, 0.38], BACKPEDAL: 2.5, /* RULES 4: delay rnd(.12,.38), backpedals 2.5 yd/s meanwhile */
  ZONE_DELAY: 0.3, ZONE_DROP: 0.7, ZONE_READ_DEEP: 9, ZONE_READ_SHORT: 6, /* DEFENSE knobs */
  ZONE_DEEP_DEPTH: 15, DEEP_OVER: 2.5, DEEP_CLOSE: 0.9, SHORT_CLOSE: 0.65, /* U162 */
  DEEP_CUSHION: 4, DEEP_LEAD: 0.15, DEEP_LOCK_W: 4, DEEP_SCORE_K: 1.5, DEEP_SCORE_CAP: 8, DEEP_WIDE: 3, DEEP_WIDE_X: 10, /* v0.25 = phone v3.32: take the most dangerous receiver (depth + 1.5 x nearest other defender, cap 8; 3 yd wider past 10), no split */ DEEP_DROP_SPD: 8, DEEP_DROP: 0.9, /* v0.24 FULL deep zones = phone v2.68/v2.93/v2.99/v3.01: lock the deepest, up to 4 yd cushion, split two deep routes .6/.4, drop 8 yd/s at .9 */
  SHORT_KEEP: 11, SHORT_ALONE: 5,     /* v0.24 FULL shallow zones = phone v2.99: keep a receiver to depth+11 (was +4) only when no other pass defender is within 5 yd of him */
  SHORT_OFF: 1.0,                     /* mine: shallow zone defender stays 1 yd in front of his man */
  BREAK_NEAR: 10, BREAK_ALSO: 4,      /* DESIGN v1.7, v1.32: nearest within 10 yd of the landing spot, others within 4. v0.24 = phone v2.68: the nearest receiver and defender go at ANY distance (BREAK_NEAR is now only the THROW_AT target pick) */

  /* ---- after the catch: tackling (U162, U160) */
  /* v0.9 THE RUN GAME - every run constant is in this one block (mine unless marked "phone"). Yards, seconds. Rules marked phone are the tackle rule and speeds above (TK_*, RB_SPD_*, DEF_*, RUN_BOOST). */
  RUN: {
    HAND_T: 0.45, MESH: [-4.2, -1.2], APPR: 0.6,      /* the QB hands off no earlier than this (s); the RB goes to this mesh spot (x from the LOS, y from the middle) at APPR x his run speed */
    BLK_SPD: 9.0, ENGAGE: 1.5,             /* blockers (OL, TE, WR) run at this speed to the defender they were given and lock on within this distance */
    DL_READ: [0.10, 0.25], LB_READ: [0.70, 1.05], DB_READ: [0.90, 1.40],   /* seconds before each group starts after the runner (DB backpedals until then) */
    DL_BASE: 1.60, LB_BASE: 1.30, DB_BASE: 1.20, BLK_K: 0.22, BLK_NOISE: 0.50, BLK_MIN: 0.45, BLK_MAX: 3.2,   /* a blocked defender is held base + K * (blocker rating - his rating) +- noise seconds, then he is free */
    BEAT_BASE: 0.18, BEAT_K: 0.04, BEAT_MIN: 0.03, BEAT_MAX: 0.4, BEAT_T: [0.15, 0.35],   /* chance a block is beaten at once = BASE + K x (his rating - blocker's); then he is free after BEAT_T seconds */
    TE_BLK: 5.0, WR_BLK: 3.5,              /* blocking rating of the TE and of the WRs (they have none in the data) */
    PUSH: 0.6, PUSH_MAX: 3.0,              /* a blocked defender is driven back this fast (yd/s), at most this far */
    VY_MAX: 11, ACC: 18, BRAKE: 0.55,      /* steering: sideways speed cap (phone 12), how fast the runner's velocity follows the stick (phone 18), stick back slows him down to 1 - BRAKE */
    JUKE_T: 0.35, JUKE_BOOST: 1.0, JUKE_VY: 4, JUKE_CD: 1.1, JUKE_WIN: 0.5, JUKE_M: [0.7, 0.03, 0.5, 0.8],   /* v0.24 = phone v3.01: no stun, no free pass; for .5 s every tackle try is x clamp(.7-(run-5)*.03, .5, .8); sidestep 2/3 of before (JUKE_VY 6 -> 4, phone 1.5 -> 1.0 yd); cooldown 1.1 */   /* JUKE: burst + sideways kick for JUKE_T */
    LEAD_K: 0.10, LEAD_MAX: 1.0,            /* run defenders aim at where the runner will be: runner velocity x min(LEAD_MAX, LEAD_K x distance / their speed) seconds ahead */
    FUMBLE: 0.012,                         /* phone: 1.2% on a made tackle (a lost fumble = turnover at the spot) */
  },
  /* v0.14 (E3) THE FOUR RUN PLAYS - one block, all mine. Same run game as above; each play changes WHERE the runner starts, WHO blocks WHOM, and how hard / how steady the blocks are.
     blk = [blocker, defender] pairs (OL1..OL5 y -6..+6, TE, WR1..3 / DL1..4 y -8,-2,+2,+8, LB1..3 y -9,0,+6, DB1..4); null = the v0.9 rule (each OL takes the nearest DL, the spare OL and the TE take LBs, each WR the nearest DB).
     mesh = where the RB takes the handoff, [x from the line, y from the middle]; hole = where the play is meant to go (diagram + bot aim), same units. Low y is the TE side.
     blkAdd / wrAdd = added to every blocker's rating / to the WRs' only; noise = x BLK_NOISE (the spread of how long a defender is held); push = x PUSH (how hard the line drives).
     INSIDE (= the v0.9 run exactly): every number neutral; the middle LB is the one man the line leaves free.
     OFF TACKLE: the TE seals the end and the line slides one man over, so the free LB is the one at the hole's edge; a wider hole than inside, the runner has to bend to it.
     OUTSIDE: the line reaches (a loose block: a wide spread of hold times and a lower rating), the TE takes the outside LB, the far end is left free: more losses AND more breakaways.
     DRAW: the QB drops 0.8 s like a pass; the OL pass-sets, the TE and WRs run routes (nobody blocks the DBs) and the RB starts 1.2 yd deeper. Against a pass rush ("rush") the DL are
     held longer and beat blocks less, and the LBs and DBs drop and read late: a big play. Against a run-stopping front ("front", rolled FRONT_P of the time, the player cannot see it) nobody drops: it dies. */
  RUNPLAYS: {
    inside:  { name: 'INSIDE RUN', mesh: null, hole: [3, -2], blk: null, blkAdd: 0, wrAdd: 0, noise: 1.0, push: 1.0,
      how: ['A-B gap, the line drives straight ahead.', 'Short and steady: few losses, few big gains.'] },
    tackle:  { name: 'OFF TACKLE', mesh: [-4.2, -2.4], hole: [3, -8], blkAdd: 0, wrAdd: 0, noise: 1.25, push: 1.0,
      blk: [['TE', 'DL1'], ['OL1', 'DL2'], ['OL2', 'DL3'], ['OL3', 'DL4'], ['OL4', 'LB2'], ['OL5', 'LB3'], ['WR1', 'DB1'], ['WR2', 'DB2'], ['WR3', 'DB3']],
      how: ['Outside the strong tackle: the TE seals the end, the line slides over.', 'A wider hole than inside, but the runner has to bend to it.'] },
    outside: { name: 'OUTSIDE RUN', mesh: [-4.4, -3.8], hole: [4, -13], blkAdd: -0.9, wrAdd: 0, noise: 3.2, push: 0.7,
      blk: [['TE', 'LB1'], ['OL1', 'DL1'], ['OL2', 'DL2'], ['OL3', 'DL3'], ['OL5', 'LB2'], ['WR1', 'DB1'], ['WR2', 'DB2'], ['WR3', 'DB3']],
      how: ['To the sideline: the line reaches, the WRs block the DBs, the far end is left free.', 'High variance: more losses and more breakaways.'] },
    draw:    { name: 'DRAW', mesh: [-5.4, -1.2], hole: [3, -4], hand: 0.8, drop: true, blkAdd: 0, wrAdd: 0, noise: 1.0, push: 0.4,
      blk: [['OL1', 'DL1'], ['OL2', 'DL2'], ['OL3', 'DL3'], ['OL4', 'DL4'], ['OL5', 'LB3']],
      FRONT_P: 0.30,                       /* chance the defense is in a run-stopping front on a draw */
      rush: { holdK: 1.40, beatAdd: -0.15, lbDelay: 0.65, dbDelay: 0.50, lbDrop: true },    /* a pass rush: DL held x1.4 as long, -.15 beat chance, LBs read .65 s late and back-pedal, DBs .5 s late */
      front: { holdK: 1.25, beatAdd: -0.06, lbDelay: 0, dbDelay: 0, lbDrop: false },        /* a run-stopping front: nobody drops, nobody is late (the DL are still held a little longer than on a run) */
      how: ['The QB drops back, then hands off; the OL pass-sets, nobody blocks the DBs.', 'Strong against a pass rush (the LBs drop), weak against a run-stopping front.'] },
  },
  RUN_RANDOM_P: 0.30,                      /* v0.14: with the setting RUNS IN RANDOM on, this share of RANDOM calls is a run play (its own stream) */
  TK_BASE: 0.83,     /* v0.24 = phone v2.99 (was .77) */
  TK_LONG: 0.95, TK_LONG_MULT: 0.88, TK_RUNNER: 0.03, TK_EXTRA: 0.10,
  TK_REACH_HEAD: 1.0, TK_REACH_BEHIND: 2.0, TK_EXTRA_R: 1.4, TK_DEF_K: 0.045, /* RULES 7 */
  TK_MIN: 0.3, TK_MAX: 0.99, TK_STUN: [0.45, 0.7], TK_COOL: 1.0, TK_SAFE: 0.25, /* RULES 7: stun, cooldown, safe after catch (fumbles left out) */
  PURSUE_LEAD: 0.3,                   /* mine: tacklers aim .3 s ahead of the runner */

  /* ---- alignments. v0.2: these are the PHONE game's numbers (40 yd wide, FM/BASE in pixel-pigskin-rules-constants.md and
     pixel-pigskin-prompt-defense-cards.md) with y shifted by (53.3 - 40) / 2 so every distance between players is the phone's.
     Offsets from the middle: OL y 14..26 = -6..+6, TE y 11 = -9, RB y 15.5 = -4.5, WR1 5 / WR3 28 / WR2 35 are absolute (+Y0).
     v0.1 had stretched everything by 1.33 (my own spacing), which put zone defenders far from their zones. */
  OL_Y: [-6, -3, 0, 3, 6], OL_X: -1, QB_X: -5, RB: [-5, -4.5], TE: [-1, -9],
  WR1: [-1, 5 + PHONE_Y0], WR2: [-1, 35 + PHONE_Y0], WR3: [-1, 28 + PHONE_Y0],
  DL_X: 1.3, DL_Y: [-8, -2, 2, 8], LB_X: 4.5, LB_Y: [-9, 0, 6],     /* DL y 12/18/22/28, LB y 11/20/26 */
  CB_X: 7, ZCB_X: 6, SS_X: 6, FS_X: 14,                             /* man DBs 7 off (DEFENSE); zone base shell DBs x 6 at y 6/34/30, FS 14 */

  /* ---- route tree depths (PLAYBOOK designer defaults) and shapes (mine, built from the tree) */
  ROUTE_DEF: { FLAT: 10, SLANT: 9, COMEBACK: 14, CURL: 10, OUT: 10, IN: 10, CORNER: 12, POST: 12, GO: 22, HITCH: 6 },
};

/* the plays themselves are data now: src/plays.js (v0.12). CONCEPT_NAMES stays as the v0.1 pair the older tests and bots cycle through. */
const CONCEPT_NAMES = ['SMASH', 'FLOOD'];
const DEFENSE_NAMES = ['MAN', 'ZONE'];

/* one table for every button (INPUT layer only). Standard gamepad layout indexes. */
const INPUT_MAP = {
  pad: { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, BACK: 8, START: 9, R3: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15 },   /* v0.3: LB cycles the throw scheme, RT = trigger throw (scheme 2) / lob (scheme 3) */
  padTargets: [2, 3, 1, 0, 5],     /* target 0..4 = WR1, WR2, WR3, TE, RB  -> X, Y, B, A, RB */
  padGlyphs: ['X', 'Y', 'B', 'A', 'RB'],
  padSnap: 0,                       /* A */
  keySnap: ' ', keyTargets: ['1', '2', '3', '4', '5'], keyReset: 'r', keySettings: 'Escape',
  keyLeft: 'ArrowLeft', keyRight: 'ArrowRight', keyUp: 'ArrowUp', keyDown: 'ArrowDown',
};
/* v0.3 lab settings (all live in the settings panel and are saved in pcLab.settings):
   scheme      1 = face buttons (tap bullet / hold lob), 2 = FREE AIM (left stick moves a ring, RT or A throws), 3 = HYBRID (button locks, stick adjusts the lead, release throws)
   aimSens     scheme 2: how fast the ring moves, a multiplier (1.0 = 25 yd/s at full stick; the default is 1.25 since v0.11.1)
   stickCurve  'squared' (small pushes are slow, full push is full speed) or 'linear'
   aimAssist   scheme 2: yards. Within this distance the ring is pulled toward the nearest receiver's predicted catch spot (0 = off)
   hybridMax   scheme 3: yards. Most the stick can move the aim point away from the auto-lead spot
   camView     'side', 'behind', 'iso' or 'free' (v0.16 / v0.17: the view; RB before the snap or the V key switches it). In the behind view the aim stick follows the screen: up = downfield, right = screen right
   isoZoom     v0.16: ISO view zoom, 1 = the LOS minus 8 yd to the LOS plus 25 yd and the whole width in frame
   isoAngle    v0.16: ISO view, degrees the camera looks down (25 to 45)
   isoCorner   v0.16: ISO view, 'left' or 'right' corner (the camera sits behind the offence on that side)
   isoAim      v0.16: ISO and FREE views: 'SCREEN' (stick up = up the screen) or 'FIELD' (stick up = downfield, left / right = across)
   freeFov     v0.17: FREE view, degrees of view across
   freeCam     v0.17: FREE view, the last camera { yaw, pitch, dist (yd), follow 'FOLLOW'|'FIXED', fx, fy (the fixed look-at point) }, restored when FREE is chosen
   camDist     behind view: yards the camera sits behind the QB
   camHeight   behind view: camera height in yards
   camZoom     behind view: zoom multiplier (1 = about a 70 degree field of view)
   aimStick    'left' or 'right': the stick that aims in schemes 2 and 3
   qLen        v0.8: quarter length in game seconds, 60 / 90 / 150 (read when a game starts)
   diff        v0.8: difficulty 1-10 (5 = the phone's default); k = diff - 5 moves the CPU's drives only (read when a game starts)
   deadzone    existing setting; now applies to the stick in schemes 2 and 3 (radial, and the rest of the stick range is rescaled) */
const PASS_STYLES = ['TAGS', 'PULL', 'BUTTONS'];      /* v1.16 the touch pass styles */
const DEFAULT_SETTINGS = { touch: 'OFF', passStyle: 'TAGS', phoneTest: 'OFF', youPlay: 'OFFENSE', holdTime: 0.25, deadzone: 0.15, speed: 1, routes: true, debug: true, scheme: 1, aimSens: 1.25, stickCurve: 'squared', aimAssist: 1, hybridMax: 2.5, camView: 'side', isoZoom: 1, isoAngle: 32, isoCorner: 'left', isoAim: 'SCREEN', freeFov: 60, freeCam: { yaw: 0, pitch: 28, dist: 36, follow: 'FOLLOW', fx: 60, fy: 26.65 }, camDist: 16, camHeight: 12, camZoom: 0.85, aimStick: 'left', qLen: 90, diff: 5, leagueShift: true, callDefense: true, runsInRandom: false, liveDefense: 'FULL', aiOff: 'OFF', aiSkill: 'real', aiSeed: 1, aiSpeed: 1, aiRead: false, aiBrake: true, aiRunPlay: 'outside', aiOffStyle: 'PASS', cpuDefStyle: 'BALANCED', motion: 'OFF', hash: 'MIDDLE' };      /* v0.19: AI OFFENSE (OFF / WATCH / ASSIST), the brain's skill preset and seed, the WATCH speed (1, 2, 4), the read-vs-truth readout */
const SCHEME_NAMES = { 1: 'FACE BUTTONS', 2: 'FREE AIM', 3: 'HYBRID' };
const PC_AIM = {
  ASSIST_PULL: 0.7,        /* scheme 2: share of the way to the receiver's spot the ring is pulled when the ring is on top of it, falling to 0 at the assist distance (mine) */
  TRIGGER_DOWN: 0.6,       /* scheme 2: trigger counts as pressed above this value (same as buttons) */
  TRIGGER_LOB: 0.5,
  HYB_RATE: 1.2,      /* v0.39: scheme 3 LT + stick: the aim moves at most 1.2 x full stick a second (full 2.5 yd in about .8 s), so small nudges stay small */
  TAP_MAX: 0.15, DBL_TAP: 0.25,      /* v0.33: a button tapped for under .15 s waits .25 s for a second tap (= pump fake) before it throws */        /* scheme 3: trigger pulled past half at release = LOB (the brief) */
  CURSOR_SPEED: 25,        /* scheme 2: yd/s the ring moves at full stick and aimSens 1.0 (the old AIM SPEED default) */
  START_BACK: 1,           /* scheme 2: the ring starts this many yards behind the line, level with the QB (mine) */
};
/* v0.7 behind camera (camera.js) */
const PC_CAM = {
  DIST: 16, HEIGHT: 12,   /* defaults of camDist, camHeight (yards); picked by looking at SMASH and FLOOD from behind */
  HFOV: 70,               /* degrees of view across at zoom 1 (mine) */
  LOOK_AHEAD: 14,         /* the camera is tilted to look at the ground this many yards ahead of the QB (mine) */
  HORIZON: 0.5,           /* where the middle of the view sits on the canvas, share of its height (mine) */
  NEAR: 0.8,              /* yards: nearer than this to the lens a point is hidden */
  FOLLOW_X: 2.5, FOLLOW_Y: 2.0,   /* how quickly the camera follows the QB (per second) (mine) */
  BALL_PULL: 0.35,        /* once the ball is thrown the camera drifts this share of the way toward it */
  LAT_MIN: 10,            /* the camera stays at least this far from the sidelines (yards) */
};
/* v0.16 / v0.17: the ISO and FREE cameras (camera.js, makeGenCamera). Drawing and input mapping only; none of it reaches the sim. */
const PC_CAM2 = {
  NEAR: 0.6,                         /* yards: nearer than this to the lens a point is hidden (perspective only) */
  ISO_HALF_LEN: 16.5, ISO_AHEAD: 8.5, /* ISO frames the LOS minus 8 yd to the LOS plus 25 yd: half of that length, and how far past the LOS its middle is (mine) */
  ISO_TOP: 3.2,                      /* yards of height the fit allows for (the glyph over a receiver's head) */
  ISO_FOLLOW: 3.5, ISO_FIELD_MAX: 104, ISO_BALL_AHEAD: 4,   /* how quickly ISO follows the action (per second), the furthest it looks downfield, how far past the ball it looks */
  ISO_FIT_X: 0.96, ISO_USABLE_Y: 100, ISO_TOP_BAR: 38, /* the fit uses 96% of the canvas width and the canvas height minus this (the bars); the top bar takes 38 px */
  PITCH_MIN: 8, PITCH_MAX: 85,       /* FREE: degrees the camera may look down */
  DIST_MIN: 5, DIST_MAX: 90, EYE_MIN: 1.2,   /* FREE: yards from the look-at point; the eye is never lower than EYE_MIN above the grass */
  FREE_FOLLOW: 3.0, FREE_AHEAD: 9,   /* FOLLOW: smoothing (per second) and how far ahead of the QB it looks while the ball is held */
  FREE_DEF: { yaw: 0, pitch: 28, dist: 36 }, FOV_DEF: 60,
  ORBIT_DEG_PX: 0.3, ORBIT_RATE: 150, PITCH_RATE: 100, ZOOM_RATE: 1.1, KEY_ORBIT: 90, KEY_ZOOM: 1.1,   /* mouse degrees per canvas pixel; stick / key rates (degrees per second; e-folds per second) */
  WHEEL_K: 0.0012,                   /* wheel: distance x exp(deltaY * WHEEL_K) */
  LOOK_MARGIN: 10,                   /* the look-at point may be this far outside the field */
};
const SETTINGS_KEY = 'pcLab.settings';
const PADPICK_KEY = 'pcLab.padpick';  /* id of the pad the owner pinned in the test view */
const PADMAP_KEY = 'pcLab.padmap';   /* { [pad.id]: { A:{k,i,..}, X:.. } } written by the guided remap */


/* v0.19: AI OFFENSE (the page side of the brain adapter). WAIT = real seconds the AI waits before it acts at a box or at the line (pace only, never touches the game); PAUSE / NOTE_S = the short pause and the plain note when control changes hands. */
const PC_AI = { MODES: ['OFF', 'WATCH', 'ASSIST'], SKILLS: ['casual', 'default', 'strong', 'bomber', 'tester', 'lab', 'mid', 'real'], RUNPLAYS: ['inside', 'tackle', 'outside', 'draw'], SPEEDS: [1, 2, 4], SEEDS: [1, 2, 3, 5, 7, 11, 21, 42, 99, 123, 1000], WAIT: 0.8, PAUSE: 0.9, NOTE_S: 1.8 };

/* ---- v0.28 STAGE 0 OF THE REALISM WORK: the SIM numbers (owner, Dec 16 2026: "a different level of realism ... more accurate
   size of field and players on the field and speed of players"). The lab is now the realistic game; the phone keeps its own engine.
   SETTINGS > REALISM: SIM (default) or ARCADE (= the numbers above, unchanged, for comparing). Only numbers change here, no behaviour.
   Real-world marks used (yards per second): fastest NFL ball carriers about 10.5; a receiver on a route about 8 to 9.5; DBs as fast as
   receivers; LBs a little slower; DL slower again; linemen blocking downfield about 7.5. A thrown ball about 23 to 33 yd/s (a touch
   pass to a hard throw). A player about 2 yd tall and about 0.7 yd across the shoulders. Everything at REAL TIME (pace 1.0, was .61). */
const SIM_OVR = {
  GAME_SPEED: 1.0,                                      /* real time (ARCADE .61) */
  WR_SPD_BASE: 8.0, WR_SPD_PER: 0.25,                   /* WR: rating 1 = 8.25, 5 = 9.25, 10 = 10.5 yd/s (ARCADE 7.6 + .34 r) */
  RB_SPD_BASE: 8.2, RB_SPD_PER: 0.22, RUN_BOOST: 1.0,   /* RB: 5 = 9.3, 10 = 10.4; no extra carrier boost (ARCADE x1.2) */
  DEF_SPD_BASE: 8.0, DEF_SPD_PER: 0.25, DEF_BOOST: 1.0, /* defenders the same top speed as receivers at equal ratings (ARCADE x1.19) */
  DEF_POS: { DB: 1.0, LB: 0.97, DL: 0.9 },              /* by position: a DB as fast as a WR, LB 97%, DL 90% (ARCADE: all 100%) */
  TRACK_MULT: 1.0, TRACK_DEF: 1.0,                      /* nobody gets a burst when the ball is in the air (ARCADE 1.15 / .95) */
  ARM_BASE: 21, ARM_PER: 0.8, THROW_K: 1.0,             /* base 25 yd/s at arm 5, 29 at arm 10 */
  LOB_MULT: 1.0, BULLET_MULT: 1.3,                      /* v0.35 (owner: arm too weak): regular throw 25 (arm 5) to 29 (arm 10); bullet 32.5 to 37.7 yd/s (ARCADE lob 37, bullet 53 at arm 5) */
  MAX_THROW_BASE: 38,                                   /* v0.35: longest throw 38 + 3 x arm: 53 yd at arm 5, 68 at arm 10 (ARCADE 43 / 58) */
  OL_Y: [-3.5, -1.75, 0, 1.75, 3.5],                   /* the phone's tight line (v4.29 #76, OL_SP 1.75): 7 yd tackle to tackle (ARCADE 3 yd apart, 12 wide) */
  DL_Y: [-5.6, -1.4, 1.4, 5.6], DL_K: 0.70,             /* the phone's DL squeeze (v4.36, DL_K .70): the 4-man front at .70 of the old spots, and any scheme's linemen pulled in by .70 */
  BODY: {                                               /* v0.28 STAGE 1, the body model (sim.js bodyMove / routeSpeed). ARCADE has none. */
    A0: 9, A_PER: 0.2, A_K: 0.75,                       /* acceleration off the mark: 9 yd/s2 at rating 5 (+.2 a point), falling off to 25% near top speed: 10 yd in about 1.8 s */
    POS: { OL: 0.75, DL: 0.85, LB: 0.95, DB: 1.0, WR: 1.0, TE: 0.9, RB: 1.05, QB: 0.9 },
    BRAKE: 12,                                          /* yd/s2 of braking (into a cut, at a spot) */
    TECH: { OFF_ADD: 2, OFF_OVER: 2 },
    HASH: { BD: 3.08, EDGE: 4, GAP: 1.5, GAME: 1, PASS_STRONG: 0, FB: { BX: 1.5, BZ: 1.5, FX: 0, ROT: 2.5 } },      /* v1.48 FB (#321, sim.js fieldBoundary): from a hash the boundary corner lines up BX yd tighter and a flat-zone boundary corner sits BZ yd shallower; cover 3 rotates the deep middle ROT yd to the field. FX (field corner deeper) was tried at 1.5 and helped the offense (+0.1 to +0.2 yd a play), so 0. Measured from the hash (dcmatrix, 300 a cell): boundary part about even, cover 3 rotation -0.1 to -0.2 yd a pass (600 a cell); 200 AI games: even (6.78 vs 6.79 net a dropback). PASS_STRONG retried with FB: still not better (6.80 net, 25.9 points), so still 0 */      /* v1.44 NFL hashes (bulletin #318): the ball is snapped up to BD yd either side of the middle (hashes 18 ft 6 in apart = 3.08 yd each side); from a hash the short-side receivers stay EDGE yd off the sideline (JUDGMENT), GAP yd apart (the phone's rule). GAME 0: games don't carry the spot yet: every run play goes to the same side (-y), so the ball drifts to that hash and runs go into the short side (150 AI games with GAME 1: 4.04 yd a carry from the left hash, 5.46 from the middle, 4.58 from the right; 4.42 overall vs 4.78). Turn on once run plays can go either way (v1.45: GAME 1). PASS_STRONG (v1.46): flip a pass play so its strength faces the wide side; tried in 200 AI games and it did slightly worse (passes from a hash 6.61 / 6.48 yd vs 6.77 / 6.64 without), so 0 */
    RUSH: { ON: 1, HELD_FIX: 1, SEE: 1.0, APPROACH: 0.9, BASE: 1.2, BASE_K: 0.1, BASE_L: 0.5, FLOOR: 5.5, FLOOR_SOFT: 1.5, LEV0: 0.6, SACK_R: 1.6, DROP_K: { QUICK: 1.4, MIDDLE: 1.4, SIDELINE: 1.4, DEEP: 1.4 }, DROP_SEE: 1 },      /* v1.61 DROP_SEE: the AI QB sees pressure during his drop too, from SEE s (before, a rusher who beat his man early on a deep drop sacked him at 2.0 s every time: FOUR VERTS and MAX POST DIG were sacked on about 20% of snaps) */
    QBRHY: { RT_AFTER: 0.25 },
    THROWD: { ON: 1, FROM: 15, K: 0.12 },      /* v1.65 THE LONG BALL'S MISS (sim.js throw; NFL Big Data Bowl 2026, 2023 season): past FROM air yards the throw's miss (angle and length, by the QB's accuracy as before) grows K a yard: x1.6 at 20 air yards, x2.8 at 30, x4 at 40. NFL catch rate with 3-5 yd of room when the ball gets there: 0-9 air yards 88%, 10-19 79%, 20+ 47% (the lab's 20+ balls were caught 73% at that room). 60 AI games: 20+ yd balls caught 61% -> 35% (NFL 36%), 10-19 58% -> 59% (NFL 57%). K and FROM are a judgment set by those rates. Missing = as before */
    ZLANE: { ON: 1, CUSH: 3, PM: 1, SPD: 0.65 },      /* v1.66 UNDERNEATH ZONE DEFENDERS WALL OFF THE THROWING LANE (sim.js ZLp, pmHook, pmStep flat / curl-flat, updDefenders): once a short receiver in his zone has broken, a hook, flat or curl-flat defender stands CUSH yd from him on the line to the QB, at SPD x his speed. Before, the hook man sat half a yard off the receiver and the flat and curl-flat men jumped to a yard off him at full speed. NFL 2023 (BDB 2026): the defender nearest a short target vs zone is 4.2 yd away at the throw, moving 2.7 yd/s (lab 4.6, 3.6-5.1), and a short ball vs zone is caught 65-83% by route (lab 39-71%). CUSH 2, 3 and 4 were tried in forced throws (3 kept); a judgment. Missing = as before */
    QBPICK: { EV: 1 },      /* v1.70: ON (owner Dec 24: 'do all 3'). The lab's measuring QB now throws like NFL QBs (air yards a throw 7.8, NFL about 7.8; RB flats 23% of catches, NFL 10%), so the defense's real holes show; points then read about 26 (NFL 21.8): see claude/pixel-pigskin-pc-updates-v1.70.md */       /* v1.64 (OFF; brain-adapter.js): on the run, under pressure and at his clock the AI QB takes the open man worth the most (PC_AIQB.EV expected yards) instead of the most open one. Tried on (200 AI games): RB flats 41% -> 27% of completions (NFL 2023 10%), air yards a throw 6.4 -> 7.8 (NFL about 7.7), but comp 62.7 -> 59.9 and points 22.4 -> 25.0, because short throws (0-9 yd) are caught 56% (NFL about 72%). Off until the short throws are fixed */
    QBEYE: { ON: 1, FOV: 55, BLIND_K: 3, FELT: 1.0 },      /* v1.63 THE AI QB'S EYES (brain-adapter.js, the pocket's pressure read): his eyes are on the man he is reading. A rusher more than FOV degrees off that line counts BLIND_K x farther away until he is within FELT yd (he feels him), so a rusher from his blind side can get home. Before, he saw every rusher at once and got the ball out the moment one was within 2.2 yd: sacks 1.1% (NFL 2023 6.5%). FOV 70 / BLIND_K 2: 3.5%; 55 / 3: 6.1%; 45 / never seen: 6.2%. A judgment set by the NFL's sack rate. The AI only: the player in NEW sees for himself. Missing = sees all */
    SIDE: { ON: 1, IN: 3, SL: 7, R: 7, K: 0.8, ANY: 1 },      /* v1.67: ANY = a tackler on him from any side counts (before: only one in front of or beside him), R 5 -> 7: outs out of bounds 24% -> 34% (NFL 2023 37%), YAC a catch 6.3 -> 5.8 (NFL 4.6-4.9), 60 AI games. A judgment */      /* v1.62 STEPPING OUT (sim.js updCarrier, brain-adapter.js runChoose; NFL 2023: about a third of out and flat catches end out of bounds): a catcher within IN yd of the sideline, or within SL yd and still moving toward it, with an upright defender within R yd in front of or beside him, takes what he has and steps out at K x his speed (the player's own steering always wins). Before, the carrier always cut back inside within 5 yd of the sideline. The distances are a judgment */
    BALLV: { ON: 1, VMAX: 21, D0: 6.5, BUL: 1.08, TOUCH: 0.92 },      /* v1.62 THE BALL'S SPEED (sim.js airSpeed; NFL Big Data Bowl 2026, 2023 season, every pass: the QB at the throw to where the ball lands, over the flight). The ball's average speed over its path is VMAX x (1 - e^(-yd / D0)) yd/s at arm 5 (by his arm as before), a bullet BUL x, a touch throw TOUCH x; never faster than the old rule. NFL median by distance: 15 yd/s at 9 yd, 18.5 at 13, 19.3 at 17, 20.2 at 22, 21.0 at 27, 20.1 at 34, 19.1 at 46. Before: the AI's bullets went 29-31 yd/s at every distance past 5 yd (a 15-yd throw got there in 0.5 s, the NFL's in 0.8), so receivers had no time to run under the ball and catches happened inside. BUL and TOUCH (+-8%) are a judgment; missing = the old ball */      /* v1.61 THE AI QB'S RHYTHM (brain-adapter.js; NFL Big Data Bowl 2026, 2023 season, the targeted receiver): he reads each man from .25 s after the man's break (was .35 s before it). Median time to throw by route, lab / NFL: slant 1.73 / 1.95, hitch 2.32 / 2.3, out 2.50 / 2.4, flat 2.48 / 2.5, in 2.75 / 2.8, go 2.43 / 2.6, comeback 2.73 / 2.6 (before: 1.40, 1.77, 2.12, 2.25, 2.38, 2.25, 2.42). A judgment between .25 and .45, set by those times. Missing = READS.RT_LEAD (.35 s before) */      /* v1.54: DROP_K 1.4 with the receivers' release (BODY.REL): the drop and the routes keep time together (1.7: 14% sacks) */      /* v1.49 THE PUSHED POCKET (sim.js RU; claude/pixel-pigskin-pc-pass-rush-nfl-dec23.md; NFL Big Data Bowl 2023 tracking). An engaged pair moves toward the QB at BASE yd/s x (1 + BASE_K a rating point of rush over block + BASE_L x his leverage), held .2-2, less when doubled (NFL: blockers 3.8 yd deep at 2 s, 5.2 at 3 s; was 2.5 / 2.7); the inside anchor is FLOOR yd behind the line (was PRO.FLOOR 2.5); the rusher comes off the ball at APPROACH x his speed (was .75); each block starts with its own leverage (sd LEV0: some are lost early, some held long); a rusher gets a hand on the QB within SACK_R yd (was QBM.SACK_R 1.0). HELD_FIX: a rusher still held by his block counts HELD_K x FARTHER (sim pressure error) and 2.5 x farther for the AI's pressure read, as the v0.72 notes meant (it divided: a held rusher counted nearer; harmless while the pocket never moved). SEE: the AI QB reacts to pressure from SEE s, not only after his drop and hitch. DROP_K (a slower drop, NFL 5.3 yd deep at 1 s): tried at 1.4-1.8 and dropped: the QB, still in his drop, was sacked at 1.6-1.9 s (NFL sacks come at 4.4 s); empty = the drops as they were. BURST_IN .9 tried: too many sacks under 2 s, so PRO.BURST_IN .6 stays. Judgment numbers set by measurement (AI games): rusher speed in the block 2.4-2.9 yd/s (NFL 2.4-3.4), closest rusher at 2 / 2.5 / 3 s 4.3 / 3.3 / 3.0 yd (NFL 4.2 / 3.4 / 3.0), sacks by how long he holds it near the NFL's; overall sacks stay low (1.5-2%, NFL 6.3%) because the AI QB throws early (median 2.0 s, NFL 2.7): the next job */
    LOOK: { ON: 1, CALL_PRESS: 1.8, WIDE: 6, NEAR: 10, SHADE_Y: 2, CUSH: [[2, 5], [5, 8], [8, 10]], TEAM: { PRESS: 1.0, CUSH: 1.2, SHADE: 0.5 },
      T: { man1: [0.16, 0.54, 0.15, 0.15, 18, 71, 11], man2: [0.23, 0.58, 0.13, 0.07, 15, 79, 6], c0: [0.08, 0.36, 0.26, 0.31, 19, 60, 21], c2: [0.08, 0.45, 0.28, 0.18, 11, 61, 28], t2: [0.08, 0.45, 0.28, 0.18, 11, 61, 28], c3: [0.04, 0.27, 0.33, 0.37, 18, 48, 34], c4: [0.03, 0.27, 0.35, 0.35, 15, 49, 36], c6: [0.07, 0.38, 0.29, 0.26, 14, 58, 28], zone: [0.04, 0.27, 0.33, 0.37, 18, 48, 34] } },      /* v1.50 VARIED LOOKS (owner, Dec 23 2026: 'sometimes press and sometimes not ... doesn't look the same every play ... take away one then the other, inside outside shade'; sim.js lookSet). Each outside corner draws his own look every snap (the two corners are near independent in the NFL: same shade 47% vs 43% by chance). T[coverage] = NFL 2023 shares (BDB 2026 tracking, outside WR vs his corner at the snap, 24,364): press (<2 yd), 2-5, 5-8, 8+ yd off; then inside / head-up / outside shade (%). man1 = 1-high man (c1, b1 ...), man2 = 2-high man (c2m), zone = any other zone. CUSH = the yards in each off bucket; SHADE_Y = how far inside or outside (NFL medians 2.2 / 1.9). A shaded man corner plays that leverage (head-up: the coverage's rule). TEAM (JUDGMENT, from the NFL team range): each defense's own lean, fixed by its team: press share x e^(+-PRESS), cushion +-CUSH yd, inside shade x (1 +- SHADE). A coordinator's PRESS call now leans his man corners to press (CALL_PRESS x the share: 16% -> about 29%, JUDGMENT; 3 gave 52% press on Cover 2 man, the NFL 23%), OFF takes press away and adds TECH.OFF_ADD yd (and OFF_OVER over the top) to each off corner; before, the call set every man corner the same */
    ACCEL: { ON: 1, A: { QB: 7, OL: 6, DL: 7, LB: 8, DB: 8.5, WR: 9, TE: 8, RB: 8, K: 7, X: 8 }, DEC_K: 1, VEC_K: 4, FREE_T: 0.5 },      /* v1.59 STOPS AND STARTS (bulletin #328; sim.js accelCap): the most a man's speed may change, yd/s2, by position (about the NFL's 99th percentile peak, PC 3D's 2023 tracking table: QB 6.9, OL 5.3-6.6, DL 6.5, LB 8.0, DB 8.1, WR 8.9, TE 7.9, RB 7.3); DEC_K scales the braking limit */
    SNEAK: { ON: 1, FALL: 1.5, LUNGE: 0.7 },      /* v1.56 QB SNEAK (sim.js stepRun): the QB falls forward FALL yd past the line (+ LUNGE). NFL: a sneak rarely gains more than a yard or two; about 81% convert with 2 or less to go */
    WIDE: { ON: 1, SPLIT: 1, SLOT: 0.9, FADE: { SL: 6, X: 10 }, OOB_R: 1.5 },      /* v1.57: SLOT = the share of the hash the slot man keeps his field place by (the owner's yes, Dec 23) */      /* v1.55 FIELD WIDTH (#347; sim.js outMan / al / setRoute; NFL 2021 tracking): from a hash the outside man of a spread side keeps his place on the field (SPLIT 1 = all of the hash; NFL widest man 10.3-10.5 yd from the sideline from either hash or the middle), and his go route fades to SL yd from the sideline by X yd (NFL go routes caught 5.6 yd from it). Bunch, stack, tight sets and player-made plays are left alone */
    REL: { ON: 1, DELAY: 0.2, DELAY_RND: 0.1, ACC_K: 0.7, T_K: 1 },      /* v1.54 THE RELEASE (sim.js relOf / routeSpeed; NFL 2021 tracking): a receiver leaves DELAY s after the snap (+ up to DELAY_RND) and builds speed at ACC_K x his acceleration. NFL go routes: 0.9 yd past the line at 1.0 s, 6.1 at 2.0 s, 6.8 yd/s at 2.0 s. The QB's break times (PROG brkT) move with it (T_K) */
    RET: { ON: 1, TURN: 0.1, TURN_RND: 0.1, REACT: 0.45, REACT_OL: 0.8, REACT_RND: 0.3, OL_SPD: 0.85, BLK_REACT: 0.3, BLK_R: 12, BLK_REACH: 10, BLK_ENGAGE: 1.1, BLK_T: [0.4, 1.4], MAX_T: 12, TKL: { OL: 3, QB: 2, WR: 3, TE: 3.5, RB: 3.5, X: 3 } },      /* v1.53 INTERCEPTION RETURNS (bulletin #332; sim.js retStart / retStep): the pick is run back. The picker first gathers and turns (TURN s + up to TURN_RND, from a standstill). The offense sees it REACT s late (+ up to REACT_RND), a lineman or the QB REACT_OL s, then chases (a lineman at OL_SPD x his speed) and tackles with the contact rules at a tackle rating by position (TKL). The picker's teammates block from BLK_REACT s: each takes the nearest pursuer within BLK_REACH yd of him and BLK_R of the returner; the block holds BLK_T s. JUDGMENT numbers, measured against the NFL's return yards and pick-six share (v1.53 notes) */
    ROUTES: { HITCH: { MIN: 7.5, BACK: 1 }, SLANT: { STEM: 4.5 }, FLAT: { SL: 9 }, OUT: { SL: 6 } },      /* v1.57 (#347 / route depths, NFL 2021 tracking): SLANT breaks after a 4.5 yd stem (NFL slant break 3.8 yd past the line; was 2 yd: 1.1 past it); FLAT and OUT run to SL yd from the sideline */      /* v1.42 NFL-shaped short routes (sim.js routePts): HITCH = at least MIN yd deep, comes back BACK; SLANT = a STEM-yd stem before the break (was 2; tried STEM 3.5: no better, so not set). Set from the v1.41 route check (NFL Next Gen Stats: hitch air 7.7 yd, slant 6.0) */
    AUD: { ON: 1, HOT: { LIST: ['SLANT', 'FLAT', 'HITCH', 'OUT', 'CURL', 'GO'], DEPTH: { SLANT: 7, FLAT: 6, HITCH: 6, OUT: 10, CURL: 12, GO: 22 } } },      /* v1.39 audibles and hot routes (SIM): HOT = the routes a receiver can be switched to at the line (sim.js hotRoute); the audible keeps the defense (game.js) */
    MOTION: { ON: 1, MIN_DY: 3, TRAIL: 0, MOVE_T: 0.1, BUST: [0.12, 0.03], BUST_MAX: 0.25, BUST_T: 0.35, ZSLIDE: 1.5, ACROSS: {}, SHORT: { DY: 5 }, JET: { X: -2, PAST: 0.5, V: 0.85, FLAT_X: 1.5, DEF_X: 1.5, LAG: 0.8, DEF_V: 7.5, REACT: 0.05, ZLAG: 1 }, ORBIT: { BACK: 1.8, PAST: 0.5, V: 0.75, DEF_X: 2.5, LAG: 1.2, DEF_V: 6.5, ZLAG: 0.7 }, STACK: { BACK: 1.2, IN: 0.6, DEF_X: 3 }, BUMP: { P: 0.3, T: 0.15, KINDS: ['ACROSS', 'SHORT', 'STACK'] },
      AUTO: { short: { JET: 0.25, ORBIT: 0.2, ACROSS: 0.1 }, mid: { STACK: 0.35, SHORT: 0.05 }, deep: { SHORT: 0.05 } } },      /* v1.38: BUMP = a man defense switches instead of traveling on a set motion (JUDGMENT: 30% of the time, a 0.15 s cost on that side; the tell lies); AUTO = the AI's motion by the call's depth (JUDGMENT shares, from the v1.35-37 measures: orbit/jet help short passes, stack the middle; the rest is no motion; re-set from 200 AI games by depth: short none 3.9 / jet 6.3 / orbit 4.7 / across 4.7, mid none 7.0 / stack 7.4 / across 6.1, deep none 7.3 / across 6.9) */      /* v1.35 pre-snap motion (sim.js motionSet; JUDGMENT numbers): asked for per play (setup opts.motion), never on its own */      /* v1.31 press or off coverage, called by the coordinator (live.tech; sim.js): off = man corners start 2 yd deeper than their usual 7 */
    DC: { EV: { ON: 1, TECH: { c1: ['press', 'off'], c2m: ['press', 'off'], b1: ['press'], c0: ['off'] }, STYLE: 'BALANCED', STYLE_BIAS: { BALANCED: {}, AGGRESSIVE: { press: 0.6, blitz: 0.6, off: -0.6 }, SOFT: { off: 0.8, twoDeep: 0.6, blitz: -0.6, press: -0.4 } },      /* v1.31 (owner, Dec 20 2026: 'different styles of defense ... sometimes press ... mix it up, so one thing doesn't always work'): TECH = the man defenses he can also call with every corner pressed or played off (each its own measured MAT row, 'c1|press'); STYLE (lab setting CPU DEFENSE STYLE; createGame dcStyle) leans his pick by these yards: AGGRESSIVE presses and blitzes more, SOFT plays off and two deep (judgment) */
          REPEAT: 3, REPEAT_N0: 4, REPEAT_DECAY: 0.9,      /* v1.31: he does not want to be predictable: a call costs REPEAT yd x its share of his recent calls (the last 10 or so snaps), so whatever he leans on he moves off, and one look never shuts an offense down for long (judgment) */
          TEMP_Y: 0.6, FD: 4, MIX: { short: 0.5, mid: 0.3, deep: 0.2 }, GE: [1, 2, 3, 5, 7, 10, 15],      /* v1.30 THE COORDINATOR PICKS BY EXPECTED YARDS (owner, Dec 20 2026: step 4 of the decision plan; game.js dcPick): for each defense, what it gives up against what this offense does here: MAT[defense][run|short|mid|deep] = [average yards (a pick -15), share gaining 1, 2, 3, 5, 7, 10, 15+ yd], measured with the AI offense (tools/realism/dcmatrix.js, 400 plays a cell, 1st-and-10 at the 35); his own book of the offense (how often it runs here, its mix of short/middle/deep passes from MIX on, how much better than normal it does at each) weights them; a play that moves the sticks counts FD yd more; TEMP_Y yd of unpredictability (a Gumbel draw) so he still mixes it up */
          /* v1.47: MAT re-measured on the v1.46 engine (dcmatrix 400 a cell, 14 defenses + 6 press/off) and averaged with the old table (less noise); 200 unseen AI games: the offense 6.86 -> 6.79 net a dropback, 27.3 -> 27.0 points */
          MAT: {c1: {run: [5.17,0.917,0.811,0.676,0.477,0.286,0.11,0.013],short: [4.79,0.807,0.788,0.728,0.544,0.216,0.032,0.01],mid: [8.03,0.649,0.642,0.637,0.561,0.465,0.319,0.136],deep: [10.52,0.649,0.641,0.633,0.593,0.52,0.372,0.247]},c3: {run: [4.95,0.885,0.743,0.571,0.438,0.326,0.129,0.013],short: [3.72,0.584,0.57,0.55,0.436,0.266,0.135,0.025],mid: [7.13,0.601,0.599,0.587,0.532,0.463,0.326,0.092],deep: [7.5,0.64,0.627,0.599,0.538,0.459,0.314,0.155]},t2: {run: [5.6,0.919,0.843,0.716,0.504,0.244,0.104,0.035],short: [3.25,0.531,0.521,0.481,0.333,0.163,0.1,0.053],mid: [5.35,0.54,0.525,0.512,0.47,0.414,0.307,0.119],deep: [6.14,0.611,0.593,0.569,0.491,0.421,0.313,0.116]},c4: {run: [4.97,0.89,0.821,0.685,0.473,0.18,0.065,0.022],short: [3.34,0.623,0.597,0.551,0.389,0.197,0.045,0.021],mid: [6.31,0.611,0.604,0.591,0.528,0.432,0.328,0.08],deep: [7.1,0.661,0.66,0.641,0.59,0.498,0.378,0.144]},c0: {run: [4.02,0.728,0.603,0.482,0.172,0.068,0.033,0.03],short: [5.51,0.706,0.665,0.621,0.454,0.285,0.103,0.041],mid: [9.98,0.651,0.651,0.65,0.633,0.555,0.438,0.208],deep: [13.05,0.631,0.627,0.627,0.609,0.568,0.451,0.288]},c2: {run: [5.74,0.9,0.796,0.667,0.471,0.26,0.099,0.04],short: [2.34,0.443,0.427,0.399,0.231,0.114,0.061,0.029],mid: [4.17,0.479,0.461,0.445,0.362,0.308,0.233,0.076],deep: [7,0.604,0.597,0.584,0.496,0.425,0.335,0.18]},c2m: {run: [4.85,0.874,0.774,0.646,0.418,0.216,0.073,0.02],short: [6.73,0.837,0.834,0.821,0.71,0.394,0.17,0.076],mid: [5.78,0.611,0.597,0.589,0.544,0.454,0.267,0.065],deep: [4.75,0.526,0.514,0.498,0.454,0.375,0.242,0.106]},c6: {run: [5.33,0.915,0.837,0.724,0.52,0.246,0.064,0.027],short: [2.22,0.512,0.483,0.443,0.289,0.133,0.042,0.011],mid: [4.65,0.514,0.501,0.488,0.441,0.367,0.293,0.077],deep: [7.88,0.649,0.645,0.641,0.574,0.486,0.375,0.177]},pv: {run: [6.17,0.897,0.809,0.702,0.574,0.343,0.171,0.043],short: [4.24,0.656,0.633,0.589,0.454,0.282,0.141,0.018],mid: [6.48,0.584,0.579,0.57,0.506,0.456,0.339,0.129],deep: [7.16,0.65,0.647,0.636,0.587,0.492,0.402,0.113]},b1: {run: [4.59,0.857,0.713,0.581,0.386,0.272,0.073,0.013],short: [5.64,0.805,0.776,0.733,0.57,0.318,0.09,0.03],mid: [9.98,0.749,0.748,0.746,0.718,0.653,0.459,0.174],deep: [9.27,0.643,0.643,0.643,0.601,0.534,0.37,0.218]},fz: {run: [4.91,0.882,0.761,0.618,0.432,0.2,0.098,0.012],short: [5.92,0.685,0.669,0.659,0.552,0.439,0.268,0.059],mid: [8.73,0.655,0.649,0.641,0.607,0.536,0.395,0.148],deep: [9.03,0.693,0.684,0.676,0.623,0.548,0.394,0.182]},six: {run: [4.1,0.81,0.696,0.512,0.31,0.188,0.099,0.019],short: [5.45,0.811,0.79,0.766,0.589,0.28,0.051,0.024],mid: [8.74,0.702,0.702,0.702,0.663,0.558,0.4,0.154],deep: [9.8,0.661,0.661,0.661,0.627,0.565,0.393,0.213]},sb: {run: [4.58,0.879,0.7,0.532,0.301,0.207,0.123,0.02],short: [3.73,0.615,0.55,0.517,0.358,0.248,0.142,0.032],mid: [6.44,0.577,0.573,0.548,0.501,0.45,0.314,0.089],deep: [7.68,0.639,0.608,0.575,0.511,0.447,0.338,0.156]},bear: {run: [4.36,0.708,0.512,0.367,0.297,0.237,0.1,0.052],short: [6.62,0.821,0.806,0.764,0.541,0.281,0.087,0.038],mid: [10.14,0.726,0.726,0.726,0.686,0.597,0.366,0.182],deep: [11.91,0.641,0.641,0.639,0.611,0.528,0.357,0.242]},"c1|press": {run: [5.17,0.917,0.811,0.676,0.477,0.286,0.11,0.013],short: [3.31,0.597,0.525,0.458,0.305,0.14,0.046,0.024],mid: [6.04,0.514,0.504,0.491,0.423,0.382,0.315,0.147],deep: [10.27,0.61,0.598,0.585,0.527,0.475,0.367,0.277]},"c1|off": {run: [5,0.895,0.794,0.661,0.466,0.275,0.119,0.006],short: [5.76,0.837,0.831,0.816,0.653,0.338,0.079,0.011],mid: [9.81,0.793,0.782,0.778,0.729,0.669,0.492,0.158],deep: [10.75,0.698,0.694,0.69,0.662,0.607,0.504,0.276]},"c2m|press": {run: [5.29,0.9,0.802,0.688,0.461,0.237,0.087,0.025],short: [5.46,0.692,0.655,0.6,0.475,0.3,0.173,0.079],mid: [3.78,0.48,0.445,0.418,0.341,0.304,0.235,0.036],deep: [5.08,0.497,0.487,0.47,0.427,0.358,0.269,0.119]},"c2m|off": {run: [4.98,0.889,0.797,0.665,0.436,0.236,0.071,0.024],short: [7.25,0.86,0.859,0.857,0.806,0.5,0.163,0.069],mid: [7.49,0.718,0.709,0.705,0.661,0.605,0.438,0.063],deep: [5.87,0.567,0.564,0.559,0.514,0.475,0.351,0.116]},"b1|press": {run: [4.43,0.831,0.692,0.542,0.365,0.262,0.082,0.013],short: [4.9,0.666,0.573,0.527,0.379,0.248,0.137,0.053],mid: [8.84,0.62,0.611,0.604,0.557,0.504,0.424,0.214],deep: [10.63,0.625,0.617,0.614,0.544,0.486,0.411,0.266]},"c0|off": {run: [4.34,0.748,0.621,0.492,0.199,0.089,0.044,0.033],short: [7.58,0.877,0.876,0.871,0.784,0.533,0.137,0.029],mid: [10.69,0.796,0.796,0.796,0.78,0.724,0.524,0.182],deep: [11.17,0.71,0.71,0.71,0.693,0.649,0.502,0.246]}} },
          HOT_PASS: { ON: 1, N: 3, YDS: 7, SHARE: 0.25, P: 0.7, N0: 2 },      /* v1.21: a pass concept called 3+ times for 7+ yd a play, and at least a quarter of his last 8 calls, makes the coordinator call (70% of the time) the defense with the lowest expected yards against it (each scheme starts at the concept's average, 2 plays' weight) (judgment, not tuned) */
          ON: 1, SPY_P: 0.35, SPY_HOT: 5, N0: 4, RUN_PRIOR: { S: 0.6, F: 0.5, M: 0.4, L: 0.2 }, YDS: { run: 4.3, short: 4.5, mid: 7, deep: 9 }, HOT_N: 3, HOT_YDS: 6, HOT_K: 1.4,
      W_RUN: 1.0, W_DEEP: 1.0, W_SHORT: 0.35, PREVENT: 3, GOAL_K: 0.5, TEMP: 0.9 },      /* v0.96 (game.js dcPick): THE CPU DEFENSIVE COORDINATOR in a game. N0: how many plays of a normal team he assumes before he trusts his book; RUN_PRIOR: how often a normal team runs on short (3 or less), medium and long yardage; YDS: a normal gain for a run and a short, middle and deep pass; a run play gaining HOT_YDS+ over HOT_N tries makes him HOT_K x as worried about runs; the W_ weights turn worry into a lean toward rushers and few deep safeties (runs), deep safeties (deep passes) or zone defenders (short passes); TEMP: his noise (higher = harder to read) */
    FRONTS: {      /* v0.95: TE_STRONG: against a 2x2 the called defense takes the TE's side as its strength (plays.js liveCtx; passes too). CALLED: a run lines up in the called defense (sim.js setup / setupRun) and each man gets his run job from where he stands (BOX_W: a backer or DB within 8 yd deep and 7 yd of the ball is a front man); without a called defense the fronts below are used. v0.91 (ON from v0.93): the run fronts (sim.js setupRun): the share of each, and where the 4 linemen and 3 backers line up (yd past the line, yd across with the TE's side negative). WIDE is the old front. A safety comes down to 7.5 yd, 3 yd to the TE side, on 35% of runs (8 in the box) */
      ON: 1, CALLED: 1, TE_STRONG: 1, BOX_W: 7, BOX_LB: 11, NONE: 6, LINE_FIRST: -1, COVER_BEST: 1, COVER_NONE: 4, PULL_FRONT: 1, EDGE: 1, DRAW_ZONE: 1, PULL_NO_REACH: 1, COVER: 1.5, IZ_ADD: 0.1, IZ_RND: 0.6, P: { wide: 0.25, over: 0.3, under: 0.3, bear: 0.15 }, SAFETY_P: 0.35, SAFETY: [7.5, -3],
      SET: {
        wide: { dl: [[1.3, -5.6], [1.3, -1.4], [1.3, 1.4], [1.3, 5.6]], lb: [[4.5, -9], [4.5, 0], [4.5, 6]] },
        over: { dl: [[1.3, -4.3], [1.3, -2.3], [1.3, 0.5], [1.3, 4.3]], lb: [[4.5, -6.5], [4.5, -1.5], [4.5, 3.5]] },      /* 5-tech and 3-tech to the TE, 1-tech and 5-tech away; the Sam over the TE */
        under: { dl: [[1.3, -5.8], [1.3, -0.6], [1.3, 2.4], [1.3, 4.6]], lb: [[1.3, -6.8], [4.5, 0.5], [4.5, 4.5]] },      /* the line shifted away; the Sam on the line outside the TE */
        bear: { dl: [[1.3, -4.3], [1.3, -2.1], [1.3, 0], [1.3, 2.1]], lb: [[1.5, -6.8], [4.5, -2.0], [1.5, 4.6]] },      /* both guards and the center covered; a backer on the line at each end */
      },
    },
    FITS: { ON: 1, LB_ON: 0, LB_OUT: 0, BOX: 3, BACKSIDE: 0, PULL_KEY: 0, TRAP_READ: 0, TRAP_K: 0.08, TRAP_X: 0.2, TRAP_W: 2.0, DECLARE_X: 1, NEAR: 2, MAX_T: 2.0, DL_X: -0.8, DL_W: 1.0, LB_X: 1.5, LB_W: 3.0 },      /* v0.94: LB_ON stays 0. FILL THEN CHASE is built (BOX, used only with LB_ON): it fixed the backers' pursuit (OUTSIDE and TOSS back to their v0.93 numbers) but didn't touch TRAP and sent OUTSIDE ZONE against WIDE from 6.4 to 8.4, so it stays off. TRAP_READ (the trapped lineman reads it and squeezes instead of penetrating, TRAP_K a rating point, sits TRAP_X past the line, closes up to TRAP_W across): tried and off, it made TRAP better (6.9). In detail: a backer leaves his gap once the back heads out past the tackle box (BOX: 3 yd from the middle, still moving out) and runs his pursuit angle; LB_OUT (leave when the ball is that far beyond his slide) and BACKSIDE (the far backer stays home) tried and off; PULL_KEY (backers read a pulling guard sooner) tried and off: it fixed TRAP only by wrecking COUNTER. v0.91 (ON from v0.93 for the linemen; LB_ON: 1 for the backers too, off: they stopped pursuing outside runs): GAP FITS on runs (sim.js defStep): until the back is 1 yd past the line or within 2 yd (at most 2 s), a free lineman attacks his gap (.8 yd into the backfield, within 1 yd across of where he lined up) and a free backer (or a safety in the box) fills downhill to 1.5 yd past the line, sliding with the back up to 3 yd (one gap and a bit); the contain men keep contain */
    RUNREAD: { DL: [0.10, 0.25], LB: [0.40, 0.65], DB_MAN: [0.55, 0.85], DB_DEEP: [0.70, 1.00], DEF_K: 0.02,
      LB_FLOW: 0, FLOW_DEPTH: 1.5, FLOW_X: 1, FLOW_NEAR: 3, PLAYSIDE: 0, PULL: 4, PULL_X: 1, PULL_SPD: 6.5, PULL_A: 14, REACH_K: 0.25, REACH_MAX: 5, MOVE: 1, REBLOCK: 0, REBLOCK_R: 2, REBLOCK_LEV: 0.7, QB_FAKE: 0.9, QB_FAKE_V: 5, QB_DRIFT_V: 3, DRAW_SELL: 0.05, DRAW_RUSH: 1, QBDRAW_W: 2.0, QBDRAW_DROP: 7, QBDRAW_READ: 0.5, LANE_COST: 0.5, LANE_HOLE: 0.4,      /* v0.85: LANE_COST / LANE_HOLE: sim.info.runRead(), the back's lane read for the AI and the bots (cost a yd across, and a yd off the hole); not in use by the AI yet (see the v0.85 notes) */
           /* v0.83: PULL: a lineman whose linebacker is over 4 yd across pulls along 1 yd behind the line (opening his hips: up to 6.5 yd/s, building at 14 yd/s2; v0.83 6 and 10) until level with him, then turns up on him. REACH_K: a defender lined up outside his blocker, toward the hole, starts the contest .25 a yd ahead (a reach block on a man outside you is hard) (LB_FLOW, PLAYSIDE: tried and off; see the v0.83 notes). v0.86: INSIDE is inside zone: PLAYS.inside.playside: the blockers given a linebacker take the ones nearest the hole (the backside one goes free); COMBO_LB: 0a lineman doubling the down lineman comes off onto his linebacker when the backer comes within 4 yd of him (not after a fixed .6 s). v0.84 (#275, nobody stands around): MOVE: a receiver given no block runs with the play like a blocker whose man got off him (toward the defender nearest the ball). REBLOCK (picking up a new man and blocking him again) is in but off: it took away nearly every loss and sent outside runs to 8 yd a carry. DRAW_SELL: on a DRAW the defensive linemen rush the passer until .05 s after the handoff (they get no early win against the pass-set) (no shedding, not in the back's lane). QB_FAKE: after the handoff the QB runs a .9 s bootleg fake away from the run at 5 yd/s, then drifts after the play at 3 yd/s */
      GEO: { ON: 0, DOWN_K: 0.25, DOWN_MAX: 3, TRAVEL0: 1.5, TRAVEL_K: 0.12 },      /* v0.92 (OFF: with the fronts on it lowered every run alike and did not narrow the swings between fronts): block difficulty by the geometry at contact (sim.js geoFit): a down block (the man on the far side of the blocker from the hole) starts .25 a yd ahead for the blocker (at most 3 yd); a blocker who came over 1.5 yd to get there starts .12 a yd behind */
      IZ_COMBO_ADD: 0.4, IZ_COMBO_RND: 0.6, IZ_TAKE_LEV: 0, IZ_TAKE_P: 0.15, IZ_TAKE_WIN: 1.5, PLAYS: { inside: { playside: 1 }, tackle: { hand: 0.75, blk: [['TE', 'DL1'], ['OL1', 'DL2'], ['OL2', 'DL3'], ['OL3', 'DL4'], ['OL4', 'LB1'], ['OL5', 'LB2'], ['WR1', 'DB1'], ['WR2', 'DB2'], ['WR3', 'DB3']] } } },      /* v0.83: OFF TACKLE as POWER: the playside blocks down, the backside guard (OL4) pulls to the playside linebacker, the backside tackle climbs to the middle one, the backside linebacker is left; the handoff comes at .75 s (was .45; .6 in v0.83) so the puller is there first. Before, OL4 and OL5 climbed to LB2 and LB3 on their own side and the playside linebacker was free on every snap */      /* v0.78: run defenders start on a read, not a timer (before: LBs stood 0.70-1.05 s, DBs backpedalled 0.90-1.40 s, whatever the play). A lineman feels his blocker fire out (.10-.25 s); a linebacker reads the guards and the backfield flow (.25-.45 s, the read step); a corner in man reads his receiver turn into a block (.45-.70 s); a deep defender reads the line and the backfield (.55-.85 s); .02 s quicker per rating point over 5. A DRAW's fake still holds the LBs and DBs (its own delays on top) */
           /* v0.86 INSIDE as real INSIDE ZONE (PLAYS.inside.playside): the lineman nearest the linebacker over the hole (the center or a guard) takes him; whoever had him takes that lineman's down man. The climber doubles the down man first, IZ_COMBO_ADD s past COMBO_T plus up to IZ_COMBO_RND s more (drawn each run: a late climb lets the backer fill the hole). The man taking over the down man from the next spot starts IZ_TAKE_LEV behind, and on IZ_TAKE_P of runs the down man beats him at once (IZ_TAKE_WIN leverage). Tried and dropped: the climb ending when the backer comes within 2.5–4 yd (no effect); the unblocked backside backer filling the backside A gap (lined up 6 yd from the hole, he never got there in time; no effect) */
    TURN_UP: 2,      /* v0.75 (SIM): a route that keeps going toward the sideline after its last point (a flat, an out) turns up the field 2 yd from the line, the rest of his run goes upfield. Before, he ran in place against the line (stuck at 1 yd, his speed still pointing out of bounds) and could not get back to a ball led 2.5 yd inside */
    JUNK: 1,      /* v1.25: a throw-away (THROW_AT with junk: into the ground at a man's feet, or out of bounds) is uncatchable: before, a defender near the spot picked off 1 in 6 balls thrown at a man's feet */
    PLANT: { ANG: 2.0, BRAKE: 20, PIVOT: 3.0 },      /* v1.23: a cover man whose target swings 2+ rad behind him (his man stopped and came back) plants: brakes at 20 yd/s2 and turns at up to 3 yd/s (judgment: a DB's plant-and-drive) */
    TURN_W0: 14, TURN_V: 3, PIVOT: 1.2,                 /* turn rate: 14 rad/s standing, 3.2 at 10 yd/s; under 1.2 yd/s he faces anywhere */
    CUT_FROM: 0.5, CUT_MIN: 0.3, CUT_K: 0.4,            /* off his heading by more than .5 rad he brakes to cos(angle) of his speed; a route break: 1 - .4 x angle, at least .3 (a 90-degree break at 37%) */
    HAND_V: 0.45,                                       /* a run: the RB has the ball at 45% of his speed at the handoff (the steps into the mesh) */
    OL_CHASE: 6.5,                                      /* v0.34: a lineman whose man got by him keeps moving toward the play at 6.5 yd/s */
    STUN_BRAKE: 8,                                      /* after a missed tackle he slows at 8 yd/s2 while he recovers */
    INT_CAP: 2.5,
    BACK: { STOP: 0.6, BACK: 0.8 },      /* v0.39: carrier, stick back: stopped at 60% back, past that he turns and runs backwards (up to 80% of his speed) */
    TACKLE: {      /* v0.49 tackling physics (weights in lb) */
      MASS: { QB: 225, RB: 215, WR: 200, TE: 250, OL: 315, DL: 290, LB: 240, DB: 195 },
      BASE_V: 3, EXP: 0.3, MIN_K: 0.75, MAX_K: 1.2, P_MAX: 0.97, BEHIND_K: 0.92, GANG_R: 2.0, GANG: 0.06,      /* mass x speed scaling; arm tackles from behind; a second man within 2 yd +6% */
      FALL_K: 0.18, FALL_MAX: 1.5, HEAD_K: 0.35, STUMBLE: 0.35, STUMBLE_K: 0.03,      /* fall forward .18 s of his forward speed (max 1.5 yd), 35% of it head-on; a broken tackle costs 35% of his speed (-3% a rating point) */
    },
    CONTACT: {      /* v0.65 step 2: a tackle is a contact, not a roll (sim.js contactTry / holdStep). Weights are each man's own (p.wt); abilities from p.ab */
      W0: 0.02, W_LAT: 0.03, ADJ: 2.5, ADJ_K: 0.08, W_FAST: 0.03, V_CTRL: 7, W_ELU: 0.012, W_TKL: 0.012, W_JUKE: 0.25, W_MIN: 0.02, W_MAX: 0.7,      /* WHIFF: 5%, +6% a yd/s the runner slides sideways past what the tackler can follow (2.5 yd/s, +8% a tackling point), +3% a yd/s he comes in over 5 yd/s (out of control), +-1.2% a point of elusiveness or tackling, +25% into a juke */
      HIT: 0.6, KB_MAX: 1.5, ANG: [1.0, 0.8, 0.55],      /* the hit: 60% of the tackler's momentum goes into the runner (a big man head-on can knock him back, at most 1.5 yd/s); grip by angle: head-on 1, side .8, from behind .55 (an arm tackle) */
      DECEL: 11, TK_A: 0.08, PW_A: 0.08,      /* wrapped up, he slows DECEL yd/s/s x (the tacklers' grip / his drive); grip = weight/220 x (1 + 8% a tackling point) x angle, summed over everyone on him; drive = weight/220 x (1 + 8% a power point) */
      BRK: 0.1, BRK_EXP: 2,      /* he breaks free at .5 a second x (drive / grip)^2 */
      TRIP_V: 5, TRIP_K: 0.8,      /* v0.69 BALANCE: grabbed from the side or behind while running fast, he can be tripped: he goes down at .8 a second for each yd/s he is over 5 yd/s (at 9 yd/s: 3.2 a second, about .3 s). Head-on is momentum, not balance */
      STRIDE: { T: 0.2, V: 2.5, PW: 0.3, V_MIN: 1.0 },      /* v0.79: wrapped up, he loses his stride after .2 s: from then on he churns at most 2.5 yd/s (+.3 a power point, at least 1), times his drive / their grip when they outweigh him. Before, a receiver grabbed from behind ran on at 5-6 yd/s and dragged the tackler 4.6 yd on average */
      JUKE_BITE: [2, 6], JUKE_BOOST: 1.0,      /* v0.87: the juke's extra miss chance (W_JUKE) counts only as far as the tackler has committed: none when he closes at 2 yd/s or less (broken down), all of it at 6+. During the cut he runs at .9 of his speed (ARCADE: 1.25, faster) */
      MOVES: { SPIN_R: 1.8, SPIN_SPD: 0.7, W_SPIN: 0.3, STIFF_SPD: 0.95, W_STIFF: 0.2, POW_K: 0.08, PLANT: 0.08, PLANT_SPD: 0.6 },      /* v0.90 (#280): a juke plants first: .08 s keeping his line at .6 speed, then the cut (JUKE plantT .08; .12 cost .2 yd a carry, for the 3D page's plant-and-cut) */      /* v0.87: the JUKE button makes the move that fits the nearest pursuer: square in front within 1.8 yd a SPIN (he runs at .7 of his speed through it; +30% miss on that man, as much as he has committed); from the side a STIFF ARM (from behind, a cut) (.95 speed; +20% miss x his weight over the man's, +8% a power point); else a JUKE (the cut, W_JUKE). Each works on that one man only */
      FALL: 0.6,      /* v0.83: brought down while going forward, he falls forward up to .6 yd (x his drive / their grip, at most 1); the ball is spotted where it lands */
      STOP_V: 0.6, MIN_HOLD: 0.2, MAX_HOLD: 2.5,      /* down when he is under .6 yd/s after at least .2 s, or after 2.5 s in a pile */
      F0: 0.002, IMP0: 6, F_STRIP: 0.002, SEC_K: 0.06, LOST: 0.5,      /* FUMBLE (runs and QB runs): .2% x (the hit's force / a 220-lb man closing at 6 yd/s)^2, +.2% when a second man gets on him; -6% a point of ball security; half are lost */
    },
    RUNB: {      /* v0.48 run blocking with leverage: each blocker sets up on the hole side of his man (SET_X behind, SET_Y across) */
      SET_X: 0.85, SET_Y: 0.45, SEAL_K: 0.2, WASH: 1.2, WASH_MAX: 1.5, CUT_SHED: 2.0, WIN0: 0.36, WIN_K: 0.06, WIN_PLAY: { outside: -0.3 },      /* a reach block (outside run) is harder to win */
           /* toward the hole he flows at 20%, washed away 1.2 yd/s (at most 1.5 yd); a cutback to his side: full flow and his block runs out twice as fast; he wins the angle 50% + 6% a rating point (blk - def), else his man is free to flow */
    },
    SMART: {      /* v0.41 Stage 5: the offense's smarts */
      SET_R: 7, SET_K: 2.0, SET_V: 1.4, SET_MAX: 2.5, SET_WAIT: 0,      /* v0.43: back to the v0.41 settle (owner: it was fine; the real problem was the scramble drill starting too easily) */      /* settle: defenders within 7 yd push him across, at most 1.4 yd/s and 2.5 yd from his spot */
      SCR_DEEP: 12, SCR_SHORT: [4, 10], SCR_W: 9, SCR_Y: 5, SCR_VY: 2.5,
      PL_R: 12, PL_DEEP: 12, PL_OVER: 2, PL_UNDER: 1.2, SPY_X: 3, SPY_K: 0.8, SPY_COME: 1.5,      /* v0.44 scramble defense: plaster the nearest receiver within 12 yd (a 12+ yd deep man takes a deep one), 2 yd over / 1.2 yd under; no one = spy the QB 3 yd past the line at 80% speed, coming up once he is within 1.5 yd of it */      /* scramble drill: 12+ yd = a deep man; short men work 4-10 yd past the line, 9 yd outside the QB */
      CHIP_FROM: 9, CHIP_R: 1.2, CHIP_HOLD: 0.25, CHIP_ADD: 0.35, CHIP_MAX: 1.4, CHIP_EDGE: 2,      /* RB chip: the edge rusher within 9 yd on his side; contact 1.2 yd, he stays .25 s, the rusher loses .35 s; he gives up after 1.4 s; only on a 5+ man rush or an edge 2+ points better than the tackle */
      COMBO_R: 2.5, COMBO_T: 0.6, COMBO_ADD: 0.25,      /* run combo: the down lineman within 2.5 yd, doubled for .6 s, holds .25 s longer */
    },
    PRO: {                                              /* v0.38 STAGE 4: pass protection (sim.js proInit / proStep). SIM only. */
      SLIDE: 12,      /* v0.81: the slide: a blocker with no man takes the free rusher nearest him across the line, up to 12 yd away (the REACH rule leaves a spare blocker idle when the free man is over 3.5 yd across) */
      CHECK_REL: 7,      /* v0.75: the check release: a back with a route who starts within 7 yd of the QB stays in to block when the rush has a man nobody picked up (else he runs his route) */
      REACH: 3.5, HELP_R: 3,                            /* a blocker takes a rusher within 3.5 yd across from him; a spare one doubles a pair within 3 yd */
      B0: 2.1, BK: 0.35, NOISE: 0.8, BMIN: 1.3, BMAX: 6, HELP: 0.8, BACK_BLK: 4,      /* beat time: 2.5 s + .35 s a rating point of blk over def, +-0.8, 1.3 to 6 s; +0.8 s doubled; a back blocks as a 4 */
      PUSH0: 2.6, PUSHK: 0.18, PUSH_MIN: 0.2, PUSH_MAX: 3.0, HELP_PUSH: 0.8,      /* the push toward the QB: 1.5 yd/s + .18 a rating point (def - blk), less when doubled */
      APPROACH: 0.75, SET_SPD: 5, CONTACT: 0.95, ENGAGE: 1.1, COLLAPSE: 1.0,      /* the rusher comes at 75% speed, the blocker sets at 5 yd/s; contact .95 yd; driven within 1.6 yd of the QB = free */
      EDGE_Y: 5, ARC_X: 1.5, ARC_Y: 1.5, BURST: 1.0,
      EDGE_W: 3.2, EDGE_DEEP: 2.5, EDGE_PUSH: 2.0, EDGE_SHED_X: 0.5, EDGE_LATE: 1.0, BURST_IN: 0.6, IN_EXTRA: 1.0, EDGE_TURN: 0.35, FLOOR: 2.5, FLOOR_SOFT: 1.5,      /* v0.39 the pocket: edges are ridden 3.2 yd wide of the QB and on past him; inside push stops 3.5 yd behind the line (soft over 1.5 yd) */      /* ... a rusher who beats his block comes off it at 60% of his speed */                /* an edge rusher (5+ yd off the ball) arcs to a point 1.5 yd behind and 1.5 yd outside the QB */
    },
    SPY: { ON: 1, DEPTH: 4.5, K: 0.9, COME: 1.0, T0: 0.3 },      /* v1.04 (SIM): the QB spy (sim.js spyStep): a linebacker mirrors the QB DEPTH yd past the line at K x his speed from T0 s, and comes after him when the QB breaks the pocket or gets within COME yd of the line */
    ROLL: { NO_DRILL: 1, ON: 1, T0: 0.25, X: 5.5, Y: 8, DRIFT: 0.35, BOOT_FAKE: 0.6, BOOT_READ: 1.0, BITE_P: 0.5, BITE_T: 0.5 },      /* v1.02 (SIM): called rollouts and bootlegs (sim.js qbStep): the QB heads from T0 s for a spot Y yd outside the ball and X yd behind the line (a bootleg first fakes the handoff the other way for BOOT_FAKE s), then drifts toward the sideline; the throw on the move uses the usual on-the-move rules (his type) */
    QBP: { ON: 1, MIX: [['GUNSLINGER', 0.2], ['MANAGER', 0.2], ['TIMING', 0.2], ['IMPROVISER', 0.2], ['PROCESSOR', 0.2]],      /* v0.99 step 6: QB PERSONALITIES (brain-adapter read rules; sim.js gives each QB one from his id, the same every game, any type with any one).
        NEED: x the room he wants before he throws; DEEP: added room he wants on a deep route (15+; minus = takes contested shots); LEAD: s earlier than usual he looks at a route (throws before the break); READ_DT: s per read;
        CLOCK: s after a normal drop when he skips to his back (later on a deeper drop; 0 = none); CHECK: x the room his checkdown needs; AWAY: x his chance to throw it away under pressure. First guesses, set once. */
      SET: {
        GUNSLINGER: { NEED: 0.8, DEEP: -0.4, LEAD: 0, READ_DT: 0.45, CLOCK: 0, CHECK: 1.2, AWAY: 0.5 },
        MANAGER: { NEED: 1.15, DEEP: 0.3, LEAD: 0, READ_DT: 0.4, CLOCK: 2.5, CHECK: 0.7, AWAY: 1 },
        TIMING: { NEED: 1, DEEP: 0, LEAD: 0.15, READ_DT: 0.35, CLOCK: 2.8, CHECK: 1, AWAY: 1 },
        IMPROVISER: { NEED: 0.95, DEEP: -0.1, LEAD: 0, READ_DT: 0.45, CLOCK: 0, CHECK: 1, AWAY: 0.6 },
        PROCESSOR: { NEED: 1, DEEP: 0, LEAD: 0.05, READ_DT: 0.3, CLOCK: 2.8, CHECK: 0.85, AWAY: 1 } } },
    QBT: {      /* v0.70 step 4: QB TYPES. spd = his top speed (yd/s; every QB was 7.2), acc = added to his accuracy in the pocket, move = how much worse a throw on the move is (x the v0.60 on-the-move error).
                   A QB's type comes from the setup (the lab's QB TYPE setting), else from his id (MIX: 35% POCKET, 35% HYBRID, 20% SCRAMBLER, 10% DUAL THREAT), the same every game. */
      POCKET: { spd: 6.4, acc: 0.6, move: 1.4 }, HYBRID: { spd: 7.0, acc: 0, move: 1.0 }, SCRAMBLER: { spd: 7.8, acc: -0.3, move: 0.75 }, DUAL: { spd: 8.4, acc: -0.6, move: 0.85 },
      MIX: [['POCKET', 0.35], ['HYBRID', 0.35], ['SCRAMBLER', 0.2], ['DUAL', 0.1]],
    },
    DROP: {      /* v0.67 step 4: the QB's drop by the play's category (from the shotgun, 5 yd back): how far back (yd), how long to the top (s), the hitch at the top (s), steps (for the 3D page).
                   QUICK = a 1-step (the slant and hitch game), MIDDLE / SIDELINE = a 3-step from the gun (5-step timing under center), DEEP = a 5-step from the gun (7-step timing), SCREEN = drift and wait. */
      QUICK: { back: 1.0, t: 0.45, hitch: 0.1, steps: 1 }, MIDDLE: { back: 2.5, t: 0.9, hitch: 0.3, steps: 3 }, SIDELINE: { back: 2.5, t: 0.9, hitch: 0.3, steps: 3 },
      DEEP: { back: 4.0, t: 1.35, hitch: 0.35, steps: 5 }, SCREEN: { back: 2.5, t: 0.9, hitch: 0.6, steps: 3 },
      HOT_R: 2.5,      /* the AI QB reads from the top of his drop (plus the hitch); before that he only throws if a rusher is within 2.5 yd, or (v0.68) a rusher is unblocked: a hot read */
      PROG: { STEM: 14, SPD_K: 0.85, ACC_T: 0.35, CUT_T: 0.15, EARLY: 0.15 },      /* v0.70 THROW ON TIME: each route's break time = the distance to its first cut (a straight route: 14 yd) / (85% of his speed) + .35 s to get going + .15 s for the cut. The AI QB throws to a man no earlier than .15 s before his break, unless he is pressured, the rush is free, or time is up */
      RUSH_HOLD: 0.15,      /* v0.68: the rush gets off the ball .15 s after the snap (was .35 s for every mode: a bot rule) */
    },
    LINE: {      /* v0.66 step 3: pass protection as a contest (sim.js lineInit / lineStep). Replaces the beat-time roll and the fixed push. */
      K: 0.08, DRIFT: 0.19, DRIFT_EDGE: 0.24, RATE: 1.4, SIG: 0.25, L_MIN: -0.6,      /* leverage L (0 even, 1 = he is past his man): it drifts to the rusher .37 a second inside (.43 on the edge: a block cannot be held forever), plus RATE x his edge in the move he is using, plus noise (.48 a root-second; v0.68: was .55 before the rush got off the ball at .15 s) */      /* v0.73: DRIFT .37 -> .30, DRIFT_EDGE .43 -> .36, SIG .48 -> .25. Measured right (league teams, real dropbacks; v0.66 was set against the fake sacks score.js counted before v0.67), some rusher had beaten his block by 2.5 s on 84% of dropbacks; NFL about 40-45% (ESPN pass block win rate 55-65%). Now 54%. The noise was most of it: five rushers each on a random walk, the first to reach 1 wins early v0.75: DRIFT .30 -> .22, DRIFT_EDGE .36 -> .27: with the QB now standing in on time, some rusher had won by 2.5 s on 60-65% of dropbacks; now 46-49% (NFL 40-45%). v0.81: .22 -> .19 / .27 -> .24 once the slide (PRO.SLIDE) left no rusher free at the snap: 52% -> 47% (NFL 40-45%). */
      HELP: 0.6, CTR_T: 0.8, CTR_L: 0.25, CTR_J: 0.15,      /* a second blocker adds .6 of a man to the anchor and the feet; a stalled rusher (under .25 after .8 s) switches moves once: a jolt of .15 plus his edge in the new move */
      PUSH: 1.6, PUSH_K: 1.2, EDGE_V: 2.6,      /* the bull rush drives the pocket back 1.6 yd/s x (.5 + 1.2 x power edge + L/2); the speed rush runs the arc at 2.6 yd/s x (.6 + speed edge + L/2) */
      UP_L: 0.5, BAT_UP: 0.12, BAT_FREE: 0.03,
      RUN_DRIFT: { DL: 0.2, LB: 0.3, DB: 0.6 }, RUN_RATE: 1.4, RUN_SIG: 0.3, FIT_SIG: 0.4, FIT0: -0.09, FIT_PLAY: { outside: -0.3 }, FIT_LEV: 1.2,      /* the fit also sets where the contest starts: leverage = -2.2 x (feet - quickness + noise), so a defender who beats the first step badly is through at once */      /* RUN BLOCKS: the defender's leverage drifts .45 a second for a lineman (.6 LB, .65 DB: they take blocks on the move), plus RUN_RATE x his edge (anchor and run-stopping against the blocker's drive), plus noise; at 1 he is off the block. The first fit (who wins the angle) is the blocker's feet against the defender's quickness, plus noise, less .09 (the defender reads it first: about 36% of angles are won inside) and .3 more on an outside run (a reach block: about 6%) */      /* v0.83: RUN_DRIFT DL .45 -> .2, LB .6 -> .3 (DB .65 -> .6), RUN_SIG .5 -> .3, FIT_LEV 2.2 -> 1.2: measured on league teams (tools/realism/runs.js) a defensive lineman was off his block by 2.5 s on 86-98% of runs and by 1 s on 42-78% (the fit started about a quarter of them already through); NFL about 30% within 2.5 s. Now 38-79% by 2.5 s, 25-44% by 1.5 s v0.84: FIT_SIG .25 -> .4: the first contact decides more runs both ways (a lineman who wins the snap is in the backfield: losses 1% -> 4-7% on inside runs). */
      RUN_PUSH: 1.2, PEN_MAX: 2.5,      /* the line drives him back 1.2 yd/s x (the blocker's edge - his leverage/2), or he drives into the backfield (at most 2.5 yd) */      /* batted: a rusher still in front of his man (L under .5) gets his hands up when the ball comes out: 12% (in the lane); one already free, on the move, 3% */
    },
    SIZE: {      /* v0.64 each player's own height (in) and weight (lb): his position's average and spread (1 sd), drawn from his id, the same every game. Standing reach = 1.33 x height; JUMP = his vertical (in) */
      QB: [75, 1.5, 225, 9], RB: [71, 1.6, 212, 12], WR: [73, 2.2, 200, 13], TE: [77, 1.2, 250, 8], OL: [77, 1.3, 315, 11], DL: [76, 1.6, 290, 22], LB: [74, 1.2, 240, 8], DB: [72, 1.5, 195, 8], K: [73, 2, 200, 12],
      RCH: 1.33, JUMP: { WR: 35, DB: 36, RB: 34, TE: 32, LB: 33, QB: 30, DL: 30, OL: 27, K: 28 },
    },
    DEPTH: { DB: 2, LB: 1, DL: 1, DROP: { DB: [0.2, 0.6], LB: [0.5], DL: [0.5] } },      /* v0.64 each team's backups (generated in the lab): a nickel or dime puts real DBs on the field, not a linebacker. The nickel back is nearly a starter (.2 under the DBs' average; he plays most snaps in today's game), the dime back .6 under, a backup LB or DL .5 under */
    CATCH: {      /* v0.53: who gets hands on the ball (sim.js catchStart / catchLand). Replaces the ring, the catch roll and the INT rolls in SIM. */
      /* v1.51 CALIBRATED TO THE NFL (BDB 2026, 2023 season: catch rate by the target's separation from the nearest defender when the ball gets there: under 1 yd 34%, 1-2 58%, 2-3 74%, 3-5 83%, 5+ 86%; the lab was 41 / 53 / 66 / 73 / 75, now 35 / 55 / 73 / 78 / 84 in 200 AI games). Changed: the throw's error ANG .021 -> .015 (+.0045 -> .003 a point under 10), LEN .04 -> .02 (+.01 -> .005): an average QB's miss is now 1.8 deg and 4.5% of the distance, not 2.5 deg and 9% (open throws were thrown low or past the man 16% of the time); HANDS .96 -> .97 and BULLET_CLOSE .04 -> .02 (drops on open throws 5% -> 3.7%); PBU .6 -> .7 (a defender on him at the catch: tight windows completed 41% -> 35%); BAT_P .08 -> .035 (balls batted at the line) */
      RALLY_R: 15,      /* v0.82: when the ball is thrown, every cover man within 15 yd of where it is going rallies to it (each after his own reaction: REACT seeing the QB, later with his back turned). Before, only the nearest one and those within 4 yd did; the rest kept dropping into their zones while the ball was in the air and the catcher had 4+ yd before anyone touched him */
      SEE: 1.75, REACT: 0.3, REACT_DEF: 0.02, BACK_LATE: 0.35,      /* a zone defender (eyes on the QB), or a man defender facing within 100 deg of him, sees the throw and breaks after .3 s (v0.77: was .15; see the v0.82 notes) (-.02 a rating point); back to the QB: he reads the receiver and turns .35 s before the ball gets there */
      REACH: 1.0, LUNGE: 0.7,                           /* hands at 1 yd; a lunge or dive reaches .7 yd more, at a cost */
      HANDS: 0.97, HANDS_K: 0.012, LUNGE_K: 0.45, BULLET_CLOSE: 0.02, BULLET_D: 10,      /* clean catch 93% at catch 5 (+1.2% a point); a full lunge loses 45%; a bullet thrown under 10 yd is 4% harder to handle */
      PBU: 0.7, PBU_DEF: 0.04, SECURE: 0.35, PBU_BLIND: 0.7, LATE_POW: 2,      /* v1.26: LATE_POW: a defender who gets there after the ball does knocks it out by (1 - late/SECURE)^2 of PBU, not in a straight line: once the ball is in the receiver's hands he has to rip it out (.1 s late: 31% not 43%; .2 s: 11% not 26%). Judgment, from the AI game numbers: 1-2 yd windows completed 42% */
           /* the catch takes .35 s to secure: a defender who gets a hand to it in that time knocks it out 60% (+4% a point), less the later he gets there; through the receiver's hands (he never saw the ball) at 70% of that */
      MISS_WHY: 0.85, INT_EDGE: 0.3, INT_HANDS: 0.35, INT_DEF: 0.04, INT_FREE: 0.5, TIP: 0.2,      /* a defender who saw the ball and is .3+ yd closer to it than the receiver plays it himself: catches it 35% (+4% a point; 50% with no receiver there); a break-up by a level defender who saw it is picked 20% */
      ANG: 0.015, ANG_PER: 0.003, LEN: 0.02, LEN_PER: 0.005,      /* v0.53 the throw's error (gaussian, 1 sd): direction 1.2 deg + .26 deg a point of accuracy under 10 (acc 5: 2.5 deg = 1.3 yd at 30 yd), distance 4% + 1% a point (acc 5: 9% = 2.7 yd at 30 yd); x (1 + RUN_SCATTER x his speed) on the move */
      MOVE_FWD: 0.03, MOVE_SIDE: 0.08, MOVE_BACK: 0.2, BACK_SHORT: 0.015,      /* v0.60 throwing on the move, by the way he is moving against the throw (per yd/s): stepping into it +3%, across his body +8%, falling away +20% error, and the ball comes up 1.5% short a yd/s falling away */
      PRESS_R: 2.5, PRESS_K: 0.8,      /* v0.60 a rusher within 2.5 yd when the ball comes out: up to +80% error (he can't step into it or finish), from 0 at 2.5 yd */
      HIT_R: 2.2, HIT_P: 0.6, HIT_K: 2, HIT_SHORT: 0.15,      /* v1.52: HIT_K 3 -> 2, HIT_SHORT .25 -> .15, set by measurement: a throw he was hit on was caught 6-15% of the time, 70% of them nowhere near the man (NFL 2021, BDB 2023: a QB hit on the play, passes caught 39%; now 42% in 200 AI games). Short (5-9 yd) INs, a fifth of them thrown under pressure, went from 45-54% caught to 63% (NFL 63%) */      /* v0.60 hit as he throws: a rusher within 2.2 yd when the ball comes out hits him 60% at contact (less farther off): a wounded duck, 3x the error and 25% short */
      BAT_R: 1.5, BAT_LANE: 1.1,      /* v0.66: a rusher's hands reach about 1.1 yd to either side (was .8) */ BAT_P: 0.035, BAT_DEF: 0.01, BAT_LOB: 0.3,      /* v0.60 batted at the line: a rusher between the QB and 1.5 yd past the line of scrimmage, in front of him and within .8 yd of the ball's line, gets a hand on it 8% (+1% a rating point; a lob, which climbs over him, 30% of that) */
      OWN_SPD: 1,      /* on the ball everyone runs at his own speed (receivers r.spd, defenders spdFull) */
      PULL: { ON: 1, R: 2.5 },      /* v1.71 PULL HELP (#381; sim.js throwAt, NEW's THROW_AT with help: 1): an aimed throw that lands within R yd of where a receiver will be (his own lead spot) goes to him; farther off it lands where aimed. The QB's miss (accuracy, feet, pressure) is added as always */ INTD: { ON: 1, FROM: 8, K: 0.06, MAX: 0.5 },      /* v1.70 DOWNFIELD INTERCEPTIONS (sim.js catchLand; owner Dec 24): on a ball past FROM air yards, a defender who gets there first or tips it catches K more a yard past FROM (up to +MAX). NFL 2023 (BDB 2026 targets): INT 1.3% at 0-9 air yards, 3.5% at 10-19, 6.6% at 20+, 2.4% overall. Lab before (60 AI games): 2.1 / 2.3 / 2.9, 1.6 overall; now 2.3 / 5.0 / 4.0, 2.5 overall, points unchanged (22.8 -> 22.7). K is a judgment: 10-19 a little high, 20+ a little low */ THRU: 0.6, THRU_PAST: 1.5, THRU_DEF: 1.5,      /* v1.62 RUNNING THROUGH THE CATCH (sim.js; the v1.52 trial, now with the NFL ball speed, BODY.BALLV). The target times his run to be at the spot when the ball is, never slower than THRU x his speed, aiming THRU_PAST yd past it, so he no longer pulls up and waits there; a defender breaking on the ball aims THRU_DEF yd past the spot, where the man is going. NFL 2023 (BDB 2026) vs the lab, all targets: the nearest defender closes 0.66 yd a second of flight (lab with the NFL ball and no THRU: 0.71, 38% caught with under 1 yd of room; with THRU: about 0.35-0.4, 21%; NFL 18%). THRU_DEF 0 gave 5.7% interceptions (the man ran away from his defenders' spot), 3 gave 33 points a game; 1.5 is the judgment between. Missing = no run-through */
      LEAD_FIX: { IN_Y: 2.5, SET: 1 },
      SIDELINE: { IN: 0.3, FEET: 0.85 },
      LINE_LEN: 1,      /* v0.73: a bullet's long/short miss becomes a high/low miss at the receiver (the ball's slope where he is) */      /* v0.73: a ball landing out (or inside the 1-yd margin) that the receiver can reach while standing in bounds (.3 yd or more inside the line) is caught in bounds 85% of the time (his feet: a toe tap); before, the landing spot decided it */
      HELD_K: 2.5,      /* v0.72: a rusher still held by his blocker (engaged, not winning) counts as 2.5 x farther away for the pressure error and a hit */      /* v0.72: the lead goes where a man past his route's end is really going, and stays 2.5 yd inside the sideline */
      HGT: 1, RELEASE: 1.1, CHEST: 0.72, VERR: 0.5, VERR_LOB: 0.5,      /* v0.64 the ball's height: it leaves the QB's hand at 110% of his height (over his head: about 6'10" for a 6'3" QB) and is aimed at the receiver's chest (72% of his height). The miss up or down is half the spread (in angle) of the miss left or right: most of a high or low release already shows as long or short (LEN), which he runs to; a lob comes down steeply, so half again of what is left */
      LOW: 0.25, COMF: 0.55, HIGH_K: 0.25, LOW_K: 0.35,      /* under .25 yd it is in the dirt; a catch above his standing reach (a jump) loses 25% a yd, one under .55 yd (a scoop) 35% a yd */
      LANE_R: 0.9, LANE_P: 0.35, LANE_DEF: 0.03, LANE_INT: 0.35,      /* a defender who sees the throw and is within .9 yd of where the ball passes, with the ball under his top reach, gets a hand on it 35% (+3% a point, less the farther off); 35% of those he catches, the rest are tipped away */
      HP_K: 0.5,      /* a ball above both men's standing reach goes to whoever gets higher: the knock-down chance moves 50% a yd of top-reach difference */
    },
    NO_SAFE: 1,      /* v0.57: no free moment after a catch (TK_SAFE .25 s, none vs man): a defender who is there can tackle him at once; whether one is there is up to the coverage */
    CHASE: { DELAY: 0.25, K: 1.0, CONTAIN: 0, SHED: 0.5 },      /* v1.68 (owner: the D-line let a scrambling QB by): SHED 1.0 -> 0.5, a rusher still in his block when the QB breaks the pocket gets off it in .5 s (.25 if winning it), not a full second (a judgment, no NFL number). v0.60: a QB out of the pocket: the rush turns on him after .25 s (was .5) at its own full speed (was 92%). CONTAIN (the widest rusher aims that many yd outside him) tested at 1.5 and dropped: it gave a QB running for the sideline more room */
    DSPD: 1,      /* v0.55: before the catch every defender runs at his own speed (spdFull: rating x position) instead of the average WR speed x .95 (PRE_DEF); matching a receiver he runs as fast as him, never over his own top speed */
    MAN: {      /* v0.54: man coverage as a chase (sim.js manStep). Replaces MAN_OFF / MAN_SPD / MAN_CATCH / drive / bail in SIM. */
      REACT: 0.25, REACT_DEF: 0.025, REACT_MIN: 0.1, REACT_MAX: 0.4,      /* he plays where the receiver was .25 s ago (-.025 a rating point), moving the way he was moving then: a break shows up late */
      CUSH: 5, BACKPEDAL: 2.5, SPEED_K: 1.5, SPEED_CUSH: 0.3,      /* v0.98: against a receiver faster than he is, a man defender plays 1.5 yd deeper per yd/s of the receiver's edge and starts giving ground 30% sooner per yd/s (guesses, set once, not tuned) */      /* off coverage: with the receiver coming at him he gives ground, faster as the cushion runs out: standing still 1 + 5 yd off, the receiver's speed at 1 yd (never under 2.5 yd/s once he moves) */
      NO_READ: 1, PRESS_TAU: 0.1,      /* v0.68: a man defender does not also stand and backpedal through the zone read delay (REACT): his lag is tau above. A press corner (on the line, hands on him) feels the release: his lag is .1 s */
      SPD_AB: { WR: 4.13, DB: 3.41, LB: 3.48, K: 0.6 },      /* v0.68: a defender's top speed comes from a speed rating, not his coverage rating: an average DB is as fast as an average WR (league means: WR speed 4.13, DB 3.41, LB 3.48 coverage); each coverage point over his position's mean is .6 of a speed point */
      MIRROR: 3,      /* v0.55: a back still behind the line is mirrored from depth: the defender stays at least 3 yd off the line (or where he is, if closer) until the back crosses it */
      READ_DECEL: 6,      /* v1.22: a receiver slowing by 6+ yd/s2 (as he saw it) is breaking off a stop route: the man defender plays the slowing, not full speed (judgment) */
      OVER: 1.0, GAIN: 2.0,                             /* he aims 1 yd over the top of him (plus the Stage 3 leverage); he runs at the receiver's speed + 2 yd/s for each yd he is off his spot, never over his own top speed */
    },
    COVER: {
      ZONE_NO_MAN: 1, QTR_SINK: 1, QTR_LEAD: 0.5,      /* v0.52: quarters: the corner sinks over #2 when #1 stops short; the safety leads #2's break .5 s */
           /* v0.52: a pure zone (no man defender) does not turn its zone LBs into man on the RB / TE; a deep LB (Tampa 2 middle) never does */                                            /* v0.37 STAGE 3: coverage rules (sim.js pmStep and the man branch). SIM only. */
      FLAT_DY: 9, FLAT_X: 6, QTR_HW: 7, QTR_IN: 8,      /* a short zone 9+ yd off the middle is a flat; a receiver under 6 yd in it is a flat threat; a deep zone 7 yd wide or less is a quarter (inside if within 8 yd of the middle) */
      SINK_X: 12, SQUAT_X: 9, QREAD_X: 7, CUSH: 3.5, KEEP: { RUN: 6, SPEED_K: 1.5 }, SHADE: 2.5, SHADE_DIFF: 0.4,      /* v0.98: a deep zone defender gives ground before a vertical reaches his cushion (from 6 yd out, matching the receiver's speed at the cushion), and keeps 1.5 yd more cushion per yd/s a receiver is faster than he is (guesses, set once) */      /* CUSH: a deep defender on a receiver keeps 3.5 yd over him and never comes forward while the receiver runs at him */               /* Cover 3 flat sinks to 12 yd under #1; Cover 2 corner squats at 9; quarters safety: #2 past 7 yd going vertical = his man */
      QHELP_X: 5, QHELP_MIN: 15, HALF_Y: 0.6,           /* quarters safety helping on #1 stays 5 yd over him (at least 15 deep); a Cover 2 safety only gets 60% of the way from his hash to the receiver (the sideline hole) */
      ROTATE: 1, ROT_POS: 20,      /* v0.59: out of a disguise each coverage player takes the job nearest where he lined up (best fit at the snap; a linebacker or lineman costs 20 yd extra on a deep zone or a wide receiver in man) */
      SPACE: 1,      /* v0.59: zone spacing: each zone defender owns the grass halfway to the next zone defender at his level (the outside man to the sideline): no gaps between zones */
      SLOTS: 1,      /* v0.59 ADVANCED setup: a narrow deep zone is a quarter only in a 2-high shell; a zone-family scheme with a man-checked corner keeps its hook men in zone; real DBs take the deep slots, a fill-in the shallowest */
      NO_PEEK: 1,      /* v0.58: the phone's v3.09 "a receiver whose route never enters a zone gets the nearest underneath zone defender in man" is off: no one knows a route before the snap (it ran in C4 SOLO, MABLE, TITE and MUG) */
      READ: 1,      /* v0.56: the middle-of-field safety and the hook defenders play read rules (sim.js pmMof / pmHook); the phone's "most dangerous receiver" score (DEEP_SCORE_*) and SHORT_KEEP no longer run in SIM */
      MOF_W: 10, MOF_W_LB: 6, MOF_X: 8,      /* middle of the field: he owns the deep middle 10 yd each side of the middle (the Tampa 2 linebacker 6); a receiver past 8 yd there going vertical is a threat: one, he plays over him; two, he splits them, deeper than both */
      HOOK_CARRY: 5, HOOK_R: 7,      /* a hook defender takes the nearest route in his area within 7 yd, carries a vertical to 5 yd past his depth, then lets him go to the safety and sinks under him (walls the dig and the curl) */
      HAND_VY: 3, HAND_K: 0.6,                          /* a receiver crossing faster than 3 yd/s and already .6 of the zone width out of a short zone is passed on */
      LEV: 1.0, TRAIL_X: 0.6,                           /* man leverage 1 yd (1-high: outside, 2-high: inside and .6 yd underneath, no help: inside) */
      PRESS_FROM: 4.5, PRESS_X: 1.3, JAM: [0.5, 0.06], JAM_T: 0.5, JAM_K: 0.55, BEAT_T: 0.3,      /* no deep help: man corners within 4.5 yd press at 1.3; a jam (50% + 6% a rating point) slows the receiver to 55% for .5 s, a lost jam turns the corner .3 s late */
    },
    EYES: {                                             /* v0.33: zone defenders read the QB (sim.js eyesStep / doPump). SIM only. */
      REACT: 0.35, REACT_DEF: 0.02, BUILD: 0.8,         /* a stare (a held receiver button) or a rollout starts to move them after .35 s (less for a better defender), fully after .8 s more */
      LEAN_DEEP: 2, LEAN_SHORT: 1.5, RATE: 2.5, BACK: 1.5,      /* how far a deep / short zone shifts toward the eyes (yd), how fast, how fast it comes back */
      ROLL_V: 2.5, ROLL_Y: 12,                          /* rolling out faster than 2.5 yd/s sideways: the eyes go 12 yd to that side */
      LATE_FROM: 0.8, LATE: 0.25,                       /* leaning 0.8+ yd the wrong way when the ball goes: he breaks up to .25 s late */
      JUMP: { ON: 1, R: 6, MAX_X: 15, LEAD: 0.4, T: 1.2, W: [0.36, -0.202, 0.06, 0.196, 0.246, 0.013, 0.055, -0.261, 0.121], NOISE: 0.5, NOISE_DEF: 0.15 },      /* v1.32 (sim.js eyesStep; owner, Dec 20 2026: defenders' own choices) JUMP THE ROUTE OR HOLD THE ZONE: an underneath zone defender who sees the QB staring at a man within R yd of him (no deeper than MAX_X) decides once: jump (drive at where the receiver is going, LEAD s ahead, for up to T s) or hold. W = the yards jumping saves, as a straight line in what he can see (closeness/5, the receiver's depth/10, his own depth/10, receivers behind him, how long the QB has stared, (his rating-5)/2, the receiver's speed/5, the receiver coming toward him), fitted on 9,470 plays each played both ways with the AI QB reacting (tools/realism/jumpdata.js); he jumps when it says yes, misjudging by NOISE yd (less for a better defender). Small: about .1 yd a time it comes up */
      PUMP_STARE: 0.6, PUMP_DECAY: 0.5,                 /* a pump counts as .6 s of staring; each pump after the first works half as well */
      BITE_REACT: 0.12, BITE_T: 0.45, BITE_SPD: 0.95, BITE_DEF: 0.06, BITE_R: 15, BITE_Y: 5, BITE_DEEP_X: 3, BITE_MAN_X: 10,      /* the bite: .12 s after the pump, for .45 s, zone defenders within 15 yd drive at the faked receiver (a deep one comes up 3 yd); a better defender bites less; his man bites only on a route under 10 yd */
    },
    PURSUIT: {                                          /* v0.32 STAGE 2: pursuit angles, leverage, contain (sim.js pursue / pursuitPlan / containAim) */
      HOLD_K: 1.0,                                      /* run blocks hold this share of their ARCADE time */
      FLOW: 5, FLOW_FROM: 1.0,                          /* once the RB has the ball, a blocked defender 2.5+ yd to the side of him slides along the line toward him at 5 yd/s (his blocker goes with him) */
      DEPTH: 1.2, DEPTH_MAX: 4,                         /* each pursuer after the first aims 1.2 yd deeper per rank (at most 4): between the runner and the goal line */
      INSIDE: 0.8,                                      /* a linebacker comes inside-out: .8 yd toward the middle of the field */
      FILL: { ON: 1, DECLARE: 1, W: [0.052, -0.218, 0.072, 0.014, 0.143, -0.014, 0.046, -0.011], NOISE: 0.5, NOISE_DEF: 0.15 },      /* v1.33 (sim.js pursue; owner, Dec 20 2026: defenders' own choices) FILL OR STAY OVER THE TOP: on a run, once the runner is within DECLARE yd of the line, a deep defender (8+ yd off) decides once: fill (come straight at the meeting point) or stay deep as the last line (the old way: DEPTH a rank + SAFE_DEPTH). W = yards filling saves, a straight line in what he can see (how far/10, how far across/10, the runner past the line/5, his speed/5, unblocked team-mates near the runner, blockers in front of the runner, (his rating-5)/2), fitted on 22,082 runs each played both ways with the AI back steering (tools/realism/filldata.js); he fills when it says yes, misjudging by NOISE yd. Filling won almost everywhere (92%); about .1 yd a run */
      DEEP_X: 8, SAFE_DEPTH: 3, SAFE_NEAR: 6,           /* a defender 8+ yd off the ball is a deep man: he stays 3 yd deeper until the runner is within 6 yd */
      YAC_FIT: 0.8,                                     /* v1.22: after a catch a defender in front of the receiver fits him at the meeting point, .8 yd on the goal-line side (judgment) */
      CONT_X: 2, CONT_OUT: 1.0, CONT_AHEAD: 1.2, CONT_HIT: 1.6,      /* contain on a run: until the runner is 2 yd past the line, stay 1 yd outside him and 1.2 yd in front; within 1.6 yd, tackle */
    },                                       /* a pursuer aims at the meeting point with the runner, at most 2.5 s ahead */
    ARRIVE: 0.25,                                       /* within .25 yd of his spot he just steps onto it */
  },
  TE_IN: 5.0,                                           /* an inline TE lines up 5 yd from the ball: 1.5 yd outside the tackle (ARCADE: wherever the play puts him) */
  LOOK: { H: 2.0, W: 0.34, HELM: 0.12 },                /* a figure 2.0 yd tall, 0.68 yd wide, helmet 0.24 yd across (ARCADE 2.15 / .42 / .17) */
};
SIM_OVR.RUN = Object.assign({}, CFG.RUN, { BLK_SPD: 7.5 });   /* blockers 7.5 yd/s (ARCADE 9.0) */
SIM_OVR.RUNPLAYS = Object.assign({}, CFG.RUNPLAYS, {      /* v0.87: run plays that exist in SIM only (ARCADE has the four) */
  counter: { name: 'COUNTER', mesh: [-4.4, -2.5], hole: [3, -4.3], hand: 0.85, kick: true, pull: ['OL4', 'OL5'], blkAdd: 0, wrAdd: 0, noise: 1.25, push: 1.0,
    blk: [['OL1', 'DL2'], ['OL2', 'LB3'], ['OL3', 'DL3'], ['OL4', 'DL1'], ['OL5', 'LB2'], ['TE', 'LB1'], ['WR1', 'DB1'], ['WR2', 'DB2'], ['WR3', 'DB3']],      /* the backside end is left: the counter step and the back going away from him are what hold him */
    how: ['GT counter: the back steps away, then comes back. The backside guard pulls and kicks out the end; the backside tackle pulls through the hole onto the linebacker; the playside blocks down.', 'Slow to hit, so a fast backside chase or a penetrating lineman kills it; against a defense flowing to the first step, a big hole.'] },
});
Object.assign(SIM_OVR.RUNPLAYS, {      /* v1.35: needs BODY.MOTION (without it the sim runs it as OUTSIDE) */
  jet: { name: 'JET SWEEP', jet: true, jetX: -3.6, mesh: [-3.3, -1.6], hole: [2.5, -16], hand: 0.2, blkAdd: -0.9, wrAdd: 0, noise: 3.0, push: 0.6,
    blk: [['TE', 'LB1'], ['OL1', 'DL1'], ['OL2', 'DL2'], ['OL3', 'DL3'], ['OL4', 'DL4'], ['OL5', 'LB2'], ['WR1', 'DB1'], ['WR2', 'DB2'], ['RB', 'LB3']],      /* JUDGMENT: the line reaches like OUTSIDE, the back leads on the backer */
    how: ['The slot comes across at full speed in jet motion and takes it as he passes the QB: he is already flying to the edge.', 'Beats a slow edge and a defense that is late sliding over; the man covering him chases from behind. A fast end or a backer who sees it first stops it.'] },
});
Object.assign(SIM_OVR.RUNPLAYS, {      /* v0.88 */
  trap: { name: 'TRAP', mesh: null, hole: [2.5, -0.8], hand: 0.45, kick: true, pull: ['OL4'], blkAdd: 0, wrAdd: 0, noise: 1.0, push: 1.0,
    blk: [['TE', 'DL1'], ['OL1', 'LB1'], ['OL2', 'LB2'], ['OL3', 'DL3'], ['OL4', 'DL2'], ['OL5', 'DL4'], ['WR1', 'DB1'], ['WR2', 'DB2'], ['WR3', 'DB3']],      /* the man over the playside guard is left on purpose and trapped by the backside guard; the guard and tackle go straight up to the backers; the center blocks back; the backside backer is left */
    how: ['Quick up the middle: the defensive tackle is let through and kicked out by the pulling backside guard.', 'Beats a hard-charging lineman; a lineman who sits and reads it closes the hole.'] },
  ozone: { name: 'OUTSIDE ZONE', mesh: [-4.4, -3.0], hole: [3.5, -9], read: true, blkAdd: -0.9, wrAdd: 0, noise: 1.5, push: 0.8,
    blk: [['TE', 'DL1'], ['OL1', 'LB1'], ['OL2', 'DL2'], ['OL3', 'LB2'], ['OL4', 'DL3'], ['OL5', 'DL4'], ['WR1', 'DB1'], ['WR2', 'DB2'], ['WR3', 'DB3']],      /* each man reaches the man playside of him (REACH_K gives the defender outside him the start); the uncovered guard climbs to the middle backer; the backside backer is left */
    how: ['The line steps playside together (reach blocks on the move: -0.9, as OUTSIDE); the back reads the edge: bounce it, cut it up, or cut it back.', 'Takes what the defense gives; few losses when the back reads it right.'] },
  toss: { name: 'TOSS', mesh: [-4.6, -5.0], hole: [4, -14], hand: 0.35, pull: ['OL1', 'OL2'], blkAdd: -0.5, wrAdd: 0.3, noise: 2.5, push: 0.7,
    blk: [['TE', 'DL1'], ['OL3', 'DL2'], ['OL4', 'DL3'], ['OL5', 'DL4'], ['OL1', 'DB1'], ['OL2', 'LB2'], ['WR1', 'LB1'], ['WR2', 'DB2'], ['WR3', 'DB3']],      /* a quick pitch wide; the playside guard and tackle pull out in front (the tackle to the corner, the guard to the middle backer); the wideout cracks back on the outside backer */
    how: ['A pitch to the edge with the guard and tackle out in front; the wideout cracks the outside backer.', 'Fast to the edge; if the end beats the reach or the corner comes up, a big loss.'] },
});
Object.assign(SIM_OVR.RUNPLAYS, {      /* v1.04: the QB keeps it (sim.js: runPl.qb; the back becomes a blocker) */
  qbsneak: { name: 'QB SNEAK', mesh: null, hole: [1, 0], hand: 0.15, qb: 'sneak', blkAdd: 0, wrAdd: 0, noise: 0.8, push: 1.0,
    how: ['From under center the QB follows the center straight ahead (the A gap).', 'For a yard: hard to stop on 3rd or 4th and inches, little more.'] },
  qbdraw: { name: 'QB DRAW', mesh: null, hole: [3, -1], hand: 0.75, drop: true, dropMax: 1.0, qb: 'draw', blkAdd: 0, wrAdd: 0, noise: 1.0, push: 0.4,
    blk: [['OL1', 'DL1'], ['OL2', 'DL2'], ['OL3', 'DL3'], ['OL4', 'DL4'], ['OL5', 'LB3']],
    how: ['The QB drops as on a pass, the line pass sets and lets the rush run upfield, then he takes it himself up the middle.', 'Beats a pass rush and dropping linebackers; a spy or a sitting lineman kills it.'] },
});
const RUNPLAYS_ALL = SIM_OVR.RUNPLAYS;      /* every run play there is (for names and drawings): ARCADE's four plus the SIM-only ones */
CFG.LOOK = { H: 2.15, W: 0.42, HELM: 0.17 };                  /* ARCADE figure (as before v0.28) */
const REALISM = ['SIM', 'ARCADE'];
/* v1.60 (#355) THE LEVEL ON PASS DEFENSE: level 1-10 (5 = as is) makes the cover men read and break as if their defense rating were DK x (level - 5) points
   higher (man trail lag, zone reaction to the QB's eyes, the break on a thrown ball: the formulas' own REACT_DEF per point), and the pass rush base RK x (level - 5)
   stronger. Level 5 returns the same config object (nothing changes). Used by the play pack (pack.js) and the measuring tools (aiqb LEVEL=). */
const LEVEL_PASS = { DK: 3, RK: 0.02, PBU: 1.5, HI: 0.6 };      /* HI: above level 5 each level counts 0.6 (level 10 plays like 8 would at full strength: 47.5% completions there was too harsh) */
const LEVEL_POCKET = { DRIFT: 0.45, LEV0: 0.5 };      /* v1.71 POCKET (#381, owner: 'Yes do all that'): pf 0 = the NFL pocket (as before), 1 = the easiest: the rushers' leverage drifts and moves (LINE DRIFT, DRIFT_EDGE, RATE) x (1 - .45 pf) and each block starts calmer (RUSH.LEV0 x (1 - .5 pf)). Time to a sack with no throw (pack, 1,775 snaps): pf 0 2.8 s, pf 1 3.85 s of game time (the phone's own clock reads about 1.5 x that: 4.3 -> about 5.8 s) */
function pocketPf(level, pocket) {      /* EASY = 1, NFL = 0, NORMAL or missing = by level: 1 at level 1 down to 0 at level 5, 0 above */
  const P = String(pocket || '').toUpperCase(); if (P === 'EASY') return 1; if (P === 'NFL') return 0;
  const lv = isFinite(level) ? Math.max(1, Math.min(10, level)) : 5; return lv < 5 ? (5 - lv) / 4 : 0;
}
function pocketCfg(C, pf) {
  if (!(pf > 0) || !C.BODY || !C.BODY.LINE || !C.BODY.RUSH) return C;
  const B = C.BODY, k = 1 - LEVEL_POCKET.DRIFT * pf;
  const nb = Object.assign({}, B, { LINE: Object.assign({}, B.LINE, { DRIFT: B.LINE.DRIFT * k, DRIFT_EDGE: B.LINE.DRIFT_EDGE * k, RATE: B.LINE.RATE * k }), RUSH: Object.assign({}, B.RUSH, { LEV0: B.RUSH.LEV0 * (1 - LEVEL_POCKET.LEV0 * pf) }) });
  return Object.assign({}, C, { BODY: nb });
}
function levelCfg(C, level, pocket) {
  if (pocket !== undefined) C = pocketCfg(C, pocketPf(level, pocket));      /* v1.71: only when the caller passes the pocket (the play pack); the lab and its films call levelCfg(C, level) as before */
  const k0 = (isFinite(level) ? Math.max(1, Math.min(10, level)) : 5) - 5; if (!k0 || !C.BODY) return C;
  const L = LEVEL_PASS, k = k0 > 0 ? k0 * (L.HI || 1) : k0, B = C.BODY, sh = function (o) { return o ? Object.assign({}, o, { REACT: o.REACT - (o.REACT_DEF || 0) * L.DK * k }) : o; };
  const nb = Object.assign({}, B, { MAN: sh(B.MAN), EYES: sh(B.EYES), CATCH: B.CATCH ? Object.assign(sh(B.CATCH), L.PBU ? { PBU: B.CATCH.PBU + B.CATCH.PBU_DEF * L.PBU * k } : {}) : B.CATCH,
    RUSH: B.RUSH ? Object.assign({}, B.RUSH, { BASE: B.RUSH.BASE * (1 + L.RK * k) }) : B.RUSH });
  return Object.assign({}, C, { BODY: nb });
}
function cfgFor(mode) { return mode === 'ARCADE' ? CFG : Object.assign({}, CFG, SIM_OVR); }
let PC_ACTIVE = CFG;                                    /* the config in use; the lab sets it from SETTINGS > REALISM. Node tests leave it at CFG (ARCADE), so their hashes do not move. */
function activeCfg() { return PC_ACTIVE; }
DEFAULT_SETTINGS.realism = 'SIM';
DEFAULT_SETTINGS.startIn = 'PLAYS'; DEFAULT_SETTINGS.snapZoom = 1.25; DEFAULT_SETTINGS.lobBy = 'RT'; DEFAULT_SETTINGS.holdPower = true; DEFAULT_SETTINGS.qbEyes = true; DEFAULT_SETTINGS.aiStyle = 'POCKET'; DEFAULT_SETTINGS.mig37 = false;      /* v0.35: HOLD TO POWER */      /* v0.28: SNAP ZOOM */      /* v0.28: the page opens in the training room (plays only); GAME = the full game with downs and CPU drives */

/* v0.45 BODY SIZE BY POSITION (views only: the 3D page and the 2D figures may read it; the sim's collision and spacing do NOT use it).
   Height and width in yards (1 yd = 36 in): QB 6'3" 225, RB 5'11" 215, WR 6'1" 200, TE 6'5" 250, OL 6'5" 315, DL 6'4" 290, LB 6'2" 240, DB 6'0" 195. */
const PC_BODY_SIZE = {
  QB: { h: 2.08, w: 0.62 }, RB: { h: 1.97, w: 0.64 }, WR: { h: 2.03, w: 0.58 }, TE: { h: 2.14, w: 0.68 },
  OL: { h: 2.14, w: 0.80 }, DL: { h: 2.11, w: 0.76 }, LB: { h: 2.06, w: 0.68 }, DB: { h: 2.00, w: 0.58 },
};

/* v0.46 the AI QB's feet and eyes (brain-adapter qbSense; SIM only). */
const PC_AIQB = {
  AUD: { ON: 1, MIN: 1.0, BUMP_P: 0.3, MAN: ['c1', 'c0', 'b1', 'six', 'bear'], SHELL_ON: 0,
    SHELL: {"c2":[0.181,0.067,0.391,0.542],"c6":[0.097,0.07,0.387,0.543],"c2m":[0.329,0.065,0.352,0.583],"c1":[0.053,0.075,0.648,0.277],"t2":[0.1,0.061,0.397,0.542],"sb":[0.071,0.126,0.873,0.001],"c0":[0.019,0.523,0.026,0.451],"pv":[0.022,0.025,0.415,0.56],"b1":[0.016,0.115,0.729,0.156],"c3":[0.042,0.111,0.474,0.415],"six":[0.016,0.218,0.429,0.354],"c4":[0.048,0.062,0.389,0.549],"bear":[0.004,0.983,0.008,0.008],"fz":[0.003,0.157,0.446,0.398]} },      /* v1.40: SHELL[defense] = [how often the coordinator calls it on a pass, then the share showing 0 / 1 / 2 deep safeties before the snap] (measured: 300 AI games, 13,408 dropbacks, tools/realism/aiqb.js AQ="AUD.DUMP=[]"; looks that disguise included). SHELL_ON 0: reading the shell this way made the AI WORSE (200 unseen games: net/dropback 7.01 off, 6.89 on with MIN 1.0 or 1.6, 6.80 with 2.5), so it is kept for later but not used */      /* v1.39 the AI QB's audible off the motion tell (brain-adapter audibleFor): MIN = yards gained by the switch (JUDGMENT); MAN = the defenses whose man runs with the slot (measured: tell MAN 100% of the time; the rest 0%) */
  EYE_T: 0.5, PUMP_P: 0.15,      /* first read from .5 s; a pump fake on 15% of OPEN throws */
  NEAR: 4.0, FRONT: 2.0, UP_MIN: 3.5, UP_SPD: 0.8, SLIDE_SPD: 0.7, SLIDE_MAX: 2.5,      /* pocket: a rusher within 3.2 yd: step up (front clear within 2 yd, at least 3.5 yd behind the line) or slide (at most 2.5 yd) */
  ESC: 2.8, ESC_LANE: 4,      /* scramble: a rusher within 1.8 yd and no defender within 3.5 yd of a spot 4 yd to one side */
  PARAMS: { MINWAIT: 1.0, B_MINWAIT: 0.45, MAXWAIT: 3.0, ST_SPACE: 3 },      /* v0.50: the brain's own settings in SIM (merged over its skill preset) */
  S_SEP: 2.0, S_OPEN: 3.0, S_HOLD_MAX: 2.8, S_ESC: 3.8, S_RUN_AFTER: 0.4, S_HABIT: 0.35, S_BREAK_T: 1.3,      /* v0.51 SCRAMBLER: needs 2 yd of room to throw the brain's man, throws to any man with 2.6+, holds to 2.8 s, escapes a rusher within 3.8 yd, runs after .4 s out with daylight; on 35% of plays he breaks the pocket at 1.3 s when his read is not there */
  AUTOLEAD: true, AUTOLEAD_R: 6, BULLET_D: 20,      /* ...; a throw of 20 yd or less goes as a bullet */
       /* v0.50: a throw within 6 yd of a receiver's lead spot is thrown to him with the sim's own lead and scatter */
  TYPES: {      /* v0.70 each QB type's own settings over these (qbStyle 'TYPE'): POCKET stays in (escapes only a rusher within 1.8 yd, rarely scrambles a forced throw);
                 HYBRID is the old POCKET style but (v0.71) escapes only a rusher within 2 yd (he steps up first); SCRAMBLER the old SCRAMBLER style; DUAL THREAT holds less, breaks the pocket sooner and runs sooner */
    POCKET: { ESC: 1.8, SCR_P: 0.2 }, HYBRID: { ESC: 2.0 }, SCRAMBLER: {}, DUAL: { S_HOLD_MAX: 2.2, S_BREAK_T: 1.0, S_HABIT: 0.5, S_RUN_AFTER: 0.15, S_ESC: 4.2 },
  },
  STEP: { ON: 0, R: 6.0, OUT: 1.5, EDGE_X: 1.5 },      /* v1.06 (SIM): the AI QB climbs the pocket when an outside rusher (OUT+ yd to his side) gets to his depth (EDGE_X yd in front of him or behind) within R yd, if the middle in front of him is clear (FRONT) and he is UP_MIN+ yd behind the line */
  TUCK: { ON: 1, GAIN: 0, REACT: 0.3, TURN: 0.3, REACH: 1.2, SHED: 0.4, LANE: 1.5, OUTSIDE: 1, HELD: 1, BEHIND: 1.0, OUT_GAP: 4.0, CLIMB: 0, CLIMB_T: 0.5, CREASE: 1.0, TYPES: { SCRAMBLER: 0.9, DUAL: 0.9, HYBRID: 0.5, POCKET: 0.15 } },      /* v1.04 (SIM): on the move he tucks it and runs when the first defender would meet him GAIN+ yd past the line (straight upfield on his side); TYPES = on how many plays each QB type sees it (a pocket passer rarely looks to run) */
  SET: { ON: 1, R: 3.0, V: 1.2, MAX: 0.45, ABORT_R: 1.8, IMPROV_P: 0.3 },      /* v1.00 (SIM): after a scramble or a move out of the pocket, with no rusher within 3 yd he stops and sets his feet before he throws (set: under 1.2 yd/s, or .45 s at most; a rusher within 1.8 yd: he throws as he is). A set throw has no on-the-move error (the sim goes by his speed at release). An IMPROVISER sets only 30% of the time */
  EV: { W: {"C":[0.1654,0.4184,-0.2109,-0.3913,0.0192,0.206,0.183,-0.2052,-0.3136,2.0835,0.2253,0.0713,-0.0495,-0.6701,-0.1592,-0.1476,0.0354,0.1877,0.3305,0.446,0.0804,0.2984],"I":[-2.8456,-0.5887,0.2941,0.6958,-0.3835,-0.4077,0.2622,0.486,0.1358,-1.1042,-0.4182,-0.0731,0.0923,1.0376,0.343,0.0213,-0.6684,-0.1238,-0.3036,-1.5103,0.081,0.1913],"Y":[-1.9857,0.5845,-0.384,0.1365,-0.0794,-0.6986,0.3577,5.7893,1.608,-7.019,1.8697,0.1139,0.2933,-2.9821,-0.2042,0.0711,0.827,0.1257,0.2797,-0.8552,8.4567,0.8023]},      /* v1.27: the fitted catch / pick / yards model (tools/realism/evlogit.js, 62,000 forced throws; features: room coming, room now, depth, distance, accuracy); with W the table TAB is not used */
    ON: 1, INT_COST: 55, INC_COST: 7, FD: 4, SHORT3: 0.3, AGGR_K: 0.6, NOISE: 1.0, NOISE_K: 0.15, LAST: 0, HB: 0.25, HOLD: [4.41,4.17,4.35,3.83,3.45,3.17,3.21,2.88,3.12,3.58,3.85,4.4,6.02,6.89] },      /* v1.27 THE EXPECTED-YARDS CHOOSER (owner, Dec 20 2026: step 1 of the decision plan): ON 1 = he decides whether to throw to the man he is reading by what the throw is worth (W: the fitted catch, pick and yards model); HOLD[by .25 s since he was set]: what holding on is worth = what dropbacks still going at that moment really ended up with when he plays this way (tools/realism/aiqb.js HOLDFIT, settled over 3 rounds of play-and-refit). Judgment, from the expected-points rule of thumb (a yard is worth about .07 points): INT_COST 55 yd (a pick costs about 4 points), INC_COST 7 yd (an incompletion costs about half a point: a down gone), FD 4 yd for a throw that moves the sticks, SHORT3 (3rd/4th down: a catch short of the sticks counts 30%), AGGR_K (a gunslinger fears the pick less), NOISE yd of misjudgment (more for a less accurate QB) */
  CALL: { ON: 1, STYLE: 'PASS', LEAN: { BALANCED: 1.0, PASS: 0.72, AIR: 0.45 },      /* v1.29 run or pass by the situation (brain-adapter.js runChance). Run chance by down: [[up to this many yards to go, chance], ...], about what NFL teams do (1st-and-10 about half; 3rd-and-1 about 6 in 10; 3rd-and-long almost never); judgment from the league's usual numbers, not fitted. STYLE (lab setting AI OFFENSE STYLE): BALANCED about the NFL average (about 42% runs over a game), PASS (default: a pass-first team; this is a passing game) about 30%, AIR about 20% */
    RUN: { 1: [[3, 0.6], [99, 0.48]], 2: [[2, 0.62], [6, 0.45], [10, 0.32], [99, 0.18]], 3: [[1, 0.62], [2, 0.45], [4, 0.22], [7, 0.08], [99, 0.04]], 4: [[1, 0.6], [3, 0.2], [99, 0.05]] },
    FIRST_LONG: 0.3, GOAL_R: 5, GOAL_ADD: 0.1, LEAD_PTS: 8, LEAD_K: 1.5, TRAIL_PTS: 9, HURRY_K: 0.25, TWO_MIN: 120,      /* 1st-and-more-than-10; inside the 5 a bit more running; 4th quarter ahead by 8+: x1.5 (run the clock); behind by 9+ in the 4th, or the last 2 minutes of a half not ahead: x.25 */
    MIX: { BASE: { outside: 0.14, tackle: 0.14, inside: 0.14, ozone: 0.14, counter: 0.12, toss: 0.1, trap: 0.08, draw: 0.05, jet: 0.09 }, SHORT: { inside: 0.45, tackle: 0.25, trap: 0.15, ozone: 0.15 }, LONG: { draw: 0.35, trap: 0.2, counter: 0.2, outside: 0.15, jet: 0.1 } } },      /* v1.38: the jet sweep joins the mix (JUDGMENT share; without BODY.MOTION the sim runs it as OUTSIDE) */      /* which run: 2 yd or less to go, 2nd/3rd-and-7+, else */
  RUNEV: { ON: 1, RUN_X: 99, EVERY: 0.1, ANG: [-45, -30, -15, 0, 15, 30, 45], DT: 0.1, T: 1.5, REACT: 0.2, REACH: 1.0, ENG_R: 1.5, OPEN: 3, POST: 2.5, OOB: 1, TURN: 0.8, HYST: 0.5, JUKE_T: 0.35 },      /* v1.28 the AI ball carrier's expected-yards chooser (brain-adapter.js runChoose; judgment numbers, see there). ON after a catch: YAC a catch 4.9 -> 5.3 in 80 AI games (before, the AI's catcher ran on the sim's automatic runner). RUN_X 99 = not on run plays: there the brain's own steering and jukes did better (4.65 yd a carry against 4.3-4.4 for every version of the chooser tried, brainruns.js 1200 carries) */
  READS: { DEEP_GAP: 3.4, DEEP_AT: 20, CLOCK2_SET: 1.2, CLOCK2: 2.9, CLOCK2_K: 0.5, FEET: 1, FEET_R: 25, FEET_SHORT: 4, AWAY_HOLD: 0.8, QUICK_MIN: 3, PRESS_ORDER: 1, ON: 1, READ_DT: 0.45, MAX_READS: 3, MID_D: 12, FLIGHT_K: 0.8, OPEN: 1.8, OPEN_AGGR: 0.8, PRESS_R: 2.2, PRESS_K: 0.6, PRESS_K0: 0.6, AWAY_P: 0.5, GROUND: 1, GROUND_BOX: 4, PRESS_RE: 0.4, DEEP: 15, SHOT0: 0.05, SHOT_K: 0.2, CHECK_OPEN: 1.2, BULLET_D: 20, EYE_UP: 0.6, RT_LEAD: 0.35, HELD: 2.5, SPOT_K: 0.4, SPOT_V: 20, SPOT_T: 0.2, BULLET_MAX: 32, ALL_EYE: 1, CHECK_K: 0.5, OWN_ALL: 1, DUMP_R: 1.8, DUMP_BOX: 4, DUMP_P: 0.7, DURESS_MAX: 26, ANT: { ON: 1, R: 0.5, K: 0.7, TW: 0, GROW: 0, MAN: 1, NEED: 0.8 } },      /* v0.73: EYE_UP: a defender over the top counts double only while the man is still running upfield (his speed downfield over .6 of his speed); on a break across or back the ball goes in front of him and a man over the top is beaten. RT_LEAD: how long before the break the QB starts looking at him (v0.74: .15 -> .35 s; with anticipation the ball comes out on the break). HELD: a rusher still held by his block (engaged, not winning) counts 2.5 x farther away when he decides to leave the pocket. SPOT_K/V/T: he also checks the spot where the ball meets his man: room there = each cover man's distance to it less .4 x his speed x the flight (distance / 20 + .2 s). BULLET_MAX: past BULLET_D (20 yd) he still throws it on a line, up to 32 yd, unless his man is going deep. v0.77: ALL_EYE: under pressure, on the run and in the scramble drill he picks, among the men with the room he wanted before (PRESS_K0 / SCR_OPEN, by the room now), the one with the most room coming; DURESS_MAX (v0.80): under pressure, on the run, in the scramble drill and on the checkdown he only throws a ball that travels 18 yd or less (the quick, safe throw; before, a third of his scramble throws and half his checkdowns went 20+ yd downfield); CHECK_K: with every read gone he takes anyone with half the room he wanted (the checkdown), else hangs in; OWN_ALL: the brain's own forced throws are off (he decides). ANT (v0.74; v0.75 settings R .5, K .7, no TW, NEED .8 from tools/realism/calib.js, which forces throws at set moments and scores what the QB could see against what really happened): anticipation: room = each cover man's distance to the catch spot when the ball gets there, carrying on his way for .3 s (his reaction) and then closing; at most 2.5 yd more than the room now */      /* v0.71 THE READ PROGRESSION (SIM): the AI QB reads one man at a time from the top of his drop: a deep play high to low (deepest route first), a middle or sideline play from its intermediate route (nearest 12 yd), a quick play by the earliest break; the back is the check-down. He reads at most 3 men, then the back; each read gets .45 s, starting no earlier than .15 s before that route breaks. He throws when his read has OPEN yd of room from the nearest defender (a defender over the top counts double) (1.8, less .8 x his aggressiveness: a gunslinger throws into 1.0; a longer route needs .8 yd more per 10 yd past 10, since the defender closes while the ball is in the air). Pressure (a rusher within 2.2 yd): his best man with 60% of that room, else a SCRAMBLER or DUAL runs out of it and a POCKET or HYBRID throws it away (half the time; else he hangs in). A shot: 5% + 20% x aggressiveness of plays he looks at his deepest route (15+ yd) first whatever the play. Nothing open: the check-down with 1.2 yd; then POCKET and HYBRID hold (the brain's forced throw at 3 s), SCRAMBLER and DUAL escape */
  SCR_UP: 0.25, LANE: 6, RUN_AFTER: 0.6, EDGE: 6, SCR_P: 0.6, SCR_LOOK: 0.5, SCR_OPEN: 3.5, SCR_MAX: 1.8,      /* a forced throw (the brain's MAXWAIT / PRESS) becomes a scramble 60% of the time when there is room; from .5 s out he throws to a man 3.5+ yd open, after 1.8 s he runs */      /* out of the pocket: after .6 s with no defender in the 6 yd ahead, or within 6 yd of the sideline, he runs */
};

/* data.js - two hand-made teams in the SHARED shape (DATA doc, "Records").
   team {id, nm, cf, dv, ow, lk:{c,d}, cr, rc, ro:[players]}; player {id, nm, ps, sl, rt, ag, pt, xp, st, cr}.
   Ids are 8 base-36 characters generated once (node crypto) and written here; never made at run time.
   sl = order inside the position; the first N per position are the starters (STARTERS below). */
const STARTERS = { QB: 1, RB: 1, WR: 3, TE: 1, OL: 5, DL: 4, LB: 3, DB: 4, K: 1 };

function P(id, nm, ps, sl, rt, ag) { return { id, nm, ps, sl, rt, ag, pt: Math.min(10, Math.round((Math.max.apply(null, Object.values(rt)) + 1.5) * 10) / 10), xp: 0, st: 0, cr: [] }; }

const TEAM_A = {
  id: 0, nm: 'HARBOR HAWKS', cf: 0, dv: 0, ow: 'ai', lk: { c: '#2b66ff', d: '#ffffff' }, cr: 0, rc: [0, 0, 0, 0, 0],
  ro: [
    P('dkrgl3p1', 'T. BRANT', 'QB', 0, { arm: 6.4, acc: 6.8 }, 27),
    P('vunlr9xn', 'D. COLE', 'RB', 0, { run: 5.8 }, 25),
    P('1uu216go', 'M. REYES', 'WR', 0, { spd: 6.6, cat: 6.2 }, 24),
    P('wzmen0cz', 'J. OKAFOR', 'WR', 1, { spd: 6.0, cat: 6.5 }, 26),
    P('orsunofk', 'C. LANE', 'WR', 2, { spd: 5.8, cat: 5.6 }, 23),
    P('t585gwfw', 'B. HOLT', 'TE', 0, { spd: 5.2, cat: 5.9 }, 28),
    P('sxd3jvuf', 'R. VOSS', 'OL', 0, { blk: 6.1 }, 29),
    P('55nmhvt5', 'A. PIKE', 'OL', 1, { blk: 5.8 }, 27),
    P('myzj1y0z', 'G. MOSS', 'OL', 2, { blk: 6.4 }, 30),
    P('27isxztg', 'K. DUNN', 'OL', 3, { blk: 5.6 }, 25),
    P('wy21b64p', 'S. ROWE', 'OL', 4, { blk: 6.0 }, 26),
    P('jtj74lyr', 'L. FARR', 'DL', 0, { def: 5.4 }, 27),
    P('x6j4w2e0', 'H. GRAY', 'DL', 1, { def: 5.8 }, 25),
    P('hiqqk7u5', 'P. WEST', 'DL', 2, { def: 5.2 }, 29),
    P('7bb4moi8', 'N. SHAW', 'DL', 3, { def: 5.6 }, 24),
    P('1oil5jx7', 'E. KANE', 'LB', 0, { def: 5.5 }, 26),
    P('hqsbdnbz', 'V. TATE', 'LB', 1, { def: 5.1 }, 28),
    P('eaxd7zne', 'O. BELL', 'LB', 2, { def: 5.3 }, 24),
    P('zltoj0om', 'W. FINN', 'DB', 0, { def: 5.7 }, 25),
    P('pixw06td', 'Z. ARCH', 'DB', 1, { def: 5.4 }, 26),
    P('b3p399ao', 'I. MACK', 'DB', 2, { def: 5.0 }, 27),
    P('kakziy7g', 'Q. DOLE', 'DB', 3, { def: 5.2 }, 23),
    P('g1138uw7', 'F. LUND', 'K', 0, { acc: 6.0, rng: 5.5 }, 31),
  ],
};
const TEAM_B = {
  id: 1, nm: 'RIDGE RAMS', cf: 0, dv: 1, ow: 'ai', lk: { c: '#e23b4a', d: '#1a1a1a' }, cr: 0, rc: [0, 0, 0, 0, 0],
  ro: [
    P('g265iakx', 'C. WADE', 'QB', 0, { arm: 5.4, acc: 5.2 }, 29),
    P('zx2xq5pw', 'M. GRIFF', 'RB', 0, { run: 5.2 }, 24),
    P('u0mptt7p', 'D. SOTO', 'WR', 0, { spd: 5.6, cat: 5.2 }, 25),
    P('eh49j4mf', 'R. PAYNE', 'WR', 1, { spd: 5.2, cat: 5.6 }, 27),
    P('wcbw5r0z', 'T. CROSS', 'WR', 2, { spd: 4.9, cat: 4.8 }, 23),
    P('ydkehcyd', 'B. NASH', 'TE', 0, { spd: 4.7, cat: 5.0 }, 26),
    P('teb7msby', 'J. WELLS', 'OL', 0, { blk: 5.2 }, 30),
    P('ufhzgkw6', 'A. CRUZ', 'OL', 1, { blk: 5.0 }, 28),
    P('0hr0xvix', 'K. BOYD', 'OL', 2, { blk: 5.4 }, 26),
    P('l8on2p5l', 'S. HALE', 'OL', 3, { blk: 4.8 }, 25),
    P('turjx6xq', 'L. KING', 'OL', 4, { blk: 5.1 }, 29),
    P('xyomffc6', 'H. DOYLE', 'DL', 0, { def: 5.0 }, 28),
    P('ypd8wsj7', 'P. MARS', 'DL', 1, { def: 5.2 }, 26),
    P('ujueikcr', 'N. QUINN', 'DL', 2, { def: 4.8 }, 24),
    P('sz3bqoys', 'E. BURKE', 'DL', 3, { def: 5.1 }, 27),
    P('qzjty6e5', 'V. DALE', 'LB', 0, { def: 4.8 }, 25),
    P('saqbmf4d', 'O. FOX', 'LB', 1, { def: 5.0 }, 26),
    P('mvjty8wo', 'W. REED', 'LB', 2, { def: 4.6 }, 23),
    P('nxn3ysq4', 'Z. HUNT', 'DB', 0, { def: 5.2 }, 24),
    P('9sbr98fp', 'I. SLATE', 'DB', 1, { def: 4.9 }, 27),
    P('94j3vdr1', 'Q. PRICE', 'DB', 2, { def: 4.7 }, 25),
    P('c2nlgho9', 'F. NOLAN', 'DB', 3, { def: 5.0 }, 28),
    P('5xb00j24', 'G. ASH', 'K', 0, { acc: 5.0, rng: 5.0 }, 30),
  ],
};

/* the starters of one position, in depth order */
function startersOf(team, ps) {
  return team.ro.filter(function (p) { return p.ps === ps && p.st === 0; })
    .sort(function (a, b) { return a.sl - b.sl; }).slice(0, STARTERS[ps]);
}
function allStarters(team) {
  const out = [];
  Object.keys(STARTERS).forEach(function (ps) { startersOf(team, ps).forEach(function (p) { out.push(p); }); });
  return out;
}
function avg(a) { let s = 0; for (let i = 0; i < a.length; i++) s += a[i]; return a.length ? s / a.length : 0; }
/* DERIVED, never stored (DATA doc: the game's lgRt formula) */
function strength(team) {
  const qb = startersOf(team, 'QB')[0], rb = startersOf(team, 'RB')[0];
  const q = (qb.rt.arm + qb.rt.acc) / 2;
  const rc8 = [];
  startersOf(team, 'WR').concat(startersOf(team, 'TE')).forEach(function (p) { rc8.push(p.rt.spd, p.rt.cat); });
  const rc = avg(rc8);
  const blk = avg(startersOf(team, 'OL').map(function (p) { return p.rt.blk; }));
  const d = [].concat(startersOf(team, 'DL'), startersOf(team, 'LB'), startersOf(team, 'DB')).map(function (p) { return p.rt.def; });
  return { off: (q + rc + rb.rt.run + blk) / 4, def: avg(d) };
}

const PC_SNAPZ = { pre: 1.25, yac: 1.55, wide: 0.55, out: false, rate: 4 };      /* wide: RT held before the snap (v0.37) */
function snapZoomStep(cam, state, dt) { const t = state.phase === 'pre' ? (PC_SNAPZ.out ? PC_SNAPZ.wide : PC_SNAPZ.pre) : (state.yac && !state.run && state.ball.state === 'carried' ? PC_SNAPZ.yac : 1);      /* v0.34: after a catch it zooms in on the receiver */ if (cam.zm === undefined) cam.zm = t; cam.zm += (t - cam.zm) * Math.min(1, PC_SNAPZ.rate * dt); }
function snapZoomSet(cam, state) { cam.zm = state.phase === 'pre' ? PC_SNAPZ.pre : 1; }
function shadeHex(h, k) {
  const n = parseInt(h.slice(1), 16), f = v => Math.max(0, Math.min(255, Math.round(v * k)));
  return '#' + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(f).map(v => v.toString(16).padStart(2, '0')).join('');
}
function uniformOf(team) { return { jersey: team.lk.c, trim: team.lk.d, helmet: shadeHex(team.lk.c, 0.75), pants: team.lk.d === '#ffffff' ? '#e8e8e8' : team.lk.d, skin: '#d9a066' }; }
const GLYPH_COL = { X: '#3a7bff', Y: '#ffd400', B: '#ff4d4d', A: '#37c46a', RB: '#9aa4b2' };
/* director.js - ONE camera director for every view (L3D 1.37, Dec 24 2026; owner: "Why different cameras. Isn't that double work", then "director fix").
   Each frame it says WHAT the camera should follow and who must stay in the picture. It never draws, touches the page or reads storage, and it knows nothing about lenses:
   each camera (the 2D SIDE, the 2D BEHIND, the 2D phone camera, the 3D BEHIND and SIDE) keeps its own lens and turns this into its own position, height and zoom.
   A rule fixed here is fixed in every view.

   const f = playDirector(state, mem, o)
     state  the sim's state (phase, t, los, players, ball, run, yac, ret, outcome)
     mem    the caller's own object, kept from frame to frame (one per camera): the director keeps mem.q0 there
     o      { lastThrow: { x, y } | null  the throw's landing spot,
              thrown: true | false        the ball has left the QB's hand as this view draws it (default: the ball is in the air),
              batted: true | false        batted at the line (no lead downfield) }
   f = { mode, qb, q0, focus, lead, land, dir, keep, deep, zoom }
     mode   'pre'  lined up, before the snap            focus = the QB's spot
            'drop' live, the QB holds the ball          focus = the QB; q0 = his spot at the snap (a camera may hold there through the drop)
            'air'  a pass in the air                    focus = the QB until thrown, then lead = where to head: toward the landing, at most LEAD_MAX yd ahead of the ball
                                                        and LEAD_MAX_Y across of it
            'run'  a run play's carrier                 focus = the ball
            'yac'  a catch and run                      focus = the ball
            'ret'  an interception being run back       focus = the returner; dir = -1 (he runs toward x = 10)
            'pull' the ball carried some other way      focus = the QB, pulled toward the ball by a camera's own share (f.ball)
            'ball' after the whistle on a throw that ended loose (incomplete, intercepted at the catch): stay on the ball
            'dead' after the whistle otherwise          focus = the QB (a sack: the ball still in his hands)
     dir    1: the play goes up the field (x rising); -1 on a return
     keep   the points that must stay in the picture, each { x, y, who: 'qb' | 'rec' | 'carrier' | 'ball' | 'land' }: the QB while he holds it (and the eligibles,
            who 'rec', for a camera that fits everyone, like the phone's); the carrier; the ball and its landing spot in the air
     deep   a throw landing more than DEEP yd past the QB (cameras widen)
     zoom   'pre' | 'play' | 'yac' | 'run': the snap zoom's state, for the cameras that zoom by it */
const PP_DIRECTOR = { LEAD: 0.7, LEAD_MAX: 11, LEAD_MAX_Y: 6, DEEP: 25 };
function playDirector(state, mem, o) {
  o = o || {}; mem = mem || {};
  const D = PP_DIRECTOR, pl = state.players || [], b = state.ball || { x: state.los, y: 26.65, state: 'held' };
  const qb = pl.find(function (p) { return p.side === 'off' && p.pos === 'QB'; }) || null;
  const byId = function (id) { return pl.find(function (p) { return p.id === id; }) || null; };
  const f = { mode: 'pre', qb: qb, q0: mem.q0, focus: qb ? { x: qb.x, y: qb.y } : { x: state.los, y: b.y }, lead: null, land: o.lastThrow || null, dir: 1, keep: [], deep: false, ball: { x: b.x, y: b.y },
    zoom: state.phase === 'pre' ? 'pre' : state.run ? 'run' : state.yac ? 'yac' : 'play' };
  const live = state.phase === 'live', pre = state.phase === 'pre';
  if (!pre && state.ret && b.state === 'carried') {      /* a pick run back */
    const rc = byId(b.carrier) || b; f.mode = 'ret'; f.focus = { x: rc.x, y: rc.y }; f.dir = -1; f.keep.push({ x: rc.x, y: rc.y, who: 'carrier' });
  } else if (!pre && (state.run || state.yac) && b.state === 'carried') {
    f.mode = state.run ? 'run' : 'yac'; f.focus = { x: b.x, y: b.y }; const c = byId(b.carrier) || b; f.keep.push({ x: c.x, y: c.y, who: 'carrier' });
  } else if (live && b.state === 'held' && !state.run) {
    f.mode = 'drop'; if (qb) { f.keep.push({ x: qb.x, y: qb.y, who: 'qb' }); pl.forEach(function (p) { if (p.side === 'off' && p !== qb && p.pos !== 'OL') f.keep.push({ x: p.x, y: p.y, who: 'rec' }); }); }
  } else if (!pre && b.state === 'carried') {
    f.mode = 'pull'; const c = byId(b.carrier) || b; f.keep.push({ x: c.x, y: c.y, who: 'carrier' });
  } else if (!pre) f.mode = state.phase === 'dead' ? 'dead' : 'play';
  if (state.phase === 'dead') {
    if (!state.run && b.state !== 'held' && b.state !== 'carried' && (o.lastThrow || (state.kick && state.kick.out))) { f.mode = 'ball'; f.focus = { x: b.x, y: b.y }; } }      /* 1.50: after a kick, stay on the ball */
  if (live && b.state === 'air' && state.trick && state.trick.id === 'hooklat' && state.trick.phase === 'pitch') {      /* L3D 1.61 (#549): the hook and lateral's pitch: stay with the runners, as after the catch */
    f.mode = 'yac'; f.focus = { x: b.x, y: b.y }; f.zoom = 'yac'; f.keep.push({ x: b.x, y: b.y, who: 'ball' });
  } else if (live && b.state === 'air' && !state.run) {
    const K = state.kick, kicked = !!(K && K.out && (K.posts || K.out.land));      /* 1.51 (#458): a punt heads for where it comes down */      /* L3D 1.50 (#441, pack 28+): a field goal or extra point in the air heads for the posts, like a deep throw; the snap back to the holder doesn't */
    f.mode = 'air'; f.keep.push({ x: b.x, y: b.y, who: 'ball' }); const L = kicked ? (K.posts ? { x: K.posts.x, y: K.posts.y, fromX: K.hold.x } : { x: K.out.land.x, y: K.out.land.y, fromX: K.hold.x }) : K ? null : o.lastThrow; if (kicked) f.land = L;
    if (L) { f.keep.push({ x: L.x, y: L.y, who: 'land' }); if (qb) f.deep = L.x - (L.fromX !== undefined ? L.fromX : qb.x) > D.DEEP; }
    const thrown = o.thrown !== undefined ? o.thrown : true;
    if (L && thrown && !o.batted) { const dl = Math.hypot(L.x - b.x, L.y - b.y), kL = dl > 0 ? Math.min(D.LEAD, D.LEAD_MAX / dl) : 0;
      f.lead = { x: b.x + (L.x - b.x) * kL, y: b.y + Math.max(-D.LEAD_MAX_Y, Math.min(D.LEAD_MAX_Y, (L.y - b.y) * kL)) }; }
  }
  if (state.kick && (state.kick.type === 'puntret' || state.kick.type === 'koret') && b.state !== 'carried') {      /* 1.53: their kickoff too */      /* 1.51 (#458): their punt: the camera stays with MY returner (the man the player steers) and keeps the ball in the picture, before the snap too */
    const pr = byId(state.kick.returner); if (pr) { f.mode = pre ? 'pre' : 'run'; f.focus = { x: pr.x, y: pr.y }; f.qb = null; f.keep = [{ x: pr.x, y: pr.y, who: 'carrier' }, { x: b.x, y: b.y, who: 'ball' }]; f.lead = null; f.zoom = pre ? 'pre' : 'run'; } }
  if (qb && (pre || mem.q0 === undefined)) mem.q0 = qb.x;      /* the QB's spot at the snap, kept through the play */
  return f;
}
if (typeof module === 'object' && module.exports) module.exports = { playDirector: playDirector, PP_DIRECTOR: PP_DIRECTOR };

/* lens3d.js - L3D 1.42 (#393): the camera's lens, shared by the 3D view (view3d.js) and the sprite view (sprite.js), so both LOOKs watch from the same places.
   WHAT to follow comes from director.js (playDirector); HOW (back, height, look-ahead, springs, the QB keep, the return swing, the TV camera) is here.
   ppLens(state, mem, dt, o) -> { pos: [x, y, z], look: [x, y, z], fov (vertical degrees), zoom, aspect, aim } in SIM yards (y as the sim's, z up), or null with no QB.
     mem: this view's lens memory (springs), kept by the caller; { } at the start.
     o: { view: 'behind' | 'tv', phone, flip, uz (the user's zoom), aspect (width / height), fresh (a new play's state this frame),
          ev: { throwT, throwD, batT } (when the throw and a bat happened, play time), lastThrow: { x, y } (where it was thrown to) }
   Needs CFG (config.js), playDirector (director.js) and snapZoomStep / snapZoomSet (camera.js's snap zoom). No three.js, no page. */
const CAM3D = {
  BACK: 20,          /* 1.14 (owner's Madden clip: higher and farther back, the whole formation and most of the defense): 20 (was 16). yards behind the QB */
  HEIGHT: 15,        /* 1.14: 15 (was 12). yards above the grass */
  LOOK_AHEAD: 12, LOOK_AHEAD_PHONE: 5,     /* the camera looks at the grass this far ahead of the QB: sets the pitch (0.6: 14 -> 9, so the QB sits higher on the screen) */
  HFOV: 70,          /* degrees across at zoom 1 */
  FOLLOW_X: 2.5, FOLLOW_Y: 2.0,   /* follow speed (per second) */
  BALL_PULL: 0.35,   /* with the ball carried, the camera drifts this share of the way toward it */
  LEAD: 0.7, LEAD_FOLLOW: 2.2, SPRING: 1.4, TGT_EASE: 7, LOOK_UP_MAX: 5, RUN_SIDE: 3.5, LEAD_MAX: 11, LEAD_MAX_Y: 6, DEEP_ZOOM: 0.82,   /* 1.3: a deep ball: lead at most 11 yd ahead of the ball, and widen to 0.85x */
  YAC_BACK: 4, YAC_ZOOM: 1.2,
  RUN_BACK: 4.5, RUN_ZOOM: 1.3, RUN_UP: 5,   /* 1.3: on a run it frames from 4.5 yd behind the runner and zooms 1.3x, so he sits mid-screen and bigger */   /* 1.0: after the catch: this far further back, and no tighter than this zoom */
  DROP_BACK: 2.5, HOLD: true, HOLD_QB: 3,   /* 1.14 (Madden clip): through the drop the camera holds where it was at the snap; it backs up only once the QB drops more than HOLD_QB yd past that spot (so he stays in the frame) */    /* 1.0: yards the camera eases back while the QB holds the ball */   /* 0.95: with the ball in the air it frames the point 70% of the way from the ball to where it comes down, and follows 2.2x faster */
  LAT_MIN: 10, LAT_LEAD: 3,       /* the camera stays this far in from the sidelines */
};
const L3D_CAMSOFT = { KEEP_K: 10, KEEP_HARD: 0.8, PIXEL_SPRING: true, PIXEL_AIM: 7, PIXEL_T: 0.22, ZOOM_T: 0.45, SLOW_ZOOM: 0.24, SLOW_T: 0.28 };      /* L3D 1.55 (#475) */
const L3D_QBFRAME = { ON: true, KEEP: 0.6, EDGE: 0.8, KEEP_V: 0.7 };      /* 1.36: while the QB holds the ball, he stays within KEEP of the half-width of the picture from its middle (BEHIND across, SIDE along), whatever the zoom */
const L3D_RET = { ON: true, AHEAD: 8, TURN_T: 1.1, TURN_DELAY: 0.25, TV_AHEAD: 0.6 };      /* 1.33 (bulletin #333, lab v1.53 interception returns): the camera frames AHEAD yd in front of the returner and swings round behind him (TURN_T s, from TURN_DELAY s after the pick), so he runs up the screen as an offense does; the side camera leads his way */
const CAM_TV = {
  SIDE: 24,          /* 1.10: 24 (was 28) and HEIGHT 34 (was 26): higher and steeper, like the broadcast's press-box camera (owner's clip 'two minute drive'). yards beyond the far sideline (the +y side, the same side as the lab's SIDE view, so the stick works the same) */
  HEIGHT: 34,        /* yards above the grass */
  VFOV_PRE: 31, VFOV_LIVE: 26,      /* 1.10: wide enough before the snap for all 22 and the field beyond, easing in over about a second and a half once the ball is live */
  VFOV: 27,          /* degrees, top to bottom */
  AIM_Y: 0.57,       /* 1.10: 0.57 (was 0.52) so the receiver on the camera's sideline isn't cut off by the bottom strip from the higher camera. it looks at this share of the field's width from the y = 0 sideline (0.5 = the middle) */
  AHEAD: 6,          /* it frames this far past the ball / the line */
  FOLLOW: 2.2,       /* follow speed (per second) */
};
/* L3D 1.42 (#393): the CLASSIC-style camera, for both LOOKs: CLASSIC's own field from the game (index.html: sx = (x - cam.x) * PPY, PPY 12 px a yard on a 360 px tall
   canvas, so 30 yd of field per screen height; the field band FT..FB = 258 of 360 px across; it follows camTarget() at 5 a second). Seen from far off (nearly
   flat, like CLASSIC's drawing) from the near sideline, offense left to right (FLIP turns it round); FOLLOW is CLASSIC's lead per phase (yards from the play's spot). */
const CAM_CLASSIC = { DIST: 12000,      /* L3D 1.60 (#501): 12,000 yd off (was 1,500), so PIXEL VIEW has no perspective lean: yard lines stand straight, as PIXEL's */
   PPY: 12, EASE: 5, BEHIND: 15, PRE: 9, BACK: 16, AIR: 6, RUN: 9, RET: -5, DEAD: 8, DEAD_RET: -5 };
/* L3D 1.55 (#475): CAMERA DIALS and PRESETS. Each dial is a multiplier on today's numbers (1 = today), except snapZoom (the zoom before the snap, today 1.25), easeOut (how long the
   snap zoom takes to ease back, 1 = today) and reduce (REDUCE MOTION: no swing, no side step, gentler zooms). ppCamTune(dials | presetName | null) sets them for every camera; null
   = today's camera. The base numbers are copied once, so tuning never drifts. A preset is just a set of dials plus the camera it is meant for. */
const L3D_CAM_PRESETS = {
  today:       { cam: null,      label: "TODAY'S", help: 'The camera as it is now.', d: {} },
  broadcast:   { cam: 'side',    label: 'BROADCAST', help: 'From the side, high and steady, slow pans.', d: { height: 1.2, distance: 1.1, stiff: 0.7, lead: 0.8, snapZoom: 1.1, moves: 0.5 } },
  arcade:      { cam: 'behind',  label: 'ARCADE', help: 'Lively: punches in at the snap, chases the deep ball, big moves.', d: { height: 0.8, distance: 0.8, stiff: 1.5, lead: 1.3, fov: 1.05, snapZoom: 1, moves: 1.8, lively: 1 } },      /* L3D 1.98 (#815, owner: 'rebuild as dynamic') */
  tight:       { cam: 'behind',  label: 'TIGHT BEHIND', help: 'Low and close behind the QB.', d: { height: 0.6, distance: 0.65, fov: 0.92, stiff: 1.2, tv: { VFOV_PRE: 24.5, VFOV_LIVE: 22, VFOV: 21.5, AHEAD: 1, AIM_Y: 0.55 } } },      /* tv (1.99, #818, Art's numbers): SIDE's CLOSE is pushed in */
  shoulder:    { cam: 'qb',      label: 'OVER THE SHOULDER', help: 'Right behind the QB\'s shoulder, with a wide lens.', d: {} },      /* L3D 1.99 (#818, #816): the QB camera's own, ppQbLens */
  eyes:        { cam: 'qb',      label: 'QB\'S EYES', help: 'What the QB sees, straight ahead.', d: {} },
  real:        { cam: 'qb',      label: 'REAL QB', help: 'Through his eyes: he turns his head to his read, soft at the edges.', d: {} },
  mini:        { cam: 'behind',  own: 1, label: 'MINIATURE', help: 'From high up, like a toy field.', d: { moves: 0.5 } },      /* L3D 2.00 (#818, second step): ppMiniLens */
  bent:        { cam: 'classic', own: 1, label: 'BENT LINES', help: 'PIXEL VIEW on a round old screen: the lines bow.', d: { bar: 0.16 } },      /* bar: how far the picture bulges (Art's B), lensClassic */
  sideline:    { cam: 'side',    own: 1, label: 'SIDELINE', help: 'Standing on the sideline. More for watching than for playing.', d: { snapZoom: 1, moves: 0.5, tv: { SIDE: 3, HEIGHT: 2.3, VFOV: 38, VFOV_PRE: 38, VFOV_LIVE: 38, AIM_Y: 0.6, AHEAD: 1 } } },
  low:         { cam: 'behind',  label: 'LOW CLOSE', help: 'Close behind the QB, at the height of his eyes.', d: { height: 0.15, distance: 0.45, fov: 1, stiff: 1.4, lead: 0.8, moves: 0.5 } },
  lowwide:     { cam: 'behind',  label: 'LOW WIDE', help: 'Low, a little farther back, wide enough for the receivers.', d: { height: 0.17, distance: 0.75, fov: 1.4, stiff: 1.4, lead: 0.8, snapZoom: 1, moves: 0.5 } },
  fish:        { cam: 'behind',  label: 'FISHEYE', help: 'Right behind the QB, with a wide lens: the receivers are in the picture.', d: { height: 0.26, distance: 0.28, fov: 1, stiff: 1.4, lead: 0.8, snapZoom: 1, fish: 67 } },
  high:        { cam: 'behind',  label: 'HIGH BEHIND', help: 'Higher, sees the whole field.', d: { height: 1.5, distance: 1.2, fov: 1.05, stiff: 0.9 } },
  pixel:       { cam: 'classic', label: 'PIXEL FOLLOW', help: 'From above, scrolls with the ball like PIXEL.', d: { stiff: 1.2, lead: 1.2 } },
  coach:       { cam: 'behind',  label: 'COACH', help: 'Wide, all 22 men in view.', d: { height: 1.8, distance: 1.4, fov: 1.15, stiff: 0.8, swing: 0.5, snapZoom: 1 } }
};
/* TEST 14, FISHEYE: a lens that bends the sides (a 'Panini' picture: things in the middle keep their size and upright lines stay straight). The scene is seen half = CAM3D.FISH degrees to each side; T = its tangent, a = the picture's shape,
   z = zoom. ppFish turns a spot of the flat wide picture (-1 to 1) into the bent one; view3d bends the finished picture with the same rule, so marks, taps and v.project fit */
function ppFish(F, x, y) { if (F.bar) { const B = F.bar; x *= F.pad; y *= F.pad; const X = Math.min(1.8, x * x), Y = Math.min(1.8, y * y); return [x * (1 + 0.55 * B) * (1 - B * Y), y * (1 - 0.55 * B * X) * (1 + 0.12 * B)]; }      /* 2.00: BENT LINES, the picture bulges; pad: the flat picture is drawn a little wider, so the corners are full; far outside it no longer grows, or the stands would fold back into the picture */
  const xr = x * F.T, yr = y * F.T / F.a, c = 1 / Math.sqrt(1 + xr * xr), S = 2 / (1 + c), hm = 2 * Math.tan(Math.atan(F.T) / 2); return [xr * c * S / hm * F.z, yr * c * S / hm * F.a * F.z]; }
/* L3D 1.99 (#818, the owner's list, Dec 30): which styles each camera offers, and where: '' = every screen, 'big' = tablet and computer, 'practice' = PRACTICE only. v.cameraStyles(cam) gives it to the page, cam = 'behind' | 'qb' | 'side' | 'classic';
   the first one is where a camera opens. Never more than 10 in a list (the page drops longer ones) */
const PP_CAM_STYLES = {
  behind:  [['today', 'NORMAL', ''], ['tight', 'CLOSE', ''], ['high', 'HIGH', ''], ['arcade', 'ARCADE', ''], ['coach', 'WIDE', 'big'], ['lowwide', 'FIELD LEVEL', 'big'], ['mini', 'MINIATURE', 'big']],
  qb:      [['shoulder', 'OVER THE SHOULDER', ''], ['fish', 'FISHEYE', ''], ['low', 'POCKET', 'practice'], ['eyes', "QB'S EYES", 'practice'], ['real', 'REAL QB', 'practice']],
  side:    [['today', 'NORMAL', ''], ['tight', 'CLOSE', ''], ['broadcast', 'BROADCAST', ''], ['coach', 'WIDE', 'big'], ['sideline', 'SIDELINE', 'practice']],
  classic: [['today', 'NORMAL', ''], ['high', 'HIGH', ''], ['bent', 'BENT LINES', ''], ['coach', 'WIDE', 'big']]
};
function ppCamStyles(cam) { return (PP_CAM_STYLES[cam === 'tv' ? 'side' : cam] || PP_CAM_STYLES.behind).map(function (q) { return { id: q[0], label: q[1], where: q[2] || 'all', help: L3D_CAM_PRESETS[q[0]].help }; }); }
const L3D_CAM_DIALS = { height: 1, distance: 1, fov: 1, stiff: 1, lead: 1, swing: 1, snapZoom: 1.25, easeOut: 1, reduce: false, moves: 1, lively: 0, runCam: 2 };      /* moves (1.98, #815, #818): how strongly #811's camera moves play, 1 = regular, .5 gentle, ARCADE 1.8 (more than 1 only from BEHIND); lively = ARCADE's own extras, L3D_LIVELY */
let ppCamBent = 0, ppCamBase = null, ppCamNow = { preset: 'today', d: Object.assign({}, L3D_CAM_DIALS) };
function ppCamTune(t) {
  const cl = function (v, a, b, def) { v = +v; return isFinite(v) ? Math.max(a, Math.min(b, v)) : def; };
  if (!ppCamBase) ppCamBase = { b: Object.assign({}, CAM3D), tv: Object.assign({}, CAM_TV), c: Object.assign({}, CAM_CLASSIC), r: Object.assign({}, L3D_RET), s: typeof PC_SNAPZ !== 'undefined' ? Object.assign({}, PC_SNAPZ) : null, soft: Object.assign({}, L3D_CAMSOFT) };
  if (t === undefined) return { preset: ppCamNow.preset, dials: Object.assign({}, ppCamNow.d) };
  let preset = 'custom', raw = t || {}; const sid = typeof t === 'string' ? t : raw.sid || (t ? 'custom' : 'today');
  if (typeof t === 'string') { const P = L3D_CAM_PRESETS[t]; if (!P) return null; preset = t; raw = P.d; } else if (!t) preset = 'today';
  const d = Object.assign({}, L3D_CAM_DIALS);
  d.height = cl(raw.height, 0.12, 2.5, 1); d.distance = cl(raw.distance, raw.fish ? 0.2 : 0.4, 2.5, 1); d.fov = cl(raw.fov, 0.6, 1.5, 1); d.stiff = cl(raw.stiff, 0.3, 3, 1);
  ppCamBent = cl(raw.bar, 0, 0.4, 0); d.lead = cl(raw.lead, 0, 2.5, 1); d.swing = cl(raw.swing, 0, 2, 1); d.snapZoom = cl(raw.snapZoom, 1, 1.6, 1.25); d.easeOut = cl(raw.easeOut, 0.3, 3, 1); d.reduce = !!raw.reduce; d.moves = d.reduce ? Math.min(1, cl(raw.moves, 0, 2.5, 1)) : cl(raw.moves, 0, 2.5, 1); d.lively = d.reduce ? 0 : cl(raw.lively, 0, 1, 0); d.runCam = Math.round(cl(raw.runCam, 0, 2, sid === 'today' ? 2 : 0));
  CAM3D.FISH = cl(raw.fish, 0, 75, 0); const B = ppCamBase, sw = d.reduce ? 0 : d.swing;
  Object.assign(CAM3D, B.b, { HEIGHT: B.b.HEIGHT * d.height, BACK: B.b.BACK * d.distance, HFOV: Math.min(100, B.b.HFOV * d.fov), FOLLOW_X: B.b.FOLLOW_X * d.stiff, FOLLOW_Y: B.b.FOLLOW_Y * d.stiff,
    LEAD_MAX: B.b.LEAD_MAX * d.lead, LEAD_MAX_Y: B.b.LEAD_MAX_Y * d.lead, LEAD_FOLLOW: B.b.LEAD_FOLLOW * Math.max(0.5, d.lead), RUN_SIDE: B.b.RUN_SIDE * sw, BALL_PULL: B.b.BALL_PULL * sw, RUN_UP: B.b.RUN_UP * d.height,
    RUN_ZOOM: d.reduce ? 1 + (B.b.RUN_ZOOM - 1) * 0.5 : B.b.RUN_ZOOM, YAC_ZOOM: d.reduce ? 1 + (B.b.YAC_ZOOM - 1) * 0.5 : B.b.YAC_ZOOM, DEEP_ZOOM: d.reduce ? 1 - (1 - B.b.DEEP_ZOOM) * 0.5 : B.b.DEEP_ZOOM });
  Object.assign(CAM_TV, B.tv, { HEIGHT: B.tv.HEIGHT * d.height, SIDE: B.tv.SIDE * d.distance, VFOV: B.tv.VFOV * d.fov, VFOV_PRE: B.tv.VFOV_PRE * d.fov, VFOV_LIVE: B.tv.VFOV_LIVE * d.fov, FOLLOW: B.tv.FOLLOW * d.stiff, AHEAD: B.tv.AHEAD * d.lead }, raw.tv || null);
  Object.assign(CAM_CLASSIC, B.c, { AIR: B.c.AIR * d.lead, RUN: B.c.RUN * d.lead, FAR: 1 + Math.max(0, d.distance - 1) * 0.9 });      /* L3D 1.87 (#766): the styles that stand farther off open PIXEL VIEW's window too; a closer one can't, it would cut off the wide men at the sidelines */
  Object.assign(L3D_RET, B.r, { TURN_T: d.reduce ? B.r.TURN_T * 2 : B.r.TURN_T });
  Object.assign(L3D_CAMSOFT, B.soft, { SLOW_ZOOM: B.soft.SLOW_ZOOM * (d.reduce ? 0.5 : 1), PIXEL_T: B.soft.PIXEL_T / d.stiff, ZOOM_T: (B.soft.ZOOM_T || 0.45) * (d.reduce ? 2 : 1) });
  if (B.s) Object.assign(PC_SNAPZ, { pre: d.reduce ? 1 + (d.snapZoom - 1) * 0.5 : d.snapZoom, rate: B.s.rate / d.easeOut / (d.reduce ? 1.5 : 1) });
  ppCamNow = { preset: preset, d: d, sid: sid, raw: t };
  return { preset: preset, dials: Object.assign({}, d) };
}
/* the options the pack declares for the game's SETTINGS (bulletin #477's list format) */
function ppCamOptions() {
  const P = Object.keys(L3D_CAM_PRESETS).filter(function (k) { return k !== 'broadcast' && k !== 'pixel' && L3D_CAM_PRESETS[k].cam !== 'qb' && !L3D_CAM_PRESETS[k].own; });      /* L3D 1.95 (#808): the game takes 2 to 10 choices, with FISHEYE there were 11 and it dropped CAMERA STYLE altogether; these two it never shows (its PK_CAMN) */
  return [
    { id: 'cam_preset', label: 'CAMERA STYLE', help: 'Try a different camera feel. TODAY\'S keeps the camera as it is.', kind: 'choice', choices: P.map(function (k) { return { v: k, t: L3D_CAM_PRESETS[k].label }; }).concat([{ v: 'custom', t: 'MY OWN' }]), def: 'today', group: 'CAMERA', where: ['settings'], scope: 'stadium' },
    { id: 'cam_tryout', label: 'TRY CAMERAS', help: 'A different camera style each drive. Vote after the drive.', kind: 'switch', def: false, group: 'CAMERA', where: ['settings'], scope: 'stadium' },      /* L3D 1.58 (#475 step 5): Build's try-out; the order comes from ppCamTryList */
    { id: 'cam_reduce', label: 'REDUCE MOTION', help: 'No swing, gentler zooms.', kind: 'switch', def: false, group: 'CAMERA', where: ['settings'], scope: 'stadium' },
    { id: 'cam_height', label: 'HEIGHT', help: 'Lower or higher.', kind: 'slider', min: 0.5, max: 2, step: 0.1, def: 1, group: 'CAMERA TUNE', where: ['settings'], scope: 'stadium', showIf: { cam_preset: 'custom' } },
    { id: 'cam_distance', label: 'DISTANCE', help: 'Closer or farther.', kind: 'slider', min: 0.5, max: 2, step: 0.1, def: 1, group: 'CAMERA TUNE', where: ['settings'], scope: 'stadium', showIf: { cam_preset: 'custom' } },
    { id: 'cam_fov', label: 'FIELD OF VIEW', help: 'Narrow or wide.', kind: 'slider', min: 0.7, max: 1.4, step: 0.05, def: 1, group: 'CAMERA TUNE', where: ['settings'], scope: 'stadium', showIf: { cam_preset: 'custom' } },
    { id: 'cam_stiff', label: 'FOLLOW', help: 'Smooth (low) or tight (high).', kind: 'slider', min: 0.4, max: 2.5, step: 0.1, def: 1, group: 'CAMERA TUNE', where: ['settings'], scope: 'stadium', showIf: { cam_preset: 'custom' } },
    { id: 'cam_lead', label: 'LOOK AHEAD', help: 'How far it leads the ball and the runner.', kind: 'slider', min: 0, max: 2, step: 0.1, def: 1, group: 'CAMERA TUNE', where: ['settings'], scope: 'stadium', showIf: { cam_preset: 'custom' } },
    { id: 'cam_swing', label: 'SWING', help: 'How much it moves with the play.', kind: 'slider', min: 0, max: 2, step: 0.1, def: 1, group: 'CAMERA TUNE', where: ['settings'], scope: 'stadium', showIf: { cam_preset: 'custom' } },
    { id: 'cam_snapZoom', label: 'SNAP ZOOM', help: 'How close before the snap (1 = off).', kind: 'slider', min: 1, max: 1.5, step: 0.05, def: 1.25, group: 'CAMERA TUNE', where: ['settings'], scope: 'stadium', showIf: { cam_preset: 'custom' } }
  ];
}
/* L3D 1.58 (#475 step 5): the presets to try, in order, for the camera in use ('behind' | 'side' | 'classic'); TODAY'S first, so every other drive is a fair comparison */
function ppCamTryList(cam) { const c = cam === 'side' || cam === 'tv' ? 'side' : cam === 'classic' ? 'classic' : 'behind';
  return ['today'].concat(Object.keys(L3D_CAM_PRESETS).filter(function (k) { return L3D_CAM_PRESETS[k].cam === c && !L3D_CAM_PRESETS[k].own; })); }
/* the game's saved values (opts) to dials: a preset, or 'custom' with the sliders */
function ppCamFromOpts(o) {
  if (!o) return null; const g = function (k) { return o['cam_' + k] !== undefined ? o['cam_' + k] : o['cam.' + k] !== undefined ? o['cam.' + k] : o[k]; };      /* L3D 1.56 (#487): ids are cam_*; cam.* still read */
  const pre = g('preset'), red = !!g('reduce');
  if (pre && pre !== 'custom' && L3D_CAM_PRESETS[pre]) return Object.assign({ sid: pre }, L3D_CAM_PRESETS[pre].d, { reduce: red || !!L3D_CAM_PRESETS[pre].d.reduce });
  const d = {}; ['height', 'distance', 'fov', 'stiff', 'lead', 'swing', 'snapZoom', 'easeOut'].forEach(function (k) { if (g(k) !== undefined) d[k] = g(k); }); d.reduce = red; return d;
}

/* L3D 1.61 (#535): a tiny shake of the picture on a big hit, a sack or a pick, shared by both LOOKs: PX points at most (on a 390-point-tall screen), gone in T s. Nothing with REDUCE MOTION
   (the game's row or the phone's own setting). A hit counts as big when the two men close at HIT yd/s or more, not from behind. m = the view's own memory; returns { x, y } in CSS points. */
const L3D_SHAKE = { ON: true, T: 0.16, HIT: 9, PX: { SACK: 4, INTERCEPTION: 3, CONTACT: 3.5 } };
/* L3D 1.77 (#649): THE PICTURE A LITTLE HIGHER. In BEHIND the throw buttons at the lower right covered the receiver on the far right before the snap. marks.clear = how many CSS px at the bottom of the field's picture those buttons take
   (0 or none: nothing happens): before the snap the whole picture slides up until the men on the line of scrimmage stand above them, the same for every formation and no smaller; after the snap it glides back in about a second.
   It is a shift of the finished picture, as the shake is, so marks, taps and v.project follow. yLos = where the line is without it, in CSS px. Returns the shift as a share of the height */
const L3D_LIFT = { MAX: 0.17, GAP: 5, IN: 0.16, OUT: 0.32 };
function ppLift(m, state, view, clear, hpx, yLos, dt) {
  const want = view === 'behind' && clear > 0 && state.phase === 'pre' && !state.kick && !state.__film && isFinite(yLos) ? Math.max(0, Math.min(L3D_LIFT.MAX, (yLos + L3D_LIFT.GAP - (hpx - clear)) / hpx)) : 0;
  if (m.k === undefined) { m.k = 0; m.v = 0; } if (want === 0 && m.k < 0.0004) { m.k = 0; m.v = 0; return 0; }
  const T = want > m.k ? L3D_LIFT.IN : L3D_LIFT.OUT, w = 2 / T, n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let i = 0; i < n; i++) { const a = w * w * (want - m.k) - 2 * w * m.v; m.v += a * h; m.k += m.v * h; } return Math.max(0, m.k);
}
/* L3D 1.79 (#659): HIT EFFECTS, as PIXEL has them (p4.js hitGo, cm.js), one set of rules for both looks. On every tackle (CONTACT), sack and pick: the picture shakes, PX[0] for an arm tackle up to PX[1] for a sack or
   two men closing fast (SPD: yd/s, from and to; a hit from behind counts half), and the man who is hit flashes white (m.flash = { id, f }, f 1 to 0). One hit a man in AGAIN seconds: the second tackler only adds shake when he hits
   harder, and a new flash when he hits much harder (MORE). o.off: the switch Hit effects is off; o.still: flash only (BATTERY SAVER, or the view has stepped down). Drawing only: it reads the play and changes nothing in it. */
const L3D_HIT = { PX: [1.2, 4.5], SPD: [5, 13], PICK: 0.6, T: [0.14, 0.24], FLASH: 0.05, FADE: 0.08, AGAIN: 0.5, MORE: 0.4 };
function ppShake(m, state, events, dt, hpx, o) {
  const E = events || [], none = { x: 0, y: 0 }, H = L3D_HIT; o = o || {}; if (!L3D_SHAKE.ON || !state) return none;
  if (m.st !== state && state.phase === 'between' && m.n > 0 && E.length > m.n && E[m.n - 1] === m.last) m.st = state;      /* the play's last step (a sack comes with the whistle): the game may hand over the walk-up in the same frame, with the play's events still unread (found by PC engine, #662) */
  if (m.st !== state || E.length < m.n) { m.st = state; m.n = E.length; m.last = E[E.length - 1]; m.u = 9; m.fl = null; m.flash = null; return none; }      /* a new play or a cut: nothing old shakes */
  const man = function (id) { return id ? state.players.find(function (p) { return p.id === id; }) : null; };
  if (m.fl) m.fl.t += dt; m.u += dt;
  if (m.last && E[m.n - 1] !== m.last) { const i = E.lastIndexOf(m.last); m.n = i < 0 ? E.length : i + 1; } m.last = E[E.length - 1];      /* a replay hands over the last 60 events only: go by the event, not by the count */
  for (; m.n < E.length; m.n++) { const e = E[m.n]; if (!e || !(L3D_SHAKE.PX[e.type] > 0)) continue; let k = 1, id = null;
    if (e.type === 'CONTACT') { const a = man(e.defender), b = man(e.runner); if (!b) continue; id = b.id;
      k = a ? Math.max(0, Math.min(1, (Math.hypot((a.vx || 0) - (b.vx || 0), (a.vy || 0) - (b.vy || 0)) - H.SPD[0]) / (H.SPD[1] - H.SPD[0]))) : 0; if (e.angle === 'behind') k *= 0.5; }
    else if (e.type === 'SACK') id = e.qb || null; else k = H.PICK;
    if (id && !(m.fl && m.fl.id === id && m.fl.t < H.AGAIN && !(k >= m.fl.k + H.MORE && m.fl.t > H.FLASH + H.FADE))) m.fl = { id: id, t: 0, k: k };
    if (id && k >= L3D_STOP.K) m.stop = (m.stop || 0) + 1;      /* 1.81: a sack or a hard hit: ppStop */
    if (m.u < m.T && m.k >= k) continue;      /* a harder hit is still shaking */
    m.u = 0; m.k = k; m.T = H.T[0] + (H.T[1] - H.T[0]) * k; m.a = (H.PX[0] + (H.PX[1] - H.PX[0]) * k) * (ppCamNow.liv ? 1 + (L3D_LIVELY.JOLT - 1) * k : 1); m.kind = e.type; m.count = (m.count || 0) + 1; }
  let still = o.off || ppCamNow.d.reduce || !!(state.__ang && state.__ang !== 'game'); if (!still) try { still = matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {} if (still) { m.flash = null; m.quiet = true; return none; } m.quiet = false;
  const f = m.fl ? Math.max(0, Math.min(1, 1 - (m.fl.t - H.FLASH) / H.FADE)) : 0; m.flash = f > 0 ? { id: m.fl.id, f: f } : null;
  if (o.still || !(m.u < m.T)) return none;
  const u = m.u / m.T, k = m.a * (hpx > 0 ? hpx / 390 : 1) * (1 - u); return { x: k * Math.cos(u * 15.7 * m.T / 0.16), y: 0.35 * k * Math.sin(u * 15.7 * m.T / 0.16) };
}
/* L3D 1.81 (#663): THE SHORT FREEZE on a sack or a hard hit, as PIXEL has it (snd.js HIT-STOP: 80 ms from a hit size of .7), for both looks. The picture only: the play goes on underneath. The frame with the hit is
   drawn, then nothing for HOLD s; after it the men are drawn a little in the past and catch up over CATCH s, so nobody jumps. put() sets the older spots on the state just for the drawing and back() puts the true ones
   back at once, so the engine, the clock and the film never see them. One freeze in AGAIN s. */
const L3D_STOP = { HOLD: 0.08, CATCH: 0.26, K: 0.7, AGAIN: 0.6 };
function ppStop() {
  const S = L3D_STOP, R = [], G = { st: null, t: -9, b: null, v: null, k: null, r: 0, u: 0 }; let end = -9, was = 0, keep = null;
  return { n: 0,
    /* L3D 2.18 (#890): SLOW MOTION in SIM plays the same steps, only fewer a second (about 27); state.slowU, 0 to 1, says how far the picture is toward the next one, and the men, the ball and the clock are drawn that far on, so they glide */
    glide: function (st) { const b = st.ball, one = 1 / 60; let U = st.slowU; if (G.st !== st || st.t < G.t) { G.st = st; G.t = -9; G.b = null; G.v = null; G.r = G.u = 0; }
      if (b && isFinite(b.x) && st.t !== G.t) { const d = st.t - G.t; G.v = G.b && G.b[3] === b.state && b.state === 'air' && d < 0.05 ? [(b.x - G.b[0]) / d, (b.y - G.b[1]) / d, ((b.height || 0) - G.b[2]) / d] : null; G.b = [b.x, b.y, b.height || 0, b.state]; G.r = U === 0 && st.slow < 1 ? Math.max(0, Math.min(0.99, (G.u || 0) + st.slow - 1)) : 0; G.t = st.t; } if (!(U > 0)) U = G.r || 0; G.u = U;      /* at a step the engine says 0; the part left over (r) keeps the pace even */
      if (!(U > 0.001 && U <= 1) || st.phase !== 'live') return; const d = U * one, k = G.k = { st: st, t: st.t, p: [], b: null };
      st.players.forEach(function (p) { if (!isFinite(p.vx) || !isFinite(p.vy)) return; k.p.push([p, p.x, p.y]); p.x += p.vx * d; p.y += p.vy * d; });
      if (b && G.v) { k.b = [b.x, b.y, b.height]; b.x += G.v[0] * d; b.y += G.v[1] * d; b.height = Math.max(0, (b.height || 0) + G.v[2] * d); } st.t += d; },
    unglide: function () { const k = G.k; if (!k) return; G.k = null; k.p.forEach(function (q) { q[0].x = q[1]; q[0].y = q[2]; }); if (k.b) { k.st.ball.x = k.b[0]; k.st.ball.y = k.b[1]; k.st.ball.height = k.b[2]; } k.st.t = k.t; },
    rec: function (st, now) { const P = {}; st.players.forEach(function (p) { P[p.id] = [p.x, p.y]; }); const b = st.ball; R.push({ t: now, p: P, b: b && isFinite(b.x) && isFinite(b.y) ? [b.x, b.y] : null, bs: b && b.state }); while (R.length > 40 || R.length && now - R[0].t > 0.6) R.shift(); },
    hit: function (n, now, ok) { if (n === was) return; was = n; if (!ok || now - end < S.AGAIN) return; end = now + S.HOLD; this.n++; },
    held: function (now) { return now < end - 0.002; },
    put: function (st, now) { this.glide(st); const L = S.HOLD * (1 - (now - end) / S.CATCH); if (now < end || !(L > 0.002) || R.length < 3) return; const t = now - L; let i = R.length - 1; while (i > 0 && R[i - 1].t > t) i--; if (i < 1) return;
      const A = R[i - 1], B = R[i], k = Math.max(0, Math.min(1, (t - A.t) / Math.max(1e-4, B.t - A.t))); keep = { st: st, p: [], b: null };
      st.players.forEach(function (p) { const a = A.p[p.id], b = B.p[p.id]; if (!a || !b || Math.abs(b[0] - p.x) + Math.abs(b[1] - p.y) > 2.5) return; keep.p.push([p, p.x, p.y]); p.x = a[0] + (b[0] - a[0]) * k; p.y = a[1] + (b[1] - a[1]) * k; });
      const q = st.ball; if (q && A.b && B.b && A.bs === q.state && B.bs === q.state && Math.abs(B.b[0] - q.x) + Math.abs(B.b[1] - q.y) < 4) { keep.b = [q.x, q.y]; q.x = A.b[0] + (B.b[0] - A.b[0]) * k; q.y = A.b[1] + (B.b[1] - A.b[1]) * k; } },
    back: function () { if (!keep) { this.unglide(); return; } keep.p.forEach(function (q) { q[0].x = q[1]; q[0].y = q[2]; }); if (keep.b) { keep.st.ball.x = keep.b[0]; keep.st.ball.y = keep.b[1]; } keep = null; this.unglide(); } };
}
/* L3D 1.96 (#810, #811, owner: 'do all 9'): CAMERA MOVES, one set of rules for both looks; drawing only. ppMove(state, m, dt, o) -> { car, dir, side, near, wait, td } while a man has the ball, else null; m = the lens's own memory.
     side: yards the camera leans to where the ROOM is, + = toward larger y (PIXEL's cmLead, cm.js): the men against him within RANGE yd ahead, near ones count most; it changes sides only when the other side is clearly freer
     near: a man against him within GAP yd in front (as PIXEL's PLAY CAM)      wait: the back stands or walks behind the line (#807)      td: 0 to 1, the push in on the man who scored
   Z_NEAR, Z_FREE: PIXEL VIEW's zoom on the man with the ball (PIXEL: 1.3 and 1.45; this field is a third wider). REDUCE MOTION, the row or the phone's own: no zoom in PIXEL VIEW, no lean, no push */
const L3D_MOVE = { ON: true, RANGE: 10, LEAN: 4, LEAN_MIN: 1.6, TURN: 0.9, GAP: 5, GAP_OUT: 6.5, Z_NEAR: 1.5, Z_FREE: 1.75, Z_TD: 1.9, Z_WAIT: 1.15, Z_T: 0.45, F_T: 0.3, IN: 0.66, IN_TD: 0.3, WAIT_V: 2.5, TD: 0.35, TD_T: 0.5,
  GL: [102, 109], GL_Z: 0.16, GL_T: 0.5,      /* L3D 1.97 (#811, 3): from the 8 yd line on the picture tightens on the man with the ball, up to GL_Z at the goal line. Only while a man carries it: before the snap and while you aim nothing changes, so the snap keeps its place (#683) */
  BK: 8, BK_SPD: 4, BK_HOLD: 0.25, BK_ROOM: 6, BK_T: 0.85, BK_BACK: 14, BK_H: 6, BK_Z: 1.1,      /* (5) breakaway, BEHIND: BK yd past the line and nobody left in front of him for BK_HOLD s: the camera drops to BK_H yd, BK_BACK yd behind him, and looks at the end zone */
  FG: 40, FG_T: 1.1, FG_BACK: 13, FG_POST: 27,      /* (6) a field goal of FG yd or more, BEHIND: it rises with the ball and settles FG_POST yd before the posts */
  CL_Z: 0.06, CL_T: 5 };      /* (7) marks.clutch, before the snap, BEHIND and SIDE: CL_Z closer over about CL_T s; it stands still the moment a man is picked */
function ppCalm() { if (ppCamNow.d.reduce) return true; try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } }
/* L3D 1.98 (#815): ARCADE's own, BEHIND only, off with REDUCE MOTION. PUNCH: at the snap the picture jumps PUNCH closer within PUNCH_T s, stops where it is the moment a pull or a receiver's button starts, and lets go once the ball is
   thrown, handed off or he runs (OUT_T). CHASE: on a deep throw, once the ball has left his hand, the camera flies BACK yd behind it. JOLT: the shake on hits times this */
const L3D_LIVELY = { PUNCH: 0.15, PUNCH_T: 0.3, OUT_T: 0.5, BACK: 13, CH_IN: 0.6, CH_OUT: 0.7, SHORT: 9, DEEP: 15, JOLT: 1.7 };
/* L3D 2.09 (#857, owner, Dec 30: 'yes and yes. it seems like the camera could go even closer'): RUNS, BEHIND with CAMERA STYLE NORMAL. AT = distance and lens from the line-up on (1 = the regular camera's), so it stays in at the snap; IN = the same two numbers for the push as the
   back gets the ball, from PUSH[0] to PUSH[1] s after the snap; PAST yd over the line, after OUT_W s, it lets go of OUT of all that over OUT_T s. The dial runCam: 0 off, 1 without the push, 2 with it (NORMAL's own); other styles have 0. No push with REDUCE MOTION.
   Z = the run zoom on top. Not on kicks and tricks; a play action is a pass and gets the regular camera, so nothing tells */
/* 2.10 (#863, owner: 'closest seems fine. it does seem to put it pretty low on the screen. maybe closest for dive. closer for outside run. need to see if want to bounce'): the push only on the runs in INSIDE (the engine's playId); every run looks NEAR of the usual way ahead and lifts the back in the picture as he
   gets the ball: his feet at most at LOW of the half height before it, LOW_IN after it */
const L3D_RUNCAM = { INSIDE: { dive: 0.5, trap: 0.5, power: 1, counter: 1, qbsneak: 1, draw: 1 }, NEAR: 0.92, LOW_IN: 0.44, AT: [0.7, 0.78], IN: [0.6, 0.62], PUSH: [0.3, 0.8], PAST: 2, OUT_W: 0.25, OUT_T: 1.1, OUT: 0.8, T: 0.35, Z: 1.1, Z_T: 0.4, LOW: 0.74, WIDE: 0.6, KEEP_T: 0.12 };
function ppRunCam(state, S, dt, o, mv) {      /* -> { k, zoom, back }: k = how much of it counts, 0 to 1; zoom = its own; back = yards nearer */
  const C = L3D_RUNCAM, D = ppCamNow.d.runCam, on = D > 0 && o.view === 'behind' && !CAM3D.FISH && !!state.run && !state.kick && !state.trick && !o.wide && state.phase !== 'between', ss = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, t = state.t || 0, b = state.ball || {};
  const glide = S.rn !== undefined && (S.rnp === 'pre' || S.rnp === 'between') && state.phase === 'pre'; if (S.rn === undefined || o.fresh && !glide) { S.rn = on ? 1 : 0; S.rnv = 0; } if (S.rz === undefined || o.fresh) { S.rz = 1; S.rzv = 0; S.rl = null; }      /* a run called at the line, or taken back, glides */
  S.rnp = state.phase; let q = ppSmoothDamp(S.rn, on ? 1 : 0, S.rnv, C.T, dt); S.rn = Math.max(0, Math.min(1, q[0])); S.rnv = q[1]; q = ppSmoothDamp(S.rz, mv && !mv.wait ? C.Z : 1, S.rzv, C.Z_T, dt); S.rz = q[0]; S.rzv = q[1];
  if (S.rl !== null && t < S.rl) S.rl = null; const c = b.state === 'carried' ? state.players.find(function (p) { return p.id === b.carrier; }) : null; if (S.rl === null && on && c && c.side === 'off' && state.phase !== 'pre' && c.x > state.los + C.PAST) S.rl = t;
  const live = state.phase === 'live' || state.phase === 'dead', u = live ? ss((t - C.PUSH[0]) / (C.PUSH[1] - C.PUSH[0])) : 0, p = D > 1 && C.INSIDE[state.playId] && !ppCalm() ? u * C.INSIDE[state.playId] : 0, out = S.rl === null ? 0 : C.OUT * ss((t - S.rl - C.OUT_W) / C.OUT_T), d = C.AT[0] + (C.IN[0] - C.AT[0]) * p, f = C.AT[1] + (C.IN[1] - C.AT[1]) * p, h = CAM3D.HFOV * Math.PI / 360, k = S.rn * (1 - out);
  return { k: k, u: u, zoom: Math.tan(h) / Math.tan(h * f) * S.rz, back: CAM3D.BACK * (1 - d) * k }; }
/* the man stays in the picture: on a phone's wide, low picture his feet fell out at the bottom. The camera tilts and slides just enough, softly: his feet at LOW of the half height, he within WIDE of the half width. Before the handoff the deeper of QB and back counts */
function ppRunKeep(state, S, dt, o, out, cam, RC) {
  if (S.rt === undefined || o.fresh) { S.rt = S.rtv = S.ry = S.ryv = 0; S.rtf = true; } if (!(RC.k > 0.001)) { S.rt = S.rtv = S.ry = S.ryv = 0; return; } const K = L3D_RUNCAM, b = state.ball || {}, c = b.state === 'carried' ? state.players.find(function (p) { return p.id === b.carrier; }) : null; let x = 1e9; if (c) x = c.x; else state.players.forEach(function (p) { if (p.side === 'off' && (p.pos === 'QB' || p.pos === 'RB')) x = Math.min(x, p.x); });
  const h = out.pos[2], a = Math.atan2(h, Math.max(1, x - out.pos[0])), L = Math.hypot(out.look[0] - out.pos[0], out.look[1] - out.pos[1]), pit = Math.atan2(h - out.look[2], L), tv = Math.tan(cam.fov * Math.PI / 360) / (cam.zoom || 1), want = Math.max(0, a - Math.atan((K.LOW + (K.LOW_IN - K.LOW) * RC.u) * tv) - pit);
  let q = S.rtf ? [want, 0] : ppSmoothDamp(S.rt, want, S.rtv, K.KEEP_T, dt); S.rt = q[0]; S.rtv = q[1]; const hw = Math.hypot(h, x - out.pos[0]) * tv * cam.aspect * K.WIDE, dy = c ? c.y - out.pos[1] : 0, wy = Math.abs(dy) > hw ? dy - Math.sign(dy) * hw : 0; q = S.rtf ? [wy, 0] : ppSmoothDamp(S.ry, wy, S.ryv, K.KEEP_T, dt); S.ry = q[0]; S.ryv = q[1]; S.rtf = false;
  const n = (h - out.look[2]) / Math.tan(Math.min(1.45, pit + S.rt * RC.k)) / (L || 1), sy = S.ry * RC.k; out.look[0] = out.pos[0] + (out.look[0] - out.pos[0]) * n; out.look[1] = out.pos[1] + (out.look[1] - out.pos[1]) * n + sy; out.pos[1] += sy; }
function ppBreak(state, m, c, dir, off) {      /* 1.97: is he past the last man? */
  const M = L3D_MOVE; if (m.bs !== state || m.bc !== c.id) { m.bs = state; m.bc = c.id; m.bt = null; m.brk = false; } if (state.phase !== 'live') return m.brk;
  const lim = m.brk ? 2 : -0.5, ahead = state.players.some(function (d) { return d.side !== c.side && d.mode !== 'down' && !d.fall && (d.x - c.x) * dir > lim && !(((d.x - c.x) * dir) > 45); });
  const room = off ? 110 - c.x : c.x - 10; if (ahead) { m.bt = null; m.brk = false; } else if (!m.brk) { if (room > M.BK_ROOM && (c.vx || 0) * dir > M.BK_SPD && (!off || state.kick || c.x > state.los + M.BK)) { if (m.bt === null) m.bt = state.t; if (state.t - m.bt >= M.BK_HOLD) m.brk = true; } else m.bt = null; }
  return m.brk;
}
/* L3D 1.97 (#811, 8): THE REPLAY'S VIEWS, 3D players only: R.view('game' | 'runner' | 'downfield' | 'sideline') on a film sets state.__ang and the camera is this one instead of the game's. Low, on the man with the ball (the QB until he
   lets go, then where the throw comes down); softer along the field (FX s) and across (FY s) */
/* L3D 2.40 (#940, the WHY? page's small replay): the two men who matter, framed by itself: the man the ball went to (or the runner) and the defender nearest to him when it came down (film3d.js finds them, state.__two). From behind them and the middle of the field, so the ball comes into the picture; closer when they are close. DIST yd, UP yd, T s, PAD yd of air round them */
const L3D_PAIR = { DIST: 8.5, FAR: 0.55, UP: 3.4, IN: 0.42, T: 0.35, PAD: 1.7, MIN: 9 };
function ppPairLens(state, m, dt, o) {
  const w = state.__two, f = function (id) { return state.players.find(function (p) { return p.id === id; }); }, A = w && f(w[0]), B = w && f(w[1]); if (!A) return null; const C = L3D_PAIR, bx = B ? B.x : A.x, by = B ? B.y : A.y, FW = CFG.FIELD_W, a = o.aspect || 16 / 9, far = Math.min(14, Math.hypot(A.x - bx, A.y - by)), k = far >= 14 ? 0 : 0.5;
  const P = [A.x + (bx - A.x) * k, A.y + (by - A.y) * k, far]; if (o.fresh || m.pr === undefined || m.ra !== 'pair') { m.ra = 'pair'; m.pr = P.slice(); m.pu = [0, 0, 0]; m.ps = P[1] > FW / 2 ? -1 : 1; } else for (let i = 0; i < 3; i++) { const r = ppSmoothDamp(m.pr[i], P[i], m.pu[i], C.T, dt); m.pr[i] = r[0]; m.pu[i] = r[1]; }
  const q = m.pr, d = C.DIST + q[2] * C.FAR, n = Math.hypot(1, C.IN), pos = [q[0] - d / n, q[1] + m.ps * d * C.IN / n, C.UP + q[2] * 0.12], half = Math.max(C.MIN, Math.atan(Math.max(1.5, (q[2] / 2 + C.PAD) / a) / d) * 180 / Math.PI);
  m.fov = half * 2; m.aspect = a; m.zoom = 1; return { pos: pos, look: [q[0], q[1], 1.05], fov: half * 2, zoom: 1, aspect: a, aim: [q[0], q[1], 0], fish: null }; }
const L3D_REPLAY = { FX: 0.45, FY: 0.7, H: { runner: 4.6, downfield: 3.6, sideline: 4 } };
const PP_REPLAY_VIEWS = [{ id: 'game', label: 'GAME CAMERA' }, { id: 'runner', label: 'BEHIND RUNNER' }, { id: 'downfield', label: 'DOWNFIELD' }, { id: 'sideline', label: 'SIDELINE' }, { id: 'eyes', label: 'QB EYES' }, { id: 'pair', label: 'THE TWO MEN', hid: true }];      /* 2.40 (#940): hid = not in the row, the page asks for it by name */
function ppReplayLens(state, m, dt, o) {
  const b = state.ball || {}, ang = state.__ang, FW = CFG.FIELD_W, c = b.state === 'carried' || b.state === 'picked' ? state.players.find(function (p) { return p.id === b.carrier; }) : null, qb = state.players.find(function (p) { return p.side === 'off' && p.pos === 'QB'; }), T = o.lastThrow;
  let x = state.los, y = FW / 2, z = 1.1; const air = b.state === 'air' && T && !state.kick; if (c) { x = c.x; y = c.y; } else if (air) { x = ang === 'runner' ? b.x : T.x; y = ang === 'runner' ? b.y : T.y; } else if (b.state === 'air' || b.state === 'loose' || state.phase === 'dead' && b.state !== 'held') { x = b.x; y = b.y; } else if (qb) { x = qb.x + (ang === 'downfield' ? 3 : 0); y = qb.y; }
  const back = !!state.ret && c && c.side === 'def' ? -1 : 1; if (m.rx === undefined || o.fresh || m.ra !== ang) { m.ra = ang; m.rx = x; m.ry = y; m.ru = m.rv = 0; m.rd = back; m.rdv = 0; }
  let r = ppSmoothDamp(m.rx, x, m.ru, L3D_REPLAY.FX, dt); m.rx = r[0]; m.ru = r[1]; r = ppSmoothDamp(m.ry, y, m.rv, L3D_REPLAY.FY, dt); m.ry = r[0]; m.rv = r[1]; r = ppSmoothDamp(m.rd, back, m.rdv, 0.8, dt); m.rd = r[0]; m.rdv = r[1];
  const fx = m.rx, fy = m.ry, h = L3D_REPLAY.H[ang] || 3.5, a = o.aspect || 16 / 9; let pos, look, half;
  const ph = (1 - m.rd) / 2 * Math.PI, cs = Math.cos(ph), sn = Math.sin(ph);      /* a pick: it goes round with him */
  if (ang === 'sideline') { const s = o.flip ? -7 : FW + 7, d = Math.abs(s - fy); pos = [fx - 1, s, h]; look = [fx + 1, fy, z + 0.6]; half = Math.max(5, Math.min(24, Math.atan(4.4 / d) * 180 / Math.PI)); }
  else if (ang === 'downfield') { pos = [fx + 17 * cs, fy + 3 + 17 * sn, h]; look = [fx - 5 * cs, fy, z]; half = 17; }
  else { pos = [fx - 10 * cs, fy + 1.2 - 10 * sn, h]; look = [fx + 9 * cs, fy, z]; half = 21; }
  m.fov = half * 2; m.aspect = a; m.zoom = 1; return { pos: pos, look: look, fov: half * 2, zoom: 1, aspect: a, aim: [fx, fy, 0], fish: null };
}
/* L3D 1.99 (#818, #816): THE QB CAMERA (view 'behind' with o.qb). AT = where it sits and looks, yards from the QB, and the lens' half angle (FISHEYE's lens, ppFish). While he has the ball it goes with him and stands still in his hands; once the ball
   is thrown, handed off or he runs a called run it glides behind the ball or the runner (T_FREE) and the lens narrows to H_FREE. eyes and real: he isn't drawn (out.hideQb). REAL QB turns his head to the man he looks at (the QB's look in the engine: the
   right stick), TURN s, at most MAX degrees, never while a pull or a button is on (o.busy), never with REDUCE MOTION; after the throw he watches the ball, and only after the catch it glides out of his head. FISHEYE and POCKET are BEHIND's own lens */
const L3D_QBCAM = { AT: { shoulder: [-2.5, 0.9, 2.6, 8, 0.36, 0.8, 72], eyes: [0.4, 0, 2.1, 16, 0, 1, 78], real: [0.4, 0, 2.05, 16, 0, 1.1, 76] }, H_TURN: 68, TURN: 0.35, MAX: 35, MAX_BALL: 60, T_ON: 0.05, T_FREE: 0.5, H_FREE: 48, BACK: 8.5, UP: 4.2 };
function ppQbLens(state, m, dt, o, qb) {
  const Q = L3D_QBCAM, sid = o.eySid ? o.eySid : Q.AT[ppCamNow.sid] ? ppCamNow.sid : PP_CAM_STYLES.qb.some(function (q) { return q[0] === ppCamNow.sid; }) ? null : 'shoulder'; if (!sid) return null;
  const A = Q.AT[sid], b = state.ball || {}, FW = CFG.FIELD_W, rad = Math.PI / 180, L = o.lastThrow, real = sid === 'real', car = b.state === 'carried' || b.state === 'picked' ? state.players.find(function (p) { return p.id === b.carrier; }) : null;
  const his = state.phase === 'pre' || state.phase === 'between' || b.state === 'held' && !state.run || car === qb && !state.run, on = his || real && b.state === 'air' && !state.run && state.phase === 'live';
  const mv = ppMove(state, m.mv || (m.mv = {}), !!o.fresh), fr = m.q === undefined || o.fresh || m.qs !== sid; if (fr) { m.q = [0, 0, 0, 0, 0, 0]; m.qv = [0, 0, 0, 0, 0, 0]; m.qs = sid; m.qT = Q.T_ON; m.qa = 0; m.qav = 0; m.qH = A[6]; m.qHv = 0; m.qz = A[5]; }
  let P, hT = Q.H_FREE;
  if (on) {
    let a = 0, lz = A[5], T = Q.TURN;
    if (real && state.phase === 'live' && !ppCalm()) { if (b.state === 'air') { a = Math.max(-Q.MAX_BALL, Math.min(Q.MAX_BALL, Math.atan2(b.y - qb.y, Math.max(0.5, b.x - qb.x)) / rad)); lz = 1.1 + Math.max(0, (b.height || 0) - 2) * 16 / Math.max(6, Math.hypot(b.x - qb.x, b.y - qb.y)) * 0.6; }
      else { const lk = qb.look !== undefined && qb.look !== null ? qb.look : state.qb && state.qb.look !== null && state.qb.look !== undefined && state.targets ? state.targets[state.qb.look] : null, r = lk && typeof lk === 'object' ? lk : lk ? state.players.find(function (p) { return p.id === lk; }) : null; if (r) a = Math.max(-Q.MAX, Math.min(Q.MAX, Math.atan2(r.y - qb.y, Math.max(0.5, r.x - qb.x)) / rad)); }
      if (o.busy && b.state === 'held') { a = m.qa; m.qav = 0; } }
    if (real) { const r = ppSmoothDamp(m.qa, a, m.qav, T, dt); m.qa = r[0]; m.qav = r[1]; m.qz += (lz - m.qz) * Math.min(1, 5 * dt); hT = A[6] + (Q.H_TURN - A[6]) * Math.min(1, Math.abs(m.qa) / 32); P = [qb.x + A[0], qb.y + A[1], A[2], qb.x + A[0] + A[3] * Math.cos(m.qa * rad), qb.y + A[3] * Math.sin(m.qa * rad), m.qz]; }
    else { hT = A[6]; P = [qb.x + A[0], qb.y + A[1], A[2], qb.x + A[3], qb.y + A[4], A[5]]; }
  } else {
    const h = b.height || 0;
    if (car) { const d = car.side === 'off' ? 1 : -1, s = mv ? mv.side * 0.5 : 0; P = [car.x - d * Q.BACK, car.y + s, Q.UP, car.x + d * 8, car.y, 0.8]; }
    else if (b.state === 'air' && L && !state.run) P = [Math.max(qb.x - 2.5, b.x - 9), b.y + (L.y - b.y) * 0.3, 3 + Math.min(7, h * 0.45), Math.max(b.x + 9, Math.min(L.x + 4, b.x + 12)), b.y + (L.y - b.y) * 0.55, 0.8 + h * 0.4];
    else P = [Math.max(qb.x - 2.5, b.x - Q.BACK), b.y, Q.UP, b.x + 8, b.y, 0.8]; P[1] = Math.max(1, Math.min(FW - 1, P[1])); }
  m.qT += ((on ? Q.T_ON : Q.T_FREE) - m.qT) * Math.min(1, (on ? 5 : 30) * dt); for (let i = 0; i < 6; i++) { if (fr) m.q[i] = P[i]; else { const r = ppSmoothDamp(m.q[i], P[i], m.qv[i], m.qT, dt); m.q[i] = r[0]; m.qv[i] = r[1]; } }
  { const r = ppSmoothDamp(m.qH, hT, m.qHv, 0.6, dt); m.qH = r[0]; m.qHv = r[1]; } if (fr) m.qH = hT;
  const a2 = o.aspect || 16 / 9, T2 = Math.tan(m.qH * rad), q = m.q, near = Math.hypot(q[0] - qb.x - A[0], q[1] - qb.y - A[1]); m.fov = 2 * Math.atan(T2 / a2) * 180 / Math.PI; m.aspect = a2; m.zoom = 1;
  return { pos: [q[0], q[1], q[2]], look: [q[3], q[4], q[5]], fov: m.fov, zoom: 1, aspect: a2, aim: [q[0] + 12, q[1], 0], near: 0.25, fish: { T: T2, a: a2, z: 1 }, hideQb: A[0] > 0 && near < 1.3 ? qb.id : null, soft: real ? Math.max(0, 1 - near / 1.3) : 0, at: his && near < 1.3 ? { x: qb.x, y: qb.y, hid: A[0] > 0 } : null };
}
/* L3D 2.00 (#818): MINIATURE, a toy field: from high up and far off with a narrow lens, slow to follow (T s), a sharp band at the players and soft above and below it (out.mini = where the band is, -1 to 1 up the picture), stronger colors. It follows the
   ball across the field only as far as it must (SIDE yd to each side of the middle of the picture stay free). Not on kicks */
const L3D_MINI = { BACK: 42, HEIGHT: 34, AHEAD: 4.5, HALF: 18, T: 1.1, SIDE: 12, BAND: 0.28, FALL: 0.6, SAT: 1.4 };
function ppMiniLens(state, m, dt, o, qb) {
  const M = L3D_MINI, b = state.ball || qb, FW = CFG.FIELD_W, rad = Math.PI / 180, free = state.phase !== 'pre' && state.phase !== 'between' && (b.state !== 'held' || state.run), fr = m.mx === undefined || o.fresh; if (fr || m.m0 === undefined || state.phase === 'pre') m.m0 = qb.x;
  const L = o.lastThrow, bx = free ? b.state === 'air' && L ? b.x + (L.x - b.x) * 0.4 : b.x : Math.min(m.m0, qb.x + 3), by = free ? b.y : FW / 2; let cy = m.my === undefined || fr ? FW / 2 : m.mt; if (Math.abs(by - cy) > M.SIDE) cy = by - Math.sign(by - cy) * M.SIDE; if (!free) cy = FW / 2; m.mt = cy;
  if (fr) { m.mx = bx; m.my = cy; m.mu = m.mv2 = 0; m.mb = 0; } else { let r = ppSmoothDamp(m.mx, bx, m.mu, M.T, dt); m.mx = r[0]; m.mu = r[1]; r = ppSmoothDamp(m.my, cy, m.mv2, M.T, dt); m.my = r[0]; m.mv2 = r[1]; const lim = 9; if (Math.abs(bx - m.mx) > lim) m.mx = bx - Math.sign(bx - m.mx) * lim; }
  const a = o.aspect || 16 / 9, hv = Math.tan(M.HALF * rad) / a, p = [m.mx - M.BACK, m.my, M.HEIGHT], l = [m.mx + M.AHEAD, m.my, 0], pit = Math.atan2(M.HEIGHT, M.BACK + M.AHEAD), at = function (x) { return Math.tan(pit - Math.atan2(M.HEIGHT - 1, x - p[0])) / hv; }, want = Math.max(-0.8, Math.min(0.8, at(free ? b.x : state.los))); m.mb += (want - m.mb) * (fr ? 1 : Math.min(1, 6 * dt));
  m.fov = 2 * Math.atan(hv) / rad; m.aspect = a; m.zoom = 1; return { pos: p, look: l, fov: m.fov, zoom: 1, aspect: a, aim: [m.mx + 6, m.my, 0], fish: null, mini: { y: m.mb, band: M.BAND, fall: M.FALL, sat: M.SAT } };
}
/* the QB camera on a kick: BEHIND as NORMAL, and the style again after it */
function ppQbNear(N, x, y, z, w, h, F) {      /* 2.00: this close to the lens the QB, and the yard behind him, have no fair place in the picture (in his own eyes none at all), so a finger could not start a pull. For fingers and the ring (project) he stands where he is seen, or low in the middle, on a small flat patch: up = downfield */
  if (!N || Math.abs(x - N.x) > 3.1 || Math.abs(y - N.y) > 1.05) return null; let p = N.hid ? { x: w * 0.5, y: h * 0.68 } : F(N.x, N.y, z); if (p.hide) p = { x: w * 0.5, y: h * 0.68 }; const s = w * 0.085; return { x: p.x + (y - N.y) * s, y: p.y - (x - N.x) * s * 0.6, hide: false, s: s };
}
function ppQbKick(on) { if (on && !ppCamNow.keep && ppCamNow.sid !== 'today') { const k = { t: ppCamNow.raw }; ppCamTune({ sid: 'today', reduce: ppCamNow.d.reduce }); ppCamNow.keep = k; } else if (!on && ppCamNow.keep) ppCamTune(ppCamNow.keep.t); }
/* L3D 2.01 (#819): v.spot({ ids: ['...'], word: 'X WAS OPEN', weak: ['...'] }) or null: the field goes dark but for one or two men (Art: the rest at 34% light and 45% color, the light about 47 CSS px round on a 390 px tall picture, its edge 10 px), a yellow ring
   round them, the word over the first; weak = a small faint light (the QB). A man outside the picture brings the camera a little wider, so he is in it (ppSpotFit). The moment itself is the page's: a film held by seek(t), or the state it shows */
const L3D_SPOT = { DARK: 0.34, COL: 0.45, R: 47, EDGE: 10, WEAK: 0.4, WR: 0.75, IN: 0.25, FIT: [0.86, 0.74], WIDE: 4 };
function ppSpotSet(s) { if (!s) return null; const a = function (q) { return (Array.isArray(q) ? q : q === undefined || q === null ? [] : [q]).map(String); }, ids = a(s.ids !== undefined ? s.ids : s.id).slice(0, 2); return ids.length ? { ids: ids, weak: a(s.weak).slice(0, 1), word: s.word ? String(s.word).slice(0, 40) : '', t: performance.now() } : null; }
function ppSpotK(S) { return ppCalm() ? 1 : Math.min(1, (performance.now() - S.t) / 1000 / L3D_SPOT.IN); }
function ppSpotFit(S, state, r) {      /* r = what ppLens gave; its zoom is made smaller when a lit man stands outside */
  if (!S || r.fish && !r.fish.bar) return r; const f = [0, 1, 2].map(function (i) { return r.look[i] - r.pos[i]; }), fl = Math.hypot(f[0], f[1], f[2]) || 1, F = f.map(function (q) { return q / fl; }), rl = Math.hypot(F[0], F[1]) || 1, R = [-F[1] / rl, F[0] / rl, 0], U = [-F[2] * F[0] / rl, -F[2] * F[1] / rl, rl], tn = Math.tan(r.fov * Math.PI / 360) / (r.zoom || 1); let k = 1;
  state.players.forEach(function (p) { if (S.ids.indexOf(String(p.id)) < 0) return; const d = [p.x - r.pos[0], p.y - r.pos[1], 1 - r.pos[2]], z = d[0] * F[0] + d[1] * F[1] + d[2] * F[2]; if (z < 0.5) { k = L3D_SPOT.WIDE; return; } k = Math.max(k, Math.abs(d[0] * R[0] + d[1] * R[1]) / (z * tn * r.aspect) / L3D_SPOT.FIT[0], Math.abs(d[0] * U[0] + d[1] * U[1] + d[2] * U[2]) / (z * tn) / L3D_SPOT.FIT[1]); });
  k = Math.min(L3D_SPOT.WIDE, k); if (k > 1) r = Object.assign({}, r, { zoom: (r.zoom || 1) / k }); return r;
}
/* L3D 2.01 (#811, 9): THE FINAL WHISTLE: v.final({ me, opp, win, meName, oppName }) -> how many ms it wants, 0 with REDUCE MOTION. The camera rises and goes back until the whole field is in the picture, and the score stands over it; v.final(null) or a new play ends it */
const L3D_FINAL = { MS: 2400, T: 1.7, IN: 0.45 };
/* L3D 2.05 (#841): HALFTIME: v.halftime(true) -> how many ms the camera needs up to the scoreboard (0 = it is there at once); v.halftime(false) or the next line-up ends it. PIXEL VIEW stays as it is */
const L3D_HALF = { MS: 1300, T: 1.2, X: 112, Z: 25, A: 31, H: 14 };
function ppHalfSet(on, z) { return on ? { half: true, z: z || 28, o: {}, t: performance.now(), from: null } : null; }
function ppFinalSet(o) { return o && !ppCalm() ? { o: o, t: performance.now(), from: null } : null; }
function ppFinalLens(N, r, view) {
  if (!N) return r; if (!N.from) N.from = Object.assign({}, r, { pos: r.pos.slice(), look: r.look.slice() }); const F = N.from, u = Math.min(1, (performance.now() - N.t) / 1000 / L3D_FINAL.T), k = u * u * (3 - 2 * u), W2 = CFG.FIELD_W / 2, a = r.aspect || 16 / 9, mix = function (p, q) { return p + (q - p) * k; }, t0 = Math.tan(F.fov * Math.PI / 360) / (F.zoom || 1);
  if (N.half) { if (r.classic) return r; const kh = ppCalm() ? 1 : (function (v) { return v * v * (3 - 2 * v); })(Math.min(1, (performance.now() - N.t) / 1000 / L3D_HALF.T)), mh = function (p, q) { return p + (q - p) * kh; }, P = [L3D_HALF.X, W2, L3D_HALF.Z], Lk = [161, W2, N.z], th = Math.max(Math.tan(L3D_HALF.A * Math.PI / 180) / a, L3D_HALF.H / (161 - L3D_HALF.X));
    return Object.assign({}, F, { pos: F.pos.map(function (q, i) { return mh(q, P[i]); }), look: F.look.map(function (q, i) { return mh(q, Lk[i]); }), fov: 2 * Math.atan(mh(t0, th)) * 180 / Math.PI, zoom: 1, fish: null, hideQb: null, soft: 0, mini: null, at: null }); }
  if (r.classic) { const t1 = 66 / 12000 / a, dy = (F.pos[1] > F.look[1] ? -1 : 1) * 36 * k;      /* the field a little lower: the back of the near stands stays out */ return Object.assign({}, F, { pos: [mix(F.pos[0], 60), F.pos[1] + dy, F.pos[2]], look: [mix(F.look[0], 60), F.look[1] + dy, F.look[2]], fov: 2 * Math.atan(mix(t0, Math.max(t1, 34 / 12000))) * 180 / Math.PI, zoom: 1 }); }
  const s = F.pos[1] > W2 ? 1 : -1, E = view === 'tv' ? { p: [60, W2 + s * 92, 74], l: [60, W2, 0], t: 0.72 / a } : { p: [-34, W2, 66], l: [56, W2, 0], t: 0.78 / a };
  return Object.assign({}, F, { pos: F.pos.map(function (q, i) { return mix(q, E.p[i]); }), look: F.look.map(function (q, i) { return mix(q, E.l[i]); }), fov: 2 * Math.atan(mix(t0, E.t)) * 180 / Math.PI, zoom: 1, fish: F.fish ? Object.assign({}, F.fish, { T: Math.tan(mix(Math.atan(F.fish.T || 1), 0.85)) }) : null, hideQb: null, soft: 0, mini: null, at: null });
}
function ppMove(state, m, fresh) {
  if (!L3D_MOVE.ON || !state || !state.ball || state.phase === 'pre' || state.phase === 'between') { m.side = 0; m.near = false; return null; } if (fresh) { m.side = 0; m.near = false; }
  const M = L3D_MOVE, b = state.ball, c = b.state === 'carried' || b.state === 'picked' ? state.players.find(function (p) { return p.id === b.carrier; }) : null; if (!c || ppCalm()) { m.side = 0; m.near = false; return null; }
  const off = c.side === 'off', dir = off ? 1 : -1, FW = CFG.FIELD_W; let s = 0, w = 0, near = false;
  state.players.forEach(function (d) { if (d.side === c.side || d.mode === 'down' || d.fall) return; const ax = (d.x - c.x) * dir, ay = d.y - c.y; if (ax > -1 && ax < (m.near ? M.GAP_OUT : M.GAP) && Math.abs(ay) < 6) near = true; if (ax < -1 || ax > M.RANGE) return; const k = 1 / (1 + Math.max(0, ax)); s += ay * k; w += k; });
  m.near = near; const want = w ? Math.max(-M.LEAN, Math.min(M.LEAN, -s / w * 0.6)) : 0;
  if (!m.side) m.side = want || (c.y < FW / 2 ? 1 : -1); else if (want * m.side < 0 && Math.abs(want) > M.TURN) m.side = want; else if (want * m.side > 0) m.side = want;
  const side = Math.sign(m.side) * Math.max(M.LEAN_MIN, Math.abs(m.side));
  return { car: c, dir: dir, side: side, near: near, brk: ppBreak(state, m, c, dir, off), gl: Math.max(0, Math.min(1, ((off ? c.x : 120 - c.x) - M.GL[0]) / (M.GL[1] - M.GL[0]))), wait: !!state.run && off && state.phase === 'live' && c.x < state.los + 0.5 && (c.vx || 0) < M.WAIT_V, td: off ? c.x >= 110 : c.x <= 10 };
}
/* L3D 2.13 (#875, owner, Dec 30: 'have camera like qb eyes, but it's ball carrier eyes ... what if had toggle between normal view and qb eyes. maybe rb'; 'build both'): THE EYES, on top of whatever camera he plays with. v.eyes('toggle') | true | false | { on, run: 'eyes' | 'shoulder', qb: 'eyes' | 'real' } -> { on, run, qb }; v.eyes() reads it.
   On a pass the QB's eyes (ppQbLens: after the catch it goes behind the runner), on a run the runner's: AT = yards ahead of him (- = behind), to his right, height, how far ahead and how high he looks, the lens' half angle. It turns the way he runs (TURN a second, at most MAX), T_GLIDE s from one camera to the other, back when he is down.
   A teammate nearer than NEAR yd isn't drawn in his eyes (he would hide everything), a defender always is. REDUCE MOTION: no turning, a cut. The stick: up = downfield however he turns (out.sd), or he would run in circles: the camera follows him and the stick would follow the camera. Not on kicks, in films, in PIXEL VIEW's flat picture it is a cut */
const L3D_EYES = { AT: { eyes: [0.55, 0, 2.0, 14, 1.0, 66], shoulder: [-3.6, 0.9, 2.9, 10, 0.7, 60] }, TURN: 5, MAX: 0.8, T: 0.05, T_WHO: 0.35, T_GLIDE: 0.55, T_BACK: 0.9, NEAR: 1.15, V: 1.5 }, PP_EYES = { on: false, run: 'eyes', qb: 'eyes', def: null, dst: 'eyes' };
function ppEyesSet(o) { const E = PP_EYES; if (o === 'toggle') E.on = !E.on; else if (o === true || o === false) E.on = o; else if (o && typeof o === 'object') { if (o.on !== undefined) E.on = !!o.on; if (o.def !== undefined) E.def = o.def || null; if (o.dst === 'eyes' || o.dst === 'shoulder') E.dst = o.dst; if (L3D_EYES.AT[o.run]) E.run = o.run; if (o.qb === 'eyes' || o.qb === 'real') E.qb = o.qb; } return { on: E.on, run: E.run, qb: E.qb }; }
/* DEFENSE PRACTICE (owner, Dec 30: 'make defenders eyes view, like runner's eyes, can flip back and forth to normal'): v.eyes({ on, def: his id, dst: 'eyes' | 'shoulder' }); def: null = off. He looks at the QB before the snap and while the QB has the ball, then at the ball, wherever it goes.
   A cut, not a glide: the normal camera looks the other way. The stick means the picture's directions (out.sd): the camera turns with the ball, not with him, so he can't run in circles */
const L3D_DEYES = { AT: { eyes: [0.4, 0, 2.05, 14, 1.0, 62], shoulder: [-4.4, 1, 3.2, 10, 0.9, 56] }, TURN: 4.5, HOLD: 0.7, NEAR: 1.4, T: 0.05 };
function ppDefLens(state, camS, dt, o, r) {
  const E = PP_EYES, C = L3D_DEYES, m = camS.dy || (camS.dy = { who: null }), a0 = r.aspect || 16 / 9, p = E.on && !state.kick && !state.__film ? state.players.find(function (q) { return q.side === 'def' && q.id === E.def; }) : null; if (!p) { m.who = null; return r; }
  const live = state.phase === 'live', b = state.ball || {}, qb = state.players.find(function (q) { return q.side === 'off' && q.pos === 'QB'; }), held = !live && state.phase !== 'dead' || b.state === 'held' || b.state === 'snap', T = held && qb ? { x: Math.min(qb.x, state.los - 5), y: qb.y } : { x: b.x, y: b.y }, wr = function (a) { return Math.atan2(Math.sin(a), Math.cos(a)); };
  const fr = m.who !== p.id || m.dst !== E.dst || o.fresh && state.phase === 'pre'; let w = m.a === undefined ? Math.PI : m.a; if (isFinite(T.x) && Math.hypot(T.x - p.x, T.y - p.y) > C.NEAR) w = Math.atan2(T.y - p.y, T.x - p.x); if (held) w = Math.PI + Math.max(-C.HOLD, Math.min(C.HOLD, wr(w - Math.PI)));
  if (fr) { m.a = w; m.p = null; } else m.a = wr(m.a + wr(w - m.a) * Math.min(1, C.TURN * dt)); m.who = p.id; m.dst = E.dst;
  const A = C.AT[E.dst] || C.AT.eyes, cx = Math.cos(m.a), cy = Math.sin(m.a), P = [p.x + A[0] * cx - A[1] * cy, p.y + A[0] * cy + A[1] * cx, A[2], p.x + A[3] * cx, p.y + A[3] * cy, A[4]];
  if (!m.p || Math.hypot(m.p[0] - P[0], m.p[1] - P[1]) > 6) { m.p = P; m.v = [0, 0, 0, 0, 0, 0]; } else for (let i = 0; i < 6; i++) { const q = ppSmoothDamp(m.p[i], P[i], m.v[i], C.T, dt); m.p[i] = q[0]; m.v[i] = q[1]; }
  const F = Math.tan(A[5] * Math.PI / 180), eyes = E.dst !== 'shoulder';
  return { pos: m.p.slice(0, 3), look: m.p.slice(3), fov: 2 * Math.atan(F / a0) * 180 / Math.PI, zoom: 1, aspect: a0, aim: [p.x + 12 * cx, p.y + 12 * cy, 0], near: 0.25, fish: { T: F, a: a0, z: 1 }, hideQb: eyes ? p.id : null, hideNear: eyes ? L3D_EYES.NEAR : 0, soft: 0, at: null, sd: [cx, cy] };
}
function ppEyesLens(state, camS, dt, o, r) {
  if (PP_EYES.def) return ppDefLens(state, camS, dt, o, r);
  const E = PP_EYES, C = L3D_EYES, m = camS.ey || (camS.ey = { k: null }), b = state.ball || {}, a0 = r.aspect || 16 / 9; if (!E.on && !m.k) { m.k = 0; m.who = null; return r; }
  const live = state.phase === 'live', qb = state.players.find(function (p) { return p.side === 'off' && p.pos === 'QB'; }), car = b.state === 'carried' || b.state === 'picked' ? state.players.find(function (p) { return p.id === b.carrier; }) : null, run = !!state.run;
  const ok = E.on && !!qb && !state.kick && !state.__film && (state.phase === 'pre' || live || state.phase === 'dead' && !run) && !(car && car.side !== 'off'); let G = null;
  if (ok && !run) G = ppQbLens(state, m.qm || (m.qm = {}), dt, Object.assign({}, o, { eySid: E.qb }), qb);
  else if (qb && run && (ok || m.k)) {
    let id = null; try { id = typeof state.runnerId === 'function' ? state.runnerId() : null; } catch (e) {} const p = car && car.side === 'off' && car !== qb ? car : car === qb && live && !(state.hand && state.hand.phase !== 'done') && qb.x > state.los - 2 ? qb : state.players.find(function (q) { return q.id === id; }) || state.players.find(function (q) { return q.side === 'off' && q.pos === 'RB'; }) || qb;
    const A = C.AT[E.run], fr = m.who === null || m.who === undefined || o.fresh; if (fr) { m.a = 0; m.p = null; m.T = C.T; } else if (m.who !== p.id) m.T = C.T_WHO; m.who = p.id;
    if (dt > 0 && live) { const vx = m.lx === undefined || fr ? 0 : (p.x - m.lx) / dt, vy = m.lx === undefined || fr ? 0 : (p.y - m.ly) / dt, sp = Math.hypot(vx, vy), w = ppCalm() || sp > 30 || state.t < 0.1 ? 0 : sp > C.V ? Math.max(-C.MAX, Math.min(C.MAX, Math.atan2(vy, Math.max(0.01, vx)))) : m.a; m.a += (w - m.a) * Math.min(1, C.TURN * dt); } m.lx = p.x; m.ly = p.y;
    const cx = Math.cos(m.a), cy = Math.sin(m.a), P = [p.x + A[0] * cx - A[1] * cy, p.y + A[0] * cy + A[1] * cx, A[2], p.x + A[3] * cx, p.y + A[3] * cy, A[4]]; m.T += (C.T - m.T) * Math.min(1, 5 * dt);
    if (!m.p) { m.p = P; m.v = [0, 0, 0, 0, 0, 0]; } else for (let i = 0; i < 6; i++) { const q = ppSmoothDamp(m.p[i], P[i], m.v[i], m.T, dt); m.p[i] = q[0]; m.v[i] = q[1]; }
    const T = Math.tan(A[5] * Math.PI / 180), close = E.run === 'eyes' && Math.hypot(m.p[0] - p.x, m.p[1] - p.y) < 1.3;
    G = { pos: m.p.slice(0, 3), look: m.p.slice(3), fov: 2 * Math.atan(T / a0) * 180 / Math.PI, zoom: 1, aspect: a0, aim: [p.x + 12, p.y, 0], near: 0.25, fish: { T: T, a: a0, z: 1 }, hideQb: close ? p.id : null, hideNear: close ? C.NEAR : 0, soft: 0, at: null };
  }
  const goal = ok && G ? 1 : 0; if (m.k === null || ppCalm() || r.classic) m.k = goal; else { const st = dt / (state.phase === 'dead' && E.on ? C.T_BACK : C.T_GLIDE); m.k = goal > m.k ? Math.min(1, m.k + st) : Math.max(0, m.k - st); }
  if (G) m.G = G; else G = m.G; if (!m.k || !G) { m.who = null; m.qm = null; m.G = null; return r; } if (m.k === 1) return Object.assign({}, G, { sd: [1, 0] });
  const k = m.k * m.k * (3 - 2 * m.k), mix = function (p, q) { return p + (q - p) * k; }, T0 = r.fish && !r.fish.bar ? r.fish.T : Math.tan(r.fov * Math.PI / 360) * a0 / (r.zoom || 1), T1 = G.fish ? G.fish.T : Math.tan(G.fov * Math.PI / 360) * a0, Tm = Math.tan(mix(Math.atan(T0), Math.atan(T1)));
  const dir = function (q) { const d = [0, 1, 2].map(function (i) { return q.look[i] - q.pos[i]; }), l = Math.hypot(d[0], d[1], d[2]) || 1; return d.map(function (z) { return z / l; }); }, d0 = dir(r), d1 = dir(G), pos = [0, 1, 2].map(function (i) { return mix(r.pos[i], G.pos[i]); }), aim = r.aim && G.aim ? [0, 1, 2].map(function (i) { return mix(r.aim[i], G.aim[i]); }) : G.aim;
  return { pos: pos, look: pos.map(function (q, i) { return q + 10 * mix(d0[i], d1[i]); }), fov: 2 * Math.atan(Tm / a0) * 180 / Math.PI, zoom: 1, aspect: a0, aim: aim, near: 0.25, fish: { T: Tm, a: a0, z: 1 }, hideQb: null, soft: (G.soft || 0) * k, at: null, sd: k > 0.5 ? [1, 0] : null };
}
function ppSmoothDamp(cur, tgt, vel, st, dt) {      /* 1.4: critically damped spring (no overshoot): st = about how long it takes to arrive */
  st = Math.max(0.05, st); const w = 2 / st, x = w * dt, e = 1 / (1 + x + 0.48 * x * x + 0.235 * x * x * x), ch = cur - tgt, tmp = (vel + w * ch) * dt;
  return [tgt + (ch + tmp) * e, (vel - w * tmp) * e];
}
function ppLens(state, camS, dt, o) {
  if (typeof PC_SNAPZ !== 'undefined') PC_SNAPZ.out = !!o.wide;      /* L3D 1.67 (#577): the game's zoom out before the snap (v.zoomOut) */
  if (state.__ang === 'eyes' && !state.kick) { const q9 = state.players.find(function (p) { return p.side === 'off' && p.pos === 'QB'; }), r9 = q9 && ppQbLens(state, camS, dt, Object.assign({}, o, { eySid: 'real' }), q9); if (r9) return r9; }
  if (state.__ang === 'pair') { const r9 = ppPairLens(state, camS, dt, o); if (r9) return r9; }
  if (state.__ang && state.__ang !== 'game') return ppReplayLens(state, camS, dt, o);      /* 1.97 (#811, 8) */
  const FW = CFG.FIELD_W, FL = CFG.FIELD_LEN, ev = o.ev || {}, view = o.view, UZOOM = { k: o.uz || 1 }, PHONE = !!o.phone, lastState = o.fresh ? null : state;
  const MK = view === 'behind' ? ppCamNow.d.moves : Math.min(1, ppCamNow.d.moves), LIV = view === 'behind' && ppCamNow.d.lively > 0 && !ppCalm(); ppCamNow.liv = LIV;      /* 1.98 */
  const camera = { fov: camS.fov || 40, aspect: camS.aspect || 16 / 9, zoom: camS.zoom || 1 };      /* last frame's lens (the QB keep reads it) */
  const lookAhead = function () { return (PHONE ? CAM3D.LOOK_AHEAD_PHONE : CAM3D.LOOK_AHEAD) / Math.max(1, L3D_QBFRAME.ON ? UZOOM.k : 1); };
  const smoothDamp = ppSmoothDamp, out = { pos: null, look: null, fov: 40, zoom: 1, aim: null };
    const qb = state.players.find(function (p) { return p.side === 'off' && p.pos === 'QB'; }); if (!qb) return null;
    if (view === 'classic') return lensClassic(state, camS, dt, o, out);
    if (view === 'behind') { ppQbKick(!!(o.qb && state.kick)); if (o.qb && !state.kick) { const r = ppQbLens(state, camS, dt, o, qb); if (r) return r; } else if (!o.qb && !state.kick && ppCamNow.sid === 'mini') return ppMiniLens(state, camS, dt, o, qb); }      /* 1.99 */
    if (camS.un === undefined || state !== lastState) { let dx = qb.x; if (!state.kick) state.players.forEach(function (q) { if (q.side === 'off' && q.x < dx) dx = q.x; }); camS.un = state.kick ? 0 : Math.max(0, qb.x - Math.min(state.los - 5, dx)); }      /* L3D 1.66 (#568): QB under center: the camera stands back as far as for the shotgun, or for the deepest back (he fell off the bottom, and the men on the line sat under the SNAP and PLAY CALL buttons) */
    let tx = qb.x - (state.phase === 'pre' ? camS.un : 0), ty = qb.y;
    /* 1.37: WHAT to follow comes from the one camera director (director.js), shared with the 2D cameras; HOW (this lens: back, height, look-ahead, the springs) stays here */
    const wound = ev.throwT === null || ev.throwT === undefined || state.t - ev.throwT >= (ev.throwD || 0) * 0.6;      /* 1.3: start the lead as the ball leaves his hand on screen (it left the QB mid-windup, with the ball still in his hand off the edge) */
    const batted = ev.batT !== null && ev.batT !== undefined && ev.throwT !== null && Math.abs(ev.batT - ev.throwT) < 0.1;      /* 1.3: a ball batted at the line goes nowhere: no lead downfield */
    if (camS.px === undefined) { camS.px = qb.x - CAM3D.BACK; camS.py = qb.y; }
    camS.dm = camS.dm || {}; const F = playDirector(state, camS.dm, { lastThrow: o.lastThrow, thrown: wound, batted: batted }); camS.dir = F;
    if (state.kick && (state.kick.type === 'puntret' || state.kick.type === 'koret') && F.mode === 'pre' && F.focus) { tx = F.focus.x; ty = F.focus.y; }      /* 1.51 (#458): their punt: behind MY returner before the snap */
    const retOn = L3D_RET.ON && F.mode === 'ret';      /* 1.33: a pick being run back (the carrier is a defender, heading for x = 10) */
    if (retOn) { tx = F.focus.x - L3D_RET.AHEAD - lookAhead(); ty = F.focus.y; }
    else if (F.mode === 'run' || F.mode === 'yac') { tx = F.focus.x - (F.mode === 'run' ? CAM3D.RUN_BACK : CAM3D.YAC_BACK); ty = F.focus.y; }      /* 1.0: a little further back after the catch, so the tacklers coming in are in the picture */
    else if (F.mode === 'drop') { if (CAM3D.HOLD && F.q0 !== undefined) tx = Math.min(F.q0 - camS.un, qb.x + CAM3D.HOLD_QB); else tx -= CAM3D.DROP_BACK; if (L3D_QBFRAME.ON) tx = Math.max(tx, qb.x - lookAhead()); }      /* 1.14: holds at his snap spot through the drop; 1.36: never looks short of a QB running up the field */
    else if (F.mode === 'pull') { tx += (F.ball.x - qb.x) * CAM3D.BALL_PULL; ty += (F.ball.y - qb.y) * CAM3D.BALL_PULL; }
    else if (F.mode === 'ball') { tx = F.focus.x - CAM3D.YAC_BACK; ty = F.focus.y; }      /* 1.3: an interception or incompletion: stay on the ball (it swung back to the QB) */
    if (state.trick && state.trick.id === 'hbpass' && state.trick.phase === 'pitch') { tx = Math.min(F.q0 !== undefined ? F.q0 : qb.x, qb.x + CAM3D.HOLD_QB); ty = state.ball.y; }      /* 1.61 (#542): the halfback pass: it goes with the toss */
    const mv = ppMove(state, camS.mv || (camS.mv = {}), state !== lastState);      /* 1.96 */
    let lead = false;
    if (F.mode === 'air' && F.lead) { tx = Math.max(qb.x, F.lead.x - CAM3D.LOOK_AHEAD * 0.55); ty = F.lead.y; lead = true; }      /* 0.95 (owner: 'the camera needs to lead the way'): it heads for where the ball will come down, ahead of the ball */
    if (state.phase === 'between') { tx = state.los - 5; ty = qb.y; lead = false; }      /* L3D 1.69 (#590): the walk to the next line-up: the camera goes to that line-up's spot (sprite.js calls it once he walks) */
    const lm = lead || (state.phase !== 'pre' && (state.ball.state === 'carried' || state.ball.state === 'picked')) ? CAM3D.LAT_LEAD : CAM3D.LAT_MIN;      /* 1.3: a runner down the sideline gets the same room */ tx -= CAM3D.BACK; ty = Math.max(lm, Math.min(FW - lm, ty));      /* 1.2: a throw to the sideline may pull it closer to the edge */
    if (state !== lastState) { camS.px = tx; camS.py = ty; camS.vx = 0; camS.vy = 0; camS.ftx = tx; camS.fty = ty; snapZoomSet(camS, state); camS.zo = undefined; }
    if (camS.ftx === undefined) { camS.ftx = tx; camS.fty = ty; } { const kf = Math.min(1, CAM3D.TGT_EASE * dt); camS.ftx += (tx - camS.ftx) * kf; camS.fty += (ty - camS.fty) * kf; tx = camS.ftx; ty = camS.fty; }      /* 1.4: the aim point itself glides, so a new target (the throw, the handoff, the catch) never kicks the camera */
    const fk = lead ? CAM3D.LEAD_FOLLOW : 1;      /* 1.4: a spring, not a straight ease: the camera's speed changes smoothly too (an ease jumps to full speed the instant its target moves: the throw, the catch, the lead starting were jolts) */
    let r = smoothDamp(camS.px, tx, camS.vx || 0, CAM3D.SPRING / (CAM3D.FOLLOW_X * fk), dt); camS.px = r[0]; camS.vx = r[1];
    r = smoothDamp(camS.py, ty, camS.vy || 0, CAM3D.SPRING / (CAM3D.FOLLOW_Y * fk), dt); camS.py = r[0]; camS.vy = r[1];
    snapZoomStep(camS, state, dt);
    const qbHold = L3D_QBFRAME.ON && state.phase === 'live' && state.ball.state === 'held' && !state.run && !retOn;      /* 1.36 (owner, Dec 24: "camera doesn't follow if qb goes off screen") */
    if (qbHold && view === 'behind') {      /* the QB stays inside the middle of the picture across the field, zoomed in or not */
      const d = Math.hypot(qb.x - camS.px, camS.h || CAM3D.HEIGHT), hw = d * Math.tan(camera.fov * Math.PI / 360) * (camera.aspect || 1.78) / Math.max(0.3, camera.zoom || 1), lim = hw * L3D_QBFRAME.KEEP, off = qb.y - camS.py;
      if (Math.abs(off) > lim) { if (state.trick && state.trick.thrower) camS.py += (off - Math.sign(off) * lim) * Math.min(1, 6 * dt); else { camS.py += off - Math.sign(off) * lim; camS.vy = qb.vy || 0; } }      /* 1.61 (#542): on the halfback pass the passer changes 9 yd away: it glides to him */
      const h = camS.h || CAM3D.HEIGHT, la = CAM3D.BACK + lookAhead(), halfV = Math.atan(Math.tan(camera.fov * Math.PI / 360) / Math.max(0.3, camera.zoom || 1)),
        dmin = h / Math.tan(Math.min(1.45, Math.atan2(h, la) + halfV * L3D_QBFRAME.KEEP_V));      /* and not too near the bottom edge: the camera backs up with a QB who drops deep or retreats */
      if (qb.x - camS.px < dmin) { const pxm = qb.x - dmin; camS.px += (pxm - camS.px) * Math.min(1, L3D_CAMSOFT.KEEP_K * dt); if (qb.x - camS.px < dmin * L3D_CAMSOFT.KEEP_HARD) camS.px = qb.x - dmin * L3D_CAMSOFT.KEEP_HARD; camS.vx = Math.min(camS.vx || 0, qb.vx || 0); } }      /* L3D 1.55 (#475): it eases back with the QB (was a hard push, the jolt at the snap), with a hard stop only nearer the bottom edge */
    if (lead) { if (F.deep) camS.zm += (Math.min(camS.zm, CAM3D.DEEP_ZOOM) - camS.zm) * Math.min(1, 3 * dt); }
    if ((state.yac || retOn) && state.ball.state === 'carried') camS.zm = Math.min(camS.zm, CAM3D.YAC_ZOOM);
    if (state.run && state.phase !== 'pre' && (state.ball.state === 'carried' || state.phase === 'dead')) camS.zm += ((mv && mv.wait ? 1 : 1 + (CAM3D.RUN_ZOOM - 1) * MK) - camS.zm) * Math.min(1, (mv && mv.wait ? 3 : 2) * dt);      /* 1.96 (#811, 2): while the back waits behind the line it holds back, and pushes in as he bursts */      /* 1.3: closer on a run, so the runner and the hole read */      /* 1.0: the lab's catch zoom (1.55) was too tight in 3D */
    /* L3D 0.2: the TV camera follows the ball along the field from high on the far sideline */
    let tvx = state.los + CAM_TV.AHEAD + 2;
    if (state.phase !== 'pre') { const b = state.ball; const L = o.lastThrow; tvx = b.state === 'air' && L ? b.x + (L.x - b.x) * 0.6 + CAM_TV.AHEAD * 0.6 : (b.state === 'air' || b.state === 'carried') ? b.x + CAM_TV.AHEAD * (retOn ? -L3D_RET.TV_AHEAD : 0.6) : state.los + CAM_TV.AHEAD; }      /* 0.95: leads to the landing spot */
    if (qbHold) { const d = Math.hypot(CAM_TV.SIDE + FW / 2, CAM_TV.HEIGHT), hw = d * Math.tan(camera.fov * Math.PI / 360) * (camera.aspect || 1.78) / Math.max(0.3, camera.zoom || 1), lim = hw * L3D_QBFRAME.KEEP;
      tvx = Math.max(qb.x - lim, Math.min(qb.x + lim, tvx)); }      /* 1.36: the side camera moves along the field with a QB who drops deep or scrambles, instead of staying parked by the line */
    { const kx = ppTheirKick(state); if (kx !== null) camS.tkx = tvx = kx - 25; else if (ppTheirAir(state) && camS.tkx) tvx = Math.min(tvx, camS.tkx); else if (state.phase === 'pre') camS.tkx = 0; }      /* L3D 1.68 (#582) */
    const sn3 = ppTheirKick(state) !== null || ppTheirAir(state) ? 60 : state.los + CAM_TV.AHEAD + 2;      /* L3D 1.83 (#683, owner, Dec 29: "keep the snap at the same place on the screen, even when close to the end of the field"): near a goal line it may stand as far out as the snap needs, there and no farther during the play, so nothing jumps at the snap */
    tvx = Math.max(Math.min(18, sn3, qbHold ? qb.x : 18), Math.min(Math.max(FL - 18, sn3), tvx));      /* 1.36: a QB dropping into his own end zone is followed there */
    if (camS.tx === undefined || state !== lastState) { camS.tx = tvx; camS.tvv = 0; } { const rt = smoothDamp(camS.tx, tvx, camS.tvv || 0, CAM3D.SPRING / CAM_TV.FOLLOW, dt); camS.tx = rt[0]; camS.tvv = rt[1]; }
    if (qbHold) { const d = Math.hypot(CAM_TV.SIDE + FW / 2, CAM_TV.HEIGHT), hw = d * Math.tan(camera.fov * Math.PI / 360) * (camera.aspect || 1.78) / Math.max(0.3, camera.zoom || 1), lim = hw * L3D_QBFRAME.EDGE, off = qb.x - camS.tx;
      if (Math.abs(off) > lim) { camS.tx += off - Math.sign(off) * lim; camS.tvv = qb.vx || 0; } }      /* 1.36: and the spring can't fall so far behind that he leaves the picture */
    const zmS = (camS.zm || 1) * (state.slow > 0 && state.slow < 1 && !state.__film ? 1 + L3D_CAMSOFT.SLOW_ZOOM * Math.min(1, (1 - state.slow) / 0.55) : 1);      /* L3D 1.56 (#482): slow motion pushes in a little */
    if (camS.zo === undefined) { camS.zo = camS.zm || 1; camS.zv = 0; } { const rz = smoothDamp(camS.zo, zmS, camS.zv || 0, zmS > (camS.zm || 1) ? L3D_CAMSOFT.SLOW_T * (ppCalm() ? 2 : 1) : L3D_CAMSOFT.ZOOM_T || 0.45, dt);      /* 2.16 (#890, owner: slow motion 'just handle by camera work'): the picture closes in on the ball and the man under it while the clock runs slow, and eases back */ camS.zo = rz[0]; camS.zv = rz[1]; }      /* 1.4: zoom changes ease in and out too (the catch's zoom was a snap) */
    const aspect = o.aspect || 16 / 9; camera.aspect = aspect;      /* 1.16: the phone page's own shape */ const RC = ppRunCam(state, camS, dt, o, mv); camera.zoom = (camS.zo + (RC.zoom - camS.zo) * RC.k) * UZOOM.k;      /* 2.09 (#857) */
    if (camS.td === undefined || state !== lastState) { camS.td = 0; camS.tdv = 0; } { const rt = smoothDamp(camS.td, mv && mv.td && !CAM3D.FISH ? 1 : 0, camS.tdv, L3D_MOVE.TD_T, dt); camS.td = Math.max(0, Math.min(1, rt[0])); camS.tdv = rt[1]; } camera.zoom *= 1 + Math.min(0.55, L3D_MOVE.TD * MK) * camS.td * (1 - 0.6 * RC.k);
    { const M = L3D_MOVE, calm = ppCalm(), fr = state !== lastState, sp = function (k, tgt, T) { if (camS[k] === undefined || fr) { camS[k] = 0; camS[k + 'v'] = 0; } const q = smoothDamp(camS[k], tgt, camS[k + 'v'], T, dt); camS[k] = Math.max(0, Math.min(1, q[0])); camS[k + 'v'] = q[1]; return camS[k]; };      /* L3D 1.97 (#811): 3, 5, 6, 7 */
      const K = state.kick, bl = state.ball, beh = view === 'behind' && !CAM3D.FISH, live = state.phase === 'live';
      sp('gl', mv && !CAM3D.FISH ? mv.gl : 0, M.GL_T); camera.zoom *= 1 + M.GL_Z * MK * camS.gl * (1 - camS.td) * (1 - RC.k);
      if (fr) camS.fgx = null; if (beh && !calm && K && K.type === 'fg' && K.posts && K.dist >= M.FG && K.out && live && bl.state === 'air') camS.fgx = { x: Math.min(bl.x, K.posts.x), y: bl.y, h: bl.height || 0 };      /* where the ball is; after the whistle it stands where it settled */
      sp('fg', camS.fgx ? 1 : 0, M.FG_T); if (camS.fg > 0) camera.zoom += (UZOOM.k * 1.05 - camera.zoom) * camS.fg;
      sp('bk', !beh || calm ? 0 : mv ? (mv.brk && (!retOn || camS.rk > 0.95) ? 1 : 0) : live ? 0 : Math.round(camS.bk || 0), M.BK_T); if (camS.bk > 0) camera.zoom += (Math.min(camera.zoom, UZOOM.k * M.BK_Z * (1 + M.TD * camS.td)) - camera.zoom) * camS.bk;
      if (camS.cl === undefined || fr) { camS.cl = 0; camS.clv = 0; } if (state.phase === 'pre') { if (o.clutch && !o.busy && !calm && !CAM3D.FISH && !state.kick) { const u = Math.min(1, (camS.cl || 0) + dt / M.CL_T); camS.cl = u; } } else camS.cl = Math.max(0, camS.cl - dt / 0.8); const e = camS.cl * camS.cl * (3 - 2 * camS.cl); camera.zoom *= 1 + M.CL_Z * MK * e;
      if (fr) { camS.pu = 0; camS.pun = state.phase === 'pre'; camS.pux = false; } if (LIV && !K && camS.pun) { const LV = L3D_LIVELY;      /* 1.98: the punch */
        if (live && bl.state === 'held' && !state.run) { if (o.busy) camS.pux = true; if (!camS.pux) camS.pu = Math.min(1, camS.pu + dt / LV.PUNCH_T); } else if (state.phase !== 'pre') camS.pu = Math.max(0, camS.pu - dt / LV.OUT_T);
        const q = 1 - (1 - camS.pu) * (1 - camS.pu); camera.zoom *= 1 + LV.PUNCH * q; }
      { const LV = L3D_LIVELY, on = LIV && live && lead && o.lastThrow && o.lastThrow.x - state.los > LV.DEEP && bl.state === 'air' && !K; if (on) camS.chb = { x: bl.x, y: bl.y, h: bl.height || 0, lx: o.lastThrow ? o.lastThrow.x : bl.x, ly: o.lastThrow ? o.lastThrow.y : bl.y };
        if (camS.ch === undefined || fr) { camS.ch = 0; camS.chv = 0; if (!on) camS.chb = null; } const q = smoothDamp(camS.ch, on ? 1 : 0, camS.chv, on ? LV.CH_IN : LV.CH_OUT, dt); camS.ch = Math.max(0, Math.min(1, q[0])); camS.chv = q[1]; if (camS.ch > 0) camera.zoom += (UZOOM.k - camera.zoom) * camS.ch; } }      /* 1.96 (#811, 4): the push in on the scorer */      /* 1.9: times the owner's own zoom (wheel, + / -) */
    let aim;
    if (view === 'tv') {
      const by2 = state.phase === 'pre' ? FW * CAM_TV.AIM_Y : Math.max(6, Math.min(FW - 6, o.flip ? FW - state.ball.y : state.ball.y)), ayT = FW * CAM_TV.AIM_Y + (by2 + (mv && state.run ? (o.flip ? -1 : 1) * mv.side * 0.5 * MK * CAM3D.RUN_SIDE / 3.5 : 0) - FW * CAM_TV.AIM_Y) * (L3D_QBFRAME.ON ? Math.min(1, 0.6 + 0.4 * (UZOOM.k - 1)) : 0.6);      /* 1.36: zoomed in, it turns all the way to the ball across the field */      /* 1.5: it turns toward the ball across the field (plays on the far sideline sat at the top, under the text) */
      if (camS.tay === undefined || state !== lastState) { camS.tay = ayT; camS.tayv = 0; } { const ra = smoothDamp(camS.tay, ayT, camS.tayv || 0, 0.7, dt); camS.tay = ra[0]; camS.tayv = ra[1]; }
      const flp = !!o.flip; out.pos = [camS.tx, flp ? -CAM_TV.SIDE : FW + CAM_TV.SIDE, CAM_TV.HEIGHT]; out.look = [camS.tx, flp ? FW - camS.tay : camS.tay, 0];      /* 1.20 (owner: "for side view, give option to flip the field"): FLIP puts the camera on the other sideline, so the offense goes right to left */ { const fT = state.phase === 'live' ? CAM_TV.VFOV_LIVE : state.phase === 'dead' ? (CAM_TV.VFOV_LIVE + CAM_TV.VFOV_PRE) / 2 : CAM_TV.VFOV_PRE; if (camS.tvF === undefined) { camS.tvF = fT; camS.tvFv = 0; } const rf = smoothDamp(camS.tvF, fT, camS.tvFv, 0.9, dt); camS.tvF = rf[0]; camS.tvFv = rf[1]; camera.fov = camS.tvF; }
      if (state.phase !== 'pre' && (state.ball.state === 'carried' || state.phase === 'dead')) {      /* TEST 13: the man with the ball stays within KEEP of the picture's half height and half width, whatever the style's height and zoom: the camera turns and slides just enough, on top of its springs */
        const by = flp ? FW - state.ball.y : state.ball.y, cy = FW + CAM_TV.SIDE, tl = flp ? FW - out.look[1] : out.look[1], H0 = CAM_TV.HEIGHT, KV = 0.55, KH = 0.72, tv = Math.tan(camera.fov * Math.PI / 360) / Math.max(0.3, camera.zoom || 1), an = function (y) { return Math.atan2(cy - y, H0); };
        const want = an(by), have = an(tl), lim = Math.atan(tv * KV), off = want - have, d1 = Math.abs(off) > lim ? off - Math.sign(off) * lim : 0; if (camS.kp === undefined || state !== lastState) camS.kp = 0; camS.kp = Math.abs(d1) > Math.abs(camS.kp) || d1 * camS.kp < 0 ? d1 : camS.kp + (d1 - camS.kp) * Math.min(1, 3 * dt);
        if (camS.kp) { const y2 = cy - H0 * Math.tan(have + camS.kp); out.look[1] = flp ? FW - y2 : y2; }
        const hw = Math.hypot(cy - by, H0) * tv * (camera.aspect || 1.78) * KH, ox = state.ball.x - camS.tx; if (Math.abs(ox) > hw) { camS.tx += ox - Math.sign(ox) * hw; const cr = state.players.find(function (q) { return q.id === state.ball.carrier; }); camS.tvv = cr && cr.vx || 0; out.pos[0] = out.look[0] = camS.tx; }
      }
      aim = [camS.tx, FW / 2, 0];
    } else {
      const hT = CAM3D.HEIGHT + (state.run && state.phase !== 'pre' && state.ball.state !== 'held' ? CAM3D.RUN_UP : 0); if (camS.h === undefined || state !== lastState) { camS.h = CAM3D.HEIGHT; camS.hv = 0; } { const rh = smoothDamp(camS.h, hT, camS.hv || 0, 1.0, dt); camS.h = rh[0]; camS.hv = rh[1]; }      /* 1.4: a spring here too (the rise at the handoff was a jolt) */      /* 1.3: rises on a run, to see the runner over his own line */
      const B3 = state.ball, lzT = state.phase === 'live' && B3.state === 'air' ? Math.min(CAM3D.LOOK_UP_MAX, Math.max(0, (B3.height - 3) * 0.45)) : 0;      /* 1.5: tilts up with a high lob (it sat at the top edge) */
      if (camS.lz === undefined || state !== lastState) { camS.lz = 0; camS.lzv = 0; } { const rl = smoothDamp(camS.lz, lzT, camS.lzv || 0, 0.45, dt); camS.lz = rl[0]; camS.lzv = rl[1]; }
      let sdT = 0; if (state.run && state.phase !== 'pre' && state.ball.state === 'carried') { const c3 = state.players.find(function (q) { return q.id === state.ball.carrier; }); if (c3) sdT = mv ? mv.side * MK * CAM3D.RUN_SIDE / 3.5 : (c3.y < FW / 2 ? 1 : -1) * CAM3D.RUN_SIDE; }      /* 1.96 (#811, 1): to where the room ahead of him is; it went by the half of the field he was in */      /* 1.5: on a run the camera steps a few yards to the open side, so the runner isn't hidden behind his own line at contact */
      if (camS.sd === undefined || state !== lastState) { camS.sd = 0; camS.sdv = 0; } { const rs2 = smoothDamp(camS.sd, sdT, camS.sdv || 0, 0.8, dt); camS.sd = rs2[0]; camS.sdv = rs2[1]; }
      if (camS.rk === undefined || state !== lastState) { camS.rk = 0; camS.rkv = 0; camS.r0 = null; }
      { if (retOn && camS.r0 === null) camS.r0 = state.t; const rkT = camS.r0 !== null && state.t - camS.r0 >= L3D_RET.TURN_DELAY ? 1 : 0; const rr = smoothDamp(camS.rk, rkT, camS.rkv || 0, L3D_RET.TURN_T * 0.5, dt); camS.rk = Math.max(0, Math.min(1, rr[0])); camS.rkv = rr[1]; }      /* 1.33: 0 = behind the offense, 1 = behind the returner; it stays round until the next play */
      { const lkx = camS.px + CAM3D.BACK + lookAhead(), ph = camS.rk * Math.PI, cs = Math.cos(ph), sn = Math.sin(ph), ox = camS.px - lkx, oy = camS.sd;
        out.pos = [lkx + ox * cs - oy * sn, camS.py + ox * sn + oy * cs, camS.h];      /* swings round the point it looks at (through the open side), so the field stays in the picture all the way */
        out.look = [lkx, camS.py, camS.lz]; out.pos[0] += RC.back * cs; out.look[0] -= lookAhead() * (1 - L3D_RUNCAM.NEAR) * RC.k * cs; }      /* 1.19: on the phone it looks closer, so the QB sits higher, with room under him to pull back for a PULL pass */
      camera.fov = 2 * Math.atan(Math.tan(CAM3D.HFOV * Math.PI / 360) / aspect) * 180 / Math.PI;
      if (PHONE || aspect > 16 / 9 + 0.01) camera.fov = Math.max(camera.fov, 0.9 * 2 * Math.atan(Math.tan(CAM3D.HFOV * Math.PI / 360) / (16 / 9)) * 180 / Math.PI);      /* 1.16: a wide phone keeps most of the 16:9 view's height (else the field beyond is cut off) */
      aim = [camS.px + CAM3D.BACK + 12, camS.py, 0];
    }
    if (view === 'behind') ppRunKeep(state, camS, dt, o, out, camera, RC);      /* 2.09 */
    if (view === 'behind') { const M = L3D_MOVE, mix = function (a, b, k) { for (let i = 0; i < 3; i++) a[i] += (b[i] - a[i]) * k; };      /* L3D 1.97 */
      if (mv && camS.gl > 0.001) { const k = camS.gl * 0.4 * (1 - camS.td) * (1 - camS.bk); out.look[0] += (mv.car.x + mv.dir * 3 - out.look[0]) * k; out.look[1] += (mv.car.y - out.look[1]) * k; }
      if (mv) { if (!(camS.bk > 0) || camS.bx === undefined) { camS.bx = mv.car.x; camS.by = mv.car.y; camS.bxv = mv.car.vx || 0; camS.byv = 0; camS.bd = mv.dir; } const b1 = smoothDamp(camS.bx, mv.car.x, camS.bxv, 0.2, dt), b2 = smoothDamp(camS.by, mv.car.y, camS.byv, 0.45, dt); camS.bx = b1[0]; camS.bxv = b1[1]; camS.by = b2[0]; camS.byv = b2[1]; }
      if (camS.bk > 0.001 && camS.bx !== undefined) { const d = camS.bd; mix(out.pos, [camS.bx - d * (M.BK_BACK - (MK > 1 ? (MK - 1) * 3.5 : 0)), camS.by + (camS.by < FW / 2 ? 1 : -1) * 1.5, Math.min(out.pos[2], M.BK_H / (MK > 1 ? 1 + (MK - 1) * 0.6 : 1))], camS.bk); mix(out.look, [camS.bx + d * 12, camS.by, 0], camS.bk); }
      if (camS.ch > 0.001 && camS.chb) { const q = camS.chb, bx = Math.min(q.x, Math.max(q.lx - 2, qb.x)), px = bx - L3D_LIVELY.BACK, py = q.y + (q.ly - q.y) * 0.35; mix(out.pos, [px, Math.max(3, Math.min(FW - 3, py)), 5 + Math.min(9, q.h * 0.45)], camS.ch); mix(out.look, [px + L3D_LIVELY.BACK + L3D_LIVELY.SHORT, q.y + (q.ly - q.y) * 0.5, 1 + q.h * 0.4], camS.ch); }      /* 1.98: behind the deep ball */
      if (camS.fg > 0.001 && state.kick && state.kick.posts) { const P = state.kick.posts; if (camS.fgx) camS.fgl = camS.fgx; const q = camS.fgl; if (q) mix(out.pos, [Math.min(q.x - M.FG_BACK, P.x - M.FG_POST), q.y + (P.y - q.y) * 0.3, Math.min(15, 6 + q.h * 0.6)], camS.fg), mix(out.look, [P.x, P.y + (q.y - P.y) * 0.4, Math.min(12, (P.bar || 3.33) + q.h * 0.35)], camS.fg); } }
    if (camS.td > 0.001 && mv && out.look) { const k = camS.td, c = mv.car; if (view === 'tv') { const dx = (c.x - camS.tx) * k; out.pos[0] += dx; out.look[0] += dx; out.look[1] += (c.y - out.look[1]) * k; } else { out.look[0] += (c.x - out.look[0]) * k * 0.85; out.look[1] += (c.y - out.look[1]) * k * 0.85; out.look[2] += (1.2 - out.look[2]) * k * 0.85; } }
    out.fish = null; if (CAM3D.FISH && view === 'behind') { const T = Math.tan(CAM3D.FISH * Math.PI / 180); out.fish = { T: T, a: camera.aspect, z: camera.zoom }; camera.fov = 2 * Math.atan(T / camera.aspect) * 180 / Math.PI; camera.zoom = 1; }
    out.fov = camera.fov; out.zoom = camera.zoom; out.aspect = camera.aspect; out.aim = aim; camS.fov = camera.fov; camS.aspect = camera.aspect; camS.zoom = camera.zoom; camS.dirF = F;
    return out;
}
/* ppAimDir(scr, qx, qy, sx, sy): a screen direction (sx, sy) turned into a field direction by the camera at the QB, same length (1.18, from view3d's camHook; shared by both LOOKs).
   scr(x, y, z) -> { x, y } screen pixels. */
/* L3D 1.84: where the stick's direction is read: at the man with the ball, else the QB. It was always the QB: once a runner had left him behind the camera, up became down and left became right */
function ppAimAt(scr, state) {
  const b = state.ball || {}, P = state.players, car = b.state === 'carried' || b.state === 'picked' ? P.find(function (p) { return p.id === b.carrier; }) : null, qb = P.find(function (p) { return p.pos === 'QB' && p.side === 'off'; });
  const L = [car, qb, isFinite(b.x) && isFinite(b.y) ? b : null, { x: state.los, y: CFG.FIELD_W / 2 }]; for (let i = 0; i < L.length; i++) if (L[i] && !scr(L[i].x, L[i].y, 0).hide) return { x: L[i].x, y: L[i].y };
  return { x: state.los, y: CFG.FIELD_W / 2 };
}
/* L3D 1.84: a STICK's direction: up = the way the camera looks, right = its right, wherever the man stands in the picture (read at the man himself, "up" drifted to the sideline he was near).
   fx, fy: where the camera looks, along the field and across it; within 20 degrees of straight it counts as straight (the camera steps aside a little on runs) */
function ppStickDir(fx, fy, sx, sy) { const q = Math.PI / 2; let a = Math.atan2(fy, fx); const n = Math.round(a / q) * q; if (Math.abs(a - n) < 0.35) a = n; const c = Math.round(Math.cos(a) * 1e6) / 1e6, s = Math.round(Math.sin(a) * 1e6) / 1e6; return { x: -sy * c - sx * s, y: -sy * s + sx * c }; }
function ppRunning(state) { return !!(state && state.phase === 'live' && state.ball && (state.ball.state === 'carried' || state.ball.state === 'picked')); }
function ppAimDir(scr, x0, y0, sx, sy) {
  const o = scr(x0, y0, 0), a = scr(x0 + 1, y0, 0), b = scr(x0, y0 + 1, 0);
  const ax = a.x - o.x, ay = a.y - o.y, bx = b.x - o.x, by = b.y - o.y, la = Math.hypot(ax, ay) || 1, lb = Math.hypot(bx, by) || 1, ux = ax / la, uy = ay / la, vx = bx / lb, vy = by / lb, det = ux * vy - vx * uy;
  if (Math.abs(det) < 1e-3) return null;
  let fx = (sx * vy - vx * sy) / det, fy = (ux * sy - sx * uy) / det; const m = Math.hypot(sx, sy), f = Math.hypot(fx, fy); if (f > 0) { fx *= m / f; fy *= m / f; }
  return { x: fx, y: fy };
}
/* L3D 1.68 (#582): their kickoff to me, until the ball is kicked: how far back their kicker stands (yd), else null. They kick toward my end, so PIXEL VIEW and SIDE look from him that way
   (they showed the empty side behind him, my men off the screen). */
function ppTheirAir(state) { return !!(state.kick && state.kick.type === 'koret' && state.phase === 'live' && state.ball && state.ball.state === 'air'); }      /* on its way to me: the ball stays in the picture */
function ppTheirKick(state) { const K = state.kick; if (!K || K.type !== 'koret' || K.out || state.phase === 'dead' || state.ret || !state.ball || state.ball.state === 'air') return null; let m = -1; state.players.forEach(function (p) { if (p.side === 'def' && p.x > m) m = p.x; }); return m > 0 ? m : null; }
function lensClassic(state, camS, dt, o, out) {      /* the CLASSIC-style camera (CAM_CLASSIC): what CLASSIC's camTarget() follows, at its scale, from far off */
  const C = CAM_CLASSIC, FW = CFG.FIELD_W, F = playDirector(state, camS.dm || (camS.dm = {}), { lastThrow: o.lastThrow, thrown: true, batted: false }), a = o.aspect || 16 / 9; let vw;
  let f = state.los + C.PRE;
  if (F.mode === 'drop' || F.mode === 'pull') { const qb = state.players.find(function (p) { return p.side === 'off' && p.pos === 'QB'; }); f = (qb ? qb.x : state.los) + C.BACK; }
  else if (F.mode === 'air' && state.ball) f = state.ball.x + C.AIR;      /* 1.50 (#441): a kick in the air too; the window may go past the goal line to the posts (below) */
  else if (F.mode === 'run' || F.mode === 'yac') f = F.focus.x + C.RUN;
  if (state.kick && state.kick.type === 'ko' && !state.kick.out) f = state.los + C.PRE + 10;      /* 1.53 (#465): my kickoff: the kicker and both lines (mine on their 40, theirs on their 35) in the window */
  else if (F.mode === 'ret') f = F.focus.x + C.RET;
  else if (F.mode === 'dead' || F.mode === 'ball') f = (state.ball ? state.ball.x : state.los) + (state.ret ? C.DEAD_RET : C.DEAD);
  /* L3D 1.45 (#393 side by side): CLASSIC's own layout (index.html's resize): the canvas is the field band (258 rows, sideline to sideline) plus HR rows above it for heads,
     scale s = min(h / (258 + HR), w / 600) px a row (never under 50 yd across); when the width wins, the band is centred and the spare rows are above and below.
     So in yards: vw across = (w / s) / 12, and the screen's height is (h / s) / 12 yd of view, with the band's centre below the middle. It was a fixed 30 yd per height, band in the middle: 18% too wide at 844x390. */
  const hp = o.hpx > 40 ? o.hpx : 340, wp = hp * a, s0 = wp / 600, hrm = Math.min(18, Math.max(8, Math.ceil(18 / Math.min(s0, hp / 266)))), hr = Math.max(hrm, Math.min(18, Math.floor(hp / s0 - 258))), sc = Math.min(hp / (258 + hr), s0);
  { const wt = Math.max(C.FAR || 1, o.wide && state.phase === 'pre' ? C.WIDE || 1.35 : 1); if (camS.wz === undefined) camS.wz = wt; camS.wz += (wt - camS.wz) * Math.min(1, 6 * dt); if (Math.abs(camS.wz - wt) < 0.002) camS.wz = wt; }      /* L3D 1.67 (#577): RT before the snap: the window opens to WIDE times */
  const Vu0 = hp / sc, sp = Math.max(0, (Vu0 - (258 + hr)) / 2), Vu = Vu0 * camS.wz, dU = (sp + hr + 129 - Vu0 / 2) * camS.wz;      /* rows: the band's centre sits dU rows below the screen's middle */
  vw = (wp / sc) / C.PPY * camS.wz;
  const behind = Math.max(C.BEHIND, Math.min(vw / 2 - 9, Math.max(C.BEHIND, vw - 35))), sn3 = ppTheirKick(state) !== null || ppTheirAir(state) ? 30 : state.los + C.PRE - 9 - behind /* L3D 1.83 (#683): where the window starts at the snap at midfield; near a goal line it stands there too, past the end of the field, and never farther */, left = Math.max(Math.min(-10, sn3), Math.min(Math.max((state.kick ? 123 : 120.6) - vw, ppTheirKick(state) !== null || ppTheirAir(state) ? -99 : sn3), ppTheirKick(state) !== null ? ppTheirKick(state) + 3 - vw : ppTheirAir(state) ? Math.max(f - 9 - behind, state.ball.x + 7 - vw) : f - 9 - behind)), cx = left + vw / 2;
  const flp = !!o.flip;      /* with FLIP the offense goes right to left: the same window, seen from the other sideline */
  if (camS.cx === undefined || o.fresh && camS.cxSt !== state) { if (camS.cx === undefined) camS.cx = cx; camS.cxSt = state; }
  if (L3D_CAMSOFT.PIXEL_SPRING) {      /* L3D 1.55 (#475): the aim glides and a spring follows it, so the window never starts moving at full speed (the throw's jump of 10 yd in the aim was a jolt) */
    if (camS.cxT === undefined) { camS.cxT = cx; camS.cxV = 0; } camS.cxT += (cx - camS.cxT) * Math.min(1, L3D_CAMSOFT.PIXEL_AIM * dt);
    const rc = ppSmoothDamp(camS.cx, camS.cxT, camS.cxV || 0, L3D_CAMSOFT.PIXEL_T, dt); camS.cx = rc[0]; camS.cxV = rc[1];
  } else camS.cx += (cx - camS.cx) * Math.min(1, dt * C.EASE);
  const sinE = (258 / C.PPY) / FW, e = Math.asin(Math.min(0.95, sinE)), D = C.DIST, yc = FW / 2, ly = yc + (flp ? 1 : -1) * (dU / C.PPY) / sinE;      /* 258 rows = the field's width, at 12 rows a yard along the view */
  /* L3D 1.96 (#810, owner: 'should pixel view do better camera work ... it has the more field to cover, so it seems like it should use more of the zooming'): it zooms in on the man with the ball, round him, so he stays where he is in the
     picture; whole width before the snap, while the QB has the ball and while it is in the air, so every pull and tap is made at zoom 1 */
  const mv = ppMove(state, camS.mv || (camS.mv = {}), !!o.fresh), M = L3D_MOVE, zT = !mv ? 1 : mv.td ? M.Z_TD : state.phase !== 'live' ? 1 : mv.wait ? M.Z_WAIT : (mv.near ? M.Z_NEAR : M.Z_FREE) + (M.Z_TD - (mv.near ? M.Z_NEAR : M.Z_FREE)) * mv.gl * 0.8;      /* 1.97 (#811, 3) */
  if (camS.pz === undefined || o.fresh) { camS.pz = 1; camS.pzv = 0; camS.pfx = undefined; }
  { const rz = ppSmoothDamp(camS.pz, zT, camS.pzv, M.Z_T, dt); camS.pz = Math.max(1, rz[0]); camS.pzv = rz[1]; if (zT === 1 && camS.pz < 1.003) { camS.pz = 1; camS.pzv = 0; if (!mv) camS.pfx = undefined; } }
  if (mv) { const tx = mv.car.x + mv.dir * 1.5, ty = Math.max(0, Math.min(FW, mv.car.y + (mv.td ? 0 : mv.side))); if (camS.pfx === undefined) { camS.pfx = tx; camS.pfy = ty; camS.pfu = camS.pfw = 0; } const a1 = ppSmoothDamp(camS.pfx, tx, camS.pfu, M.F_T, dt), a2 = ppSmoothDamp(camS.pfy, ty, camS.pfw, M.F_T * 1.6, dt); camS.pfx = a1[0]; camS.pfu = a1[1]; camS.pfy = a2[0]; camS.pfw = a2[1]; }
  const pz = camS.pfx === undefined ? 1 : camS.pz; let wx = camS.pfx === undefined ? camS.cx : camS.pfx + (camS.cx - camS.pfx) / pz, wy = camS.pfx === undefined ? ly : camS.pfy + (ly - camS.pfy) / pz;
  { const kT = mv && mv.td ? M.IN_TD : M.IN; if (camS.pk === undefined) camS.pk = M.IN; camS.pk += (kT - camS.pk) * Math.min(1, 4 * dt); if (pz > 1) { const on = Math.min(1, (pz - 1) / 0.35), hx = vw / 2 / pz * camS.pk, hy = Vu / C.PPY / 2 / pz / sinE * camS.pk, dx = camS.pfx - wx, dy = camS.pfy - wy;      /* near a sideline he stays well inside the picture */
    if (Math.abs(dx) > hx) wx += (dx - Math.sign(dx) * hx) * on; if (Math.abs(dy) > hy) wy += (dy - Math.sign(dy) * hy) * on; } }
  out.pos = [wx, (flp ? wy - D * Math.cos(e) : wy + D * Math.cos(e)), D * Math.sin(e)]; out.look = [wx, wy, 0];
  const PAD = ppCamBent ? 1.14 : 1; out.fov = 2 * Math.atan((Vu / C.PPY / 2) * PAD / pz / D) * 180 / Math.PI; out.zoom = 1; out.fish = ppCamBent ? { bar: ppCamBent, pad: PAD, a: a, T: 1, z: 1 } : null;      /* 2.00: BENT LINES */
  out.aspect = a; out.aim = [camS.cx, yc, 0]; out.near = D - 200; out.far = D + 200; out.classic = true;
  camS.fov = out.fov; camS.aspect = a; camS.zoom = 1; camS.dirF = F;
  return out;
}

/* board3d.js - L3D 2.05 (#841): Art's stadium scoreboard, the wall for each kind of game, the clock on the grass and the trophy at stake (D:\PigskinGame\ready\scoreboard). One set of painters for both looks; all measures in yards.
   The game hands in v.board(o); without it (or with null) the stadium is as before:
     { me: 14, opp: 7, an: 'MYT', bn: 'TIM', t: '1:30', q: 'Q2', dd: '3RD & 4', ta: 3, tb: 2      scores, short names, clock, quarter, down and distance, timeouts left
       kind: 'rk' | 'lg' | 'po' | 'fn' | 'ko' | null (left out: the field's own opts.field.big.k), icon: canvas or loaded image for the strip and the wall (the cup, the ring) or null
       stake: { art: 'cup' | 'ring' | 'emblem', img: canvas or loaded image, text: 'LEAGUE|TITLE' } or null      what a win brings, only when something is at stake
       poss: 'me' | 'opp'      the wall changes between the kind of game and the home team only when this changes, never during a play
       half: { rows: [['YARDS', '186', '121'], ...], best: '38-YARD TOUCHDOWN TO X' } or null      halftime
       big: true | false }      the big screen's board (left out: 3D by QUALITY, the small players by the kind of screen)
   Hand it in as often as you like: it is painted again only when something on it has changed, the clock at most once a second */
var PPBOARD = (function () {
  const FN = "'Arial Narrow','Liberation Sans Narrow','DejaVu Sans Condensed',Arial,sans-serif", K = { rk: ['RANKED', '#0b0b10', '#ffc324'], lg: ['LEAGUE', '#10264a', '#7fb4ff'], po: ['PLAYOFFS', '#2b2f38', '#e8edf5'], fn: ['CHAMPIONSHIP', '#5b3b00', '#ffd65a'], ko: ['KNOCKOUT', '#4a0f14', '#ff6a5a'] };
  const STRIP = { rk: '#14141c', po: '#e8edf5', fn: '#ffc93a', ko: '#e8503f' }, CLOCK = { X: 13.2, Y: 9, K: 0.5 }, PRIZE = { Y: -9, K: 0.4 };
  const wh = function (im) { return im ? [im.naturalWidth || im.videoWidth || im.width || 0, im.naturalHeight || im.height || 0] : [0, 0]; }, ok = function (im) { return wh(im)[0] > 0; };
  function tx(g, s, x, y, h, c, max) { s = String(s === undefined || s === null ? '' : s); g.font = 'bold ' + h + 'px ' + FN; if (max) { const w = g.measureText(s).width; if (w > max) g.font = 'bold ' + h * max / w + 'px ' + FN; } g.fillStyle = c; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
  function pic(g, im, cx, y, h) { if (!ok(im)) return; const q = wh(im), w = h * q[0] / q[1]; g.drawImage(im, cx - w / 2, y, w, h); }
  const rib = function (k) { return k === 'po' || k === 'fn' || k === 'ko' ? 2.9 : 0; };
  function dims(big, k) { const r = rib(k), W = big ? 52 : 40; return { W: W, H: W * (14 + r) / 40, w: 40, h: 14 + r, z: (big ? 31 : 28) + W * r / 80 }; }      /* W x H on the field; painted in a 40 yd wide space; z = its middle */
  function board(g, o, big, C, D, nm, badge) {
    const k = o.kind, m = K[k] || null, rk = k === 'rk', F = rk ? m[1] : C, E = rk ? m[2] : D, r = rib(k), w = 40, h = 14, f = ppRgb(F), pale = 0.3 * f[0] + 0.59 * f[1] + 0.11 * f[2] > 170; g.save();
    if (r) { g.fillStyle = '#05070c'; g.fillRect(0, 0, w, r); g.fillStyle = m[2]; g.fillRect(0.2, 0.2, w - 0.4, r - 0.2); tx(g, m[0], w / 2, r / 2 + 0.2, 2.4, '#10131c'); pic(g, o.icon, 3.4, 0.35, 2.3); pic(g, o.icon, w - 3.4, 0.35, 2.3); g.translate(0, r); }
    g.fillStyle = '#05070c'; g.fillRect(0, 0, w, h); g.fillStyle = F; g.fillRect(0.2, 0.2, w - 0.4, h - 0.4); g.strokeStyle = E; g.lineWidth = 0.28; g.strokeRect(0.55, 0.55, w - 1.1, h - 1.1); g.fillStyle = '#070a12'; g.fillRect(1.2, 3.5, w - 2.4, h - 4.7);
    const bd = badge && !r && ok(badge); tx(g, rk ? m[0] : nm, w / 2, 2.1, 2.1, pale ? '#10131c' : '#ffffff', bd ? 26 : 34); if (bd) { g.drawImage(badge, 2, 0.65, 3, 2.52); g.drawImage(badge, w - 5, 0.65, 3, 2.52); }
    const A = '#ff9a9a', B = '#8fe9f7', W = '#ffffff', Y = '#ffd400', G = '#c9d2e6', a = o.me === undefined ? '0' : o.me, b = o.opp === undefined ? '0' : o.opp, H = o.half;
    if (H && big) { tx(g, 'HALFTIME', w / 2, 5.2, 2.2, Y); tx(g, o.an, 7, 5.4, 2, A, 10); tx(g, o.bn, w - 7, 5.4, 2, B, 10); tx(g, a, 7, 8.7, 4.6, W, 9); tx(g, b, w - 7, 8.7, 4.6, W, 9);
      (H.rows || []).slice(0, 2).forEach(function (q, i) { const y = 7.7 + i * 1.75; tx(g, q[0], w / 2, y, 1.15, G, 8); tx(g, q[1], w / 2 - 6.2, y, 1.4, W, 4); tx(g, q[2], w / 2 + 6.2, y, 1.4, W, 4); });
      if (H.best) { g.fillStyle = '#17223f'; g.fillRect(2, h - 3, w - 4, 1.6); tx(g, 'BEST PLAY: ' + H.best, w / 2, h - 2.15, 1.1, Y, w - 5); } }
    else if (!big) { tx(g, o.an, 7.4, 5.3, 3, A, 11); tx(g, o.bn, w - 7.4, 5.3, 3, B, 11); tx(g, a, 7.4, 9.9, 6.2, W, 10); tx(g, b, w - 7.4, 9.9, 6.2, W, 10); if (H) tx(g, 'HALF', w / 2, 8.4, 4.8, Y); else tx(g, o.t, w / 2, 8.4, 6, Y, 13.5); }
    else { tx(g, o.an, 7, 5, 2, A, 10); tx(g, o.bn, w - 7, 5, 2, B, 10); tx(g, a, 7, 8.7, 5.2, W, 9); tx(g, b, w - 7, 8.7, 5.2, W, 9); tx(g, o.q, w / 2, 4.8, 1.7, G, 10); tx(g, o.t, w / 2, 8, 4.6, Y, 13);
      for (let i = 0; i < 3; i++) { g.fillStyle = i < o.ta ? Y : '#343b4d'; g.fillRect(4.2 + i * 2, 11.7, 1.6, 0.55); g.fillStyle = i < o.tb ? Y : '#343b4d'; g.fillRect(w - 9.8 + i * 2, 11.7, 1.6, 0.55); } if (o.dd) { g.fillStyle = '#17223f'; g.fillRect(w / 2 - 8, 10.6, 16, 2.5); tx(g, o.dd, w / 2, 11.9, 1.8, W, 15); } }
    g.restore(); }
  const walls = function (k) { return !!K[k] && k !== 'lg'; };
  function wall(g, w, h, k, icon) { const m = K[k], rk = k === 'rk', bg = rk ? m[1] : m[2], fg = rk ? m[2] : m[1]; g.fillStyle = bg; g.fillRect(0, 0, w, h); g.fillStyle = fg; g.fillRect(0, 0, w, 0.3); g.fillRect(0, h - 0.22, w, 0.22); tx(g, m[0], w / 2, h / 2 + 0.06, 1.5, rk ? m[2] : '#10131c'); if (ok(icon)) [0, w].forEach(function (x) { pic(g, icon, x, 0.34, 1.75); }); }
  function clock(g, w, h, o) { g.fillStyle = '#d8dde8'; g.fillRect(0, 0, w, h); g.fillStyle = '#05070c'; g.fillRect(0.18, 0.18, w - 0.36, h - 0.36); tx(g, o.half ? '0:00' : o.t, w / 2, h / 2 + 0.12, h * 0.74, '#ffb020', w - 0.7); }
  function label(g, w, h, text, C) { const f = ppRgb(C); g.fillStyle = C; g.fillRect(0, 0, w, h); String(text || '').split('|').slice(0, 2).forEach(function (t, i, l) { tx(g, t, w / 2, h * (i + 0.5) / l.length + 0.03, 0.78, 0.3 * f[0] + 0.59 * f[1] + 0.11 * f[2] > 170 ? '#10131c' : '#ffffff', w - 0.2); }); }
  const form = function (o, big) { return o ? [o.kind || '', big ? 1 : 0, ok(o.icon) ? 1 : 0, o.stake ? [o.stake.art, o.stake.text, ok(o.stake.img) ? 1 : 0].join('/') : ''].join('|') : ''; };      /* what needs new shapes */
  const slow = function (o) { return [o.me, o.opp, o.an, o.bn, o.q, o.dd, o.ta, o.tb, o.half ? JSON.stringify(o.half) : ''].join('|'); };
  /* one screen's memory: due(m, o, late) -> true when it has to be painted now. Never in a frame that is already late, but then after 3 s all the same */
  function due(m, o, late) { const now = performance.now(), a = slow(o), b = a + '|' + o.t; if (b === m.k) return false; if (m.k !== undefined && (now - m.t < 1000 && a === m.a || late && now - m.t < 3000)) return false; m.k = b; m.a = a; m.t = now; m.n = (m.n || 0) + 1; return true; }
  return { K: K, STRIP: STRIP, CLOCK: CLOCK, PRIZE: PRIZE, dims: dims, board: board, walls: walls, wall: wall, clock: clock, label: label, form: form, due: due, ok: ok, wh: wh };
})();
/* marks3d.js - L3D 1.42 (#393): the marks drawn over the field (receiver tags, the eye on the read, PUMP, the aim spot and its label), shared by the 3D view and the sprite view.
   ppMarks(ctx, state, opt, info, P, W, H) -> the tags as drawn [{ i, id, x, y, r }] (for touch). P: { scr(x, y, z, W, H) -> { x, y, hide }, byId, height(id) (yd to the top of his helmet), drawnAt(pl) -> { x, y } }.
   info: { qb } (the QB, for PUMP). Needs GLYPH_COL (render.js), INPUT_MAP (input.js) and L3D_RET (lens3d.js). */
const L3D_ROUTES = { ON: true, HELD: 0.85, AIR: 0.35, Q: 1.5 };      /* 1.38: routes after the snap as CLASSIC draws them: the rest of each route while the QB holds it, faded in the air, gone after the catch */
/* L3D 1.63 (#555 item 4): the receivers' colours are the play card's (the game's FPAL: 1 green, 2 blue, 3 yellow, 4 pink, 5 purple), and they go by the NUMBER on the tag, so the game decides which man is 4 and
   which is 5 (marks.glyphs). marks.cols / marks.colsField (five colours each) hand in the game's own set (RETRO). X Y B A RB keep the buttons' colours. ppTagCol(opt, i, line): line = the lighter set for lines on the grass. */
const L3D_TAGS = { COL: ['#4ee08a', '#4ea3ff', '#ffd400', '#ff7ad9', '#c792ff'], /* L3D 1.86 (#758): the letters' colors for the lines on the grass: the same hue, brighter, because A's green was nearly the grass's own */ LINE: { A: '#46ff8c', X: '#6aa6ff', B: '#ff6868', Y: '#ffe033', RB: '#c6d0e4' }, FIELD: ['#46ff8c', '#a8d0ff', '#ffd400', '#ffb8f0', '#dcc4ff'] };
function ppTagCol(opt, i, line) { const g = opt && opt.glyphs && opt.glyphs[i], n = g >= '1' && g <= '5' ? +g - 1 : -1; if (n < 0) return line && L3D_TAGS.LINE[INPUT_MAP.padGlyphs[i]] || GLYPH_COL[INPUT_MAP.padGlyphs[i]] || '#cccccc'; return ((line ? opt.colsField || opt.cols || L3D_TAGS.FIELD : opt.cols || L3D_TAGS.COL)[n]) || '#cccccc'; }
function ppInkOn(c) { const n = parseInt(String(c).slice(1), 16); return 0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255) > 140 ? '#111' : '#fff'; }
/* L3D 1.65 (#566): the throw's target, one drawing for both LOOKs and every camera, as PIXEL draws it: a dotted arc from the QB and a yellow ring where the ball comes down; and while it flies, the white ring at its spot.
   Drawn here from marks.aim (from, to, rings); it used to be a thin tube in the 3D view only, so SPRITES showed nothing. */
/* L3D 1.90 (#784, #785): two more marks for a pull, both inside marks.aim, from PPNEW.touch: aim.lead = { x, y, hit }: a small circle where the nearest receiver will be when the ball gets there, green when the aim is close enough that the ball
   goes to him; aim.pick = i (THROW's target): a green ring round the man a pull has picked (PULL AIMS AT: RECEIVER). Without them nothing is drawn */
const PP_LEAD = { R: 0.85, MAN: 1.35, OK: '#3dff7a' };
function ppAim(ctx, state, opt, info, scr, P) {
  const u = opt.cssK || 1, ring = function (x, y, r, col, w, dash) { ctx.beginPath(); for (let i = 0; i <= 30; i++) { const a = i / 30 * Math.PI * 2, q = scr(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.03); if (q.hide) return; if (i) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); }
    ctx.setLineDash(dash || []); ctx.lineWidth = (w + 2) * u; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.stroke(); ctx.lineWidth = w * u; ctx.strokeStyle = col; ctx.stroke(); ctx.setLineDash([]); };
  const A = opt.aim, b = state.ball; ctx.save();
  if (A && A.to && state.phase === 'live' && b.state === 'held' && !state.kick) {
    const f = A.from || info.qb || b, dd = Math.hypot(A.to.x - f.x, A.to.y - f.y), act = (A.rings || []).find(function (g) { return g.active; }) || {}, peak = Math.min(9, 1 + dd * 0.12) * (act.kind === 'bullet' ? 0.35 : 1), n = Math.max(8, Math.min(24, Math.round(dd * 0.9)));
    for (let i = 1; i < n; i++) { const k = i / n, q = scr(f.x + (A.to.x - f.x) * k, f.y + (A.to.y - f.y) * k, 1.9 * (1 - k) + 4 * peak * k * (1 - k)); if (q.hide) continue; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(q.x - 2.5 * u, q.y - 2.5 * u, 5 * u, 5 * u); ctx.fillStyle = '#fff'; ctx.fillRect(q.x - 1.5 * u, q.y - 1.5 * u, 3 * u, 3 * u); }
    const R = A.rings && A.rings.length ? A.rings : [{ x: A.to.x, y: A.to.y, r: 1.6, active: true }]; R.forEach(function (g) { ring(g.x, g.y, g.r, g.active ? '#ffd400' : 'rgba(255,255,255,0.6)', g.active ? 2.5 : 1.5); });
    const L = A.lead; if (L && isFinite(L.x) && isFinite(L.y)) { ring(L.x, L.y, PP_LEAD.R, L.hit ? PP_LEAD.OK : '#ffffff', L.hit ? 2.5 : 2); if (L.hit) { ctx.globalAlpha = 0.5; ctx.fillStyle = PP_LEAD.OK; ctx.fill(); ctx.globalAlpha = 1; } }
    const m = A.pick !== undefined && A.pick !== null ? state.players.find(function (q) { return q.id === state.targets[A.pick]; }) : null; if (m) { const at = P && P.drawnAt ? P.drawnAt(m) : m; ring(at.x, at.y, PP_LEAD.MAN, PP_LEAD.OK, 3); }
  } else if (b && b.state === 'air' && opt.land && !state.kick && !(state.trick && state.trick.phase === 'pitch')) ring(opt.land.x, opt.land.y, 1.6 * (1 + 0.1 * Math.sin(state.t * 14)), 'rgba(255,255,255,0.9)', 2);
  ctx.restore();
}
/* L3D 1.82 (#685): the word at the aiming ring (BULLET): white on a dark box above the ring, as PIXEL has it; inside the screen at the edges, below the ring when there is no room above */
function ppAimLabel(ctx, opt, scr, W, H) {
  const A = opt.aim, k0 = ppPage(ctx, opt).k, k = k0 * ppBig(H, k0), g = (A.rings || []).find(function (q) { return q.active; }) || { x: A.to.x, y: A.to.y, r: 1.6 }, c = scr(g.x, g.y, 0); if (c.hide) return; let y0 = c.y, y1 = c.y;
  for (let i = 0; i < 12; i++) { const a = i / 6 * Math.PI, q = scr(g.x + Math.cos(a) * g.r, g.y + Math.sin(a) * g.r, 0); if (!q.hide) { y0 = Math.min(y0, q.y); y1 = Math.max(y1, q.y); } }
  ctx.save(); ctx.font = 'bold ' + 14 * k + 'px sans-serif'; const w = ctx.measureText(A.label).width + 14 * k, h = 21 * k, x = Math.max(4 * k, Math.min(W - w - 4 * k, c.x - w / 2)); let y = y0 - h - 6 * k; if (y < 4 * k) y = y1 + 6 * k; y = Math.max(4 * k, Math.min(H - h - 4 * k, y));
  ctx.fillStyle = 'rgba(8,12,24,0.86)'; ctx.fillRect(x, y, w, h); ctx.fillStyle = '#fff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(A.label, x + w / 2, y + h / 2 + 0.5 * k); ctx.restore();
}
/* L3D 1.66 (#569): whose field it is: both end zones wear the home team's color and name (#226). The game says home: true on its team; without it, the offense (your team in the game). */
function ppHome(off, def) { return def && def.home && !(off && off.home) ? def : off; }
/* L3D 1.71 (#605): page px (what PPNEW.touch gives: pullFrom, drag) to this overlay's own px: the overlay starts under the scoreboard, 39 px down the page */
const PP_TAGSWAS = { m: {} };      /* #610: the tags of the last play shown, for a replay */
function ppPage(ctx, opt) { const c = ctx.canvas, r = c && c.getBoundingClientRect ? c.getBoundingClientRect() : null; return r && r.width > 0 ? { x: r.left, y: r.top, k: c.width / r.width } : { x: 0, y: 0, k: opt.cssK || 1 }; }
/* L3D 1.71 (#604): PULL looks as PIXEL's does; the game says marks.pull: true (small numbers in a dark box; the big round tags stay with BUTTONS, the controller and the keys), marks.boxes: true (a faint box round each receiver:
   nearest defender over 3 yd green, 1.8 to 3 yellow, under 1.8 red), marks.rush: 0 to 1 (the RUSH BAR over the QB), marks.drag: { dx, dy } (page px from the press to the finger: the PULL LINE). Without them nothing changes. */
/* L3D 1.84 (owner, Dec 29: "receiver letter labels on the big screen are too small"): on a tall picture (a computer, a TV, a tablet) the tags and the words grow: 1 up to 450 page px high (every phone held sideways), 1.75 at 950, never over 3 */
function ppBig(H, k) { return Math.max(1, Math.min(3, 1 + (H / (k || 1) - 450) * 0.0015)); }
const PP_PX = { NUM: 11, BOXA: 0.6, OPEN: 3, TIGHT: 1.8, BAR: [30, 5], RED: 0.7, COL: ['#4ee08a', '#ffd400', '#ff6b6b'] };
function ppBody(scr, P, pl) { const at = P.drawnAt(pl), a = scr(at.x, at.y, 0), b = scr(at.x, at.y, P.body ? P.body(pl.id) : P.height(pl.id)); if (a.hide || b.hide) return null; const h = Math.max(8, a.y - b.y), w = h * 0.72, cx = (a.x + b.x) / 2; return { x: cx - w / 2, y: b.y - h * 0.04, w: w, h: h * 1.08 }; }
function ppPixel(ctx, state, opt, info, P, scr, k) {
  const b = state.ball, held = state.phase === 'live' && b && b.state === 'held' && !state.kick, air = state.phase === 'live' && b && b.state === 'air' && !state.kick;
  if (opt.boxes && (held || air) && !state.run) state.targets.forEach(function (id) { const r = P.byId[id], B = r && ppBody(scr, P, r); if (!B) return; let d = 99; state.players.forEach(function (q) { if (q.side === 'def') d = Math.min(d, Math.hypot(q.x - r.x, q.y - r.y)); });
    ctx.save(); ctx.globalAlpha = PP_PX.BOXA; ctx.strokeStyle = PP_PX.COL[d > PP_PX.OPEN ? 0 : d > PP_PX.TIGHT ? 1 : 2]; ctx.lineWidth = 1.5 * k; ctx.strokeRect(B.x, B.y, B.w, B.h); ctx.restore(); });
  const qb = info.qb; if (!held || !qb || state.run) return;
  if (opt.drag && isFinite(opt.drag.dx) && isFinite(opt.drag.dy)) { const c = scr(qb.x, qb.y, 1.2); if (!c.hide) { ctx.save(); ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 2 * k; ctx.beginPath(); ctx.moveTo(c.x, c.y); ctx.lineTo(c.x + opt.drag.dx * k, c.y + opt.drag.dy * k); ctx.stroke(); ctx.restore(); } }
  if (typeof opt.rush === 'number' && isFinite(opt.rush)) { const B = ppBody(scr, P, qb); if (B) { const w = PP_PX.BAR[0] * k, h = PP_PX.BAR[1] * k, u = Math.max(0, Math.min(1, opt.rush)), x = B.x + B.w / 2 - w / 2, y = B.y - h - 4 * k; ctx.fillStyle = '#000'; ctx.fillRect(x, y, w, h); ctx.fillStyle = u > PP_PX.RED ? '#ff4040' : '#ffd400'; ctx.fillRect(x + k, y + k, (w - 2 * k) * u, h - 2 * k); } }
}
function ppMarks(ctx, state, opt, info, P, W, H) {
    /* tags over the receivers' heads: bigger than the 2D ones so they read far away */
  const tagScr = [], byId = P.byId, scr = function (x, y, z) { return P.scr(x, y, z, W, H); }; ppAim(ctx, state, opt, info, scr, P);
    const pgk0 = ppPage(ctx, opt).k, z = ppBig(H, pgk0), pgk = pgk0 * z; ppPixel(ctx, state, opt, info, P, scr, pgk0);
    if (!opt.noTags && !state.run && !(L3D_RET.ON && state.ret)) state.targets.forEach(function (id, i) {      /* 1.33: not over the offense while a pick is run back */
      const r = byId[id]; if (!r) return; const top = P.height(id) + 0.55, at = P.drawnAt(r);      /* 1.38: over the man as he's drawn (while they walk in, his new spot was ahead of him) */
      const p0 = scr(at.x, at.y, top); if (p0.hide) return; if (!opt.pull) p0.y -= 18 * (z - 1);      /* 1.84: a bigger tag's pointer still ends over his head */
      /* L3D 1.47 (#444): a tag past an edge (BEHIND before the snap: the wide X and Y) is held just inside the screen, and its pointer turns toward its man */
      const M = 3, p = { x: Math.max(13 * z + M, Math.min(W - 13 * z - M, p0.x)), y: Math.max(13 * z + M, Math.min(H - 19 * z - M, p0.y)) }, off = Math.hypot(p.x - p0.x, p.y - p0.y) > 1.5;
      if (opt.pull) {      /* L3D 1.71: PIXEL's small number over his head; beside him when it would sit on the QB (the back in PIXEL VIEW) */
        const fz = PP_PX.NUM * pgk, bw = fz * 0.62 * String(opt.glyphs[i]).length + 6 * pgk, bh = fz + 3 * pgk, hold = opt.holding && opt.holding.target === i; const me = ppBody(scr, P, r); let nx = p.x, ny = off || !me ? p.y : me.y - bh / 2 - pgk;
        const Q = info.qb && id !== info.qb.id ? ppBody(scr, P, info.qb) : null;
        if (Q && me && !off && nx + bw / 2 > Q.x && nx - bw / 2 < Q.x + Q.w && ny + bh / 2 > Q.y && ny - bh / 2 < Q.y + Q.h) { const sd = me.x + me.w / 2 >= Q.x + Q.w / 2 ? 1 : -1; nx = sd > 0 ? Math.max(me.x + me.w, Q.x + Q.w) + bw / 2 + pgk : Math.min(me.x, Q.x) - bw / 2 - pgk; ny = me.y + me.h * 0.5; }
        nx = Math.max(bw / 2 + 2, Math.min(W - bw / 2 - 2, nx)); ny = Math.max(bh / 2 + 2, Math.min(H - bh / 2 - 2, ny));
        tagScr[i] = { i: i, id: id, x: nx, y: ny, r: 13 * z, edge: off };
        ctx.save(); ctx.fillStyle = 'rgba(6,10,20,0.78)'; ctx.fillRect(nx - bw / 2, ny - bh / 2, bw, bh); if (hold) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5 * pgk; ctx.strokeRect(nx - bw / 2, ny - bh / 2, bw, bh); }
        ctx.fillStyle = ppTagCol(opt, i); ctx.font = 'bold ' + fz + 'px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(opt.glyphs[i], nx, ny + 0.5 * pgk);
        if (hold && (opt.holding.lob || opt.holding.bullet)) { ctx.fillStyle = opt.holding.bullet ? '#ffd400' : '#fff'; ctx.font = 'bold ' + 12 * pgk + 'px sans-serif'; ctx.fillText(opt.holding.bullet ? 'BULLET' : 'LOB', nx, ny - bh / 2 - 8 * pgk); }
        ctx.restore(); return; }
      tagScr[i] = { i: i, id: id, x: p.x, y: p.y, r: 13 * z, edge: off };
      const col = ppTagCol(opt, i), held = opt.holding && opt.holding.target === i, g = opt.glyphs[i];
      ctx.save(); if (z > 1) { ctx.translate(p.x, p.y); ctx.scale(z, z); ctx.translate(-p.x, -p.y); } ctx.fillStyle = col; ctx.beginPath(); ctx.arc(p.x, p.y, 13, 0, 7); ctx.fill();
      ctx.lineWidth = held ? 3.5 : 2; ctx.strokeStyle = held ? (opt.holding.lob ? '#fff' : '#000') : '#101828'; ctx.stroke();
      ctx.fillStyle = g >= '1' && g <= '5' ? ppInkOn(col) : INPUT_MAP.padGlyphs[i] === 'Y' ? '#111' : '#fff'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(g, p.x, p.y + 0.5);
      if (!off) { ctx.beginPath(); ctx.moveTo(p.x - 5, p.y + 12); ctx.lineTo(p.x + 5, p.y + 12); ctx.lineTo(p.x, p.y + 18); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
      else { const a = Math.atan2(p0.y + 18 - p.y, p0.x - p.x), ca = Math.cos(a), sa = Math.sin(a);      /* the pointer aims at where his tag would be */
        ctx.beginPath(); ctx.moveTo(p.x + ca * 21, p.y + sa * 21); ctx.lineTo(p.x + ca * 12 - sa * 6, p.y + sa * 12 + ca * 6); ctx.lineTo(p.x + ca * 12 + sa * 6, p.y + sa * 12 - ca * 6); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#101828'; ctx.stroke(); }
      if (held && opt.holding.power !== undefined) { const pw = opt.holding.power; ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(p.x - 18, p.y + 20, 36, 6); ctx.fillStyle = pw >= 1 ? '#ff5a3c' : '#ffd400'; ctx.fillRect(p.x - 18, p.y + 20, 36 * pw, 6); }
      if (held && (opt.holding.lob || opt.holding.bullet)) { ctx.fillStyle = opt.holding.bullet ? '#ffd400' : '#fff'; ctx.font = 'bold 12px sans-serif'; ctx.fillText(opt.holding.bullet ? 'BULLET' : 'LOB', p.x, p.y - 22); }
      ctx.restore();
    });
    /* the eye over the receiver the QB is reading */
    if (opt.eyes !== null && opt.eyes !== undefined && state.targets[opt.eyes] && byId[state.targets[opt.eyes]]) {
      const er = byId[state.targets[opt.eyes]], p = scr(er.x, er.y, P.height(er.id) + 1.45);
      if (!p.hide) { ctx.save(); if (z > 1) { ctx.translate(p.x, p.y - 22 * (z - 1)); ctx.scale(z, z); ctx.translate(-p.x, -p.y); } ctx.fillStyle = '#fff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(p.x, p.y - 12, 9, 5, 0, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#1b5fd6'; ctx.beginPath(); ctx.arc(p.x, p.y - 12, 2.8, 0, 7); ctx.fill(); ctx.restore(); }
    }
    if (state.qb && state.t < state.qb.pump && info.qb) { const p = scr(info.qb.x, info.qb.y, 2.9); ctx.save(); ctx.fillStyle = '#ffd400'; ctx.font = 'bold ' + 14 * z + 'px sans-serif'; ctx.textAlign = 'center'; ctx.fillText('PUMP', p.x, p.y); ctx.restore(); }
    if (opt.aim && opt.aim.label && state.phase === 'live' && state.ball.state === 'held') { ppAimLabel(ctx, opt, scr, W, H); }
  /* L3D 1.44 (#419): with PULL, before the snap, the QB is marked where a press grabs him: PPNEW.touch's marks.pullFrom (pack 22: sx, sy the press centre and r its
     radius in CSS px, feet his feet on screen, back a screen direction toward his own goal). A ring of exactly that size round the press centre (so the ring IS
     where a press counts), a soft pulse, and a short DRAG BACK arrow from his feet away from the line; white at 85% with a dark edge so it reads on both turf stripes.
     PPNEW.touch drops it the moment a drag starts and after the snap. */
  /* L3D 1.50 (#441): a kick being aimed (PPNEW.touch / kickInput marks.kick: from, to, power, need, enough, rush, aim): the aim line from the hold to the posts, and a power bar by the holder with a tick at just enough (green once it reaches), and the rush coming */
  const km = opt.kick;
  if (km && km.land && km.punt) { const c = scr(km.land.x, km.land.y, 0.03), e = scr(km.land.x + 2, km.land.y, 0.03), f2 = scr(km.land.x, km.land.y + 2, 0.03);      /* 1.51 (#458): a punt: a ring where it comes down (2 yd across), red when it would go too far */
    if (!c.hide && !e.hide && !f2.hide) { const rx = Math.max(6, Math.hypot(e.x - c.x, e.y - c.y)), ry = Math.max(3, Math.hypot(f2.x - c.x, f2.y - c.y)); ctx.save(); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.ellipse(c.x, c.y, rx, ry, 0, 0, 7); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = km.long ? '#ff5a3c' : km.enough ? '#3ddc6a' : '#ffffff'; ctx.stroke(); ctx.restore(); } }
  if (km && km.from && km.to) { const a0 = scr(km.from.x, km.from.y, 0.05), a1 = scr(km.to.x, km.to.y, km.punt ? 0.05 : 3.33);
    if (!a0.hide && !a1.hide) { ctx.save(); ctx.setLineDash([7, 6]); ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.beginPath(); ctx.moveTo(a0.x, a0.y); ctx.lineTo(a1.x, a1.y); ctx.stroke(); ctx.lineWidth = 2; ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
    if (!a0.hide) { const bw = 70, bh = 9, bx = Math.max(4, Math.min(W - bw - 4, a0.x - bw / 2)), by = Math.max(4, Math.min(H - bh - 26, a0.y + 22)), pw = Math.max(0, Math.min(1, km.power || 0)), nd = Math.max(0, Math.min(1, km.need || 0));
      ctx.save(); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 2, by - 2, bw + 4, bh + 4); ctx.fillStyle = km.enough ? '#3ddc6a' : '#ffd400'; ctx.fillRect(bx, by, bw * pw, bh);
      ctx.fillStyle = '#fff'; ctx.fillRect(bx + bw * nd - 1, by - 3, 2, bh + 6);
      if (km.rush) { ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(bx - 2, by + bh + 4, bw + 4, 6); ctx.fillStyle = '#ff5a3c'; ctx.fillRect(bx, by + bh + 5, bw * Math.max(0, Math.min(1, km.rush)), 4); }
      ctx.font = 'bold 12px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom'; ctx.fillStyle = '#fff'; ctx.fillText('POWER', bx + bw / 2, by - 3); ctx.restore(); } }
  { const c = info.qb ? scr(info.qb.x, info.qb.y, 1.2) : null; ppPull(ctx, state, opt, W, H, c && !c.hide ? c.y : null); }
  return tagScr;
}
/* L3D 1.87: the game sends marks.clear only while its button cluster is up (its OSC.clear). On a touch screen that means BUTTONS, where a touch on the QB snaps; anywhere else it means a controller is in use */
function ppTouchScreen() { try { return matchMedia('(pointer: coarse)').matches || navigator.maxTouchPoints > 0 && !matchMedia('(pointer: fine)').matches; } catch (e) { return false; } }
/* #767 (owner: 'maybe circle under the qb, since that's another way to snap'): the man to put the circle under, or null. marks.snapTap true / false from the game wins */
const L3D_SNAPRING = { COL: '#ff9d2e', R: 1.2 };
function ppSnapMan(state, opt) { if (state.phase !== 'pre' || state.kick || !opt || opt.pullFrom || !(opt.snapTap !== undefined ? opt.snapTap : opt.clear > 0 && ppTouchScreen())) return null; return state.players.find(function (q) { return q.side === 'off' && q.pos === 'QB'; }) || null; }
const PP_PULLMK = new WeakMap();
function ppPull(ctx, state, opt, W, H, qy) {      /* the circled man; also called by itself while the men walk up (PPNEW.touch's ctx.walk) */
  let pf = opt.clear > 0 && !ppTouchScreen() ? null : opt.pullFrom;      /* L3D 1.87 (#765): no DRAG BACK while a controller's buttons show */ if (pf && opt.btw) { const w = opt.btw.players.find(function (q) { return q.id === pf.id; }); if (w && w.btw !== 'walk' && w.btw !== 'set') pf = null; }      /* not while the play is still being sorted out: from when he walks */ const nowS = (typeof performance !== 'undefined' ? performance.now() : 0) / 1000, PF = PP_PULLMK.get(ctx) || {};
  if (pf && state.phase !== 'live' && pf.sx !== undefined) { PF.last = pf; PF.t = nowS; PF.a = 1; } else if (PF.last && state.phase !== 'live' && nowS - PF.t < 0.18) { pf = PF.last; PF.a = 1 - (nowS - PF.t) / 0.18; } else { pf = null; PF.last = null; }   /* a 0.18 s fade once the drag starts */
  PP_PULLMK.set(ctx, PF);
  if (pf) {
    const still = opt.still || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
    const pg = ppPage(ctx, opt), k = pg.k, small = pf.ring > 0, cx = (pf.sx - pg.x) * k, cy = (pf.sy - pg.y) * k, r = (pf.ring || pf.r || 70) * k, pul = still ? 0.6 : 0.5 + 0.5 * Math.sin(nowS * 3.2);
    ctx.save(); ctx.globalAlpha = PF.a; ctx.lineCap = 'round';
    ctx.lineWidth = Math.max(3, r * 0.07) + 2; ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    ctx.lineWidth = Math.max(2, r * 0.05); ctx.strokeStyle = 'rgba(255,255,255,' + (0.6 + 0.25 * pul).toFixed(2) + ')'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,' + (0.05 + 0.06 * pul).toFixed(3) + ')'; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.fill();
    if (pf.run) { ppWord(ctx, 'TAP TO RUN', cx, cy, r, 12 * k, W, H, k, !!pf.back && Math.abs(pf.back.y) > 0.7 || typeof qy === 'number' && qy > cy + 3 * k);      /* above him when the QB, or the way back, is below */ ctx.restore(); return; }      /* L3D 1.71 (#604 b): the runner: a tap, no drag, so no arrow */
    const fx = small ? cx : ((pf.feet ? pf.feet.sx : pf.sx) - pg.x) * k, fy = small ? cy : ((pf.feet ? pf.feet.sy : pf.sy) - pg.y) * k, bx = pf.back ? pf.back.x : 0, by = pf.back ? pf.back.y : 1, bl = Math.hypot(bx, by) || 1, ux = bx / bl, uy = by / bl;
    const M = 6 * k, room = Math.min(ux > 0.01 ? (W - M - fx) / ux : 1e9, ux < -0.01 ? (M - fx) / ux : 1e9, uy > 0.01 ? (H - M - fy) / uy : 1e9, uy < -0.01 ? (M - fy) / uy : 1e9);   /* keep the arrow on screen (BEHIND: back is toward the bottom edge) */
    const L1 = small ? Math.max(r + 10 * k, Math.min(r + 26 * k, room)) : Math.max(r * 0.35, Math.min(r * 1.25, room)), L0 = small ? r + 3 * k : Math.min(r * 0.55, L1 * 0.45);      /* 1.71: a small ring: the arrow starts at its edge */
    const a0x = fx + ux * L0, a0y = fy + uy * L0, a1x = fx + ux * L1, a1y = fy + uy * L1, hw = small ? 6 * k : r * 0.16;
    [['rgba(0,0,0,0.35)', Math.max(4, r * 0.09) + 2], ['rgba(255,255,255,0.85)', Math.max(3, r * 0.07)]].forEach(function (L) {
      ctx.strokeStyle = L[0]; ctx.lineWidth = L[1]; ctx.beginPath(); ctx.moveTo(a0x, a0y); ctx.lineTo(a1x, a1y);
      ctx.moveTo(a1x - ux * hw + uy * hw, a1y - uy * hw - ux * hw); ctx.lineTo(a1x, a1y); ctx.lineTo(a1x - ux * hw - uy * hw, a1y - uy * hw + ux * hw); ctx.stroke(); });
    const fs = small ? 12 * k : Math.max(12, Math.round(r * 0.22)); ctx.font = 'bold ' + fs + 'px sans-serif'; const tw = ctx.measureText('DRAG BACK').width;
    let lx = a1x + ux * (tw / 2 + fs * 0.6), ly = a1y + uy * fs * 1.1;
    if (lx - tw / 2 < M || lx + tw / 2 > W - M || ly - fs < M || ly + fs > H - M) { if (Math.abs(ux) > 0.7) { lx = Math.max(M + tw / 2, Math.min(W - M - tw / 2, (a0x + a1x) / 2)); ly = Math.max(a0y, a1y) + hw + fs; if (ly + fs > H - M) ly = Math.min(a0y, a1y) - hw - fs; }      /* 1.63 (#555 item 12): right under a sideways arrow (on a small phone the words sat on the defense, across the ring) */
      else { lx = cx + (cx + r + fs * 0.6 + tw < W - M ? 1 : -1) * (r + fs * 0.6 + tw / 2); ly = cy; } }   /* no room past the arrow: beside the ring */ ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.strokeText('DRAG BACK', lx, ly); ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.fillText('DRAG BACK', lx, ly);
    ctx.restore();
  }
}
/* L3D 1.80: THE LITTLE WORDS during a play, over the man, as PIXEL has them (fx-listen.js pop), one set of rules for both looks. They are read from the engine's own events; nothing in the play changes.
   One word at a time: a word stays LIFE s; the next one waits until it has been up MIN s (and is dropped after WAIT s); the three big ones (rank 5: a sack, a pick, a fumble) come at once and nothing smaller follows them.
   opt.words: false = none; { skip: ['SACK!', ...] } = without those. Drawn on the overlay, so the shake and the camera don't blur them. */
const L3D_SAY = { LIFE: 1.05, MORE: 0.4, MIN: 0.5, WAIT: 0.7, RISE: 16, PX: 17, BIGPX: 21, HIT: 12, GAIN: 20, JUKE: 3.5, OFF: [],      /* words to leave out for everybody: none (the owner, Dec 28, 9:41 PM: 'turn on all 4', as PIXEL has them) */
  W: { 'JUKE!': [2, '#ffd400'], 'SPIN!': [2, '#ffd400'], 'STIFF ARM!': [2, '#ffd400'], 'BROKEN!': [2, '#4ee08a'], 'BIG HIT!': [3, '#ff9a2e'], 'TRIPPED!': [3, '#ff6b6b'], 'BATTED!': [3, '#ff6b6b'], 'INCOMPLETE': [2, '#ff6b6b'], 'CAUGHT!': [2, '#ffffff'], 'THROWN AWAY': [2, '#ffffff'], 'BIG GAIN!': [4, '#ffd400'], 'STUFFED!': [4, '#ff6b6b'], 'SACK!': [5, '#ff6b6b'], 'INTERCEPTED!': [5, '#ff6b6b'], 'FUMBLE!': [5, '#ff6b6b'] } };
function ppFell(e) {      /* L3D 2.03 (#830, owner: 'try to give a second quick word of why'): why a pass fell, from the engine's INCOMPLETE: a hand on it, else the ball itself. The throw's own reason (QB HIT, HURRIED, ON THE RUN) comes first */
  const y = e.why; if (y === 'DROPPED') return 'DROPPED'; if (y === 'BROKEN_UP' || y === 'TIPPED') return e.help === 'SAFETY' ? 'SAFETY HELP' : e.room !== undefined && e.room < 1.5 ? 'TIGHT COVERAGE' : 'KNOCKED DOWN'; if (y === 'OOB') return 'OUT OF BOUNDS';
  return /^(NO_RECEIVER|REACHED|LOW|TOO_LOW|TOO_HIGH|OVERTHROWN)$/.test(y || '') ? 'BAD THROW' : ''; }
function ppSay(m, e, state) {      /* one engine event -> [word, x, y] or null */
  const man = function (id) { return id !== undefined && id !== null ? state.players.find(function (p) { return p.id === id; }) || null : null; }, S = L3D_SAY;
  const car = man(state.ball && state.ball.carrier) || man(state.contact && state.contact.runner), at = function (t, p) { return p ? [t, p.x, p.y, p.id] : null; };
  switch (e.type) {
    case 'JUKE': { let n = man(e.at); if (car && typeof e.at === 'number') { let bd = 1e9; state.players.forEach(function (p) { const q = Math.hypot(p.x - car.x, p.y - car.y); if (p.side !== car.side && q < bd) { bd = q; n = p; } }); }      /* a replay's events carry their time in 'at': the nearest man instead, as the engine picks him */ if (!car || !n || Math.hypot(n.x - car.x, n.y - car.y) > S.JUKE) return null; m.jk = m.t; return at({ spin: 'SPIN!', stiff: 'STIFF ARM!' }[e.move] || 'JUKE!', car); }      /* 2.08 (#854): each move by its name */
    case 'QBJUKE': return e.beat ? at('JUKE!', man(e.qb)) : null;
    case 'MISSED_TACKLE': return state.phase !== 'live' || m.jk !== undefined && m.t - m.jk < 0.9 ? null : at('BROKEN!', car);
    case 'CONTACT': { const a = man(e.defender), b = man(e.runner); if (!a || !b || e.angle === 'behind' || Math.hypot((a.vx || 0) - (b.vx || 0), (a.vy || 0) - (b.vy || 0)) < S.HIT) return null; return at('BIG HIT!', b); }
    case 'TRIPPED': return null;      /* L3D 1.86 (#752, owner: 'the tripped word doesn't usually seem to make much sense'): the event is any tackle from the side or behind */
    case 'CATCH': return at('CAUGHT!', man(e.receiver));      /* L3D 1.86 (#760, owner: 'want a quick word for Caught too. sometimes can't tell') */
    case 'THROW': m.why = { HIT: 'QB HIT', PRESS: 'HURRIED', MOVE: 'ON THE RUN' }[e.why] || null; return null;
    case 'FUMBLE': case 'FUMBLE_KEPT': return at('FUMBLE!', man(e.runner));
    case 'SACK': return at('SACK!', man(e.qb));
    case 'INTERCEPTION': return at('INTERCEPTED!' + (m.why ? '  ' + m.why : ''), man(e.defender));
    case 'BATTED': return at('BATTED!', man(e.by) || man(e.defender) || state.players.find(function (p) { return p.side === 'off' && p.pos === 'QB'; }));
    case 'INCOMPLETE': { if (e.why === 'BATTED') return null; const b = state.ball || {}, t = man(e.target), y = m.why || ppFell(e), w = e.why === 'THROWN_AWAY' ? 'THROWN AWAY' : 'INCOMPLETE' + (y ? ', ' + y : ''); return isFinite(b.x) && isFinite(b.y) ? [w, b.x, b.y, null] : at(w, t); }
    case 'WHISTLE': { const y = +e.yds; if (state.kick || !isFinite(y) || e.outcome !== 'RUSH' && e.outcome !== 'COMPLETE' || state.los + y >= 109.95) return null;      /* a touchdown has its banner */
      const g = car && isFinite(car.x) ? Math.round((car.x - state.los) * 10) / 10 : y, n = Math.round(g), num = (n > 0 ? '+' : n < 0 ? '\u2212' : '') + Math.abs(n), big = y >= S.GAIN, w = at(big ? 'BIG GAIN! ' + num : y < 0 && e.outcome === 'RUSH' && state.run && car && car.pos !== 'QB' ? 'STUFFED! ' + num : n ? num + (Math.abs(n) === 1 ? ' YARD' : ' YARDS') : 'NO GAIN', car);
      if (w) w.push([4, big ? '#ffd400' : n > 0 ? '#ffffff' : '#ff6b6b'], big ? 'BIG GAIN!' : 'STUFFED!'); return w; }      /* the yards after every run and catch (owner, Dec 29) */
  } return null;
}
/* L3D 2.08 (#848, owner, Dec 30: 'yes, use quick words, not boxes. don't want to block the camera work'): v.say(text, { bad, high }): a word the PAGE knows and the pack doesn't (FIRST DOWN!, TOUCHDOWN!, FIELD GOAL IS GOOD!, TURNOVER ON DOWNS). -> ms, 0 = it isn't shown (words are off, or it was just said).
   FIRST DOWN! comes up over the runner's head as '+7 YARDS' does; every other word stands high in the picture, in the middle, clear of the man and of the camera's push-in. It goes before the pack's own words; said twice within AGAIN s it is shown once */
const L3D_SAID = { LIFE: 1.05, HIGH: 1.35, PX: 27, Y: 0.27, AGAIN: 4, GOOD: '#ffd400', BAD: '#ff6b6b' };
function ppSaid(m, t, o, words) {
  t = String(t || '').toUpperCase().slice(0, 26); o = o || {}; if (!t || words === false || (words && words.skip || []).indexOf(t) >= 0) return 0; const L = (m.said || []).concat(m.auto || []).find(function (q) { return q.w === t && (m.t || 0) - q.t < L3D_SAID.AGAIN; }); if (L) return 0;
  const hi = o.high !== undefined ? !!o.high : t !== 'FIRST DOWN!'; m.say = { w: t, hi: hi, col: o.bad ? L3D_SAID.BAD : L3D_SAID.GOOD, life: hi ? L3D_SAID.HIGH : L3D_SAID.LIFE, r: 6 }; m.said = (m.said || []).concat({ w: t, t: m.t || 0 }).slice(-6); return Math.round(m.say.life * 1000); }
function ppWords(ctx, m, state, events, opt, scr, height, H) {
  const E = events || [], S = L3D_SAY, now = (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000, dt = m.now ? Math.max(0, Math.min(0.1, now - m.now)) : 0; m.now = now; m.t = (m.t || 0) + dt;
  let src = state; if (m.st && m.st !== state && state.phase === 'between' && m.n > 0 && E.length > m.n && E[m.n - 1] === m.last) { src = m.st; m.st = state; }      /* the play's last step (a sack, the whistle): the game may hand over the walk-up in the same frame (#662); the men and the ball are looked up in the play itself */
  if (opt.words === false) { m.cur = m.next = m.say = null; m.st = state; m.last = E[E.length - 1]; m.n = E.length; return; }
  if (m.st !== state || E.length < m.n) { if (!m.st || state.phase === 'pre' || state.__film) m.cur = m.next = null; m.st = state; m.n = E.length; m.last = E[E.length - 1]; m.jk = undefined; m.why = null; }      /* a new play: nothing old; on the walk back the last word may finish */
  else if (m.last && E[m.n - 1] !== m.last) { const i = E.lastIndexOf(m.last); m.n = i < 0 ? E.length : i + 1; }      /* a replay hands over the last 60 events only */
  for (; m.n < E.length; m.n++) { const e = E[m.n], w = e && ppSay(m, e, src); if (!w || opt.words !== 'all' && (opt.words && opt.words.skip || S.OFF).indexOf(w[5] || w[0].replace(/(  |, ).*$/, '')) >= 0) continue; const W = w[4] || S.W[w[0].replace(/(  |, ).*$/, '')];
    const r = W[0], o = { w: w[0], x: w[1], y: w[2], id: w[3], r: r, col: W[1], t: m.t }; m.count = (m.count || 0) + 1; m.log = (m.log || []).concat(w[0]).slice(-12);
    m.auto = (m.auto || []).concat({ w: w[0].replace(/(  |, ).*$/, ''), t: m.t }).slice(-6); if (!m.cur || r === 5 && m.cur.r < 5) { m.cur = o; m.next = null; } else if (m.cur.r < 5 && m.cur.w !== o.w && (!m.next || r >= m.next.r)) m.next = o; }
  m.last = E[E.length - 1];
  if (m.say) { const q = m.say, z = src.players.find(function (p) { return p.id === (src.ball && src.ball.carrier); }) || src.players.find(function (p) { return p.id === (src.contact && src.contact.runner); }), g = z || src.ball || {}; m.say = m.next = null; m.cur = Object.assign(q, { x: g.x, y: g.y, id: z ? z.id : null, t: m.t }); if (!isFinite(q.x) || !isFinite(q.y)) q.hi = true; m.count = (m.count || 0) + 1; m.log = (m.log || []).concat(q.w).slice(-12); }
  if (m.cur && m.next && m.t - m.cur.t >= S.MIN) { m.cur = m.t - m.next.t < S.WAIT ? Object.assign(m.next, { t: m.t }) : m.cur; m.next = null; }
  const life = m.cur && m.cur.life ? m.cur.life : m.cur && /^INC.*,/.test(m.cur.w) ? S.LIFE + S.MORE : S.LIFE; if (m.cur && m.t - m.cur.t >= life) m.cur = null; const c = m.cur; if (!c) return;
  const a = m.t - c.t, pg = ppPage(ctx, opt), k = pg.k * ppBig(H, pg.k), p = c.hi ? { x: ctx.canvas.width / 2, y: H * L3D_SAID.Y + 14 * k + (opt.still ? 0 : S.RISE * k * 0.5) } : scr(c.x, c.y, c.id !== null ? height : 0.3); if (p.hide) return; const still = opt.still || (typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches);
  const fs = (c.hi ? L3D_SAID.PX : c.r >= 3 ? S.BIGPX : S.PX) * k * (still ? 1 : 1 + 0.25 * Math.max(0, 1 - a / 0.12)); ctx.save(); ctx.globalAlpha = Math.min(1, (life - a) / 0.25); ctx.font = '900 ' + fs.toFixed(1) + 'px "Arial Black", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const tw = ctx.measureText(c.w).width / 2 + 6 * k, x = Math.max(tw, Math.min(ctx.canvas.width - tw, p.x)), y = Math.max(fs, Math.min(H - fs, p.y - 14 * k - (still ? 0 : S.RISE * k * Math.min(1, a / life))));
  ctx.lineWidth = 4.5 * k; ctx.strokeStyle = 'rgba(8,12,24,.88)'; ctx.strokeText(c.w, x, y); ctx.fillStyle = c.col; ctx.fillText(c.w, x, y); ctx.restore();
}
/* L3D 2.01 (#819): what v.spot writes over the dark field: the ring at the man's feet and the word over his head */
function ppSpotMarks(ctx, S, byId, scr, height, opt, W, H) {
  const pg = ppPage(ctx, opt), k = pg.k * ppBig(H, pg.k); ctx.save(); ctx.globalAlpha = ppSpotK(S);
  S.ids.forEach(function (id, i) { const p = byId[id]; if (!p) return; const c = scr(p.x, p.y, 0), t = scr(p.x, p.y, height); if (c.hide || t.hide) return; let st = false; ctx.beginPath(); for (let j = 0; j <= 32; j++) { const a = j / 32 * Math.PI * 2, q = scr(p.x + Math.cos(a) * 1.15, p.y + Math.sin(a) * 1.15, 0); if (q.hide) continue; if (st) ctx.lineTo(q.x, q.y); else ctx.moveTo(q.x, q.y); st = true; }
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 5 * k; ctx.stroke(); ctx.strokeStyle = '#ffd400'; ctx.lineWidth = 3 * k; ctx.stroke();
    if (i || !S.word) return; const fs = 16 * k, hh = 13 * k; ctx.font = 'bold ' + fs.toFixed(1) + 'px Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(S.word).width / 2 + 9 * k, x = Math.max(tw + 4 * k, Math.min(W - tw - 4 * k, t.x)), up = t.y - 26 * k, y = up > hh + 4 * k ? up : Math.min(H - hh - 4 * k, c.y + 34 * k), r = 4 * k;
    ctx.fillStyle = '#ffd400'; ctx.beginPath(); ctx.moveTo(x - tw + r, y - hh); ctx.arcTo(x + tw, y - hh, x + tw, y + hh, r); ctx.arcTo(x + tw, y + hh, x - tw, y + hh, r); ctx.arcTo(x - tw, y + hh, x - tw, y - hh, r); ctx.arcTo(x - tw, y - hh, x + tw, y - hh, r); ctx.closePath(); ctx.fill(); ctx.fillStyle = '#10141c'; ctx.fillText(S.word, x, y + 0.5 * k); });
  ctx.restore();
}
/* L3D 2.01 (#811, 9): the final score over the field: FINAL, both numbers, the names under them when the page gives them; the winner's number yellow */
function ppFinalMarks(ctx, N, opt, W, H) {
  if (N.half) return; const o = N.o, a = Math.max(0, Math.min(1, ((performance.now() - N.t) / 1000 - L3D_FINAL.IN) / 0.35)); if (!(a > 0)) return; const pg = ppPage(ctx, opt), k = pg.k * ppBig(H, pg.k), cx = W / 2, cy = H * 0.46, put = function (t, x, y, fs, col, w) { ctx.font = '900 ' + fs.toFixed(1) + 'px "Arial Black", Arial, sans-serif'; ctx.lineWidth = Math.max(3 * k, fs * 0.16); ctx.strokeText(t, x, y, w); ctx.fillStyle = col; ctx.fillText(t, x, y, w); };
  const me = +o.me || 0, op = +o.opp || 0, big = 62 * k * (1 + 0.25 * (1 - a)), d = 78 * k; ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.strokeStyle = 'rgba(6,10,20,.88)';
  put('FINAL', cx, cy - 54 * k, 20 * k, '#ffffff'); put(String(me), cx - d, cy, big, me > op ? '#ffd400' : '#ffffff', 130 * k); put(String(op), cx + d, cy, big, op > me ? '#ffd400' : '#ffffff', 130 * k); put('-', cx, cy, 34 * k, '#ffffff');
  if (o.meName) put(String(o.meName).slice(0, 18), cx - d, cy + 48 * k, 14 * k, '#ffffff', 140 * k); if (o.oppName) put(String(o.oppName).slice(0, 18), cx + d, cy + 48 * k, 14 * k, '#ffffff', 140 * k); ctx.restore();
}
function ppWord(ctx, t, cx, cy, r, fs, W, H, k, up) { ctx.font = 'bold ' + fs + 'px sans-serif'; const tw = ctx.measureText(t).width; let y = cy + r + fs * 0.9; if (up || y + fs * 0.6 > H) y = cy - r - fs * 0.9; const x = Math.max(tw / 2 + 4, Math.min(W - tw / 2 - 4, cx));
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 3 * k; ctx.strokeStyle = 'rgba(0,0,0,0.55)'; ctx.strokeText(t, x, y); ctx.fillStyle = '#ffd400'; ctx.fillText(t, x, y); }

/* ppRoutes(state, opt, byId) -> [{ key, pts: [[x, y], ...], col, alpha, run }]: each receiver's route (dashed before the snap; after it only what he still has to run, faded in the air,
   gone after the catch) and the back's planned run path, in field yards. The 3D view lays them on the grass as meshes; the sprite view strokes them. (L3D 1.42, from view3d 1.6 / 1.38) */
/* L3D 1.83 (#683): a route's line ends 4 yards past the end line, at the foot of the stands */
const PP_IN = { X: [-4, 118.4], Y: 1.6 };      /* a route's line stays this far inside the back line and the sidelines */
function ppInField(pts) {
  const cut = function (P, i, lo, hi) { const R = [P[0]]; for (let k = 1; k < P.length; k++) { const p = P[k - 1], q = P[k], m = q[i] > hi ? hi : q[i] < lo ? lo : null; if (m === null) { R.push(q); continue; } if (p[i] >= lo && p[i] <= hi && q[i] !== p[i]) { const u = (m - p[i]) / (q[i] - p[i]), z = [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u]; if (Math.hypot(z[0] - p[0], z[1] - p[1]) > 0.05) R.push(z); } break; } return R; };
  return cut(cut(pts, 0, PP_IN.X[0], PP_IN.X[1]), 1, PP_IN.Y, CFG.FIELD_W - PP_IN.Y); }
/* the end of a receiver's route, in field yards: an arrow = he runs on, a block = he stops there. grow = extra yards all round (the dark edge) */
const PP_FLAT = { k: 0 };      /* PIXEL VIEW looks down at a slant, so a line that runs up the field looked half as thick as one across it: k = how much wider those are drawn (the caller sets it) */
const PP_END = { L: 1.7, W: 0.95, BL: 0.55, BW: 1.35, HALF: 0.17, R: 0.85 };      /* R = the circle where the QB rolls to and throws (2.04, #835) */
/* L3D 2.03 (#830, owner: 'make arrows for the slants more natural looking. the dotted line goes in at an angle'): near the back line the engine turns a route's last yards along the line; such a short turned end is left out, so the arrow goes in the way the route comes */
function ppStub(P) { const n = P.length; if (n < 3 || P[n - 1][0] < PP_IN.X[1] - 2) return P; let r = 0, cut = 0, turn = 0; for (let i = n - 2; i > 0; i--) { const a = P[i - 1], b = P[i], c = P[i + 1], x1 = b[0] - a[0], y1 = b[1] - a[1], x2 = c[0] - b[0], y2 = c[1] - b[1]; r += Math.hypot(x2, y2); if (r > 4.5) break; const q = Math.abs(Math.atan2(x1 * y2 - y1 * x2, x1 * x2 + y1 * y2)); if (q > 0.03) { turn += q; cut = i; } }
  return turn > 0.3 && Math.hypot(P[cut][0] - P[0][0], P[cut][1] - P[0][1]) > 1.5 ? P.slice(0, cut + 1) : P; }
function ppBack(P, l) { let i = P.length - 1, r = l; for (; i > 0; i--) { const a = P[i], b = P[i - 1], s = Math.hypot(a[0] - b[0], a[1] - b[1]); if (s >= r) return [a[0] + (b[0] - a[0]) * r / s, a[1] + (b[1] - a[1]) * r / s]; r -= s; } return P[0]; }      /* L3D 2.03 (#830): the spot l yards before a line's end. The head points along its last 1.7 yd; it took the last piece alone, which may be a tiny one along the back line */
function ppEnd(R, grow) { if (R.end === 'ring' || R.end === 'dots') return []; const n = R.pts.length, e = R.pts[n - 1], d = ppBack(R.pts, PP_END.L), L = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, ux = (e[0] - d[0]) / L, uy = (e[1] - d[1]) / L, g = grow || 0, wd = 1 + PP_FLAT.k * Math.abs(ux) * 0.6, at = function (a, b0) { const b = b0 * wd;  return [e[0] + ux * a - uy * b, e[1] + uy * a + ux * b]; }, E = PP_END;
  return R.end === 'arrow' ? [at(0.35 + g * 2, 0), at(0.35 - E.L - g, E.W + g * 1.6), at(0.35 - E.L - g, -E.W - g * 1.6)] : [at(E.BL / 2 + g, E.BW + g), at(-E.BL / 2 - g, E.BW + g), at(-E.BL / 2 - g, -E.BW - g), at(E.BL / 2 + g, -E.BW - g)]; }      /* 2.06 (#821): wider, and longer for a man in the backfield: in 3D from BEHIND he hid half of his own T */
/* a route's dashes, in field yards, one size in both looks ('3d uses a thicker line ... make sprites use the thicker line') */
/* L3D 2.03 (#828, #830): one bent strip for each dash, the way counted along the WHOLE route. The engine rounds every break into many short pieces; each dash was cut at the end of its piece and the rest thrown away, so in a corner only slivers were left.
   A dash is laid over the middle of every corner, and the last one runs into the arrow head; from there the others are counted BACK toward the man, so they lie still while he runs along them (routeLeft takes off whole steps of D + G) */
const PP_DASH = { D: 0.9, G: 0.55, BEND: 0.6, OVER: 0.35, MAX: 0.75 };
function ppSharp(P) {      /* a man who turns nearly straight back (a curl, a comeback): the engine's little round pieces, narrower than the line itself, become one point; the strips below meet there, squared off */
  const R = [P[0]]; for (let i = 1; i < P.length; i++) { let r = 0, t = 0, j = i; if (i + 1 < P.length) for (; j + 1 < P.length; j++) { const a = P[j - 1], b = P[j], c = P[j + 1], q = Math.abs(Math.atan2((b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]), (b[0] - a[0]) * (c[0] - b[0]) + (b[1] - a[1]) * (c[1] - b[1]))); if (q < 0.03) break; t += q; const l = Math.hypot(c[0] - b[0], c[1] - b[1]); if (r + l > 1.6) { j++; break; } r += l; }
    if (t > 1.9 && j > i) { const k = Math.floor((i + j - 1) / 2), z = P[k], w = P[Math.ceil((i + j - 1) / 2)]; R.push([(z[0] + w[0]) / 2, (z[1] + w[1]) / 2]); i = j - 1; } else R.push(P[i]); } return R; }
function ppDash(pts0, grow, end) {
  if (end === 'dots') return pts0.map(function (c) { const a = PP_MO.R + (grow || 0), b = a * (1 + PP_FLAT.k * 0.6), l = [], r = []; for (let j = 0; j <= 8; j++) { const w = j / 8 * Math.PI, x = Math.cos(w) * a, y = Math.sin(w) * b; l.push([c[0] + x, c[1] + y]); r.push([c[0] + x, c[1] - y]); } return l.concat(r.reverse()); });      /* 2.08 (#852): the way of a man in motion: round dots, unlike a route's dashes */
  const p1 = pts0.filter(function (p, i) { return !i || Math.hypot(p[0] - pts0[i - 1][0], p[1] - pts0[i - 1][1]) > 0.01; }), pts = pts0.hook ? p1 : ppSharp(p1), n = pts.length, g = grow || 0, h = PP_END.HALF + g, K = PP_DASH, out = []; if (n < 2) return out;
  const S = [0], U = []; for (let i = 1; i < n; i++) { const dx = pts[i][0] - pts[i - 1][0], dy = pts[i][1] - pts[i - 1][1], l = Math.hypot(dx, dy); U.push([dx / l, dy / l]); S.push(S[i - 1] + l); } const T = S[n - 1], B = [];
  for (let i = 1; i + 1 < n; i++) { const a = Math.abs(Math.atan2(U[i - 1][0] * U[i][1] - U[i - 1][1] * U[i][0], U[i - 1][0] * U[i][0] + U[i - 1][1] * U[i][1])), L = B[B.length - 1]; if (a < 0.03) continue; if (L && S[i] - L.b < 1.2) { L.b = S[i]; L.t += a; } else B.push({ a: S[i], b: S[i], t: a }); }      /* the corners: where it turns, all pieces of one break together */
  const e1 = end === 'arrow' ? Math.max(0.3, T - PP_END.L * 0.5) : T, A = B.filter(function (q) { return q.t > K.BEND; }).map(function (q) { const m = (q.a + q.b) / 2, w = Math.max(K.D / 2, Math.min(K.MAX, (q.b - q.a) / 2 + K.OVER)); return [Math.max(0, m - w), Math.min(e1, m + w)]; }).filter(function (q) { return q[1] - q[0] > 0.2; }), L = [];
  let to = e1, i = A.length - 1; if (i < 0 || A[i][1] < e1 - K.D - 0.2) { L.push([Math.max(0, e1 - K.D), e1]); to = e1 - K.D; } else { L.push([A[i][0], e1]); to = A[i][0]; i--; }
  for (; to > 0; i--) { const lo = i >= 0 ? A[i][1] : -K.G; while (to - K.G - K.D >= lo + K.G) { L.push([to - K.G - K.D, to - K.G]); to -= K.G + K.D; } if (to - K.G - (lo + K.G) >= 0.25) L.push([lo + K.G, to - K.G]); if (i < 0) break; if (to - A[i][1] < 0.3) L[L.length - 1][0] = Math.min(L[L.length - 1][0], A[i][0]); else L.push(A[i].slice()); to = A[i][0]; }
  if (pts0.hook) { const z = Math.max(0, T - pts0.hook); for (let q = L.length - 1; q >= 0; q--) if (L[q][1] > z - 0.3) L.splice(q, 1); L.push([z, e1]); }      /* 2.04 (#830): the hook of a man who stops and turns back is one piece */
  const at = function (s, k) { return [pts[k][0] + U[k][0] * (s - S[k]), pts[k][1] + U[k][1] * (s - S[k])]; }, wd = function (u) { return h * (1 + PP_FLAT.k * Math.abs(u[0])); };
  L.forEach(function (q) { let k = 0; while (k < n - 2 && S[k + 1] <= q[0]) k++; const l = [], r = [], put = function (p, x, y) { l.push([p[0] + x, p[1] + y]); r.push([p[0] - x, p[1] - y]); };
    let u = U[k], w = wd(u), p = at(q[0] - g, k); put(p, -u[1] * w, u[0] * w);
    while (k < n - 2 && S[k + 1] < q[1]) { const v = U[k + 1]; let x = -(u[1] + v[1]), y = u[0] + v[0]; const m = Math.hypot(x, y); if (m < 1.17) { const p1 = at(S[k + 1] + h, k); put(p1, -u[1] * w, u[0] * w); out.push(l.concat(r.reverse())); l.length = r.length = 0; const w2 = wd(v), p2 = [pts[k + 1][0] - v[0] * h, pts[k + 1][1] - v[1] * h]; put(p2, -v[1] * w2, v[0] * w2); } else { x /= m; y /= m; const f = Math.min(1.6, 1 / Math.max(0.4, m / 2)) * (w + wd(v)) / 2; put(pts[k + 1], x * f, y * f); } k++; u = v; w = wd(u); }
    p = at(q[1] + g, k); put(p, -u[1] * w, u[0] * w); out.push(l.concat(r.reverse())); });
  if (end === 'ring') { const u = U[n - 2], c = [pts[n - 1][0] + u[0] * PP_END.R, pts[n - 1][1] + u[1] * PP_END.R], l = [], r = []; for (let j = 0; j <= 24; j++) { const a = j / 12 * Math.PI, x = Math.cos(a), y = Math.sin(a); l.push([c[0] + x * (PP_END.R + h), c[1] + y * (PP_END.R + h)]); r.push([c[0] + x * (PP_END.R - h), c[1] + y * (PP_END.R - h)]); } out.push(l.concat(r.reverse())); }
  return out;
}
/* L3D 2.04 (#830, owner: 'yes, t for blockers and hooked arrow for comeback'): the T stands only for a man who blocks. Every pass route ends in an arrow; a man who stops and turns to the QB (HITCH, CURL) gets a short hook back toward him, a longer way back (COMEBACK) is drawn as it is */
const PP_HOOK = { R: 0.7, BACK: 1.7, MIN: 2.2 };
function ppHook(pts, qb, FW) {      /* -> the line with its hook, or the line itself */
  let k = 0; pts.forEach(function (p, i) { if (p[0] > pts[k][0] + 0.01) k = i; }); const n = pts.length, back = k < n - 1 ? Math.hypot(pts[n - 1][0] - pts[k][0], pts[n - 1][1] - pts[k][1]) : 0; if (back >= PP_HOOK.MIN || n < 2) return pts;
  const P = pts.slice(0, Math.max(2, k + 1)), e = P[P.length - 1], d = ppBack(P, 1), L = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, u = [(e[0] - d[0]) / L, (e[1] - d[1]) / L], to = qb ? qb.y : FW / 2, s = (u[0] * (to - e[1]) - u[1] * ((qb ? qb.x : e[0] - 8) - e[0])) >= 0 ? 1 : -1, N = [-u[1] * s, u[0] * s], c = [e[0] + N[0] * PP_HOOK.R, e[1] + N[1] * PP_HOOK.R];
  const Q = P.slice(); for (let j = 1; j <= 8; j++) { const a = j / 8 * Math.PI; Q.push([c[0] - N[0] * PP_HOOK.R * Math.cos(a) + u[0] * PP_HOOK.R * Math.sin(a), c[1] - N[1] * PP_HOOK.R * Math.cos(a) + u[1] * PP_HOOK.R * Math.sin(a)]); }
  const z = Q[Q.length - 1]; Q.push([z[0] - u[0] * PP_HOOK.BACK, z[1] - u[1] * PP_HOOK.BACK]); if (Q.some(function (q) { return q[1] < 0.8 || q[1] > FW - 0.8; })) return pts; Q.hook = Math.PI * PP_HOOK.R + PP_HOOK.BACK; return Q; }
/* L3D 2.04 (#835, the owner's choice on Check's page): the QB's own planned path, white, and the back's fake. From the engine: state.qbPath = { kind: 'throw' | 'keep', pts: [{ x, y }, ...] } from the line-up until about the throw, null when there is none.
   He rolls out to throw = a dashed line to a circle, the word 'throw'; he may run = a solid arrow, 'keep'. A back who blocks but first runs a fake (BOOTLEG) = his dashed arrow, 'fake' */
const PP_PATHW = { PX: 13, AL: 0.9, OUT: 1.5 };
/* L3D 2.05 (#843, owner: 'yes ask for mark'): READ OPTION: whom to watch, the end nobody blocks: a small white arrow over his head until the choice is over, and before the snap a white ring at his feet (ppRoutes). It never says what he will do. marks.keep = the KEEP button's name ('LB', 'K'): in a thin frame before the word */
function ppReadMan(state) { const r = state && state.read; return r && r.end !== undefined && r.end !== null && (r.kept === null || r.kept === undefined) && (state.phase === 'pre' || state.phase === 'live' && state.t < 1.6 && state.ball.state !== 'carried') ? r.end : null; }
function ppReadMark(ctx, state, opt, byId, scr, height, H) {
  const p = byId[ppReadMan(state)]; if (!p) return null; const q = scr(p.x, p.y, height * (state.phase === 'pre' && p.pos === 'DL' ? 0.72 : 1)); if (q.hide) return null; const pg = ppPage(ctx, opt), k = pg.k * ppBig(H, pg.k), y = Math.max(16 * k, q.y - 3 * k), w = 7 * k, h = 11 * k;
  ctx.save(); ctx.beginPath(); ctx.moveTo(q.x, y); ctx.lineTo(q.x - w, y - h); ctx.lineTo(q.x + w, y - h); ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 3.5 * k; ctx.strokeStyle = 'rgba(8,12,24,.8)'; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore(); return { x: q.x, y: y - h / 2, r: 16 * k }; }
/* L3D 2.08 (#852, the owner's yes, Dec 30: 'real motion that i can see and understand'): the man in motion, from the engine's state.motion (kind 'GO': path, on, done, k, by). White dots on the way he still has to go, a yellow ring at the feet of the man who runs with him,
   and a word: 'went with him' over that man, 'nobody went with him' where he ends. Only what is to be seen, never truth or bluff. Ring and word from SHOW of the way on, until STAY s after he is there; all gone at the snap */
const PP_MO = { GAP: 1.15, R: 0.21, SHOW: 0.3, STAY: 2, BACK: 1.7 }, PP_MOT = new WeakMap();
function ppMotion(state) {      /* -> { m, k, show } or null */
  const m = state && state.phase === 'pre' ? state.motion : null; if (!m || m.kind !== 'GO' || !Array.isArray(m.path) || m.path.length < 2) return null; const k = m.done ? 1 : Math.max(0, Math.min(1, +m.k || 0)); if (!m.done) { PP_MOT.delete(m.path); return { m: m, k: k, show: !!m.on && k >= PP_MO.SHOW }; }
  const now = performance.now() / 1000; let t = PP_MOT.get(m.path); if (t === undefined) PP_MOT.set(m.path, t = now); return { m: m, k: 1, show: now - t < PP_MO.STAY }; }
function ppMoDots(m, k) {      /* the dots lie still, counted back from where he ends; those behind him are gone. The engine's k is his share of the way ACROSS the field */
  const P = m.path.map(function (q) { return [q.x, q.y]; }), n = P.length, y0 = P[0][1], L = Math.abs(P[n - 1][1] - y0) || 1, out = []; let r = 0.9; for (let i = n - 1; i > 0; i--) { const a = P[i], b = P[i - 1], l = Math.hypot(a[0] - b[0], a[1] - b[1]); while (r <= l) { const u = r / l, q = [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; if (Math.abs(q[1] - y0) / L < k + (k > 0 ? 0.9 : 0.8) / L) return out; out.push(q); r += PP_MO.GAP; } r -= l; } return out; }
function ppMoWord(ctx, state, byId, scr, height, H, k, fs) {
  const Q = ppMotion(state); if (!Q || !Q.show) return; const m = Q.m, d = m.by !== null && m.by !== undefined ? byId[m.by] : null, W = ctx.canvas.width, t = d ? 'went with him' : 'nobody went with him', tw = ctx.measureText(t).width / 2 + 5 * k; let x, y;
  if (d) { const a = scr(d.x, d.y, height); if (a.hide) return; x = a.x; y = a.y - fs * 0.8; } else { const e = m.path[m.path.length - 1], a = scr(e.x, e.y, 0), b = scr(e.x - PP_MO.BACK, e.y, 0); if (a.hide || b.hide) return; const dx = b.x - a.x, dy = b.y - a.y, l = Math.hypot(dx, dy) || 1; x = b.x + dx / l * tw * Math.abs(dx / l); y = b.y + dy / l * fs * 0.7; }
  x = Math.max(tw, Math.min(W - tw, x)); y = Math.max(fs, Math.min(H - fs, y)); ctx.globalAlpha = PP_PATHW.AL; ctx.fillStyle = '#ffffff'; ctx.fillText(t, x, y); ctx.fillText(t, x, y); }
/* L3D 2.10 (#863, his 'yes' to the small arrow): the hole the back heads for: state.aim = { x, y, key, t } from the engine, from the handoff until he is through, else null; x, y in field yards. A small yellow arrow flat on the grass. key = 'L' or 'R' once he was told by a button (t = when): the arrow
   jumps there in JUMP s, is white for WHITE s and says the button's name (marks.hole = { L: 'X', R: 'B' }) for SAY s; without a name what it does (state.holes: CUT BACK, BOUNCE) */
const PP_HOLE = { JUMP: 0.12, WHITE: 0.25, SAY: 0.7, L: 2.3, UP: 1.5, OVER: 0.6, UPF: 3.4 }, PP_HOLEM = { st: null };
function ppHole(state) {
  const a = state && state.phase === 'live' ? state.aim : null; if (!a || !isFinite(a.x) || !isFinite(a.y)) { PP_HOLEM.st = null; return null; } const m = PP_HOLEM, now = performance.now() / 1000;
  if (!m.st || now < m.now) { m.st = 1; m.y = m.y0 = m.y1 = a.y; m.t0 = -9; m.key = a.key || null; m.kt = a.key ? now : -9; } m.now = now; if ((a.key || null) !== m.key) { m.key = a.key || null; m.kt = a.key ? now : -9; } if (Math.abs(a.y - m.y1) > 0.05) { m.y0 = m.y; m.y1 = a.y; m.t0 = now; }
  const u = Math.max(0, Math.min(1, (now - m.t0) / PP_HOLE.JUMP)); m.y = m.y0 + (m.y1 - m.y0) * u * (2 - u); return { x: a.x, y: m.y, key: m.key, white: now - m.kt < PP_HOLE.WHITE, say: !!m.key && now - m.kt < PP_HOLE.SAY }; }
function ppHoleX(A, state) { return A.x + (L3D_RUNCAM.INSIDE[state.playId] ? PP_HOLE.UP : 0); }      /* 2.11 (#863, found by CHECK: 'on DIVE the arrow lies under the players and is nearly hidden'): on the inside runs UP yd farther up the field, and it shows through the men at OVER */
function ppHoleOver(ctx, A, state, scr) { const x = ppHoleX(A, state), pts = [[x - PP_HOLE.L, A.y], [x, A.y]]; ctx.save(); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent'; ctx.globalAlpha = PP_HOLE.OVER; ctx.fillStyle = A.red ? '#ff3b30' : A.white ? '#ffffff' : '#ffd400'; if (A.red) ctx.globalAlpha = 0.95; ctx.beginPath(); ppDash(pts, 0, 'arrow').concat([ppEnd({ pts: pts, end: 'arrow' }, 0)]).forEach(function (q) { const c = q.map(function (p) { return scr(p[0], p[1], 0); }); if (c.some(function (p) { return p.hide; })) return; let a = 0; c.forEach(function (p, i) { const n = c[(i + 1) % c.length]; a += p.x * n.y - n.x * p.y; }); if (a < 0) c.reverse(); c.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); }); ctx.fill(); ctx.restore(); }      /* one fill, all shapes turned the same way, so where they overlap it isn't darker or empty */
function ppHoleWord(ctx, A, state, opt, scr, H, k, fs) {
  const w = opt.hole && opt.hole[A.key] ? String(opt.hole[A.key]).slice(0, 6) : state.holes && state.holes[A.key] ? state.holes[A.key].word : ''; if (!w) return; const p = scr(ppHoleX(A, state) + 1.6, A.y, 0); if (p.hide) return; const tw = ctx.measureText(w).width / 2 + 5 * k;
  ctx.globalAlpha = 1; ctx.fillStyle = '#ffffff'; const x = Math.max(tw, Math.min(ctx.canvas.width - tw, p.x)), y = Math.max(fs, Math.min(H - fs, p.y - fs * 0.6)); ctx.fillText(w, x, y); ctx.fillText(w, x, y); }
/* 2.12 (#869, owner, Dec 30: 'yes to all'): while a press still counts (state.holes.open), after the handoff, two red arrows show where X and B would send him; marks.holeChoices: false turns them off */
/* L3D 2.23 (#869): a red arrow that would lie at or past the picture's side (TOSS on a wide phone) slides in to the edge, whole; if the yellow arrow A0 lies there, it stands UPF yd farther up the field, so the two never cover each other and the wide one stays the outer one */
function ppHoleIn(ctx, A, A0, state, scr, k) { const W = ctx.canvas.width, m = 6 * k, box = function (R, up) { const x = ppHoleX(R, state) + up, pts = [[x - PP_HOLE.L, R.y], [x, R.y]], b = [1e9, -1e9]; ppDash(pts, 0, 'arrow').concat([ppEnd({ pts: pts, end: 'arrow' }, 0)]).forEach(function (q) { q.forEach(function (p) { const c = scr(p[0], p[1], 0); if (!c.hide) { b[0] = Math.min(b[0], c.x); b[1] = Math.max(b[1], c.x); } }); }); return b; }, off = function (b) { return b[0] < m ? m - b[0] : b[1] > W - m ? W - m - b[1] : 0; };
  let up = 0, b = box(A, 0), dx = b[1] < b[0] ? 0 : off(b); if (!dx || Math.abs(dx) > W * 0.4) return scr; const y = box(A0, 0); if (b[0] + dx < y[1] + 2 * k && b[1] + dx > y[0] - 2 * k) { up = PP_HOLE.UPF; b = box(A, up); dx = off(b); }
  return function (a, c, h) { const p = scr(a + up, c, h); return p.hide ? p : Object.assign({}, p, { x: p.x + dx }); }; }
function ppHoleTwo(state, opt, AM) { if (opt.holeChoices === false || !state.holes || !state.holes.open) return []; return ['L', 'R'].map(function (k) { return { x: AM.x, y: state.holes[k].y, key: k, red: 1 }; }); }
/* 2.12 (#869, owner: 'a sort of bouncing animation, lightly?' 'and only sometimes'): THE HOP, only drawing: told to go outside with a free man close ahead of him, he plants (PLANT s) and hops UP yd high to that side for AIR s. The engine's own state.hop = { id, t, dir } is used when it has one */
const PP_HOP = { PLANT: 0.08, AIR: 0.3, UP: 0.4, END: 0.6, X: 6.2, Y: 3.1 }, PP_HOPM = { t: null, id: null, hop: null, now: 0 };
function ppHop(state) {
  if (!state || state.phase !== 'live' || ppCalm()) return null; let h = state.hop || null; const M = PP_HOPM;
  if (!h) { const a = state.aim, b = state.ball, H = state.holes; if (state.t < M.now || a && !a.key) { M.t = M.id = M.hop = null; } M.now = state.t;      /* a new play, a film run back, or nothing pressed yet: forget the last one */
    if (a && a.key && H && b && b.state === 'carried' && state.t >= a.t && (M.t !== a.t || M.id !== b.carrier)) { M.t = a.t; M.id = b.carrier; M.hop = null; const c = state.players.find(function (p) { return p.id === b.carrier; }), mid = CFG.FIELD_W / 2, o = a.key === 'L' ? 'R' : 'L';
      if (c && state.t - a.t < 0.12 && Math.abs(H[a.key].y - mid) > Math.abs(H[o].y - mid) && state.players.some(function (d) { return d.side !== c.side && d.mode !== 'blocked' && d.x - c.x > -0.5 && d.x - c.x < PP_HOP.X && Math.abs(d.y - c.y) < PP_HOP.Y; })) M.hop = { id: c.id, t: a.t, dir: a.y > c.y ? 1 : -1 }; }
    h = M.hop; }
  return h && state.t >= h.t && state.t - h.t < PP_HOP.END ? h : null; }
/* L3D 2.19 (owner, Dec 30: "it might not make sense, if the ball is not high or low"): how high (yd) the ball will be when it arrives, from the last three pictures of its flight (a parabola); null = not known yet. A leap is only drawn for a ball over HIGH */
const PP_GRABH = { HIGH: 2.0, S: null, id: null, h: null, q: [] };
function ppBallAt(state) { const G = state.grab, M = PP_GRABH, b = state.ball; if (!G || !b) return null; const id = G.id + '/' + G.t0; if (M.S !== state || M.id !== id) { M.S = state; M.id = id; M.h = null; M.q = []; }
  if (b.state !== 'air' || state.t > G.at - 0.04) return M.h; const q = M.q; if (q.length && state.t < q[q.length - 1][0]) { q.length = 0; M.h = null; } if (q.length && state.t - q[q.length - 1][0] < 0.012) return M.h; q.push([state.t, b.height || 0]); if (q.length > 9) q.shift(); if (q.length < 3) return M.h;
  const A = q[0], B = q[q.length >> 1], C = q[q.length - 1], T = G.at, l = function (t, a, x, y) { return (t - x) * (t - y) / ((a - x) * (a - y)); }; M.h = Math.max(0.1, Math.min(4, A[1] * l(T, A[0], B[0], C[0]) + B[1] * l(T, B[0], A[0], C[0]) + C[1] * l(T, C[0], A[0], B[0]))); return M.h; }
function ppLeaps(state) { const G = state.grab, h = ppBallAt(state); return !!G && G.move === 'leap' && h !== null && h > PP_GRABH.HIGH; }
function ppHopZ(state, id) { const h = ppHop(state); if (!h || h.id !== id) return 0; const u = (state.t - h.t - PP_HOP.PLANT) / PP_HOP.AIR; return u > 0 && u < 1 ? PP_HOP.UP * Math.sin(Math.PI * u) : 0; }
function ppPathWords(ctx, state, opt, byId, scr, H, height) {
  const RM = ppReadMark(ctx, state, opt, byId, scr, height || 2.1, H);
  if (!state || state.phase !== 'pre' && state.phase !== 'live') return; const T = ppRoutes(state, opt, byId).filter(function (R) { return R.word; }), MO = opt.showRoutes && ppMotion(state), AM = opt.showRoutes && ppHole(state); if (!T.length && !(MO && MO.show) && !AM) return; const pg = ppPage(ctx, opt), k = pg.k * ppBig(H, pg.k), fs = PP_PATHW.PX * k;
  ctx.save(); ctx.font = '500 ' + fs.toFixed(1) + 'px system-ui, -apple-system, "Segoe UI", Arial, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#ffffff'; ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 4 * k;
  T.forEach(function (R) { const P = R.pts, e = P[P.length - 1], d = ppBack(P, 1.7), L = Math.hypot(e[0] - d[0], e[1] - d[1]) || 1, m = R.end === 'ring' ? PP_END.R * 2 + 0.6 : 0.35, a = scr(e[0] + (e[0] - d[0]) / L * m, e[1] + (e[1] - d[1]) / L * m, 0), b = scr(e[0], e[1], 0); if (a.hide || b.hide) return;
    const dx = a.x - b.x, dy = a.y - b.y, l = Math.hypot(dx, dy) || 1, bt = R.word === 'keep' && opt.keep ? String(opt.keep).slice(0, 6) : '', bw = bt ? ctx.measureText(bt).width + 9 * k : 0, tw = ctx.measureText(R.word).width, w = (tw + (bt ? bw + 5 * k : 0)) / 2 + 5 * k; let x = Math.max(w, Math.min(ctx.canvas.width - w, a.x + dx / l * w)), y = Math.max(fs, Math.min(H - fs, a.y + dy / l * fs * 0.9)); ctx.globalAlpha = PP_PATHW.AL * Math.min(1, R.alpha + 0.05); if (RM && Math.abs(RM.y - y) < RM.r + fs * 0.6 && Math.abs(RM.x - x) < RM.r + w) { const lf = RM.x - RM.r - w, rt = RM.x + RM.r + w, okL = lf >= w, okR = rt <= ctx.canvas.width - w; x = okL && (!okR || Math.abs(lf - b.x) < Math.abs(rt - b.x)) ? lf : Math.min(ctx.canvas.width - w, rt); }      /* 2.07 (#844): beside the mark on the side where the arrow's tip is */
    const xw = bt ? x + (bw + 5 * k) / 2 : x; if (bt) { const bx = xw - tw / 2 - 5 * k - bw, bh = fs * 1.35, r = 4 * k; ctx.beginPath(); ctx.moveTo(bx + r, y - bh / 2); ctx.arcTo(bx + bw, y - bh / 2, bx + bw, y + bh / 2, r); ctx.arcTo(bx + bw, y + bh / 2, bx, y + bh / 2, r); ctx.arcTo(bx, y + bh / 2, bx, y - bh / 2, r); ctx.arcTo(bx, y - bh / 2, bx + bw, y - bh / 2, r); ctx.closePath(); ctx.fillStyle = 'rgba(8,12,24,.5)'; ctx.fill(); ctx.fillStyle = '#ffffff'; ctx.lineWidth = 1.3 * k; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.fillText(bt, bx + bw / 2, y); ctx.fillText(bt, bx + bw / 2, y); }
    ctx.fillText(R.word, xw, y); ctx.fillText(R.word, xw, y); });
  if (MO) ppMoWord(ctx, state, byId, scr, height || 2.1, H, k, fs); if (AM) ppHoleTwo(state, opt, AM).forEach(function (R) { const s2 = ppHoleIn(ctx, R, AM, state, scr, k); ppHoleOver(ctx, R, state, s2); ppHoleWord(ctx, R, state, opt, s2, H, k, fs * 1.7); }); if (AM) ppHoleOver(ctx, AM, state, scr); if (AM && AM.say) ppHoleWord(ctx, AM, state, opt, scr, H, k, fs * 1.15); ctx.restore(); }
function ppRoutes(state, opt, byId) {
  const FW = CFG.FIELD_W;
  const out = (opt.extra || []).slice();      /* DEFENSE PRACTICE: the page's own shapes on the grass, same form as below */
    if (opt.showRoutes && state.phase !== 'dead') state.targets.forEach(function (id, i) {
      const r = byId[id]; if (!r || !r.route) return;
      const bs = state.ball.state, live = state.phase === 'live';
      if (L3D_ROUTES.ON && live && bs !== 'held' && bs !== 'snap' && bs !== 'air') return;      /* 1.38 (as CLASSIC and the lab do): gone after the catch */
      let pts = r.route.map(function (p) { return [p.x, p.y]; }); const left = typeof state.routeLeft === 'function' ? state.routeLeft(id, 1.45) : undefined; if (left === null && live) return;
      const blk = r.rtype === 'BLOCK' && !left, TL = r.x < state.los - 2.5 ? 4 : 3.1; if (blk) { if (live) return; const p = pts[0]; pts = [[p[0] + 0.8, p[1]], [p[0] + TL, p[1]]]; }      /* 2.04 (#830): he blocks: a short stem and a cross bar in front of him */
      if (blk) { /* the T */ } else if (left) pts = left; else if (r.cont) { const a = r.route[r.route.length - 2], b = r.route[r.route.length - 1]; pts.push([b.x + (b.x - a.x) * 0.8, b.y + (b.y - a.y) * 0.8]); }
      if (L3D_ROUTES.ON && live && !left && !blk && pts.length > 1) {      /* 1.38: after the snap only what he still has to run: from where he is (to the nearest yard and a half) through the rest of the breaks */
        let bi = 0, bd = 1e9; for (let k = 0; k + 1 < pts.length; k++) { const ax = pts[k][0], ay = pts[k][1], ex = pts[k + 1][0] - ax, ey = pts[k + 1][1] - ay, L2 = ex * ex + ey * ey || 1,
          u = Math.max(0, Math.min(1, ((r.x - ax) * ex + (r.y - ay) * ey) / L2)), dd = Math.hypot(ax + ex * u - r.x, ay + ey * u - r.y); if (dd < bd) { bd = dd; bi = k; } }
        const q = L3D_ROUTES.Q; pts = [[Math.round(r.x / q) * q, Math.round(r.y / q) * q]].concat(pts.slice(bi + 1));
        if (pts.length < 2) return; }
      pts = ppInField(pts); if (r.cont) pts = ppStub(pts); if (blk) pts.hook = TL - 0.8; const fake = r.rtype === 'BLOCK' && !!left;
      if (pts.length < 2) return; if (!r.cont && r.rtype !== 'BLOCK') { let mx = -1e9; r.route.forEach(function (q) { mx = Math.max(mx, q.x); }); const e = r.route[r.route.length - 1]; if (e.x < mx - 0.5 && r.route.length > 2) pts = ppHook(pts, state.players.find(function (q) { return q.side === 'off' && q.pos === 'QB'; }), FW); }
      const col = ppTagCol(opt, i, true), key = id + '|' + col + '|' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(';') + (blk ? '|' : '>');
      out.push({ key: key, end: blk ? 'block' : 'arrow', word: fake ? 'fake' : null, pts: pts, col: col, alpha: state.phase === 'pre' ? 0.95 : L3D_ROUTES.ON ? (state.ball.state === 'air' ? L3D_ROUTES.AIR : L3D_ROUTES.HELD) : Math.max(0.22, 0.7 - 0.12 * state.t) });
    });
    /* 1.6 (owner: "on a run play, show the planned route for the runner"): the back's path, dashed like a route: from his spot to the mesh (the handoff), through the hole, and 7 yd on.
       From the run play's own numbers (CFG.RUNPLAYS: mesh, hole), so it is what the play is drawn up to do; after the handoff the runner goes where you steer. */
    if (opt.showRoutes && state.run && state.phase !== 'dead' && typeof CFG !== 'undefined' && CFG.RUNPLAYS) {
      const rp = CFG.RUNPLAYS[state.playId] || CFG.RUNPLAYS.inside, rb = state.players.filter(function (p) { return p.side === 'off' && p.pos === 'RB'; })[0];
      if (rp && rb) { const MIDY = FW / 2, ms = rp.mesh || (CFG.RUN && CFG.RUN.MESH) || [-4.2, -1.2], h = rp.hole || [3, -2], x0 = rb.x0 !== undefined ? rb.x0 : rb.x, y0 = rb.y0 !== undefined ? rb.y0 : rb.y;
        const hx = state.los + h[0], hy = MIDY + h[1], mx = state.los + ms[0], my = MIDY + ms[1], dx = hx - mx, dy = hy - my, dl = Math.hypot(dx, dy) || 1;
        const pt0 = Array.isArray(state.runPath) && state.runPath.length > 1 ? state.runPath.map(function (q) { return [q.x, q.y]; }) : [[x0, y0], [mx, my], [hx, hy], [hx + 7, hy + (dy / dl) * 2]], pts = ppInField(pt0);      /* lab v0.76: the engine's own path (state.runPath); before that, the same from the play's numbers */
        const col = '#ffd400', key = 'run|' + col + '|' + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(';');
        out.push({ key: key, pts: pts, col: col, alpha: state.phase === 'pre' ? 0.95 : state.ball.state === 'carried' && state.ball.carrier === rb.id ? 0.18 : 0.55, run: true }); } }      /* bright before the snap, dimmer once live, faint once he has the ball (as the 2D lab) */
    const em = opt.showRoutes && state.phase === 'pre' ? byId[ppReadMan(state)] : null; if (em) { const x = Math.round(em.x * 5) / 5, y = Math.round(em.y * 5) / 5; out.push({ key: 'end|' + x + ',' + y, pts: [[x - PP_END.R - 0.05, y], [x - PP_END.R, y]], col: '#ffffff', alpha: 0.95, end: 'ring' }); }      /* 2.05 (#843) */
    const am = opt.showRoutes ? ppHole(state) : null; if (am) out.push({ key: 'aim' + (am.white ? 'w' : 'y'), pts: [[-PP_HOLE.L, 0], [0, 0]], at: [ppHoleX(am, state), am.y], col: am.white ? '#ffffff' : '#ffd400', alpha: 0.95, end: 'arrow' });      /* 2.10 (#863) */
    const mo = opt.showRoutes ? ppMotion(state) : null; if (mo) {      /* 2.08 (#852). at = where the shape stands: it moves with the man, the shape itself stays the same one */
      const q = mo.m.done ? [] : ppMoDots(mo.m, mo.k), d = mo.show && mo.m.by !== null && mo.m.by !== undefined ? byId[mo.m.by] : null; if (q.length) out.push({ key: 'mo|' + q.length + '|' + q[0].map(function (c) { return c.toFixed(1); }), pts: q, col: '#ffffff', alpha: 0.95, end: 'dots' });
      if (d) out.push({ key: 'by', pts: [[-PP_END.R - 0.05, 0], [-PP_END.R, 0]], at: [d.x, d.y], col: '#ffd400', alpha: 0.95, end: 'ring' }); }
    const qp = state.qbPath; if (opt.showRoutes && qp && Array.isArray(qp.pts) && qp.pts.length > 1 && (state.phase === 'pre' || state.phase === 'live' && state.ball.state === 'held')) {
      let pts = qp.pts.map(function (q) { return Array.isArray(q) ? [q[0], q[1]] : [q.x, q.y]; }); const run = qp.kind === 'keep'; if (!run) { const c = pts[pts.length - 1], q = ppBack(pts, PP_END.R); while (pts.length > 2 && Math.hypot(pts[pts.length - 2][0] - c[0], pts[pts.length - 2][1] - c[1]) < PP_END.R) pts.pop(); pts[pts.length - 1] = q; }      /* the line stops at the circle's edge */
      out.push({ key: 'qb|' + (run ? '>' : 'o') + pts.map(function (p) { return p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(';'), pts: pts, col: '#ffffff', alpha: state.phase === 'pre' ? 0.95 : 0.55, run: run, end: run ? undefined : 'ring', word: run ? 'keep' : 'throw' }); }
  return out;
}

/* L3D 1.71 (#604 c): the run's arrow as shapes on the grass, in field yards: one ribbon with mitred corners and a head; grow = extra yards all round (the dark edge) */
const PP_ARROW = { W: 0.26, HEAD: 1.7, HW: 0.95 };
function ppArrow(pts0, grow) {
  const g = grow || 0, pts = pts0.filter(function (p, i) { return !i || Math.hypot(p[0] - pts0[i - 1][0], p[1] - pts0[i - 1][1]) > 0.05; }), n = pts.length; if (n < 2) return [];
  const e = pts[n - 1], d = pts[n - 2], L = Math.hypot(e[0] - d[0], e[1] - d[1]), ux = (e[0] - d[0]) / L, uy = (e[1] - d[1]) / L, hl = Math.min(PP_ARROW.HEAD, L * 0.7), base = [e[0] - ux * hl, e[1] - uy * hl], body = pts.slice(0, n - 1).concat([base]), w = PP_ARROW.W + g, out = [];
  const nrm = body.map(function (p, i) { const a = body[i - 1] || p, c = body[i + 1] || p, n1 = i ? Math.hypot(p[0] - a[0], p[1] - a[1]) : 0, n2 = i < body.length - 1 ? Math.hypot(c[0] - p[0], c[1] - p[1]) : 0, d1 = n1 ? [(p[0] - a[0]) / n1, (p[1] - a[1]) / n1] : null, d2 = n2 ? [(c[0] - p[0]) / n2, (c[1] - p[1]) / n2] : null, u = d1 || d2, v = d2 || d1;
    let x = -(u[1] + v[1]), y = u[0] + v[0]; const m = Math.hypot(x, y) || 1; x /= m; y /= m; const k = Math.min(2, 1 / Math.max(0.35, -u[1] * x + u[0] * y)); return [x * k * w, y * k * w]; });
  for (let i = 0; i + 1 < body.length; i++) out.push([[body[i][0] + nrm[i][0], body[i][1] + nrm[i][1]], [body[i + 1][0] + nrm[i + 1][0], body[i + 1][1] + nrm[i + 1][1]], [body[i + 1][0] - nrm[i + 1][0], body[i + 1][1] - nrm[i + 1][1]], [body[i][0] - nrm[i][0], body[i][1] - nrm[i][1]]]);
  const hw = PP_ARROW.HW + g * 1.6; out.push([[base[0] - ux * g - uy * hw, base[1] - uy * g + ux * hw], [e[0] + ux * g * 2, e[1] + uy * g * 2], [base[0] - ux * g + uy * hw, base[1] - uy * g - ux * hw]]); return out;
}

/* ppClash(a, b): two jersey colours too alike to tell apart on small players (white or light jerseys never count): the defense then wears road whites (L3D 1.38, from packdoor3d.js) */
function ppRgb(h) { const n = parseInt(String(h || '#000').replace('#', '').slice(0, 6), 16) || 0; return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
function ppClash(a, b) { const x = ppRgb(a), y = ppRgb(b), dr = x[0] - y[0], dg = x[1] - y[1], db = x[2] - y[2], lum = function (c) { return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]; };
  return Math.sqrt(2 * dr * dr + 4 * dg * dg + 3 * db * db) < 190 && lum(x) < 200 && lum(y) < 200; }

/* film3d.js (L3D 1.48, #442): plays a STADIUM film back through either LOOK (3D or SPRITES), on the engine's PPNEW.reel (pack 27+).
   v.playFilm(film | packed text | reel, { speed, from, camera, marks }) -> R
     R.play() / R.pause() / R.playing   R.speed(x) 0.25..2   R.seek(t) any time, backwards too   R.t  R.dur  R.snapT  R.whistleT
     R.ok / R.reason (a film this pack can't replay: nothing is drawn, R.ok false)   R.onEnd(fn)   R.stop() (back to what the host shows)
   While a film plays the view draws it and ignores the host's show(); the host keeps calling v.draw() and drives the buttons.
   The views keep one state object for the whole film (their play memory, falls and poses are keyed on it), so each frame reel.at(t) is copied into it.
   A seek, or going back, is a CUT: a fresh state object and the view's cut, so nobody slides from where the film was. Events go in as the play's list so far. */
function ppFilmPlayer(PP, src, hooks, o) {
  o = o || {};
  let R = null;
  try { R = src && typeof src === 'object' && typeof src.at === 'function' && src.ok !== undefined ? src : PP.reel(src, { tail: o.tail === undefined ? 0.8 : o.tail }); } catch (e) { R = { ok: false, reason: 'not a film' }; }
  if (!R || !R.ok) return { ok: false, reason: (R && R.reason) || 'not a film', dur: 0, t: 0, play: function () {}, pause: function () {}, speed: function () {}, seek: function () {}, onEnd: function () {}, stop: function () { hooks.done(); }, playing: false };
  let t = Math.max(0, Math.min(R.dur, +o.from || 0)), rate = Math.max(0.25, Math.min(2, +o.speed || 1)), playing = true, ang = o.view && o.views && o.views.some(function (q) { return q.id === o.view; }) ? o.view : 'game', slowS = 1, slowU = null, endFn = null, ended = false, st = null, last = null;
  const evAll = R.events || [];
  function evTo(x) { const L = []; for (let i = 0; i < evAll.length; i++) { if (evAll[i].at <= x + 1e-9) L.push(evAll[i]); else break; } return L.length > 60 ? L.slice(L.length - 60) : L; }
  function fill(x, fresh) {
    const a = R.at(x);
    if (!st || fresh) { st = Object.assign({}, a); st.players = a.players.map(function (p) { return Object.assign({}, p); }); st.ball = a.ball ? Object.assign({}, a.ball) : a.ball; st.__film = true; return; }
    const keepP = st.players, keepB = st.ball;
    Object.keys(a).forEach(function (k) { if (k !== 'players' && k !== 'ball') st[k] = a[k]; });
    if (keepP.length === a.players.length) a.players.forEach(function (p, i) { Object.assign(keepP[i], p); }); else st.players = a.players.map(function (p) { return Object.assign({}, p); });
    if (a.ball && keepB) Object.assign(keepB, a.ball); else st.ball = a.ball ? Object.assign({}, a.ball) : a.ball;
  }
  /* L3D 1.97 (#811): in slow motion the men's own clocks (legs, falls, springs) must slow with the film; only the film's time did. The game's page drives a film by seek() alone, so the speed is read from the film's step over the real one, eased */
  let two = null; function twoMen() {      /* 2.40 (#940): who the play was about: the last throw's man (nearest to where it came down) or the runner, and the defender nearest to him */
    if (two) return two; let e = null, r = null; for (let u = R.dur; u > (R.snapT || 0); u -= 1 / 30) { const s = R.at(u); if (s.ball.state === 'air' && !s.kick) { e = R.at(Math.min(R.dur, u + 1 / 30)); break; } if (s.ball.state === 'carried') r = s; } const s = e || r; if (!s) return two = []; const b = s.ball, near = function (P, side, no) { let g = null, d = 1e9; s.players.forEach(function (p) { if (p.side !== side || p.pos === no) return; const h = Math.hypot(p.x - P.x, p.y - P.y); if (h < d) { d = h; g = p; } }); return g; };
    const A = e ? near(b, 'off', 'QB') : s.players.find(function (p) { return p.id === b.carrier; }), B = A && near(A, A.side === 'off' ? 'def' : 'off'); return two = A ? [A.id, B && B.id] : []; }
  function slowSet() { st.__ang = ang; if (ang === 'pair') st.__two = twoMen(); if (slowS < 0.95) st.slow = Math.max(0.02, slowS); else if (st.slow !== undefined && st.__sl) st.slow = R.at(t).slow; st.__sl = slowS < 0.95; }
  function show(fresh) { fill(t, fresh); slowSet(); if (fresh) hooks.cut(); hooks.show(st, evTo(t)); }
  const ctl = {
    ok: true, reason: null, dur: R.dur, snapT: R.snapT, whistleT: R.whistleT, result: R.result, reel: R,
    get t() { return t; }, get playing() { return playing; },
    play: function () { if (t >= R.dur - 1e-6) { t = 0; show(true); } playing = true; ended = false; last = null; },
    pause: function () { playing = false; },
    speed: function (x) { if (x !== undefined) rate = Math.max(0.25, Math.min(2, +x || 1)); return rate; },
    seek: function (x) { const nx = Math.max(0, Math.min(R.dur, +x || 0)); const back = nx < t - 1e-6, far = Math.abs(nx - t) > 0.25, now = performance.now(), real = slowU === null ? 0 : (now - slowU) / 1000; slowU = now; if (back || far || !(real < 0.5)) slowS = 1; else if (nx < R.dur - 1e-6 && nx > t && real > 0.001) { const q = Math.min(1, (nx - t) / real); slowS += (q - slowS) * Math.min(1, real / 0.12); } else if (nx === t && nx < R.dur - 1e-6 && real > 0.001) slowS += (0.02 - slowS) * Math.min(1, real / 0.06);      /* 1.99 (found by CHECK): a held picture: the legs stand too */
      t = nx; ended = t >= R.dur - 1e-6; show(back || far); last = null; },
    /* L3D 1.97 (#811, 8): where the replay is seen from: 'game' (the game's camera), 'runner', 'downfield', 'sideline'; views = what this look offers (none with the small players). The picture cuts to it at once; the page plays the play again */
    views: (o.views || []).filter(function (q) { return !q.hid; }), two: function () { return twoMen().slice(); }, view: function (id) { if (id !== undefined && (o.views || []).some(function (q) { return q.id === id; }) && id !== ang) { ang = id; show(true); } return ang; },
    onEnd: function (fn) { endFn = fn; },
    stop: function () { playing = false; hooks.done(); },
    /* the view calls this once a frame, before drawing */
    __tick: function (now) {
      const dt = last === null ? 0 : Math.min(0.1, (now - last) / 1000); last = now;
      if (playing && dt > 0) { const rs = Math.min(1, rate); slowS += (rs - slowS) * Math.min(1, dt / 0.12); t = Math.min(R.dur, t + dt * (rate < 1 ? slowS : rate)); show(false); if (t >= R.dur - 1e-6 && !ended) { ended = true; playing = false; if (endFn) try { endFn(); } catch (e) {} } }
    }
  };
  show(true);
  return ctl;
}

/* fieldart.js - L3D 1.76 (#640): the field's drawings, one copy for both looks (view3d.js and spriteview.js). No three.js in here. */
/* L3D 1.75 (#631): Art's field for GRIDIRON 3D (D:\\PigskinGame\\ready\\field-3d, approved by the owner Dec 28): block letters drawn as lines (phones have no Arial Black), the six end zones of MY TEAM > FIELD, twelve logos. In yards */
const FART = (function () {
const GLY={A:'-5,7 -5,-3 -2,-7 2,-7 5,-3 5,7|-5,2 5,2',B:'-5,-7 2.5,-7 4.6,-5 4.6,-2 2.5,0 5,2 5,5 3,7 -5,7 -5,-7|-5,0 2.5,0',C:'5,-4 3,-7 -3,-7 -5,-4 -5,4 -3,7 3,7 5,4',D:'-5,-7 1.5,-7 5,-3.5 5,3.5 1.5,7 -5,7 -5,-7',E:'5,-7 -5,-7 -5,7 5,7|-5,0 3,0',F:'5,-7 -5,-7 -5,8.6|-5,0 3,0',G:'5,-4 3,-7 -3,-7 -5,-4 -5,4 -3,7 5,7 5,1 .5,1',H:'-5,-8.6 -5,8.6|5,-8.6 5,8.6|-5,0 5,0',I:'-4,-7 4,-7|0,-7 0,7|-4,7 4,7',J:'5,-8.6 5,4 3,7 -3,7 -5,4 -5,2',K:'-5,-8.6 -5,8.6|5.4,-8.2 -4,.8|-1,-1 5.6,8.2',L:'-5,-8.6 -5,7 5.6,7',M:'-6,8.6 -6,-6.5 0,2.5 6,-6.5 6,8.6',N:'-5,8.6 -5,-6.5 5,6.5 5,-8.6',O:'-3,-7 3,-7 5,-4 5,4 3,7 -3,7 -5,4 -5,-4 -3,-7',P:'-5,8.6 -5,-7 3,-7 5,-5 5,-.5 3,1.5 -5,1.5',Q:'-3,-7 3,-7 5,-4 5,4 3,7 -3,7 -5,4 -5,-4 -3,-7|1,2.6 6,8.4',R:'-5,8.6 -5,-7 3,-7 5,-5 5,-1 3,1 -5,1|.5,1 5.4,8.4',S:'5,-4.5 3,-7 -3,-7 -5,-5 -5,-2 -3,0 3,0 5,2 5,5 3,7 -3,7 -5,4.5',T:'-6.4,-7 6.4,-7|0,-7 0,8.6',U:'-5,-8.6 -5,4 -3,7 3,7 5,4 5,-8.6',V:'-5.6,-8.4 0,6.4 5.6,-8.4',W:'-6.6,-8.4 -3.6,6.4 0,-3 3.6,6.4 6.6,-8.4',X:'-5.6,-8.2 5.6,8.2|5.6,-8.2 -5.6,8.2',Y:'-5.6,-8.2 0,0 5.6,-8.2|0,0 0,8.6',Z:'-5.6,-7 4.6,-7 -4.6,7 5.6,7',0:'-3,-7 3,-7 5,-4 5,4 3,7 -3,7 -5,4 -5,-4 -3,-7',1:'-3.6,-4 0,-6.6 0,7|-4,7 4,7',2:'-5,-4 -3,-7 3,-7 5,-5 5,-2 -5,7 5.6,7',3:'-5,-7 5,-7 .5,-1 3.5,-.5 5,2 5,5 3,7 -3,7 -5,5',4:'3,8.6 3,-7 -5.6,3 6.4,3',5:'5,-7 -4.6,-7 -4.6,-1 3,-1 5,1 5,5 3,7 -5,7',6:'4.6,-5.5 3,-7 -3,-7 -5,-4 -5,5 -3,7 3,7 5,5 5,1.5 3,-.5 -5,-.5',7:'-5.6,-7 5,-7 -1.5,8.6',8:'-3,0 -4.6,-2 -4.6,-5 -3,-7 3,-7 4.6,-5 4.6,-2 3,0 -3,0 -5,2 -5,5 -3,7 3,7 5,5 5,2 3,0',9:'-4.6,5.5 -3,7 3,7 5,4 5,-5 3,-7 -3,-7 -5,-5 -5,-1.5 -3,.5 5,.5'};
const stroke=(g,str,h,layers,sp,ad)=>{ad=ad||0; /* block letters h high, centered at 0,0; layers=[[width,color]] in units of the 10x14 box */
 const cs=[...str],W=c=>c===' '?7:'MW'.includes(c)?17:c==='I'||c==='1'?12:15,tw0=0,tw=cs.reduce((a,c)=>a+W(c)+ad,0),k=h/18;g.save();g.scale(k*(sp||1),k);g.lineJoin='miter';g.miterLimit=3;g.lineCap='butt';
 for(const[lw,col]of layers){let x=-tw/2;g.lineWidth=lw;g.strokeStyle=col;for(const c of cs){const w=W(c)+ad;if(GLY[c]){g.beginPath();GLY[c].split('|').forEach(t=>t.split(' ').forEach((p,i)=>{const[a,b]=p.split(',').map(Number);i?g.lineTo(x+w/2+a,b):g.moveTo(x+w/2+a,b)}));g.stroke()}x+=w}}g.restore();return tw*k*(sp||1)};
const mix=(a,b,t)=>{const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),A=p(a),B=p(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('')};
const ART={star:[[0,-10],[3.2,-3.5],[10,-3.2],[4.8,1.4],[6.4,8.8],[0,4.8],[-6.4,8.8],[-4.8,1.4],[-10,-3.2],[-3.2,-3.5]],dia:[[0,-10],[8,0],[0,10],[-8,0]],plus:[[-3.2,-9.5],[3.2,-9.5],[3.2,-3.2],[9.5,-3.2],[9.5,3.2],[3.2,3.2],[3.2,9.5],[-3.2,9.5],[-3.2,3.2],[-9.5,3.2],[-9.5,-3.2],[-3.2,-3.2]],
 peak:[[-10,8],[-3.4,-4.5],[-.6,-.8],[3,-9],[10,8]],bolt:[[4,-10.5],[-7.5,2],[-1.2,2],[-4,10.5],[7.5,-3],[1.4,-3]],spark:[[0,-11],[3,-3],[11,0],[3,3],[0,11],[-3,3],[-11,0],[-3,-3]],
 shield:[[-8,-8.2],[0,-10],[8,-8.2],[8,0],[5.6,6],[0,10],[-5.6,6],[-8,0]],burst:[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15].map(i=>{const r=i%2?5.6:10.5,a=i*Math.PI/8-Math.PI/2;return[Math.cos(a)*r,Math.sin(a)*r]}),crown:[[-8.6,8],[-10,-6.5],[-4.8,-.8],[0,-9.5],[4.8,-.8],[10,-6.5],[8.6,8]]};
const pts=(n,r,o)=>Array.from({length:n},(_,i)=>[Math.cos(i*2*Math.PI/n+o)*r,Math.sin(i*2*Math.PI/n+o)*r]);
const blob=(q,art,ch,h,w,col)=>{ /* the shape made wider by (w-4.4)/2, so letters and shapes use the same numbers */
 if(art==='M'||!art){const r=(w-4.4)/2*h/18,n=r>.01?64:1;for(let i=0;i<n;i++){q.save();q.translate(Math.cos(i*Math.PI/32)*r,Math.sin(i*Math.PI/32)*r);stroke(q,ch,h*.9,[[4.4,col]]);q.restore()}return}const k=h/20;q.save();q.scale(k,k);q.lineJoin='miter';q.miterLimit=4;q.lineWidth=Math.max(.01,w-4.4);q.strokeStyle=q.fillStyle=col;q.beginPath();
 if(art==='ball'){q.rotate(-.42);q.moveTo(-12,0);q.quadraticCurveTo(0,-14.5,12,0);q.quadraticCurveTo(0,14.5,-12,0)}else(art==='crest'?pts(40,10,0):ART[art]).forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));
 q.closePath();q.fill();if(w>4.4)q.stroke();q.restore()};
const inner=(q,art,h,col)=>{const k=h/20;q.save();q.scale(k,k);q.strokeStyle=col;q.lineWidth=1.3;if(art==='ball'){q.rotate(-.42);q.beginPath();q.moveTo(-5,0);q.lineTo(5,0);[-3,0,3].forEach(x=>{q.moveTo(x,-2);q.lineTo(x,2)});q.stroke()}if(art==='crest'){q.beginPath();pts(5,6,-Math.PI/2).forEach((p,i)=>i?q.lineTo(p[0],p[1]):q.moveTo(p[0],p[1]));q.closePath();q.stroke()}q.restore()};
const ez=(g,k,c,d,name,let_)=>{ /* one end zone in its own frame: u 0..10 from the back line to the goal line, v 0..53.33 across, text reads from the field */
  if(k===6){g.save();g.beginPath();g.rect(0,0,53.333,10);g.clip();g.strokeStyle='rgba(255,255,255,.42)';g.lineWidth=.3;g.beginPath();for(let i=-10;i<54;i+=2.5){g.moveTo(i,10);g.lineTo(i+10,0)}g.stroke();g.restore();return}/* 1.81 (#661): NONE: the field's own grass, white lines at 45 degrees every 2.5 yards; no color, no name */
  const FW=53.333;/* 1.75: darker and calmer than the drawing, after a look at men in the home colors standing on it: they are lit (L3D_POP), so they stand out from a dim floor */const c1=c,d1=d;{const n=parseInt(c1.slice(1),16),L=(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255;c=L<.17?mix(c1,'#a3adbd',.5):mix(c1,'#10151c',.42)}/* a black or navy team: a lighter floor instead */d=mix(d1,c,.52);const s=mix(c,'#000000',.14);g.save();g.beginPath();g.rect(0,0,FW,10);g.clip();g.fillStyle=c;g.fillRect(0,0,FW,10);g.fillStyle=s;
  if(k===0)for(let i=-6;i<60;i+=3){g.beginPath();g.moveTo(i,10);g.lineTo(i+1.5,10);g.lineTo(i+11.5,0);g.lineTo(i+10,0);g.fill()}
  if(k===2)for(let i=-12;i<64;i+=7){g.beginPath();g.moveTo(i,10);g.lineTo(i+3.5,10);g.lineTo(i+8.5,0);g.lineTo(i+5,0);g.fill()}
  if(k===3)for(let i=-6;i<60;i+=6){g.beginPath();g.moveTo(i,10);g.lineTo(i+3,5);g.lineTo(i+6,10);g.lineTo(i+6,7);g.lineTo(i+3,2);g.lineTo(i,7);g.fill();g.beginPath();g.moveTo(i,4);g.lineTo(i+3,-1);g.lineTo(i+6,4);g.lineTo(i+6,1);g.lineTo(i+3,-4);g.lineTo(i,1);g.fill()}
  if(k===4)for(let i=0;i<22;i++)for(let j=0;j<4;j++)if((i+j)%2)g.fillRect(i*2.5,j*2.5,2.5,2.5);
  if(k===5)for(let i=0;i<14;i++)for(let j=0;j<3;j++){const x=i*4+(j%2?2:0),y=j*5;g.beginPath();g.moveTo(x,y-2.4);g.lineTo(x+1.9,y);g.lineTo(x,y+2.4);g.lineTo(x-1.9,y);g.fill()}
  g.strokeStyle=d;g.lineWidth=.42;g.strokeRect(.95,.95,FW-1.9,8.1);
  const L=[[6.6,mix(c,'#000000',.55)],[4.2,d]],n=name.length;const sc=Math.min(1.2,35/(n*17.5*6.4/18));g.translate(FW/2,5);g.globalAlpha=.9;stroke(g,name,5.4,L,sc,2.5);
  [-1,1].forEach(q=>{g.save();g.translate(q*(FW/2-4.6),0);mark(g,let_,5,d,mix('#ffffff',c,.45));g.restore()});g.restore()};
let markId='M';const mark=(g,ch,h,d,wh='#fff')=>{if(markId==='M'){stroke(g,ch,h,[[6.8,wh],[4.2,d]]);return}const H=h*.95;blob(g,markId,ch,H,6.8,wh);blob(g,markId,ch,H,4.2,d);inner(g,markId,H,wh)};
/* the logo at midfield: a thin white line, a border in the team's color, grass a little lighter inside, so men stand on grass (the owner: figures must be seen) */
const mid=(art,ch,c0)=>{const c=mix(c0,'#ffffff',.24),K=40,W=20*K,H=13,mk=()=>{const v=document.createElement('canvas');v.width=v.height=W;return v},out=mk(),g=out.getContext('2d'),lay=(L,a)=>{const v=mk(),q=v.getContext('2d');q.setTransform(K,0,0,K,W/2,W/2);for(const[w,col,cut]of L){q.globalCompositeOperation=cut?'destination-out':'source-over';blob(q,art,ch,H,w,cut?'#000':col)}if(L.some(l=>l[2])){q.globalCompositeOperation='source-over';inner(q,art,H,'#fff')}g.globalAlpha=a;g.drawImage(v,0,0)};
lay([[9.6,'#fff'],[8.6,c],[5.6,0,1]],.85);lay([[5.6,'#fff']],.16);return out};
const lum=h=>{const n=parseInt(h.slice(1),16);return(.3*(n>>16)+.59*(n>>8&255)+.11*(n&255))/255};
return{stroke,mix,pale:h=>lum(h)>.62,grassy:h=>{const n=parseInt(h.slice(1),16),r=n>>16,g=n>>8&255,b=n&255;return g>r*1.25&&g>b*1.25&&g>50},ez,mid,mark,is:a=>a==='M'||a==='ball'||a==='crest'||!!ART[a],use:a=>{markId=a},name:t=>[...t].filter(c=>c===' '||GLY[c]).join('').trim()||'HOME'};
})();
/* PPEND: the stand behind an end zone (board #683). One drawing for both engines, seen from above: s = yards outward from the end line (0 to LEN), y = yards across the field, from -M to FW+M.
   paint(px, py, o) -> a canvas, LEN*px wide and (FW+2M)*py high, the end line at its left edge. px, py = pixels a yard; o = {c, d: the home team's two colours, full: how full the seats are (.8), park: 1 = PIXEL's sand}
   PART = where the grass strip, the wall and the seats begin and end in s; rise(s) -> [x, z] stands it up for cameras that look from the side: the wall is upright, the seats climb. Quiet on purpose: everything is dark and close in tone. Standalone, no page globals. */
var PPEND=(function(){'use strict';
const FW=160/3,M=8,LEN=40,PART={grass:[0,4.6],wall:[4.6,5.8],seats:[5.8,40]};
const v3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{a=v3(a);b=v3(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')},lum=h=>{const q=v3(h);return(q[0]*.3+q[1]*.59+q[2]*.11)/255};
function paint(px,py,o){o=o||{};const wide=px/py>1.6,ROW=wide?.75:1.45;   /* PIXEL's yard is 12 pixels one way and under 5 the other: a man is a small square there too */
 const cv=document.createElement('canvas');cv.width=Math.round(LEN*px);cv.height=Math.round((FW+2*M)*py);const c=cv.getContext('2d');let sd=7;const R=()=>(sd=sd*16807%2147483647)/2147483647;
 const Y=y=>(y+M)*py,q=(s,y,ws,wy,col)=>{const a=Math.round(s*px),b=Math.round(Y(y));c.fillStyle=col;c.fillRect(a,b,Math.max(1,Math.round((s+ws)*px)-a),Math.max(1,Math.round(Y(y+wy))-b))};
 const T=lum(o.c||'#7a1522')>.62?mix(o.c,'#0b1020',.55):mix(o.c||'#7a1522','#0b1020',.32),T2=mix(o.d||'#ffc324','#0b1020',.3),all=FW+2*M;
 /* the strip behind the end line: the field's sand or a darker grass, and the white border */
 q(0,-M,4.6,all,o.park?'#8f8764':'#2a6632');for(let i=0;i<260;i++)q(R()*4.4,-M+R()*all,.18,.35,o.park?'#847c5a':'#26602e');q(0,0,.34,FW,'#eef2f0');q(4.05,-M,.55,all,'rgba(0,0,0,.28)');
 /* the wall: pads in the team's colour with a light top edge */
 q(4.6,-M,1.2,all,T);for(let y=-M;y<FW+M;y+=4.2)q(4.6,y,1.2,.22,mix(T,'#000000',.45));q(4.6,-M,.18,all,mix(T,'#000000',.35));q(5.55,-M,.25,all,mix(T,'#ffffff',.45));
 /* the seats: rows across the field, stairs between the blocks, one walkway */
 const S0='#222d42',S1='#2c3951',ST='#3b475d',CR=['#6f7d96','#4d5d7c','#8b8f9c','#5b6a52','#7a6656'].map(h=>mix(h,S0,.25)),HM=mix(T,'#ffffff',.14),H2=mix(T2,S0,.25),HR=['#3a2c24','#241d1b','#6e5236','#8a6d49','#4c3527',o.c||'#7a1522'].map(h=>mix(h,S0,.2));   /* heads from above: hair and caps */
 q(5.8,-M,LEN-5.8,all,S0);const W0=20.8,W1=22.6,stairs=[];for(let y=FW/2-5.5;y>-M-12;y-=11)stairs.unshift(y);for(let y=FW/2+5.5;y<FW+M+12;y+=11)stairs.push(y);
 for(let s=6.2;s<LEN;s+=ROW){if(s+ROW>W0&&s<W1)continue;q(s,-M,wide?.17:.42,all,S1);
  for(let y=-M+.3+(R()*.5);y<FW+M;y+=1.02){if(stairs.some(t=>y>t-1.15&&y<t+.7))continue;const r=R(),k=R(),j=(R()-.5)*.3,z=R(),b=(R()-.5)*(wide?.12:.3);if(r>(o.full||.86))continue;const col=k<.46?HM:k<.6?H2:CR[Math.floor(R()*5)],hd=HR[Math.floor(z*6)];
   if(wide){const X=Math.round((s+.3+b)*px),V=Math.round(Y(y+j));c.fillStyle=col;c.fillRect(X,V-1,4,5);c.fillRect(X+1,V-2,3,7);c.fillStyle=hd;c.fillRect(X+2,V,3,3)}
   else{const X=(s+.72+b)*px,V=Y(y+j+.4);c.fillStyle=col;c.beginPath();c.ellipse(X,V,.36*px,.5*py,0,0,7);c.fill();c.fillStyle=hd;c.beginPath();c.arc(X+.14*px,V,.25*px,0,7);c.fill()}}}
 for(const t of stairs){q(5.8,t-.55,LEN-5.8,1.1,ST);for(let s=6.2;s<LEN;s+=ROW/2)q(s,t-.55,.16,1.1,'#2f3a4e')}
 q(W0,-M,W1-W0,all,ST);q(W0,-M,.2,all,'#59667f');q(W1-.2,-M,.2,all,'#262f41');
 /* it gets darker towards the back */
 const g=c.createLinearGradient(5.8*px,0,cv.width,0);g.addColorStop(0,'rgba(8,12,24,.10)');g.addColorStop(1,'rgba(8,12,24,.62)');c.fillStyle=g;c.fillRect(5.8*px,0,cv.width,cv.height);return cv}
const rise=s=>s<=4.6?[s,0]:s<=5.8?[4.6+(s-4.6)*.05,(s-4.6)*1.25]:[4.66+(s-5.8)*.86,1.5+(s-5.8)*.5];
return{FW,M,LEN,PART,paint,rise}})();
if(typeof module!=='undefined')module.exports=PPEND;
/* PPBIG: what a field wears for a big game. Standalone, no page globals. Yards.
   badge({k:'rk'|'lg'|'po'|'fn'|'ko', t: letters, c, d, px: 1 = PIXEL's letters}) -> a 480 x 400 canvas, the mark that lies on both 25s
   strip(px, py, c, o) -> the sideline between the 25s, 50 yd wide, 6 yd deep, the field's edge on top: the coaches box solid white, then the team area in the home team's dark color. The same mirrored, so FLIP doesn't matter
   TRY = the short line of the extra point / two-point try, KICK = the kickoff X (yards from the goal line) */
var PPBIG=(function(){'use strict';
const v3=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mix=(a,b,t)=>{a=v3(a);b=v3(b);return'#'+a.map((v,i)=>Math.round(v+(b[i]-v)*t).toString(16).padStart(2,'0')).join('')},lum=h=>{const q=v3(h);return(q[0]*.3+q[1]*.59+q[2]*.11)/255};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
function star(g,x,y,r,col){g.beginPath();for(let i=0;i<10;i++){const q=i%2?r*.42:r,t=-Math.PI/2+i*Math.PI/5;g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}g.closePath();g.fillStyle=col;g.fill()}
function cup(g,x,y,s,col){g.save();g.translate(x,y);g.scale(s,s);g.fillStyle=col;g.strokeStyle=col;g.lineWidth=9;[-1,1].forEach(q=>{g.beginPath();g.ellipse(q*46,-34,24,26,0,0,7);g.stroke()});g.beginPath();g.moveTo(-50,-72);g.lineTo(50,-72);g.quadraticCurveTo(48,14,10,24);g.lineTo(10,46);g.lineTo(34,54);g.lineTo(34,72);g.lineTo(-34,72);g.lineTo(-34,54);g.lineTo(-10,46);g.lineTo(-10,24);g.quadraticCurveTo(-48,14,-50,-72);g.closePath();g.fill();g.restore()}
const PATH={rk:g=>{g.moveTo(240,14);g.lineTo(452,66);g.lineTo(452,214);g.quadraticCurveTo(440,326,240,388);g.quadraticCurveTo(40,326,28,214);g.lineTo(28,66);g.closePath()},
 lg:g=>{g.moveTo(112,30);g.lineTo(368,30);g.lineTo(464,200);g.lineTo(368,370);g.lineTo(112,370);g.lineTo(16,200);g.closePath()},
 ko:g=>{for(let i=0;i<24;i++){const q=i%2?.8:1,t=i*Math.PI/12;g.lineTo(240+Math.cos(t)*222*q,200+Math.sin(t)*192*q)}g.closePath()}};PATH.po=PATH.fn=PATH.lg;
/* the quiet mark: grass inside, so men stand on grass (as the midfield logo). White line, a border in the team's color, a see-through white sign */
function bigBadge(o){if(o.solid)return badge0(o);const cv=mk(480,400),g=cv.getContext('2d'),fin=o.k==='fn',d=o.d&&Math.abs(lum(o.d)-lum(o.c))>.12?o.d:'#ffc324',grn=h=>{const q=v3(h);return q[1]>q[0]*1.25&&q[1]>q[2]*1.25},q0=fin||grn(o.c)||lum(o.c)>.62?d:o.c,b=lum(q0)>.8?'#3a4a68':mix(q0,'#ffffff',.18),p=()=>{g.beginPath();PATH[o.k](g)};g.lineJoin='round';
 p();g.strokeStyle='rgba(255,255,255,.85)';g.lineWidth=26;g.stroke();g.save();p();g.clip();g.clearRect(0,0,480,400);p();g.fillStyle='rgba(255,255,255,.13)';g.fill();g.globalAlpha=.85;p();g.strokeStyle=b;g.lineWidth=60;g.stroke();g.restore();
 const W=mk(480,400),w=W.getContext('2d'),tx=(t,y,max,size)=>{const F=o.px?'"Press Start 2P",monospace':'"Arial Black","Atk",Arial,sans-serif',f=z=>w.font=(o.px?'':'900 ')+z+'px '+F;f(size);const l=w.measureText(t).width;if(l>max)f(size*max/l);w.textAlign='center';w.textBaseline='middle';w.fillStyle='#fff';w.fillText(t,240,y)};
 if(o.k==='rk')star(w,240,206,116,'#fff');else if(o.k==='lg')tx(o.t||'LG',206,290,170);else if(o.k==='ko')tx('KO',206,260,180);else cup(w,240,200,1.5,'#fff');g.globalAlpha=.5;g.drawImage(W,0,0);return cv}
function badge0(o){if(o.k==='fn'){const w=o.d&&Math.abs(lum(o.d)-lum(o.c))>.2?o.d:'#ffc324';o=Object.assign({},o,{c:w,d:o.c})}const cv=mk(480,400),g=cv.getContext('2d'),d=o.d&&Math.abs(lum(o.d)-lum(o.c))>.2?o.d:lum(o.c)>.55?'#101018':'#ffffff',p=()=>{g.beginPath();PATH[o.k](g)},ink=lum(o.c)>.62?'#101018':'#ffffff';g.lineJoin='round';
 p();g.strokeStyle='#ffffff';g.lineWidth=26;g.stroke();p();g.fillStyle=o.c;g.fill();g.save();p();g.clip();g.fillStyle=mix(o.c,'#000000',.28);g.beginPath();g.moveTo(0,400);g.lineTo(480,60);g.lineTo(480,400);g.fill();g.restore();
 g.save();p();g.clip();p();g.strokeStyle=d;g.lineWidth=22;g.stroke();g.restore();
 const F=o.px?'"Press Start 2P",monospace':'"Arial Black","Atk",Arial,sans-serif',tx=(t,y,max,size)=>{g.font=(o.px?'':'900 ')+size+'px '+F;const w=g.measureText(t).width;if(w>max){size*=max/w;g.font=(o.px?'':'900 ')+size+'px '+F}g.textAlign='center';g.textBaseline='middle';g.lineWidth=size*.16;g.strokeStyle='rgba(8,10,18,.75)';g.strokeText(t,240,y);g.fillStyle=ink;g.fillText(t,240,y)};
 if(o.k==='rk')star(g,240,206,138,d);
 else if(o.k==='lg')tx(o.t||'LG',206,330,190);
 else if(o.k==='ko')tx('KO',206,300,200);
 else if(o.k==='po')cup(g,240,200,1.75,d);
 else cup(g,240,200,1.75,d);
 return cv}
function bigStrip(px,py,c,o){o=o||{};const D=o.depth||[2.8,6],cv=mk(Math.round(50*px),Math.round(D[1]*py)),g=cv.getContext('2d'),T=lum(c)>.62?mix(c,'#20302a',.5):mix(c,'#20302a',.42),e=Math.max(1,Math.round(.35*px));
 g.fillStyle=T;g.fillRect(0,0,cv.width,cv.height);g.fillStyle='#ffffff';g.fillRect(0,0,cv.width,Math.max(2,Math.round(D[0]*py)));g.fillRect(0,0,e,cv.height);g.fillRect(cv.width-e,0,e,cv.height);return cv}
/* the dotted line around the field: [x0, y0, x1, y1] in yards, x 0..120, y 0..FW. e = beyond the end lines, a = beside the field, b = around the coaches box and team area (25 to 25); L, V = how long a dash is along and across the field: on PIXEL's squashed field V is longer, so they look the same. Every side begins and ends with a dash: the corners meet */
function bigDots(e,a,b,L,V){L=L||.9;V=V||L;const FW=160/3,o=[],run=(x0,y0,x1,y1)=>{const l=Math.hypot(x1-x0,y1-y0),D=x0===x1?V:L,n=Math.max(0,Math.round((l/D-1)/2)),k=l/(2*n+1);for(let i=0;i<=n;i++){const p=2*i*k/l,q=(2*i+1)*k/l;o.push([x0+(x1-x0)*p,y0+(y1-y0)*p,x0+(x1-x0)*q,y0+(y1-y0)*q])}};
 [[0,-1],[FW,1]].forEach(([Y,s])=>{if(b===a)run(-e,Y+s*a,120+e,Y+s*a);else{run(-e,Y+s*a,34,Y+s*a);run(86,Y+s*a,120+e,Y+s*a);run(34,Y+s*a,34,Y+s*b);run(86,Y+s*a,86,Y+s*b);run(34,Y+s*b,86,Y+s*b)}});[-e,120+e].forEach(x=>run(x,-a,x,FW+a));return o}
return{badge:bigBadge,strip:bigStrip,dots:bigDots,TRY:2,KICK:35}})();
if(typeof module!=='undefined')module.exports=PPBIG;
/* ppdd.js - Art's down and distance (#788): PPDD(text, colour, unused, 'l' | 'r', edge) -> a canvas 150 px high: the words and a chevron arrow the way he drives */
var PPDD=function(t,c,d,dir,ew){const H=150,v=document.createElement('canvas'),g=v.getContext('2d'),F='italic 900 104px "Arial Black","Atk",Arial,sans-serif',P=18,A=dir?168:0,Q=dir?26:0;g.font=F;const w=Math.ceil(g.measureText(t).width),W=w+A+Q+P*2;v.width=W;v.height=H;g.font=F;g.textBaseline='middle';g.lineJoin='round';const tx=P+(dir==='r'?0:A+Q),y=H/2+6;const L_=parseInt(c.slice(1),16),lt=(.3*(L_>>16)+.59*(L_>>8&255)+.11*(L_&255))>150;g.strokeStyle=lt?'rgba(12,24,16,.85)':'rgba(255,255,255,.8)';g.lineWidth=(ew||9)+8;g.fillStyle=c;const bd=f=>{f();const o=g.strokeStyle,l=g.lineWidth;g.strokeStyle=c;g.lineWidth=8;f();g.strokeStyle=o;g.lineWidth=l};const ar=()=>{if(!dir)return;g.save();g.translate(dir==='r'?P+w+Q:P+A,H/2);if(dir==='l')g.scale(-1,1);const ch=(x,t,o)=>{g.beginPath();[[x,-46],[x+t,-46],[x+t+48,0],[x+t,46],[x,46],[x+48,0]].forEach((p,i)=>i?g.lineTo(p[0],p[1]):g.moveTo(p[0],p[1]));g.closePath();if(o){g.lineWidth=5;g.stroke()}else{g.lineWidth=12;g.stroke();g.fill()}};g.lineJoin='miter';ch(4,38);ch(64,9,1);ch(100,9,1);g.restore()};ar();bd(()=>g.strokeText(t,tx,y));g.fillText(t,tx,y);return v};
if(typeof module!=='undefined')module.exports=PPDD;
/* L3D 1.94 (#792, owner: 'why separate fields? seems redundant'): PPFIELD, ONE LIST of what is painted on the grass, for the three painters: s = small players, SIDE and BEHIND (spriteview.js drawField), p = small players, PIXEL VIEW (spriteview.js paintField),
   d = 3D (view3d.js paintField). Field yards: x 0 to 120 (goal lines on 10 and 110), y 0 to FW. Made once, when the file loads.
   A NEW MARKING: one entry in MARKS, { id, seg: [[x0, y0, x1, y1], ...] }; without s, p or d all three draw it like a hash mark. An entry's own column says how thick, and where that painter needs its own shape:
     s: { k: share of the usual line } or { min, div: at least min px, else height / div }, seg       p: { px: [[x, y, w, h]] in PIXEL's own pixels, a: how white } or { min, div, seg }       d: { w: yards wide, seg }; off = not in the field's picture there
   The special drawings (end zones, logos, coaches box, down and distance) are fieldart.js, bigfield.js and ppdd.js; here is only where they lie. */
var PPFIELD = (function () {
  const FL = 120, FW = 53.3, C = FW / 2, H = 3.08, PPY = 12, ROWS = 258;      /* FW: the engine's FIELD_W */
  /* the grass, light band first (from 10 yards on, every 5): the small players' two greens (#788). d: the same two before 3D's light falls on them */
  const COL = { s: { g: ['#2f8a3a', '#2b8035'], line: 'rgba(255,255,255,0.9)', num: 'rgba(255,255,255,0.85)', out: '#245f2c' }, p: { g: ['#2f8a3a', '#2b8035'], line: [255, 255, 255], num: 0.82, out: '#2a6632' }, d: { g: ['#34a344', '#2f983e'], line: '#f4f7f2', num: 'rgba(255,255,255,.92)', ez: '#2f7f3a' } };
  const each = function (a, b, s, f) { const L = []; for (let x = a; x <= b; x += s) { const q = f(x); if (q) q.forEach(function (r) { L.push(r); }); } return L; }, across = function (a, b, s) { return each(a, b, s, function (x) { return [[x, 0, x, FW]]; }); };
  const px = function (a, b, s, f) { return each(a, b, s, function (yd) { return f(yd, yd * PPY); }); };      /* yd: PIXEL's yard, 0 = the left goal line */
  const cross = function (x, w, h) { return [[x - w, C - h, x + w, C + h], [x - w, C + h, x + w, C - h]]; }, both = function (yd, f) { return f(10 + yd).concat(f(110 - yd)); };
  const TRY = PPBIG.TRY, KICK = PPBIG.KICK, hash = each(11, 109, 1, function (x) { return x % 5 ? [1, C - H, C + H, FW - 1].map(function (y) { return [x, y - 0.35, x, y + 0.35]; }) : null; }), hr = [C - H, C + H].map(function (y) { return Math.round(y * ROWS / FW) - 4; });
  const MARKS = [
    { id: 'tens', seg: across(10, 110, 10), s: { k: 1.2 }, p: { px: px(0, 100, 10, function (y, x) { return [[x - 1, 0, 2, ROWS]]; }), a: 0.7 }, d: { w: 0.17 } },
    { id: 'fives', seg: across(15, 105, 10), s: { k: 0.8 }, p: { px: px(5, 95, 10, function (y, x) { return [[x - 1, 0, 2, ROWS]]; }), a: 0.64 }, d: { w: 0.17 } },
    { id: 'sidelines', seg: [[0, 0, FL, 0], [0, FW, FL, FW]], s: { k: 1.6 }, p: { px: [[-10 * PPY, 0, FL * PPY, 3], [-10 * PPY, ROWS - 3, FL * PPY, 3]], a: 1, top: 1 }, d: { w: 0.3, seg: [[0, 0.15, FL, 0.15], [0, FW - 0.15, FL, FW - 0.15]] } },
    { id: 'endlines', seg: [[0, 0, 0, FW], [FL, 0, FL, FW]], s: { k: 1 }, p: { off: 1 }, d: { w: 0.3, seg: [[0.15, 0, 0.15, FW], [FL - 0.15, 0, FL - 0.15, FW]] } },
    { id: 'hash', seg: hash, s: { k: 0.6 }, p: { px: px(1, 99, 1, function (y, x) { return hr.map(function (r) { return [x - 1, r, 2, 8]; }); }), a: 0.78 }, d: { w: 0.14 } },      /* PIXEL VIEW has one on every yard */
    { id: 'ticks', seg: [], p: { px: px(1, 99, 1, function (y, x) { const l = y % 5 ? 5 : 9; return [[x - 1, 0, 2, l], [x - 1, ROWS - l, 2, l]]; }), a: 0.7 } },      /* the sidelines' marks in PIXEL VIEW; elsewhere they are among the hash marks */
    { id: 'try', seg: both(TRY, function (x) { return [[x, C - 0.8, x, C + 0.8]]; }), s: { min: 1, div: 260 }, p: { min: 2, div: 170, seg: both(TRY, function (x) { return [[x, C - 1.25, x, C + 1.25]]; }) }, d: { w: 0.24 } },
    { id: 'kick', seg: both(KICK, function (x) { return cross(x, 0.8, 0.8); }), s: { min: 1, div: 300 }, p: { min: 1.6, div: 220, seg: both(KICK, function (x) { return cross(x, 0.5, 1.25); }) }, d: { w: 0.2 } },
    { id: 'goals', seg: across(10, 110, 100), s: { off: 1 }, p: { px: [[-2, 0, 4, ROWS], [100 * PPY - 2, 0, 4, ROWS]], a: 1, top: 1 }, d: { w: 0.26 } },      /* from the side and from behind the goal lines are as thick as the tens */
    { id: 'dots', seg: PPBIG.dots(3, 2.8, 5.6), s: { min: 1.2, div: 260 }, p: { min: 1.5, div: 230, seg: PPBIG.dots(3, 2.3, 2.3, 0.9, 0.9 * PPY * FW / ROWS), live: 1 }, d: { off: 1, w: 0.22, seg: PPBIG.dots(3, 2.9, 9.3) } }      /* round the field, so outside its picture: PIXEL VIEW draws it on the screen, 3D in the stadium */
  ];
  const DEF = { s: { k: 0.6 }, p: { min: 1.6, div: 220 }, d: { w: 0.14 } }, L = { s: [], p: [], d: [] }, by = {};
  ['s', 'p', 'd'].forEach(function (k) { by[k] = {}; MARKS.forEach(function (m) { const o = Object.assign({ id: m.id, a: 0.78 }, m[k] || DEF[k]); o.seg = o.seg || m.seg; by[k][m.id] = o; if (!o.off && !o.live && (o.px || o.seg.length)) L[k].push(o); }); });
  L.p.sort(function (a, b) { return (a.top || 0) - (b.top || 0); });      /* the solid lines over the others */
  /* the numbers: t = the two digits, to = where the arrow points (-1 = toward x 0, 0 = none on the 50); IN = the row's middle, yards from its sideline, CAP = how tall */
  const NUMS = [], NUM = { IN: 11.79, CAP: 2 }; for (let x = 20; x <= 100; x += 10) NUMS.push({ x: x, t: String(x <= 60 ? x - 10 : 110 - x), to: x < 60 ? -1 : x > 60 ? 1 : 0 });
  const BANDS = []; for (let x = 10; x < 110; x += 5) BANDS.push({ x: x, i: (x / 5) % 2 });
  /* the big game's logo on both 25s, and where the down and distance lies: behind the line, between the hash marks and the numbers; on the other side when a logo is there */
  const BIG = [{ x: 35, s: -1 }, { x: 85, s: 1 }], DD = { U: 0.0128, H: 1.55, IN: 17.6 };
  function ddAt(los, w, left, big) { const x = Math.max(los - 1.2 - w / 2, 10.7 + w / 2), near = BIG.find(function (b) { return big && Math.abs(x - b.x) < 9; }); return { x: x, y: (near ? near.s < 0 : !left) ? FW - DD.IN : DD.IN }; }
  return { COL: COL, MARKS: MARKS, L: L, by: by, NUMS: NUMS, NUM: NUM, BANDS: BANDS, BIG: BIG, DD: DD, ddAt: ddAt };
})();
if (typeof module !== 'undefined') module.exports = PPFIELD;
/* spriteview.js - L3D 1.42 (#393): LOOK: SPRITES. PPNEW.spriteView(canvas, overlay, opts): the same calls as PPNEW.view (prepare, show, draw, camera, flip, flipped,
   resize, pause, hurry, walking, project, aimDir, tags, tagAt, cam, dispose, memory), drawn on a plain 2D canvas: no WebGL, no three.js, no 3D models.
   The camera is the 3D look's own lens (lens3d.js, ppLens), so SIDE and BEHIND watch from the same places in both LOOKs; the tags, eye, aim and routes are
   marks3d.js, shared with the 3D view. Between plays it draws PPNEW.between's state (pack 16): the engine moves the men; no line-up code here.
   The men are CLASSIC's figures (PPSPR, the game's sprites.js) when that is loaded; until then a plain stand-in figure through the same call.
   canvas: a 2D canvas for the field and the men; overlay: a 2D canvas over it for the marks (it may be the same canvas). Both the same pixel size. */
(function () {
  const G = typeof window !== 'undefined' ? window : globalThis, PP = G.PPNEW = G.PPNEW || {};
  const SPR = { H: 2.0, LOS: '#4df0ff', FD: '#ffd400',      /* L3D 1.60 (#501): PIXEL's line colours */
    GRASS: PPFIELD.COL.s.g[0], GRASS2: PPFIELD.COL.s.g[1], LINE: PPFIELD.COL.s.line, NUM: PPFIELD.COL.s.num, NEAR: 0.6, RMAX: 10,
    MAN: { behind: 1.4, side: 1.45, classic: 1 } };      /* L3D 1.84 (#696, owner, Dec 29: 'switch back to the smaller sprites'): PIXEL VIEW 1.25 to 1, exactly PIXEL's size */      /* 1.67 (#577): about as tall as the 3D men in every camera */      /* L3D 1.61 (#533): the men (and the ball in their hands) drawn this much bigger than life in each camera; from the side they were about 18 px tall on a phone */      /* a man is about 2 yd tall; line colours as the 3D look's */
  if (!PP.viewOptions) PP.viewOptions = function () { return ppCamOptions(); };      /* L3D 1.55 (#477): the view's rows for the game's SETTINGS list; PPNEW.options() can add them to its own */
  PP.spriteView = function (canvas, overlay, opts) {
    opts = opts || {}; const teams = opts.teams || { off: TEAM_A, def: TEAM_B };
    { const oo = opts.opts || opts, has = opts.camTune !== undefined || Object.keys(oo).some(function (k) { return /^cam[._]/.test(k); }); if (has) try { ppCamTune(opts.camTune !== undefined ? opts.camTune : ppCamFromOpts(oo)); } catch (e) {} }      /* L3D 1.55 (#475, #477): the camera style and dials from the game's saved options */
    const FW = CFG.FIELD_W, FL = CFG.FIELD_LEN;
    let ctx = canvas.getContext('2d'), octx = overlay && overlay !== canvas ? overlay.getContext('2d') : ctx;
    const S = { camView: opts.cam === 'side' || opts.cam === 'classic' ? opts.cam : 'behind', qb: opts.cam === 'qb', flip: !!opts.flip };
    const uni = { off: uniformOf(teams.off), def: uniformOf(teams.def) };
    if (ppClash(uni.off.jersey, uni.def.jersey)) uni.def = { jersey: '#f1f1ee', trim: teams.def.lk.c, helmet: shadeHex(teams.def.lk.c, 0.75), pants: '#e6e6e2', skin: uni.def.skin, away: true };
    let state = null, events = [], marks = {}, paused = false, gone = false, lastT = 0, mem = {}, lastState = null, tagScr = [], btwOn = false, camNow = null;
    const ev = { throwT: null, throwD: undefined, batT: null, lastThrow: null, pickT: null, miss: {} };
    function readEvents() {
      ev.throwT = null; ev.batT = null; ev.lastThrow = null; ev.pickT = null; ev.miss = {};
      for (let i = 0; i < events.length; i++) { const e = events[i]; if (!e) continue; if (e.type === 'THROW') { ev.throwT = e.t; ev.lastThrow = { x: e.x, y: e.y, bullet: e.kind === 'bullet' }; } if (e.type === 'BATTED') ev.batT = e.t; if (e.type === 'INTERCEPTION') ev.pickT = e.t; if (e.type === 'MISSED_TACKLE' && e.defender !== undefined) ev.miss[e.defender] = e.t; }
      ev.throwD = ev.throwT === null ? undefined : (ev.batT !== null && Math.abs(ev.batT - ev.throwT) < 0.1 ? 0.04 : 0.26);
    }
    /* ---- the camera: the shared lens, then a plain perspective projection ---- */
    function W() { return canvas.width; } function H() { return canvas.height; }
    let SPOT = null, FIN = null, finSt = null;
    function lens(dt, fresh) {
      if (FIN) { if (finSt && finSt !== state && state && state.phase === 'pre') FIN = finSt = null; else finSt = state; } else finSt = null;
      if (!state || (!FIN && state.phase === 'between' && !(S.camView === 'behind' && state.players.some(function (p) { return p.side === 'off' && p.pos === 'QB' && (p.btw === 'walk' || p.btw === 'set'); })))) return camNow;      /* L3D 1.69 (#590): in BEHIND it sets off with the QB once he walks to the next line-up; it stood still, so he walked down to the bottom edge and there was no room to drag back */
      if (state.phase === 'between' && state.cut) { mem = {}; fresh = true; }      /* hurried there (QUICK, a tap): the camera is there at once too */      /* between plays the camera stays where the play left it (as the 3D look's does on the dead play) */
      let r = ppLens(state, mem, dt, { wide: !!S.wide, view: S.camView === 'side' ? 'tv' : S.camView === 'classic' ? 'classic' : 'behind', phone: false, flip: S.flip, uz: 1, aspect: W() / Math.max(1, H()), hpx: (overlay && overlay.clientHeight) || (canvas.clientHeight) || 0, qb: !!S.qb, clutch: !!marks.clutch, busy: !!(marks.holding || marks.aim || marks.pullFrom), fresh: !!fresh, ev: ev, lastThrow: ev.lastThrow });
      if (!r) return camNow; if (!(state.__ang && state.__ang !== 'game')) r = ppEyesLens(state, mem, dt, { fresh: !!fresh, aspect: r.aspect, busy: !!(marks.holding || marks.aim || marks.pullFrom), lastThrow: ev.lastThrow }, r);      /* 2.13 (#875) */ if (SPOT) r = ppSpotFit(SPOT, state, r); if (FIN) r = ppFinalLens(FIN, r, S.camView === 'side' ? 'tv' : S.camView);
      const px = r.pos[0], py = -r.pos[1], pz = r.pos[2], fx0 = r.look[0] - px, fy0 = -r.look[1] - py, fz0 = r.look[2] - pz, fl = Math.hypot(fx0, fy0, fz0) || 1;      /* in the 3D look's world (y mirrored), so the picture is the same */
      const fx = fx0 / fl, fy = fy0 / fl, fz = fz0 / fl;
      let rx = fy * 1 - fz * 0, ry = fz * 0 - fx * 1, rz = 0; const rl = Math.hypot(rx, ry, rz) || 1; rx /= rl; ry /= rl;      /* right = forward x up (z up) */
      const ux = ry * fz - rz * fy, uy = rz * fx - rx * fz, uz = rx * fy - ry * fx;
      camNow = { p: [px, py, pz], f: [fx, fy, fz], r: [rx, ry, rz], u: [ux, uy, uz], t: Math.tan(r.fov * Math.PI / 360) / (r.zoom || 1), a: r.aspect, fish: r.fish || null, hideQb: r.hideQb || null, soft: r.soft || 0, mini: r.mini || null, at: r.at || null, sd: r.sd || null, nearOff: r.hideNear || 0 };
      return camNow;
    }
    /* SIM yards (y as the sim's) go into the 3D look's world (V: y -> -y) before projecting */
    function cam3(x, y, z) { const c = camNow, dx = x - c.p[0], dy = -y - c.p[1], dz = (z || 0) - c.p[2]; return [dx * c.r[0] + dy * c.r[1] + dz * c.r[2], dx * c.u[0] + dy * c.u[1] + dz * c.u[2], dx * c.f[0] + dy * c.f[1] + dz * c.f[2]]; }
    const shk = { x: 0, y: 0 }, shkM = {}, liftM = {};      /* L3D 1.61 (#535): the hit's shake, as a share of the picture */
    function toScr(q, w, h) { const c = camNow; if (c.fish) { const k = ppFish(c.fish, q[0] / (q[2] * c.t * c.a), q[1] / (q[2] * c.t)); return { x: ((k[0] + 1) / 2 + shk.x) * w, y: ((1 - k[1]) / 2 + shk.y) * h }; } return { x: ((q[0] / (q[2] * c.t * c.a) + 1) / 2 + shk.x) * w, y: ((1 - q[1] / (q[2] * c.t)) / 2 + shk.y) * h }; }
    function scr(x, y, z, w, h) { if (!camNow) return { x: 0, y: 0, hide: true }; const q = cam3(x, y, z); if (q[2] < SPR.NEAR) return { x: 0, y: 0, hide: true }; const p = toScr(q, w || W(), h || H()); p.hide = false; return p; }
    function OW() { return overlay && overlay !== canvas ? overlay.width : W(); } function OH() { return overlay && overlay !== canvas ? overlay.height : H(); }
    function scrO(x, y, z) { return scr(x, y, z, OW(), OH()); }      /* in the overlay's pixels: what the host and PPNEW.touch work in */
    function yardPx(x, y, z) { const a = scr(x, y, z), b = scr(x, y, (z || 0) + 1); return a.hide || b.hide ? 0 : Math.abs(a.y - b.y); }      /* pixels a yard of height at that spot */
    function clipPoly(pts) { const NG = camNow && camNow.fish ? 0.03 : SPR.NEAR;      /* L3D 1.99 (#818): the grass was cut .6 yd before the lens; a very wide lens low down showed that as dark slivers */
      if (camNow && camNow.fish) { const P2 = []; pts.forEach(function (p, i) { const o = pts[(i + 1) % pts.length], n = Math.min(60, Math.ceil(Math.hypot(o[0] - p[0], o[1] - p[1]) / 1)) || 1; for (let j = 0; j < n; j++) P2.push([p[0] + (o[0] - p[0]) * j / n, p[1] + (o[1] - p[1]) * j / n, (p[2] || 0) + ((o[2] || 0) - (p[2] || 0)) * j / n]); }); pts = P2; }      /* camera-space polygon clipped to the near plane, then projected */
      const Q = pts.map(function (p) { return cam3(p[0], p[1], p[2] || 0); }), out = [];
      for (let i = 0; i < Q.length; i++) { const a = Q[i], b = Q[(i + 1) % Q.length], ai = a[2] >= NG, bi = b[2] >= NG;
        if (ai) out.push(a); if (ai !== bi) { const k = (NG - a[2]) / (b[2] - a[2]); out.push([a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, NG]); } }
      if (NG < 0.1) for (let i = out.length - 1; i >= 0; i--) { const a = out[i], b = out[(i + 1) % out.length]; if (a[2] !== NG || b[2] !== NG || Math.abs(a[0] - b[0]) < 0.05) continue; const s0 = Math.asinh(a[0] * 8), s1 = Math.asinh(b[0] * 8), I = []; for (let j = 1; j < 24; j++) { const x = Math.sinh(s0 + (s1 - s0) * j / 24) / 8, k = (x - a[0]) / (b[0] - a[0]); I.push([x, a[1] + (b[1] - a[1]) * k, NG]); } out.splice.apply(out, [i + 1, 0].concat(I)); }      /* the edge cut right before the lens is a wide bow in the bent picture, not a straight line */
      return out.map(function (q) { return toScr(q, W(), H()); });
    }
    function fillPoly(pts, col) { const P = clipPoly(pts); if (P.length < 3) return; ctx.beginPath(); ctx.moveTo(P[0].x, P[0].y); for (let i = 1; i < P.length; i++) ctx.lineTo(P[i].x, P[i].y); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); }
    function fishLn(x1, y1, x2, y2) { const n = Math.min(24, Math.ceil(Math.hypot(x2 - x1, y2 - y1) / 2)) || 1; let on = false; for (let j = 0; j <= n; j++) { const c = cam3(x1 + (x2 - x1) * j / n, y1 + (y2 - y1) * j / n, 0); if (c[2] < SPR.NEAR) { on = false; continue; } const p = toScr(c, W(), H()); if (on) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); on = true; } }
    function line(x1, y1, x2, y2, col, w, dash) { if (camNow && camNow.fish) { ctx.beginPath(); fishLn(x1, y1, x2, y2); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); return; } const P = clipPoly([[x1, y1, 0], [x2, y2, 0]]); if (P.length < 2) return; ctx.beginPath(); ctx.moveTo(P[0].x, P[0].y); ctx.lineTo(P[1].x, P[1].y); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash(dash || []); ctx.stroke(); ctx.setLineDash([]); }
    /* L3D 1.77 (#644): many lines of one colour and width in ONE path (the hash marks were 320 strokes a frame); a line wholly outside the picture is left out */
    function lines(L, col, w) {
      if (camNow && camNow.fish) { ctx.beginPath(); L.forEach(function (q) { fishLn(q[0], q[1], q[2], q[3]); }); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash([]); ctx.stroke(); return; }
      const cw = W(), ch = H(); ctx.beginPath(); let n = 0;
      for (let i = 0; i < L.length; i++) { const q = L[i], a = cam3(q[0], q[1], 0), b = cam3(q[2], q[3], 0); let p, r; if (a[2] < SPR.NEAR && b[2] < SPR.NEAR) continue;
        if (a[2] < SPR.NEAR || b[2] < SPR.NEAR) { const P = clipPoly([[q[0], q[1], 0], [q[2], q[3], 0]]); if (P.length < 2) continue; p = P[0]; r = P[1]; } else { p = toScr(a, cw, ch); r = toScr(b, cw, ch); }
        if (Math.max(p.x, r.x) < -9 || Math.min(p.x, r.x) > cw + 9 || Math.max(p.y, r.y) < -9 || Math.min(p.y, r.y) > ch + 9) continue; ctx.moveTo(p.x, p.y); ctx.lineTo(r.x, r.y); n++; }
      if (n) { ctx.strokeStyle = col; ctx.lineWidth = w; ctx.setLineDash([]); ctx.stroke(); }
    }
    /* ---- the field ---- */
    /* L3D 1.76 (#640): Art's end zones and the home team's logo at midfield, the drawings of the 3D look (fieldart.js). The game hands in opts.field, always the home team's:
       { logo, letter, ez: 0 to 5, mid }, as for the 3D view. Each is painted once, flat, at PXY pixels a yard, and laid on the grass as a grid of small pieces.
       The logo is painted together with the grass under it, so the pieces can overlap without a seam showing. */
    const HM = ppHome(teams.off, teams.def), HF = opts.field || HM.field || {}, HN = FART.name(String(HM.nm || '').toUpperCase().trim().split(/\s+/).slice(-1)[0]), HL = FART.name(String(HF.letter || HM.nm || HN).toUpperCase())[0], HI = FART.is(HF.logo) ? HF.logo : 'M', HC = HM.lk.c, HD = HM.lk.d === HC ? '#ffffff' : HM.lk.d;
    const PXY = 24, MXY = 36, LW = 20, ART = { ez: null, mid: null, key: '' };
    function halves(im) { const L = [im]; while (L.length < 4) { const p = L[L.length - 1], c = document.createElement('canvas'); c.width = p.width >> 1; c.height = p.height >> 1; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.drawImage(p, 0, 0, c.width, c.height); L.push(c); } return L; }      /* the picture and three smaller copies: the far ones neither flicker nor cost much */
    /* SPEED LOOP: Safari pays a lot for every piece it has to cut out of a picture, and at resolution 2 there were 500 to 900 a frame (end zones, logo, stands). Now 1) a piece is laid down by its middle, not by one
       corner, so it fits about four times as well and may be larger before it is split (B), 2) the pieces are cut once and kept: the grid only has 1, 2, 4, 8 ... steps, so the same pieces come back while the camera moves. Measured with both together on two iPads, see SPEED LOOP's doc.
       Don't fill them as a pattern instead: 60 on the newer one, but 1.5 on the old one. CUT.ON: false = as before */
    const CUT = { ON: true, B: 2, KEEP: 4, m: new WeakMap() };
    function cutGrid(n, max) { let k = 1; while (k < n) k *= 2; return Math.min(k, Math.max(n, max)); }
    function cutPieces(im, N, M) {      /* the pieces of one picture for one grid; the KEEP newest grids stay */
      let G2 = CUT.m.get(im); if (!G2) CUT.m.set(im, G2 = []); const key = N * 1000 + M; for (let i = 0; i < G2.length; i++) if (G2[i].k === key) return G2[i].p; if (G2.length >= CUT.KEEP) G2.shift(); const g = { k: key, p: [] }; G2.push(g); return g.p; }
    function cutPiece(P2, q, im, x, y, w, h) { let c = P2[q]; if (!c) { c = P2[q] = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); c.getContext('2d').drawImage(im, x, y, w, h, 0, 0, w, h); } return c; }
    function lay(L, F, N0, M0) {      /* the picture over the patch of grass F(u, v), u across it and v down it, both 0 to 1; at most N0 x M0 pieces, fewer when it is far off or flat */
      const w = ctx.canvas.width, h = ctx.canvas.height, hyp = function (a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }, p00 = F(0, 0), p10 = F(1, 0), p01 = F(0, 1), p11 = F(1, 1), pm = F(0.5, 0), pn = F(0.5, 1), pl = F(0, 0.5), pr = F(1, 0.5); let N = N0, M = M0, im = L[0]; if (p00.hide && p10.hide && p01.hide && p11.hide) return;
      if (![p00, p10, p01, p11, pm, pn, pl, pr].some(function (q) { return q.hide; })) {
        const X = [p00.x, p10.x, p01.x, p11.x], Y = [p00.y, p10.y, p01.y, p11.y]; if (Math.max.apply(0, X) < 0 || Math.min.apply(0, X) > w || Math.max.apply(0, Y) < 0 || Math.min.apply(0, Y) > h) return;
        const off = function (a, b, m) { return Math.hypot((a.x + b.x) / 2 - m.x, (a.y + b.y) / 2 - m.y); }, tw = Math.hypot(p00.x + p11.x - p10.x - p01.x, p00.y + p11.y - p10.y - p01.y), be = CUT.ON ? CUT.B : 1;      /* how far it bends along u, along v, and twists, in pixels */
        N = Math.max(1, Math.ceil(Math.sqrt(Math.max(off(p00, p10, pm), off(p01, p11, pn)) / (0.4 * be)))); M = Math.max(1, Math.ceil(Math.sqrt(Math.max(off(p00, p01, pl), off(p10, p11, pr)) / (0.4 * be))));
        while (N * M < tw / (0.9 * be * be) && (N < N0 || M < M0)) { if (N < N0 && (N / N0 <= M / M0 || M >= M0)) N++; else M++; } N = Math.min(N, N0); M = Math.min(M, M0);
        const across = Math.max(hyp(p00, p10), hyp(p01, p11)); for (let i = 1; i < L.length && L[i].width >= across * 0.8; i++) im = L[i]; }
      if (CUT.ON) { N = cutGrid(N, N0); M = cutGrid(M, M0); } const sw = im.width / N, sh = im.height / M, P = [], P2 = CUT.ON ? cutPieces(im, N, M) : null; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) P.push(F(i / N, j / M));
      ctx.save(); ctx.imageSmoothingEnabled = true;
      for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const q = j * (N + 1) + i, a = P[q], b = P[q + 1], c = P[q + N + 1], d = P[q + N + 2]; if (a.hide || b.hide || c.hide || d.hide) continue;
        if (Math.max(a.x, b.x, c.x, d.x) < 0 || Math.min(a.x, b.x, c.x, d.x) > w || Math.max(a.y, b.y, c.y, d.y) < 0 || Math.min(a.y, b.y, c.y, d.y) > h) continue;
        const ww = Math.min(sw * 1.06, im.width - i * sw), hh = Math.min(sh * 1.06, im.height - j * sh);
        if (P2) { const ux = (b.x - a.x + d.x - c.x) / 2, uy = (b.y - a.y + d.y - c.y) / 2, vx = (c.x - a.x + d.x - b.x) / 2, vy = (c.y - a.y + d.y - b.y) / 2; ctx.setTransform(ux / sw, uy / sw, vx / sh, vy / sh, (a.x + b.x + c.x + d.x) / 4 - (ux + vx) / 2, (a.y + b.y + c.y + d.y) / 4 - (uy + vy) / 2); }
        else ctx.setTransform((b.x - a.x) / sw, (b.y - a.y) / sw, (c.x - a.x) / sh, (c.y - a.y) / sh, a.x, a.y); if (P2) ctx.drawImage(cutPiece(P2, j * N + i, im, i * sw, j * sh, ww, hh), 0, 0); else ctx.drawImage(im, i * sw, j * sh, ww, hh, 0, 0, ww, hh); }
      ctx.restore();
    }
    function onGrass(x, y) { return scr(x, y, 0); }
    function drawEz(at) {      /* at(x, y): where that yard lies on the screen */
      if (!camNow || HF.ez === 6) return;
      if (!ART.ez) { const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(FW * PXY); c.height = 10 * PXY; g.setTransform(PXY, 0, 0, PXY, 0, 0); FART.use(HI); FART.ez(g, HF.ez >= 0 && HF.ez < 7 ? HF.ez | 0 : 1, HC, HD, HN, HL); ART.ez = halves(c); }
      [[120, -1], [0, 1]].forEach(function (E) { lay(ART.ez, function (u, v) { return at(E[0] + E[1] * v * 10, E[1] < 0 ? u * FW : (1 - u) * FW); }, 40, 6); });
    }
    /* L3D 1.83 (#683): Art's stands behind both end zones (endstand.js, PPEND): painted once in the home team's colors, laid flat in PIXEL VIEW, stood up (grass, wall, seats) in SIDE and BEHIND.
       Not drawn: the one the camera itself stands in (BEHIND, near its own goal line) */
    const ES = { PX: 14, DARK: '#10182a' };
    /* L3D 1.89 (#778, owner's yes): PIXEL VIEW on a tall screen had plain dark strips above and below the field: the same stands along both sidelines, as Art's stadium for PIXEL (stadSide in his trial). The picture is turned and mirrored in turn, in PIXEL's own
       pixels (12 a yard along the field, 4.84 across), so the heads are round. GR = the grass between the sideline and the wall, Q = pixels a yard of the picture */
    const SS = { GR: 20, Q: 7, CUT: 4.1, im: null };
    /* L3D 2.00 (#818): from low on the sideline you look across the field: Art's stands (PPEND) stand there too, as at the ends, one after the other and every second one mirrored */
    function sideCrowd() {
      if (typeof PPEND === 'undefined' || !ES.N) return; const near = -camNow.p[1] > FW / 2, y0 = near ? 0 : FW, d = near ? -1 : 1, T = FW + 2 * PPEND.M, c = camNow.p[0] + camNow.f[0] * 60, i0 = Math.floor((c - 95) / T), i1 = Math.ceil((c + 95) / T);
      for (let i = i0; i < i1; i++) ES.N.forEach(function (p) { lay(p.L, function (u, v) { const q = PPEND.rise(p.a[0] + (p.a[1] - p.a[0]) * v); return scr((i + (i & 1 ? 1 - u : u)) * T, y0 + d * q[0], q[1]); }, 12, 6); });
    }
    function sideStands(P, cw, ch) {      /* P(x, y) = where that yard lies; true if any of it is in the picture */
      const px = SS.Q; if (!SS.im) { const im = PPEND.paint(px, px, { c: HC, d: HD }), c = document.createElement('canvas'), cut = Math.round(SS.CUT * px); c.width = im.height * 2; c.height = im.width - cut; const g = c.getContext('2d'); g.setTransform(0, 1, 1, 0, 0, -cut); g.drawImage(im, 0, 0); g.setTransform(0, 1, -1, 0, im.height * 2, -cut); g.drawImage(im, 0, 0); SS.im = halves(c); }
      const wy = SS.im[0].width / 12, dy = SS.im[0].height * FW / 258, gr = SS.GR * FW / 258, ye = [0, FW].map(function (y) { return P(60, y).y; });
      if (Math.min(ye[0], ye[1]) <= 0 && Math.max(ye[0], ye[1]) >= ch) return false;      /* a phone: the field fills the picture */
      const quad = function (a, b, y0, y1, col) { ctx.fillStyle = col; ctx.beginPath(); [[a, y0], [b, y0], [b, y1], [a, y1]].forEach(function (q, i) { const s = P(q[0], q[1]); if (i) ctx.lineTo(s.x, s.y); else ctx.moveTo(s.x, s.y); }); ctx.closePath(); ctx.fill(); };
      [[0, -1], [FW, 1]].forEach(function (E) { const y = E[0], s = E[1]; if (s * (P(60, FW).y - P(60, 0).y) > 0 ? P(60, y).y >= ch : P(60, y).y <= 0) return;
        quad(-60, FL + 60, y + s * (gr + dy - 0.2), y + s * 200, ES.DARK); quad(-60, FL + 60, y + s * 2.5, y + s * (gr + 0.1), '#2a6632');
        for (let x = 60 - wy * Math.ceil(90 / wy); x < FL + 30; x += wy) { const a = P(x, y), b = P(x + wy, y); if (Math.max(a.x, b.x) < -2 || Math.min(a.x, b.x) > cw + 2) continue; lay(SS.im, function (u, v) { return P(x + u * wy, y + s * (gr + v * dy)); }, 6, 4); } });
      return true;
    }
    /* L3D 2.05 (#841): the scoreboard over the far stands, the clock and the prize in front of the wall (board3d.js) */
    const BRD = { o: null, form: '', m: {} }; let brdLate = 0;
    function brdBig() { return BRD.o && BRD.o.big !== undefined ? !!BRD.o.big : typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches; }
    function boardSet(o) { const was = BRD.o && BRD.o.kind; BRD.o = o ? Object.assign({}, o) : null; if (BRD.o && BRD.o.kind === undefined) BRD.o.kind = HF.big ? HF.big.k : null; if ((BRD.o && BRD.o.kind) !== was) { ES.W = ES.N = null; ES.key = null; } return !!BRD.o; }
    function brdCan(old, px, w, h, paint) { const c = old || document.createElement('canvas'); if (c.width !== Math.round(w * px) || c.height !== Math.round(h * px)) { c.width = Math.round(w * px); c.height = Math.round(h * px); } const g = c.getContext('2d'); g.setTransform(px, 0, 0, px, 0, 0); g.clearRect(0, 0, w, h); paint(g, w, h); return c; }
    function brdFresh() { const o = BRD.o, big = brdBig(), f = PPBOARD.form(o, big); if (f !== BRD.form) { BRD.form = f; BRD.m = {}; BRD.d = PPBOARD.dims(big, o.kind); BRD.b = BRD.c = null; BRD.l = o.stake ? brdCan(null, 48, 3.6, 1.8, function (g, w, h) { PPBOARD.label(g, w, h, o.stake.text, HC); }) : null; BRD.bg = PPBOARD.K[o.kind] && typeof PPBIG !== 'undefined' ? PPBIG.badge({ k: o.kind, t: HF.big && HF.big.t || '', c: HC, d: HD }) : null; }
      if (PPBOARD.due(BRD.m, o, brdLate > 0.04)) { const d = BRD.d; CUT.m.delete(BRD.b); BRD.b = brdCan(BRD.b, big ? 24 : 16, d.w, d.h, function (g) { PPBOARD.board(g, o, big, HC, HD, HN, BRD.bg); }); BRD.L = halves(BRD.b); BRD.c = halves(brdCan(null, 24, 8, 3.6, function (g, w, h) { PPBOARD.clock(g, w, h, o); })); } }
    function drawBoard() { if (!BRD.o || !camNow) return; brdFresh(); const d = BRD.d; if (!BRD.L) return; const z0 = d.z - d.H / 2, X = FL + 41; if (camNow.f[0] <= 0.05) return;
      [-14, 14].forEach(function (y) { fillPoly([[X, FW / 2 + y - 0.5, 19.8], [X, FW / 2 + y + 0.5, 19.8], [X, FW / 2 + y + 0.5, z0], [X, FW / 2 + y - 0.5, z0]], '#3b4252'); });
      lay(BRD.L, function (u, v) { return scr(X, FW / 2 - d.W / 2 + u * d.W, z0 + (1 - v) * d.H); }, 12, 6); }
    function drawPrize() { const o = BRD.o; if (!o || !camNow || !BRD.c || typeof PPEND === 'undefined' || camNow.f[0] <= 0.05) return; const X = FL + PPEND.PART.grass[1] - 1.7; if (yardPx(X, FW / 2, 0) * 2 < 3) return;      /* under 3 pixels nobody sees it */ let cy = FW / 2 + PPBOARD.CLOCK.Y, k = PPBOARD.CLOCK.K; const P = function (x, y, z) { return scr(X + (x - X) * k, cy + (y - cy) * k, z * k); };
      const poly = function (a, c) { for (let i = 0; i < a.length; i++) if (a[i].hide) return; ctx.fillStyle = c; ctx.beginPath(); a.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); ctx.fill(); }, box = function (x0, x1, y0, y1, z0, z1, c) { poly([P(x0, y0, z1), P(x0, y1, z1), P(x1, y1, z1), P(x1, y0, z1)], c); [y0, y1].forEach(function (y) { poly([P(x0, y, z0), P(x0, y, z1), P(x1, y, z1), P(x1, y, z0)], shadeHex(c, 0.55)); }); poly([P(x0, y0, z0), P(x0, y0, z1), P(x0, y1, z1), P(x0, y1, z0)], shadeHex(c, 0.85)); };
      const im = function (x, z0, w, h, L) { const a = P(x, cy - w / 2, z0 + h), b = P(x, cy + w / 2, z0); if (a.hide || b.hide) return; ctx.imageSmoothingEnabled = true; const pw = Math.abs(a.x - b.x); let q = L[0]; for (let i = 1; i < L.length && L[i].width >= pw; i++) q = L[i]; ctx.drawImage(q, Math.min(a.x, b.x), Math.min(a.y, b.y), pw, Math.abs(a.y - b.y)); }, sh = function (x, a, b) { const p = []; for (let i = 0; i < 16; i++) p.push(P(x + Math.cos(i * Math.PI / 8) * a, cy + Math.sin(i * Math.PI / 8) * b, 0)); poly(p, 'rgba(0,0,0,.42)'); };
      sh(X + 0.9, 2, 4.4); [-2.3, 2.3].forEach(function (d) { box(X, X + 1.4, cy + d - 0.3, cy + d + 0.3, 0, 0.95, '#8d96a6'); }); box(X, X + 1.4, cy - 3.7, cy + 3.7, 0.9, 4.4, '#c9d0da'); im(X, 1.12, 6.8, 3.06, BRD.c);
      const st = o.stake; if (!st) return; cy = FW / 2 + PPBOARD.PRIZE.Y; k = PPBOARD.PRIZE.K; sh(X + 1.9, 2.8, 3.1); box(X - 0.4, X + 3.8, cy - 2.2, cy + 2.2, 0, 0.4, HD); box(X, X + 3.5, cy - 1.85, cy + 1.85, 0.4, 2.55, HC); if (BRD.l) im(X, 0.55, 3.6, 1.8, [BRD.l]); box(X - 0.2, X + 3.6, cy - 2.05, cy + 2.05, 2.5, 2.83, HD); if (PPBOARD.ok(st.img)) { const q = PPBOARD.wh(st.img); im(X + 1.7, 2.85, 4.7 * q[0] / q[1], 4.7, [st.img]); } }
    function drawEnds(flat) {
      if (!camNow || typeof PPEND === 'undefined') return;
      const wide = flat || S.camView === 'behind', X = wide ? 32 : 0, M = PPEND.M + X, T = FW + 2 * M, K = wide ? 'W' : 'N';      /* from behind and from above it goes on 32 yards to both sides: the seats and the wall mirrored, the grass its own edge again */
      if (!ES[K]) { const px = ES.PX, im = ES.im || (ES.im = PPEND.paint(px, px, { c: HC, d: HD })), h0 = im.height, e = Math.round(X * px), m8 = Math.round(PPEND.M * px);
        ES[K] = ['grass', 'wall', 'seats'].map(function (n) { const a = PPEND.PART[n], c = document.createElement('canvas'), g = c.getContext('2d'); c.width = h0 + 2 * e; c.height = Math.round((a[1] - a[0]) * px);
          const put = function (m, x) { g.setTransform(0, 1, m, 0, x, 0); g.drawImage(im, -a[0] * px, 0); };      /* the picture's y runs along u, its s down v; m = -1: mirrored */
          if (e) { if (n === 'grass') { for (let i = 0; i < 4; i++) { put(1, i * m8); } g.setTransform(1, 0, 0, 1, 0, 0); g.save(); g.beginPath(); g.rect(e + h0 - m8, 0, 9999, c.height); g.clip(); for (let i = 4; i > 0; i--) { put(-1, e + h0 + i * m8); } g.restore(); } else { put(-1, e); put(-1, e + 2 * h0); } }
          put(1, e); const tn = n === 'wall' && BRD.o && PPBOARD.STRIP[BRD.o.kind]; if (tn) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-atop'; g.globalAlpha = 0.86; g.fillStyle = tn; g.fillRect(0, 0, c.width, c.height); }      /* 2.05 (#841): only the strip's color says what kind of game it is */ return { a: a, L: halves(c) }; }); }
      /* drawn into a canvas of its own with fewer pixels (a quiet background), and again only when the camera has moved: then it's one picture a frame */
      const w = W(), h = H(), k = Math.min(1, Math.max(0.5, 844 / w)), cw = Math.ceil(w * k), ch = Math.ceil(h * k), cn = camNow, key = [cw, ch, K, flat, cn.t, cn.a, shk.x, shk.y].concat(cn.p, cn.f).map(function (q) { return typeof q === 'number' ? q.toFixed(4) : q; }).join();
      if (ES.key !== key) { ES.key = key; const c = ES.c || (ES.c = document.createElement('canvas')), live = ctx, B = [1e9, 1e9, -1e9, -1e9]; if (c.width !== cw || c.height !== ch) { c.width = cw; c.height = ch; }
        const P = function (E, s, y) { if (flat) return scr(E[0] + E[1] * s, y, 0, cw, ch); const q = PPEND.rise(s); return scr(E[0] + E[1] * q[0], y, q[1], cw, ch); };
        const see = [[FL, 1], [0, -1]].filter(function (E) { if (!flat && (cn.p[0] - E[0]) * E[1] > 4) return false; const Q = []; [0, 5.8, 40].concat(flat ? 100 : []).forEach(function (s) { [-M, FW / 2, FW + M].forEach(function (y) { Q.push(P(E, s, y)); }); }); const V = Q.filter(function (q) { return !q.hide; }); if (!V.length) return false;
          const hid = V.length < Q.length, x = V.map(function (q) { return q.x; }), y = V.map(function (q) { return q.y; }), b = hid ? [0, 0, cw, ch] : [Math.min.apply(0, x), Math.min.apply(0, y), Math.max.apply(0, x), Math.max.apply(0, y)]; if (b[0] > cw || b[1] > ch || b[2] < 0 || b[3] < 0) return false;
          B[0] = Math.min(B[0], b[0]); B[1] = Math.min(B[1], b[1]); B[2] = Math.max(B[2], b[2]); B[3] = Math.max(B[3], b[3]); return true; });
        ES.b = null; const PF = function (x, y) { return scr(x, y, 0, cw, ch); }, sides = flat && (function () { const a = PF(60, 0), b = PF(60, FW); return !a.hide && !b.hide && (Math.min(a.y, b.y) > 0 || Math.max(a.y, b.y) < ch); })(); ES.sb = null; if (see.length || sides) { const x0 = Math.max(0, Math.floor(B[0]) - 2), y0 = Math.max(0, Math.floor(B[1]) - 2), x1 = Math.min(cw, Math.ceil(B[2]) + 2), y1 = Math.min(ch, Math.ceil(B[3]) + 2); ES.b = see.length ? [x0, y0, x1 - x0, y1 - y0] : null; ctx = c.getContext('2d');
          if (sides) { const Y = [[-60, 0], [180, 0], [-60, FW], [180, FW]].map(function (q) { return PF(q[0], q[1]).y; }), up = Y[0] < Y[2], t = up ? Math.max(Y[0], Y[1]) : Math.max(Y[2], Y[3]), u = up ? Math.min(Y[2], Y[3]) : Math.min(Y[0], Y[1]), yt = Math.min(ch, Math.max(0, Math.ceil(t) + 1)), yu = Math.max(0, Math.min(ch, Math.floor(u) - 1)); ES.sb = [[0, 0, cw, yt], [0, yu, cw, ch - yu]].filter(function (q) { return q[3] > 0; }); }      /* only the two strips are copied to the picture, not all of it */
          try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cw, ch); if (sides) sideStands(PF, cw, ch); see.forEach(function (E) {
            if (flat) { const s = PPEND.LEN - 0.2, q = [P(E, s, -M), P(E, s + 60, -M), P(E, s + 60, FW + M), P(E, s, FW + M)]; ctx.beginPath(); q.forEach(function (o, i) { if (i) ctx.lineTo(o.x, o.y); else ctx.moveTo(o.x, o.y); }); ctx.closePath(); ctx.fillStyle = ES.DARK; ctx.fill(); }
            ES[K].forEach(function (p) { lay(p.L, function (u, v) { return P(E, p.a[0] + (p.a[1] - p.a[0]) * v, -M + u * T); }, 24, 14); }); }); } finally { ctx = live; } } }
      (ES.sb || []).concat(ES.b ? [ES.b] : []).forEach(function (b) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.drawImage(ES.c, b[0], b[1], b[2], b[3], b[0] * w / cw, b[1] * h / ch, b[2] * w / cw, b[3] * h / ch); ctx.restore(); });
    }
    /* L3D 1.81 (#661): END ZONES NONE: the field's own grass and white lines at 45 degrees every 2.5 yards (NONE: how white, how wide in yards); no colour, no name. poly(points in yards, colour) */
    const NONE = { ON: HF.ez === 6, A: 0.42, W: 0.3 };
    function plainEz(poly, grass) { if (!NONE.ON) return; const h = NONE.W * 0.7071; [[0, 1], [FL, -1]].forEach(function (E) { const x = function (u) { return E[0] + E[1] * u; }, cl = function (v) { return Math.max(0, Math.min(FW, v)); }; poly([[x(0), 0], [x(10), 0], [x(10), FW], [x(0), FW]], grass);
      for (let v = -10; v < FW; v += 2.5) { const u0 = Math.max(0, -v), u1 = Math.min(10, FW - v); if (u1 - u0 > 0.05) poly([[x(u0), cl(v + u0 - h)], [x(u1), cl(v + u1 - h)], [x(u1), cl(v + u1 + h)], [x(u0), cl(v + u0 + h)]], 'rgba(255,255,255,' + NONE.A + ')'); } }); }
    /* What lies at midfield: the game's picture (a season emblem, #431, midfield()), else the home team's logo. Painted once with its two greens under it, cut to its own size; FLIP turns it round, it never mirrors. */
    const MF = { img: null, w: 17, h: 23.77 };
    function drawLogo(g1, g2, at) {      /* g1, g2: the two greens it lies on */
      if (!camNow || !MF.img && (HF.mid === 'none' || HF.mid === 'emblem')) return; const fl = S.flip ? -1 : 1, src = MF.img, key = g1 + g2 + fl; if (src && !((src.naturalWidth || src.width) > 0)) return;      /* still loading */
      if (ART.key !== key || ART.src !== src || src && (ART.w !== MF.w || ART.h !== MF.h)) { let p = src, w = MF.w, h = MF.h, pw = MF.w, ph = MF.h;
        if (!src) { FART.use(HI); p = FART.mid(HF.mid === 'monogram' ? 'M' : HF.mid === 'star' || HF.mid === 'shield' ? HF.mid : HI, HL, FART.grassy(HC) ? HD : HC); const z = p.width, D = p.getContext('2d').getImageData(0, 0, z, z).data; let hx = 0, hy = 0; for (let y = 0; y < z; y += 4) for (let x = 0; x < z; x += 4) if (D[(y * z + x) * 4 + 3] > 8) { hx = Math.max(hx, Math.abs(x - z / 2)); hy = Math.max(hy, Math.abs(y - z / 2)); }
          pw = ph = LW; w = Math.min(LW, 2 * (hx + 8) * LW / z); h = Math.min(LW, 2 * (hy + 8) * LW / z); }
        const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = Math.round(w * MXY); c.height = Math.round(h * MXY); g.translate(c.width / 2, c.height / 2);
        for (let i = -4; i < 4; i++) { g.fillStyle = (fl > 0 ? i + 4 : 3 - i) % 2 ? g2 : g1; g.fillRect(i * 5 * MXY, -c.height, 5 * MXY + 1, 2 * c.height); }
        g.imageSmoothingQuality = 'high'; g.drawImage(p, -pw * MXY / 2, -ph * MXY / 2, pw * MXY, ph * MXY); ART.mid = halves(c); ART.w = w; ART.h = h; ART.src = src; ART.key = key; }
      lay(ART.mid, function (u, v) { return at(60 + fl * (u - 0.5) * ART.w, FW / 2 + fl * (v - 0.5) * ART.h); }, 16, 12);
    }
    /* L3D 1.89 (#778, Art's big game field, approved by the owner Dec 29): bigfield.js, PPBIG, one drawing for both engines. HF.big = { k: 'rk' | 'ko' | 'lg' | 'po' | 'fn', t: a league's letters }: the logo on both 25s, only in RANKED, KNOCKOUT and
       league games. In every game: the coaches box, the dotted line round the field, the short line on the 2, the X on the 35. NUM = the yard numbers' row, yards from the sideline: in the middle between the sideline and the hash marks */
    const BG = { box: null, col: null, logo: {}, W: 5.6, H: 4.7, PW: 4, PH: 8.3, DV: 8.67, NUM: PPFIELD.NUM.IN, CAP: PPFIELD.NUM.CAP, DOP: PPFIELD.by.p.dots };
    function bigLay(at, pv) {      /* at(x, y): where that yard lies on the screen; pv = PIXEL VIEW */
      if (!camNow) return; const fl = S.flip ? -1 : 1, big = HF.big && /^(rk|ko|lg|po|fn)$/.test(HF.big.k) ? HF.big : null;
      if (big) { const key = (pv ? 'p' : 'n') + fl; if (!BG.logo[key]) { const o = { k: big.k, t: big.t, c: HC, d: HD }, c = document.createElement('canvas'), g = c.getContext('2d'), G2 = pv ? [PXF.turf2, PXF.turf] : [SPR.GRASS, SPR.GRASS2]; c.width = 480; c.height = 400;
          g.fillStyle = G2[fl > 0 ? 0 : 1]; g.fillRect(0, 0, 240, 400); g.fillStyle = G2[fl > 0 ? 1 : 0]; g.fillRect(240, 0, 240, 400); g.globalCompositeOperation = 'destination-in'; g.drawImage(PPBIG.badge(Object.assign({ solid: 1 }, o)), 0, 0); g.globalCompositeOperation = 'source-over'; g.drawImage(PPBIG.badge(o), 0, 0); BG.logo[key] = halves(c); }      /* the two greens under it, so its pieces show no seams */
        const w = pv ? BG.PW : BG.W, h = pv ? BG.PH : BG.H; PPFIELD.BIG.forEach(function (b) { lay(BG.logo[key], function (u, v) { return at(b.x + fl * (u - 0.5) * w, FW / 2 + b.s * BG.DV + fl * (v - 0.5) * h); }, 12, 10); }); }
      if (!pv) { if (!BG.col) { const q = PPBIG.strip(4, 4, HC, { depth: [2.6, 5] }).getContext('2d').getImageData(100, 18, 1, 1).data; BG.col = 'rgb(' + q[0] + ',' + q[1] + ',' + q[2] + ')'; }      /* from the side and from behind: plain shapes, much quicker than a picture laid in pieces */
        [[0, -1], [FW, 1]].forEach(function (q) { const y = q[0], s = q[1], P = function (a, b, c, d, col) { fillPoly([[a, y + s * c], [b, y + s * c], [b, y + s * d], [a, y + s * d]], col); }; P(35, 85, 2.5, 5, BG.col); P(35, 85, 0, 2.6, '#ffffff'); P(35, 35.35, 2.5, 5, '#ffffff'); P(84.65, 85, 2.5, 5, '#ffffff'); }); return; }
      const D = [1.6, 1.9]; if (!BG.box) BG.box = halves(PPBIG.strip(26, 26, HC, { depth: D }));
      [[0, -1], [FW, 1]].forEach(function (q) { lay(BG.box, function (u, v) { return at(35 + u * 50, q[0] + q[1] * v * D[1]); }, 40, 4); });
    }
    /* L3D 1.91 (#788, Art's drawing, approved by the owner Dec 29: 'do this only for gridiron / use team color. add an arrow as part of graphic / do it every play'): the down and distance on the grass before the snap. marks.dd = { t: '3rd & 7', left: drives LEFT }
       from the game; without it nothing. Behind the line, between the hash marks and the numbers, the same spot for every camera; to the other side when a 25's logo lies there */
    const DD = { U: PPFIELD.DD.U, H: PPFIELD.DD.H, key: null, L: null, w: 0 };
    function drawDD() {
      const o = marks.dd; if (!camNow || !o || !o.t || !state || state.phase !== 'pre' || state.kick) return; const fl = o.left ? -1 : 1, key = o.t + '|' + fl;
      if (DD.key !== key) { const c = PPDD(String(o.t), FART.grassy(HC) ? HD : HC, HD, fl > 0 ? 'r' : 'l'); DD.key = key; DD.w = c.width * DD.U; DD.L = halves(c); }
      const w = DD.w, h = 150 * DD.U * DD.H, s = PPFIELD.ddAt(state.los, w, o.left, HF.big), x = s.x, y = s.y;
      ctx.save(); ctx.globalAlpha = 0.9; lay(DD.L, function (u, v) { return onGrass(x + fl * (u - 0.5) * w, y + fl * (v - 0.5) * h); }, 16, 6); ctx.restore();
    }
    function markPx(at, o) {      /* a marking of the list in PIXEL VIEW that isn't given in PIXEL's own pixels: thin lines on the screen (1.94) */
      const h = H(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.strokeStyle = 'rgba(255,255,255,' + o.a + ')'; ctx.lineWidth = Math.max(o.min, h / o.div); ctx.beginPath();
      o.seg.forEach(function (q) { const a = at(q[0], q[1]), b = at(q[2], q[3]); if (a.hide || b.hide) return; ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); }); ctx.stroke(); ctx.restore();
    }
    /* L3D 1.50 (#441): goalposts at both ends (the engine's: 1 yd past the end line, crossbar 3.33 yd up, uprights 6.17 yd apart and 10 yd tall), as the 3D look has them */
    const postO = { a: 1, b: 1 };      /* L3D 1.56 (#475 step 4): as the 3D look's L3D_POSTFADE: a post between the camera and the ball, near the camera, fades */
    function drawPosts() {
      const cxp = camNow ? camNow.p[0] : 50, bx = state && state.ball && isFinite(state.ball.x) ? state.ball.x : (state ? state.los : 50), dtp = Math.min(0.1, Math.max(0, (performance.now() - (postO.t || performance.now())) / 1000)); postO.t = performance.now();
      [-1, FL + 1].forEach(function (x) { const k = x < 0 ? 'a' : 'b', tgt = (cxp - x) * (bx - x) < 0 && Math.abs(cxp - x) < 26 ? 0.22 : 1; postO[k] += (tgt - postO[k]) * Math.min(1, 6 * (dtp || 0.016)); if (Math.abs(postO[k] - tgt) < 0.01) postO[k] = tgt; if (postO[k] < 0.01) return;
        ctx.globalAlpha = postO[k]; const c = FW / 2, seg = function (a, b) { const p = scr(x, a[0], a[1]), q = scr(x, b[0], b[1]); if (p.hide || q.hide) return; const w = Math.max(1.5, Math.min(40, yardPx(x, a[0], a[1]) * 0.22));
          ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = w + 2; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); ctx.strokeStyle = '#ffd400'; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke(); };
        ctx.save(); ctx.lineCap = 'round'; seg([c, 0], [c, 3.33]); seg([c - 3.08, 3.33], [c + 3.08, 3.33]); seg([c - 3.08, 3.33], [c - 3.08, 13.3]); seg([c + 3.08, 3.33], [c + 3.08, 13.3]); ctx.restore(); ctx.globalAlpha = 1; });
    }
    /* L3D 1.60 (#501): PIXEL VIEW in SPRITES draws PIXEL's own field (index.html drawField / flTurfOld / fieldNum): its mow stripes and grass texture, end zones with faint diagonals,
       yard lines (5s and 10s), hash marks every yard and sideline ticks, painted numbers with arrows toward the nearer goal line (the top row upside down), pylons, PIXEL's line colours,
       and grass beyond the sidelines. It is drawn in PIXEL's own units (12 px a yard along, 258 rows across) through one affine map to the screen (the camera is far enough off to be flat). */
    const PXF = { turf: PPFIELD.COL.p.g[1], turf2: PPFIELD.COL.p.g[0], band: PPFIELD.COL.p.out, ROWS: 258, PPY: 12, num: PPFIELD.COL.p.num };      /* 1.94 (#792): the greens of SIDE and BEHIND, light band first as there; before '#2e7d32' and '#2a7030', the other way round */
    let grassC = null;
    function grassCanvas() { if (grassC) return grassC; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); let sd = 2463534242;      /* PIXEL's grassTile, the same seed */
      const r = function () { sd = (Math.imul(sd, 1664525) + 1013904223) >>> 0; return sd / 4294967296; };
      for (let i = 0; i < 300; i++) { g.fillStyle = r() < 0.5 ? 'rgba(0,0,0,.11)' : 'rgba(255,255,255,.07)'; g.fillRect(r() * 63 | 0, r() * 63 | 0, r() < 0.3 ? 2 : 1, 1); }
      for (let i = 0; i < 46; i++) { g.fillStyle = r() < 0.6 ? 'rgba(0,0,0,.13)' : 'rgba(255,255,255,.08)'; g.fillRect(r() * 63 | 0, r() * 62 | 0, 1, 2); }
      grassC = c; return c; }
    /* L3D 1.77 (#644): all that is painted on the grass is painted ONCE, into a canvas of its own as long as the field, and slid along with the camera; only the two live lines and the posts are drawn every frame.
       It is painted again when the size, FLIP, the emblem or the number font changes, and only once the camera has held its size for three frames (while it zooms, the field is painted live as before) */
    const FC = { c: null, k: null, A: 0, D: 0, ox: 0, oy: 0, img: null, w: 0, font: false, n: 0, lA: 0, lD: 0, MAX: 12e6, builds: 0 };
    function fontIn() { if (!FC.font && (FC.n++ % 30) === 0) try { FC.font = !document.fonts || document.fonts.check('16px "Press Start 2P"') && Array.from(document.fonts).some(function (f) { return /Press Start/.test(f.family) && f.status === 'loaded'; }); } catch (e) { FC.font = true; } return FC.font; }
    function zKey(top) { return [S.flip, FC.font, W(), H(), top, MF.w, MF.h, MF.img ? (MF.img.naturalWidth || MF.img.width || 0) : -1].join(); }
    function slideField(A, B, Cc, D, P0, R, top) {
      if (mem.pz > 1.001 && FC.c && FC.kz === zKey(top) && FC.A * A > 0) {      /* L3D 1.96 (#810): while the camera is zoomed in, the finished field picture is drawn larger; painting the field anew every frame took three times as long */
        const sx = A / FC.A, sy = D / FC.D, sh = Cc / FC.D, ex = P0.x - FC.ox * sx - FC.oy * sh, ey = P0.y - FC.oy * sy, x0 = Math.max(0, Math.floor(-ex / sx) - 4), x1 = Math.min(FC.c.width, Math.ceil((W() - ex) / sx) + 4), y0 = Math.max(0, Math.floor(-ey / sy) - 2), y1 = Math.min(FC.c.height, Math.ceil((H() - ey) / sy) + 2);
        const n = Math.min(40, Math.max(1, Math.ceil(Math.abs(sh) * (y1 - y0)))); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;      /* in straight strips on whole pixels, as below: much quicker than a slanted, smoothed picture */
        if (x1 > x0) for (let i = 0; i < n; i++) { const a = y0 + Math.floor((y1 - y0) * i / n), b = y0 + Math.floor((y1 - y0) * (i + 1) / n), t = Math.round(ey + a * sy), u = Math.round(ey + b * sy); if (b > a && u > t) ctx.drawImage(FC.c, x0, a, x1 - x0, b - a, Math.round(ex + x0 * sx + sh * (a + b) / 2), t, Math.round((x1 - x0) * sx), u - t); } ctx.restore(); FC.held = 0; return true; }
      const len = 128 * PXF.PPY, band = 2.6 * R / FW, same = Math.abs(A - FC.lA) * len < 0.4 && Math.abs(D - FC.lD) * R < 0.4; FC.held = same ? (FC.held || 0) + 1 : 0; if (!same) { FC.lA = A; FC.lD = D; }
      if (Math.abs(B) * len > 0.6 || !(D > 0)) return false; const wd = Math.ceil(Math.abs(A) * len) + 2, hg = Math.ceil(D * (R + 2 * band)) + 2; if (wd * hg > FC.MAX || wd > 16000) return false;
      const key = [S.flip, fontIn(), wd, hg, top, MF.w, MF.h, MF.img ? (MF.img.naturalWidth || MF.img.width || 0) : -1].join(), fits = FC.c && FC.k === key && FC.img === MF.img && Math.abs(A - FC.A) * len < 0.4 && Math.abs(D - FC.D) * R < 0.4;
      if (!fits) { if (FC.held < 3) return false; const c = FC.c || document.createElement('canvas'), live = ctx; if (c.width !== wd || c.height !== hg) { c.width = wd; c.height = hg; }
        FC.ox = A > 0 ? X0 * A * -1 + 1 : wd - 1 - X0 * A; FC.oy = band * D + 1; ctx = c.getContext('2d'); try { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, wd, hg); paintField(A, 0, 0, D, { x: FC.ox, y: FC.oy }, R, top); } finally { ctx = live; }
        FC.c = c; FC.kz = zKey(top); FC.k = key; FC.img = MF.img; FC.A = A; FC.D = D; FC.builds++; }
      const s = Cc / D, n = Math.min(60, Math.max(1, Math.ceil(Math.abs(s) * hg))), y0 = Math.round(P0.y - FC.oy), sw = W(); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = false;      /* it leans by a few pixels from top to bottom: straight strips on whole pixels, each at most half a pixel off, are much quicker than a slanted picture */
      for (let i = 0; i < n; i++) { const a = Math.floor(hg * i / n), b = Math.floor(hg * (i + 1) / n), dx = Math.round(P0.x - FC.ox + s * ((a + b) / 2 - FC.oy)), x0 = Math.max(0, -dx), x1 = Math.min(wd, sw - dx); if (x1 > x0 && b > a) ctx.drawImage(FC.c, x0, a, x1 - x0, b - a, x0 + dx, y0 + a, x1 - x0, b - a); }
      ctx.restore(); return true;
    }
    const X0 = -14 * PXF.PPY;
    function drawFieldPixel() {
      const w = W(), h = H(); ctx.fillStyle = '#16202e'; ctx.fillRect(0, 0, w, h);
      const top = scr(60, FW, 0).y < scr(60, 0, 0).y ? FW : 0, dy = top === FW ? -1 : 1;      /* PIXEL's row 0 is the far sideline */
      const P0 = scr(10, top, 0), PX = scr(10 + 1 / PXF.PPY, top, 0), PY = scr(10, top + dy * FW / PXF.ROWS, 0); if (P0.hide || PX.hide || PY.hide) return false;
      const A = PX.x - P0.x, B = PX.y - P0.y, Cc = PY.x - P0.x, D = PY.y - P0.y, R = PXF.ROWS;      /* screen px per PIXEL px */
      if (!slideField(A, B, Cc, D, P0, R, top)) paintField(A, B, Cc, D, P0, R, top); drawDD();
      if (state && state.phase !== 'between') { const X = function (yd) { return yd * PXF.PPY; }; ctx.save(); ctx.setTransform(A, B, Cc, D, P0.x, P0.y); ctx.fillStyle = SPR.LOS; ctx.fillRect(X(state.los - 10) - 1, 0, 2, R); const fd = marks.fdX !== undefined && marks.fdX !== null ? marks.fdX : null; if (fd !== null && fd < 109.5) { ctx.fillStyle = SPR.FD; ctx.fillRect(X(fd - 10) - 1, 0, 2, R); } ctx.restore(); }
      drawEnds(true); lines(BG.DOP.seg, 'rgba(255,255,255,' + BG.DOP.a + ')', Math.max(BG.DOP.min, h / BG.DOP.div)); drawPosts(); return true;
    }
    function paintField(A, B, Cc, D, P0, R, top) {
      const k = Math.hypot(A, B);
      const X = function (yd) { return yd * PXF.PPY; };      /* PIXEL x for a PIXEL yard (0 = left goal line) */
      ctx.save(); ctx.setTransform(A, B, Cc, D, P0.x, P0.y); ctx.imageSmoothingEnabled = false;
      const band = 2.6 * R / FW; ctx.fillStyle = PXF.band; ctx.fillRect(X(-14), -band, X(128), R + 2 * band);      /* the grass beyond the sidelines (1.89: it was a tan band) */
      PPFIELD.BANDS.forEach(function (b) { ctx.fillStyle = PPFIELD.COL.p.g[b.i]; ctx.fillRect(X(b.x - 10), 0, X(5) + 1, R); });
      const at = function (x, y) { const q = X(x - 10), r = (top === FW ? FW - y : y) * R / FW; return { x: P0.x + A * q + Cc * r, y: P0.y + B * q + D * r }; }; drawEz(at); plainEz(function (Q, col) { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = col; ctx.beginPath(); Q.forEach(function (q, i) { const s = at(q[0], q[1]); if (i) ctx.lineTo(s.x, s.y); else ctx.moveTo(s.x, s.y); }); ctx.closePath(); ctx.fill(); ctx.restore(); }, PXF.turf2); drawLogo(PXF.turf2, PXF.turf, at); bigLay(at, true);      /* 1.76: under the grain, the lines and the numbers */
      const pat = ctx.createPattern(grassCanvas(), 'repeat'); if (pat) { ctx.fillStyle = pat; ctx.fillRect(X(NONE.ON ? -10 : 0), 0, X(NONE.ON ? 120 : 100), R); }
      PPFIELD.L.p.forEach(function (o) { if (!o.px) { markPx(at, o); return; } ctx.fillStyle = 'rgba(255,255,255,' + o.a + ')'; o.px.forEach(function (q) { ctx.fillRect(q[0], q[1], q[2], q[3]); }); });      /* 1.94: every line and mark, from the one list */
      [0, 100].forEach(function (yd) { [0, R].forEach(function (y) { ctx.fillStyle = '#ff7a1a'; ctx.fillRect(X(yd) - 3, y - 3, 6, 6); ctx.fillStyle = '#ffd0a0'; ctx.fillRect(X(yd) - 3, y - 3, 6, 2); }); });      /* pylons */
      ctx.restore();
      /* the numbers, upright on screen (PIXEL keeps them readable with FLIP too): two digits either side of the line, an arrow toward the nearer goal line, the far row upside down */
      const fs = Math.max(6, Math.round(16 * k)); ctx.save(); ctx.font = fs + 'px "Press Start 2P", monospace'; ctx.textBaseline = 'alphabetic';
      PPFIELD.NUMS.forEach(function (N) { const yd = N.x - 10, t = N.t, gs = N.to * (A > 0 ? 1 : -1);
        [[32.25, false], [7.75, true]].forEach(function (rw) { const rowY = rw[0] / 40 * R, sp = { x: P0.x + A * X(yd) + Cc * rowY, y: P0.y + B * X(yd) + D * rowY }, dl = rw[1] ? -gs : gs;
          ctx.save(); ctx.translate(Math.round(sp.x), Math.round(sp.y)); if (rw[1]) ctx.rotate(Math.PI); ctx.fillStyle = 'rgba(255,255,255,' + PXF.num + ')';
          ctx.textAlign = 'right'; ctx.fillText(t[0], -3 * k, 0); ctx.textAlign = 'left'; ctx.fillText(t[1], 3 * k, 0); const e = 3 * k + ctx.measureText(t[1]).width + 4 * k;
          const ar = function (ex, d2) { ctx.beginPath(); ctx.moveTo(ex, -13 * k); ctx.lineTo(ex, -3 * k); ctx.lineTo(ex + 8 * k * d2, -8 * k); ctx.closePath(); ctx.fill(); };
          if (dl >= 0) ar(e, 1); if (dl <= 0) ar(-e, -1); ctx.restore(); }); });
      ctx.restore();
    }
    function drawField() {
      if (S.camView === 'classic' && !(camNow && camNow.fish) && drawFieldPixel()) return;
      const w = W(), h = H(); ctx.fillStyle = '#16202e'; ctx.fillRect(0, 0, w, h);
      fillPoly([[-6, -6], [FL + 6, -6], [FL + 6, FW + 6], [-6, FW + 6]], PPFIELD.COL.s.out);      /* the surround */
      PPFIELD.BANDS.forEach(function (b) { fillPoly([[b.x, 0], [b.x + 5, 0], [b.x + 5, FW], [b.x, FW]], PPFIELD.COL.s.g[b.i]); });
      if (NONE.ON) plainEz(fillPoly, SPR.GRASS2); else { const c = shadeHex(HC, 0.55); fillPoly([[0, 0], [10, 0], [10, FW], [0, FW]], c); fillPoly([[110, 0], [120, 0], [120, FW], [110, FW]], c); }      /* under the drawing: what shows at the picture's near edge */
      drawEnds(false); drawBoard(); if (S.camView === 'side' && camNow.p[2] < 9) sideCrowd(); drawEz(onGrass); drawPrize(); drawLogo(SPR.GRASS, SPR.GRASS2, onGrass); bigLay(onGrass, false);      /* 1.76: under the lines */
      const px = Math.max(1, Math.min(4, h / 220));
      PPFIELD.L.s.forEach(function (o) { lines(o.seg, SPR.LINE, o.k ? px * o.k : Math.max(o.min, h / o.div)); }); drawDD();      /* 1.94: every line and mark, from the one list */
      drawPosts();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      /* L3D 1.67 (#577): the numbers lie on the grass as in the 3D look: each row reads from its own sideline, an arrow toward the nearer goal */
      PPFIELD.NUMS.forEach(function (N) { const x = N.x, n = +N.t, gd = N.to; [[FW - BG.NUM, 1], [BG.NUM, -1]].forEach(function (rw) { const y = rw[0], sg = rw[1], p = scr(x, y, 0), a = scr(x + 0.5, y, 0), b = scr(x, y + 0.5, 0); if (p.hide || a.hide || b.hide || cam3(x, y, 0)[2] < 6) return;      /* 1.83: a number right under the camera (never in the picture) was stretched into two white beams across it */
          ctx.save(); ctx.setTransform((a.x - p.x) * 2 * sg / 40, (a.y - p.y) * 2 * sg / 40, (b.x - p.x) * 2 * sg / 40, (b.y - p.y) * 2 * sg / 40, p.x, p.y); ctx.fillStyle = SPR.NUM; const fz = BG.CAP * 40 / 0.716, gp = 18, e = gp + fz * 0.556 + 14; ctx.font = 'bold ' + Math.round(fz) + 'px Arial, sans-serif'; ctx.textAlign = 'right'; ctx.fillText(String(n)[0], -gp, 0); ctx.textAlign = 'left'; ctx.fillText(String(n)[1], gp, 0);      /* 1.89: 2 yards tall, a digit on each side of the line */
          if (n !== 50) { const d2 = gd * sg; ctx.beginPath(); ctx.moveTo(d2 * (e + 34), 0); ctx.lineTo(d2 * e, -18); ctx.lineTo(d2 * e, 18); ctx.closePath(); ctx.fill(); } ctx.restore(); }); });
      if (state) { line(state.los, 0, state.los, FW, SPR.LOS, px * 1.6); const fd = marks.fdX !== undefined && marks.fdX !== null ? marks.fdX : null; if (fd !== null && fd < 109.5) line(fd, 0, fd, FW, SPR.FD, px * 1.6); }
    }
    function runArrow(R) {      /* L3D 1.71 (#604 c): a run's path is one clear arrow, not dashes */
      [['rgba(0,0,0,0.45)', 0.16], [R.col, 0]].forEach(function (L) { ppArrow(R.pts, L[1]).forEach(function (q) { const s = q.map(function (c) { return scr(c[0], c[1], 0); }); if (s.some(function (c) { return c.hide; })) return; ctx.fillStyle = L[0]; ctx.beginPath(); s.forEach(function (c, i) { if (i) ctx.lineTo(c.x, c.y); else ctx.moveTo(c.x, c.y); }); ctx.closePath(); ctx.fill(); }); });
    }
    function grass(q) { const c = q.map(function (p) { return scr(p[0], p[1], 0); }); if (c.some(function (p) { return p.hide; })) return; ctx.beginPath(); c.forEach(function (p, i) { if (i) ctx.lineTo(p.x, p.y); else ctx.moveTo(p.x, p.y); }); ctx.closePath(); ctx.fill(); }      /* a shape on the grass, field yards */
    function drawRoutes(byId) {
      if (marks.showRoutes === false && !marks.extra || !state || state.phase === 'between') return;
      ppRoutes(state, { showRoutes: marks.showRoutes !== false, extra: marks.extra, glyphs: marks.glyphs, cols: marks.cols, colsField: marks.colsField }, byId).forEach(function (R) { ctx.globalAlpha = R.alpha; if (R.run) { runArrow(R); ctx.globalAlpha = 1; return; } PP_FLAT.k = S.camView === 'classic' ? 1.1 : 0; for (let e = 1; e >= 0; e--) { ctx.fillStyle = e ? '#0b1626' : R.col; ppDash(R.pts, e * 0.085, R.end).concat([ppEnd(R, e * 0.085)]).filter(function (q) { return q.length; }).forEach(R.at ? function (q) { grass(q.map(function (c) { return [c[0] + R.at[0], c[1] + R.at[1]]; })); } : grass); }      /* L3D 1.86 (#758): a dark edge first, then the color */ ctx.globalAlpha = 1; });
    }
    /* ---- the men ---- */
    /* L3D 1.87 (#767, owner: 'could you make center more realistic. the ball pre snap like its jsut sitting behind him'): the man over the ball. He bends lower and wider than the guards with a hand on the ball, and the ball lies on the
       grass in front of him: from behind it is on his far side, seen between his feet. At the snap it goes back between his legs. HOLD = how long he stays down after it */
    const CTR = { HOLD: 0.16, WX: 1.12, HY: 0.94, POSE: { lean: 1.5, hd: 0.98, tilt: 0.3, legs: [[1.3, 1.62], [0.3, 1.2]], arms: [[0.1, 0.1], [-0.2, 0.75]], down: 1 } };
    function centerMan() {
      if (!state || state.kick || state.phase === 'dead') return null;
      const ln = state.players.filter(function (q) { return q.side === 'off' && !/^(QB|RB|WR|TE|FB)/.test(q.pos || ''); }).sort(function (m, n) { return m.y - n.y; }), C = ln[ln.length >> 1]; if (!C) return null;
      if (state.phase === 'pre' || state.phase === 'live' && state.t < CTR.HOLD) return C; return state.phase === 'between' && C.btw === 'set' ? C : null;
    }
    function groundBall(c, x, y, k, end) {      /* on the grass: from the side its long way, from behind end-on */
      c.save(); c.setTransform(k, 0, 0, k, x, y); c.fillStyle = 'rgba(0,0,0,.32)'; c.beginPath(); c.ellipse(0, 0.15, end ? 1.5 : 2.3, 0.6, 0, 0, 7); c.fill();
      c.fillStyle = '#8a4b1f'; c.strokeStyle = '#4a240c'; c.lineWidth = 0.35; c.beginPath(); c.ellipse(0, -1.15, end ? 1.3 : 2.25, end ? 1.35 : 1.3, 0, 0, 7); c.fill(); c.stroke();
      c.strokeStyle = '#fff'; c.lineWidth = 0.4; c.beginPath(); if (end) { c.moveTo(0, -2.1); c.lineTo(0, -1.3); } else { c.moveTo(-0.8, -1.7); c.lineTo(0.8, -1.7); } c.stroke(); c.restore();
    }
    function centerFigure(c, x, y, i, o) {
      const P = G.PPSPR, R = sizeOf(i), k = R * (P.SCALE || 1.15), held = state.phase !== 'live', back = o.view === 'back' && P.frontMake; if (P.poses && !P.poses.center) P.poses.center = CTR.POSE;
      const pose = back || !P.poses ? 'p3' : 'center', b = getShot(back ? 'B' : 'S', o.side, pose, 0, back ? 1 : o.face, o.tone, i), q = Math.pow(BUD.STEP, i - b.i), wx = back ? CTR.WX : 1, hy = back ? CTR.HY : 1;
      c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x, y + 0.2 * R, 6.2 * R, 1.3 * R, 0, 0, 7); c.fill();
      if (held && back) groundBall(c, x, y - 1.3 * k, k * 1.15, true);      /* past him: first the ball, then the man */
      c.setTransform(q * wx, 0, 0, q * hy, x, y); c.drawImage(b.c, -b.ax, -b.ay); c.setTransform(1, 0, 0, 1, 0, 0);
      if (held && !back) { let hx = 5.6; try { const S = P.solve(pose, 0), a = S.arms[0].w; hx = a.x + S.tx; } catch (e) {} groundBall(c, x + o.face * (hx + 1.1) * k, y + 0.1 * k, k * 1.1, false); }      /* at his hand */
      c.restore();
    }
    function drawSnapRing() {      /* the circle under the QB: a touch on him snaps */
      const m = ppSnapMan(state, marks); if (!m) return; const still = (function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })(), r = L3D_SNAPRING.R * (still ? 1 : 1 + 0.05 * Math.sin(performance.now() / 1000 * 3.2)), w = Math.max(1.5, yardPx(m.x, m.y, 0) * 0.13);
      for (let e = 1; e >= 0; e--) { ctx.strokeStyle = e ? '#0b1626' : L3D_SNAPRING.COL; ctx.lineWidth = w + e * Math.max(1.6, w * 0.7); ctx.beginPath(); let st = false; for (let i = 0; i <= 36; i++) { const a = i / 36 * Math.PI * 2, q = scr(m.x + Math.cos(a) * r, m.y + Math.sin(a) * r, 0); if (q.hide) { st = false; continue; } if (!st) { ctx.moveTo(q.x, q.y); st = true; } else ctx.lineTo(q.x, q.y); } ctx.stroke(); }
    }
    function poseOf(p) {
      if (state.kick) { const K = state.kick, held = K.contact === null || state.t < K.contact + 0.9;      /* L3D 1.50 (#441, pack 28+): the holder down, the kicker set, the line and the rush in their stances */
        const fg = K.type === 'fg' || K.type === 'xp';
        if (fg && p.job === 'HOLD' && held) return 'hold'; if ((p.job === 'KICK' || p.job === 'P') && (state.phase === 'pre' || K.contact === null || state.t < K.contact - 0.5)) return 'ready';
        if (state.phase === 'pre' && (/^(LINE|SNAP|LS|RUSH|EDGE|EDGE2|BLOCK)$/.test(p.job || '') || !fg && p.job === 'HOLD')) return 'kstance';
        if (state.phase === 'pre' && /^(GUN|VISE|PR|BACK|PP|SETUP|R2)$/.test(p.job || '')) return 'ready'; }      /* 1.51 (#458): a punt's men */
      { const G = state.grab; if (G && G.id === p.id && G.move === 'dive' && state.t >= G.at - 0.15 && (G.up === undefined || G.up === null || state.t < G.up)) return 'down'; }      /* L3D 1.56 (#483): the dive, laid out from just before the ball arrives until he is up */
      if (p.btw === 'down' || p.act === 'down' || (state.phase === 'dead' && p.act === 'tackle')) return 'down';
      if (p.btw === 'up') return 'up';
      if (state.phase === 'live' && (p.pos === 'OL' || p.pos === 'DL' || p.pos === 'TE') && state.players.some(function (o) { return o.side !== p.side && Math.hypot(o.x - p.x, o.y - p.y) < 1.15; })) return 'lock';      /* CLASSIC's locked lineman (and rusher): leaning in, legs driving */
      { const C = centerMan(); if (C && C.id === p.id && G.PPSPR && G.PPSPR.make) return 'center'; }
      const mv = MV[p.id]; if (state.phase !== 'live' && mv ? mv.v > 0.35 : Math.hypot(p.vx || 0, p.vy || 0) > 0.6) return 'run';      /* 1.67 (#577): between plays he runs when he really moves on the field, whatever the engine calls him */
      if ((state.phase === 'pre' || p.btw === 'set') && (p.pos === 'OL' || p.pos === 'DL' || p.pos === 'TE')) return 'stance';
      if ((state.phase === 'pre' || p.btw === 'set') && (p.pos === 'LB' || p.pos === 'DB' || p.pos === 'QB' || p.pos === 'RB')) return 'ready';
      if (state.phase === 'live' && (p.pos === 'OL' || p.pos === 'DL')) return 'ready';      /* L3D 1.87: a lineman waiting for his man stays low; he stood up straight at the snap */
      return 'stand';
    }
    /* CLASSIC's own figures (PPSPR, the game's sprites.js, v5.59): a bitmap per uniform, pose, run frame, facing and size (sizes in steps of about 12%, kept), drawn with its shadow.
       CLASSIC's game unit is 1/12 yd (PPY 12), so R (device px per game unit) = pixels a yard / 12. */
    /* L3D 1.77 (#644): a new picture of a man takes about as long as drawing all 22, and in BEHIND his size changes all through the play. At most BUD.live new ones a frame while the ball is in play (none missing: the nearest size
       is scaled to fit); before the snap the ones he is likely to need are made ahead, for BUD.ms a frame. The oldest go when there are more than BUD.max. */
    const BMP = {}, BMPN = { n: 0, f: 0, left: 0, made: 0, late: 0 }, BUD = { live: 2, calm: 6, ms: 3, max: 1000, STEP: 1.12, ONE: true /* SPEED LOOP: only the run has steps; a blocker's picture is the same in all eight and was made eight times. The next play's blockers are made ahead too, and each man first the way he faces. false: as before */ }, AHEAD = { q: [], st: null, seen: {} };
    function sizeOf(i) { return Math.pow(BUD.STEP, i); }
    function shot(kind, side, pose, ph, face, tone, i) { return kind + side + '|' + pose + '|' + ph + '|' + face + '|' + tone + '|' + i; }
    function makeShot(key, kind, side, pose, ph, face, tone, i) {
      const P = G.PPSPR, Rq = sizeOf(i), skin = P.SK[tone % P.SK.length][0]; if (!UNI[side]) UNI[side] = sprUni(side === 'off' ? uni.off : uni.def);
      if (BMPN.n >= BUD.max) { const K = Object.keys(BMP).sort(function (a, b) { return BMP[a].f - BMP[b].f; }).slice(0, BUD.max >> 2); K.forEach(function (k) { delete BMP[k]; BMPN.n--; }); }
      const b = kind === 'S' ? P.make(UNI[side], skin, pose, ph, face, Rq) : P.frontMake(UNI[side], skin, pose, ph, kind === 'B', Rq * (P.SCALE || 1.15)); BMPN.n++; BMPN.made++; b.f = BMPN.f; b.i = i; return BMP[key] = b;
    }
    function getShot(kind, side, pose, ph, face, tone, i) {
      const key = shot(kind, side, pose, ph, face, tone, i); let b = BMP[key]; if (!b && (state.phase === 'live' || (BUD.ONE || opts.saver === true) && state.phase !== 'pre')) b = BMP[shot(kind, side, pose, ph, face, tone, i + 1)] || BMP[shot(kind, side, pose, ph, face, tone, i - 1)] || BUD.ONE && BMP[shot(kind, side, pose, ph, face, tone, i + 2)];      /* the next size up or down, 12% away, does as well while everybody runs */
      if (!b && BMPN.left > 0) { BMPN.left--; b = makeShot(key, kind, side, pose, ph, face, tone, i); }
      if (!b) { for (let d = 1; d < 5 && !b; d++) b = BMP[shot(kind, side, pose, ph, face, tone, i + d)] || BMP[shot(kind, side, pose, ph, face, tone, i - d)];
        for (let d = 1; d < 5 && !b && pose === 'run'; d++) b = BMP[shot(kind, side, pose, ((ph * 8 + d) % 8) / 8, face, tone, i)] || BMP[shot(kind, side, pose, ((ph * 8 + 8 - d) % 8) / 8, face, tone, i)];      /* or a neighbouring step of his run */
        if (!b) b = makeShot(key, kind, side, pose, ph, face, tone, i); else BMPN.late++; }
      b.f = BMPN.f; return b;
    }
    /* L3D 1.79 (#659): the man who is hit flashes white: his own picture once more on top of him, filled white, thinner as it fades (his number and colours still show through) */
    const WHT = { c: null, MAX: 0.82 };
    function whiteMan(c, x, y, i, b, L, jump, f) {
      const P = G.PPSPR, R = sizeOf(i), q = Math.pow(BUD.STEP, i - b.i), k = R * (P.SCALE || 1.15), pv = L.ang ? 5 * k : 0, co = Math.cos(L.ang), sn = Math.sin(L.ang), w = b.c.width, h = b.c.height;
      if (!WHT.c) WHT.c = document.createElement('canvas'); const o = WHT.c, g = o.getContext('2d'); o.width = w; o.height = h; g.drawImage(b.c, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#fff'; g.fillRect(0, 0, w, h);
      c.save(); c.globalAlpha = WHT.MAX * f; c.setTransform(co * q, sn * q, -sn * q, co * q, x + L.ox * R, y - pv - (L.ang ? 0 : Math.round(jump || 0) * R)); if (b.i === i && !L.ang) { c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(o, Math.round(x + L.ox * R - b.ax), Math.round(y - b.ay - Math.round(jump || 0) * R)); } else c.drawImage(o, -b.ax, -(b.ay - pv / q)); c.restore();      /* on whole pixels where PPSPR.player draws there */
    }
    function putMan(c, x, y, i, b, L, jump, f) { putMan0(c, x, y, i, b, L, jump); if (f > 0) whiteMan(c, x, y, i, b, L, jump, f); }
    function putMan0(c, x, y, i, b, L, jump) {      /* PPSPR.player, for a picture made at another size: scaled to the size he should have */
      const P = G.PPSPR, R = sizeOf(i), q = Math.pow(BUD.STEP, i - b.i); if (b.i === i) { P.player(c, x / R, y / R, R, { b: b, ang: L.ang, ox: L.ox, jump: jump }); return; }
      const F = P.FGSH || [5.75, 1.3, 0.2], k = R * (P.SCALE || 1.15), pv = L.ang ? 5 * k : 0, co = Math.cos(L.ang), sn = Math.sin(L.ang); c.setTransform(1, 0, 0, 1, 0, 0);
      c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(x + L.ox * 0.6 * R, y + F[2] * R, F[0] * (1 + 0.7 * Math.abs(L.ang)) * R, F[1] * R, 0, 0, 7); c.fill();
      c.setTransform(co * q, sn * q, -sn * q, co * q, x + L.ox * R, y - pv - (L.ang ? 0 : Math.round(jump || 0) * R)); c.drawImage(b.c, -b.ax, -(b.ay - pv / q)); c.setTransform(1, 0, 0, 1, 0, 0);
    }
    function stepOf(s) { return Math.round(Math.log(Math.max(0.05, Math.min(SPR.RMAX, s / 12))) / Math.log(BUD.STEP)); }
    function ahead() {      /* the pictures the next play is likely to need, a few a frame while it is calm: each man running, from the back, the front and the sides, at his size now and the sizes next to it */
      const P = G.PPSPR; if (!P || !P.make || !P.frontMake || !camNow || !state) return; if (state.phase !== 'pre' || state.__film) return;
      if (AHEAD.st !== state) { AHEAD.st = state; AHEAD.q = []; AHEAD.w = 12; } if (AHEAD.w > 0) { AHEAD.w--; return; }      /* the camera has settled */
      if (AHEAD.w === 0) { AHEAD.w = -1; const seen = {}, bh = S.camView === 'behind', one = function (r, kind, side, pose, face, tone, i) { const k = shot(kind, side, pose, 0, face, tone, i); if (seen[k]) return; seen[k] = 1; if (!BMP[k] && !BMP[shot(kind, side, pose, 0, face, tone, i + 1)] && !BMP[shot(kind, side, pose, 0, face, tone, i - 1)]) AHEAD.q.push([r, k, kind, side, pose, 0, face, tone, i]); }, add = function (r, kind, side, face, tone, i) { for (let h = 0; h < 8; h++) { const k = shot(kind, side, 'run', h / 8, face, tone, i); if (!seen[k]) { seen[k] = 1; if (!BMP[k] && !BMP[shot(kind, side, 'run', h / 8, face, tone, i + 1)] && !BMP[shot(kind, side, 'run', h / 8, face, tone, i - 1)]) AHEAD.q.push([r, k, kind, side, 'run', h / 8, face, tone, i]); } } };
        state.players.forEach(function (p) { const s = yardPx(p.x, p.y, 0) * manK(); if (s < 0.5) return; const i = stepOf(s), tone = toneOf(p), off = p.side === 'off', a1 = scr(p.x, p.y, 0), a2 = scr(p.x + Math.cos(p.facing || 0), p.y + Math.sin(p.facing || 0), 0), own = a2.hide || a2.x >= a1.x ? 1 : -1, sec = BUD.ONE && !bh ? 0.5 : 0;
          if (BUD.ONE && /^(OL|DL|TE)$/.test(p.pos)) { if (bh) one(-1, off ? 'B' : 'F', p.side, 'ready', 1, tone, i); else one(-1, 'S', p.side, 'stand', own, tone, i); }
          [0, -2, 2].forEach(function (d, r) { if (!bh && r) return; if (bh) add(r, off ? 'B' : 'F', p.side, 1, tone, i + d); add(r + (bh ? 1.5 : 0), 'S', p.side, own, tone, i + d); add(r + (bh ? 1.5 : sec), 'S', p.side, -own, tone, i + d); }); });
        AHEAD.q.sort(function (a, b) { return a[0] - b[0]; }); if (AHEAD.q.length > 400) AHEAD.q.length = 400; }
      const t0 = performance.now(); while (AHEAD.q.length && performance.now() - t0 < BUD.ms) { const q = AHEAD.q.shift(); if (!BMP[q[1]]) makeShot(q[1], q[2], q[3], q[4], q[5], q[6], q[7], q[8]); }
    }
    function toneOf(p) { return p.skin !== undefined ? p.skin | 0 : String(p.id).charCodeAt(String(p.id).length - 1) % 3; }
    function sprUni(u) { return { helmet: { shell: u.helmet, stripe: u.trim, mask: '#d8d8d8', logo: u.trim }, jersey: { main: u.jersey, trim: u.trim, number: u.trim, sleeve: u.jersey }, pants: { main: u.pants, stripe: u.trim }, socks: { main: u.jersey, stripe: u.trim }, gloves: u.trim, shoes: '#1b1b1b' }; }
    const UNI = { off: opts.uniforms && opts.uniforms.off || null, def: opts.uniforms && opts.uniforms.def || null };      /* opts.uniforms: the game's own CLASSIC uniforms (the shape in claude/pixel-pigskin-updates-v559.md), so the men wear exactly what CLASSIC draws; else built from the team colours */
    function offScr(x, y, s) { return BUD.ONE && (x < -3 * s || x > W() + 3 * s || y < -2 * s || y > H() + 4.5 * s); }
    function sprFigure(c, x, y, s, o) {
      if (c === ctx && offScr(x, y, s)) return;
      if (o.pose === 'center') { centerFigure(c, x, y, stepOf(s), o); return; }
      const P = G.PPSPR, i = stepOf(s), pose = o.pose === 'run' ? 'run' : o.pose === 'stance' ? (o.pos === 'OL' || o.pos === 'DL' ? 'p3' : 'ready') : o.pose === 'hold' || o.pose === 'kstance' ? 'p3' : o.pose === 'ready' ? 'ready' : 'stand';
      const ph = pose === 'run' || o.pose === 'lock' && !BUD.ONE ? (Math.floor(((o.t * (o.pose === 'lock' ? 1.4 : 1.6)) % 1) * 8) / 8) : 0;
      /* L3D 1.52 (#464): in BEHIND a man going away from the camera is drawn from the back, one coming at it from the front (the new art's frontMake); falls and lunges stay side-on */
      const fv = (o.view === 'back' || o.view === 'front') && P.frontMake && o.pose !== 'down' && !(o.fall && o.fall.k > 0.3) && o.miss === undefined ? o.view : null;
      if (fv) { putMan(c, x, y, i, getShot(fv === 'back' ? 'B' : 'F', o.side, o.pose === 'lock' ? 'ready' : pose, ph, 1, o.tone, i), { ang: 0, ox: 0 }, o.jump || 0, o.flash); return; }
      const L = o.fall && !(o.miss !== undefined && o.pose !== 'down' && Math.abs(P.lean('miss', o.miss, o.face, 1).ang) > Math.abs(fallLean(o.fall).ang)) ? fallLean(o.fall) : o.pose === 'lock' ? P.lean('lock', o.t * 11, o.face, 1) : o.miss !== undefined ? P.lean('miss', o.miss, o.face, 1) : { ang: 0, ox: 0 };
      putMan(c, x, y, i, getShot('S', o.side, pose, ph, o.face, o.tone, i), L, o.jump || 0, o.flash);      /* CLASSIC's leans (fall, locked lineman, missed-tackle lunge) and the pick jump */
    }
    function figure(c, x, y, s, o) {      /* one man, feet at (x, y), s px a yard */
      if (G.PPSPR && G.PPSPR.player && G.PPSPR.make) return sprFigure(c, x, y, s, o);
      const k = s, f = o.face, t = o.t || 0;
      c.save(); c.translate(x, y);
      c.fillStyle = 'rgba(0,0,0,0.28)'; c.beginPath(); c.ellipse(0, 0, k * 0.45, k * 0.14, 0, 0, 7); c.fill();      /* shadow */
      if (o.pose === 'down') { c.rotate(f * Math.PI / 2); c.translate(f * k * 0.2, -k * 0.25); }
      const crouch = o.pose === 'stance' ? 0.75 : 1, legH = k * 0.9 * crouch, bodyH = k * 0.7, sw = o.pose === 'run' ? Math.sin(t * 11) * k * 0.28 : 0;
      c.lineCap = 'round'; c.strokeStyle = o.pants; c.lineWidth = k * 0.2;
      c.beginPath(); c.moveTo(0, -legH); c.lineTo(sw, 0); c.moveTo(0, -legH); c.lineTo(-sw + (o.pose === 'stance' ? f * k * 0.25 : 0), 0); c.stroke();
      c.fillStyle = o.jersey; c.strokeStyle = o.trim; c.lineWidth = Math.max(1, k * 0.05);
      const bx = o.pose === 'stance' ? f * k * 0.15 : 0; c.beginPath(); c.rect(-k * 0.24 + bx, -legH - bodyH, k * 0.48, bodyH); c.fill(); c.stroke();
      c.strokeStyle = o.jersey; c.lineWidth = k * 0.13; c.beginPath(); c.moveTo(bx + f * k * 0.12, -legH - bodyH * 0.85); c.lineTo(bx + f * k * (o.pose === 'stance' ? 0.5 : 0.3) - sw * 0.5, -legH - bodyH * (o.pose === 'stance' ? -0.1 : 0.25)); c.stroke();
      c.fillStyle = o.helmet; c.beginPath(); c.arc(bx + f * k * 0.04, -legH - bodyH - k * 0.17, k * 0.2, 0, 7); c.fill();
      if (o.num !== undefined && k > 9) { c.fillStyle = o.trim; c.font = 'bold ' + Math.round(k * 0.32) + 'px sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(String(o.num), bx, -legH - bodyH * 0.5); }
      c.restore();
    }
    const VIEWM = {};
    /* L3D 1.65 (#566): A TACKLE PLAYS OUT. Each man has a fall that runs from 0 (standing) to 1 (flat), on drawing time, so it goes on through the whistle: from the hit he is rocked a third of the way (and rights
       himself if he breaks it), then he goes down in SPR.FALL seconds; the tackler dives with him. It was the finished fall in one frame. FALLS[id] = { k, dir (which way on the screen), kind }. */
    const FALLS = {}, FALL = { T: 0.42, GRAB: 0.16, HIT: 0.32, HIT_T: 0.4, UP: 0.4 };
    function fallLean(F) { const P = G.PPSPR; return P.lean(F.kind, F.k * (F.kind === 'dive' ? 0.28 : 0.35), F.dir, 1); }
    function fallStep(p, pose, x, face, dt) {
      const C = state.contact, live = state.phase === 'live', grab = state.grab && state.grab.id === p.id && state.grab.move === 'dive';
      const held = live && (p.hold && p.hold.ds && p.hold.ds.length > 0 || C && C.runner === p.id && state.t - C.t < 0.3), wrap = live && p.act === 'tackle' && C && C.by === p.id && ev.miss[p.id] === undefined;
      let F = FALLS[p.id]; if (!F) { if (pose !== 'down' && !held && !wrap) return null; F = FALLS[p.id] = { k: cutS && pose === 'down' ? 1 : 0, dir: face, kind: 'fall' }; }
      if (F.k < 0.02) { const oid = C && (C.runner === p.id ? C.by : C.by === p.id ? C.runner : null), o = oid ? state.players.find(function (q) { return q.id === oid; }) : null, ox = o ? scr(o.x, o.y, 0) : null, dx = ox && !ox.hide ? x - ox.x : 0;
        const tk = C && C.by === p.id; F.kind = tk || grab ? 'dive' : 'fall'; F.dir = grab || Math.abs(dx) < 2 ? face : (tk ? -1 : 1) * (dx > 0 ? 1 : -1); }
      if (pose === 'down') F.k = Math.min(1, F.k + dt / (grab ? FALL.GRAB : FALL.T)); else if (held || wrap) F.k = F.k < FALL.HIT ? Math.min(FALL.HIT, F.k + dt * FALL.HIT / 0.12) : F.k; else F.k = Math.max(0, F.k - dt / FALL.UP);
      if (F.kind === 'dive' && C && C.by === p.id) { const r = state.players.find(function (q) { return q.id === C.runner; }), rx = r ? scr(r.x, r.y, 0) : null; if (rx && !rx.hide) F.sep = Math.abs(x - rx.x); }
      if (F.k <= 0) { delete FALLS[p.id]; return null; } return F;
    }
    function drawHot() {      /* L3D 1.56 (#482): the hot streak, a fire-orange ring round the QB */
      const H = state.hot; if (!H || !H.on || state.phase === 'dead') return; const qb = state.players.find(function (q) { return q.side === 'off' && q.pos === 'QB'; }); if (!qb) return;
      const still = (function () { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } })(), k = still ? 1 : 1 + 0.06 * Math.sin(performance.now() / 1000 * 4.2);
      ctx.save(); ctx.strokeStyle = '#ff6a1a'; ctx.globalAlpha = still ? 0.85 : 0.65 + 0.25 * (0.5 + 0.5 * Math.sin(performance.now() / 1000 * 4.2)); ctx.lineWidth = Math.max(1.5, yardPx(qb.x, qb.y, 0) * 0.22); ctx.beginPath(); let st = false;
      for (let i = 0; i <= 32; i++) { const a = i / 32 * Math.PI * 2, q = scr(qb.x + Math.cos(a) * 1.0 * k, qb.y + Math.sin(a) * 1.0 * k, 0); if (q.hide) { st = false; continue; } if (!st) { ctx.moveTo(q.x, q.y); st = true; } else ctx.lineTo(q.x, q.y); }
      ctx.stroke(); ctx.restore();
    }
    function manK() { return SPR.MAN[S.camView] || 1; }
    /* L3D 2.16 (#890): how high (game units) a man is off the ground: the hop, the leap (its top is the moment the ball arrives), the interceptor's jump. The ball goes up with him */
    function upOf(id) { const g = state.grab; if (ppHopZ(state, id) > 0) return 10 * ppHopZ(state, id); if (ev.pickT !== null && state.ball && state.ball.carrier === id && state.t - ev.pickT < 0.55 && G.PPSPR && G.PPSPR.jump) return G.PPSPR.jump(state.t - ev.pickT); if (g && g.id === id && ppLeaps(state)) { const u = (state.t - g.at) / 0.3; return u > -1 && u < 1 ? Math.max(3, Math.min(10, 4 + 9 * ((ppBallAt(state) || 2.2) - 2.05))) * (1 - u * u) : 0; } return 0; }
    function overK(id) { const g = state.grab; if (!g || g.id !== id || !ppLeaps(state)) return 0; const u = Math.max(0, Math.min(1, (state.t - g.at) / 0.38)); return 1 - u * u * (3 - 2 * u); }      /* 2.19 (owner: the ball was too low): 1 = he has it over his head, 0 = down at his side */
    /* L3D 1.67 (#577, owner: 'they walk or run there with moving legs, or they snap into place'): each man's real speed on the field, and his own run cycle: the faster he goes, the faster the legs (they turned at one speed) */
    const MV = {}; let cutS = false, LIE = [];
    function cutMen() { mem = {}; for (const k in MV) delete MV[k]; for (const k in FALLS) delete FALLS[k]; cutS = true; }      /* L3D 2.02 (#826): a film's CUT. Only the camera's memory was emptied: MV still held where each man was before the jump, so back at the line-up some counted as running, stood up for a quarter of a second and then all went into the stance together */
    let mvSt = null;
    function moveStep(dt) { if (state !== mvSt) { mvSt = state; if (dt > 0 && state.phase !== 'live') { let n = 0; state.players.forEach(function (p) { const m = MV[p.id]; if (m && Math.hypot(p.x - m.x, p.y - m.y) > Math.max(1, 30 * dt)) n++; }); if (n > 2) for (const k in MV) delete MV[k]; } }      /* 2.02 (#826): a new line-up where men jump (AGAIN, REPLAY LAST PLAY) is a cut for all of them */
      state.players.forEach(function (p) { let m = MV[p.id]; if (!m) m = MV[p.id] = { x: p.x, y: p.y, v: 0, ph: (p.id ? String(p.id).length * 0.37 : 0) % 1 };
      const d = Math.hypot(p.x - m.x, p.y - m.y), v = dt > 0 ? d / dt : 0; m.x = p.x; m.y = p.y; if (state.cut || v > 30) m.v = 0; else m.v += (v - m.v) * Math.min(1, 14 * dt); m.ph = (m.ph + dt * Math.min(2.8, 1.05 + 0.14 * m.v)) % 1; }); }
    const FALLS_S = { st: null }; let ballK = 1;      /* L3D 1.61: the ball sits in a bigger man's hands, and eases to its true height in the air */
    function drawMen(now, dt) {
      if (state !== FALLS_S.st) { FALLS_S.st = state; if (state.phase === 'pre' || state.cut) for (const k in FALLS) delete FALLS[k]; }      /* a new line-up or a cut: everyone is up */
      drawHot(); moveStep(dt); const wasCut = cutS;
      const L = [], LN = [];
      state.players.forEach(function (p) {
        const q = cam3(p.x, p.y, 0); if (q[2] < SPR.NEAR || p.id === camNow.hideQb || camNow.nearOff && p.side === (PP_EYES.def ? 'def' : 'off') && Math.hypot(p.x - camNow.p[0], -p.y - camNow.p[1]) < camNow.nearOff) return; const a = toScr(q, W(), H()), s = yardPx(p.x, p.y, 0) * manK(); if (s < 0.5) return;
        const fc = p.facing || 0, a2 = scr(p.x + Math.cos(fc), p.y + Math.sin(fc), 0), face = a2.hide ? 1 : (a2.x >= a.x ? 1 : -1), u = p.side === 'off' ? uni.off : uni.def;
        let view = 'side'; if (S.camView === 'behind' && camNow) { const fx = camNow.f[0], fy = camNow.f[1], fl = Math.hypot(fx, fy) || 1, dot = (Math.cos(fc) * fx - Math.sin(fc) * fy) / fl, was = VIEWM[p.id];      /* 1.52 (#464): his facing against the camera's, on the grass (y mirrored as the 3D look's) */
          view = dot > (was === 'back' ? 0.6 : 0.72) ? 'back' : dot < -(was === 'front' ? 0.6 : 0.72) ? 'front' : 'side'; VIEWM[p.id] = view; }      /* 44 / 53 degrees: a little stickiness so a man turning doesn't flicker */
        let ps = poseOf(p); const F = fallStep(p, ps, a.x, face, dt);
        /* 2.14 (owner's film, Dec 30: 'end of play, 2 players overlapping'): a man on his feet steps back behind the men who lie there (LIE = where they lay in the last picture) */
        let back = 0; { const m = MV[p.id]; if (m) { let want = 0; if (state.phase === 'dead' && !F && ps !== 'down') LIE.forEach(function (q) { const x0 = Math.min(q.x, q.x + q.dir * 1.9 * q.s) - 0.4 * s, x1 = Math.max(q.x, q.x + q.dir * 1.9 * q.s) + 0.4 * s; if (a.x > x0 && a.x < x1 && a.y > q.y - 0.45 * s && a.y < q.y + 0.5 * s) { want = Math.max(want, (a.y - q.y) / s + 0.45); back = Math.max(back, q.d + 0.05); } }); if (state.phase !== 'dead') m.cl = 0; const c0 = m.cl || 0; m.cl = wasCut ? want : c0 + Math.max(-3 * dt, Math.min(3 * dt, want - c0)); if (Math.abs(want - m.cl) > 0.04 && ps === 'stand') ps = 'run'; a.y -= m.cl * s; } }
        const off = F && F.kind === 'dive' && !(state.grab && state.grab.id === p.id) ? Math.max(0, Math.min(1, (F.k - FALL.HIT) / 0.45)) * Math.max(0, s - (F.sep || 0)) : 0;      /* the tackler lands across the runner's legs, not exactly on him */
        if (F && ps === 'down' && F.k > 0.4) LN.push({ x: a.x - F.dir * 1.0 * off, y: a.y, s: s, dir: F.dir, d: q[2] });
        L.push({ d: Math.max(back, q[2]) - (off > 0 ? 1.5 : 0), x: a.x - (F ? F.dir : 0) * 1.0 * off, y: a.y + 0.3 * off, s: s, o: { fall: F, face: face, pose: ps === 'down' && F && F.k < 0.7 ? 'run' : ps, t: F && ps === 'down' ? 0.08 : ps === 'run' && MV[p.id] ? MV[p.id].ph / 1.6 : now / 1000 + (p.id ? String(p.id).length : 0), jersey: u.jersey, trim: u.trim, helmet: u.helmet, pants: u.pants, skin: u.skin, num: p.num, pos: p.pos, side: p.side, id: p.id, view: view, flash: shkM.flash && shkM.flash.id === p.id ? shkM.flash.f : 0, miss: ev.miss[p.id] !== undefined && state.t - ev.miss[p.id] < 0.5 ? state.t - ev.miss[p.id] : undefined,
          jump: upOf(p.id), tone: toneOf(p) } });
      });
      if (wasCut) cutS = false; LIE = LN;
      L.sort(function (a, b) { return b.d - a.d; }); L.forEach(function (m) { figure(ctx, m.x, m.y, m.s, m.o); });
    }
    /* L3D 1.66 (#568): who has the ball: the 3D look's yellow ring (L3D_BALLRING) under him, in every camera: a small tinted disc at his feet, so it doesn't read as the landing ring (bigger, open, out in the field) */
    const CR = { id: null, st: null };
    function carrierId() { const b = state.ball; if (CR.st !== state) { CR.st = state; if (state.phase !== 'between') CR.id = null; } if (!b || state.phase === 'pre') return null; if (state.phase === 'between') { const w = CR.id === null || CR.loose ? null : state.players.find(function (q) { return q.id === CR.id; }); return w && w.btw !== 'set' && !state.cut ? w.id : null; }      /* L3D 1.70: and when he gets up and walks back, as in the 3D look (it dropped to his feet as he rose); from his spot on it lies at the next line-up's center */      /* L3D 1.69 (#586): he keeps the ball while he lies there; it was at his feet */ CR.loose = state.outcome === 'INCOMPLETE' || state.outcome === 'FUMBLE'; let id = (b.state === 'held' || b.state === 'carried' || b.state === 'picked') && b.carrier !== null && b.carrier !== undefined ? b.carrier : null; if (id === null && b.state === 'held' && !state.kick) { const q = state.players.find(function (o) { return o.side === 'off' && o.pos === 'QB'; }); if (q) id = q.id; }      /* the engine names no carrier while the QB holds it */ if (id !== null) CR.id = id;
      return id !== null ? id : state.phase === 'dead' && state.outcome !== 'INCOMPLETE' && state.outcome !== 'FUMBLE' ? CR.id : null; }
    /* L3D 1.99 (#816): REAL QB sees sharp only in the middle: the picture small (a cheap blur) laid over itself toward the edges, and darker there. The tags and buttons are drawn after it */
    const SOFT = { a: null, b: null, k: '' };
    /* L3D 2.00 (#818): MINIATURE: soft above and below the band at the players, as a toy looks in a close-up photo; the colors are made stronger by the canvas's own style (tint) */
    const TILT = { a: null, k: '' }; let tinted = null;
    function tint(k) { if (tinted === null && !k) return; if (tinted === null) tinted = canvas.style ? canvas.style.filter || '' : ''; const f = k ? 'saturate(' + k + ') contrast(1.06)' : tinted; if (canvas.style && canvas.style.filter !== f) canvas.style.filter = f; if (!k) tinted = null; }
    function spotDark(byId) {      /* 2.01 (#819): a small copy of the picture, dark and pale, with holes where the light falls, laid over it */
      const w = W(), h = H(), Q = L3D_SPOT, k = ppSpotK(SPOT), u = h / 390; if (!TILT.d) TILT.d = document.createElement('canvas'); const d = TILT.d; if (d.width !== w || d.height !== h) { d.width = w; d.height = h; } const c = d.getContext('2d');
      c.globalCompositeOperation = 'copy'; c.drawImage(canvas, 0, 0); c.globalCompositeOperation = 'saturation'; c.fillStyle = 'rgba(128,128,128,' + (1 - Q.COL) + ')'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'source-over'; c.fillStyle = 'rgba(0,0,0,' + (1 - Q.DARK) + ')'; c.fillRect(0, 0, w, h); c.globalCompositeOperation = 'destination-out';
      const hole = function (id, a, m) { const p = byId[id]; if (!p) return; const q = scr(p.x, p.y, SPR.H * manK() * 0.5); if (q.hide) return; const r = Math.max(Q.R * u, yardPx(p.x, p.y, 0) * manK() * SPR.H * 0.72) * m, e = Q.EDGE * u, g = c.createRadialGradient(q.x, q.y, Math.max(1, r - e), q.x, q.y, r + e); g.addColorStop(0, 'rgba(0,0,0,' + a + ')'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(q.x - r - e, q.y - r - e, 2 * (r + e), 2 * (r + e)); };
      SPOT.weak.forEach(function (id) { hole(id, Q.WEAK, Q.WR); }); SPOT.ids.forEach(function (id) { hole(id, 1, 1); }); ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = k; ctx.drawImage(d, 0, 0); ctx.restore();
    }
    function tiltSoft(m) {
      const w = W(), h = H(), sw = Math.max(40, Math.round(w / 6)), sh = Math.max(20, Math.round(h / 6)), key = sw + 'x' + sh; if (TILT.k !== key) { TILT.k = key; TILT.a = document.createElement('canvas'); TILT.a.width = sw; TILT.a.height = sh; }
      const c = TILT.a.getContext('2d'), y = (1 - m.y) / 2, b = m.band / 2, f = m.fall / 2, g = c.createLinearGradient(0, 0, 0, sh), st = function (p, a) { g.addColorStop(Math.max(0, Math.min(1, p)), 'rgba(0,0,0,' + a + ')'); };
      c.globalCompositeOperation = 'copy'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'medium'; c.drawImage(canvas, 0, 0, sw, sh); st(0, Math.min(1, Math.max(0, (y - b) / f))); st(y - b - f, 1); st(y - b, 0); st(y + b, 0); st(y + b + f, 1); st(1, Math.min(1, Math.max(0, (1 - y - b) / f))); c.globalCompositeOperation = 'destination-in'; c.fillStyle = g; c.fillRect(0, 0, sw, sh);
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low'; ctx.drawImage(TILT.a, 0, 0, w, h); ctx.restore();
    }
    function softEdge(k) {
      const w = W(), h = H(), sw = Math.max(40, Math.round(w / 6)), sh = Math.max(20, Math.round(h / 6)), key = sw + 'x' + sh; if (SOFT.k !== key) { SOFT.k = key; SOFT.a = document.createElement('canvas'); SOFT.a.width = sw; SOFT.a.height = sh; }
      const c = SOFT.a.getContext('2d'), G = function (g, a, b, r, z) { const q = c.createRadialGradient(sw / 2, sh / 2, sw * a, sw / 2, sh / 2, sw * b); q.addColorStop(0, 'rgba(' + r + ',0)'); q.addColorStop(1, 'rgba(' + r + ',' + z + ')'); c.globalCompositeOperation = g; c.fillStyle = q; c.fillRect(0, 0, sw, sh); };
      c.globalCompositeOperation = 'copy'; c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'medium'; c.drawImage(canvas, 0, 0, sw, sh); G('source-atop', 0.24, 0.56, '4,8,14', 0.42); G('destination-in', 0.21, 0.44, '0,0,0', k);      /* small, darker outwards, clear in the middle; one drawing over the whole picture */
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'low'; ctx.drawImage(SOFT.a, 0, 0, w, h); ctx.restore();
    }
    /* L3D 2.36 (#917 point 2): the ring starts big on the man who just got the ball by a handoff, a pitch or a keep, as in 3D; still with REDUCE MOTION */
    const GOT = { st: null, c: null, id: null, t: 0, n: 0 };
    function gotBig(p) { const b = state.ball, c = b.state === 'carried' ? b.carrier : null, nw = GOT.st !== state || state.t < GOT.n - 0.001; if (nw) { GOT.st = state; GOT.c = c; GOT.id = null; } GOT.n = state.t;
      if (!nw && c !== null && c !== undefined && c !== GOT.c) { GOT.c = c; if (state.run && !state.kick && (state.hand || state.rev) && state.phase === 'live' && p.id === c && p.side === 'off') { GOT.id = c; GOT.t = state.t; } }
      const f = GOT.id === p.id && state.phase === 'live' && !ppCalm() ? Math.max(0, 1 - (state.t - GOT.t) / 0.55) : 0; return 1 + 1.5 * f * f; }
    function drawCarrier(byId) {
      const hd = handOn(), p = byId[carrierId()]; if (!p || hd && hd.kind === 'toss' && hd.phase === 'give' || state.phase === 'between' && p.btw !== 'down') return; const r = 0.78 * manK() * gotBig(p), q = scr(p.x, p.y, 0); if (q.hide) return; const px = yardPx(p.x, p.y, 0); ctx.save(); ctx.beginPath(); let st = false;
      for (let i = 0; i <= 28; i++) { const a = i / 28 * Math.PI * 2, s = scr(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r, 0); if (s.hide) continue; if (st) ctx.lineTo(s.x, s.y); else { ctx.moveTo(s.x, s.y); st = true; } }
      ctx.closePath(); ctx.fillStyle = 'rgba(255,212,0,' + (0.2 * Math.pow(0.78 * manK() / r, 3)).toFixed(3) + ')'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = Math.max(3, px * 0.24); ctx.stroke(); ctx.strokeStyle = '#ffd400'; ctx.lineWidth = Math.max(1.8, px * 0.13); ctx.stroke(); ctx.restore();
    }
    /* L3D 1.66 (#568): the ball out of his hands points along its path as the camera sees it (seen end-on it is short and round); a kick turns end over end. Same size, colours and height as CLASSIC's ball. */
    const AX = { x: 1, y: 0, z: 0, px: null, py: 0, pz: 0, st: null };
    function flyBall(x, y, z, R, air) {
      if (AX.st !== state) { AX.st = state; AX.px = null; AX.x = 1; AX.y = 0; AX.z = 0; }
      if (AX.px !== null && air) { const dx = x - AX.px, dy = y - AX.py, dz = z - AX.pz, d = Math.hypot(dx, dy, dz); if (d > 0.02 && d < 6) { AX.x = dx / d; AX.y = dy / d; AX.z = dz / d; } } AX.px = x; AX.py = y; AX.pz = z;
      let ux = AX.x, uy = AX.y, uz = air ? AX.z : 0; const K = state.kick; if (air && K && K.out && !/^punt/.test(K.type)) { const a = state.t * 12, h = Math.hypot(ux, uy) || 1; ux = ux / h * Math.cos(a); uy = uy / h * Math.cos(a); uz = Math.sin(a) * 2.4; }
      const at = function (k) { const s = scr(x + ux * k, y + uy * k, 0); return s.hide ? null : [s.x, s.y - 5 * R * uz * k]; }, g = scr(x, y, 0), a = at(-0.5), b = at(0.5); if (g.hide || !a || !b) return;
      const vx = b[0] - a[0], vy = b[1] - a[1], f = Math.min(1, Math.hypot(vx, vy) / (12 * R)), L = Math.sqrt(2.2 * 2.2 + (3.9 * 3.9 - 2.2 * 2.2) * f * f), n = 2.2, yy = -3 - z * 5;
      ctx.save(); ctx.setTransform(R, 0, 0, R, g.x, g.y); ctx.fillStyle = 'rgba(0,0,0,.35)'; ctx.beginPath(); ctx.ellipse(0, 1, 3.3, 1.1, 0, 0, 7); ctx.fill();
      ctx.translate(0, yy); ctx.rotate(Math.hypot(vx, vy) > 0.01 ? Math.atan2(vy, vx) : 0); const c = n * (1 + 0.32 * f), t = L * (0.55 - 0.25 * f);      /* rounder end-on, pointed from the side */
      ctx.beginPath(); ctx.moveTo(-L, 0); ctx.bezierCurveTo(-L + (1 - f) * 0.2, -t * (1 - f), -t, -c, 0, -n); ctx.bezierCurveTo(t, -c, L - (1 - f) * 0.2, -t * (1 - f), L, 0); ctx.bezierCurveTo(L - (1 - f) * 0.2, t * (1 - f), t, c, 0, n); ctx.bezierCurveTo(-t, c, -L + (1 - f) * 0.2, t * (1 - f), -L, 0); ctx.closePath();
      ctx.fillStyle = '#8a4b1f'; ctx.fill(); ctx.strokeStyle = '#5a2d10'; ctx.lineWidth = 0.5; ctx.stroke();
      ctx.strokeStyle = '#fff'; ctx.lineWidth = 0.55; const lc = 0.5 + 0.9 * f; ctx.beginPath(); ctx.moveTo(-lc, -0.4); ctx.lineTo(lc, -0.4); ctx.stroke(); ctx.restore();
    }
    /* L3D 1.89 (#779, owner: '3d has a trailer on the ball flight to help see it. can that be added to the other mode'): a light band behind a thrown ball, thin and faint at its tail, over a dark one so it shows on light grass. The last T seconds of the
       play's own clock, so a pause adds nothing and slow motion keeps its length. Gone at the catch, the pick or the ground. LW, DW = how wide at the ball, in the ball's own pixels (it is 4.4 thick) */
    const TRL = { T: 0.4, LW: 3, DW: 5, pts: [], st: null };
    function trailOff() { TRL.pts.length = 0; }
    function drawTrail(x, y, z, k) {      /* the ball's spot, its drawn height, and its size against the men */
      const L = TRL.pts, t = state.t || 0, l = L[L.length - 1]; if (TRL.st !== state || l && (t < l.t || t - l.t > 0.2 || Math.hypot(x - l.x, y - l.y) > 9)) { L.length = 0; TRL.st = state; }      /* a new play or a jump in a replay starts afresh */
      if (!L.length || Math.hypot(x - l.x, y - l.y, z - l.z) > 0.05) L.push({ x: x, y: y, z: z, k: k, t: t }); while (L.length && t - L[0].t > TRL.T) L.shift();
      const P = []; L.forEach(function (q, i) { const g = scr(q.x, q.y, 0); if (g.hide) return; const R = yardPx(q.x, q.y, 0) / 12 * q.k, s = { x: g.x, y: g.y - (3 + q.z * 5) * R, R: R, a: 1 - (t - q.t) / TRL.T }, p = P[P.length - 1]; if (!p || i === L.length - 1 || Math.hypot(s.x - p.x, s.y - p.y) > 2) P.push(s); });
      const n = P.length; if (n < 2) return; const a = P[0], b = P[n - 1]; if (Math.hypot(b.x - a.x, b.y - a.y) < 3 * b.R) return;
      const N = P.map(function (p, i) { const q = P[Math.max(0, i - 1)], r = P[Math.min(n - 1, i + 1)], d = Math.hypot(r.x - q.x, r.y - q.y) || 1; return [-(r.y - q.y) / d, (r.x - q.x) / d]; });
      const MN = Math.max(0.8, H() / 330);      /* never thinner than this at the ball, half its width in pixels */
      ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0);
      [[TRL.DW, '8,14,10', 0.45, 1.1], [TRL.LW, '255,255,235', 0.95, 0]].forEach(function (c) { const gr = ctx.createLinearGradient(a.x, a.y, b.x, b.y); gr.addColorStop(0, 'rgba(' + c[1] + ',0)'); gr.addColorStop(0.45, 'rgba(' + c[1] + ',' + c[2] * 0.7 + ')'); gr.addColorStop(1, 'rgba(' + c[1] + ',' + c[2] + ')'); ctx.fillStyle = gr; ctx.beginPath();
        const h = function (i) { return (Math.max(MN, c[0] / 2 * P[i].R) + c[3] * MN) * (0.3 + 0.7 * Math.max(0, P[i].a)); }; for (let i = 0; i < n; i++) ctx.lineTo(P[i].x + N[i][0] * h(i), P[i].y + N[i][1] * h(i)); for (let i = n - 1; i >= 0; i--) ctx.lineTo(P[i].x - N[i][0] * h(i), P[i].y - N[i][1] * h(i)); ctx.closePath(); ctx.fill(); });
      ctx.restore();
    }
    /* L3D 1.73 (#619): THE HANDOFF, from the pack's state.hand (pack 60): the ball is drawn where the pack has it, out of the QB's hands and into the back's, with the QB's two arms reaching it out */
    function handOn() { const H = state.hand; return H && state.phase === 'live' && (H.phase === 'open' || H.phase === 'reach' || H.phase === 'give') && !(H.kind === 'toss' && H.phase === 'give' && H.k >= 1) ? H : null; }
    function handArms(p, bx, by, R, tone) {
      const P = G.PPSPR, g = scr(p.x, p.y, 0); if (g.hide || !P || !P.SK || Math.abs(bx - g.x) < 2.2 * R) return;      /* the ball straight in front of or behind him: no arms to see */ const u = p.side === 'off' ? uni.off : uni.def, dx = bx - g.x, sd = Math.max(-1, Math.min(1, dx / (4 * R))), sy = g.y - 10.2 * R;
      const L = [[g.x + sd * 1.2 * R - 1.9 * R * (1 - Math.abs(sd)), sy - 0.5 * R, bx - 1.1 * R, by - 0.7 * R], [g.x + sd * 2.0 * R + 1.9 * R * (1 - Math.abs(sd)), sy + 0.5 * R, bx - sd * 1.2 * R + 1.1 * R * (1 - Math.abs(sd)), by + 0.7 * R]];
      ctx.save(); ctx.lineCap = 'round'; [['#10131c', 2.9, 0, 1], [P.SK[tone % P.SK.length][0], 1.9, 0, 1], [u.jersey, 2.1, 0, 0.42]].forEach(function (s) { ctx.strokeStyle = s[0]; ctx.lineWidth = s[1] * R; L.forEach(function (q) { ctx.beginPath(); ctx.moveTo(q[0], q[1]); ctx.lineTo(q[0] + (q[2] - q[0]) * s[3], q[1] + (q[3] - q[1]) * s[3]); ctx.stroke(); }); });
      ctx.fillStyle = u.trim; L.forEach(function (q) { ctx.beginPath(); ctx.arc(q[2], q[3], 1.05 * R, 0, 7); ctx.fill(); }); ctx.restore();
    }
    function drawBall(byId, early) {      /* early = before the men: the ball while it is still past or under the center */
      if (!early && !(state.ball && state.ball.state === 'air' && state.phase === 'live' && !state.kick)) trailOff();
      const b = state.ball; if (!b || camNow.hideQb && (b.state === 'held' && !PP_EYES.def || b.state === 'carried' && b.carrier === camNow.hideQb)) return; const CM = G.PPSPR && G.PPSPR.ball ? centerMan() : null; if (CM && state.phase !== 'live') return;      /* L3D 1.87: he has his hand on it, centerFigure draws it */
      { const under = state.phase === 'live' && !state.kick && b.state === 'held' && state.t < 0.07; if (!!early !== under) return; } let x = b.x, y = b.y, z = b.height || 0; const HD = handOn(), fly = HD && HD.kind === 'toss' && HD.phase === 'give';
      { const K = state.kick; if (K && (K.type === 'ko' || K.type === 'koret') && !K.out) { const t0 = scr(x, y, 0), t1 = scr(x, y, 0.3), w = Math.max(1.5, yardPx(x, y, 0) * 0.12); if (!t0.hide && !t1.hide) { ctx.fillStyle = '#ff7a1a'; ctx.beginPath(); ctx.moveTo(t0.x - w, t0.y); ctx.lineTo(t0.x + w, t0.y); ctx.lineTo(t1.x, t1.y); ctx.closePath(); ctx.fill(); } z = Math.max(z, 0.3); } }      /* 1.53 (#465): the kickoff tee */
      const cid = carrierId(), mine = cid !== null && !!byId[cid];      /* 1.66 (#568): after the whistle it stays in his arms (after a sack it hung in the air) */
      if (mine && !HD) { const c = byId[cid]; x = c.x; y = c.y; z = 1.1; }
      { const A = state.pa; if (A && A.at !== undefined && A.at !== null && b.state === 'held' && byId[A.by] && byId[b.carrier] && byId[b.carrier].pos === 'QB') { const u = state.t - A.at, k = u > -0.2 && u < 0.42 ? Math.min(1, (u + 0.2) / 0.32) * Math.min(1, (0.42 - u) / 0.2) : 0, r = byId[A.by]; if (k > 0) { x += (r.x - x) * 0.45 * k; y += (r.y - y) * 0.45 * k; z = 1.1 - 0.15 * k; } } }      /* L3D 1.57 (#488): the play fake: the ball goes out to the back's belly and back */
      if (b.state === 'snap' || state.phase === 'pre') z = 0.15;
      const snT = state.hand && state.hand.t0 < 0.22 ? Math.max(0.1, state.hand.t0) : 0.22;
      if (!state.kick && (state.phase === 'pre' || state.phase === 'live' && b.state === 'held' && state.t < snT)) {      /* 1.66: before the snap it lies under the center's hand (it lay by the QB), then goes back to the QB, as in the 3D look */
        const C = state.players.find(function (q) { return q.side === 'off' && (q.pos === 'C' || q.id === 'C'); }) || state.players.filter(function (q) { return q.side === 'off' && !/^(QB|RB|WR|TE|FB)/.test(q.pos || ''); }).sort(function (m, n) { return Math.abs(m.y - state.ball.y) - Math.abs(n.y - state.ball.y); })[0];
        if (C && Math.abs(C.y - y) < 4) { const k = state.phase === 'pre' ? 0 : Math.min(1, state.t / snT), fx = C.x + 0.4; x = fx + (x - fx) * k; y = C.y + (y - C.y) * k; z = 0.05 + (z - 0.05) * k; } }
      const spot = state.phase === 'between' && !mine && CR.id !== null && !CR.loose;
      if (spot) { const ln = state.players.filter(function (q) { return q.side === 'off' && !/^(QB|RB|WR|TE|FB)/.test(q.pos || ''); }).sort(function (m, n) { return m.y - n.y; }), C = ln[ln.length >> 1]; if (!C || C.btw !== 'set') return; x = C.x + 0.55; y = C.y; z = 0.15; }      /* L3D 1.70: spotted for the next snap, once the center is there */
      { const g = state.grab; if (g && ppLeaps(state) && b.state === 'air' && state.phase === 'live' && state.t > g.at - 0.3) { const k = Math.min(1, (state.t - g.at + 0.3) / 0.3); z += k * k * (1.6 * manK() + 0.9); } }      /* 2.16: into the hands of the man up in the air */
      if (x === undefined || y === undefined) return; const p = scr(x, y, z), s = yardPx(x, y, z); if (p.hide) return;
      if (G.PPSPR && G.PPSPR.ball) { const g = scr(x, y, 0), K1 = manK(), inHand = !!mine && !fly; ballK += ((inHand ? K1 : 1) - ballK) * 0.15; if (inHand && ballK > K1 * 0.98 || K1 === 1) ballK = K1; const R = Math.max(0.05, yardPx(x, y, 0) / 12) * K1; if (g.hide) return; const F = inHand ? FALLS[cid] : null; const an = F ? fallLean(F).ang : 0, ovB = inHand && !F ? overK(cid) : 0, upB = inHand ? upOf(cid) * (F ? Math.max(0, 1 - F.k / FALL.HIT) : 1) : 0; z += (upB / 5 + ovB * 2.9) * K1 / ballK; if (F) { g.x += Math.sin(an) * z * 12 * R; z = Math.max(0.12, z * Math.cos(an)); }      /* 1.65: the ball goes down in his arms */ if (!inHand && !spot && state.phase !== 'pre' && b.state !== 'snap') { if (b.state === 'air' && state.phase === 'live' && !state.kick) drawTrail(x, y, z * ballK / K1, ballK); flyBall(x, y, z * ballK / K1, R * ballK / K1, b.state === 'air' || !!fly); return; } AX.px = null; if (HD && (HD.phase === 'reach' && state.t > snT || HD.phase === 'give' && HD.kind !== 'toss' && HD.k < 0.7) && byId[HD.qb]) { const q = byId[HD.qb]; handArms(q, g.x, g.y - (3 + z * 5) * R, R, q.skin !== undefined ? q.skin | 0 : String(q.id).charCodeAt(String(q.id).length - 1) % 3); } const bk = inHand && S.camView === 'behind' && !HD && state.phase !== 'pre' ? 0.6 : 1, Rb = R * bk; if (F) z += Math.abs(Math.sin(an)) * 1.0; if (bk < 1 && Math.cos(byId[cid].facing || 0) > 0.6) g.x += 5.2 * (1 - ovB) * Math.max(0, Math.cos(an)) * R;      /* 2.16: lying down it is at his chest, not past his helmet */ ctx.save(); ctx.setTransform(Rb, 0, 0, Rb, 0, 0); G.PPSPR.ball(ctx, g.x / Rb, g.y / Rb, z * ballK / K1 / bk); ctx.restore(); return; }      /* CLASSIC's ball: given its spot on the grass in game units and its height; it draws its own shadow */
      ctx.fillStyle = '#7a4a22'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1; ctx.beginPath(); ctx.ellipse(p.x, p.y, Math.max(2, s * 0.25), Math.max(1.5, s * 0.15), 0, 0, 7); ctx.fill(); ctx.stroke();
    }
    /* L3D 1.77 (#644): A SLOW PHONE, as in the 3D view (packdoor3d.js): the field and the men are drawn with fewer pixels, one step at the next play (2 a point, then 1.5, then 1); tags, rings and the throw marks lie on the overlay and stay
       sharp. v.perf() answers with the same names. The check is the time between frames over the first live seconds: this look has no way to ask the graphics chip when it is done */
    const SLOW = { N: 120, MS: 40, SHARE: 0.3, MAX: 1000, DOWN: 29.5, HALF: 0.5, CHECK: 90, GOOD: 19, MID: 31 }, SP = { step: 0, n: 0, s: 0, m: 0, last: 0, due: false, bad: false, share: null, g: [], res: null, ms: null };
    if (/^(good|middle|slow)$/.test(opts.perf || '')) { SP.res = opts.perf; SP.step = opts.perf === 'middle' ? 1 : opts.perf === 'slow' ? 2 : 0; }
    function perfFrame(now) { const ms = SP.last ? now - SP.last : 0; SP.last = state.phase === 'live' && !state.__film && !(typeof document !== 'undefined' && document.hidden) ? now : 0; if (!(ms > 0) || ms > SLOW.MAX) return;
      if (!SP.res) { SP.g.push(ms); if (SP.g.length >= SLOW.CHECK) { const q = SP.g.sort(function (a, b) { return a - b; }); SP.ms = +q[q.length >> 1].toFixed(1); SP.res = SP.ms <= SLOW.GOOD ? 'good' : SP.ms <= SLOW.MID ? 'middle' : 'slow'; SP.g = []; if (SP.ms > SLOW.MID && SP.ms < 36 && opts.saver !== false) SP.res = opts.saver ? 'good' : 'middle'; } }      /* an even 33 is BATTERY SAVER's 30 a second, or may be: never called slow */
      if (SP.due || SP.step > 1) return; SP.n++; if (ms > SLOW.MS) SP.s++; if (ms > SLOW.DOWN) SP.m++; if (SP.n < SLOW.N) return; SP.share = SP.s / SP.n; if (SP.share >= SLOW.SHARE || opts.saver === false && SP.m / SP.n >= SLOW.HALF) SP.due = true; SP.n = SP.s = SP.m = 0; }
    const SAYM = {}, STOP = ppStop();
    const api = {
      /* L3D 2.01 (#819, #811): v.spot({ ids, word, weak }) | null: all dark but one or two men; v.final({ me, opp, win, meName, oppName }) -> ms it wants (0 = none) | null */
      board: boardSet, boardInfo: function () { return { form: BRD.form, painted: BRD.m.n || 0 }; }, halftime: function (on) { FIN = ppHalfSet(on, BRD.o ? PPBOARD.dims(brdBig(), BRD.o.kind).z : 0); return FIN && !ppCalm() && S.camView !== 'classic' ? L3D_HALF.MS : 0; },      /* L3D 2.05 (#841) */
      spot: function (s) { SPOT = ppSpotSet(s); return !!SPOT; }, final: function (o) { FIN = ppFinalSet(o); return FIN ? L3D_FINAL.MS : 0; },
      say: function (t, o) { return ppSaid(SAYM, t, o, opts.words); },      /* 2.08 (#848) */
      words: function (o) { opts.words = o; return o; }, said: function () { return { count: SAYM.count || 0, log: SAYM.log || [] }; },      /* L3D 1.80: the little words: true, false or { skip: ['SACK!'] }, also in the middle of a game */
      hitStop: function (on) { opts.hitStop = !!on; return !!on; }, stops: function () { return STOP.n; },      /* L3D 1.81 (#663): the short freeze on a sack or a hard hit */
      hitFx: function (on) { opts.hitFx = !!on; return !!on; },      /* L3D 1.79 (#659): the switch Hit effects, also in the middle of a game */
      saver: function (on) { opts.saver = !!on; return !!on; },      /* L3D 1.78 (#651): BATTERY SAVER, also in the middle of a game: fewer pixels, and the men's next size does between plays too */
      perf: function () { return { step: SP.step, steps: 2, tooSlow: false, slowShare: SP.share, check: SP.res, ms: SP.ms, checking: !SP.res }; }, stats: function () { return { shots: BMPN.n, made: BMPN.made, late: BMPN.late, ahead: AHEAD.q.length, fields: FC.builds }; },
      credit: '', version: typeof L3D_VERSION !== 'undefined' ? L3D_VERSION : '?', canvas: canvas, look: 'SPRITES',
      prepare: function (onProgress) { if (onProgress) try { onProgress(1); } catch (e) {} return Promise.resolve(); },      /* nothing to load */
      show: function (st, evs, m) {
        if (st && st.phase === 'between') { btwOn = true; } else btwOn = false;
        if (st !== state) { lastState = state; state = st; }
        events = evs || events || []; marks = m || {}; readEvents();
      },
      draw: function () {
        if (gone || paused || !state) return;
        { const r = canvas.getBoundingClientRect ? canvas.getBoundingClientRect() : null, k = Math.min([opts.saver === true ? 1.5 : 2, 1.5, 1][SP.step], (G.devicePixelRatio || 1)); let w2 = r && r.width ? Math.round(r.width * (opts.ratio || k)) : canvas.width; let h2 = r && r.height ? Math.round(r.height * (opts.ratio || k)) : canvas.height;
          if (overlay && overlay !== canvas && !(r && r.width)) { w2 = overlay.width || w2; h2 = overlay.height || h2; }      /* L3D 1.46 (#432): the field canvas draws at the device's own pixels (up to 2 a point), not the overlay's;
                                                                                                                   marks, project() and touch stay in the overlay's pixels (scrO). Only with no layout size does it borrow the overlay's */
          if (canvas.width !== w2 || canvas.height !== h2) { canvas.width = w2; canvas.height = h2; } }
        const now = performance.now(), dt = lastT ? Math.min(0.1, (now - lastT) / 1000) : 1 / 60; lastT = now; perfFrame(now); STOP.rec(state, now / 1000); if (STOP.held(now / 1000)) return; BMPN.f++; BMPN.left = state.phase === 'live' ? BUD.live : BUD.calm;
        if (!btwOn && typeof PP.coast === 'function' && state.phase === 'dead' && !state.__film && opts.coast !== false) try { PP.coast(state, dt); } catch (e) {}      /* the men glide to a stop (pack 15), as in the 3D look */
        const fresh = state !== mem.st; mem.st = state; if (fresh && SP.due && (state.phase === 'pre' || state.phase === 'between')) { SP.due = false; SP.step++; } lens(fresh ? 0 : dt, fresh); if (!camNow) return; { const ch = canvas.clientHeight || H(), cw = canvas.clientWidth || W(), q = ppShake(shkM, state, events, dt, ch, { off: opts.hitFx === false, still: opts.saver === true || SP.step > 0 }); shk.x = shk.y = 0; const yl = marks.clear > 0 && state.phase === 'pre' ? scr(state.los, FW / 2, 0).y / H() * ch : NaN; shk.x = q.x / cw; shk.y = q.y / ch - ppLift(liftM, state, S.camView, marks.clear || 0, ch, yl, dt); }      /* L3D 1.55 (#475): the springs start over only on a new play (it said 'fresh' on every frame, so the sprite camera jumped straight to each new aim: the throw, the lead, the catch) */
        const stN = shkM.stop || 0; try { STOP.put(state, now / 1000);
        const byId = {}; state.players.forEach(function (p) { byId[p.id] = p; });
        mem.animMs = (mem.animMs === undefined ? now : mem.animMs) + dt * 1000 * (state.slow > 0 && state.slow < 1 ? state.slow : 1);      /* L3D 1.56 (#482): the run cycle slows with slow motion */
        brdLate = dt; drawField(); if (!SPOT && !FIN) drawRoutes(byId); drawCarrier(byId); drawSnapRing(); drawBall(byId, true); drawMen(mem.animMs, dt * (state.slow > 0 && state.slow < 1 ? state.slow : 1)); drawBall(byId); if (camNow.soft > 0.01) softEdge(camNow.soft); if (camNow.mini) tiltSoft(camNow.mini); tint(camNow.mini && canvas !== overlay ? camNow.mini.sat : 0); if (SPOT) spotDark(byId); ahead();
        if (octx !== ctx) octx.clearRect(0, 0, overlay.width, overlay.height);
        const qb = state.players.find(function (p) { return p.side === 'off' && p.pos === 'QB'; });
        const o = { noTags: marks.noTags, clear: marks.clear, snapTap: marks.snapTap, cols: marks.cols || null, colsField: marks.colsField || null, eyes: marks.eyes !== undefined ? marks.eyes : null, glyphs: marks.glyphs || ['X', 'Y', 'B', 'A', 'RB'], holding: marks.holding || null, aim: marks.aim || null, pullFrom: marks.pullFrom || null, pull: !!marks.pull, boxes: !!marks.boxes, rush: typeof marks.rush === 'number' ? marks.rush : null, drag: marks.drag || null, land: ev.batT === null ? ev.lastThrow : null, kick: marks.kick || null, cssK: overlay && overlay.clientWidth ? overlay.width / overlay.clientWidth : 1 };
        if (state.phase === 'between') o.btw = state, ppPull(octx, state, o, overlay ? overlay.width : W(), overlay ? overlay.height : H());      /* L3D 1.71 (#604): the circled man while they walk up */
        tagScr = state.phase === 'between' || !state.targets ? [] : ppMarks(octx, state, o, { qb: qb }, { scr: scrO, byId: byId, height: function (id) { return SPR.H * manK() + (state.grab && state.grab.id === id && ppLeaps(state) ? 1.3 * manK() * Math.max(0, 1 - Math.pow((state.t - state.grab.at) / 0.45, 2)) : 0); }, body: function () { return SPR.H * manK() * 0.78; }, drawnAt: function (r) { return r; } }, overlay ? overlay.width : W(), overlay ? overlay.height : H());
        if (marks.showRoutes !== false && !SPOT) ppPathWords(octx, state, { showRoutes: true, glyphs: marks.glyphs, cols: marks.cols, colsField: marks.colsField, cssK: o.cssK, keep: marks.keep, hole: marks.hole }, byId, function (x, y, z) { return scrO(x, y, z); }, overlay ? overlay.height : H(), SPR.H * manK() + 0.1);
        ppWords(octx, SAYM, state, events, { words: opts.words, cssK: o.cssK }, function (x, y, z) { return scrO(x, y, z); }, SPR.H * manK() + 0.15, overlay ? overlay.height : H());
        if (SPOT || FIN) { if (octx !== ctx) octx.clearRect(0, 0, overlay.width, overlay.height); if (SPOT) ppSpotMarks(octx, SPOT, byId, scrO, SPR.H * manK() + 0.1, o, OW(), OH()); if (FIN) ppFinalMarks(octx, FIN, o, OW(), OH()); }      /* 2.01: only these on it */
             /* L3D 1.80: the little words */
        } finally { STOP.back(); } STOP.hit(stN, now / 1000, opts.hitStop !== false && !shkM.quiet && !(opts.saver === true || SP.step > 0));      /* L3D 1.81 (#663) */
      },
      midfield: function (o) { if (!o) { MF.img = null; return; } const src = o.img || o; MF.w = o.w || 17; MF.h = o.h || MF.w * 23.77 / 17;
        if (typeof Blob !== 'undefined' && src instanceof Blob) { const im = new Image(); im.onload = function () { MF.img = im; }; im.src = URL.createObjectURL(src); }
        else if (typeof src === 'string') { const im = new Image(); im.onload = function () { MF.img = im; }; im.src = src; } else MF.img = src; },
      camera: function (v) { S.camView = v === 'side' || v === 'classic' ? v : 'behind'; S.qb = v === 'qb'; ppQbKick(false); mem = {}; },      /* 1.99 (#818): 'qb' = the QB camera */
      eyes: function (o) { return ppEyesSet(o); },      /* 2.13 (#875): the runner's or the QB's eyes on and off, see lens3d.js, L3D_EYES */
      cameraStyles: function (cam) { return ppCamStyles(cam || (S.qb ? 'qb' : S.camView)); },      /* 1.99: [{ id, label, where: 'all' | 'big' | 'practice', help }], for cam_preset */
      flip: function (on) { S.flip = !!on; mem = {}; }, flipped: function () { return S.flip; },
      resize: function () {}, pause: function (on) { paused = !!on; }, hurry: function () {}, walking: function () { return false; },      /* the engine owns the line-up (#396): nothing to hurry or wait for here */
      project: function (x, y, z) { const nq = camNow && ppQbNear(camNow.at, x, y, z || 0, OW(), OH(), scrO); if (nq) return nq; const p = scrO(x, y, z || 0), a = scrO(x + 1, y, z || 0), b = scrO(x, y + 1, z || 0); p.s = Math.max(Math.hypot(a.x - p.x, a.y - p.y), Math.hypot(b.x - p.x, b.y - p.y)); return p; },
      stickDir: function (sx, sy) { if (camNow && camNow.sd) return ppStickDir(camNow.sd[0], camNow.sd[1], sx, sy); return camNow ? ppStickDir(camNow.f[0], -camNow.f[1], sx, sy) : { x: -sy, y: sx }; },      /* 1.84: for a controller's stick and the arrow keys */
      aimDir: function (sx, sy) { if (PP_EYES.def || ppRunning(state) || camNow && camNow.at) return api.stickDir(sx, sy); const at = state ? ppAimAt(scrO, state) : { x: 50, y: FW / 2 }; return ppAimDir(scrO, at.x, at.y, sx, sy) || { x: sx, y: sy }; },
      tags: function () { return tagScr; },
      tagAt: function (sx, sy, slop) { let best = -1, bd = 1e9; const s2 = slop === undefined ? 14 : slop; tagScr.forEach(function (t) { if (!t) return; const d = Math.hypot(t.x - sx, t.y - sy); if (d <= t.r + s2 && d < bd) { bd = d; best = t.i; } }); return best; },
      cam: function () { return { project: api.project, aimDir: api.aimDir, get W() { return overlay ? overlay.width : W(); } }; },
      zoomOut: function (on) { S.wide = !!on; },      /* L3D 1.67 (#577): RT held before the snap: a wider picture until let go or the snap (the lab's PC_SNAPZ.out); every CAMERA */
      options: function (o) { if (o && Object.keys(o).some(function (k) { return /^cam[._]/.test(k); })) ppCamTune(ppCamFromOpts(o)); },      /* L3D 1.87 (#766, found by PC ENGINE; owner: 'changing camera views in settings doesn't seem to do anything'): the game calls this when a setting changes */
      camTune: function (t) { return ppCamTune(t === undefined ? undefined : (t && typeof t === 'object' && Object.keys(t).some(function (k) { return /^cam[._]/.test(k); }) ? ppCamFromOpts(t) : t)); },      /* L3D 1.55 (#475): a preset name ('broadcast', 'arcade', 'tight', 'high', 'pixel', 'coach', 'today'), dials {height, distance, fov, stiff, lead, swing, snapZoom, easeOut, reduce}, the game's saved cam.* values, or null (today's); no argument reads it back */
      cameraOptions: function () { return ppCamOptions(); },
      cameraTryList: function (cam) { return ppCamTryList(cam || S.camView); },      /* L3D 1.58 (#475 step 5): the presets for TRY CAMERAS, for this camera */      /* L3D 1.55 (#477): the camera rows for SETTINGS > STADIUM */
      cameraPresets: function () { return Object.keys(L3D_CAM_PRESETS).map(function (k) { const P = L3D_CAM_PRESETS[k]; return { id: k, label: P.label, help: P.help, cam: P.cam }; }); },
      camInfo: function () { return camNow ? { p: camNow.p.slice(), f: camNow.f.slice(), fov: Math.atan(camNow.t) * 360 / Math.PI } : null; },      /* 1.55 (#475): the camera as drawn, for checks */
      dispose: function () { gone = true; state = null; tint(0); }, memory: function () { return { canvases: overlay && overlay !== canvas ? 2 : 1, textures: 0, geometries: 0 }; }
    };
    /* L3D 1.48 (#442): film playback on PPNEW.reel (film3d.js); the host's own show() waits while a film plays */
    { let film = null, held = null; const hostShow = api.show, hostDraw = api.draw;
      api.show = function (s, e, m) { if (m && m.glyphs) PP_TAGSWAS.m = { glyphs: m.glyphs, cols: m.cols, colsField: m.colsField, pull: m.pull }; if (film) { held = [s, e, m]; return; } hostShow(s, e, m); };
      api.draw = function () { if (film) film.__tick(performance.now()); hostDraw(); };
      api.playFilm = function (src, o) { o = o || {}; if (film) film.stop();
        o = Object.assign({}, o, { views: [] }); const f = ppFilmPlayer(PP, src, { show: function (s, e) { hostShow(s, e, o.marks || PP_TAGSWAS.m); }      /* L3D 1.71 (#610): a replay wears the tags the player had in the play; it fell back to X A B Y RB */, cut: cutMen, done: function () { if (film === f || film === null) { film = null; cutMen(); if (held) { const h = held; held = null; hostShow(h[0], h[1], h[2]); } } } }, o);
        if (!f.ok) return f; film = f; if (o.camera) api.camera(o.camera); return f; };
      api.filmViews = function () { return []; };      /* L3D 1.97 (#811, 8): [{ id, label }] for R.view(id); empty = no row of views */
      api.filming = function () { return !!film; }; }
    return api;
  };
})();

})();

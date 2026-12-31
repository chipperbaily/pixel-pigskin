/* Pixel Pigskin PC engine PLAY PACK 74 (engine v2.21; engine.js; built 2026-12-30 by tools/pack/build_pack.js). One global: PPNEW. Summary data only; no raw tracking data. */
(function (root) {
"use strict";
/* ---- rng.js ---- */
/* rng.js - seeded random generator (mulberry32). Created OUTSIDE the sim and passed in. */
function mulberry32(seed) {
  let a = seed >>> 0;
  const f = function () {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.seed = seed >>> 0;      /* v0.62: the starting seed, so a saved play (film) can be rebuilt; drawing nothing, it changes no result */
  return f;
}
/* standard normal from two uniform draws (Box-Muller); always consumes exactly two draws */
function gauss(rng) {
  const u = Math.max(1e-9, rng()), v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/* ---- config.js ---- */
/* config.js - every constant. Each block names the project doc it came from.
   RULES = pixel-pigskin-rules-constants.md (read from index.html v2.18; NEWEST, wins over every other doc).
   Docs: DESIGN = pixel-pigskin-design.md, DEFENSE = pixel-pigskin-defense.md, PLAYBOOK = pixel-pigskin-playbook.md,
   U144 = pixel-pigskin-updates-v144-v153.md, U161/U162/U165/U174/U187 = the update notes of those versions,
   BOT = pixel-pigskin-bot-smart.md, DATA = pixel-pigskin-data-model-draft.md. "mine" = not in the docs, my choice.
   Where an old design doc and a newer update note differ, the NEWER note is used (named below). */
const PC_VERSION = '2.21';

const PHONE_Y0 = (53.3 - 40) / 2;   /* shift from the phone's 0..40 field to the 0..53.3 field */
const CFG = {
  DT: 1 / 60,                       /* fixed step (PC plan rule 1) */
  /* ---- field, yards. x along the field (offense goes +x), y across, 0..53.3. */
  FIELD_LEN: 120, FIELD_W: 53.3,    /* mock-up: 120 x 53.3 */
  LOS: 35,                          /* mine: ball on the offense's 25 (10 end zone + 25) */
  FUMBLES: 0,      /* #775 (owner, Dec 29: 'turn off fumbles ... too much random. just turn them off for everything for now'): 1 = they are back. The dice are still drawn, the tackle simply counts */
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
  yHold: 0.3, padHot: 'RB', padHotBack: 'LB',   /* v1.86 (#412, owner: yes to RB + the receiver's button): before the snap, hold RB and press X / Y / B / A = change that receiver's route (WR1 WR2 WR3 TE; press again for the next route), RB + LB = the back's (his own button is the one being held). RB alone (pressed and let go) = VIEW, as before. Missing = no hot routes on the pad, VIEW on the press */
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
  QBM: Object.assign({}, CFG.QBM, { POW_SPD: [0.85, 0.2], POW_RNG: [0.65, 0.4] }),      /* v2.12 (#602, POWER on a controller): a full hold is 1.05 x the usual throw's speed and reach (was 1.15 and 1.10). 600 whole games a cell, STADIUM ARCADE level 5, the same bot: no power 7.1 points a game; every throw a full hold that cost no time 8.3 at 1.15, 8.4 at 1.10, 7.5 at 1.05 */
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
    ZSIDE: { ON: 1, MIN: 6, FAR: 10, DEEP: 1 },      /* v1.81 (sim.js zsideFix; open-man bot: DBL WING DEEP 12.5 -> 9.5 yd a throw, the only play of the five checked that moved): a zone defender lined up on the wrong side of the field from his zone lines up on his zone's side (MIN: his zone is at least MIN yd off the middle; FAR: he is at least FAR yd from it; DEEP 1 = deep zones too) */
    RZ: { ON: 1, FROM: 20, SNAP: [[5, 3], [10, 1]], THROW: [[5, 4], [10, 3]], CUSH: [[5, 3.5], [10, 5]], MAN_K: [[5, 0.6], [10, 0.8]] },      /* v1.80 RED ZONE (sim.js rzSetup / rzClamp; see there). Pack, open-man bot, 1-5 yd to go (NFL 2023 BDB 2026 in brackets): deepest DB at the line-up 5.8 -> 5.7 yd off the ball (5.7), at the throw 7.8 -> 7.0 (7.0), corners' cushion 4.5 -> 3.5 (3.6), the target's room 3.9 -> 3.4 (NFL: 1.9, half the open field's). 6-10 to go: no change (the lab's men are already short of the caps). 160 AI games: points 24.6 -> 24.7 (few red zone throws) */
    THROWD: { ON: 1, FROM: 15, K: 0.08 },      /* v1.81: K .12 -> .08 (the new miss floor covers part of it) */      /* v1.65 THE LONG BALL'S MISS (sim.js throw; NFL Big Data Bowl 2026, 2023 season): past FROM air yards the throw's miss (angle and length, by the QB's accuracy as before) grows K a yard: x1.6 at 20 air yards, x2.8 at 30, x4 at 40. NFL catch rate with 3-5 yd of room when the ball gets there: 0-9 air yards 88%, 10-19 79%, 20+ 47% (the lab's 20+ balls were caught 73% at that room). 60 AI games: 20+ yd balls caught 61% -> 35% (NFL 36%), 10-19 58% -> 59% (NFL 57%). K and FROM are a judgment set by those rates. Missing = as before */
    COAST: { ON: 1, DEC: 5, DOWN: 1.2, VMAX: 11 },      /* v1.74 AFTER THE WHISTLE (sim.js finish keeps each man's speed as p.cv; pack.js step coasts him): in the play pack the men slow down at DEC yd/s2 after the whistle instead of stopping dead in one frame (looks only: the result is set at the whistle). NFL tracking: deceleration p50 2-3, p99 5-9 yd/s2 (PC 3D, #382). The ball carrier and anyone within DOWN yd of him (the pile) stop as before */
    TRIPS_CHECK: { c4solo: { i: 8, p: { x: 9, over: 'W#2', as: { dp: [18, 14, 7] } } }, mable: { i: 8, p: { x: 6, over: 'W#2', as: { mn: 'W#2' } } } },      /* v2.11 (#589): see advDefense: which man stays home when the 'lone' side has two receivers, and his job */
    ZLANE: { ON: 1, CUSH: 3, PM: 1, SPD: 0.65 },      /* v1.66 UNDERNEATH ZONE DEFENDERS WALL OFF THE THROWING LANE (sim.js ZLp, pmHook, pmStep flat / curl-flat, updDefenders): once a short receiver in his zone has broken, a hook, flat or curl-flat defender stands CUSH yd from him on the line to the QB, at SPD x his speed. Before, the hook man sat half a yard off the receiver and the flat and curl-flat men jumped to a yard off him at full speed. NFL 2023 (BDB 2026): the defender nearest a short target vs zone is 4.2 yd away at the throw, moving 2.7 yd/s (lab 4.6, 3.6-5.1), and a short ball vs zone is caught 65-83% by route (lab 39-71%). CUSH 2, 3 and 4 were tried in forced throws (3 kept); a judgment. Missing = as before */
    QBPICK: { EV: 1 },      /* v1.70: ON (owner Dec 24: 'do all 3'). The lab's measuring QB now throws like NFL QBs (air yards a throw 7.8, NFL about 7.8; RB flats 23% of catches, NFL 10%), so the defense's real holes show; points then read about 26 (NFL 21.8): see claude/pixel-pigskin-pc-updates-v1.70.md */       /* v1.64 (OFF; brain-adapter.js): on the run, under pressure and at his clock the AI QB takes the open man worth the most (PC_AIQB.EV expected yards) instead of the most open one. Tried on (200 AI games): RB flats 41% -> 27% of completions (NFL 2023 10%), air yards a throw 6.4 -> 7.8 (NFL about 7.7), but comp 62.7 -> 59.9 and points 22.4 -> 25.0, because short throws (0-9 yd) are caught 56% (NFL about 72%). Off until the short throws are fixed */
    QBEYE: { ON: 1, FOV: 55, BLIND_K: 3, FELT: 1.0 },      /* v1.63 THE AI QB'S EYES (brain-adapter.js, the pocket's pressure read): his eyes are on the man he is reading. A rusher more than FOV degrees off that line counts BLIND_K x farther away until he is within FELT yd (he feels him), so a rusher from his blind side can get home. Before, he saw every rusher at once and got the ball out the moment one was within 2.2 yd: sacks 1.1% (NFL 2023 6.5%). FOV 70 / BLIND_K 2: 3.5%; 55 / 3: 6.1%; 45 / never seen: 6.2%. A judgment set by the NFL's sack rate. The AI only: the player in NEW sees for himself. Missing = sees all */
    SIDE: { ON: 1, IN: 3, SL: 7, R: 7, K: 0.8, ANY: 1 },      /* v1.67: ANY = a tackler on him from any side counts (before: only one in front of or beside him), R 5 -> 7: outs out of bounds 24% -> 34% (NFL 2023 37%), YAC a catch 6.3 -> 5.8 (NFL 4.6-4.9), 60 AI games. A judgment */      /* v1.62 STEPPING OUT (sim.js updCarrier, brain-adapter.js runChoose; NFL 2023: about a third of out and flat catches end out of bounds): a catcher within IN yd of the sideline, or within SL yd and still moving toward it, with an upright defender within R yd in front of or beside him, takes what he has and steps out at K x his speed (the player's own steering always wins). Before, the carrier always cut back inside within 5 yd of the sideline. The distances are a judgment */
    BALLV: { ON: 1, VMAX: 21, D0: 6.5, BUL: 1.08, TOUCH: 0.92 },      /* v1.62 THE BALL'S SPEED (sim.js airSpeed; NFL Big Data Bowl 2026, 2023 season, every pass: the QB at the throw to where the ball lands, over the flight). The ball's average speed over its path is VMAX x (1 - e^(-yd / D0)) yd/s at arm 5 (by his arm as before), a bullet BUL x, a touch throw TOUCH x; never faster than the old rule. NFL median by distance: 15 yd/s at 9 yd, 18.5 at 13, 19.3 at 17, 20.2 at 22, 21.0 at 27, 20.1 at 34, 19.1 at 46. Before: the AI's bullets went 29-31 yd/s at every distance past 5 yd (a 15-yd throw got there in 0.5 s, the NFL's in 0.8), so receivers had no time to run under the ball and catches happened inside. BUL and TOUCH (+-8%) are a judgment; missing = the old ball */      /* v1.61 THE AI QB'S RHYTHM (brain-adapter.js; NFL Big Data Bowl 2026, 2023 season, the targeted receiver): he reads each man from .25 s after the man's break (was .35 s before it). Median time to throw by route, lab / NFL: slant 1.73 / 1.95, hitch 2.32 / 2.3, out 2.50 / 2.4, flat 2.48 / 2.5, in 2.75 / 2.8, go 2.43 / 2.6, comeback 2.73 / 2.6 (before: 1.40, 1.77, 2.12, 2.25, 2.38, 2.25, 2.42). A judgment between .25 and .45, set by those times. Missing = READS.RT_LEAD (.35 s before) */      /* v1.54: DROP_K 1.4 with the receivers' release (BODY.REL): the drop and the routes keep time together (1.7: 14% sacks) */      /* v1.49 THE PUSHED POCKET (sim.js RU; claude/pixel-pigskin-pc-pass-rush-nfl-dec23.md; NFL Big Data Bowl 2023 tracking). An engaged pair moves toward the QB at BASE yd/s x (1 + BASE_K a rating point of rush over block + BASE_L x his leverage), held .2-2, less when doubled (NFL: blockers 3.8 yd deep at 2 s, 5.2 at 3 s; was 2.5 / 2.7); the inside anchor is FLOOR yd behind the line (was PRO.FLOOR 2.5); the rusher comes off the ball at APPROACH x his speed (was .75); each block starts with its own leverage (sd LEV0: some are lost early, some held long); a rusher gets a hand on the QB within SACK_R yd (was QBM.SACK_R 1.0). HELD_FIX: a rusher still held by his block counts HELD_K x FARTHER (sim pressure error) and 2.5 x farther for the AI's pressure read, as the v0.72 notes meant (it divided: a held rusher counted nearer; harmless while the pocket never moved). SEE: the AI QB reacts to pressure from SEE s, not only after his drop and hitch. DROP_K (a slower drop, NFL 5.3 yd deep at 1 s): tried at 1.4-1.8 and dropped: the QB, still in his drop, was sacked at 1.6-1.9 s (NFL sacks come at 4.4 s); empty = the drops as they were. BURST_IN .9 tried: too many sacks under 2 s, so PRO.BURST_IN .6 stays. Judgment numbers set by measurement (AI games): rusher speed in the block 2.4-2.9 yd/s (NFL 2.4-3.4), closest rusher at 2 / 2.5 / 3 s 4.3 / 3.3 / 3.0 yd (NFL 4.2 / 3.4 / 3.0), sacks by how long he holds it near the NFL's; overall sacks stay low (1.5-2%, NFL 6.3%) because the AI QB throws early (median 2.0 s, NFL 2.7): the next job */
    QBJUKE: { ON: 1, D: 2, T: 0.25, ACC: 12, STOP: 20, CD: 0.6, R: 3.2, NEAR: 2.2, MISS: 0.6, MISS_K: 0.04, DECAY: 0.6, STUN: 0.5 },      /* v2.14 (#604): the QB's juke (sim.js qbJuke); D, T, CD and STUN are PIXEL's (qs.js SCR), ACC = how much quicker than a normal step he may push off and stop, the rest a judgment */
    LOOK: { ON: 1, CALL_PRESS: 1.8, WIDE: 6, NEAR: 10, SHADE_Y: 2, CUSH: [[2, 5], [5, 8], [8, 10]], GAMBLE: { POW: 0.4, MID: 0.9, OFF: [6.5, 9], OFF_G: 1.5, OVER: 0.5, HEAD: 0.75, OVER_Y: 1, LEAN: 0.6, GOAL: 2, SEE: 0.08, VY: 2.5, SIT: 0.6, UNDER: 0.8, LOSE: 1, TOP: 1.5, BALL_T: 0.4, FLATX: 4, TRAIL: 0.5, BURN_T: 2.3, BURN: 0.45 },      /* v2.12 (#588, owner's DEFENSE GAMBLES, setup.def.gamble 1 to 10; sim.js lookGamble; every number a judgment). g = ((gamble - 1) / 9) ^ POW: 0 at 1 (not used at all), .55 at 3, 1 at 10. MID: share of the 2-8 yd corners who go right up or OFF (+ OFF_G x g) yd off; HEAD: share of the head-up ones who pick a side, OVER_Y yd farther over and LEAN yd more of it all play; SEE / VY / SIT / LOSE / UNDER / FLATX: a break to his side he plays quicker and (on a flat break) under it, one the other way late; OVER, TOP, BALL_T: an off corner stays on top and sees a deep ball; TRAIL, BURN, BURN_T: a tight one plays under his man, and a stride behind when he loses at the line; GOAL: at most 2 yd into the end zone */
      TEAM: { PRESS: 1.0, CUSH: 1.2, SHADE: 0.5 },
      T: { man1: [0.16, 0.54, 0.15, 0.15, 18, 71, 11], man2: [0.23, 0.58, 0.13, 0.07, 15, 79, 6], c0: [0.08, 0.36, 0.26, 0.31, 19, 60, 21], c2: [0.08, 0.45, 0.28, 0.18, 11, 61, 28], t2: [0.08, 0.45, 0.28, 0.18, 11, 61, 28], c3: [0.04, 0.27, 0.33, 0.37, 18, 48, 34], c4: [0.03, 0.27, 0.35, 0.35, 15, 49, 36], c6: [0.07, 0.38, 0.29, 0.26, 14, 58, 28], zone: [0.04, 0.27, 0.33, 0.37, 18, 48, 34] } },      /* v1.50 VARIED LOOKS (owner, Dec 23 2026: 'sometimes press and sometimes not ... doesn't look the same every play ... take away one then the other, inside outside shade'; sim.js lookSet). Each outside corner draws his own look every snap (the two corners are near independent in the NFL: same shade 47% vs 43% by chance). T[coverage] = NFL 2023 shares (BDB 2026 tracking, outside WR vs his corner at the snap, 24,364): press (<2 yd), 2-5, 5-8, 8+ yd off; then inside / head-up / outside shade (%). man1 = 1-high man (c1, b1 ...), man2 = 2-high man (c2m), zone = any other zone. CUSH = the yards in each off bucket; SHADE_Y = how far inside or outside (NFL medians 2.2 / 1.9). A shaded man corner plays that leverage (head-up: the coverage's rule). TEAM (JUDGMENT, from the NFL team range): each defense's own lean, fixed by its team: press share x e^(+-PRESS), cushion +-CUSH yd, inside shade x (1 +- SHADE). A coordinator's PRESS call now leans his man corners to press (CALL_PRESS x the share: 16% -> about 29%, JUDGMENT; 3 gave 52% press on Cover 2 man, the NFL 23%), OFF takes press away and adds TECH.OFF_ADD yd (and OFF_OVER over the top) to each off corner; before, the call set every man corner the same */
    ACCEL: { ON: 1, A: { QB: 7, OL: 6, DL: 7, LB: 8, DB: 8.5, WR: 9, TE: 8, RB: 8, K: 7, X: 8 }, DEC_K: 1, VEC_K: 4, FREE_T: 0.5 },      /* v1.59 STOPS AND STARTS (bulletin #328; sim.js accelCap): the most a man's speed may change, yd/s2, by position (about the NFL's 99th percentile peak, PC 3D's 2023 tracking table: QB 6.9, OL 5.3-6.6, DL 6.5, LB 8.0, DB 8.1, WR 8.9, TE 7.9, RB 7.3); DEC_K scales the braking limit */
    SNEAK: { ON: 1, FALL: 1.5, LUNGE: 0.7 },      /* v1.56 QB SNEAK (sim.js stepRun): the QB falls forward FALL yd past the line (+ LUNGE). NFL: a sneak rarely gains more than a yard or two; about 81% convert with 2 or less to go */
    WIDE: { ON: 1, SPLIT: 1, SLOT: 0.9, FADE: { SL: 6, X: 10, MAX: 5.8 }, OOB_R: 1.5 },      /* v1.57: SLOT = the share of the hash the slot man keeps his field place by (the owner's yes, Dec 23) */      /* v2.04 (#541): FADE.MAX: never more than MAX yd sideways (5.8 = just over what a normally split man, 11.7 yd from the sideline, already did, so his route is exactly as before). Before, a man split tight (TWINS SWITCH and DBL WING DEEP 15.7, TIGHT VERTS 14.2, TIGHT L OVER 14.1) ran 8 to 10 yd sideways in his first 10, away from any corner */      /* v1.55 FIELD WIDTH (#347; sim.js outMan / al / setRoute; NFL 2021 tracking): from a hash the outside man of a spread side keeps his place on the field (SPLIT 1 = all of the hash; NFL widest man 10.3-10.5 yd from the sideline from either hash or the middle), and his go route fades to SL yd from the sideline by X yd (NFL go routes caught 5.6 yd from it). Bunch, stack, tight sets and player-made plays are left alone */
    REL: { ON: 1, DELAY: 0.12, DELAY_RND: 0.1, ACC_K: 0.7, T_K: 1 },      /* v1.91 (#471; owner Dec 25: 'receiver delay after the snap is too slow'): DELAY 0.2 -> 0.12. NFL 2021 tracking, 7,932 WR routes: first quarter yard at 0.44 s, 0.38 / 1.95 / 4.45 yd at 0.5 / 1.0 / 1.5 s; before 0.52 s and 0.26 / 1.66 / 4.09, now 0.43 and 0.42 / 1.99 / 4.56 */      /* v1.54 THE RELEASE (sim.js relOf / routeSpeed; NFL 2021 tracking): a receiver leaves DELAY s after the snap (+ up to DELAY_RND) and builds speed at ACC_K x his acceleration. NFL go routes: 0.9 yd past the line at 1.0 s, 6.1 at 2.0 s, 6.8 yd/s at 2.0 s. The QB's break times (PROG brkT) move with it (T_K) */
    RET: { ON: 1, TURN: 0.1, TURN_RND: 0.1, REACT: 0.45, REACT_OL: 0.8, REACT_RND: 0.3, OL_SPD: 0.85, BLK_REACT: 0.3, BLK_R: 12, BLK_REACH: 10, BLK_ENGAGE: 1.1, BLK_T: [0.4, 1.4], NEAR: { MIN: .7, R: 6, RND: .7 }, CARRY: .92, ANGLE: 1, REACT_QB: .35, MAX_T: 12, TKL: { OL: 3, QB: 2, WR: 3, TE: 3.5, RB: 3.5, X: 3 } },      /* v1.53 INTERCEPTION RETURNS (bulletin #332; sim.js retStart / retStep): the pick is run back. The picker first gathers and turns (TURN s + up to TURN_RND, from a standstill). The offense sees it REACT s late (+ up to REACT_RND), a lineman or the QB REACT_OL s, then chases (a lineman at OL_SPD x his speed) and tackles with the contact rules at a tackle rating by position (TKL). The picker's teammates block from BLK_REACT s: each takes the nearest pursuer within BLK_REACH yd of him and BLK_R of the returner; the block holds BLK_T s. JUDGMENT numbers, measured against the NFL's return yards and pick-six share (v1.53 notes) */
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
    HANDOFF: { ON: 1, GAP: 0.75, V: 2.7, REACH: 0.42, OUT: 0.28, GIVE: [0.1, 0.1], BALL: 15, FLY: 0.14, SNAP: 0.22, BACK: 0.8, JET: [-4.2, 0.35], DROP: 1.7 },      /* v2.16 (#619, owner: 'football handoff in gridiron in run play is not good') A REAL HANDOFF, for the eye only (sim.js handView): the QB opens and steps to the back so they are about GAP yd apart at the exchange (at most V yd/s on average, else it is a short pitch), the ball comes out REACH yd toward the back in the last OUT s and goes over from GIVE[0] s before the back has it to GIVE[1] s after; a pitch flies at BALL yd/s (at least FLY s, not before SNAP s); after it the QB is back on his fake's own way in BACK s. JET: where the QB stands on a jet sweep (from the line, and toward the man's side); DROP: a draw shows a drop of this many yards first */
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
    PLAYACT: { ON: 1, MESH_X: 1, SHOW: 1.1, FREE: 1.2, FREE_BOOT: 0.8, DROP_T: 0.4, LEV: 0.3, LEV_T: 0.7, LB: 0.64, NEAR: 0.5, DEEP: 9, SEE: 0.3, SEE_RND: 0.25, UP: 0.55, UP_RND: 0.35, SPD: 0.45 },
      /* v1.95 (SIM; bulletin #488) PLAY ACTION FOR REAL (the phone's pa plays with the back staying in; missing key = the fake isn't played, as before). The back crosses to MESH_X yd in front of the QB and runs into the line until SHOW s (then he blocks);
         the QB's drop takes DROP_T s longer and he can't throw before FREE s (a bootleg FREE_BOOT); a blocked rusher reads run until LEV_T s (at most LEV past his man). Linebackers (chance LB) and defensive backs lined up under DEEP yd (chance NEAR, not in man coverage) step up:
         from SEE (+ up to SEE_RND) s, for UP (+ up to UP_RND) s, at SPD x their speed, then drop as they would have. Deep men are never fooled.
         NFL 2018 tracking (Big Data Bowl 2021, 1st and 2nd down, 4 to 12 to go, 727 play-action throws against 2,831): linebackers 1.2 yd shallower at 1.5 s, 64% step up 0.5+ yd (20% on a plain pass); near safeties 0.7 yd, 40%; deep safeties 0 */
    LEARN: { ON: 1, LAST: 10, FADE: 0.85, FROM: 0.7, FULL: 2.1, LV: [0.4, 0.15], T0: 0.4, LEAD: 0.4, NEAR: 9, LEAN: 3, RATE: 4, TAU: 0.5, OVER: 1, BALL: 0.2, ALL: 0.5 },
      /* v1.99 (#509, owner: "yes") THE DEFENSE LEARNS a pass play you repeat in a game (pack.js ppnLearn, sim.js learnW; all numbers are judgments). The pack remembers the last LAST calls; each earlier call of the same play counts FADE ^ (how many calls ago);
         a sum of FROM or less teaches nothing, FULL everything (s = 0 to 1), times LV[0] + LV[1] x (level - 1), 1 at most. The men you threw to on that play share it. What it does, from T0 s after the snap: a zone defender shifts up to LEAN yd toward that receiver
         (within NEAR yd of his zone: where the ball went on those throws, measured from where he lines up), RATE a second; his man defender reads him sooner (his lag x 1 - TAU) and plays OVER yd less over the top; and everybody breaks on a ball thrown to him BALL s sooner. For those last three every man counts at least ALL of a man you always throw to: they know the whole play. The price: the shift leaves other men more open */
    PEDAL: { ON: 1, DEEP: 9, SIDE: 9, T: 2.75, HALF: [[0.25, 0.8], [0.75, 1.5], [1.25, 2.3], [1.75, 2.8], [2.5, 2.9]], REST: [[0.25, 0.4], [0.75, 0.85], [1.25, 1.5], [1.75, 2.0], [2.5, 2.35]],
      /* v2.06 LB: LINEBACKERS in an underneath zone (sim.js pedLB): they gave ground at 5 yd/s to their spot by 1.5 s and stood there; the NFL's hold, then drift back. [time, yd/s] until T s or the throw (HI2: a two-deep zone; V: the rest),
         or until a receiver running downfield in his zone is within PAST yd of him or by him. The speeds are judgments, set to the NFL's drops: 0 / 0.2 / 0.6 / 1.2 / 1.9 yd at 0.5 / 1 / 1.5 / 2 / 2.5 s (Big Data Bowl 2021, 2018 season weeks 1-6). ARCADE leaves PEDAL off */
      LB: { ON: 1, T: 2.75, PAST: 1.5, HI2: [[0.25, 0.2], [0.75, 0.9], [1.25, 2.1], [1.75, 2.0], [2.5, 1.7]], V: [[0.25, 0.2], [0.75, 0.9], [1.25, 1.9], [1.75, 1.8], [2.5, 1.6]] } },
      /* v1.96 (SIM; bulletin #488 B) DEEP MEN BACKPEDAL (sim.js pedV; missing key = as before). A defensive back in a deep zone, lined up DEEP+ yd off the ball, gives ground at [time after the snap, yd/s] (HALF: a Cover 2 safety; REST: every other deep zone)
         until T s, or until a receiver within SIDE yd across the field comes at him: then as fast as COVER.KEEP asks. Before, he ran at about 5 yd/s to his spot and then stood there. ARCADE leaves it off: it made always going deep better there. The speeds are the NFL's own (Big Data Bowl 2023, 2021 season weeks 1-8, 3,925 plain dropbacks) */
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
      UP_L: 0.5, BAT_UP: 0.072, BAT_FREE: 0.018,      /* v1.83 (owner Dec 24: the computer QB completes too few): 0.12 / 0.03 -> 0.072 / 0.018: balls batted at the line were 3.1% of the lab AI's throws, as many as the NFL's most-batted QBs (Mayfield and Howell, 20 each in 2023 on 560-610 attempts, about 3.3%, per Pro Football Reference); a typical QB is nearer 2%. 100 AI games: 3.08 -> 1.96% batted, comp 59.4 -> 60.8%, throws behind the line caught 70.8 -> 77.1% (NFL 87%), points 22.9 -> 23.1. A judgment on the NFL rate (no league-wide number found) */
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
      PBU: 0.7, PBU_DEF: 0.04, SECURE: 0.35, PBU_BLIND: 0.7, PBU_ZONE: 0.6, PBU_ZONE_X: 10, LATE_POW: 2,      /* v1.26: LATE_POW: a defender who gets there after the ball does knocks it out by (1 - late/SECURE)^2 of PBU, not in a straight line: once the ball is in the receiver's hands he has to rip it out (.1 s late: 31% not 43%; .2 s: 11% not 26%). Judgment, from the AI game numbers: 1-2 yd windows completed 42% */      /* v1.73 PBU_ZONE (sim.js catchLand; owner Dec 24: short passes vs zone): a zone defender at the catch knocks it away x0.6 as often. NFL 2023 (BDB 2026, 0-9 air yards, no throw-aways): caught 78.8% vs zone, 66.9% vs man; with 1-2 yd of room at the arrival 69% vs zone, 65% vs man. Lab (100 AI games): zone 66.1 -> 71.6%, its 1-2 yd 54.9 -> 65.3%; man 73.5 -> 72.7%; comp 61.9 -> 65.0 (NFL 64.5), points 26.0 -> 26.9 (same seeds). 0.4 got zone 73.4% but points 28.2. PBU_ZONE_X 10: only on balls caught short of 10 air yards (the NFL numbers are for 0-9; on all balls the 10-19 yd comp went 61 -> 65%, NFL 60.5, and points 23.6 -> 26.9 over 200 games) */
           /* the catch takes .35 s to secure: a defender who gets a hand to it in that time knocks it out 60% (+4% a point), less the later he gets there; through the receiver's hands (he never saw the ball) at 70% of that */
      MISS_WHY: 0.85, INT_EDGE: 0.3, INT_HANDS: 0.35, INT_DEF: 0.04, INT_FREE: 0.5, TIP: 0.2,      /* a defender who saw the ball and is .3+ yd closer to it than the receiver plays it himself: catches it 35% (+4% a point; 50% with no receiver there); a break-up by a level defender who saw it is picked 20% */
      ANG: 0.015, ANG_PER: 0.003, LEN: 0.02, LEN_PER: 0.005, ANG0: 0.03, LEN0: 0.05, LEN0_LAND: 1,      /* v1.85: 1 = on a bullet the LEN0 floor moves the landing spot, not the ball's height; 100 AI games: balls in the dirt 5.3 -> 2.9% of throws, comp 60.8 -> 61.7%. Missing / 0 = as before */  RREACT: 0.4, RREACT_K: 0.3,      /* v1.81 (owner Dec 24, bulletin #407: deep passes too easy, completions too high): ANG0 / LEN0 = a floor on every throw's miss (rad / share of the distance, 1 sd), set feet or not; RREACT = the target runs to where the ball was MEANT to go for RREACT s after the throw (at most RREACT_K of the flight, so a quick throw is read sooner), then reads its flight (before: he ran to its true spot at once, so a miss was almost never a miss). NFL 2023 (BDB 2026): the ball lands a median 1.0-1.4 yd from the target at the end of the flight. gcnew's open-man bot on the pack (2,200 throws): completions behind the line 92 -> 90% (NFL 88), 0-9 air yd 84 -> 79% (77), 10-19 78 -> 73% (61; the bot always finds the most open man), 20+ 55 -> 48% (40). 120 AI games: comp 64.1 -> 58.0%, YPA 7.27 -> 6.84, net yd a dropback 6.60 -> 6.25 (NFL about 6.2), points 24.6 -> 22.7. Missing / 0 = as before. With THROWD.K .12 -> .08 */      /* v0.53 the throw's error (gaussian, 1 sd): direction 1.2 deg + .26 deg a point of accuracy under 10 (acc 5: 2.5 deg = 1.3 yd at 30 yd), distance 4% + 1% a point (acc 5: 9% = 2.7 yd at 30 yd); x (1 + RUN_SCATTER x his speed) on the move */
      MOVE_FWD: 0.03, MOVE_SIDE: 0.08, MOVE_BACK: 0.2, BACK_SHORT: 0.015,      /* v0.60 throwing on the move, by the way he is moving against the throw (per yd/s): stepping into it +3%, across his body +8%, falling away +20% error, and the ball comes up 1.5% short a yd/s falling away */
      PRESS_R: 2.5, PRESS_K: 0.8,      /* v0.60 a rusher within 2.5 yd when the ball comes out: up to +80% error (he can't step into it or finish), from 0 at 2.5 yd */
      HIT_R: 2.2, HIT_P: 0.6, HIT_K: 2, HIT_SHORT: 0.15,      /* v1.52: HIT_K 3 -> 2, HIT_SHORT .25 -> .15, set by measurement: a throw he was hit on was caught 6-15% of the time, 70% of them nowhere near the man (NFL 2021, BDB 2023: a QB hit on the play, passes caught 39%; now 42% in 200 AI games). Short (5-9 yd) INs, a fifth of them thrown under pressure, went from 45-54% caught to 63% (NFL 63%) */      /* v0.60 hit as he throws: a rusher within 2.2 yd when the ball comes out hits him 60% at contact (less farther off): a wounded duck, 3x the error and 25% short */
      BAT_R: 1.5, BAT_LANE: 1.1,      /* v0.66: a rusher's hands reach about 1.1 yd to either side (was .8) */ BAT_P: 0.035, BAT_DEF: 0.01, BAT_LOB: 0.3,      /* v0.60 batted at the line: a rusher between the QB and 1.5 yd past the line of scrimmage, in front of him and within .8 yd of the ball's line, gets a hand on it 8% (+1% a rating point; a lob, which climbs over him, 30% of that) */
      ZAIR: 10,      /* v1.76 (owner Dec 24, item 2: short passes vs zone too tight): on balls thrown short of ZAIR air yards, a zone defender near the spot (within 6 yd) no longer runs at it the moment the ball leaves (an old rule from before the break-on-the-ball reaction, CATCH.REACT): he keeps his zone job until he has seen the throw and breaks like everyone else. 160 AI games: short balls vs zone caught 70.3 -> 76.7% (NFL 78.8), room at the catch hitch 1.9 -> 2.9 yd (NFL 3.0), out 2.5 -> 3.2 (2.8), in 1.8 -> 2.4 (2.6). On all depths (ZAIR 99) the 10-19 yd balls went 61 -> 66% (NFL 60.5) and points to 30.6, so short balls only. 0 = as before */
      OWN_SPD: 1,      /* on the ball everyone runs at his own speed (receivers r.spd, defenders spdFull) */
      PULL: { ON: 1, R: 2.5 },      /* v1.71 PULL HELP (#381; sim.js throwAt, NEW's THROW_AT with help: 1): an aimed throw that lands within R yd of where a receiver will be (his own lead spot) goes to him; farther off it lands where aimed. The QB's miss (accuracy, feet, pressure) is added as always */ INTD: { ON: 1, FROM: 8, K: 0.06, MAX: 0.5 },      /* v1.70 DOWNFIELD INTERCEPTIONS (sim.js catchLand; owner Dec 24): on a ball past FROM air yards, a defender who gets there first or tips it catches K more a yard past FROM (up to +MAX). NFL 2023 (BDB 2026 targets): INT 1.3% at 0-9 air yards, 3.5% at 10-19, 6.6% at 20+, 2.4% overall. Lab before (60 AI games): 2.1 / 2.3 / 2.9, 1.6 overall; now 2.3 / 5.0 / 4.0, 2.5 overall, points unchanged (22.8 -> 22.7). K is a judgment: 10-19 a little high, 20+ a little low */ THRU: 0.6, THRU_PAST: 1.5, THRU_DEF: 1.5,      /* v1.62 RUNNING THROUGH THE CATCH (sim.js; the v1.52 trial, now with the NFL ball speed, BODY.BALLV). The target times his run to be at the spot when the ball is, never slower than THRU x his speed, aiming THRU_PAST yd past it, so he no longer pulls up and waits there; a defender breaking on the ball aims THRU_DEF yd past the spot, where the man is going. NFL 2023 (BDB 2026) vs the lab, all targets: the nearest defender closes 0.66 yd a second of flight (lab with the NFL ball and no THRU: 0.71, 38% caught with under 1 yd of room; with THRU: about 0.35-0.4, 21%; NFL 18%). THRU_DEF 0 gave 5.7% interceptions (the man ran away from his defenders' spot), 3 gave 33 points a game; 1.5 is the judgment between. Missing = no run-through */
      EARLY: { ON: 1, T: 0.6, W: 0.4, K: 0.4 },      /* v1.82 (bulletin #407 hunter hole: LEVELS to WR1 at 1.6 s): a defender breaking on the ball who will be at the spot with more than T + W s to spare plays the spot itself instead of THRU_DEF yd past it (from T to T + W spare, part way). Missing / ON 0 = as before */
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
      REACT: 0.15, REACT_DEF: 0.025, REACT_MIN: 0.1, REACT_MAX: 0.4,      /* v1.76 (owner Dec 24, item 3: man coverage a little loose): REACT 0.25 -> 0.15: short balls vs man caught 74.4 -> 69.4% (NFL 66.9) in 160 AI games, with ZAIR; 0.2 gave 69.9; a judgment */      /* he plays where the receiver was .25 s ago (-.025 a rating point), moving the way he was moving then: a break shows up late */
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
  ozone: { name: 'OUTSIDE ZONE', mesh: [-4.4, -3.0], meshFar: [-4.0, 0.4], appr: 0.85, hole: [3.5, -9], read: true, blkAdd: -0.9, wrAdd: 0, noise: 1.5, push: 0.8,
    blk: [['TE', 'DL1'], ['OL1', 'LB1'], ['OL2', 'DL2'], ['OL3', 'LB2'], ['OL4', 'DL3'], ['OL5', 'DL4'], ['WR1', 'DB1'], ['WR2', 'DB2'], ['WR3', 'DB3']],      /* each man reaches the man playside of him (REACH_K gives the defender outside him the start); the uncovered guard climbs to the middle backer; the backside backer is left */
    how: ['The line steps playside together (reach blocks on the move: -0.9, as OUTSIDE); the back reads the edge: bounce it, cut it up, or cut it back.', 'Takes what the defense gives; few losses when the back reads it right.'] },
  szone: Object.assign({}, CFG.RUNPLAYS.inside, { name: 'SPLIT ZONE', as: 'inside', split: true, how: ['INSIDE ZONE, but the tight end comes across behind the line and kicks out the far end; the back looks for the cutback first.', 'Beats a defense that runs with the line; a backer who stays home fills the cutback.'] }),
  zread: Object.assign({}, CFG.RUNPLAYS.inside, { name: 'READ OPTION', as: 'inside', read2: true, mesh: [-4.1, -0.5], hand: 0.75, appr: 0.72, blkAdd: 1, how: ['INSIDE ZONE with the far end left alone: if he crashes on the back the QB keeps it and goes around him, if he stays the back has one man more to run behind.', 'The wrong read runs into a free man.'] }),
  power: { name: 'POWER', mesh: [-4.2, -1.6], hole: [3, -4.0], hand: .55, appr: 0.8, pull: ['OL4'], blkAdd: 0, wrAdd: 0, noise: 1.0, push: 1.0,
    blk: [['TE', 'DL1'],['OL1', 'DL2'],['OL2', 'LB3'],['OL3', 'DL3'],['OL4', 'LB1'],['OL5', 'DL4'], ['WR1', 'DB1'], ['WR2', 'DB2'], ['WR3', 'DB3']],
    how: ['The playside blocks down, the tight end turns the end out, and the backside guard pulls through the hole onto the linebacker.', 'Downhill and hard to stop with numbers short at the hole; a lineman who wins inside the tackle kills it.'] },
  dive: { name: 'DIVE', mesh: [-3.6, -0.9], hole: [3, -0.9], hand: 0.3, appr: 0.8, blkAdd: -1, wrAdd: 0, noise: 0.8, push: 1.0,
    how: ['Straight ahead beside the center: every lineman takes the man in front of him, the back gets the ball at once.', 'For a yard or two. Nobody is doubled and there is no second way to go: a linebacker who steps up stops it.'] },
  toss: { name: 'TOSS', mesh: [-4.6, -5.0], hole: [4, -14], hand: 0.35, pull: ['OL1', 'OL2'], blkAdd: -0.5, wrAdd: 0.3, noise: 2.5, push: 0.7,
    blk: [['TE', 'DL1'], ['OL3', 'DL2'], ['OL4', 'DL3'], ['OL5', 'DL4'], ['OL1', 'DB1'], ['OL2', 'LB2'], ['WR1', 'LB1'], ['WR2', 'DB2'], ['WR3', 'DB3']],      /* a quick pitch wide; the playside guard and tackle pull out in front (the tackle to the corner, the guard to the middle backer); the wideout cracks back on the outside backer */
    how: ['A pitch to the edge with the guard and tackle out in front; the wideout cracks the outside backer.', 'Fast to the edge; if the end beats the reach or the corner comes up, a big loss.'] },
});
Object.assign(SIM_OVR.RUNPLAYS, {      /* v1.04: the QB keeps it (sim.js: runPl.qb; the back becomes a blocker) */
  qbsneak: { name: 'QB SNEAK', mesh: null, hole: [1, 0], hand: 0.15, qb: 'sneak', blkAdd: 0, wrAdd: 0, noise: 0.8, push: 1.0,
    how: ['From under center the QB follows the center straight ahead (the A gap).', 'For a yard: hard to stop on 3rd or 4th and inches, little more.'] },
  wing: { name: 'SINGLE WING', mesh: null, hole: [2, -4.4], hand: 0.08, qb: 'wing', qbAt: [-5, 1], pull: ['OL4'], blkAdd: 0, wrAdd: 0.8, noise: 1.0, push: 1.0,      /* v2.21 (owner, Dec 30: 'add singlewing to gridiron'): the snap goes straight to the tailback (the QB, with a back's legs), who follows two lead backs and the backside guard off tackle. The men stand as in the phone's play (pack.js) */
    blk: [['OL1', 'DL2'], ['OL3', 'DL3'], ['OL5', 'DL4'], ['TE', 'DL1'], ['OL2', 'LB2'], ['WR2', 'LB1'], ['OL4', 'LB3'], ['WR3', 'DB3'], ['RB', 'DB2'], ['WR1', 'DB1']],
    how: ['The ball is snapped straight back to a deep tailback, who follows two lead backs and a pulling guard off tackle.', 'More blockers than defenders at the hole; a stacked strong side stops it.'] },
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
/* v2.04 (#541) SIM'S COVERAGE BY LEVEL: pack 40's longer pocket made the low levels too easy, so there the coverage plays LEVEL_COVER levels above the player's own (in between: a straight line): level 1 plays like 3.3, 3 like 4.5, 5 like 5.5, 7 and up as before. The pocket keeps the player's own level.
   Set with Gameplay's whole-game bot, 400 games a cell, points over PIXEL at levels 1 / 3 / 5 / 7: 6.2 / 4.5 / 2.7 / 1.9 before, 2.7 / 2.6 / 2.3 / 1.6 now. Only the play pack's SIM asks for it (pack.js); ARCADE has arcadeLv, and the lab calls levelCfg as before */
const LEVEL_COVER = { 1: 2.3, 3: 1.5, 5: 0.5, 7: 0 };
function coverLv(level) {
  const T = LEVEL_COVER, l = isFinite(level) ? Math.max(1, Math.min(10, level)) : 5, K = Object.keys(T).map(Number);
  for (let i = 1; i < K.length; i++) if (l <= K[i]) return l + T[K[i - 1]] + (T[K[i]] - T[K[i - 1]]) * (l - K[i - 1]) / (K[i] - K[i - 1]);
  return l;
}
const POCKET_PF = { NFL: 1, EASY: 1.5, L1: 1.5, L10: 1 };      /* v2.00 (#518, owner: real NFL pressure is the hardest there is, the rest of the gradient eases off from it). pf 1 = the NFL's own pressure on a QB who still has the ball (a rusher within 2 yd by 2.5 / 3.0 / 3.5 s: NFL 9 / 27 / 40%, pf 1 10 / 26 / 42%; pf 0, the old NFL setting, 34 / 62 / 76%) */
function pocketPf(level, pocket) {      /* v2.00: NFL = the NFL's; EASY = the gentlest (ARCADE's); NORMAL or missing = by level, L1 at level 1 straight down to L10 at level 10 */
  if (typeof pocket === 'number') return pocket; const P = String(pocket || '').toUpperCase(); if (P === 'EASY') return POCKET_PF.EASY; if (P === 'NFL') return POCKET_PF.NFL;
  const lv = isFinite(level) ? Math.max(1, Math.min(10, level)) : 5; return POCKET_PF.L1 + (POCKET_PF.L10 - POCKET_PF.L1) * (lv - 1) / 9;
}
function pocketCfg(C, pf) {
  if (!(pf > 0) || !C.BODY || !C.BODY.LINE || !C.BODY.RUSH) return C;
  const B = C.BODY, k = 1 - LEVEL_POCKET.DRIFT * pf;
  const nb = Object.assign({}, B, { LINE: Object.assign({}, B.LINE, { DRIFT: B.LINE.DRIFT * k, DRIFT_EDGE: B.LINE.DRIFT_EDGE * k, RATE: B.LINE.RATE * k }), RUSH: Object.assign({}, B.RUSH, { LEV0: B.RUSH.LEV0 * (1 - LEVEL_POCKET.LEV0 * pf) }) });
  return Object.assign({}, C, { BODY: nb });
}
function levelCfg(C, level, pocket, cover) {
  if (pocket !== undefined) C = pocketCfg(C, pocketPf(level, pocket));      /* v1.71: only when the caller passes the pocket (the play pack); the lab and its films call levelCfg(C, level) as before */
  if (cover !== undefined) level = cover;      /* v2.04 (#541): the level the coverage plays at, when it isn't the pocket's */
  const k0 = (isFinite(level) ? Math.max(1, Math.min(10, level)) : 5) - 5; if (!k0 || !C.BODY) return C;
  const L = LEVEL_PASS, k = k0 > 0 ? k0 * (L.HI || 1) : k0, B = C.BODY, sh = function (o) { return o ? Object.assign({}, o, { REACT: o.REACT - (o.REACT_DEF || 0) * L.DK * k }) : o; };
  const nb = Object.assign({}, B, { MAN: sh(B.MAN), EYES: sh(B.EYES), CATCH: B.CATCH ? Object.assign(sh(B.CATCH), L.PBU ? { PBU: B.CATCH.PBU + B.CATCH.PBU_DEF * L.PBU * k } : {}) : B.CATCH,
    RUSH: B.RUSH ? Object.assign({}, B.RUSH, { BASE: B.RUSH.BASE * (1 + L.RK * k) }) : B.RUSH });
  return Object.assign({}, C, { BODY: nb });
}
/* v1.91, the owner's softeners ('Yes and yes', Dec 25): PICK = x every chance to catch a pick at the spot (the rest fall incomplete); PULL_R = how near a pulled throw must land to go to the man; PRESS_K / HIT_K = how wild a hurried or hit throw is; WHIFF / W_JUKE = a tackler's miss chance, and into a juke;
   QB_SPD / QB_MOVE = x the QB's running speed and x his error throwing on the move */
/* v1.91 (#472) STADIUM ARCADE (owner, Dec 25: 'a sort of casual mode for stadium ... not so much random sacks ... lots of deep passes ... quick and fun. Gun slinging'): the play pack's setup.style 'arcade'.
   Laid over the SIM config; missing or 'sim' = SIM exactly. All JUDGMENTS, set by playing the same QB rule on this and on PIXEL. PF: the pocket at every level (1 = EASY; 1.5 = half again as much help, because the speed runs the rush faster too). LV0 + LVK x level = the level the DEFENSE plays at
   (level 1 plays like 5.7, 5 like 7.7, 10 like 10): the extra time and the quick start make throwing easier, so coverage gives some back; difficulty comes from coverage, not sacks. SPEED: the game's speed (1 = true speed) when the setup sends none: L1 at level 1, PER more a level, at most TOP; a setup's own speed is kept in MIN..MAX.
   REL: a near-instant start. DEEPH (BODY.CATCH.DEEPH, sim.js): help on balls past FROM air yards, all of it W yd later: REACT s later before a defender breaks on it, SPD x his speed to it, PBU x his chance to knock it out, INT x his chance to pick it, ERR x the throw's miss. Tried and left at no effect, because ARCADE then scored more than PIXEL + 3: REACT .25, PBU .5; kept as dials.
   v1.98 (#490): ERR .9 -> 1.1 and INT 1 -> 1.3 (a deep ball's pick chance is then .78 of SIM's, a short one's still .6): always going deep was the best plan (level 5: 9.0 points a game against 5.5 for the open man). WHIFF and W_JUKE now reach the tackling (BODY.CONTACT); from v1.91 to v1.97 they were laid on the wrong block and did nothing */
const START_K = { RAMP: 0.4, V: 3, K: 0.75, Q: 1, DT: [0.1, 0.12], RUSH: 0.06, LAG: 0.3, MOVE: 0.5, OUT: 2.5, WRAP: 0.5, ARM: { R: 1.6, P: 0.2 }, BEND: { R: 2.5, MAX: 1.8, K: 0.1 }, GO: { UP: 6, OVER: 20 }, COME: { T: 0.25, V: 1.5, X: 6, DEEP: 13 }, TOSS: { T: 0.7 }, WEAR: { T: 1.2, K: 0.6, MAX: 0.2 } };      /* v2.21 (#705) the start, sim.js ST0. n = natural (the NFL's pace), q = quicker by Q, for both sides. TEST: setup.start picks it */
const START_SET = { n: { Q: 1 }, q: { Q: 1.7, RAMP: 0.15, LAG: 0.05, TOSS: { T: 0.55 }, HAND: 0.77 } };
const DFRONT = { over: { dl: [-6, -2.7, 0.7, 5.2], lb: 1 }, under: { dl: [-4.3, -0.7, 2.7, 5.4], lb: -2.5, sam: 1 }, wide: { dl: [-7.4, -1.7, 1.7, 7.4] }, pinch: { dl: [-4.2, -0.8, 0.8, 4.2] }, stand: { dl: [-4.4, -0.2, 3.6, 7.4], up: 3, lb: -0.8 } };      /* #865, judgments */
const DFRONT_P = { base: { even: 0.3, over: 0.24, under: 0.24, wide: 0.12, pinch: 0.05, stand: 0.05 }, short: { even: 0.15, over: 0.22, under: 0.35, pinch: 0.28 }, long: { even: 0.2, over: 0.15, wide: 0.4, stand: 0.25 }, HABIT: [0.5, 1.5] };      /* by down and distance; HABIT: each team likes some fronts more than others */
const DOUBLE_K = { T0: 0.3, LEAD: 0.2, UNDER: 1.8, OVER: 4, OVER_MAX: 9, OVER_IN: 1.5, REACH: 16, SPD: 0.97, FAR: 17, LEAN: 3 };      /* v2.20 (#694) two men on the favorite receiver (sim.js dblStep, pack.js ppnDouble); judgments. Only used when the setup has def.dbl */
const STYLE_ARCADE = { PF: 1.5, LV0: 7.2, LVK: 0.5, LOWK: 2, LOW3K: 0.1, REL: { DELAY: 0.03, DELAY_RND: 0.05, ACC_K: 0.7 }, DEEPH: { ON: 1, FROM: 10, W: 8, REACT: 0, SPD: 1, PBU: 1, INT: 1.3, ERR: 1.1 },
  BREAK: { ON: 1, SHARP: 0.8, BACK: 0.31, PAST: 1.5, OUT: 0.3, OFF: 1.3, AIR: 1.8, AIR_B: 1.3, MAX_FL: 1.7, SPARE: 0.1, READ: 1.5, ERR: 0.7, FINE: 0.75 }, GO: { NEAR: 6, THRU: 0.6 }, MISS: { BASE: 1.2, PER: 0.1, HIT: 1.6, IN: 1 }, DRILL_END: 1, ENDLINE: { IN: 2 }, CUT_K: 0.28, ALIVE: { EDGE: 0.6, LINE_T: 0.25, LINE_K: 0.45, MATE_X: 3, MATE_K: 0.8, FLOW_T: 0.35, FLOW_R: 7, FLOW_K: 0.55, APART: 0.9, APART_V: 1.5 },
  PICK: 0.6, PULL_R: 3.5, PRESS_K: 0.4, HIT_K: 1.5, WHIFF: 0.05, W_JUKE: 0.4, QB_SPD: 1.1, QB_MOVE: 0.8, SPEED: { MIN: 1, MAX: 1.4, L1: 1.15, PER: 0.04, TOP: 1.3 } };
/* v1.92 (#476, owner Dec 25: silly extras behind one FUN switch; 'not too much worry about balance'). ARCADE only; numbers are judgments.
   HELP (automatic in ARCADE): at levels 1..MAXLV, down FROM or more points, the defense plays LV levels easier at FULL points down, half of that at FROM.
   HOT (FUN): N completions in a row and the QB is hot: ACC added to his accuracy until a pass isn't caught or he is sacked. SLOW (FUN): a ball going AY+ air yards: the last T s of its flight run at K x the speed, eased in and out over EASE s */
const STYLE_FUN = { HELP: { MAXLV: 3, FROM: 14, FULL: 28, LV: 3 }, HOT: { N: 3, ACC: 1.5 }, SLOW: { AY: 20, T: 0.6, K: 0.45, EASE: 0.15 }, STEP: 0.04,
  PICK_OFF: 0.6, GRAB: { WIN: 0.9, DIVE: 0.7, LEAP: 0.3, GAP: 0.35, HANG: 0.2, DOWN: 0.75, SLOW: 0.75, PBU: 0.8 },
  FLEA: { MESH_X: 1.2, MESH_R: 1.9, RUN_X: 2, TURN: 0.2, FL: 0.4, PRESS: 1.2, TKL_R: 1.3, LEV: 0.7, PUSH: 0.6, BITE: { LB: 0.85, S: 0.5, CB: 0.3, MAN: 0.12 }, SEE: 0.2, SEE_RND: 0.2, BACK: 0.3, BACK_RND: 0.4, SPD: 0.85, LVL: 0.03, AGAIN: 0.45 },
  HOOKLAT: { BACK: 3, SIDE: 0.6, R: 5.5, FL: 0.32, WAIT: 1.1, SPD: 1, FOOL: 0.8, FOOL_R: 6, STUN: 0.45, STUN_RND: 0.35, LOSE: 0.03, LOSE_D: 0.12, LOSE_R: 1.3, LVL: 0.05, AGAIN: 0.45,
    /* v2.03 (#476 C 3) THE HOOK AND LATERAL, judgments. Once the ball is thrown to the hook man (WR1), the TE runs for a spot BACK yd behind him and SIDE yd past him, timed to get there with the ball. After the catch, if the TE is within R yd and the pitch would not go forward, it goes (FL s in the air); if that doesn't happen within WAIT s the hook man keeps it.
       FOOL: the chance each defender within FOOL_R yd of the hook man stays with him for STUN (+ up to STUN_RND) s, LVL less a level above 5, x AGAIN for each earlier call in the game. LOSE: the chance the pitch is dropped and lost, LOSE_D more with a defender within LOSE_R yd of the TE */ },
  HBPASS: { T0: 0.35, FL: 0.45, WIDE: 9, BACK_X: 6, ARM: 4, ACC: 3, SPD_K: 0.78, LEV: 0.7, PUSH: 0.6, BITE: { LB: 0.85, S: 0.45, CB: 0.55, MAN: 0.15 }, SEE: 0.2, SEE_RND: 0.2, BACK: 0.45, BACK_RND: 0.5, SPD: 0.85, LVL: 0.03, AGAIN: 0.45 } };      /* v2.02 (#476 C 3) HBPASS, THE HALFBACK PASS (BODY.TRICK too), judgments: the QB tosses the ball at T0 s (FL s in the air) to the back running for a spot WIDE yd to the side, BACK_X yd deep; from the catch the back is the passer: his arm ARM and accuracy ACC, SPD_K x his own speed. BITE as in FLEA (a CB in zone bites more: the play comes at him), until BACK (+ up to BACK_RND) s after the back has it. Called before in the game, the nearest linebacker on his side may have seen it coming (1 less AGAIN to the power of the calls): he stays with the back at the line for the whole play */      /* v1.94 (#476 C 3) THE FLEA FLICKER (BODY.TRICK), judgments. The back takes the ball MESH_X yd in front of the QB, runs at the line, stops RUN_X yd short of it (or when a free man is within PRESS yd), turns for TURN s and pitches it back (FL s in the air). A free man within TKL_R yd can tackle him first.
     LEV / PUSH: until the ball is back a blocked rusher gets at most LEV of the way past his man and drives him PUSH as hard.
     BITE: the chance a man plays the run (a linebacker or other short zone man, a deep man, a corner in zone, anyone in man coverage), LVL less a level above 5, and x AGAIN for each time it was called before in the game. He comes up at SPD x his speed from SEE (+ up to SEE_RND) s after the handoff until BACK (+ up to BACK_RND) s after the pitch */      /* v1.93 (#476 C 2) THE MOVES (FUN), small on purpose. PICK_OFF (BODY.CONTACT.MOVES): the runner's move may be named (JUKE with move spin / stiff / juke); one that doesn't fit the man in front of him works PICK_OFF as well.
     GRAB (BODY.CATCH.GRAB): a tap in the last WIN s of a throw: he dives (when he would be more than GAP yd short) and reaches DIVE yd farther, then lies DOWN s (a touch ends it); or he leaps, LEAP yd higher, and lands HANG s later at SLOW x his speed. Either way a defender knocks it out PBU x as often */
/* v2.03 (#541): the defense level ARCADE plays at. From level 5 up LV0 + LVK a level; below 5 it falls LOWK a level instead (.5 = the straight line of v2.02, where level 1 already met a 5.7 defense and ARCADE scored less than SIM; 2 = level 1 plays like 1, 2 like 1.7, 3 like 3.7, 4 like 5.7) */
/* v2.05 (#553): below level 3 it falls only LOW3K a level (level 1 plays like 3.5, 2 like 3.6, 3 like 3.7 as before; the rest of the ease at levels 1 and 2 comes from the runs and the comeback help). v2.03 had matched levels 1 and 2 to SIM's old ones, which v2.04 made harder: they scored 8 points a game over PIXEL */
function arcadeLv(L) { const A = STYLE_ARCADE; if (L < 3 && A.LOW3K !== undefined) return arcadeLv(3) - A.LOW3K * (3 - L); return A.LV0 + A.LVK * L - (L < 5 && A.LOWK !== undefined ? (A.LOWK - A.LVK) * (5 - L) : 0); }
function funTrickCfg(C, id) { return Object.assign({}, C, { BODY: Object.assign({}, C.BODY, { TRICK: id === 'hbpass' ? STYLE_FUN.HBPASS : id === 'hooklat' ? STYLE_FUN.HOOKLAT : STYLE_FUN.FLEA }) }); }      /* v1.94 */
/* the pack's own trick plays, in the phone's form (WR1 WR2 WR3 RB TE) */
const TRICK_PLAYS = [{ id: 'flea', name: 'FLEA FLICKER', ds: 'Hand off, pitch it back, throw deep.', p: [{ x: -1, y: 5, t: 'post', d: 18, f: 0 }, { x: -1, y: 35, t: 'go', d: 24, f: 0 }, { x: -1, y: 28, t: 'in', d: 14, f: 0 }, { x: -5, y: 15.5, t: 'flat', d: 4, f: 0 }, { x: -1, y: 11, t: 'block', d: 0, f: 0 }] },
  { id: 'hbpass', name: 'HALFBACK PASS', ds: 'Toss it to the back, then he throws deep.', p: [{ x: -1, y: 5, t: 'go', d: 24, f: 0 }, { x: -1, y: 35, t: 'post', d: 18, f: 0 }, { x: -1, y: 28, t: 'in', d: 13, f: 0 }, { x: -5, y: 15.5, t: 'flat', d: 4, f: 0 }, { x: -1, y: 11, t: 'block', d: 0, f: 0 }] },
  { id: 'hooklat', name: 'HOOK AND LATERAL', ds: 'Short catch, then a pitch to a man running by.', p: [{ x: -1, y: 5, t: 'hitch', d: 9, f: 0 }, { x: -1, y: 35, t: 'go', d: 24, f: 0 }, { x: -1, y: 28, t: 'in', d: 13, f: 0 }, { x: -5, y: 15.5, t: 'block', d: 0, f: 0 }, { x: -1, y: 11, t: 'out', d: 5, f: 0 }] }];
function runMovesCfg(C) {      /* the named run moves alone, on SIM's own numbers: the wrong one for the tackler works .6 as well (as FUN) */
  const B = C.BODY; return Object.assign({}, C, { BODY: Object.assign({}, B, { CONTACT: Object.assign({}, B.CONTACT, { MOVES: Object.assign({}, B.CONTACT.MOVES, { PICK_OFF: STYLE_FUN.PICK_OFF }) }) }) });
}
function funMovesCfg(C) {      /* v1.93: the moves on top of ARCADE */
  const B = C.BODY; return Object.assign({}, C, { BODY: Object.assign({}, B, { CATCH: Object.assign({}, B.CATCH, { GRAB: STYLE_FUN.GRAB }), CONTACT: Object.assign({}, B.CONTACT, { MOVES: Object.assign({}, B.CONTACT.MOVES, { PICK_OFF: STYLE_FUN.PICK_OFF }) }) }) });
}
function arcadeCfg(C) {
  if (!C.BODY || !C.BODY.CATCH) return C; const A = STYLE_ARCADE, B = C.BODY;
  return Object.assign({}, C, { ALIVE: A.ALIVE, BODY: Object.assign({}, B, { PEDAL: Object.assign({}, B.PEDAL, { ON: 0 }), ENDLINE: A.ENDLINE, CUT_K: A.CUT_K, REL: Object.assign({}, B.REL, A.REL), CATCH: Object.assign({}, B.CATCH, { DEEPH: A.DEEPH, PICK: A.PICK, PRESS_K: A.PRESS_K, HIT_K: A.HIT_K, PULL: Object.assign({}, B.CATCH.PULL, { R: A.PULL_R }), BREAK: A.BREAK, GO: A.GO, MISS: A.MISS }), SMART: B.SMART ? Object.assign({}, B.SMART, { DRILL_END: A.DRILL_END }) : B.SMART,
    CONTACT: Object.assign({}, B.CONTACT, { W0: A.WHIFF, W_JUKE: A.W_JUKE }), QBT: Object.keys(B.QBT || {}).reduce(function (o, k) { const q = B.QBT[k]; o[k] = q && q.spd ? Object.assign({}, q, { spd: q.spd * A.QB_SPD, move: q.move * A.QB_MOVE }) : q; return o; }, {}) }) });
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
  ESC_K: 0.9,      /* v1.79 (owner Dec 24: 'not too worried about qb scramble. see if you can fix a little'; the lab's AI QB only, not in the pack): he leaves the pocket when a rusher is within ESC_K x ESC (S_ESC for a scrambler) yd. 160 AI games: throws after leaving the pocket 37 -> 35% (NFL scrambles + rollouts about 11% of dropbacks), sacks 6.1 -> 8.5% (NFL about 7), net yd a dropback 6.98 -> 6.60, points 26.3 -> 24.6. 0.8: 32%, sacks 9.5%. 1 = as before */
  PLANT: { ON: 1, V: 2.0, R: 3.0, SLIDE: 0.35, UP: 0.4 },      /* v1.78 (owner Dec 24: the AI QB drifts when he throws; the lab's AI QB only, not in the pack): a pocket throw on the move (over V yd/s) waits until his feet are set (SET), when no rusher is within R yd; SLIDE / UP: his pocket slide and step-up stick (was SLIDE_SPD .7 / UP_SPD .8: a shuffle, not a run). NFL 2023 (BDB 2026): QB speed at release median 1.1 yd/s, over 2 yd/s 23%, over 4 12%. 160 AI games: median 2.2 -> 1.6, over 2: 56 -> 38%, over 4: 11 -> 5%; sacks 5.3 -> 6.1%; points 27.0 -> 26.3 (noise). ON 0 = as before */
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

/* ---- data.js ---- */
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

/* ---- phone_plays.js ---- */
/* GENERATED by tools/sync_plays.js from the phone's pd.js (NFLC, phone v5.24, 81 plays). The phone's own data, verbatim (route types lowercase, run plays carry run:{k,c,h}, play action carries pa:1). Do not edit by hand. */
const PHONE_PLAYS_VER = "5.24";
const PHONE_PLAYS = [
  {"name":"CORNER POST","ds":"Corner + post deep: beats Cover 3.","p":[{"x":-1,"y":5,"t":"corner","d":14,"f":0},{"x":-1,"y":35,"t":"post","d":14,"f":0},{"x":-1,"y":28,"t":"hitch","d":6,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"in","d":8,"f":0}]},
  {"name":"TE SEAM","ds":"TE runs the deep middle; outs vs man.","p":[{"x":-1,"y":5,"t":"out","d":8,"f":0},{"x":-1,"y":35,"t":"out","d":8,"f":0},{"x":-1,"y":28,"t":"curl","d":9,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"go","d":22,"f":0}]},
  {"name":"DEEP CROSS","ds":"Deep crossers: good vs man coverage.","p":[{"x":-1,"y":5,"t":"in","d":14,"f":0},{"x":-1,"y":35,"t":"in","d":10,"f":0},{"x":-1,"y":28,"t":"go","d":22,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"curl","d":8,"f":0}]},
  {"name":"WHEEL","ds":"RB wheel up the sideline: vs the blitz.","p":[{"x":-1,"y":5,"t":"curl","d":10,"f":0},{"x":-1,"y":35,"t":"curl","d":10,"f":0},{"x":-1,"y":28,"t":"out","d":8,"f":0},{"x":-5,"y":15.5,"t":"go","d":16,"f":0},{"x":-1,"y":11,"t":"hitch","d":5,"f":0}]},
  {"name":"DOUBLE POST","ds":"Two posts deep: beats Cover 3.","p":[{"x":-1,"y":5,"t":"post","d":14,"f":0},{"x":-1,"y":35,"t":"post","d":14,"f":0},{"x":-1,"y":28,"t":"go","d":22,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"curl","d":8,"f":0}]},
  {"name":"CURL COMEBACK","ds":"Sideline comebacks: beats man.","p":[{"x":-1,"y":5,"t":"curl","d":14,"f":0},{"x":-1,"y":35,"t":"comeback","d":16,"f":0},{"x":-1,"y":28,"t":"curl","d":10,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"out","d":6,"f":0}]},
  {"name":"BUBBLE SCREEN","scr":1,"ds":"Quick throw outside: beats a blitz.","p":[{"x":-1,"y":5,"t":"block","d":0,"f":0},{"x":-1,"y":35,"t":"block","d":0,"f":0},{"x":-1,"y":28,"t":"flat","d":3,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"FLOOD","ds":"Flood one side: beats Cover 3.","p":[{"x":-1,"y":5,"t":"post","d":12,"f":0},{"x":-1,"y":35,"t":"corner","d":14,"f":0},{"x":-1,"y":28,"t":"out","d":8,"f":0},{"x":-5,"y":15.5,"t":"flat","d":6,"f":1},{"x":-1,"y":11,"t":"in","d":5,"f":0}]},
  {"name":"SAIL","ds":"Three levels outside: beats Cover 3.","p":[{"x":-1,"y":5,"t":"go","d":22,"f":0},{"x":-1,"y":35,"t":"out","d":10,"f":0},{"x":-1,"y":28,"t":"corner","d":14,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"out","d":6,"f":0}]},
  {"name":"SMASH","ds":"Corner + hitch: beats man coverage.","p":[{"x":-1,"y":5,"t":"hitch","d":6,"f":0},{"x":-1,"y":35,"t":"hitch","d":6,"f":0},{"x":-1,"y":28,"t":"corner","d":12,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"corner","d":12,"f":0}]},
  {"name":"FOUR VERTS","ds":"Deep shots: beats Cover 3 and Cover 0.","p":[{"x":-1,"y":5,"t":"go","d":22,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"go","d":22,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"go","d":20,"f":0}]},
  {"name":"LEVELS","ds":"Two in-cuts: hits holes in a zone.","p":[{"x":-1,"y":5,"t":"in","d":13,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"flat","d":10,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"in","d":6,"f":0}]},
  {"name":"DAGGER","ds":"Go clears it, dig behind: vs Cover 3.","p":[{"x":-1,"y":5,"t":"curl","d":10,"f":0},{"x":-1,"y":35,"t":"in","d":15,"f":0},{"x":-1,"y":28,"t":"go","d":22,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"go","d":18,"f":0}]},
  {"name":"COMEBACKS","ds":"Comebacks outside: beats Cover 3.","p":[{"x":-1,"y":5,"t":"comeback","d":16,"f":0},{"x":-1,"y":35,"t":"comeback","d":16,"f":0},{"x":-1,"y":28,"t":"comeback","d":14,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"curl","d":8,"f":0}]},
  {"name":"MESH","ds":"Crossers: good vs man and the blitz.","p":[{"x":-1,"y":5,"t":"go","d":22,"f":0},{"x":-1,"y":35,"t":"hitch","d":6,"f":0},{"x":-1,"y":28,"t":"in","d":5,"f":0},{"x":-5,"y":15.5,"t":"flat","d":10,"f":0},{"x":-1,"y":11,"t":"in","d":6,"f":0}]},
  {"name":"TRIPS SNAG","ds":"Quick snag triangle: beats Cover 3.","p":[{"x":-1,"y":4,"t":"slant","d":9,"f":0},{"x":-1,"y":37,"t":"corner","d":14,"f":0},{"x":-2,"y":33,"t":"hitch","d":6,"f":0},{"x":-5,"y":15.5,"t":"flat","d":6,"f":0},{"x":-1,"y":29.5,"t":"flat","d":6,"f":0}]},
  {"name":"TRIPS FLOOD","ds":"Trips flood one side: beats Cover 3.","p":[{"x":-1,"y":4,"t":"post","d":14,"f":0},{"x":-1,"y":37,"t":"corner","d":16,"f":0},{"x":-2,"y":33,"t":"out","d":10,"f":0},{"x":-5,"y":15.5,"t":"flat","d":5,"f":0},{"x":-1,"y":29.5,"t":"flat","d":5,"f":0}]},
  {"name":"TRIPS Y-CROSS","ds":"Deep crosser from trips: vs Cover 3.","p":[{"x":-1,"y":4,"t":"in","d":5,"f":0},{"x":-1,"y":37,"t":"go","d":24,"f":0},{"x":-2,"y":33,"t":"curl","d":9,"f":0},{"x":-5,"y":15.5,"t":"flat","d":6,"f":0},{"x":-1,"y":29.5,"t":"in","d":16,"f":0}]},
  {"name":"TRIPS STICK","ds":"Quick stick throws: beats the blitz.","p":[{"x":-1,"y":3,"t":"go","d":22,"f":0},{"x":-1,"y":37,"t":"slant","d":9,"f":0},{"x":-2,"y":7,"t":"flat","d":6,"f":0},{"x":-5,"y":24.5,"t":"flat","d":6,"f":0},{"x":-1,"y":10.5,"t":"opt","d":5,"f":0}]},
  {"name":"TRIPS WHEEL","ds":"Post + wheel deep: beats Cover 3.","p":[{"x":-1,"y":3,"t":"post","d":16,"f":0},{"x":-1,"y":37,"t":"in","d":5,"f":0},{"x":-2,"y":7,"t":"go","d":18,"f":0},{"x":-5,"y":24.5,"t":"flat","d":6,"f":0},{"x":-1,"y":10.5,"t":"curl","d":10,"f":0}]},
  {"name":"BUNCH MESH","ds":"Bunch rubs: beats man coverage.","p":[{"x":-1,"y":4,"t":"in","d":6,"f":0},{"x":-1,"y":33.5,"t":"corner","d":13,"f":0},{"x":-3,"y":31,"t":"in","d":4,"f":0},{"x":-5,"y":15.5,"t":"flat","d":6,"f":0},{"x":-3,"y":35.5,"t":"flat","d":5,"f":0}]},
  {"name":"BUNCH CORNER","ds":"Outside throws from a bunch: vs man.","p":[{"x":-1,"y":4,"t":"post","d":14,"f":0},{"x":-1,"y":33.5,"t":"out","d":16,"f":0},{"x":-3,"y":31,"t":"out","d":5,"f":0},{"x":-5,"y":15.5,"t":"flat","d":5,"f":0},{"x":-3,"y":35.5,"t":"corner","d":24,"f":0}]},
  {"name":"BUNCH SCREEN","scr":1,"ds":"Screen behind a bunch: beats a blitz.","p":[{"x":-1,"y":4,"t":"block","d":0,"f":0},{"x":-1,"y":33.5,"t":"block","d":0,"f":0},{"x":-3,"y":31,"t":"flat","d":3,"f":0},{"x":-5,"y":15.5,"t":"flat","d":5,"f":0},{"x":-3,"y":35.5,"t":"block","d":0,"f":0}]},
  {"name":"EMPTY SPACING","ds":"Five quick throws: beats the blitz.","p":[{"x":-1,"y":4,"t":"stgo","d":22,"f":0},{"x":-1,"y":37,"t":"stgo","d":22,"f":0},{"x":-2,"y":33,"t":"curl","d":10,"f":0},{"x":-2,"y":29.5,"t":"opt","d":5,"f":0},{"x":-2,"y":8.5,"t":"curl","d":10,"f":0}]},
  {"name":"EMPTY DIG","ds":"Deep dig in the middle: vs Cover 3.","p":[{"x":-1,"y":4,"t":"in","d":15,"f":0},{"x":-1,"y":37,"t":"curl","d":10,"f":0},{"x":-2,"y":33,"t":"go","d":22,"f":0},{"x":-2,"y":29.5,"t":"flat","d":4,"f":0},{"x":-2,"y":8.5,"t":"in","d":4,"f":0}]},
  {"name":"EMPTY TOSSER","ds":"Slants + flats: quick vs the blitz.","p":[{"x":-1,"y":4,"t":"hitch","d":6,"f":0},{"x":-1,"y":37,"t":"slant","d":8,"f":0},{"x":-2,"y":33,"t":"slant","d":6,"f":0},{"x":-2,"y":29.5,"t":"flat","d":4,"f":0},{"x":-2,"y":8.5,"t":"flat","d":4,"f":0}]},
  {"name":"STACK SWITCH","ds":"Stack release, deep corner: vs man.","p":[{"x":-1,"y":7.5,"t":"in","d":6,"f":0},{"x":-1,"y":37,"t":"go","d":22,"f":0},{"x":-2,"y":32,"t":"curl","d":10,"f":0},{"x":-5,"y":15.5,"t":"flat","d":6,"f":0},{"x":-3,"y":7.5,"t":"corner","d":16,"f":0}]},
  {"name":"STACK SHOT","ds":"Deep post + dig: beats Cover 3.","p":[{"x":-1,"y":7.5,"t":"post","d":18,"f":0},{"x":-1,"y":37,"t":"in","d":16,"f":0},{"x":-2,"y":32,"t":"hitch","d":6,"f":0},{"x":-5,"y":15.5,"t":"flat","d":6,"f":0},{"x":-3,"y":7.5,"t":"hitch","d":5,"f":0}]},
  {"name":"HEAVY SHOT","ds":"Post + corner deep: beats Cover 3.","p":[{"x":-1,"y":4,"t":"post","d":16,"f":0},{"x":-1,"y":36,"t":"corner","d":16,"f":0},{"x":-2,"y":30.5,"t":"in","d":8,"f":0},{"x":-8,"y":20.5,"t":"flat","d":4,"f":0},{"x":-1,"y":11.5,"t":"curl","d":8,"f":0}]},
  {"name":"HEAVY SEAMS","ds":"Two seams deep: beats Cover 0.","p":[{"x":-1,"y":4,"t":"hitch","d":6,"f":0},{"x":-1,"y":36,"t":"hitch","d":6,"f":0},{"x":-2,"y":30.5,"t":"go","d":20,"f":0},{"x":-8,"y":20.5,"t":"flat","d":4,"f":0},{"x":-1,"y":11.5,"t":"go","d":20,"f":0}]},
  {"name":"Y-OVER","ds":"TE crosses deep: the middle vs zone.","p":[{"x":-1,"y":4,"t":"go","d":22,"f":0},{"x":-1,"y":37,"t":"corner","d":14,"f":0},{"x":-2,"y":8.5,"t":"in","d":5,"f":0},{"x":-5,"y":24.5,"t":"flat","d":6,"f":0},{"x":-1,"y":28.5,"t":"in","d":14,"f":0}]},
  {"name":"TE SHALLOW","ds":"Shallow crosser: good vs man.","p":[{"x":-1,"y":4,"t":"in","d":14,"f":0},{"x":-1,"y":37,"t":"post","d":16,"f":0},{"x":-2,"y":8.5,"t":"flat","d":6,"f":0},{"x":-5,"y":24.5,"t":"hitch","d":4,"f":0},{"x":-1,"y":28.5,"t":"in","d":4,"f":0}]},
  {"name":"SPREAD SPOT","ds":"Corners + hitches: beats man and the blitz.","p":[{"x":-1,"y":3.5,"t":"hitch","d":6,"f":0},{"x":-1,"y":37,"t":"hitch","d":6,"f":0},{"x":-2,"y":32.5,"t":"corner","d":10,"f":0},{"x":-5,"y":15.5,"t":"flat","d":4,"f":0},{"x":-2,"y":8.5,"t":"corner","d":10,"f":0}]},
  {"name":"SPREAD MILLS","ds":"Post over a dig: hits the middle vs the blitz.","p":[{"x":-1,"y":3.5,"t":"curl","d":12,"f":0},{"x":-1,"y":37,"t":"post","d":18,"f":0},{"x":-2,"y":32.5,"t":"in","d":12,"f":0},{"x":-5,"y":15.5,"t":"hitch","d":4,"f":0},{"x":-2,"y":8.5,"t":"flat","d":5,"f":0}]},
  {"name":"STICK NOD","ds":"Two go routes, quick sticks: vs blitz.","p":[{"x":-1,"y":3.5,"t":"go","d":22,"f":0},{"x":-1,"y":37,"t":"go","d":22,"f":0},{"x":-2,"y":32.5,"t":"opt","d":5,"f":0},{"x":-5,"y":15.5,"t":"flat","d":4,"f":0},{"x":-2,"y":8.5,"t":"hitch","d":5,"f":0}]},
  {"name":"2TE MESH","ds":"Short crossers: good vs man.","p":[{"x":-1,"y":4,"t":"go","d":22,"f":0},{"x":-1,"y":37,"t":"curl","d":12,"f":0},{"x":-1,"y":28.5,"t":"in","d":4,"f":0},{"x":-5,"y":15.5,"t":"flat","d":5,"f":0},{"x":-1,"y":11.5,"t":"in","d":6,"f":0}]},
  {"name":"2TE POSTS","ds":"Four deep: beats Cover 0 and Cover 3.","p":[{"x":-1,"y":4,"t":"post","d":16,"f":0},{"x":-1,"y":37,"t":"post","d":16,"f":0},{"x":-1,"y":28.5,"t":"go","d":20,"f":0},{"x":-5,"y":15.5,"t":"flat","d":4,"f":0},{"x":-1,"y":11.5,"t":"go","d":20,"f":0}]},
  {"name":"2TE RB SCREEN","scr":1,"ds":"RB screen: beats a blitz.","p":[{"x":-1,"y":4,"t":"block","d":0,"f":0},{"x":-1,"y":37,"t":"hitch","d":6,"f":0},{"x":-1,"y":28.5,"t":"block","d":0,"f":0},{"x":-5,"y":15.5,"t":"flat","d":3,"f":0},{"x":-1,"y":11.5,"t":"block","d":0,"f":0}]},
  {"name":"TIGHT CROSSERS","ds":"Crossers from a tight set: vs man.","p":[{"x":-1,"y":4,"t":"go","d":22,"f":0},{"x":-1,"y":32.5,"t":"corner","d":14,"f":0},{"x":-2,"y":30.5,"t":"in","d":5,"f":0},{"x":-5,"y":15.5,"t":"flat","d":6,"f":0},{"x":-1,"y":28.5,"t":"in","d":12,"f":0}]},
  {"name":"TIGHT VERTS","ds":"Verticals from tight: deep vs Cover 3.","p":[{"x":-1,"y":4,"t":"post","d":14,"f":0},{"x":-1,"y":32.5,"t":"go","d":24,"f":0},{"x":-2,"y":30.5,"t":"go","d":22,"f":0},{"x":-5,"y":15.5,"t":"flat","d":5,"f":0},{"x":-1,"y":28.5,"t":"go","d":20,"f":0}]},
  {"name":"TIGHT RUBS","ds":"Quick rubs: beats man and the blitz.","p":[{"x":-1,"y":4,"t":"curl","d":10,"f":0},{"x":-1,"y":32.5,"t":"hitch","d":5,"f":0},{"x":-2,"y":30.5,"t":"slant","d":6,"f":0},{"x":-5,"y":15.5,"t":"flat","d":5,"f":0},{"x":-1,"y":28.5,"t":"flat","d":4,"f":0}]},
  {"name":"BUNCH L HILO","ds":"High-low in the middle: vs zone.","p":[{"x":-1,"y":9.5,"t":"out","d":6,"f":0},{"x":-1,"y":37,"t":"post","d":14,"f":0},{"x":-3,"y":7.5,"t":"in","d":5,"f":0},{"x":-5,"y":24.5,"t":"flat","d":5,"f":0},{"x":-2.5,"y":11.5,"t":"in","d":12,"f":0}]},
  {"name":"BUNCH L SHOT","ds":"Deep shots from a bunch: vs Cover 3.","p":[{"x":-1,"y":9.5,"t":"go","d":24,"f":0},{"x":-1,"y":37,"t":"in","d":10,"f":0},{"x":-3,"y":7.5,"t":"corner","d":16,"f":0},{"x":-5,"y":24.5,"t":"flat","d":5,"f":0},{"x":-2.5,"y":11.5,"t":"post","d":14,"f":0}]},
  {"name":"TIGHT L OVER","ds":"Deep over route: the middle vs zone.","p":[{"x":-1,"y":7.5,"t":"go","d":24,"f":0},{"x":-1,"y":37,"t":"post","d":14,"f":0},{"x":-2,"y":9.5,"t":"in","d":6,"f":0},{"x":-5,"y":24.5,"t":"flat","d":6,"f":0},{"x":-1,"y":11.5,"t":"in","d":14,"f":0}]},
  {"name":"TIGHT L QUICKS","ds":"Quick slants from tight: vs the blitz.","p":[{"x":-1,"y":7.5,"t":"slant","d":8,"f":0},{"x":-1,"y":37,"t":"hitch","d":6,"f":0},{"x":-2,"y":9.5,"t":"slant","d":6,"f":0},{"x":-5,"y":24.5,"t":"flat","d":4,"f":0},{"x":-1,"y":11.5,"t":"flat","d":4,"f":0}]},
  {"name":"TWINS MILLS","ds":"Posts over digs: the middle of Cover 3.","p":[{"x":-1,"y":9,"t":"post","d":16,"f":0},{"x":-1,"y":31,"t":"post","d":16,"f":0},{"x":-1,"y":28.5,"t":"in","d":10,"f":0},{"x":-7,"y":20.5,"t":"flat","d":4,"f":0},{"x":-1,"y":11.5,"t":"in","d":10,"f":0}]},
  {"name":"TWINS SWITCH","ds":"Outs under go routes: vs man.","p":[{"x":-1,"y":9,"t":"go","d":22,"f":0},{"x":-1,"y":31,"t":"go","d":22,"f":0},{"x":-1,"y":28.5,"t":"out","d":8,"f":0},{"x":-7,"y":20.5,"t":"flat","d":4,"f":0},{"x":-1,"y":11.5,"t":"out","d":8,"f":0}]},
  {"name":"STACKS MESH","ds":"Mesh + corners: vs man coverage.","p":[{"x":-1,"y":9,"t":"in","d":5,"f":0},{"x":-3,"y":29,"t":"corner","d":14,"f":0},{"x":-1,"y":29,"t":"in","d":5,"f":0},{"x":-7,"y":20.5,"t":"flat","d":4,"f":0},{"x":-3,"y":9,"t":"corner","d":14,"f":0}]},
  {"name":"STACKS VERTS","ds":"Two deep from stacks: beats Cover 0.","p":[{"x":-1,"y":9,"t":"hitch","d":5,"f":0},{"x":-3,"y":29,"t":"go","d":22,"f":0},{"x":-1,"y":29,"t":"hitch","d":5,"f":0},{"x":-7,"y":20.5,"t":"flat","d":4,"f":0},{"x":-3,"y":9,"t":"go","d":22,"f":0}]},
  {"name":"SPLIT FLARE","ds":"Curls + flats: safe short throws vs Cover 3.","p":[{"x":-1,"y":4,"t":"curl","d":10,"f":0},{"x":-1,"y":37,"t":"curl","d":10,"f":0},{"x":-5,"y":24.5,"t":"flat","d":5,"f":0},{"x":-5,"y":15.5,"t":"flat","d":5,"f":0},{"x":-1,"y":28.5,"t":"in","d":8,"f":0}]},
  {"name":"SPLIT SEAMS","ds":"Three deep: beats Cover 3.","p":[{"x":-1,"y":4,"t":"go","d":22,"f":0},{"x":-1,"y":37,"t":"go","d":22,"f":0},{"x":-5,"y":24.5,"t":"flat","d":4,"f":0},{"x":-5,"y":15.5,"t":"hitch","d":4,"f":0},{"x":-1,"y":28.5,"t":"go","d":18,"f":0}]},
  {"name":"SPLIT SLANTS","ds":"Two slants: a fast throw vs the blitz.","p":[{"x":-1,"y":4,"t":"slant","d":8,"f":0},{"x":-1,"y":37,"t":"slant","d":8,"f":0},{"x":-5,"y":24.5,"t":"flat","d":4,"f":0},{"x":-5,"y":15.5,"t":"flat","d":4,"f":0},{"x":-1,"y":11.5,"t":"curl","d":8,"f":0}]},
  {"name":"SPLIT SCREEN","scr":1,"ds":"Split-back screen: beats a blitz.","p":[{"x":-1,"y":4,"t":"block","d":0,"f":0},{"x":-1,"y":37,"t":"hitch","d":6,"f":0},{"x":-5,"y":24.5,"t":"flat","d":5,"f":0},{"x":-5,"y":15.5,"t":"flat","d":3,"f":0},{"x":-1,"y":11.5,"t":"block","d":0,"f":0}]},
  {"name":"WING CROSS","ds":"Crossers under a deep post: vs man.","p":[{"x":-1,"y":4,"t":"post","d":16,"f":0},{"x":-1,"y":37,"t":"go","d":22,"f":0},{"x":-2,"y":31,"t":"in","d":5,"f":0},{"x":-7,"y":20.5,"t":"flat","d":4,"f":0},{"x":-1,"y":28.5,"t":"in","d":12,"f":0}]},
  {"name":"WING FLAT","ds":"Flats + out: the sideline vs man.","p":[{"x":-1,"y":4,"t":"curl","d":10,"f":0},{"x":-1,"y":37,"t":"go","d":22,"f":0},{"x":-2,"y":31,"t":"flat","d":4,"f":0},{"x":-7,"y":20.5,"t":"flat","d":4,"f":0},{"x":-1,"y":28.5,"t":"out","d":10,"f":0}]},
  {"name":"DBL WING MESH","ds":"Double mesh: crossers vs man.","p":[{"x":-1,"y":4,"t":"go","d":22,"f":0},{"x":-2,"y":11.5,"t":"in","d":5,"f":0},{"x":-2,"y":31,"t":"in","d":5,"f":0},{"x":-7,"y":20.5,"t":"flat","d":4,"f":0},{"x":-1,"y":28.5,"t":"corner","d":14,"f":0}]},
  {"name":"DBL WING DEEP","ds":"Three deep from wings: vs Cover 3.","p":[{"x":-1,"y":4,"t":"post","d":16,"f":0},{"x":-2,"y":11.5,"t":"go","d":20,"f":0},{"x":-2,"y":31,"t":"go","d":20,"f":0},{"x":-7,"y":20.5,"t":"flat","d":4,"f":0},{"x":-1,"y":28.5,"t":"curl","d":8,"f":0}]},
  {"name":"WIDE SWING","scr":1,"ds":"RB swings outside: vs the blitz.","p":[{"x":-1,"y":4,"t":"go","d":22,"f":0},{"x":-1,"y":37,"t":"go","d":22,"f":0},{"x":-4,"y":30,"t":"flat","d":5,"f":0},{"x":-4,"y":10,"t":"flat","d":5,"f":0},{"x":-1,"y":28.5,"t":"in","d":10,"f":0}]},
  {"name":"WIDE CROSS","ds":"Twin posts + crossers: vs Cover 3.","p":[{"x":-1,"y":4,"t":"post","d":14,"f":0},{"x":-1,"y":37,"t":"post","d":14,"f":0},{"x":-4,"y":30,"t":"in","d":6,"f":0},{"x":-4,"y":10,"t":"in","d":6,"f":0},{"x":-1,"y":28.5,"t":"go","d":18,"f":0}]},
  {"name":"MAX POST DIG","ds":"Max protect: post + dig, time to throw vs the blitz.","p":[{"x":-1,"y":5,"t":"post","d":18,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"in","d":14,"f":0},{"x":-5,"y":15.5,"t":"block","d":0,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"MAX SHOT","ds":"Max protect: deep shots vs the blitz.","p":[{"x":-1,"y":5,"t":"go","d":22,"f":0},{"x":-1,"y":35,"t":"corner","d":18,"f":0},{"x":-1,"y":28,"t":"hitch","d":6,"f":0},{"x":-5,"y":15.5,"t":"block","d":0,"f":0},{"x":-1,"y":11,"t":"go","d":20,"f":0}]},
  {"name":"MAX LEVELS","ds":"Max protect: mid throws vs pressure.","p":[{"x":-1,"y":5,"t":"in","d":14,"f":0},{"x":-1,"y":35,"t":"out","d":12,"f":0},{"x":-1,"y":28,"t":"curl","d":12,"f":0},{"x":-5,"y":15.5,"t":"block","d":0,"f":0},{"x":-1,"y":11,"t":"in","d":10,"f":0}]},
  {"name":"DIVE","ds":"Inside run: short yardage.","run":{"k":"dive","c":3,"h":[1,-2.5]},"p":[{"x":-1,"y":5,"t":"go","d":22,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"block","d":0,"f":0},{"x":-5,"y":15.5,"t":"run","d":0,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"TOSS","ds":"Outside run: gets to the edge.","run":{"k":"toss","c":3,"h":[0,-11]},"p":[{"x":-1,"y":5,"t":"block","d":0,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"go","d":20,"f":0},{"x":-5,"y":15.5,"t":"run","d":0,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"DRAW","ds":"Delayed run: beats a hard pass rush.","run":{"k":"draw","c":3,"h":[1,0]},"p":[{"x":-1,"y":5,"t":"go","d":22,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"curl","d":12,"f":0},{"x":-5,"y":15.5,"t":"run","d":0,"f":0},{"x":-1,"y":11,"t":"curl","d":10,"f":0}]},
  {"name":"JET SWEEP","ds":"Fast sweep to the edge: vs prevent.","run":{"k":"jet","c":2,"h":[5,-6]},"p":[{"x":-1,"y":5,"t":"block","d":0,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"run","d":0,"f":0},{"x":-5,"y":15.5,"t":"block","d":0,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"PA POST","ds":"Fake run, then deep: vs run defenses.","pa":1,"p":[{"x":-1,"y":5,"t":"post","d":18,"f":0},{"x":-1,"y":35,"t":"curl","d":14,"f":0},{"x":-1,"y":28,"t":"in","d":12,"f":0},{"x":-5,"y":15.5,"t":"block","d":0,"f":0},{"x":-1,"y":11,"t":"in","d":6,"f":0}]},
  {"name":"PA SEAMS","ds":"Fake run, seams deep: vs run defenses.","pa":1,"p":[{"x":-1,"y":5,"t":"out","d":12,"f":0},{"x":-1,"y":35,"t":"out","d":12,"f":0},{"x":-1,"y":28,"t":"go","d":20,"f":0},{"x":-5,"y":15.5,"t":"block","d":0,"f":0},{"x":-1,"y":11,"t":"go","d":20,"f":0}]},
  {"name":"POWER","ds":"Guard pulls and leads: vs bear fronts.","run":{"k":"power","c":3,"h":[1,-4.5]},"p":[{"x":-1,"y":5,"t":"go","d":22,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"block","d":0,"f":0},{"x":-6.5,"y":20,"t":"run","d":0,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"QB SNEAK","ds":"QB push behind center: 1 yard to go.","run":{"k":"sneak","c":-1,"h":[1,0]},"p":[{"x":-1,"y":5,"t":"go","d":22,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"go","d":22,"f":0},{"x":-5,"y":20,"t":"block","d":0,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"READ OPTION","ds":"QB reads the end: he crashes, keep it; he stays, give it.","run":{"k":"read","c":3,"h":[1,3]},"p":[{"x":-1,"y":5,"t":"go","d":22,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"block","d":0,"f":0},{"x":-5,"y":18.5,"t":"run","d":0,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"SINGLE WING","ds":"Direct snap to the tailback, two backs lead off tackle.","run":{"k":"wing","c":-1,"h":[1,-7.5]},"p":[{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-2,"y":12.5,"t":"block","d":0,"f":0},{"x":-2,"y":9,"t":"block","d":0,"f":0},{"x":-4,"y":19.5,"t":"block","d":0,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"SLUGGO","ds":"Slant fake, then deep: beats man and corners who jump the slant.","nai":1,"p":[{"x":-1,"y":5,"t":"sluggo","d":22,"f":0},{"x":-1,"y":35,"t":"sluggo","d":22,"f":0},{"x":-1,"y":28,"t":"hitch","d":6,"f":0},{"x":-5,"y":15.5,"t":"flat","d":4,"f":0},{"x":-1,"y":11,"t":"curl","d":8,"f":0}]},
  {"name":"STUTTER GO","ds":"Hitch fake, then deep: beats man and squatting corners.","nai":1,"p":[{"x":-1,"y":5,"t":"stgo","d":22,"f":0},{"x":-1,"y":35,"t":"stgo","d":22,"f":0},{"x":-1,"y":28,"t":"hitch","d":6,"f":0},{"x":-5,"y":15.5,"t":"flat","d":4,"f":0},{"x":-1,"y":11,"t":"curl","d":8,"f":0}]},
  {"name":"OUT AND UP","ds":"Out fake, then deep: beats corners who jump the out.","nai":1,"p":[{"x":-1,"y":5,"t":"outup","d":22,"f":0},{"x":-1,"y":35,"t":"outup","d":22,"f":0},{"x":-1,"y":28,"t":"hitch","d":6,"f":0},{"x":-5,"y":15.5,"t":"flat","d":4,"f":0},{"x":-1,"y":11,"t":"curl","d":8,"f":0}]},
  {"name":"INSIDE ZONE","ds":"Inside run: hit the other inside gap.","nai":1,"run":{"k":"dive","c":3,"h":[1,1.5]},"p":[{"x":-1,"y":5,"t":"go","d":22,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"block","d":0,"f":0},{"x":-5,"y":15.5,"t":"run","d":0,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"STRETCH","ds":"Outside run: gets outside a step sooner than TOSS.","nai":1,"run":{"k":"toss","c":3,"h":[0,-7]},"p":[{"x":-1,"y":5,"t":"block","d":0,"f":0},{"x":-1,"y":35,"t":"go","d":22,"f":0},{"x":-1,"y":28,"t":"go","d":20,"f":0},{"x":-5,"y":15.5,"t":"run","d":0,"f":0},{"x":-1,"y":11,"t":"block","d":0,"f":0}]},
  {"name":"HAIL MARY","ds":"Everyone deep: the last play of a half.","nai":1,"sit":"end","p":[{"x":-1,"y":5,"t":"go","d":24,"f":0},{"x":-1,"y":35,"t":"go","d":24,"f":0},{"x":-1,"y":28,"t":"go","d":24,"f":0},{"x":-5,"y":15.5,"t":"go","d":22,"f":0},{"x":-1,"y":11,"t":"go","d":24,"f":0}]},
  {"name":"SPRINT OUT","ds":"QB sprints out, flat-out-corner: beats the blitz.","qp":{"k":"roll","s":1},"p":[{"x":-1,"y":5,"t":"in","d":12,"f":0},{"x":-1,"y":35,"t":"corner","d":14,"f":0},{"x":-1,"y":28,"t":"out","d":10,"f":0},{"x":-5,"y":15.5,"t":"flat","d":8,"f":1},{"x":-1,"y":11,"t":"go","d":18,"f":0}]},
  {"name":"ROLL SMASH","ds":"Roll out, hitch under a corner: beats the blitz and drop 8.","qp":{"k":"roll","s":1},"p":[{"x":-1,"y":5,"t":"go","d":20,"f":0},{"x":-1,"y":35,"t":"hitch","d":6,"f":0},{"x":-1,"y":28,"t":"corner","d":12,"f":0},{"x":-5,"y":15.5,"t":"flat","d":8,"f":1},{"x":-1,"y":11,"t":"in","d":6,"f":0}]},
  {"name":"BOOTLEG","ds":"Fake the run, QB boots the other way.","pa":1,"qp":{"k":"boot","s":1},"p":[{"x":-1,"y":5,"t":"in","d":15,"f":0},{"x":-1,"y":35,"t":"comeback","d":14,"f":0},{"x":-1,"y":28,"t":"go","d":20,"f":0},{"x":-5,"y":15.5,"t":"block","d":0,"f":0},{"x":-1,"y":11,"t":"in","d":3,"f":0}]}
];

/* ---- phone_defs.js ---- */
/* GENERATED by tools/sync_plays.js from the phone's df.js (DEF43_SRC, phone v5.24, 27 schemes: the ADVANCED set minus the 14 BASIC ones). The phone's own text, verbatim. Do not edit by hand. */
const PHONE_DEFS_VER = "5.24";
const PHONE_DEF43_SRC = "### tite: 3-3-5 TITE, COVER 3\nfam Z · tilt like c3 · mirror by strength\nWHAT: Three down linemen pinch the guards, three linebackers stack behind them, and five defensive backs cover. Rushes 3 and drops 8.\nBEST: Spread and empty sets, passing downs.\nWEAK: Power runs at the edge of a 3-man line.\nDL x1.3 dy+0 : rush\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+4.5 : rush\nLB x4.5 dy-4.5 : zone d7 dy-5 w5\nLB x6 dy+0 : man RB\nLB x4.5 dy+5 : zone d7 dy+7 w5\nDB x5 dy-8.5 : zone d6 dy-10 w5\nDB x4.5 dy+14 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+4 : deep d19 y20 w8\n\n### okie1: 3-4 OKIE, COVER 1\nfam M · tilt like c1 · numbers like bear · mirror by strength\nWHAT: A nose and two 5-technique ends. Both outside linebackers stand up on the edge and rush, and the inside linebackers take the RB and TE in man.\nBEST: TE sets and runs between the tackles.\nWEAK: Empty and trips: a linebacker ends up on a slot.\nDL x1.3 dy+0 : rush\nDL x1.3 dy-6.8 : rush\nDL x1.3 dy+6.8 : rush\nLB x1.5 dy+9.5 : rush\nLB x1.5 dy-9 : rush\nLB x4.5 dy-3 : man RB\nLB x4.5 dy+4 : man S#2\nDB x6 over W#2 : man W#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x13 dy+3 : deep d20 y18 w10\n\n### mint6: MINT FRONT, COVER 6 BY HASH\nfam Z · tilt like c6 · mirror by field\nWHAT: Nose plus two 4i tackles, with an edge rusher to the short side. Quarters to the wide side where the trips are, and Cover 2 to the short side.\nBEST: Trips and 3x1 sets to the field, deep shots.\nWEAK: Runs into the short side: the corner sits in the flat.\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nLB x1.5 dy-8.5 : rush\nLB x4.5 dy-2.5 : zone d7 dy-3 w5\nLB x4.5 dy+4.5 : zone d7 dy+6 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x7 dy+14 : deep d18 y35 w6\nDB x11 dy+12 : deep d18 y26 w6\nDB x5 dy-12 : zone d5 dy-11 w5\nDB x12 dy-6 : deep d19 y9 w9\n\n### mable: NICKEL 4-2-5, COVER 3 MABLE\nfam Z · tilt like c3 · mirror by strength\nWHAT: Against trips the short-side corner plays the lone receiver man to man. The other seven play 3-deep match on the trips side: three cover three.\nBEST: Trips, especially to the field.\nWEAK: An isolated star receiver beats the corner alone.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : zone d6 dy-5 w6\nLB x4.5 dy+2 : zone d7 dy+2 w5\nDB x7 over W#1 : man W#1\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x6 dy+10.5 : zone d8 dy+10 w5\nDB x8 dy+14 : deep d19 y34 w7\nDB x12 dy+6 : deep d19 y21 w8\n\n### lurk: COVER 1 ROBBER (LURK)\nfam M · tilt like c1 · mirror by strength\nWHAT: Man on all five receivers with one deep safety. The Mike sits low in the middle at 9 yards and jumps crossing routes.\nBEST: Mesh, shallow and dig routes over the middle.\nWEAK: Double moves: only one safety is deep.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-3 : man RB\nLB x6 dy+1 : zone d9 dy+2 w5\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x6 over W#2 : man W#2\nDB x13 dy+5 : deep d20 y20 w10\n\n### banjo: COVER 1 BANJO VS BUNCH\nfam M · tilt like c1 · mirror by strength\nWHAT: Three defenders face the bunch and switch on release: one takes the first man out, one the first man in, one the deepest. No one chases through a rub.\nBEST: Bunch, stacks and tight trips.\nWEAK: Takes time to read. A fast in/out pair can get both open.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-3 : man RB\nLB x5 dy+3 : zone d8 dy+3 w5\nDB x7 over W#1 : man W#1\nDB x6 dy+14 : banjo S#1\nDB x6 dy+11 : banjo S#3\nDB x9 dy+14 : banjo S#2\nDB x13 dy+7 : deep d20 y22 w10\n\n### creep: CREEPER (SIMULATED PRESSURE)\nfam P · tilt like fz · numbers like c3 · mirror by strength\nWHAT: Still a 4-man rush, but the nickel blitzes from the slot and the short-side end drops into the flat. The QB sees pressure and the hot throw is covered.\nBEST: Quick throws and hot reads against the blitz.\nWEAK: A back who picks up the blitzer.\nDL x1.3 dy-7.2 : zone d5 dy-9 w5\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-3.5 : zone d7 dy-3 w5\nLB x4.5 dy+4 : zone d7 dy+5 w5\nDB x2 dy+14 : rush\nDB x6 dy+10 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### drop8: DIME DROP 8, COVER 3\nfam Z · tilt like c3 · mirror by strength\nWHAT: Three rush and eight drop: three deep, five underneath spread across the field so every window has a defender in it.\nBEST: Empty sets and 3rd and long.\nWEAK: Runs and draws. A good QB gets time.\nDL x1.3 dy-3 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+3 : rush\nLB x5 dy-3 : zone d7 dy-3 w5\nLB x6 dy+4 : zone d8 dy+4 w5\nDB x5 dy-8 : zone d6 dy-10 w5\nDB x5 dy+12 : zone d7 dy+11 w5\nDB x5 dy+14 : zone d6 dy+14 w5\nDB x8 dy-12 : deep d18 y6.5 w7\nDB x8 dy+14 : deep d18 y33.5 w7\nDB x13 dy+5 : deep d19 y20 w8\n\n### under: 4-3 UNDER, COVER 3 SKY\nfam Z · tilt like c3 · mirror by strength\nWHAT: The nose shades to the strong side, the other tackle and the end stay on the weak side. The strong safety rolls down, and the Sam linebacker plays on the line over the TE.\nBEST: TE, 2-TE and unbalanced lines.\nWEAK: Four verticals: only three deep.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-2.2 : rush\nDL x1.3 dy+1.5 : rush\nDL x1.3 dy+6.2 : rush\nLB x1.5 dy+10 : zone d6 dy+14 w6\nLB x4.5 dy+4 : zone d7 dy+4 w5\nLB x4.5 dy-2.5 : zone d6 dy-8 w6\nDB x6 dy+9 : zone d8 dy+9 w5\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### firex: FIRE X, END DROPS (ZONE BLITZ)\nfam P · tilt like fz · mirror by strength\nWHAT: Mike and Will cross through the A and B gaps while the short-side end drops into the flat. Five rush, with Cover 3 behind: three deep and three under.\nBEST: Hot throws to the short side, and runs inside.\nWEAK: A quick seam to the field after the Sam has left the hook.\nDL x1.3 dy-7.2 : zone d6 dy-7 w7\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : rush\nLB x4.5 dy+0 : rush\nLB x4.5 dy+6 : zone d7 dy+3 w7\nDB x6 dy+12 : zone d6 dy+12 w7\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+4 : deep d19 y20 w8\n\n### mug: DOUBLE A-GAP MUG, TACKLE DROP\nfam P · tilt like b1 · mirror by strength\nWHAT: Both linebackers stand in the A gaps, so six show at the line. Both muggers rush, five in all, so the RB and the TE are the hot reads. A tackle drops into the hole under the slants. Cover 1 behind.\nBEST: Runs, and protections that must block six: the QB has to guess.\nWEAK: A quick throw over the dropping tackle, to a seam.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-3.8 : zone d6 dy+1 w4\nDL x1.3 dy+3.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x1.8 dy-1.5 : rush\nLB x1.8 dy+1.5 : rush\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x6 over W#2 : man W#2\nDB x13 dy+5 : deep d20 y20 w10\n\n### bfire: BOUNDARY FIRE, FIELD END DROPS\nfam P · tilt like fz · mirror by strength\nWHAT: Pressure comes from the short side, away from trips: the Will and the boundary safety blitz. The field end drops under the trips to wall off the inside receiver. Cover 3 behind.\nBEST: Runs, and trips to the field with the RB blocking the wrong way.\nWEAK: A quick throw to the lone receiver on the short side.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : zone d7 dy+3 w7\nLB x4.5 dy-4 : rush\nLB x4.5 dy+2 : zone d6 dy-7 w7\nDB x4 dy-8.5 : rush\nDB x4.5 dy+14 : zone d6 dy+12 w7\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x8 dy+14 : deep d18 y33.5 w7\nDB x12 dy+6 : deep d19 y21 w8\n\n### gl62: GOAL LINE 6-2, COVER 0\nfam B · tilt like bear · mirror by strength · goal line · short yardage / goal line only for the AI\nWHAT: Six down linemen fill every gap from tight end to tight end, so no blocker is free to climb. Two linebackers and three backs play man with no safety: the end zone is the deep help.\nBEST: Runs and QB sneaks from inside the 3.\nWEAK: Play-action to a tight end or the wing in the flat.\nDL x1.3 dy-9.2 : rush\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy-1.5 : rush\nDL x1.3 dy+1.5 : rush\nDL x1.3 dy+4.5 : rush\nDL x1.3 dy+9.2 : rush\nLB x3 dy-5.5 : man W#2\nLB x3.5 dy+1 : man RB\nDB x3 over W#1 : man W#1\nDB x3.5 over S#1 : man S#1\nDB x4.5 over S#2 : man S#2\n\n### gap8: GAP-8, 7 DOWN, SHORT YARDAGE\nfam B · tilt like bear · mirror by strength · short yardage / goal line only for the AI\nWHAT: Seven on the ball: every gap plus both edges. The end over the right tight end is a green dog: he rushes if the TE blocks and covers him if he releases. Two linebackers fill and take the TE left and the RB.\nBEST: 4th and 1 and 3rd and 1 runs, anywhere on the field.\nWEAK: Any pass that gets past the line: there is no deep help at all.\nDL x1.3 dy-9.2 : rush\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy-1.5 : rush\nDL x1.3 dy+1.5 : rush\nDL x1.3 dy+4.5 : rush\nDL x1.3 dy+9.2 : greendog S#2\nDL x1.3 dy+13 : rush\nLB x3 dy-5.5 : man W#2\nLB x3.5 dy+1 : man RB\nDB x3 over W#1 : man W#1\nDB x4 over S#1 : man S#1\n\n### sky: COVER 3 SKY, BY HASH\nfam Z · tilt like c3 · mirror by field\nWHAT: The strong safety rolls down to the field, the wide side picked from the hash. The four underneath zones are set on the receivers, not on fixed spots. The boundary corner stays deep.\nBEST: Every 2x2 set, with the ball on either hash.\nWEAK: Four verticals: only three deep.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-7 : zone d6 dy-9 w6\nLB x4.5 dy-2 : zone d7 dy-2 w5\nLB x4.5 dy+4 : zone d7 dy+7 w5\nDB x6 dy+13 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### t2mint: TAMPA 2 FROM A MINT FRONT\nfam Z · tilt like t2 · mirror by strength\nWHAT: Three down linemen with a standing edge rusher, still 4 rush. The Mike runs the deep middle. A nickel takes the slot side of the trips, so the curl zones match the receivers.\nBEST: Trips and seam routes.\nWEAK: Runs at the 3-man interior.\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nLB x1.5 dy-8.5 : rush\nLB x4.5 dy-3 : zone d7 dy-3 w5\nLB x4.5 dy+2 : deep d18 y20 w6\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x5 dy-12 : zone d5 dy-10 w6\nDB x5 dy+14 : zone d5 dy+14 w6\nDB x12 dy-4 : deep d19 y10 w10\nDB x12 dy+14 : deep d19 y30 w10\n\n### c4solo: COVER 4, SOLO VS TRIPS\nfam Z · tilt like c4 · mirror by strength\nWHAT: Against 3x1 the corner on the lone receiver's side goes man (Solo). The backside safety swings over to the third receiver in the trips. The field side keeps quarters.\nBEST: Trips, where Cover 4 was outnumbered.\nWEAK: A great single receiver against the corner alone.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : zone d7 dy-4 w6\nLB x4.5 dy+2 : zone d7 dy+4 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x7 over W#1 : man W#1\nDB x10 dy-3 : zone d14 dy+6 w6\nDB x8 dy+14 : deep d18 y35 w6\nDB x9 dy+12 : deep d18 y27 w6\n\n### c0mug: 0 BLITZ, A-GAP MUG\nfam P · tilt like c0 · mirror by strength\nWHAT: Both LBs stand in the A gaps and six rush. Every receiver has a man named by where he stands, and a safety walks down on the RB. No one leaves the rush to find the TE.\nBEST: Runs and quick timing throws that must be blocked.\nWEAK: Any receiver who beats his man: there is no help.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-3.8 : rush\nDL x1.3 dy+3.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x1.8 dy-1.5 : rush\nLB x1.8 dy+1.5 : rush\nDB x5 over RB : man RB\nDB x5 over W#1 : man W#1\nDB x5 over S#1 : man S#1\nDB x5 over S#2 : man S#2\nDB x5 over W#2 : man W#2\n\n### c2d8: COVER 2, 3-DOWN DROP 8\nfam Z · tilt like c2 · mirror by strength\nWHAT: Three linemen rush and eight drop: two deep halves with six underneath. Every short window has a defender in it.\nBEST: 3rd and long and quick passing teams.\nWEAK: Runs and a QB with time.\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nLB x4.5 dy-5.5 : zone d7 dy-5 w5\nLB x5 dy+0 : zone d8 dy+1 w5\nLB x4.5 dy+6 : zone d7 dy+7 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x5 dy-12 : zone d5 dy-11 w5\nDB x5 dy+14 : zone d5 dy+14 w5\nDB x12 dy-4 : deep d19 y10 w10\nDB x12 dy+14 : deep d19 y30 w10\n\n### 2mrat: 2-MAN RAT\nfam M · tilt like c2m · mirror by strength\nWHAT: A tackle drops into the middle as a rat. The other five take all five receivers by position, with two deep. Crossing routes and QB runs run into him.\nBEST: Mesh, shallow and scrambling QBs.\nWEAK: A 3-man rush gives the QB time to wait.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : zone d5 dy+0 w4\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-5 : man W#2\nLB x4.5 dy-1.5 : man RB\nDB x6 over W#1 : man W#1\nDB x6 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x12 dy-4 : deep d19 y10 w10\nDB x12 dy+14 : deep d19 y30 w10\n\n### c6hash: COVER 6 THAT FOLLOWS THE HASH\nfam Z · tilt like c6 · mirror by field\nWHAT: Quarters go to the wide side and Cover 2 to the short side, wherever the ball is. Here the ball is on the RIGHT hash, so the quarters side flips to the left, where the trips are.\nBEST: Trips into the wide side.\nWEAK: Runs into the short side.\nDL x1.3 dy+9 : rush\nDL x1.3 dy+1.2 : rush\nDL x1.3 dy-1.8 : rush\nDL x1.3 dy-7.2 : rush\nLB x4.5 dy+4 : zone d7 dy+5 w5\nLB x4.5 dy-2 : zone d7 dy-3 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x7 dy+14 : deep d18 y35 w6\nDB x11 dy+12 : deep d18 y26 w6\nDB x5 dy-12 : zone d5 dy-11 w5\nDB x12 dy-6 : deep d19 y9 w9\n\n### pvspy: PREVENT, END SPIES\nfam V · tilt like pv · mirror by strength\nWHAT: Three rush. One end drops to 5 yards in the middle to stop draws and QB scrambles. The rest stay deep, as before.\nBEST: Protecting a late lead.\nWEAK: Takes even longer to get a sack.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : zone d5 dy+0 w4\nLB x5 dy-5 : zone d13 dy-5 w7\nLB x5 dy+5 : zone d13 dy+5 w7\nLB x5 dy+14 : zone d13 dy+14 w7\nDB x10 dy-12 : deep d24 y6 w7\nDB x10 dy+14 : deep d24 y34 w7\nDB x15 dy-1 : deep d22 y14 w7\nDB x15 dy+11 : deep d22 y26 w7\n\n### b1drop: COVER 1 BLITZ, END DROPS\nfam P · tilt like b1 · mirror by strength\nWHAT: Both inside LBs blitz. The short-side end drops and takes the RB, and the Sam takes the TE. Five rush, still Cover 1, with nobody left in a zone.\nBEST: Runs, and teams that block the RB on blitzes. Forces turnovers.\nWEAK: The RB beating a lineman in space.\nDL x1.3 dy-7.2 : man RB\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : rush\nLB x4.5 dy+1 : rush\nLB x4.5 dy+6 : man S#2\nDB x6 over W#2 : man W#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x13 dy+3 : deep d20 y18 w10\n\n### fzdrop: FIRE ZONE, END DROPS\nfam P · tilt like fz · mirror by strength\nWHAT: The nickel blitzes from the field slot and the Will from the B gap. The field end drops into the middle hook. Five rush, three deep and three under.\nBEST: Hot throws to the slot, and runs.\nWEAK: A quick out to the slot whose man blitzed.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : zone d6 dy+4 w5\nLB x4.5 dy-3 : rush\nLB x4.5 dy-5 : zone d6 dy-9 w6\nDB x2 dy+14 : rush\nDB x6 dy+12 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### sixrb: 6 SHOW, TACKLE ON THE RB\nfam P · tilt like six · mirror by strength\nWHAT: Six show at the line with both LBs in the A gaps. One tackle drops: he takes the RB if he releases, or rats if he stays in. Five rush with one deep.\nBEST: Runs, and max-protection teams that keep 6 in for 5 rushers.\nWEAK: A screen to the RB if the tackle is slow.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-3 : man RB\nDL x1.3 dy+3 : rush\nDL x1.3 dy+7.2 : rush\nLB x1.8 dy-1.5 : rush\nLB x1.8 dy+1.5 : rush\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x6 over W#2 : man W#2\nDB x13 dy+5 : deep d20 y20 w10\n\n### sbdrop: SAFETY BLITZ, END DROPS\nfam P · tilt like sb · mirror by strength\nWHAT: The short-side safety blitzes off the edge, away from the trips. The end on that side drops into the flat he left. Cover 3 behind.\nBEST: Runs, and trips to the field. Forces turnovers.\nWEAK: A quick throw to the backside receiver.\nDL x1.3 dy-7.2 : zone d6 dy-9 w5\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-3 : zone d7 dy-3 w5\nLB x4.5 dy+3 : zone d7 dy+5 w5\nDB x4 dy-10 : rush\nDB x4.5 dy+14 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x8 dy+14 : deep d18 y33.5 w7\nDB x12 dy+6 : deep d19 y21 w8\n\n### bear2: BEAR FRONT THAT SLIDES TO STRENGTH\nfam B · tilt like bear · mirror by strength\nWHAT: The front covers the center and both guards, then slides with the offense: here it moves one gap toward the extra tackle. A LB stands on the line on the strong side; the SS covers the weak side's #2. Cover 0.\nBEST: Unbalanced lines and power runs.\nWEAK: Any route that beats man coverage.\nDL x1.3 dy-4 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nDL x1.3 dy+7.5 : rush\nLB x1.8 dy+10.3 : rush\nLB x4 dy+0 : man RB\nLB x4.5 dy+12 : man S#3\nDB x6 over W#2 : man W#2\nDB x6.5 over S#2 : man S#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\n";

/* ---- plays.js ---- */
/* ============================================================================
   v0.12 (stage E1): PLAYS AS DATA. Sim-side: no drawing, no input, no random.
   A play = { id, name, cat, p: [5 specs] }, the specs in the order WR1, WR2, WR3, RB, TE (the order of PLAYBOOK / the phone's G.recs):
   each spec = { x, y, t, d, f }: x yards from the line (negative = behind), y across in the PHONE's units (0..40; the lab adds PHONE_Y0 to get its 53.3 wide field),
   t the route type (FLAT SLANT COMEBACK CURL OUT IN CORNER POST GO HITCH BLOCK), d depth (yards, the stem before the break; FLAT: how far it runs across), f flip (1 = the break goes the other way).
   The default alignments are the lab's own (WR1 wide left, WR2 wide right, WR3 right slot, RB behind the QB, TE left inline): x -1 / -5 (RB), y 5, 35, 28, 15.5, 11.
   Route SHAPES (routeShape) live here so the sim and the call-sheet diagrams use the very same numbers.
   ============================================================================ */
const ROUTE_TYPES = ['FLAT', 'SLANT', 'COMEBACK', 'CURL', 'OUT', 'IN', 'CORNER', 'POST', 'GO', 'HITCH', 'BLOCK', 'SLUGGO', 'STGO', 'OUTUP', 'OPT'];      /* v0.61: the phone's double moves (v4.18) and OPTION (v4.09) */
const PLAY_ALIGN = [{ x: -1, y: 5 }, { x: -1, y: 35 }, { x: -1, y: 28 }, { x: -5, y: 15.5 }, { x: -1, y: 11 }];      /* WR1 WR2 WR3 RB TE */
const PLAY_SLOTS = ['WR1', 'WR2', 'WR3', 'RB', 'TE'];
const PLAY_CATS = ['QUICK', 'MIDDLE', 'DEEP', 'SIDELINE', 'SCREEN'];      /* v0.26: the phone's play types (before: QUICK / MEDIUM / DEEP / SCREEN by the deepest route, which put 46 of the phone's 64 plays in DEEP) */

/* the shape of one route from RULES 6 (offsets in yards; "then" legs are from the end of the stem; y is not rescaled). Used by the sim (x0 = LOS + x, y0 lab y, FW 53.3) and the diagrams. */
function routeShape(type, depth, flip, x0, y0, FW) {
  const MID = FW / 2, o = (y0 < MID ? -1 : 1) * (flip ? -1 : 1), inn = -o, D = depth;
  const clampY = function (v) { return Math.max(1, Math.min(FW - 1, v)); };
  const pt = function (dx, dy) { return { x: x0 + dx, y: clampY(y0 + dy) }; };
  const s0 = pt(0, 0);
  switch (type) {
    case 'FLAT': return { pts: [s0, pt(1.5, 0), pt(1.5, o * D)], cont: true };
    case 'SLANT': return { pts: [s0, pt(2, 0), pt(0.8 * D, inn * 0.5 * D)], cont: true };
    case 'HITCH': return { pts: [s0, pt(D, 0), pt(D - 1.5, 0)], cont: false };
    case 'CURL': return { pts: [s0, pt(D, 0), pt(D - 3.5, inn * 1.5)], cont: false };
    case 'COMEBACK': return { pts: [s0, pt(D, 0), pt(D - 4.5, o * 3)], cont: false };
    case 'OUT': return { pts: [s0, pt(D, 0), pt(D, o * 8)], cont: true };
    case 'IN': return { pts: [s0, pt(D, 0), pt(D, inn * 12)], cont: true };
    case 'CORNER': return { pts: [s0, pt(D, 0), pt(D + 8, o * 9)], cont: true };
    case 'POST': return { pts: [s0, pt(D, 0), pt(D + 10, inn * 6)], cont: true };
    case 'BLOCK': return { pts: [s0, s0], cont: false };                  /* stays where he is */
    case 'SLUGGO': return { pts: [s0, pt(2, 0), pt(4.5, inn * 1.6), pt(4.5 + D, 0)], cont: true };      /* v0.61 = phone v4.18: a slant fake, then up */
    case 'STGO': return { pts: [s0, pt(5, 0), pt(4.3, 0), pt(4.3 + D, 0)], cont: true };      /* stutter-go: a hitch fake (he chops back), then up */
    case 'OUTUP': return { pts: [s0, pt(5, 0), pt(5.5, o * 3), pt(5.5 + D, o * 3)], cont: true };      /* out-and-up: an out fake, then up */
    case 'OPT': return { pts: [s0, pt(D + 1, 0), pt(D - 0.5, 0)], cont: false };      /* OPTION: the phone's read-off version (a hitch at d+1); the read itself is not in the lab yet */
    default: return { pts: [s0, pt(D, 0)], cont: true }; /* GO */
  }
}

/* one entry per receiver: a route type, or [type, depth, flip]; default depths from the route tree (PLAYBOOK designer defaults); built at the default alignments */
function mkPlay(id, name, entries, extra) {
  const p = entries.map(function (e, i) {
    const a = Array.isArray(e) ? e : [e], t = a[0];
    return { x: PLAY_ALIGN[i].x, y: PLAY_ALIGN[i].y, t: t, d: a[1] !== undefined ? a[1] : (t === 'BLOCK' ? 0 : CFG.ROUTE_DEF[t]), f: a[2] ? 1 : 0 };
  });
  const pl = { id: id, name: name, cat: '', p: p };
  if (extra) for (const k in extra) pl[k] = extra[k];
  pl.cat = pl.cat || playCategory(pl);
  return pl;
}
/* v0.26: the phone's own play type (pc.js playType, sugEff): eff = where the catch happens, in yards past the line (a flat 1.5; a post / corner: the break + 3; a slant: its end, 2 + .8 of its depth; the others: the end of the stem).
   The first rule that matches wins: SCREEN (2+ blocks, one of them more than 12 yd from the QB) / SIDELINE (2+ out or comeback) / DEEP (2+ routes with eff 19+) / QUICK (the average eff is 7.5 or less) / MIDDLE. */
const PT_DEEP = 19, PT_QUICK = 7.5;
function playEff(s) { if (s.t === 'BLOCK') return null; if (s.t === 'SLUGGO' || s.t === 'STGO' || s.t === 'OUTUP') return s.x + s.d;      /* v0.61: a double move counts as a go (phone v4.18) */ return s.t === 'FLAT' ? 1.5 : s.t === 'POST' || s.t === 'CORNER' ? s.x + s.d + 3 : s.t === 'SLANT' ? s.x + 2 + 0.8 * s.d : s.x + s.d; }
function playCategory(pl) {
  const bl = pl.p.filter(function (s) { return s.t === 'BLOCK'; }), E = pl.p.map(playEff).filter(function (e) { return e !== null; });
  if (bl.length >= 2 && bl.some(function (s) { return Math.abs(s.y - 20) > 12; })) return 'SCREEN';
  if (pl.p.filter(function (s) { return s.t === 'OUT' || s.t === 'COMEBACK'; }).length >= 2) return 'SIDELINE';
  if (E.filter(function (e) { return e >= PT_DEEP; }).length >= 2) return 'DEEP';
  if (E.length && E.reduce(function (a, e) { return a + e; }, 0) / E.length <= PT_QUICK) return 'QUICK';
  return 'MIDDLE';
}

/* THE LIBRARY (v0.26): the PHONE'S OWN play library. src/phone_plays.js is the phone's NFLC array verbatim (tools/sync_plays.js copies it from D:\\Pigskin\\src\\pd.js; node tools/sync_plays.js, then node build.js, when the phone's library changes).
   Each phone play becomes a lab play here: route types upper-cased, the phone's own alignment (x, y) kept, the id the name in lower case with _ (CORNER POST -> corner_post).
   The 4 phone RUN plays (DIVE, TOSS, DRAW, JET SWEEP) are not cards: the lab's own run plays are the RUN tab (DIVE = inside, TOSS and JET SWEEP = outside, DRAW = draw; runPlayOf knows the phone names).
   Play action (pa:1) comes in as a plain pass for now (the fake is not played). The 3 MAX PROTECT plays are plain passes whose back / tight end block (protT counts them).
   Category: the phone's play type (playCategory above). max:1 = the phone's playMax (blocks, none wide, one within 9.5 yd of the QB): the MAX tab. */
const PT_WIDE = 12, PT_MAXR = 9.5;
function phoneId(name) { return String(name).toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, ''); }
function fromPhone(q) {
  const p = q.p.map(function (s) { return { x: s.x, y: s.y, t: String(s.t).toUpperCase(), d: s.d, f: s.f ? 1 : 0 }; });
  const pl = { id: phoneId(q.name), name: q.name, cat: '', p: p };
  const bl = p.filter(function (s) { return s.t === 'BLOCK'; });
  if (q.pa) pl.pa = 1;
  pl.cat = playCategory(pl);
  if (!q.pa && bl.length && !bl.some(function (s) { return Math.abs(s.y - 20) > PT_WIDE; }) && bl.some(function (s) { return Math.abs(s.y - 20) <= PT_MAXR; })) pl.max = 1;
  return pl;
}
const PLAYS = PHONE_PLAYS.filter(function (q) { return !q.run && !q.qp && q.name !== 'HAIL MARY'; }).map(fromPhone);      /* v0.61: rollouts (qp) wait for the QB movement; HAIL MARY is the lab's own (below) */
/* the lab's own extra: never drawn by RANDOM, the brain skips it by name */
PLAYS.push(mkPlay('hail_mary', 'HAIL MARY', [['GO', 30], ['GO', 30], ['GO', 28], ['GO', 22], ['GO', 26]], { noRandom: true }));
const PLAY_BY_ID = {}; PLAYS.forEach(function (pl) { PLAY_BY_ID[pl.id] = pl; });
/* v1.02 (SIM): the phone's three QB-movement plays (SPRINT OUT, ROLL SMASH, BOOTLEG), callable by id; kept out of PLAYS / PLAY_IDS / RANDOM so ARCADE and the old lists do not move */
const PLAYS_QP = PHONE_PLAYS.filter(function (q) { return q.qp && !q.run; }).map(function (q) { const pl = fromPhone(q); pl.qp = q.qp; pl.noRandom = true; return pl; });
PLAYS_QP.forEach(function (pl) { PLAY_BY_ID[pl.id] = pl; });
const PLAY_IDS_QP = PLAYS_QP.map(function (pl) { return pl.id; });
const PLAY_IDS = PLAYS.map(function (pl) { return pl.id; });
const PLAY_RANDOM_IDS = PLAYS.filter(function (pl) { return !pl.noRandom; }).map(function (pl) { return pl.id; });
/* an id, a name ("SMASH") or a play object -> the play (null if there is none) */
function playOf(x) {
  if (!x) return null; if (typeof x === 'object') return x;
  if (PLAY_BY_ID[x]) return PLAY_BY_ID[x];
  const s = String(x).toLowerCase().replace(/[^a-z0-9]+/g, '_'); return PLAY_BY_ID[s] || null;
}
/* RANDOM: the play for snap number n of a game: its OWN stream (seed + play number), so it never touches the sim's or the game's randomness */
function randomPlayId(gameSeed, playNo, runs) {
  const g = mulberry32((gameSeed ^ Math.imul(playNo + 1, 0x85EBCA6B) ^ 0x51A7) >>> 0), r = g();
  if (runs) { const q = g(), u = g(); if (q < CFG.RUN_RANDOM_P) return RUN_IDS[Math.floor(u * RUN_IDS.length)]; }      /* v0.14: with RUNS IN RANDOM on, a share of the calls are run plays (two more numbers from the same stream; off = nothing changes) */
  return PLAY_RANDOM_IDS[Math.floor(r * PLAY_RANDOM_IDS.length)];
}
/* v0.14 (E3): the run plays. Their numbers live in CFG.RUNPLAYS (config.js); here only the ids, the names and a lookup. */
const RUN_IDS = Object.keys(CFG.RUNPLAYS);
const RUN_NAMES = {}; RUN_IDS.forEach(function (id) { RUN_NAMES[id] = CFG.RUNPLAYS[id].name; });
const RUN_IDS_SIM = Object.keys(RUNPLAYS_ALL).filter(function (id) { return !CFG.RUNPLAYS[id]; }); RUN_IDS_SIM.forEach(function (id) { RUN_NAMES[id] = RUNPLAYS_ALL[id].name; });      /* v0.87: the SIM-only run plays (COUNTER); the lab lists them after the four */
const RUN_ALIAS = { 'DIVE': 'inside', 'TOSS': 'outside', 'DRAW': 'draw', 'JET SWEEP': 'outside' };      /* v0.26: the phone's run play names -> the lab's run plays */
function runPlayOf(x) { if (!x) return null; if (CFG.RUNPLAYS[x]) return x; if (RUNPLAYS_ALL[x] && typeof activeCfg === 'function' && activeCfg().RUNPLAYS[x]) return x;      /* v0.87: a SIM-only run, while SIM is on */
  const u = String(x).toUpperCase(); if (u === 'JET SWEEP' && typeof activeCfg === 'function' && activeCfg().RUNPLAYS.jet && activeCfg().BODY && activeCfg().BODY.MOTION && activeCfg().BODY.MOTION.ON) return 'jet';      /* v1.35 (SIM): the phone's JET SWEEP is the real one now (it was the outside run) */
  if (RUN_ALIAS[u] && CFG.RUNPLAYS[RUN_ALIAS[u]]) return RUN_ALIAS[u]; for (let i = 0; i < RUN_IDS.length; i++) if (RUN_NAMES[RUN_IDS[i]] === u) return RUN_IDS[i]; return null; }
/* the route geometry of a play for drawing / testing, in the lab's coordinates relative to the line: x from the line, y 0..40 (phone units) -> [{slot, x, y, t, d, pts, cont}] */
function playGeom(pl) {
  return pl.p.map(function (s, i) {
    const y0 = s.y + PHONE_Y0, sh = routeShape(s.t, s.d, s.f, s.x, y0, CFG.FIELD_W);
    return { slot: PLAY_SLOTS[i], x: s.x, y: s.y, t: s.t, d: s.d, pts: sh.pts.map(function (q) { return { x: q.x, y: q.y - PHONE_Y0 }; }), cont: sh.cont };
  });
}

/* who blocks whom on a run play, for the diagrams: the play's own table, or for INSIDE the pairs the v0.9 rule gives on the standard formation (each OL the nearest DL, the spare OL and the TE the nearest LBs, each WR the nearest DB) */
const RUN_INSIDE_BLK = [['OL1', 'DL1'], ['OL2', 'DL2'], ['OL3', 'DL3'], ['OL4', 'DL4'], ['OL5', 'LB3'], ['TE', 'LB1'], ['WR1', 'DB1'], ['WR2', 'DB2'], ['WR3', 'DB3']];
function runBlocks(id) { const rp = CFG.RUNPLAYS[id]; return rp ? (rp.blk || RUN_INSIDE_BLK) : []; }

/* ---------- v0.15.1: the phone's live defenses, ported from the phone's real df.js (claude/pixel-pigskin-df-js-source.md) ----------
   v0.15 was my reading of the defense doc; this is the real DEFD table, entry for entry, in the phone's own notation:
     al: LAT(x, y) = x yards off the line at y across the field (phone units 0..40); LAC(i, x) = x yards off the line level with receiver i (0-2 = WR 1-3)
     as: null = rushes, {m: i} = man on receiver i (phone numbering: 0-2 WR, 3 = the RB, 4 = the TE; the sim maps that to the lab's order), {z: [depth, y, halfWidth]} = a zone
   hi = one-high (1, 0) or two-high (2); w = pick weight; dbw / lbw = run-chase delays (they matter only for runs, which stay on the BASIC front: kept, not used).
   The lab's y is the phone's y + PHONE_Y0 (the same shift SMASH and FLOOD use); the sim does that when it lines them up. */
const LAT = function (x, y) { return { x: x, y: y }; }, LAC = function (i, x) { return { x: x, a: i }; };
const LIVE_SCHEMES = [      /* the order of the phone's table; lb = LB1..LB3, db = DB1..DB4 (DB1/DB2 the corners, DB3/DB4 the safeties) */
  { id: 'c1', name: 'COVER 1 MAN', hi: 1, w: 1, dbw: 0.9, lbw: 0.4,
    lb: [{ al: LAT(4.5, 11), as: { m: 3 } }, { al: LAT(4.5, 20), as: { z: [9, 15, 6] } }, { al: LAT(4.5, 26), as: { z: [9, 26, 6] } }],
    db: [{ al: LAC(0, 7), as: { m: 0 } }, { al: LAC(1, 7), as: { m: 1 } }, { al: LAC(2, 7), as: { m: 2 } }, { al: LAT(14, 20), as: { z: [20, 20, 10] } }] },
  { id: 'c3', name: 'COVER 3', hi: 1, w: 1, dbw: 1.1, lbw: 0.4,
    lb: [{ al: LAT(4.5, 9), as: { z: [7, 9, 7] } }, { al: LAT(4.5, 17), as: { z: [9, 17, 5.5] } }, { al: LAT(4.5, 23), as: { z: [9, 23, 5.5] } }],
    db: [{ al: LAC(0, 8), as: { z: [19, 7, 9] } }, { al: LAC(1, 8), as: { z: [19, 33, 9] } }, { al: LAC(2, 5), as: { z: [7, 31, 7] } }, { al: LAT(14, 20), as: { z: [20, 20, 9] } }] },
  { id: 't2', name: 'TAMPA 2', hi: 2, w: 1, dbw: 1, lbw: 0.4,
    lb: [{ al: LAT(4.5, 13), as: { z: [8, 13, 6] } }, { al: LAT(4.5, 20), as: { z: [18, 20, 6] } }, { al: LAT(4.5, 27), as: { z: [8, 27, 6] } }],
    db: [{ al: LAC(0, 5), as: { z: [5, 6, 6] } }, { al: LAC(1, 5), as: { z: [5, 34, 6] } }, { al: LAT(12, 11), as: { z: [19, 10, 10] } }, { al: LAT(12, 29), as: { z: [19, 30, 10] } }] },
  { id: 'c4', name: 'COVER 4', hi: 2, w: 1, dbw: 0.6, lbw: 0.4,
    lb: [{ al: LAT(4.5, 10), as: { z: [8, 10, 7] } }, { al: LAT(4.5, 20), as: { z: [8, 20, 7] } }, { al: LAT(4.5, 30), as: { z: [8, 30, 7] } }],
    db: [{ al: LAC(0, 8), as: { z: [18, 5, 6] } }, { al: LAC(1, 8), as: { z: [18, 35, 6] } }, { al: LAT(9, 15), as: { z: [18, 15, 6] } }, { al: LAT(9, 25), as: { z: [18, 25, 6] } }] },
  { id: 'c0', name: '0 BLITZ', hi: 0, w: 1, dbw: 1.2, lbw: 0.2,
    lb: [{ al: LAT(2.5, 14), as: null }, { al: LAT(2.5, 20), as: null }, { al: LAT(2.5, 26), as: null }],
    db: [{ al: LAC(0, 4), as: { m: 0 } }, { al: LAC(1, 4), as: { m: 1 } }, { al: LAC(2, 4), as: { m: 2 } }, { al: LAT(5, 15.5), as: { m: 3 } }] },
  { id: 'c2', name: 'COVER 2', hi: 2, w: 1, dbw: 1, lbw: 0.4,
    lb: [{ al: LAT(4.5, 12), as: { z: [7, 12, 5.5] } }, { al: LAT(4.5, 20), as: { z: [12, 20, 5] } }, { al: LAT(4.5, 28), as: { z: [7, 28, 5.5] } }],
    db: [{ al: LAC(0, 5), as: { z: [5, 6, 6] } }, { al: LAC(1, 5), as: { z: [5, 34, 6] } }, { al: LAT(12, 11), as: { z: [19, 10, 10] } }, { al: LAT(12, 29), as: { z: [19, 30, 10] } }] },
  { id: 'c2m', name: 'COVER 2 MAN', hi: 2, w: 1, dbw: 1, lbw: 0.5,
    lb: [{ al: LAT(4.5, 13), as: { z: [8, 13, 6] } }, { al: LAT(4.5, 20), as: { z: [11, 20, 6] } }, { al: LAT(4.5, 27), as: { z: [8, 27, 6] } }],
    db: [{ al: LAC(0, 7), as: { m: 0 } }, { al: LAC(1, 7), as: { m: 1 } }, { al: LAT(12, 11), as: { z: [19, 10, 10] } }, { al: LAT(12, 29), as: { z: [19, 30, 10] } }] },
  { id: 'c6', name: 'COVER 6', hi: 2, w: 1, dbw: 0.8, lbw: 0.4,
    lb: [{ al: LAT(4.5, 10), as: { z: [8, 10, 7] } }, { al: LAT(4.5, 20), as: { z: [8, 20, 7] } }, { al: LAT(4.5, 29), as: { z: [8, 29, 6] } }],
    db: [{ al: LAC(0, 8), as: { z: [18, 5, 6] } }, { al: LAC(1, 5), as: { z: [5, 34, 6] } }, { al: LAT(9, 15), as: { z: [18, 14, 6] } }, { al: LAT(12, 29), as: { z: [19, 30, 10] } }] },
  { id: 'pv', name: 'PREVENT', hi: 2, w: 0.35, dbw: 1.8, lbw: 1,
    lb: [{ al: LAT(5, 10), as: { z: [13, 10, 7] } }, { al: LAT(5, 20), as: { z: [13, 20, 7] } }, { al: LAT(5, 30), as: { z: [13, 30, 7] } }],
    db: [{ al: LAC(0, 10), as: { z: [26, 6, 7] } }, { al: LAC(1, 10), as: { z: [26, 34, 7] } }, { al: LAT(15, 14), as: { z: [24, 14, 7] } }, { al: LAT(15, 26), as: { z: [24, 26, 7] } }] },
  { id: 'b1', name: 'COVER 1 BLITZ', hi: 1, w: 1, dbw: 0.9, lbw: 0.3,
    lb: [{ al: LAT(4.5, 11), as: { m: 3 } }, { al: LAT(2.5, 20), as: null }, { al: LAT(4.5, 26), as: { z: [8, 22, 7] } }],
    db: [{ al: LAC(0, 7), as: { m: 0 } }, { al: LAC(1, 7), as: { m: 1 } }, { al: LAC(2, 7), as: { m: 2 } }, { al: LAT(14, 20), as: { z: [20, 20, 10] } }] },
  { id: 'fz', name: 'FIRE ZONE', hi: 1, w: 1, dbw: 1.1, lbw: 0.3,
    lb: [{ al: LAT(2.5, 14), as: null }, { al: LAT(4.5, 17), as: { z: [8, 13, 7] } }, { al: LAT(4.5, 24), as: { z: [8, 26, 7] } }],
    db: [{ al: LAC(0, 8), as: { z: [19, 7, 9] } }, { al: LAC(1, 8), as: { z: [19, 33, 9] } }, { al: LAC(2, 5), as: { z: [7, 31, 7] } }, { al: LAT(14, 20), as: { z: [20, 20, 9] } }] },
  { id: 'six', name: '6-MAN PRESSURE', hi: 1, w: 1, dbw: 1, lbw: 0.25,
    lb: [{ al: LAT(2.5, 14), as: null }, { al: LAT(4.5, 20), as: { m: 3 } }, { al: LAT(2.5, 26), as: null }],
    db: [{ al: LAC(0, 7), as: { m: 0 } }, { al: LAC(1, 7), as: { m: 1 } }, { al: LAC(2, 7), as: { m: 2 } }, { al: LAT(14, 20), as: { z: [20, 20, 10] } }] },
  { id: 'sb', name: 'SAFETY BLITZ', hi: 1, w: 1, dbw: 1, lbw: 0.3,
    lb: [{ al: LAT(4.5, 9), as: { z: [7, 9, 7] } }, { al: LAT(4.5, 20), as: { z: [9, 20, 6] } }, { al: LAT(4.5, 31), as: { z: [7, 31, 7] } }],
    db: [{ al: LAC(0, 8), as: { z: [19, 7, 9] } }, { al: LAC(1, 8), as: { z: [19, 33, 9] } }, { al: LAT(5, 24), as: null }, { al: LAT(14, 20), as: { z: [20, 20, 9] } }] },
  { id: 'bear', name: '46 BEAR', hi: 0, w: 1, dbw: 1.2, lbw: 0.1,
    lb: [{ al: LAT(4, 12), as: { m: 3 } }, { al: LAT(2.5, 18), as: null }, { al: LAT(4.5, 26), as: { z: [10, 22, 8] } }],
    db: [{ al: LAC(0, 6.5), as: { m: 0 } }, { al: LAC(1, 6.5), as: { m: 1 } }, { al: LAT(2.5, 23), as: null }, { al: LAC(2, 6.5), as: { m: 2 } }] },
];
const LIVE_SHELL_IDS = ['c1', 'c3', 't2', 'c4', 'c2'];      /* the five plain looks: the phone's SHELLS. A look is the alignment of that scheme (its own table entry) */
const LIVE_IDS = LIVE_SCHEMES.map(function (s) { return s.id; });
const LIVE_BY_ID = {}; LIVE_SCHEMES.forEach(function (s) { LIVE_BY_ID[s.id] = s; });
const LIVE_SHELLS = {}; LIVE_SHELL_IDS.forEach(function (id) { LIVE_SHELLS[id] = LIVE_BY_ID[id]; });
const LIVE_REC = [0, 1, 2, 4, 3, 3];      /* the phone numbers its receivers WR1 WR2 WR3 RB TE; the lab's order is WR1 WR2 WR3 TE RB: phone index -> lab index */
/* ---------- v0.27: ADVANCED = the phone's 41 schemes: the 14 above + the 27 of the phone's DEF43_SRC (src/phone_defs.js, copied verbatim by tools/sync_plays.js), parsed the way the phone's dfParse (df.js v3.07) does.
   A new scheme is ONE list of 11 (p, in the order DL, LB, DB): {r: 'DL' | 'LB' | 'DB', x: yards off the line, dy: yards across from the ball (+ = the strong side, or the field side for "mirror by field") | over: a receiver named by where he stands (S#1, W#2, RB),
   as: null = rushes | {mn: name} man | {bj: name} banjo | {gd: name} green dog (rushes when his man blocks) | {zr: [depth, dy, halfWidth]} an underneath zone from the ball | {dp: [depth, y, halfWidth]} a deep zone at a spot (mirrors as 40 - y)}.
   It has 3 to 7 linemen; the sim fills the slots with the team's 11 defensive starters. hi / w / dbw / lbw come from the BASIC scheme it is "like" (as on the phone); sy = goal line / short yardage only for the random pick. */
const LIVE_FAM = { c3: 'Z', c2: 'Z', t2: 'Z', c4: 'Z', c6: 'Z', c1: 'M', c2m: 'M', c0: 'P', b1: 'P', fz: 'P', six: 'P', sb: 'P', bear: 'B', pv: 'V' };      /* the phone's DC_FAM (dc.js) */
const LIVE_FAKE = ['creep', 'bfire', 'fzdrop', 'sbdrop'], LIVE_KEEP5 = ['firex', 'mug'];      /* phone v3.25 FAKE_BLITZ (the dropping lineman at .55), v3.30 KEEP5 (no TE pickup off the rush) */
function liveParse(src) {
  const out = [];
  src.split(/^### /m).slice(1).forEach(function (blk) {
    const L = blk.split('\n'), h = L[0].match(/^(\w+): (.+)$/), meta = L[1], like = meta.match(/tilt like (\w+)/)[1], o = LIVE_BY_ID[like], names = [], P = [];
    const nm = function (n) { if (names.indexOf(n) < 0) names.push(n); };
    let what = '', best = '', weak = '';
    L.slice(2).forEach(function (ln) {
      if (ln.indexOf('WHAT: ') === 0) { what = ln.slice(6); return; } if (ln.indexOf('BEST: ') === 0) { best = ln.slice(6); return; } if (ln.indexOf('WEAK: ') === 0) { weak = ln.slice(6); return; }
      const m = ln.match(/^(DL|LB|DB) x([\d.]+) (?:dy([+-][\d.]+)|over ([SW]#\d|RB)) : (.+)$/); if (!m) return;
      const j = m[5]; let as = null, q;
      if (j === 'rush') as = null;
      else if ((q = j.match(/^man (\S+)$/))) { as = { mn: q[1] }; nm(q[1]); }
      else if ((q = j.match(/^banjo (\S+)$/))) { as = { bj: q[1] }; nm(q[1]); }
      else if ((q = j.match(/^greendog (\S+)$/))) { as = { gd: q[1] }; nm(q[1]); }
      else if ((q = j.match(/^zone d([\d.]+) dy([+-][\d.]+) w([\d.]+)$/))) as = { zr: [+q[1], +q[2], +q[3]] };
      else if ((q = j.match(/^deep d([\d.]+) y([\d.]+) w([\d.]+)$/))) as = { dp: [+q[1], +q[2], +q[3]] };
      if (m[4]) nm(m[4]);
      P.push(m[4] ? { r: m[1], x: +m[2], over: m[4], as: as } : { r: m[1], x: +m[2], dy: +m[3], as: as });
    });
    const fam = meta.match(/^fam (\w)/)[1];
    out.push({ id: h[1], name: h[2], fam: fam, like: like, nums: (meta.match(/numbers like (\w+)/) || [])[1] || like, mir: /mirror by field/.test(meta) ? 'F' : 'S', sy: /short yardage/.test(meta), nw: 1, names: names, what: what, best: best, weak: weak,
      hi: o.hi, w: o.w, dbw: o.dbw, lbw: o.lbw, p: P });
  });
  return out;
}
const LIVE_ADV_NEW = liveParse(PHONE_DEF43_SRC);
LIVE_ADV_NEW.forEach(function (s) { LIVE_BY_ID[s.id] = s; LIVE_FAM[s.id] = s.fam; });
const LIVE_ADV = LIVE_SCHEMES.concat(LIVE_ADV_NEW), LIVE_ADV_IDS = LIVE_ADV.map(function (s) { return s.id; });
/* the phone's defCtx (df.js) with no hash shift: who is who. R = the five receivers in the PHONE's order (WR1 WR2 WR3 RB TE) as {x, y} with y in phone units, l = the line.
   S#n / W#n = the n-th receiver from the outside on the strong / weak side (the side with more receivers; a tie = the right), RB = a back 4+ yards behind the line. dir = +1 / -1: the way "+dy" points. ix(name) = the phone index of the named receiver. */
function liveCtx(R, l, D, teI) {      /* v0.95: teI (SIM, FRONTS.TE_STRONG): the TE's index in R; on a tie (2x2) the strength is the TE's side, as a front sets to the tight end */
  const by = 20; let rb = -1;
  if (R[3] && l - R[3].x >= 4) rb = 3; else for (let i = 0; i < R.length; i++) if (l - R[i].x >= 4) { rb = i; break; }
  const P = [], N = []; R.forEach(function (r, i) { if (i !== rb) (r.y >= by ? P : N).push(i); });
  const srt = function (a) { return a.sort(function (p, q) { return Math.abs(R[q].y - by) - Math.abs(R[p].y - by) || p - q; }); }; srt(P); srt(N);
  const st = P.length > N.length ? 1 : N.length > P.length ? -1 : (teI !== undefined && R[teI] && teI !== rb ? (R[teI].y >= by ? 1 : -1) : 1), dir = st, S = st > 0 ? P : N, W = st > 0 ? N : P, map = {};      /* no hash: "mirror by field" = by strength */
  const has = function (nm) { if (nm === 'RB') return rb >= 0 ? rb : null; const m = nm.match(/^([SW])#(\d)$/); if (!m) return null; const v = (m[1] === 'S' ? S : W)[+m[2] - 1]; return v === undefined ? null : v; };
  const nms = (D && D.names) || [];
  nms.forEach(function (nm) { const v = has(nm); if (v !== null) map[nm] = v; });
  const used = Object.keys(map).map(function (k) { return map[k]; });
  const spare = [0, 1, 2, 3, 4].filter(function (i) { return i < R.length && used.indexOf(i) < 0; }).sort(function (p, q) { return ((p === rb) - (q === rb)) || Math.abs(R[q].y - by) - Math.abs(R[p].y - by) || p - q; });
  nms.forEach(function (nm) { if (map[nm] === undefined) map[nm] = spare.length ? spare.shift() : (rb >= 0 ? rb : 3); });
  const ix = function (nm) { if (map[nm] !== undefined) return map[nm]; const v = has(nm); return v !== null ? v : (rb >= 0 ? rb : 3); };
  return { by: by, dir: dir, st: st, rb: rb, S: S, W: W, ix: ix };
}
function liveOf(x) { if (!x) return null; if (LIVE_BY_ID[x]) return x; const u = String(x).toUpperCase(); for (let i = 0; i < LIVE_ADV.length; i++) if (LIVE_ADV[i].name === u) return LIVE_ADV[i].id; return null; }
function liveRushers(sc) { return sc.nw ? sc.p.filter(function (a) { return !a.as; }).length - 4 : sc.lb.concat(sc.db).filter(function (a) { return !a.as; }).length; }      /* v0.27: a new scheme counts its whole list, less the 4 a BASIC front always rushes (green dogs count as cover) */      /* the back-line rushers (the four DL always rush); the TE pickup can pull one off in the sim */
/* how deep a play goes (the phone's playDepth: its furthest route point past the line); the smart call reads it */
function playDepthOf(id) { const pl = PLAY_BY_ID[id]; if (!pl) return 0; let m = 0; playGeom(pl).forEach(function (g) { g.pts.forEach(function (q) { if (q.x > m) m = q.x; }); }); return m; }
/* the phone's defScore: a defense score from the distance to go, the field position and how deep the called play goes */
function liveScore(d, c) {
  let R = 0, M = 0, Z = 0; (d.nw ? d.p : d.lb.concat(d.db)).forEach(function (s) { if (!s.as) R++; else if (s.as.m !== undefined || s.as.mn !== undefined || s.as.bj !== undefined || s.as.gd !== undefined) M++; else Z++; });
  if (d.nw) R -= 4;      /* v0.27: on the BASIC scale (the 4 linemen of a BASIC front are not counted there) */
  const two = d.hi >= 2 ? 1 : 0; let s = 0;
  if (c.togo >= 8) s += 0.8 * two + 0.1 * Z - 1 * R; else if (c.togo <= 3) s += 0.6 * R + 0.3 * M - 0.8 * two;
  if (c.los >= 88) s += 0.4 * M - 0.6 * two + 0.3 * R;
  if (c.depth >= 20) s += 0.7 * two - 0.6 * R; else if (c.depth <= 10) s += 0.4 * M + 0.4 * R;
  return s;
}
/* the scheme and the look of snap number n: the phone's pickDef + pickLook on their OWN seeded stream (game seed + play number + a salt), so the sim's and the game's randomness never move.
   diffK = difficulty - 5. A fixed 20 numbers are drawn every time (so a forced scheme, a random one and a smart one all use the same stream):
   r q u v = the weighted pick, the disguise roll, the opposite-shell roll and the shell choice; a b = the smart-call rolls; then 14 noise numbers (0..1) for the 14 scores.
   ctx = {togo, los, depth} (a game gives it; practice does not, and then the pick is the plain weighted one, as in the phone before a play is called). */
function pickLive(gameSeed, playNo, diffK, forceId, ctx, set) {
  const g = mulberry32((gameSeed ^ Math.imul(playNo + 1, 0xC2B2AE35) ^ 0x1D3F) >>> 0), r = g(), q = g(), u = g(), v = g(), a = g(), b = g(), nz = []; for (let i = 0; i < 14; i++) nz.push(g());
  const adv = set === 'ADVANCED'; if (adv) for (let i = 14; i < LIVE_ADV.length; i++) nz.push(g());      /* v0.27: ADVANCED draws 27 more noise numbers AFTER the 14, so FULL picks are what they were */
  /* ADVANCED: the 41; the two short-yardage fronts (GOAL LINE 6-2, GAP-8) only on 3rd/4th and 2 or less, or inside the 5 (the phone's dfSy); practice (no ctx) never draws them at random */
  const POOL = !adv ? LIVE_SCHEMES : LIVE_ADV.filter(function (s) { return !s.sy || (ctx && ((ctx.down >= 3 && ctx.togo <= 2) || ctx.los >= 95)); });
  const k = diffK || 0;
  let sc = LIVE_BY_ID[forceId] || null;
  if (!sc) {
    let tot = 0; POOL.forEach(function (s) { tot += s.w; }); let x = r * tot; sc = POOL[0];
    for (let i = 0; i < POOL.length; i++) { x -= POOL[i].w; if (x <= 0) { sc = POOL[i]; break; } }      /* pickWeighted */
    if (k !== 0 && ctx) {       /* pickDef: a harder level sometimes takes one of the two best-scoring schemes, an easier one sometimes a bad call */
      const cand = POOL.map(function (d, i) { return { d: d, s: liveScore(d, ctx) + nz[LIVE_ADV.indexOf(d)] * 0.3 }; }).sort(function (p, p2) { return p2.s - p.s; });
      if (k > 0) { if (a < Math.min(0.75, k * 0.15)) sc = cand[b < 0.7 ? 0 : 1].d; }
      else if (a < -k * 0.12) sc = cand[cand.length - 1 - (b < 0.5 ? 1 : 0)].d;
    }
  }
  let look = null;      /* null = he shows his real alignment */
  const rate = Math.max(0.1, Math.min(0.92, CFG.LIVE.DISGUISE + CFG.LIVE.DISG_K * k));
  const rushingBack = sc.nw ? sc.p.some(function (s) { return s.r === 'DB' && !s.as; }) : sc.db.some(function (s) { return !s.as; });      /* a back who rushes is already at linebacker depth: no disguise (SAFETY BLITZ, 46 BEAR) */
  if (!rushingBack && q < rate) {
    const hiOf = function (id) { return LIVE_BY_ID[id].hi >= 2; }, rh = sc.hi >= 2;
    const opp = LIVE_SHELL_IDS.filter(function (id) { return id !== sc.id && hiOf(id) !== rh; }), any = LIVE_SHELL_IDS.filter(function (id) { return id !== sc.id; });
    const list = opp.length && u < CFG.LIVE.DISG_OPP + CFG.LIVE.DISG_OPP_K * k ? opp : any;
    look = list[Math.min(list.length - 1, Math.floor(v * list.length))];
  }
  return { scheme: sc.id, look: look };
}

/* ---- sim.js ---- */
/* sim.js - the play simulation. NO canvas, DOM, keyboard, gamepad, Math.random or Date.now in here.
   World: yards. x along the field (offense goes +x), y across (0..53.3, left = low y). Fixed step, caller owns the clock.
   Input: actions {t:"SNAP"}, {t:"THROW", target:0..4, kind:"bullet"|"lob"} and (v0.3) {t:"THROW_AT", x, y, kind:"bullet"|"lob"} = a throw to a spot
   (the phone game's throwAt). Both may carry scheme:1|2|3, which only goes into the play record (res.play.thr). target order: WR1, WR2, WR3, TE, RB.
   v0.9 RUN PLAYS: setup({run:true, diffK}) builds the same formation as a handoff to the RB. {t:"SNAP"} starts it, {t:"STEER", x, y} (a field direction, x downfield, any time) steers the runner after the handoff,
   {t:"JUKE"} is the juke. Outcomes RUSH and FUMBLE (a lost fumble). Pass plays do not touch any of this code (same seed = same pass play as v0.8).
   Output: sim.state, sim.drainEvents(), sim.result(). Same seed + same actions = same play. */
function createSim(o) {
  const C = o.config, rng = o.rng, offT = o.teams[0], defT = o.teams[1];
  const spdRt = (d) => { const S = C.BODY && C.BODY.MAN && C.BODY.MAN.SPD_AB; return S && (d.pos === 'DB' || d.pos === 'LB') ? S.WR + S.K * (d.rt.def - S[d.pos]) : d.rt.def; };      /* v0.68 (SIM): speed from a speed rating */
  const defTop = (d) => (C.DEF_SPD_BASE + C.DEF_SPD_PER * spdRt(d)) * C.DEF_BOOST * (C.DEF_POS ? C.START && d.pos === 'LB' ? 0.93 : C.DEF_POS[d.pos] || 1 : 1);      /* #862: on GRIDIRON a linebacker is 7% behind a DB of the same rating; ARCADE keeps its 97% */      /* v0.28: SIM gives LBs and DL their own top speed (DEF_POS); ARCADE has none = as before */
  const FW = C.FIELD_W, LOS = C.LOS, FMID = FW / 2; let MID = FMID, BDY = 0;      /* v1.44 (SIM, BODY.HASH): MID is the BALL's line across the field (FMID + BDY, BDY = the hash offset); FMID stays the field's middle */
  const state = { phase: 'pre', t: 0, los: LOS, concept: null, defense: null, players: [], targets: [],
    ball: { x: 0, y: 0, height: 0, state: 'held', carrier: null }, outcome: null };
  let events = [], recs = [], defs = [], rushers = [], ols = [], QB = null, banjo = null;
  let noRet = false, ret = null, retInfo = null;      /* v1.53: the interception return (BODY.RET) */
  let playPA = false, recSpec = [], jumpPlan = null, jumpN = 0, fillPlan = null, fillN = 0, spyWant = null, ctlMv = { x: 0, y: 0 }, opts_front = null, runLosY = null, runFirst = null, called = false, isRun = false, runPl = null, runId = null, runVar = null, readAuto = false, front = null, diffK = 0, steer = { x: 0, y: 0 }, juke = null, jukeCd = 0, blockers = [], thr = null, thrRec = null, tSack = 0, winner = null, tThrow = null, res = null, wrS = 0, carrier = null, landSpot = null, teamStats = null, yacMan = false, qbm = null;

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const r1 = v => Math.round(v * 10) / 10;
  const r2 = v => Math.round(v * 100) / 100;
  function emit(type, data) { const e = { type: type, t: r2(state.t) }; for (const k in data) e[k] = data[k]; events.push(e); }

  /* ---------- building the play ---------- */
  function mk0(rec, side, role, x, y) {
    return { id: rec.id, nm: rec.nm, side: side, pos: rec.ps, role: role, x: x, y: y, vx: 0, vy: 0,
      facing: side === 'off' ? 0 : Math.PI, rt: rec.rt, mode: 'idle', x0: x, y0: y};
  }
  function mk(rec, side, role, x, y) { const p = mk0(rec, side, role, x, y); if (BD && BD.SIZE) bodyOf(p); return p; }
  /* route shapes: routeShape() in plays.js (RULES 6), shared with the call-sheet diagrams */
  function manSides(list) {      /* v2.21 (#740, GRIDIRON CAUSES): a call names its men by slot, without seeing where they stand; before the snap two men of the same group trade receivers when that saves 3+ yd across the field (PIXEL's rule, v3.64). Where they line up counts, not the routes */
    if (!C.START || !BD) return; const m = list.filter(function (d) { return d.cov && d.cov.type === 'man' && !(banjo && banjo.d.indexOf(d) >= 0); }), dy = function (d, c) { return Math.abs(d.y - recs[c.r].y); };
    for (let it = 0; it < 12; it++) { let bs = 3, bp = null;
      for (let i = 0; i < m.length; i++) for (let j = i + 1; j < m.length; j++) { const a = m[i], b = m[j]; if (a.pos !== b.pos) continue; const g = dy(a, a.cov) + dy(b, b.cov) - dy(a, b.cov) - dy(b, a.cov); if (g >= bs) { bs = g; bp = [a, b]; } }
      if (!bp) break; const c = bp[0].cov; bp[0].cov = bp[1].cov; bp[1].cov = c; }
  }
  function routePts(type, depth, flip, x0, y0) {
    const RS = C.BODY && C.BODY.ROUTES;      /* v1.42 (SIM, BODY.ROUTES): NFL-shaped short routes (from the v1.41 route check); no key = the shapes of routeShape() */
    if (RS && RS[type]) {
      const R = RS[type], o = (y0 < MID ? -1 : 1) * (flip ? -1 : 1), inn = -o, cy = function (v) { return Math.max(1, Math.min(FW - 1, v)); }, pt = function (dx, dy) { return { x: x0 + dx, y: cy(y0 + dy) }; };
      if (type === 'HITCH') { const D = Math.max(depth, R.MIN); return { pts: [pt(0, 0), pt(D, 0), pt(D - R.BACK, 0)], cont: false }; }
      if (type === 'SLANT') { const S = R.STEM, D = depth; return { pts: [pt(0, 0), pt(S, 0), pt(S + 0.8 * D - 2, inn * 0.5 * D)], cont: true }; }
      if (type === 'FLAT' && C.START) {      /* v2.21 (#731, GRIDIRON CAUSES): the phone's flat climbs on its way out, the copy here lost that climb: a back stayed 3.5 yd behind the line. It ends UP yd past the LINE, for a back too, near the goal 1.5 yd over it, and he settles there */
        const gl = C.GOAL_X - LOS, UP = gl <= 6 ? gl + 1.5 : (R.UP || 2), sd = Math.max(1, Math.min(FW - 1, y0 + o * Math.max(depth, flip ? 0 : o < 0 ? y0 - R.SL : FW - R.SL - y0))), X = LOS + UP, q = function (x, y) { return { x: x, y: y }; };
        return { pts: [pt(0, 0), pt(1.5, 0), q(X, sd)], cont: false }; }
      if ((type === 'FLAT' || type === 'OUT') && R.SL !== undefined && !flip) {      /* v1.57 (BODY.ROUTES.FLAT / OUT .SL): on the 53-yard field the flat and the out run out to SL yd from the sideline (the phone drew them for 40 yd; NFL flats caught 10.3 yd from it, outs 7.4); never shorter than drawn */
        const room = o < 0 ? y0 - R.SL : (FW - R.SL) - y0, L = Math.max(type === 'FLAT' ? depth : 8, room), sx = type === 'FLAT' ? 1.5 : depth;
        return { pts: [pt(0, 0), pt(sx, 0), pt(sx, o * L)], cont: !C.START }; }      /* #771: an OUT settles at the end of his route */
    }
    if (!BDY) return routeShape(type, depth, flip, x0, y0, FW);
    const rs = routeShape(type, depth, flip, x0, y0 - BDY, FW);      /* v1.44: the route's sides come from where he is against the ball, not the field's middle */
    rs.pts = rs.pts.map(function (q) { return { x: q.x, y: Math.max(1, Math.min(FW - 1, q.y + BDY)) }; }); return rs;
  }
  function setRoute(r, spec) { let rt = routePts(spec[0], spec[1], spec[2], r.x0, r.y0);
    const FD = C.BODY && C.BODY.WIDE && C.BODY.WIDE.ON && C.BODY.WIDE.FADE; if (FD && spec[0] === 'GO' && r.wideOut) { const sd = r.y0 < MID ? -1 : 1, sl = sd < 0 ? r.y0 : FW - r.y0;      /* v1.55 (BODY.WIDE.FADE): the outside man's go route fades to FD.SL yd from the sideline by FD.X yd (NFL go routes: caught 5.6 yd from it) */
      if (sl > FD.SL) { const sT = FD.MAX !== undefined ? Math.max(FD.SL, sl - FD.MAX) : FD.SL,      /* v2.04 (#541, FADE.MAX): never more than MAX yd sideways: a man split tight goes up the field from where he is */ yT = sd < 0 ? sT : FW - sT, D = Math.max(spec[1], FD.X + 2); if (C.START) { const G = C.START.GO, P = [{ x: r.x0, y: r.y0 }]; for (let i = 0; i <= 10; i++) { const u = i / 10; P.push({ x: r.x0 + G.UP + G.OVER * u, y: r.y0 + (yT - r.y0) * u * u * (3 - 2 * u) }); } P.push({ x: r.x0 + G.UP + G.OVER + 2, y: yT }); rt = { pts: P, cont: true }; }      /* v2.21 (#737; owner, Dec 29: 'why go routes not straight in grid'): straight off the line, past the corner, then a slow drift to the same place, no corner in it */
      else rt = { pts: [{ x: r.x0, y: r.y0 }, { x: r.x0 + FD.X, y: yT }, { x: r.x0 + D, y: yT }], cont: true }; } }
    setPts(r, rt, spec[0]); }
  const BLX = C.START ? C.FIELD_LEN - 2 : Infinity;      /* v2.21 (#709): a route knows the back line as it knows the sidelines (TURN_UP): it turns along it 2 yd inside; a break that would lie beyond keeps its side */
  function backDir(x, y, uy) { return Math.abs(uy) > 0.15 ? Math.sign(uy) : (y < MID ? 1 : -1); }
  function fitBack(rt) {
    const p = rt.pts; for (let i = 1; i < p.length; i++) if (p[i].x > BLX) {
      const a = p[i - 1], b = p[i], u = (BLX - a.x) / (b.x - a.x || 1), c = { x: BLX, y: a.y + (b.y - a.y) * u }, L = dist(a, b) || 1;
      let nx = null; for (let j = i + 1; j < p.length; j++) if (Math.abs(p[j].y - b.y) > 1) { nx = p[j].y - b.y; break; }
      const sd = nx !== null ? Math.sign(nx) : backDir(c.x, c.y, (b.y - a.y) / L), hi = FW - 2.5;
      return { pts: p.slice(0, i).concat([c, { x: BLX, y: sd > 0 ? Math.max(c.y + 0.1, hi) : Math.min(c.y - 0.1, 2.5) }]), cont: false }; }
    return rt; }
  /* v2.21 (#728, NFL 2018 tracking: the usual IN and OUT is rounded over about .8 s and keeps 80 to 86% of its speed, POST, CORNER and SLANT nearly all): a break up to BEND.MAX rad is a bend, BEND.R yd before and after the corner, and his speed follows it;
     a man who turns back (hitch, curl, comeback) plants sharply as before. The drawn line is the bent one */
  function bend(rt) {
    const N = C.START.BEND, p = rt.pts, o = [p[0]], cor = []; let at = 0; const add = function (q) { at += dist(o[o.length - 1], q); o.push(q); };
    for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i], c = p[i + 1], L1 = dist(a, b), L2 = c ? dist(b, c) : 0; let ang = 0;
      if (c && L1 > 1e-6 && L2 > 1e-6) { ang = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x); while (ang > Math.PI) ang -= 2 * Math.PI; while (ang < -Math.PI) ang += 2 * Math.PI; ang = Math.abs(ang); }
      if (ang <= 0.3 || ang > N.MAX) { add(b); if (ang > 0.15) cor.push({ at: at, ang: ang, sharp: ang > N.MAX }); continue; }
      const R = Math.min(N.R, L1 * 0.45, L2 * 0.45), s = { x: b.x + (a.x - b.x) * R / L1, y: b.y + (a.y - b.y) * R / L1 }, e = { x: b.x + (c.x - b.x) * R / L2, y: b.y + (c.y - b.y) * R / L2 }; add(s);
      for (let k = 1; k <= 8; k++) { const u = k / 8, v = 1 - u; add({ x: v * v * s.x + 2 * u * v * b.x + u * u * e.x, y: v * v * s.y + 2 * u * v * b.y + u * u * e.y }); if (k === 4) cor.push({ at: at, ang: ang }); } }
    return { pts: o, cont: rt.cont, cor: cor };
  }
  let rawPts = [], rawCont = false;
  function setPts(r, rt, type) { rawPts = rt.pts; rawCont = rt.cont; rt = fitBack(rt); if (C.START) rt = bend(rt);      /* v1.35: the rest of setRoute, also used for a motion man's new path (rt = {pts, cont}) */
    r.route = rt.pts; r.cont = rt.cont; r.rtype = type;
    r.cum = [0];
    for (let i = 1; i < rt.pts.length; i++) r.cum.push(r.cum[i - 1] + dist(rt.pts[i], rt.pts[i - 1]));
    r.total = r.cum[r.cum.length - 1]; r.dist = 0;
    r.cor = null;
    if (rt.cor) r.cor = rt.cor.map(function (c) { return { at: c.at, v: r.spd * (c.sharp ? Math.max(C.BODY.CUT_MIN, 1 - C.BODY.CUT_K * c.ang) : 1 - C.START.BEND.K * c.ang * c.ang) }; }); else if (C.BODY) { r.cor = []; const B = C.BODY;      /* v0.28 body model: each break of the route and how slow he must be at it */
      for (let i = 1; i < rt.pts.length - 1; i++) { const a = rt.pts[i - 1], b = rt.pts[i], c = rt.pts[i + 1];
        let ang = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(b.y - a.y, b.x - a.x); while (ang > Math.PI) ang -= 2 * Math.PI; while (ang < -Math.PI) ang += 2 * Math.PI; ang = Math.abs(ang);
        if (ang > 0.15) r.cor.push({ at: r.cum[i], v: r.spd * Math.max(B.CUT_MIN, 1 - B.CUT_K * ang) }); } }
    if (C.BODY && C.BODY.DROP && C.BODY.DROP.PROG) { const P0 = C.BODY.DROP.PROG, at = r.cor && r.cor.length ? r.cor[0].at : Math.min(r.total, P0.STEM); const RL0 = C.BODY.REL && C.BODY.REL.ON ? C.BODY.REL : null; r.brkT = r2(at / (P0.SPD_K * (r.spd || 8)) + P0.ACC_T + (r.cor && r.cor.length ? P0.CUT_T : 0) + (C.START ? C.START.LAG : RL0 ? RL0.DELAY + RL0.DELAY_RND / 2 + P0.ACC_T * (1 / RL0.ACC_K - 1) * RL0.T_K : 0)); }      /* v1.54: + the release (BODY.REL) */      /* v0.70: when his route breaks (the QB throws on time) */
  }
  let endX = Infinity, xCap = Infinity;      /* v0.10 two-point try: everything stays inside the back of the end zone (x <= 119) - routes stop there, defenders do not stand outside the field */
  function backPos(r, d, q) {      /* v2.21 (#709): he runs on past his drawn route and comes to the back line: he turns along it */
    if (r.blAt === undefined || r.blR !== r.route) { let lo = r.total, hi = d; for (let i = 0; i < 24; i++) { const m = (lo + hi) / 2; if (pathPos0(r, m).x > BLX) hi = m; else lo = m; } r.blAt = lo; r.blR = r.route; const a = pathPos0(r, lo - 0.2), b = pathPos0(r, lo); r.blY = b.y; r.blS = backDir(b.x, b.y, (b.y - a.y) / 0.2); }
    return { x: BLX, y: clamp(r.blY + r.blS * (d - r.blAt), Math.min(2.5, r.blY), Math.max(FW - 2.5, r.blY)) };
  }
  function pathPos(r, d) { if (endX < 1e8 && r.eR !== r.route) endOf(r); if (r.eD !== undefined && d > r.eD) return { x: endX, y: clamp(r.eY + r.eS * (d - r.eD), 2.5, FW - 2.5) }; let q = pathPos0(r, d); if (r.cont && d > r.total && q.x > BLX) q = backPos(r, d, q); if (q.x > xCap) q.x = xCap; return q; }
  /* v2.19 (BODY.ENDLINE; ARCADE, owner Dec 29): a route that would run out of the back of the end zone turns along the back line, IN yd inside it, the way it was leaning or toward the middle. eD = how far along his route that is */
  function endOf(r) {
    r.eR = r.route; r.eD = undefined; if (!r.route || r.route.length < 2) return; const end = r.total + (r.cont ? 60 : 0); if (pathPos0(r, end).x <= endX && r.route.every(function (q) { return q.x <= endX; })) return;
    let d = 0; while (d < end && pathPos0(r, d).x < endX) d += 0.25; if (d >= end) return;
    const a = pathPos0(r, Math.max(0, d - 1)), b = pathPos0(r, d), dy = b.y - a.y; r.eD = d; r.eY = b.y; r.eS = Math.abs(dy) > 0.25 && b.y > 8 && b.y < FW - 8 ? Math.sign(dy) : b.y < MID ? 1 : -1;
    if (r.cor) { r.cor = r.cor.filter(function (c) { return c.at < d; }); r.cor.push({ at: d, v: r.spd * 0.45 }); }
  }
  function pathPos0(r, d) {
    const pts = r.route, cum = r.cum;
    if (d >= r.total) {
      const a = pts[pts.length - 2], b = pts[pts.length - 1];
      if (!r.cont) return { x: b.x, y: b.y };
      const L = dist(a, b) || 1, ex = d - r.total;
      if (BD && BD.TURN_UP) {      /* v0.76 (SIM): a route that runs on toward the sideline turns up the field TURN_UP yd from it (he does not run in place against the line) */
        const ux = (b.x - a.x) / L, uy = (b.y - a.y) / L, lo = BD.TURN_UP, hi = FW - BD.TURN_UP;
        let e1 = ex; if (uy < -1e-6 && b.y + uy * ex < lo) e1 = Math.max(0, (b.y - lo) / -uy); else if (uy > 1e-6 && b.y + uy * ex > hi) e1 = Math.max(0, (hi - b.y) / uy);
        if (e1 < ex) return { x: b.x + ux * e1 + (C.START && Math.abs(uy) > 0.8 ? 0 : ex - e1), y: clamp(b.y + uy * e1, 1, FW - 1) };
      }
      return { x: b.x + (b.x - a.x) / L * ex, y: clamp(b.y + (b.y - a.y) / L * ex, 1, FW - 1) };
    }
    let i = 1; while (i < cum.length - 1 && cum[i] < d) i++;
    const seg = (cum[i] - cum[i - 1]) || 1, u = (d - cum[i - 1]) / seg;
    return { x: pts[i - 1].x + (pts[i].x - pts[i - 1].x) * u, y: pts[i - 1].y + (pts[i].y - pts[i - 1].y) * u };
  }

  /* v1.80 (BODY.RZ, owner Dec 24: 'need better red zone defense ... dbs don't defend the goal line, they just give space ... study from the stats and data how red zone defense changes'):
     near the goal line the defense plays a short field. NFL 2023 (BDB 2026): the deepest DB at the snap is 5.7 yd off the ball with 1-5 to go (2.7 past the goal line),
     8.7 with 6-10 (0.7 past it); at the throw 7.0 and 10.7 (4 and 2.7 past it); the corners' cushion 3.6 yd (1-5), 5.2 (6-10), 6.2 in the open field. Tables are
     [[up to this many yd to go, value], ...]: SNAP / THROW = the most a cover man may be past the goal line (at the line-up / while he covers), CUSH = a corner's most
     cushion at the line-up, MAN_K = x the man defender's cushion while he trails. Missing = as before */
  const RZT = function (tab, togo) { if (!tab) return null; for (let i = 0; i < tab.length; i++) if (togo <= tab[i][0]) return tab[i][1]; return null; };
  let rzCap = Infinity, rzManK = 1;
  function rzSetup() {
    const RZ = C.BODY && C.BODY.RZ && C.BODY.RZ.ON ? C.BODY.RZ : null; rzCap = Infinity; rzManK = 1; if (!RZ) return;
    const togo = C.GOAL_X - LOS; if (togo > RZ.FROM) return;
    const sc = RZT(RZ.SNAP, togo), tc = RZT(RZ.THROW, togo), cu = RZT(RZ.CUSH, togo), mk = RZT(RZ.MAN_K, togo);
    if (tc !== null) rzCap = C.GOAL_X + tc; if (mk !== null) rzManK = mk;
    const offR = recs.filter(function (r) { return r.rtype !== 'BLOCK'; });
    defs.forEach(function (d) {
      let x = d.x;
      if (sc !== null) x = Math.min(x, C.GOAL_X + sc);
      if (cu !== null && d.pos === 'DB' && (d.role === 'DB1' || d.role === 'DB2')) { let b = null, bd = 99; offR.forEach(function (r) { const q = Math.abs(r.y - d.y); if (q < bd) { bd = q; b = r; } }); if (b && bd < 4 && x - b.x > cu) x = b.x + cu; }      /* a corner over a receiver: his cushion */
      if (x < d.x) { d.x = x; d.x0 = x; if (d.h && d.h[0]) d.h[0].x = x; }
    });
  }
  function sepLast() {      /* #710: the last step of the line-up: no two defenders on one spot (ADV.SEP, the phone's sepDef). A man pressed on his receiver stays, the other one gives way */
    if (!BD || !C.START) return; const A = C.ADV, L = defs.concat(rushers.filter(function (d) { return defs.indexOf(d) < 0; }));
    for (let it = 0; it < 60; it++) { let mv = false;
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const p = L[i], q = L[j], dy = q.y - p.y, d = Math.hypot(q.x - p.x, dy); if (d >= A.SEP) continue; mv = true;
        const g = (A.SEP_GAP - d) + 0.04, sg = Math.abs(dy) < 1e-6 ? (j % 2 ? 1 : -1) : (dy > 0 ? 1 : -1), a = p.press && !q.press ? 0 : q.press && !p.press ? 1 : 0.5;
        p.y = clamp(p.y - sg * g * a, 1.5, FW - 1.5); q.y = clamp(q.y + sg * g * (1 - a), 1.5, FW - 1.5); }
      if (!mv) break; }
    L.forEach(function (d) { if (d.y !== d.y0) { d.y0 = d.y; if (d.h && d.h.length === 1) d.h[0].y = d.y; } });
  }
  function rzClamp() { if (rzCap === Infinity) return; defs.forEach(function (d) { if (d.mode === 'cover' && d.x > rzCap) { d.x = rzCap; if ((d.vx || 0) > 0) d.vx = 0; } }); }      /* a cover man stays in the end zone's front, not at its back line */
  function setup(opts) {
    opts = opts || {};
    { const HS = C.BODY && C.BODY.HASH; BDY = HS ? clamp(+opts.bd || 0, -HS.BD, HS.BD) : 0; MID = FMID + BDY; if (HS) state.bd = BDY; else if ('bd' in state) delete state.bd; }      /* v1.44 (SIM, BODY.HASH): the ball's spot across the field: opts.bd yd from the middle, held to the hashes */
    state.concept = opts.concept || (opts.play && playOf(opts.play) ? playOf(opts.play).name : 'SMASH'); state.defense = opts.defense || 'MAN'; state.live = null; called = false; runLosY = null; runFirst = null;
    state.phase = 'pre'; state.t = 0; state.outcome = null;
    state.runPath = null; events = []; thr = null; thrRec = null; tSack = 0; winner = null; tThrow = null; res = null; carrier = null; landSpot = null; retInfo = null; ret = null; if ('ret' in state) delete state.ret;
    teamStats = null; qbHitV = null; batV = null; state.contact = null; state.run = false; state.yac = false; state.scrDrill = false; state.plaster = false; state.upBy = null; state.upT = undefined; yacMan = false; qbm = { mv: { x: 0, y: 0 }, moved: false, loose: false, pumpT: 0, pumps: 0, look: null, lookT0: 0, pend: null, y0: null, rollT: 0 }; state.qb = { loose: false, pump: 0, look: null, drop: null }; opts_front = opts.front === undefined ? null : opts.front; isRun = !!opts.run; runId = isRun && C.RUNPLAYS[opts.runPlay] ? opts.runPlay : null; runPl = isRun ? C.RUNPLAYS[runId || 'inside'] : null; runVar = null; if (runPl && runPl.as) { runVar = runId; runId = runPl.as; } delete state.read; recs.forEach(function (q) { if (q) { delete q.fakeT; delete q.ride; } }); readAuto = !!opts.readAuto; if (isRun && BD && BD.RUNREAD && BD.RUNREAD.PLAYS && BD.RUNREAD.PLAYS[runId || 'inside']) runPl = Object.assign({}, runPl, BD.RUNREAD.PLAYS[runId || 'inside']);      /* v0.83 (SIM): a run's blocking scheme can be the real one (POWER for off tackle) */ if (runPl && runPl.jet && !(BD && BD.MOTION && BD.MOTION.ON)) { runId = 'outside'; runPl = C.RUNPLAYS.outside; }      /* v1.35: a JET SWEEP needs the motion (BODY.MOTION); without it, it is the outside run */ front = null; diffK = opts.diffK || 0; steer = { x: 0, y: 0 }; juke = null; jukeCd = 0; blockers = [];
    const S = (ps) => startersOf(offT, ps), D = (ps) => startersOf(defT, ps);
    const pl = [];
    QB = mk(S('QB')[0], 'off', 'QB', LOS + C.QB_X, MID); pl.push(QB);
    const wr = S('WR'), te = S('TE')[0], rb = S('RB')[0];
    /* v0.12: the receivers line up where the play's specs say (x from the line, y in the phone's 0..40 units + PHONE_Y0); a run uses SMASH's alignment and routes */
    const play = playOf(isRun ? opts.runForm || 'SMASH' : (opts.play || state.concept)) || PLAY_BY_ID.smash; state.concept = play.name; state.playId = play.id; playPA = !!play.pa; if (state.pa) delete state.pa;
    if (BD && BD.QBT && QB) {      /* v0.70: the QB's type */
      let ty = opts.qbType && BD.QBT[opts.qbType] ? opts.qbType : BD.QBT.FORCE && BD.QBT[BD.QBT.FORCE] ? BD.QBT.FORCE : null;
      if (!ty) { const u = hash01(String(QB.id || QB.nm || 'qb'), 11); let acc0 = 0; ty = BD.QBT.MIX[BD.QBT.MIX.length - 1][0]; for (let i = 0; i < BD.QBT.MIX.length; i++) { acc0 += BD.QBT.MIX[i][1]; if (u < acc0) { ty = BD.QBT.MIX[i][0]; break; } } }
      state.qb.aggr = r2(hash01(String(QB.id || QB.nm || 'qb'), 13));      /* v0.71: how much he likes a shot downfield (0 careful .. 1 gunslinger), the same every game */
      if (BD.QBP && BD.QBP.ON) { let pe = opts.qbPers && BD.QBP.SET[opts.qbPers] ? opts.qbPers : null; if (!pe) { const u = hash01(String(QB.id || QB.nm || 'qb'), 17); let ac = 0; pe = BD.QBP.MIX[BD.QBP.MIX.length - 1][0]; for (let i = 0; i < BD.QBP.MIX.length; i++) { ac += BD.QBP.MIX[i][1]; if (u < ac) { pe = BD.QBP.MIX[i][0]; break; } } } state.qb.pers = pe; }      /* v0.99 step 6: his personality (GUNSLINGER, MANAGER, TIMING, IMPROVISER, PROCESSOR), the same every game; any type can have any one */
      state.qb.type = ty; const T = BD.QBT[ty]; QB.qbt = T; QB.rt = Object.assign({}, QB.rt, { acc: clamp((QB.rt.acc || 5) + T.acc, 1, 10) });
    }
    jumpPlan = opts.jumpPlan || null; jumpN = 0; fillPlan = opts.fillPlan || null; fillN = 0;      /* v1.33: tools/realism/filldata.js forces the first deep defender's fill-or-stay-over-the-top choice on a run */      /* v1.32: tools/realism/jumpdata.js forces one jump-or-hold choice: { val: true|false } at the first chance */
    spyWant = BD && BD.SPY && BD.SPY.ON && !isRun && opts.spy && state.qb && (opts.spy === 'ALWAYS' || state.qb.type === 'SCRAMBLER' || state.qb.type === 'DUAL') ? opts.spy : null; state.spy = null;      /* v1.04 (SIM): a QB spy (opts.spy: 'MOBILE' = only on a SCRAMBLER or DUAL QB, 'ALWAYS'); picked at the first step (spyPick) */
    state.qb.roll = BD && BD.ROLL && BD.ROLL.ON && !isRun && play.qp ? { k: play.qp.k, s: play.qp.s >= 0 ? 1 : -1 } : null;      /* v1.02 (SIM): a called rollout or bootleg moves the QB on a path (qbStep) */
    if (BD && BD.DROP && !isRun) { const dp = BD.DROP[play.cat] || BD.DROP.MIDDLE, rk = BD.RUSH && BD.RUSH.ON && BD.RUSH.DROP_K && BD.RUSH.DROP_K[play.cat] !== undefined ? BD.RUSH.DROP_K[play.cat] : 1; state.qb.drop = { back: dp.back, t: r2(dp.t * rk), ready: r2(dp.t * rk + dp.hitch), steps: dp.steps, kind: play.cat }; if (C.START) state.qb.drop.back = r2(clamp(LOS + C.QB_X - 1.5, 0, dp.back)); }      /* v2.21 (CHECK, #756): backed up he drops as anywhere, only not over the back line. (Stopping him at his goal line, TEST 2, covered for a stuck arrow key, #742, and got him sacked) */      /* v1.49 (RUSH.DROP_K): the drop takes DROP_K x as long (NFL tracking: a QB is 5.3 yd deep at 1 s, 7.4 yd at 2 s) */      /* v0.67: the drop goes with the play */
    const WD = BD && BD.WIDE && BD.WIDE.ON && !play.custom ? BD.WIDE : null;      /* v1.55 (SIM, BODY.WIDE; #347, NFL 2021 tracking): field width */
    const outMan = function (i) {      /* the widest WR / TE on his side of a SPREAD set (8+ yd from the ball, the next man 2+ yd inside him): not bunch, stack or tight */
      if (i === 3) return false; const q = play.p[i], sd = Math.sign(q.y - 20); if (!sd) return false;
      const mine = [0, 1, 2, 4].filter(function (j) { return Math.sign(play.p[j].y - 20) === sd && play.p[j].t !== 'BLOCK'; }).map(function (j) { return { j: j, d: Math.abs(play.p[j].y - 20) }; }).sort(function (a, b) { return b.d - a.d; });
      return mine.length && mine[0].j === i && mine[0].d >= 8 && !(mine.length > 1 && mine[0].d - mine[1].d < 2);
    };
    const slotMan = function (i) {      /* v1.57 (BODY.WIDE.SLOT): the next man inside the outside man of a spread side (2+ yd inside him, not stacked on the next) */
      if (i === 3) return false; const q = play.p[i], sd = Math.sign(q.y - 20); if (!sd) return false;
      const mine = [0, 1, 2, 4].filter(function (j) { return Math.sign(play.p[j].y - 20) === sd && play.p[j].t !== 'BLOCK'; }).map(function (j) { return { j: j, d: Math.abs(play.p[j].y - 20) }; }).sort(function (a, b) { return b.d - a.d; });
      return mine.length >= 2 && mine[1].j === i && outMan(mine[0].j) && !(mine.length > 2 && mine[1].d - mine[2].d < 2);
    };
    const al = (i) => {
      const q = play.p[i]; let y = q.y;
      if (WD && WD.SLOT && BDY && !isRun && slotMan(i)) return { x: LOS + q.x, y: y + PHONE_Y0 + BDY * (1 - WD.SLOT) };      /* pass plays only (v1.57b: on a run from the right hash the moved slot stood in TOSS's path, #352 check); from a hash the slot keeps most of his place on the field too (NFL slots: 10.9 yd from the ball on the wide side, 5.7 on the short side, 8.7 from the middle) */
      if (WD && WD.SPLIT && BDY && outMan(i)) return { x: LOS + q.x, y: y + PHONE_Y0 + BDY * (1 - WD.SPLIT), wide: true };      /* from a hash the outside man keeps his place on the field (the NFL's widest man is about 10.5 yd from the sideline wherever the ball is), not his split from the ball */
      if (i === 4 && C.TE_IN && q.x >= -1.5 && Math.abs(q.y - 20) <= 10 && Math.abs(q.y - 20) > C.TE_IN) y = 20 + Math.sign(q.y - 20) * C.TE_IN;      /* v0.28 SIM: an inline TE (on the line, within 10 yd of the ball) is pulled in tight to the tackle */
      return { x: LOS + q.x, y: y + PHONE_Y0 + BDY };
    };
    const wr1 = mk(wr[0], 'off', 'WR1', al(0).x, al(0).y);
    const wr2 = mk(wr[1], 'off', 'WR2', al(1).x, al(1).y);
    const wr3 = mk(wr[2], 'off', 'WR3', al(2).x, al(2).y);
    const teP = mk(te, 'off', 'TE', al(4).x, al(4).y);
    const rbP = mk(rb, 'off', 'RB', al(3).x, al(3).y);
    recs = [wr1, wr2, wr3, teP, rbP]; if (bootLike() && (rbP.y - MID) * state.qb.roll.s < 0) { rbP.y = 2 * MID - rbP.y; if (rbP.y0 !== undefined) rbP.y0 = rbP.y; }      /* #803: he lines up where STRETCH's back does */
    if (WD) { wr1.wideOut = outMan(0); wr2.wideOut = outMan(1); wr3.wideOut = outMan(2); teP.wideOut = outMan(4); }      /* v1.55: the outside man of a spread side (his go route fades, BODY.WIDE.FADE) */
    if (BDY) {      /* v1.44: from a hash the short side is squeezed: no receiver closer than HASH.EDGE yd to the sideline, and HASH.GAP yd between them (the phone's rule, v3.06) */
      const HS = C.BODY.HASH, sd = BDY < 0 ? -1 : 1, edge = sd < 0 ? HS.EDGE : FW - HS.EDGE;
      const sq = recs.filter(function (r) { return r.pos !== 'RB' && Math.sign(r.y - MID) === sd; }).sort(function (a, b) { return sd * (b.y - a.y); });
      let lim = edge; sq.forEach(function (r) { if (sd * (r.y - lim) > 0) { r.y = r.y0 = lim; if (r.h) r.h = [{ x: r.x, y: r.y }]; } lim = r.y - sd * HS.GAP; });
    }
    const spdOf = (p) => p.pos === 'RB' ? C.RB_SPD_BASE + C.RB_SPD_PER * p.rt.run
      : (C.WR_SPD_BASE + C.WR_SPD_PER * p.rt.spd) * (p.pos === 'TE' ? C.TE_SPD_MULT : 1);
    recs.forEach(function (r) { r.spd = spdOf(r); r.cat = r.pos === 'RB' ? r.rt.run : r.rt.cat; r.mode = 'route'; r.h = [{ x: r.x, y: r.y }]; pl.push(r); });
    const map = [0, 1, 2, 4, 3]; /* play order WR1 WR2 WR3 RB TE -> recs order */
    recSpec = []; play.p.forEach(function (s, i) { setRoute(recs[map[i]], [s.t, s.d, s.f]); recSpec[map[i]] = [s.t, s.d, s.f]; });      /* v1.36: recSpec keeps each receiver's route call (a STACK motion re-draws his route from his new spot) */
    ols = S('OL').map(function (p, i) { const o2 = mk(p, 'off', 'OL' + (i + 1), LOS + C.OL_X, MID + C.OL_Y[i]); o2.mode = 'block'; pl.push(o2); return o2; });
    wrS = avg([wr1.spd, wr2.spd, wr3.spd, teP.spd]);
    /* defense */
    banjo = null;
    const calledRun = !!(isRun && BD && BD.FRONTS && BD.FRONTS.ON && BD.FRONTS.CALLED && opts.live && LIVE_BY_ID[opts.live.scheme]);      /* v0.95 (SIM) RUNS AGAINST THE CALLED DEFENSE: a run lines up in the scheme that was called (its own alignment, not the disguise look), 3-man fronts, bear and goal-line fronts and blitzes included; setupRun gives each man his run job from where he stands */
    const advSc = (!isRun || calledRun) && opts.live && LIVE_BY_ID[opts.live.scheme] && LIVE_BY_ID[opts.live.scheme].nw ? LIVE_BY_ID[opts.live.scheme] : null;
    if (advSc) advDefense(advSc, !isRun && LIVE_SHELLS[opts.live.look] ? opts.live.look : null, D, pl, rbP, teP, !!opts.two); else {
    const dl = D('DL'), lb = D('LB'), db = D('DB');
    rushers = dl.map(function (p, i) { const d = mk(p, 'def', 'DL' + (i + 1), LOS + C.DL_X, MID + C.DL_Y[i]); d.mode = 'rush'; pl.push(d); return d; });
    const isMan = state.defense === 'MAN', Y0 = C.FIELD_W / 2 - 20 + BDY;
    /* v0.15 (E4) LIVE DEFENSE = FULL: a scheme from LIVE_SCHEMES lines up in its real alignment or in a plain shell (the look) and plays its own assignments; passes only, a run keeps the BASIC front */
    const live = (!isRun || calledRun) && opts.live && LIVE_BY_ID[opts.live.scheme] ? { sc: LIVE_BY_ID[opts.live.scheme], look: !isRun && LIVE_SHELLS[opts.live.look] ? opts.live.look : null } : null;
    const lAl = function (kind, i) {      /* where one defender lines up: the look's alignment (or the scheme's own), the phone's alignDef: x <= 109 (119 on a two-point try), y 1.5..38.5 in the phone's 40-yard units */
      const a = (live.look ? LIVE_BY_ID[live.look] : live.sc)[kind][i].al, py = (a.a !== undefined ? recs[a.a].y - Y0 : a.y);
      return { x: Math.min(LOS + a.x, opts.two || C.START ? 119 : 109), y: clamp(py, 1.5, 38.5) + Y0 };
    };
    if (live) { state.live = { scheme: live.sc.id, look: live.look }; if (opts.live.tech) state.live.tech = opts.live.tech; if (opts.live.gamble > 1) { state.live.gamble = opts.live.gamble; if (opts.live.corner) state.live.corner = opts.live.corner; } state.defense = live.sc.name + (opts.live.tech === 'press' ? ' PRESS' : opts.live.tech === 'off' ? ' OFF' : ''); }
    const lbs = lb.map(function (p, i) { const a = live ? lAl('lb', i) : null; return mk(p, 'def', 'LB' + (i + 1), a ? a.x : LOS + C.LB_X, a ? a.y : MID + C.LB_Y[i]); });
    const dbs = live ? db.map(function (p, i) { const a = lAl('db', i); return mk(p, 'def', 'DB' + (i + 1), a.x, a.y); }) : isMan ? [
      mk(db[0], 'def', 'DB1', LOS + C.CB_X, wr1.y), mk(db[1], 'def', 'DB2', LOS + C.CB_X, wr2.y),   /* ACROSS(i, 7): level with the receiver, 7 off */
      mk(db[2], 'def', 'DB3', LOS + C.CB_X, wr3.y), mk(db[3], 'def', 'DB4', LOS + C.FS_X, MID)
    ] : [
      mk(db[0], 'def', 'DB1', LOS + C.ZCB_X, 6 + Y0), mk(db[1], 'def', 'DB2', LOS + C.ZCB_X, 34 + Y0),
      mk(db[2], 'def', 'DB3', LOS + C.SS_X, 30 + Y0), mk(db[3], 'def', 'DB4', LOS + C.FS_X, MID)];
    defs = lbs.concat(dbs);
    defs.forEach(function (d) { d.mode = 'cover'; d.spd = wrS; d.spdFull = defTop(d); d.cd = 0; pl.push(d); });
    rushers.forEach(function (d) { d.spd = wrS; d.spdFull = defTop(d); d.cd = 0; });
    const zone = (depth, zy, hw, lv) => ({ type: 'zone', depth: depth, zy: zy + Y0 - (depth >= C.ZONE_DEEP_DEPTH ? BDY : 0), hw: hw, deep: depth >= C.ZONE_DEEP_DEPTH, live: !!lv }); /* zy in phone units (0..40); lv = the phone's own zoneStep (a FULL scheme) */
    const man = (r, lbOnTe) => ({ type: 'man', r: r, slow: lbOnTe ? C.LB_ON_TE : 1 });
    if (live) {      /* v0.15.1: the real DEFD entry's assignments: null = rushes, {m: i} = man on receiver i (the phone's numbering, mapped to the lab's), {z: [depth, y, halfWidth]} = a zone */
      const asg = function (d, e) { const a = e.as; d.cov = !a ? { type: 'rush' } : a.m !== undefined ? man(LIVE_REC[a.m]) : zone(a.z[0], a.z[1], a.z[2], true); };
      lbs.forEach(function (d, i) { asg(d, live.sc.lb[i]); }); dbs.forEach(function (d, i) { asg(d, live.sc.db[i]); }); zsideFix(lbs.concat(dbs));      /* v1.81 (BODY.ZSIDE) */
    } else if (isMan) { /* DEFENSE "Cover 1 man": DB 1-3 man on WR 1-3, an LB man on the RB, one deep middle safety, two hook LBs */
      dbs[0].cov = man(0); dbs[1].cov = man(1); dbs[2].cov = man(2); dbs[3].cov = zone(18, 20, 15);
      lbs[0].cov = man(4); lbs[1].cov = zone(9, 15.5, 6.75); lbs[2].cov = zone(9, 24.5, 6.75);
    } else { /* DEFENSE "Cover 3": deep thirds, two flats, two hooks (centres are the base shell's: LB y 11/20/26, DB y 6/34/30) */
      dbs[0].cov = zone(18, 6.7, 6.75); dbs[1].cov = zone(18, 33.3, 6.75); dbs[3].cov = zone(18, 20, 6.75);
      lbs[0].cov = zone(5, 8, 6.75); dbs[2].cov = zone(5, 31.5, 6.75); lbs[1].cov = zone(10, 15.5, 6); lbs[2].cov = zone(10, 24.5, 6);
    }
    /* v1.46 / v1.62 assignDef(): nobody on the RB -> the nearest LB covers him; nobody on the TE -> the nearest zone LB covers him (x .9) */
    const near = (list, r) => { let b = null, bd = 1e9; list.forEach(function (d) { const q = Math.hypot(d.x - r.x, d.y - r.y); if (q < bd) { bd = q; b = d; } }); return b; };
    const onRec = (k) => defs.some(function (d) { return d.cov && d.cov.type === 'man' && d.cov.r === k; });
    /* v0.2: with two LBs tied at the snap the old pick (first LB) left the RB's flat route uncovered; pick the LB nearest where the RB will be (PICKUP_LOOK s down his route) */
    const lbc = lbs;
    const rbAim = C.PICKUP_LOOK > 0 ? pathPos(rbP, rbP.spd * C.PICKUP_LOOK) : rbP;
    if (live) {      /* v0.15.1: the phone's assignDef, as written (v1.46 RB, v1.62 TE): by distance across the field (|y|) at the snap, in the look the defense shows */
      const pureZ = CV && CV.ZONE_NO_MAN && !defs.some(function (d) { return d.cov && d.cov.type === 'man'; });      /* v0.52 (SIM): a pure zone keeps its zones: the pattern-match rules pick up the RB and the TE */
      const zoneLb = () => pureZ ? [] : lbs.filter(function (l) { return l.cov.type === 'zone' && !(CV && l.cov.deep); }), byY = (list, r) => { let b = null, bd = 99; list.forEach(function (d) { const q = Math.abs(d.y - r.y); if (q < bd) { bd = q; b = d; } }); return b; };
      if (!onRec(4)) { const d = byY(zoneLb(), rbP); if (d) d.cov = man(4); }      /* nobody on the RB: the nearest zone LB drops his zone and covers him */
      if (!onRec(3)) {      /* nobody on the TE: the nearest zone LB covers him; with none left, the nearest blitzing LB comes off the rush while 5 or more still rush */
        const d = byY(zoneLb(), teP);
        if (d) d.cov = man(3, true);
        else if (!(C.START && !defs.some(function (q) { return q.cov && q.cov.type === 'man'; }))) { const bl = byY(lbs.filter(function (l) { return l.cov.type === 'rush'; }), teP), nr = 4 + defs.filter(function (q) { return q.cov.type === 'rush'; }).length; if (bl && nr >= 5) bl.cov = man(3, true); }
      }
    } else if (!onRec(4)) { const d = near(lbc, rbAim); if (d) d.cov = man(4); }
    else if (C.PICKUP_LOOK > 0) { /* man scheme: the LB nearest the RB's route takes him and the LB who had him takes that LB's zone */
      const m = defs.filter(function (d) { return d.cov && d.cov.type === 'man' && d.cov.r === 4; })[0], d = near(lbc, rbAim);
      if (m && d && d !== m && d.cov.type === 'zone') { const z = d.cov; d.cov = m.cov; m.cov = z; }
    }
    if (!live && !onRec(3)) { const d = near(lbs.filter(function (l) { return l.cov.type === 'zone'; }), teP); if (d) d.cov = man(3, true); }
    if (live && C.START && live.sc.id === 'c2m' && !onRec(2) && recs[2].rtype !== 'BLOCK') { let b = null, bd = 99; lbs.forEach(function (l) { const q = Math.abs(l.y - recs[2].y); if (l.cov.type === 'zone' && !l.cov.deep && q < bd) { bd = q; b = l; } }); if (b) b.cov = man(2); }
    manSides(defs);
    if (live) {      /* the blitzers leave the coverage list and join the pass rush (the four DL stay first in it) */
      const bl = defs.filter(function (d) { return d.cov.type === 'rush'; });
      defs = defs.filter(function (d) { return d.cov.type !== 'rush'; });
      bl.forEach(function (d) { d.mode = 'rush'; d.cov = null; rushers.push(d); });
    }
    }      /* v0.27: end of the BASIC / FULL defense (an ADVANCED scheme is advDefense) */
    if ('dfront' in state) delete state.dfront; if (C.START && opts.dfr && state.live) frontMix(opts.dfr);      /* #865 */
    pl.forEach(function (p) { p.stat = {}; });
    if (CV && state.live && !isRun) {      /* v0.37 Stage 3: no deep help (0 BLITZ, BEAR...): the man corners press at the line */
      const lsc = LIVE_BY_ID[state.live.scheme];
      const TQ = BD && BD.TECH && !(BD.LOOK && BD.LOOK.ON) ? state.live.tech : null;      /* v1.50: with BODY.LOOK the call is a lean (lookSet), not every corner */      /* v1.31 (SIM, BODY.TECH): the coordinator's technique: 'press' = every man corner on the line, hands on his man, whatever the help; 'off' = they start TECH.OFF_ADD yd deeper and never press */
      if (TQ === 'press') defs.forEach(function (d) { if (d.cov && d.cov.type === 'man' && d.pos === 'DB') { const r = recs[d.cov.r]; if (r && r.x - LOS < 1.5) { d.x = d.x0 = LOS + CV.PRESS_X; d.y = d.y0 = r.y; d.press = true; } } });
      else if (TQ === 'off') defs.forEach(function (d) { if (d.cov && d.cov.type === 'man' && d.pos === 'DB') { d.x = d.x0 = Math.max(d.x0, LOS + C.MAN_CUSHION) + BD.TECH.OFF_ADD; if (BD.TECH.OFF_OVER) d.offOver = BD.TECH.OFF_OVER; } });      /* v1.34: and he keeps that extra cushion all the way (TECH.OFF_OVER yd more over the top in manStep): off coverage gives the short stuff to stay on top */
      else if (lsc && lsc.hi === 0) defs.forEach(function (d) { if (d.cov && d.cov.type === 'man' && d.pos === 'DB' && d.x - LOS <= CV.PRESS_FROM) { d.x = d.x0 = LOS + CV.PRESS_X; d.press = true; } });
    }
    if (BD && BD.LOOK && BD.LOOK.ON && CV && state.live && !isRun) lookSet(BD.LOOK);      /* v1.50 (SIM, BODY.LOOK): each corner's own look (press or off, inside or outside shade), drawn from NFL shares and the team's personality */
    if ('flip' in state) delete state.flip;
    if (isRun && opts.flip && runPl && C.BODY && C.BODY.HASH) {      /* v1.45 (SIM, BODY.HASH; bulletin #319): a run the other way: the whole play mirrored across the ball (players, zones, hole and mesh). Deep zones mirror across the field's middle (they stay with the field) */
      const ms0 = runPl.mesh || C.RUN.MESH; mirrorPlay(pl);
      runPl = Object.assign({}, runPl, { hole: [runPl.hole[0], -runPl.hole[1]], mesh: [ms0[0], -ms0[1]] }); if (runPl.meshFar) runPl.meshFar = [runPl.meshFar[0], -runPl.meshFar[1]]; state.flip = true;
    }
    if ('motion' in state) delete state.motion;
    if (BD && BD.MOTION && BD.MOTION.ON && !isRun && opts.motion && opts.motion.kind && BD.MOTION[opts.motion.kind]) motionSet(opts.motion, BD.MOTION);      /* v1.35 (SIM, BODY.MOTION): pre-snap motion (no motion asked = nothing changes) */
    if (!isRun && opts.flip && C.BODY && C.BODY.HASH) { mirrorPlay(pl); state.flip = true; }
    if (BDY && C.BODY.HASH.FB) fieldBoundary(C.BODY.HASH.FB);      /* v1.48 (#321): from a hash the defense plays the two sides differently */      /* v1.46 (#320): a pass play the other way (its formation, routes, motion and rollout mirrored across the ball) */
    state.players = pl; state.targets = recs.map(function (r) { return r.id; });
    state.ball.state = 'held'; state.ball.carrier = null; state.ball.x = QB.x; state.ball.y = QB.y; state.ball.height = 1.2;
    teamStats = { off: strength(offT), def: strength(defT) };
    if (isRun) setupRun();
    noRet = !!opts.noRet; xCap = opts.two ? 119 : Infinity; endX = BD && BD.ENDLINE ? C.FIELD_LEN - BD.ENDLINE.IN : Infinity;
    rzSetup();
    guardSetup(opts);
    sepLast();
    if (opts.two) pl.forEach(function (p) { if (p.x > xCap) p.x = xCap; if (p.x0 > xCap) p.x0 = xCap; if (p.h && p.h[0] && p.h[0].x > xCap) p.h[0].x = xCap; });
  }

  /* ---------- v1.35 (SIM, BODY.MOTION) PRE-SNAP MOTION ----------
     The play's own spot for the receiver (D) is where the motion takes him; the defense has lined up against that (it saw the motion).
     ACROSS: he starts on the other side (mirrored) and is set at D at the snap.  SHORT: he starts SHORT.DY yd wider and comes in to D, set.
     JET: he starts mirrored and the ball is snapped as he passes in front of the QB at full speed; his route becomes a flat to D's side.
     The defense: a man defender on him TRAVELS with him (the tell: MAN). He arrives a step behind (TRAIL yd on the side he came from), and
     may lose a step (BUST, by his rating). On a jet he is still chasing at the snap, LAG yd behind. Zone defenders don't travel; they slide
     over a little (the tell: ZONE); on a jet they haven't finished sliding (ZLAG). state.motion keeps where everyone was (for drawing the
     motion before the snap) and the tell. */
  /* v1.45/1.46 (SIM, BODY.HASH): the whole play mirrored across the ball: players (spots, paths, speeds, routes), zones (deep ones across the field's middle) */
  /* v1.48 (SIM, BODY.HASH.FB; bulletin #321) FIELD AND BOUNDARY. With the ball on a hash, the corner on the short side (the boundary) lines up FB.BX yd
     tighter and, in a flat zone, sits FB.BZ yd shallower (the sideline helps him); the corner on the wide side (the field) lines up FB.FX yd deeper.
     In cover 3 the deep middle safety's spot moves FB.ROT yd toward the field. Corners = DB1 and DB2. */
  function fieldBoundary(FB) {
    const sd = Math.sign(BDY);
    defs.forEach(function (d) {
      if (d.role !== 'DB1' && d.role !== 'DB2') return;
      const bnd = Math.sign(d.y - MID) === sd;
      if (bnd) { d.x = d.x0 = Math.max(LOS + 1, d.x - FB.BX); if (d.cov && d.cov.type === 'zone' && !d.cov.deep) d.cov = Object.assign({}, d.cov, { depth: Math.max(2, d.cov.depth - FB.BZ) }); }
      else d.x = d.x0 = d.x + FB.FX;
      if (d.h) d.h = [{ x: d.x, y: d.y }];
    });
    if (state.live && state.live.scheme === 'c3') defs.forEach(function (d) { if (d.cov && d.cov.type === 'zone' && d.cov.deep && Math.abs(d.cov.zy - FMID) < 3) d.cov = Object.assign({}, d.cov, { zy: d.cov.zy - sd * FB.ROT }); });
  }
  function mirrorPlay(pl) {
    const my = function (y) { return 2 * MID - y; }, mp = function (q) { return { x: q.x, y: my(q.y) }; };
    pl.forEach(function (p) { p.y = my(p.y); if (p.y0 !== undefined) p.y0 = my(p.y0); if (p.h) p.h = p.h.map(mp); if (p.vy) p.vy = -p.vy; if (p.route) { p.route = p.route.map(mp); if (C.START) setPts(p, { pts: p.route.map(function (q, i) { return i ? { x: q.x, y: clamp(q.y, 2, FW - 2) } : q; }), cont: p.cont }, p.rtype); }      /* v2.21: a flipped play from a hash is turned round the ball, not round the middle of the field, so outs, corners and go routes ended up to 3.5 yd over the sideline, and the man jumped back when the drawn part was over */
      if (p.cov && p.cov.zy !== undefined) p.cov = Object.assign({}, p.cov, { zy: p.cov.deep ? 2 * FMID - p.cov.zy : my(p.cov.zy) }); });
    if (state.qb.roll) state.qb.roll = Object.assign({}, state.qb.roll, { s: -state.qb.roll.s });
    const m = state.motion; if (m) { const r = function (q) { return { x: q.x, y: r2(my(q.y)) }; }; m.dir = -m.dir; m.from = r(m.from); m.at = r(m.at); m.spot = r(m.spot); m.pre = m.pre.map(function (q) { return { role: q.role, x: q.x, y: r2(my(q.y)) }; }); if (m.path) m.path = m.path.map(r); }
  }
  /* #837 (owner, Dec 30: 'some motion goes right into a route instead of getting set. maybe show the route as he's moving'): the man in motion stands at (x, y) and moves at (vx, vy): the route he would run if the ball were snapped now. His own call
     (or the hot route he was given) from this spot; on the far side of the ball it turns round by itself. On the move his first steps still carry him along (CARRY s), then he is on it, already at speed */
  const CARRY = 0.24;
  function motionSpot(i, x, y, vx, vy, home) {
    const r = recs[i]; if (!r || !recSpec[i] || state.phase !== 'pre') return; const h = state.hot && state.hot[r.role], own = r.moOwn || (r.moOwn = { route: r.route, cont: r.cont, rtype: r.rtype, cum: r.cum, total: r.total, cor: r.cor, brkT: r.brkT }), mode = h && r.hot0 ? r.hot0.mode : r.mode, v = Math.abs(vy) > 1 ? vy : 0, dy = v * CARRY, dx = v ? 0.9 : 0;
    const draw = function (sp) { r.x = r.x0 = v ? Math.max(x + dx, LOS - 1) : x; r.y = r.y0 = clamp(y + dy, 1.5, FW - 1.5); setRoute(r, sp); if (v && r.route.length > 1) setPts(r, { pts: [{ x: x, y: y }].concat(rawPts), cont: rawCont }, r.rtype); };
    if (home) Object.assign(r, own, { dist: 0 }); else draw(recSpec[i]); if (h) { r.hot0 = { rt: { pts: r.route.slice(), cont: r.cont }, type: r.rtype, mode: mode }; draw([h, C.BODY.AUD.HOT.DEPTH[h] || 8, 0]); }
    r.x = r.x0 = x; r.y = r.y0 = y; r.vx = vx; r.vy = vy; r.facing = v ? Math.atan2(vy, vx) : 0; if (r.h) r.h = [{ x: x, y: y }];
  }
  function motionSet(m, MO, jr) {      /* jr: a JET SWEEP (the run play): he goes toward the run's side (-y) and keeps no route */
    const mr = m.own ? mulberry32((m.own ^ 0x620a51) >>> 0) : rng;      /* v2.16 (#620): with the jog shown (setup.call.mo) a motion draws its own numbers: the corners stand where they stood without it, so nobody has to shift first */
    const k = m.r !== undefined ? m.r : 2, r = recs[k]; if (!r || (!jr && r.rtype === 'BLOCK') || r.pos === 'RB') return;
    const kind = m.kind, D = { x: r.x, y: jr ? MID + (Math.sign(jr.hole[1]) || -1) * Math.max(Math.abs(r.y - MID), MO.MIN_DY + 3) : r.y }, out = Math.sign(D.y - MID) || 1;
    const J = MO.JET, cy = function (y) { return clamp(y, 1.5, FW - 1.5); };
    let S = null, dir = 0, N = { x: D.x, y: D.y }, v = 0, path = null;
    if (kind === 'ORBIT') {      /* v1.36: he loops in behind the QB and is snapped heading back out: a swing to the flat on his own side, on the run */
      const O = MO.ORBIT, qx = LOS + C.QB_X; S = { x: D.x, y: D.y }; dir = out; N = { x: qx - O.BACK, y: MID - out * O.PAST }; v = r.spd * O.V;
      path = [S, { x: qx + 1.2, y: MID - out * 2.5 }, { x: qx - O.BACK - 0.4, y: MID - out * 4 }, N];
      setPts(r, { pts: [{ x: N.x, y: N.y }, { x: qx + 1.5, y: cy(MID + out * 7) }, { x: LOS - 0.5, y: cy(MID + out * 12) }, { x: LOS + 3, y: cy(MID + out * 14) }], cont: true }, 'SWING');
      r.x = r.x0 = N.x; r.y = r.y0 = N.y; r.vx = 0; r.vy = dir * v; r.h = [{ x: r.x, y: r.y }];
    } else if (kind === 'STACK') {      /* v1.36: he comes in and lines up right behind the next receiver out on his side (off the line: nobody can jam him); his own route, from there */
      const ST = MO.STACK, P = recs.filter(function (q, i) { return i !== k && q.pos !== 'RB' && q.rtype !== 'BLOCK' && Math.sign(q.y - MID) === out && Math.abs(q.y - MID) > Math.abs(D.y - MID); })
        .sort(function (a, b) { return Math.abs(a.y - D.y) - Math.abs(b.y - D.y); })[0];
      if (!P || !recSpec[k]) return;
      S = { x: D.x, y: D.y }; N = { x: LOS - ST.BACK, y: P.y - out * ST.IN }; if (Math.abs(N.y - D.y) < 2) return; dir = Math.sign(N.y - D.y);
      r.x = r.x0 = N.x; r.y = r.y0 = N.y; setRoute(r, recSpec[k]); r.h = [{ x: r.x, y: r.y }];
    } else {
    S = kind === 'SHORT' ? { x: D.x, y: clamp(D.y + out * MO.SHORT.DY, 1.5, FW - 1.5) } : { x: D.x, y: clamp(2 * MID - D.y, 2, FW - 2) };
    if (Math.abs(S.y - D.y) < MO.MIN_DY) return;
    dir = Math.sign(D.y - S.y);
    if (kind === 'JET') {
      N = { x: LOS + (jr && jr.jetX !== undefined ? jr.jetX : J.X), y: MID - dir * J.PAST }; v = r.spd * J.V;
      if (jr) { r.x = r.x0 = N.x; r.y = r.y0 = N.y; r.vx = 0; r.vy = dir * v; r.h = [{ x: r.x, y: r.y }]; r.route = null; }
      else {
      const fy = clamp(D.y, 1.5, FW - 1.5);
      setPts(r, { pts: [{ x: N.x, y: N.y }, { x: LOS + J.FLAT_X, y: fy }, { x: LOS + J.FLAT_X + 4, y: clamp(fy + dir * 3, 1.5, FW - 1.5) }], cont: true }, 'JET');
      r.x = r.x0 = N.x; r.y = r.y0 = N.y; r.vx = 0; r.vy = dir * v; r.h = [{ x: r.x, y: r.y }];
      }
    }
    }
    const pre = [{ role: r.role, x: S.x, y: S.y }];
    const trav = defs.filter(function (d) { return d.cov && d.cov.type === 'man' && d.cov.r === k; });
    const BU = MO.BUMP, bump = !!(BU && !m.go && trav.length && BU.KINDS.indexOf(kind) >= 0 && mr() < BU.P);      /* v1.38 BUMP: a man defense switches who it has instead of running across with him: no one travels (the tell reads ZONE), and the men on that side are a beat slower (BU.T) while they sort it out */
    if (bump) defs.forEach(function (d) { if (d.cov && d.cov.type === 'man' && Math.sign(d.y - MID) === Math.sign(N.y - MID)) d.motDelay = (d.motDelay || 0) + BU.T; });
    trav.forEach(function (d) {
      pre.push(bump ? { role: d.role, x: d.x, y: d.y } : { role: d.role, x: d.x, y: clamp(d.y + (S.y - D.y), 1, FW - 1) });      /* before the motion he was over the receiver's first spot */
      if (kind === 'JET') { d.press = false; d.x = d.x0 = Math.max(LOS + J.DEF_X, Math.min(d.x, LOS + J.DEF_X + 2)); d.y = d.y0 = clamp(N.y - dir * J.LAG, 1, FW - 1); d.vx = 0; d.vy = dir * J.DEF_V; d.motReact = J.REACT; }
      else if (kind === 'ORBIT') { const O = MO.ORBIT; d.press = false; d.x = d.x0 = LOS + O.DEF_X; d.y = d.y0 = clamp(N.y - dir * O.LAG, 1, FW - 1); d.vx = 0; d.vy = dir * O.DEF_V; d.motReact = J.REACT; }      /* he chased him through the box and back */
      else if (kind === 'STACK') { d.press = false; d.y = d.y0 = clamp(d.y + (N.y - D.y), 1, FW - 1); d.x = d.x0 = Math.max(d.x, LOS + MO.STACK.DEF_X); }      /* he goes with him; an off-the-line man can't be pressed */
      else if (!d.press) { d.y = d.y0 = clamp(d.y - dir * MO.TRAIL, 1, FW - 1); }
      const pb = clamp(MO.BUST[0] - MO.BUST[1] * (((d.rt && d.rt.def) || 5) - 5), 0, MO.BUST_MAX);
      d.motDelay = (d.motDelay || 0) + (MO.MOVE_T || 0) + (mr() < pb ? MO.BUST_T : 0);      /* he just got there: a beat to reset, more if he lost a step */
    });
    defs.forEach(function (d) {
      if (!d.cov || d.cov.type !== 'zone') return;
      const sl = kind === 'SHORT' || kind === 'STACK' ? MO.ZSLIDE / 3 : kind === 'ORBIT' ? MO.ZSLIDE / 2 : MO.ZSLIDE;
      if (kind === 'ORBIT') { d.y = d.y0 = clamp(d.y + dir * MO.ORBIT.ZLAG, 1, FW - 1); }      /* they slid with him toward the far side and are late coming back */
      if (kind === 'JET') { d.y = d.y0 = clamp(d.y - dir * J.ZLAG, 1, FW - 1); }
      pre.push({ role: d.role, x: d.x, y: clamp(d.y - dir * sl, 1, FW - 1) });      /* they slid over with him */
    });
    state.motion = { r: k, role: r.role, kind: kind, dir: dir, from: { x: r2(S.x), y: r2(S.y) }, at: { x: r2(N.x), y: r2(N.y) }, spot: { x: r2(D.x), y: r2(D.y) },
      tell: trav.length && !bump ? 'MAN' : 'ZONE', truth: trav.length ? 'MAN' : 'ZONE', bumped: bump, traveler: trav.length && !bump ? trav[0].role : null, bust: trav.some(function (d) { return d.motDelay > (MO.MOVE_T || 0) + (bump ? MO.BUMP.T : 0); }), pre: pre.map(function (q) { return { role: q.role, x: r2(q.x), y: r2(q.y) }; }) };
    if (path) state.motion.path = path.map(function (q) { return { x: r2(q.x), y: r2(q.y) }; });      /* the motion man's way there, when it isn't a straight line (ORBIT) */
    emit('MOTION', { kind: kind, r: k, tell: state.motion.tell, truth: state.motion.truth, bumped: bump, traveler: state.motion.traveler, bust: state.motion.bust });
  }
  /* ---------- v0.27 ADVANCED: one of the phone's 27 new schemes (plays.js LIVE_ADV_NEW), lined up and assigned the way the phone's alignDef / assignDef (df.js v3.07-v3.30) do ----------
     The 11 defensive starters fill the scheme's slots (3 to 7 DL): each slot takes a starter of its own position first, then a spare from the next position (DB <- LB <- DL, LB <- DB <- DL, DL <- LB <- DB).
     Coordinates: the phone's y = the lab's y - Y0 (0..40 across); receivers in the phone's order WR1 WR2 WR3 RB TE = recs 0 1 2 4 3 (LIVE_REC). */
  function advDefense(sc, lookId, D, pl, rbP, teP, two) {
    const Y0 = C.FIELD_W / 2 - 20 + BDY, A = C.ADV, xMax = two || C.START ? 119 : 109;      /* #710: was 109, the 1: from there every man stood exactly on the ball's line */
    const need = { DL: 0, LB: 0, DB: 0 }; sc.p.forEach(function (s) { need[s.r]++; });
    const pool = { DL: D('DL').concat(backupsOf(defT, 'DL')), LB: D('LB').concat(backupsOf(defT, 'LB')), DB: D('DB').concat(backupsOf(defT, 'DB')) }, take = {};      /* v0.64 (SIM): the backups come after the starters, so a nickel or dime uses real DBs */
    ['DL', 'LB', 'DB'].forEach(function (k) { take[k] = pool[k].splice(0, need[k]); });
    const from = { DL: ['LB', 'DB'], LB: ['DB', 'DL'], DB: ['LB', 'DL'] };
    ['DL', 'LB', 'DB'].forEach(function (k) { from[k].forEach(function (f) { while (take[k].length < need[k] && pool[f].length) take[k].push(pool[f].shift()); }); });
    const R = [0, 1, 2, 4, 3].map(function (i) { return { x: recs[i].x, y: recs[i].y - Y0 }; });      /* phone order, phone units */
    const XR = liveCtx(R, LOS, sc, BD && BD.FRONTS && BD.FRONTS.TE_STRONG ? 4 : undefined);      /* the real scheme: assignments (v0.95: TE_STRONG, a 2x2 sets its strength to the TE) */
    if (BD && BD.TRIPS_CHECK && XR.W.length > 1 && BD.TRIPS_CHECK[sc.id]) {      /* v2.11 (#589, Gameplay): COVER 4 SOLO and MABLE are checks against trips: the backside corner takes a LONE receiver and the rest go to the three. Against two receivers on that side nobody had the second one (WR3 alone down the seam). Then the man who would go over to the trips stays home on him */
      const ck = BD.TRIPS_CHECK[sc.id]; sc = Object.assign({}, sc, { p: sc.p.map(function (q, i) { return i === ck.i ? Object.assign({ r: q.r }, ck.p) : q; }) });
    }
    /* where they line up: the look (a plain BASIC shell, paired in list order DL, LB, DB as the phone's alignDef does) or the scheme's own list */
    let spots;
    if (lookId) {
      const lk = LIVE_BY_ID[lookId], fl = C.DL_Y.map(function (o) { return { x: LOS + C.DL_X, y: MID + o - Y0 }; });
      lk.lb.concat(lk.db).forEach(function (e) { const a = e.al; fl.push({ x: LOS + a.x, y: a.a !== undefined ? recs[a.a].y - Y0 : a.y }); });
      spots = fl;
    } else spots = sc.p.map(function (s) { return { x: LOS + s.x, y: s.over ? R[XR.ix(s.over)].y : XR.by + XR.dir * s.dy }; });
    if (C.DL_K && !lookId) { const by = MID - Y0; spots.forEach(function (q) { if (q.x <= LOS + 2 && Math.abs(q.y - by) < 10) q.y = by + (q.y - by) * C.DL_K; }); }      /* v0.28 SIM: the phone's DL squeeze (DL_K .70) for a scheme's own down linemen (the 4-man look uses DL_Y) */
    spots.forEach(function (q) { q.x = Math.min(q.x, xMax); q.y = clamp(q.y, 1.5, 38.5); });
    if (!lookId && !C.START) for (let it = 0; it < 60; it++) {      /* the phone's sepDef: two on one spot are pushed apart across the field until every pair is 1.52 yd apart */
      let mv = false;
      for (let i = 0; i < spots.length; i++) for (let j = i + 1; j < spots.length; j++) {
        const p = spots[i], q = spots[j], dy = q.y - p.y, d = Math.hypot(q.x - p.x, dy); if (d >= A.SEP) continue; mv = true;
        const g = (A.SEP_GAP - d) / 2 + 0.02, sg = Math.abs(dy) < 1e-6 ? (j % 2 ? 1 : -1) : (dy > 0 ? 1 : -1);
        p.y = clamp(p.y - sg * g, 1.5, 38.5); q.y = clamp(q.y + sg * g, 1.5, 38.5);
      }
      if (!mv) break;
    }
    const dem = function (s) { const a = s.as; return s.r === 'DB' ? (!a ? 0 : a.dp ? 3 : a.mn !== undefined || a.bj !== undefined ? 2 : 1) : s.r === 'DL' ? (!a ? 1 : 0) : 0; };
    const slotOf = {}; if (CV && CV.SLOTS) ['DL', 'LB', 'DB'].forEach(function (k) { sc.p.map(function (s, i) { return { s: s, i: i }; }).filter(function (o) { return o.s.r === k; }).sort(function (a, b) { return dem(b.s) - dem(a.s) || a.i - b.i; }).forEach(function (o, j) { slotOf[o.i] = j; }); });      /* v0.59: his own position's players take the most demanding slots (DB: deep, then man, then zone; DL: rush, then the drop); a fill-in from another position gets what is left */
    const cnt = { DL: 0, LB: 0, DB: 0 }, ros = sc.p.map(function (s, i) { const k = s.r, rec = take[k][slotOf[i] !== undefined ? (cnt[k]++, slotOf[i]) : cnt[k]++]; const d = mk(rec, 'def', k + cnt[k], spots[i].x, spots[i].y + Y0); d.mode = 'cover'; return d; });
    const zone = function (depth, zy, hw) { return { type: 'zone', depth: depth, zy: zy + Y0 - (depth >= C.ZONE_DEEP_DEPTH ? BDY : 0), hw: hw, deep: depth >= C.ZONE_DEEP_DEPTH, live: true }; };
    const man = function (r, lbOnTe) { return { type: 'man', r: r, slow: lbOnTe ? C.LB_ON_TE : 1 }; };
    const lr = function (nm) { return LIVE_REC[XR.ix(nm)]; }, bj = [];
    ros.forEach(function (d, i) {
      const a = sc.p[i].as;
      if (!a) d.cov = { type: 'rush' };
      else if (a.mn !== undefined) d.cov = man(lr(a.mn));
      else if (a.zr) d.cov = zone(a.zr[0], clamp(XR.by + XR.dir * a.zr[1], 2, 38), a.zr[2]);
      else if (a.dp) d.cov = zone(a.dp[0], XR.dir > 0 ? a.dp[1] : 40 - a.dp[1], a.dp[2]);
      else if (a.bj !== undefined) { d.cov = man(lr(a.bj)); bj.push(d); }
      else if (a.gd !== undefined) { const k = lr(a.gd); d.cov = recs[k].rtype === 'BLOCK' ? { type: 'rush' } : man(k); }      /* green dog: rushes when his man blocks */
      if (LIVE_FAKE.indexOf(sc.id) >= 0 && sc.p[i].r === 'DL' && d.cov.type === 'zone') d.dropK = A.DROP_DL;      /* phone v3.25 */
    });
    if (bj.length >= 2) banjo = { d: bj, done: false, by: XR.by + Y0, dir: XR.dir };
    const onRec = function (k) { return ros.some(function (d) { return d.cov.type === 'man' && d.cov.r === k; }); };
    const pureZ = CV && CV.ZONE_NO_MAN && (!ros.some(function (d) { return d.cov && d.cov.type === 'man'; }) || (CV.SLOTS && sc.fam === 'Z'));      /* v0.52 (SIM): as in the FULL path; v0.59: a zone-family scheme with a man-checked corner (MABLE, TITE...) is still a zone: its hook men pick up the back and the tight end */
    const zoneLb = function () { return pureZ ? [] : ros.filter(function (d) { return d.role.indexOf('LB') === 0 && d.cov.type === 'zone' && !(CV && d.cov.deep); }); };
    const byY = function (list, r) { let b = null, bd = 99; list.forEach(function (d) { const q = Math.abs(d.y - r.y); if (q < bd) { bd = q; b = d; } }); return b; };
    if (!onRec(4)) { const d = byY(zoneLb(), rbP); if (d) d.cov = man(4); }      /* v1.46: nobody on the RB: the nearest zone LB */
    if (!onRec(3)) {      /* v1.62: nobody on the TE: the nearest zone LB, else the nearest blitzing LB while 5+ rush (not FIRE X / MUG, v3.30) */
      const d = byY(zoneLb(), teP);
      if (d) d.cov = man(3, true);
      else if (!(pureZ && C.START)) { const bl = byY(ros.filter(function (l) { return l.role.indexOf('LB') === 0 && l.cov.type === 'rush'; }), teP), nr = ros.filter(function (q) { return q.cov.type === 'rush'; }).length; if (bl && nr >= 5 && LIVE_KEEP5.indexOf(sc.id) < 0) bl.cov = man(3, true); }
    }
    /* v3.09: a receiver nobody is on (no man defender, and his route never enters a zone) gets the nearest underneath zone defender man to man; twice over, in the phone's receiver order */
    const pts = function (r) { const o = [{ x: r.x, y: r.y }]; let a = o[0]; (r.route || []).forEach(function (q) { const n = Math.max(1, Math.ceil(Math.hypot(q.x - a.x, q.y - a.y))); for (let k = 1; k <= n; k++) o.push({ x: a.x + (q.x - a.x) * k / n, y: a.y + (q.y - a.y) * k / n }); a = q; }); return o; };
    const on = function (k) { const r = recs[k]; return onRec(k) || ros.some(function (d) { const z = d.cov; if (z.type !== 'zone') return false; const dp = z.depth >= A.DEEP_AT, xa = dp ? LOS + z.depth - 9 : LOS + 1, xb = dp ? 1e9 : LOS + z.depth + 4; return pts(r).some(function (p) { return Math.abs(p.y - z.zy) < z.hw && p.x >= xa && p.x <= xb; }); }); };
    if (!pureZ && !(CV && CV.NO_PEEK)) for (let pass = 0; pass < 2; pass++) LIVE_REC.slice(0, 5).forEach(function (k) {      /* v0.58 (SIM): off: it reads each route to the end before the snap; the zones and Stage 3 rules pick up whoever comes into them */
      if (recs[k].rtype === 'BLOCK' || on(k)) return;
      let best = null, bd = 99; ros.forEach(function (d) { if (d.cov.type !== 'zone' || d.cov.depth >= A.DEEP_AT) return; const q = Math.abs(d.y - recs[k].y); if (q < bd) { bd = q; best = d; } });
      if (best) best.cov = man(k);
    });
    manSides(ros);
    rushers = []; defs = [];
    ros.forEach(function (d) { pl.push(d); if (d.cov.type === 'rush') { d.mode = 'rush'; d.cov = null; rushers.push(d); } else defs.push(d); });
    ros.forEach(function (d) { d.spd = wrS; d.spdFull = defTop(d); d.cd = 0; });
    zsideFix(defs);
    state.live = { scheme: sc.id, look: lookId, man: sc.fam === 'M' }; state.defense = sc.name;
  }
  /* v1.81 (BODY.ZSIDE, bulletin #407: DBL WING DEEP's right wing ran a free go route against Cover 2): a zone defender who lines up over a receiver on the OTHER side of the
     field from his zone (the phone's alignments go by receiver number, so with WR1 and WR2 both on one side a corner lines up on the wrong side and runs across the field at the snap)
     lines up over the outermost receiver on his zone's side instead, at the same depth. Missing = as before */
  /* #865 THE FRONT (owner, Dec 30: 'could we add variation to the dline - right now it's almost always the same 4 man front'): a call that rushes its four linemen, evenly spread, lines up in one of these fronts. The same four rush, the same men cover, so the
     call is what it was; who stands where, and which gap is the linebacker's, changes. dl = yards from the ball, minus = the tight end's side; lb = how far the inside linebackers shift; sam = the linebacker on the tight end's side comes up on the line outside of him;
     up = that lineman stands. The pack picks it by the down, never by the offense's call (ppnFront). state.dfront = its name */
  function frontMix(nm) {
    const ros = rushers.concat(defs);
    const F = DFRONT[nm]; state.dfront = 'even'; if (!F) return; const te = recs[3], sg = te ? (Math.sign(te.y - MID) || -1) : -1, dl = ros.filter(function (d) { return d.pos === 'DL' && rushers.indexOf(d) >= 0; }).sort(function (a, b) { return (b.y - a.y) * sg; }), rush = rushers;
    if (dl.length !== 4 || rush.length !== 4 || ros.filter(function (d) { return d.pos === 'DL'; }).length !== 4 || dl.some(function (d, i) { return Math.abs((d.y - MID) * sg - [5.3, 1.2, -1.2, -5.3][i]) > 1; })) return;
    const put = function (d, x, y) { d.x = d.x0 = x; d.y = d.y0 = y; if (d.h && d.h[0]) { d.h[0].x = x; d.h[0].y = y; } };
    dl.forEach(function (d, i) { put(d, F.up === i ? LOS + 1.7 : d.x, MID - F.dl[i] * sg); if (F.up === i) d.upright = true; }); state.dfront = nm;
    const lbs = ros.filter(function (d) { return d.pos === 'LB' && d.x - LOS > 2.5 && d.x - LOS < 7; }); let sam = null;
    if (F.sam && (te.y - MID) * sg < 8.5) { const ty = MID + sg * Math.max(6.6, (te.y - MID) * sg + 2.4); lbs.forEach(function (d) { if ((d.y - MID) * sg > 1.5 && Math.abs(d.y - ty) < 5.5 && (!sam || (d.y - sam.y) * sg > 0)) sam = d; }); if (sam && !ros.some(function (o) { return o !== sam && Math.hypot(o.x - LOS - 1.4, o.y - ty) < 1.6; })) { put(sam, LOS + 1.4, ty); sam.sam = sg; } else sam = null; }
    if (F.lb) lbs.forEach(function (d) { if (d === sam || Math.abs(d.y - MID) > 4.5) return; const y = d.y - F.lb * sg; if (!ros.some(function (o) { return o !== d && Math.hypot(o.x - d.x, o.y - y) < 1.3; })) put(d, d.x, y); });
  }
  function zsideFix(list) {
    const ZS = BD && BD.ZSIDE && BD.ZSIDE.ON ? BD.ZSIDE : null; if (!ZS) return;
    list.forEach(function (d) {
      const z = d.cov; if (!z || z.type !== 'zone' || z.deep && !ZS.DEEP) return;
      const zs = Math.sign(z.zy - MID), ds = Math.sign(d.y - MID); if (!zs || zs === ds || Math.abs(z.zy - MID) < ZS.MIN || Math.abs(d.y - z.zy) < ZS.FAR) return;
      let o = null; recs.forEach(function (r) { if (r.pos === 'RB' || Math.sign(r.y - MID) !== zs) return; if (!o || Math.abs(r.y - MID) > Math.abs(o.y - MID)) o = r; });
      const y = o ? o.y : z.zy; d.y = y; d.y0 = y; if (d.h && d.h[0]) d.h[0].y = y;
    });
  }
  /* v0.27: the phone's banjoStep (v3.07): at .5 s the banjo group re-matches by where its receivers went: the one who broke farthest OUT goes to the outside defender, the farthest IN to the inside one, the one between to the deepest */
  function banjoStep() {
    const B = banjo; if (!B || B.done || state.t < C.ADV.BANJO_T) return; B.done = true;
    const cs = B.d.filter(function (d) { return d.cov && d.cov.type === 'man'; }); if (cs.length < 2) return;
    const out = function (y) { return B.dir * (y - B.by); };
    const ds = cs.slice().sort(function (a, b) { return b.x0 - a.x0; }), deep = ds[0], rest = ds.slice(1).sort(function (a, b) { return out(b.y0) - out(a.y0); });
    const rr = cs.map(function (d) { return d.cov.r; }).sort(function (a, b) { return out(recs[b].y) - out(recs[a].y); }), mid = rr.length > 2 ? rr.splice(1, rr.length - 2) : [];
    if (cs.length === 2) { rest[0].cov.r = rr[0]; deep.cov.r = rr[rr.length - 1]; return; }
    rest[0].cov.r = rr[0]; rest[1].cov.r = rr[rr.length - 1]; deep.cov.r = mid[0];
  }
  /* v0.25 = phone protT (v3.13/v3.15): linemen plus backs/TE on a BLOCK route near the QB, against the rushers */
  function protT() {
    const bl = recs.filter(function (r) { return r.rtype === 'BLOCK'; });
    const near = bl.some(function (r) { return Math.abs(r.y - QB.y) > C.PROT_SCREEN; }) ? [] : bl.filter(function (r) { return Math.abs(r.y - QB.y) <= C.PROT_NEAR; });
    const P = C.PROT, sp = 5 + near.length - rushers.length;
    return sp < 0 ? P.free : sp === 0 ? P.even : Math.min(P.max, 1 + P.step * (sp - 1));
  }
  /* ---------- actions ---------- */
  function snap() {
    state.phase = 'live'; state.t = 0;
    const olAvg = avg(ols.map(function (p) { return p.rt.blk; })), dlAvg = avg(rushers.slice(0, 4).map(function (p) { return p.rt.def; }));      /* the four DL; a blitz counts through RUSHT instead */
    const noise = (rng() * 2 - 1) * C.RUSH_NOISE;
    tSack = clamp(C.RUSH_BASE + C.RUSH_K * (olAvg - dlAvg) + noise, C.RUSH_MIN, C.RUSH_MAX) * protT() * C.RUSH_SPEED * (C.CROWD || 1);
    let tot = 0; rushers.forEach(function (d) { tot += d.rt.def * d.rt.def; });
    let u = rng() * tot; winner = rushers[rushers.length - 1];
    for (let i = 0; i < rushers.length; i++) { u -= rushers[i].rt.def * rushers[i].rt.def; if (u <= 0) { winner = rushers[i]; break; } }
    rushers.forEach(function (d) { d.f = 0; d.fz = null; });
    recs.forEach(function (r) { r.spd += (rng() * 2 - 1) * C.SPD_NOISE; });
    wrS = avg(recs.slice(0, 4).map(function (r) { return r.spd; }));
    if (CV && CV.ROTATE && state.live && state.live.look) rotateJobs();      /* v0.59 */
    if (CV && CV.SPACE) zoneSpace();      /* v0.59 */
    rushers.concat(defs).forEach(function (d) {
      d.spdFull = defTop(d) * (C.DEF_ROLL[0] + rng() * (C.DEF_ROLL[1] - C.DEF_ROLL[0]));
      d.spd = DS ? d.spdFull : wrS * C.PRE_DEF; d.delay = C.REACT[0] + rng() * (C.REACT[1] - C.REACT[0]);
    });
    if (state.motion) defs.forEach(function (d) { if (d.motDelay) d.delay += d.motDelay; if (d.motReact !== undefined) d.delay = Math.min(d.delay, d.motReact); });      /* v1.35: motion: a busted traveler is a step late; a jet chaser is already running */
    if (PR && !isRun) proInit();
    if (state.trick && state.trick.id !== 'hooklat') recs[4].mode = 'trick';
    if (BD && BD.PLAYACT && BD.PLAYACT.ON && !isRun && !state.trick && playPA && recs[4].rtype === 'BLOCK') paStart();
    if (SM && PR && !isRun && SM.CHIP_ADD) chipInit();      /* v0.41 */
    if (CV) defs.forEach(function (d) {      /* v0.37: the press: the corner jams his man (he loses speed off the line) or gets beaten (the corner turns late) */
      if (!d.press || !d.cov || d.cov.type !== 'man') return; const r = recs[d.cov.r]; if (!r) return;
      if (rng() < clamp(CV.JAM[0] + CV.JAM[1] * (d.rt.def - (r.rt.spd || 5)), 0.2, 0.8)) r.jamUntil = CV.JAM_T; else { d.delay += CV.BEAT_T; d.beatT = d.delay; if (d.lookD === 'tight') d.burnT = state.t + BD.LOOK.GAMBLE.BURN_T; }      /* v0.68: a lost jam still costs the corner his turn (BEAT_T) */
    });
    emit('SNAP', state.live ? { concept: state.concept, defense: state.defense, look: state.live.look, rushers: rushers.length, extra: rushers.filter(function (d) { return d.pos !== 'DL'; }).length } : { concept: state.concept, defense: state.defense });
  }
  /* v0.35 HOLD TO POWER: a throw may carry power 0..1 (how long its button was held). Speed x (POW_SPD[0] + POW_SPD[1] x power), range x (POW_RNG[0] + POW_RNG[1] x power).
     No power given (bots, keyboard, schemes that do not send it) = the full normal throw, exactly as before. */
  function powK(pw, which) { if (pw === undefined || pw === null) return 1; const P = C.QBM, k = which === 'rng' ? P.POW_RNG : P.POW_SPD; return k[0] + k[1] * clamp(pw, 0, 1); }
  function airSpeed(arm, bullet, fl, pw, d) {
    const v = (C.ARM_BASE + C.ARM_PER * arm) * (bullet ? C.BULLET_MULT : C.LOB_MULT) * C.THROW_K * (1 - C.FLOAT_SLOW * fl) * powK(pw, 'spd');
    const K = BD && BD.BALLV && BD.BALLV.ON ? BD.BALLV : null; if (!K || d === undefined) return v;      /* v1.62 (BODY.BALLV; NFL 2023 tracking): the ball's average speed over its path, by how far it goes */
    return Math.min(v, K.VMAX * (1 - Math.exp(-d / K.D0)) * ((C.ARM_BASE + C.ARM_PER * arm) / (C.ARM_BASE + C.ARM_PER * 5)) * (bullet ? K.BUL : K.TOUCH) * powK(pw, 'spd'));
  }
  function floatF(x, bullet) { return bullet ? 0 : clamp((x - LOS - C.FLOAT_FROM) / C.FLOAT_SPAN, 0, 1); }
  function ringR(acc, bullet) { return clamp(C.RING_BASE + C.RING_ACC * acc, C.RING_MIN, C.RING_MAX) * (bullet ? C.BULLET_RING : 1); }
  /* v2.18 (#678, CATCH.BREAK; ARCADE): a throw that would get to his break, or short of it, before him is aimed PAST yd beyond the break and timed to him: the ball gets more air (at most AIR x its usual flight and
     MAX_FL s), he runs his route through the break. Too far from the break for that: null = as before. { x, y, fl, at } */
  function breakLead(r, bullet, pw, land0) {
    const K = BD && BD.CATCH && BD.CATCH.BREAK; if (!K || !K.ON || r.mode !== 'route' || !r.cor || r.scr || r.chip || (r.jamUntil && state.t < r.jamUntil)) return null;
    const c = r.cor.find(function (q) { return q.at > r.dist + 0.05 && q.v <= r.spd * K.SHARP; }); if (c && c.v <= r.spd * K.BACK) return null;      /* a man who turns back (hitch, curl, comeback) is led to his spot already */  if (!c) return null;
    const to = Math.min(c.at + K.PAST, r.cont ? Infinity : r.total); if (to <= c.at + 0.5) return null;
    const go = to - r.dist, sm = land0.dist; if (sm >= Math.min(to - 0.05, c.at + K.FINE)) return null;      /* the usual lead is already past it */
    let lo = 0, hi = K.MAX_FL; if (routeAhead(r, hi) < go) return null;
    for (let i = 0; i < 9; i++) { const m = (lo + hi) / 2; if (routeAhead(r, m) < go) lo = m; else hi = m; }
    const q = pathPos(r, to); if (r.oy) q.y = clamp(q.y + r.oy, 1, FW - 1); const d = dist(QB, q); if (d > maxThrowOf(bullet, pw)) return null;
    const base = Math.max(C.MIN_FLIGHT, d / airSpeed(QB.rt.arm, bullet, floatF(q.x, bullet), pw, d)), cap = Math.min(K.MAX_FL, base * (bullet ? K.AIR_B : K.AIR)); if (hi > cap) return null;
    return { x: q.x, y: q.y, fl: Math.max(base, hi + K.SPARE), base: base, at: c.at };
  }
  /* auto-lead: where will receiver r be when the ball gets there (no rng; also used by the lab to draw the lead spot) */
  function leadSpot(r, bullet, pw) {
    const arm = QB.rt.arm; let land = { x: r.x, y: r.y }, fl = 0;
    for (let k = 0; k < 4; k++) {
      const d = dist(QB, land), flight = Math.max(C.MIN_FLIGHT, d / airSpeed(arm, bullet, fl, pw, d));
      land = r.scr && !r.scr.keep || r.chip ? { x: Math.min(BLX, r.x + (r.vx || 0) * flight), y: clamp(r.y + (r.vy || 0) * flight, 1, FW - 1) } : pathPos(r, r.dist + (BD && r.mode === 'route' ? routeAhead(r, flight) : r.spd * flight)); if (r.oy !== undefined && !r.scr) { const sm = BD.SMART.SET_MAX, ahead = r.dist + (BD && r.mode === 'route' ? routeAhead(r, flight) : 0) >= r.total && !r.cont; land.y = clamp(land.y + clamp(r.oy + (ahead ? (r.oyv || 0) * flight : 0), -sm, sm), 1, FW - 1); } fl = floatF(land.x, bullet);      /* v0.41: a scramble-drill or chipping man is led along where he is going; a settled man where he sits */      /* v0.28 body: the lead follows his real speed along the route */
    }
    if (BD && BD.CATCH && BD.CATCH.LEAD_FIX) {      /* v0.72 (SIM): a man past the end of his route goes where he is going (the path said he would stop at its end, and many keep running);
                                                     and a QB leads him inside the field, never out of bounds */
      const LF = BD.CATCH.LEAD_FIX;
      if (!ST0 && r.route && r.eD === undefined && r.dist >= r.total - 0.1 && (r.cont || !LF.SET) && Math.hypot(r.vx || 0, r.vy || 0) > 1) {      /* v0.73 (SET): not a man who settles at his route's end (curl, hitch: he stops; his last steps back are not where he is going) */
        const d = dist(QB, land), fl = Math.max(C.MIN_FLIGHT, d / airSpeed(arm, bullet, 0, pw, d)); land = { x: r.x + (r.vx || 0) * fl, y: r.y + (r.vy || 0) * fl }; }
      land.y = clamp(land.y, LF.IN_Y, FW - LF.IN_Y); if (land.x > endX) land.x = endX;
    }
    if (BD && BD.CATCH && BD.CATCH.BREAK && r.mode === 'route' && r.cor && r.cor.length) { const d = dist(QB, land), fl1 = Math.max(C.MIN_FLIGHT, d / airSpeed(arm, bullet, fl, pw, d)); land.dist = r.dist + routeAhead(r, fl1); const b = breakLead(r, bullet, pw, land); if (b) return b; delete land.dist; }
    return land;
  }
  function maxThrowOf(bullet, pw) { return (C.MAX_THROW_BASE + C.MAX_THROW_PER * QB.rt.arm) * (bullet ? C.BULLET_RANGE : 1) * powK(pw, 'rng'); }
  /* the spot a throw to (x, y) really aims at: inside the field box, then inside the QB's range (v0.3 THROW_AT) */
  function clampSpot(x, y, bullet, margin, pw) {
    const m = margin ? C.OOB_MARGIN + 0.05 : 0, maxT = maxThrowOf(bullet, pw);
    let p = { x: clamp(x, 0, Math.min(C.FIELD_LEN, xCap + 0.5)), y: clamp(y, m, FW - m) };
    const d = dist(QB, p); if (d > maxT) p = { x: QB.x + (p.x - QB.x) / d * maxT, y: QB.y + (p.y - QB.y) / d * maxT };
    return p;
  }
  Object.defineProperty(state, 'aimSpot', { value: function (x, y, kind) { return clampSpot(+x, +y, kind === 'bullet', false); }, enumerable: false, configurable: true, writable: true });      /* v2.07 (#570): for the touch marks only: the spot a THROW_AT to (x, y) is held to (the field, the try's cap, his range). No draw, no change; not enumerable, so copies and films of the state don't see it */
  /* v2.13 (#604), for touch.js only, as aimSpot: no draw, no change, not copied with the state. leadAt(i, kind): where a throw to receiver i would go now and how far that is from the QB. runnerId(): who gets the ball on
     this run (the QB on a sneak or a QB draw, WR3 on a jet sweep, else the back), null on a pass. rushNow(): how close the nearest rusher is to a sack, 0 to 1: a man still held by his blocker 0 to .6 (how far he has beaten him), more once he is pushed within 3 yd of the QB,
     a free man .6 at 7 yd or more and 1 at arm's length */
  /* v2.21 (owner, Dec 29: 'check the reciever paths being drawn during the play'): what receiver i still has to run, on the very path he runs, corner by corner; null = he isn't running it (the ball is his, he works to get open, he has settled). Steps of STEP yd along the path, so the dashes lie still on the grass */
  Object.defineProperty(state, 'routeLeft', { value: function (id, STEP) {
    const r = recs.find(function (q) { return q.id === id; }); if (r && r === recs[4] && r.rtype === 'BLOCK' && bootLike()) return bootLeft(r, STEP);
    if (!r || !r.route || r.route.length < 2 || !r.cum || r.total === undefined) return undefined;
    if (state.phase === 'live' && (r === QB || r.mode !== 'route' || r.chip || r.scr && !r.scr.keep || !r.cont && r.dist >= r.total - 0.3)) return null;
    const n = r.route.length, last = r.total - r.cum[n - 2], end = r.total + (r.cont ? last * 0.8 : 0), from = state.phase === 'live' ? Math.ceil((r.dist || 0) / STEP) * STEP : 0, eR = r.eR, eD = r.eD, eY = r.eY, eS = r.eS, cor = r.cor, bl = [r.blAt, r.blR, r.blY, r.blS], out = [];
    const to = r.cont ? Math.max(end, from + 4) : end; if (to - from < 0.5) return null;
    const ds = [from]; r.cum.forEach(function (c) { if (c > from + 0.05 && c < to - 0.05) ds.push(c); }); for (let d = Math.max(from, r.cont ? Math.min(r.total, r.eD === undefined ? r.total : r.eD) : to) + 0.5; d < to; d += 0.5) ds.push(d); ds.push(to); ds.sort(function (a, b) { return a - b; });
    ds.forEach(function (d) { const q = pathPos(r, d), m = out.length; if (m && Math.hypot(q.x - out[m - 1][0], q.y - out[m - 1][1]) < 0.05) return; if (m > 1) { const a = out[m - 2], b = out[m - 1], cx = (b[0] - a[0]) * (q.y - a[1]) - (b[1] - a[1]) * (q.x - a[0]); if (Math.abs(cx) < 0.02 * Math.hypot(q.x - a[0], q.y - a[1])) out.pop(); } out.push([q.x, q.y]); });
    r.eR = eR; r.eD = eD; r.eY = eY; r.eS = eS; r.cor = cor; r.blAt = bl[0]; r.blR = bl[1]; r.blY = bl[2]; r.blS = bl[3]; return out.length > 1 ? out : null; }, enumerable: false, configurable: true, writable: true });
  /* #835, for the pictures: the way the QB means to go, before the snap and until he throws, keeps it, gives it or is steered another way: a called rollout or bootleg ('throw', to where he throws) and READ OPTION ('keep'). The same numbers he is moved by (qbStep, keepLook). A getter that is copied with the state, so a film has it too. No draw, no change */
  /* #856 PICK THE HOLE (owner, Dec 30: 'x and b have the runner bounce to a different hole'): X the way to his left, B to his right, from the snap until he is at the line, once a run: CUT BACK is the gap behind the play, BOUNCE is around the end. No press = his own pick.
     state.holes = { open, told: null | 'L' | 'R', L: { y, word }, R: { y, word } }, or null when this run has none; only with state.holeOk (setup.holeOk) */
  Object.defineProperty(state, 'aim', { enumerable: true, configurable: true, get: function () {
    const b = recs[4]; if (!ST0 || !isRun || !runPl || state.phase !== 'live' || carrier !== b || !b || state.ball.state !== 'carried' || b.x > LOS + 1 || Math.hypot(steer.x, steer.y) > 0.15 && b.told === undefined) return null;
    const y = b.told !== undefined ? b.told : b.toss ? MID + runPl.hole[1] : b.gap; return y === undefined ? null : { x: LOS + 2.5, y: r2(y), key: b.told !== undefined ? state.holeTo : null, t: r2(b.told !== undefined ? b.toldT : b.catchT || 0) }; } });
  Object.defineProperty(state, 'holes', { enumerable: true, configurable: true, get: function () {
    if (!state.holeOk || !C.START || !isRun || !runPl || !HOLE.RUNS[runId] || state.phase === 'dead') return null; const sg = runSide(), b = recs[4], cut = { y: MID - sg * HOLE.RUNS[runId][0], word: HOLE.RUNS[runId][2] || 'CUT BACK' }, out = { y: MID + sg * HOLE.RUNS[runId][1], word: HOLE.RUNS[runId][3] || 'BOUNCE' };
    return { open: state.phase === 'live' && !state.holeTo && !!b && b.x < LOS - HOLE.LINE && (!carrier || carrier === b), told: state.holeTo || null, L: sg > 0 ? cut : out, R: sg > 0 ? out : cut };
  } });
  Object.defineProperty(state, 'qbPath', { get: function () {
    if (!ST0 || state.phase !== 'pre' && state.phase !== 'live' || state.phase === 'live' && state.ball.state !== 'held' && state.ball.state !== 'snap') return null;
    const p = function (x, y) { return { x: r2(x), y: r2(y) }; }, live = state.phase === 'live', RO = state.qb.roll && BD.ROLL;
    if (RO && !isRun) { if (live && Math.hypot(qbm.mv.x, qbm.mv.y) > 0.2 && qbm.mv !== qbm.smv) return null; const x = Math.max(LOS - RO.X, Math.min(LOS + C.QB_X, 11)), y = MID + state.qb.roll.s * RO.Y; return (y - QB.y) * state.qb.roll.s < 1 ? null : { kind: 'throw', pts: [p(QB.x, QB.y), p(x, y)] }; }
    if (state.read && state.read.kept === null) { const sg = -runSide(), y = MID + sg * READ.OUT; return { kind: 'keep', pts: [p(QB.x, QB.y), p(LOS - 1, y - sg * 1), p(LOS + 1.5, y), p(LOS + 6, y + sg * 0.5)] }; }
    return null; }, enumerable: true, configurable: true });
  Object.defineProperty(state, 'leadAt', { value: function (i, kind) { const r = recs[i]; if (!r || r === QB) return null; const q = leadSpot(r, kind !== 'lob'); return q ? { x: q.x, y: q.y, d: dist(QB, q) } : null; }, enumerable: false, configurable: true, writable: true });
  Object.defineProperty(state, 'runnerId', { value: function () { if (!isRun || !runPl) return null; if (runPl.qb) return QB.id; const w = runPl.jet && state.phase === 'pre' ? state.players.find(function (p) { return p.side === 'off' && p.role === 'WR3'; }) : null; return (w || recs[4] || QB).id; }, enumerable: false, configurable: true, writable: true });
  Object.defineProperty(state, 'rushNow', { value: function () {
    if (state.phase !== 'live' || state.ball.state !== 'held' || isRun) return 0; let m = 0;
    rushers.forEach(function (d) { if (d.mode !== 'rush' && d.mode !== 'qbchase') return; const q = Math.max(0, dist(d, QB) - 1), near = clamp(1 - q / 6, 0, 1), held = d.mode === 'rush' && d.eng && !(d.lev >= 1), wait = d.mode === 'rush' && !d.eng && d.bl && !d.wasEng; m = Math.max(m, wait ? 0.3 * (0.5 + 0.5 * near) : held ? Math.max(0.6 * clamp(((d.lev || 0) + 1) / 2, 0, 1) * (0.5 + 0.5 * near), clamp(1 - q / 3, 0, 1)) : 0.6 * clamp(1 - (q - 6) / 6, 0, 1) + 0.4 * near); });
    return r2(clamp(m, 0, 1)); }, enumerable: false, configurable: true, writable: true });
  function throwIt(a) {
    if (state.phase !== 'live' || state.ball.state !== 'held') return;
    const r = recs[a.target]; if (!r || r === QB) return;
    let bullet = a.kind === 'bullet', to = leadSpot(r, bullet, a.power);
    if (ST0 && bullet && dist(QB, to) > maxThrowOf(true, a.power)) { bullet = false; to = leadSpot(r, false, a.power); }      /* v2.21 (owner, Dec 29: 'lots of throws just seem to be falling short'): a man past a bullet's range gets the ball with arc; before, the bullet was cut off at its range and came down short of him */
    launch(r, to, bullet, a.scheme === undefined ? 1 : a.scheme, false, a.power);
  }
  function throwAt(a) {
    if (state.phase !== 'live' || state.ball.state !== 'held') return;
    if (!(isFinite(a.x) && isFinite(a.y))) return;
    const bullet = a.kind === 'bullet', p = clampSpot(+a.x, +a.y, bullet, false, a.power);
    const PH = a.help && CT && CT.PULL && CT.PULL.ON ? CT.PULL : null;      /* v1.71 (#381, CATCH.PULL): an aimed throw sent with help (NEW's PULL) that lands within R yd of where a receiver will be goes to him */
    if (PH) { let hb = null, hd = PH.R; recs.forEach(function (r) { if (r.rtype === 'BLOCK' && r.mode !== 'route') return; const q = dist(leadSpot(r, bullet, a.power), p); if (q <= hd) { hd = q; hb = r; } }); if (hb) { launch(hb, leadSpot(hb, bullet, a.power), bullet, a.scheme === undefined ? 2 : a.scheme, false, a.power); return; } }
    const tr = ST0 && a.to !== undefined ? recs[a.to] : null;      /* v2.21: a throw with a receiver's button is to him, wherever he aims it: the spot is moved from his lead by the stick. Before, the man nearest the spot counted, and a long bullet was cut off */
    if (tr && tr !== QB) { const l = leadSpot(tr, bullet, a.power), ox = +a.x - l.x, oy = +a.y - l.y, arc = bullet && dist(QB, l) > maxThrowOf(true, a.power), m = arc ? leadSpot(tr, false, a.power) : l; if (Math.hypot(ox, oy) > 0.05) { m.x += ox; m.y += oy; delete m.fl; } launch(tr, m, bullet && !arc, a.scheme === undefined ? 2 : a.scheme, false, a.power); return; }
    launch(null, p, bullet, a.scheme === undefined ? 2 : a.scheme, true, a.power);
    if (a.junk && C.BODY && C.BODY.JUNK && thr) thr.junk = true;      /* v1.25 (SIM, BODY.JUNK): a ball thrown away (into the ground at a man's feet, or out of bounds) is thrown so nobody can catch it */
  }
  const WHY = { OFF: 1.5, MORE: 0.6 };      /* yd: a throw counts as spoiled when it comes down OFF from where it was meant and MORE of that is the rush's or his movement's doing (judgments) */
  function launch(r, aim, bullet, scheme, atSpot, pw) {
    const arm = QB.rt.arm, acc = QB.rt.acc;
    const maxT = maxThrowOf(bullet, pw);
    let land = aim, fl = 0, batBy = null, vErr = 0, why = null;
    const h0 = CT && CT.HGT ? QB.ht * CT.RELEASE : 1.2, aimH = CT && CT.HGT ? (r ? r.ht * CT.CHEST : 1.35) : CATCH_H;      /* v0.64: release height; aimed at his chest */
    let d0 = dist(QB, land);
    if (d0 > maxT) { land = { x: QB.x + (land.x - QB.x) / d0 * maxT, y: QB.y + (land.y - QB.y) / d0 * maxT }; d0 = maxT; }
    const at = { x: r2(land.x), y: r2(land.y) }, bl = r && aim.fl ? aim : null;
    const qsp = Math.hypot(QB.vx || 0, QB.vy || 0), sg = (C.SCATTER_BASE + (10 - acc) * C.SCATTER_PER) * (0.5 + d0 / C.SCATTER_D0) * (1 + C.QBM.RUN_SCATTER * qsp);      /* v0.33: throwing on the move is less accurate */
    if (CT && CT.ANG) {      /* v0.53 (SIM): an error in direction and in distance (gaussian), growing with the distance, lower accuracy and throwing on the move */
      const mv = 1 + C.QBM.RUN_SCATTER * qsp, gH = function () { return Math.sqrt(-2 * Math.log(1 - rngH() * 0.999999)) * Math.cos(2 * Math.PI * rngH()); }, g = function () { return Math.sqrt(-2 * Math.log(1 - rng() * 0.999999)) * Math.cos(2 * Math.PI * rng()); };
      const a0 = Math.atan2(land.y - QB.y, land.x - QB.x);
      let mk = mv, shortK = 0; why = { move: 0, press: 0, hit: 0 }; const worse = function (k) { mk = ST0 ? Math.sqrt(Math.max(0, mk * mk + k * k - 1)) : mk * k; };      /* v2.21 (#709): each reason for a miss (moving, a rusher near, a hit, a long ball) was judged alone; together they add like independent errors, they don't multiply */
      if (CT.MOVE_BACK !== undefined) {      /* v0.60: the way he moves against the throw, and the rush in his face */
        const ux = Math.cos(a0), uy = Math.sin(a0), va = (QB.vx || 0) * ux + (QB.vy || 0) * uy, vl = Math.abs(-(QB.vx || 0) * uy + (QB.vy || 0) * ux);
        mk = 1 + (ST0 ? ST0.MOVE : 1) * (CT.MOVE_FWD * Math.max(0, va) + CT.MOVE_SIDE * vl + CT.MOVE_BACK * Math.max(0, -va)) * (QB.qbt ? QB.qbt.move : 1);      /* v0.70: his type */ shortK = ST0 ? 0 : CT.BACK_SHORT * Math.max(0, -va);      /* v2.21: moving away from the throw makes it wilder (MOVE_BACK), not always short: a QB allows for his own movement */
       
        why.move = mk - 1;
        let pr = 99, prD = null; rushers.forEach(function (d) { if (!(d.mode === 'rush' || d.mode === 'qbchase')) return; const held = LN && d.mode === 'rush' && d.eng && !(d.lev >= LN.UP_L); const q = held ? (RU && RU.HELD_FIX ? dist(d, QB) * CT.HELD_K : dist(d, QB) / CT.HELD_K) : dist(d, QB);      /* v1.49 (RUSH.HELD_FIX): x, as the v0.72 note says (it divided: a held rusher counted nearer) */ if (q < pr) { pr = q; prD = d; } });      /* v0.72 (SIM): a rusher still held by his block (engaged, not winning) bothers the throw far less, and cannot hit him: he counts as if HELD_K times farther away */
        if (pr < CT.PRESS_R) { why.press = CT.PRESS_K * (1 - pr / CT.PRESS_R); worse(1 + why.press); }
        if (CT.HIT_R && pr < CT.HIT_R && rng() < CT.HIT_P * (1 - pr / CT.HIT_R + 0.3) / 1.3) { why.hit = 9; worse(CT.HIT_K); shortK += CT.HIT_SHORT; emit('QB_HIT', { by: prD ? prD.id : null }); qbHitV = { by: prD ? prD.id : null, until: state.t + 0.4 }; }      /* v0.60: hit as he lets it go: a wounded duck */
      }
      { const TD = BD && BD.THROWD && BD.THROWD.ON ? BD.THROWD : null, ay0 = land.x - LOS; if (TD && !ST0 && ay0 > TD.FROM) worse(1 + TD.K * (ay0 - TD.FROM)); /* v2.21 (owner, Dec 29: 'yes, make the throws more accurate'): out; the floor every throw has (LEN0, ANG0) already grows with the distance */ }      /* v1.65 (BODY.THROWD; NFL 2023): a long ball is harder to place: the miss grows K an air yard past FROM (NFL: with 3-5 yd of room a 20+ yd ball is caught 47%, a 0-9 yd one 88%; the lab's deep balls were caught 73%) */
      const dE = CT.DEEPH ? 1 - (1 - CT.DEEPH.ERR) * deepU(land.x) : 1; mk *= dE;      /* v1.91 (CATCH.DEEPH.ERR) */ if (bl) mk *= BD.CATCH.BREAK.ERR;
      const gA = g(), da = gA * ((CT.ANG + CT.ANG_PER * (10 - acc)) * mk + (CT.ANG0 || 0) * dE), zL = g(), eL0 = CT.LEN0_LAND ? zL * (CT.LEN0 || 0) * dE : 0, eL = zL * ((CT.LEN + CT.LEN_PER * (10 - acc)) * mk + (CT.LEN0 || 0) * dE),      /* v1.81 (CATCH.ANG0 / LEN0): a floor every throw has, set feet or not (NFL: even a clean throw lands about a yard off); missing = 0, as before */ lineL = CT.LINE_LEN && CT.HGT && bullet;
      const dl = Math.min(1 - shortK + (lineL ? eL0 : eL), ST0 ? maxT / Math.max(d0, 1) : 99);      /* #709: a miss can't carry the ball farther than his arm */      /* v1.85 (CATCH.LEN0_LAND): on a bullet the LEN0 floor moves where the ball gets to him along its line (he adjusts to it), not only its height; before, it all went into the height, so it made balls in the dirt */
      land = { x: QB.x + Math.cos(a0 + da) * d0 * dl, y: QB.y + Math.sin(a0 + da) * d0 * dl };
      if (why.move + why.press + why.hit > 0) {      /* v2.21 (owner, Dec 29: 'a quick word if the qb got hurried or something to explain a bad throw'): where the same throw comes down with nobody near him and his feet set; how much farther off it is now. Looks only: nothing is drawn, nothing changes */
        const m1 = mk / Math.max(1, ST0 ? mk / dE : (1 + why.move) * (1 + why.press) * (why.hit ? CT.HIT_K : 1)), a1 = gA * ((CT.ANG + CT.ANG_PER * (10 - acc)) * m1 + (CT.ANG0 || 0) * dE), l1 = 1 + (lineL ? eL0 : zL * ((CT.LEN + CT.LEN_PER * (10 - acc)) * m1 + (CT.LEN0 || 0) * dE));
        why.off0 = Math.hypot(Math.cos(a1) * l1 - 1, Math.sin(a1) * l1) * d0; why.k = m1 / mk; }
      if (CT.MISS && r) {      /* v2.19 (CATCH.MISS; ARCADE, owner Dec 29: 'sometimes just totally throws to the wrong place. like way out of bounds'): a ball comes down at most BASE + PER x its length from where it was aimed (a hit QB: x HIT), and inside the field */
        const M = CT.MISS, mx = (M.BASE + M.PER * d0) * (shortK >= CT.HIT_SHORT && qbHitV && qbHitV.until > state.t ? M.HIT : 1), ex = land.x - at.x, ey = land.y - at.y, e = Math.hypot(ex, ey), f = e > 0 ? mx * Math.tanh(e / mx) / e : 1;
        land = { x: at.x + ex * f, y: at.y + ey * f }; land.y = clamp(land.y, Math.min(M.IN, at.y), Math.max(FW - M.IN, at.y)); land.x = Math.min(land.x, Math.max(C.FIELD_LEN - M.IN, at.x));
      }
      if (CT.HGT) vErr = gH() * (CT.ANG + CT.ANG_PER * (10 - acc)) * mk * CT.VERR * (bullet ? 1 : CT.VERR_LOB) * d0;      /* v0.64: the miss up or down */
      if (lineL) { const pk = C.ARC_BULLET_K * d0 + C.ARC_BULLET_C, sl = Math.max(0, 4 * pk / d0 - (aimH - h0) / d0); vErr += (eL - eL0) * d0 * sl * CT.LINE_LEN; }      /* v0.73 (SIM): a bullet is a line: thrown long it goes past him at his spot a little high, short it gets to him low; the miss along the line is a miss in height where he is (the ball's slope there), not a ball that comes down 3 yd past him. Before, a long out route sailed out of bounds */
      if (why && why.off0 !== undefined) { const off = Math.hypot(land.x - at.x, land.y - at.y, vErr), was = Math.hypot(why.off0, vErr * why.k); why.say = off >= WHY.OFF && off - was >= WHY.MORE ? why.hit ? 'HIT' : why.press >= why.move ? 'PRESS' : 'MOVE' : null; }
      if (CT.BAT_R) {      /* v0.60: a rusher in the lane right in front of him can bat it down */
        const L0 = Math.hypot(land.x - QB.x, land.y - QB.y) || 1, ux = (land.x - QB.x) / L0, uy = (land.y - QB.y) / L0;
        for (let i = 0; i < rushers.length; i++) {
          const e = rushers[i]; if (e.mode !== 'rush' && e.mode !== 'qbchase') continue;
          const px = e.x - QB.x, py = e.y - QB.y, along = px * ux + py * uy, off = Math.abs(-px * uy + py * ux);
          if (along < 0.3 || e.x > LOS + CT.BAT_R || off > CT.BAT_LANE) continue;
          if (CT.HGT && along > L0 - 0.5) continue;      /* v0.64: the ball comes down before it gets to him */
          if (CT.HGT) { const u = along / L0, pk = bullet ? C.ARC_BULLET_K * L0 + C.ARC_BULLET_C : C.ARC_K * L0 + C.ARC_C; if (h0 * (1 - u) + aimH * u + pk * 4 * u * (1 - u) > e.top) continue; }      /* v0.64: the ball is over his hands (a lob, a tall QB, a short rusher) */
          if (rng() < (LN ? (e.mode === 'rush' && !(e.lev >= LN.UP_L) ? LN.BAT_UP : LN.BAT_FREE) : clamp(CT.BAT_P + CT.BAT_DEF * ((e.rt && e.rt.def || 5) - 5), 0.05, 0.8)) * (bullet || CT.HGT ? 1 : CT.BAT_LOB) * (1 - off / CT.BAT_LANE * 0.5)) {      /* v0.66: a rusher still in front of his man (not past him) gets his hands up when he sees the throw */ land = { x: e.x + ux * 1.5, y: e.y + uy * 1.5 }; batBy = e; batV = { id: e.id, until: state.t + 0.5 }; emit('BATTED', { defender: e.id }); break; }
        }
      }
    } else land = { x: land.x + (rng() * 2 - 1) * sg, y: land.y + (rng() * 2 - 1) * sg };
    fl = floatF(land.x, bullet);
    const d = dist(QB, land), flight = bl && !batBy ? Math.max(C.MIN_FLIGHT, bl.fl) : Math.max(C.MIN_FLIGHT, d / airSpeed(arm, bullet, fl, pw, d));
    const peak = Math.max(bl && !batBy ? 1.34 * flight * flight : 0, bullet ? C.ARC_BULLET_K * d + C.ARC_BULLET_C : (C.ARC_K * d + C.ARC_C) * (1 + C.FLOAT_ARC * fl));      /* v2.18: a ball hung for his break climbs as gravity asks */
    if (atSpot) { let bd = 1e9; r = null; recs.forEach(function (p) { if (p === QB) return; const q = dist(leadSpot(p, bullet, pw), aim); if (q < bd && q <= C.BREAK_NEAR) { bd = q; r = p; } }); } /* THROW_AT: the receiver whose auto-lead spot is nearest the aimed spot (within 10 yd, if any) is the nominal target, as the receiver is for THROW */
    thr = { t0: state.t, flight: flight, from: { x: QB.x, y: QB.y }, to: land, peak: peak, bullet: bullet, rec: r, d: d, at: atSpot, batted: !!batBy, aim0: at };
    if (CT && CT.HGT) { thr.h0 = h0; thr.h1 = Math.max(0, (r ? r.ht * CT.CHEST : aimH) + vErr); thr.ln = {}; }      /* v0.64: where the ball is when it gets there (up and down), and who it passes on the way */
    thrRec = { scheme: scheme, kind: bullet ? 'bullet' : 'lob', at: at, to: r ? r.role : null, rt: r ? r.rtype : null, ay: land ? r2(land.x - state.los) : null, rx: r ? r2(r.x - state.los) : null, brk: r && r.brkT !== undefined ? r2(state.t - r.brkT) : null };      /* v1.41: who and what route (for the by-route numbers) */ if (pw !== undefined && pw !== null) thrRec.power = r2(pw);
    tThrow = state.t; landSpot = land; qbm.look = null; state.qb.look = null;
    state.ball.state = 'air';
    const thE = { target: r ? r.id : null, kind: bullet ? 'bullet' : 'lob', x: r2(land.x), y: r2(land.y), flight: r2(flight) }; if (BD) thE.t = r2(state.t);
    if (BD) { let pr = 99; rushers.concat(defs).forEach(function (q) { if (q.mode === 'rush' || q.mode === 'qbchase' || q.mode === 'pursue') pr = Math.min(pr, dist(q, QB)); }); let rm = 99; if (r) defs.concat(rushers).forEach(function (q) { rm = Math.min(rm, dist(q, r)); }); thE.qbv = r2(Math.hypot(QB.vx || 0, QB.vy || 0)); thE.press = r2(pr); thE.room = r ? r2(rm) : null;
      if (r) { const ri = recs.indexOf(r), mn = defs.concat(rushers).filter(function (q) { return q.cov && q.cov.type === 'man' && q.cov.r === ri; })[0];
        thE.manD = mn ? r2(dist(mn, r)) : null; thE.bust = rm >= 5 ? (mn ? 'MAN' : 'ZONE') : null;      /* v1.01: 5+ yd open: his man lost him, or the zone let him go */
        const cmp = mn || defs.concat(rushers).reduce(function (a, q) { return !a || dist(q, r) < dist(a, r) ? q : a; }, null); if (cmp && r.spd) thE.edge = r2(r.spd - (cmp.spdFull || 0));      /* v1.01: his speed over the man covering him (yd/s) */
      } }      /* v1.00 (SIM): for the pass note: how fast the QB was moving, the nearest rusher, and the target's room (nearest defender) at the throw */
    if (why && why.say && !batBy) thE.why = why.say;
    emit('THROW', thE);
    /* receivers and defenders break to the ball (DESIGN v1.7, v1.32) */
    function brk(list, mode) {
      let best = null, bd = 1e9; const alsoR = CT && CT.RALLY_R && list === defs ? CT.RALLY_R : C.BREAK_ALSO;      /* v0.82 (SIM): every cover man within RALLY_R yd of the spot rallies to the ball (after his own reaction; blind ones later), not only those within 4 yd */
      list.forEach(function (p) { const q = dist(p, land); if (q < bd) { bd = q; best = p; } });
      list.forEach(function (p) { const q = dist(p, land); if (p === best || q <= alsoR) {      /* v0.24 = phone v2.68: the nearest goes at any distance */
        if (mode === 'ball' && CT && p.side === 'def') { p.tb = state.t + catchReact(p, land, flight) + (CT.DEEPH ? CT.DEEPH.REACT * deepU(land.x) : 0); if (LNC && state.learn) p.tb = Math.max(state.t + 0.02, p.tb - LNC.BALL * learnW(recs.indexOf(thr.rec))); if (EY && p.cov && p.cov.type === 'zone' && Math.abs(p.lean || 0) > EY.LATE_FROM && Math.sign(p.lean) !== Math.sign(land.y - p.cov.zy - p.lean)) p.tb += EY.LATE * Math.min(1, Math.abs(p.lean) / EY.LEAN_DEEP); }      /* v0.53: he sees the throw (facing the QB) or reads the receiver (back to the QB) */
        else if (mode === 'ball' && p.cov && p.cov.type === 'man' && land.x - LOS >= C.MAN_BLIND_X) p.tb = state.t + C.MAN_BLIND;
        else if (mode === 'ball' && EY && p.cov && p.cov.type === 'zone' && Math.abs(p.lean || 0) > EY.LATE_FROM && Math.sign(p.lean) !== Math.sign(land.y - p.cov.zy - p.lean)) p.tb = state.t + EY.LATE * Math.min(1, Math.abs(p.lean) / EY.LEAN_DEEP);      /* v0.33: he was leaning with the QB's eyes the other way: he breaks late */
        else p.mode = mode; } });      /* v0.25 = phone v3.19: a man defender is blind to a deep throw for .45 s (he stays in cover) */
    }
    if (!ST0 || !thr.rec || batBy) brk(recs, 'ball');      /* v2.21 (owner, Dec 29: 'sometimes just throws to wrong receiver'): a teammate runs his own route on; before, everyone within 4 yd of the spot left his route and took the ball */
    if (ST0 && land.x < LOS + 2 && !batBy) screenEdge(land); else if (ST0) defs.forEach(function (d) { d.scrE = 0; });
    brk(defs, 'ball'); if (bl && !batBy) { const lt = BD.CATCH.BREAK.READ * Math.max(0, bl.fl - bl.base); if (lt > 0) defs.forEach(function (p) { if (p.tb > state.t) p.tb += lt; }); }      /* v2.18: the ball is out before the break: a defender reads it that much later */
    /* v0.2: "plus any within 4 yd" is ANY defender, so a rusher near the landing spot also breaks to the ball (RULES 4; DEFENSE: "all of them read p.dtrks") */
    rushers.forEach(function (d) { if (d.mode === 'rush' && dist(d, land) <= C.BREAK_ALSO && !(ST0 && LN && d.eng && !(d.lev >= LN.UP_L))) d.mode = 'ball'; });      /* #845: a man still held by his blocker stays held; before, he dropped the block and knocked down every screen thrown past him */
    if (thr.rec) thr.rec.mode = 'ball'; /* the target always goes for it */
    if (bl && !batBy && thr.rec) { thr.rec.brkAt = bl.at + BD.CATCH.BREAK.OUT; thr.brkOff = dist(land, at); } else if (thr.rec) thr.rec.brkAt = undefined;      /* v2.18: he runs his route until he is out of the break, then to the ball */
  }
  /* v1.39 (SIM, BODY.AUD) HOT ROUTE: before the snap, change one receiver's route ({t:'HOT', i: target number 0-4, type: a route, or none = the next in HOT.LIST,
     the last of which is his own route again}). An action, so films keep it. A route a motion gave him (jet, orbit) can be changed too. */
  function hotRoute(a) {
    const H = C.BODY && C.BODY.AUD && C.BODY.AUD.ON ? C.BODY.AUD.HOT : null, r = recs[a.i]; if (!H || !r || r.pos === 'RB' && r.mode === 'pblock') return;
    state.hot = state.hot || {}; const cur = state.hot[r.role] || null, L = H.LIST.concat(['OWN']);
    const type = a.type || L[(L.indexOf(cur || 'OWN') + 1) % L.length];
    if (type === 'OWN') { if (r.hot0) { setPts(r, r.hot0.rt, r.hot0.type); r.mode = r.hot0.mode; } delete state.hot[r.role]; }
    else { if (!r.hot0) r.hot0 = { rt: { pts: r.route ? r.route.slice() : [{ x: r.x, y: r.y }, { x: r.x, y: r.y }], cont: r.cont }, type: r.rtype, mode: r.mode };
      setRoute(r, [type, H.DEPTH[type] || 8, 0]); if (r.mode === 'block' || r.mode === 'pblock' || r.mode === 'idle') r.mode = 'route'; state.hot[r.role] = type; }
    emit('HOT', { role: r.role, route: state.hot[r.role] || 'OWN' });
  }
  function act(a) {
    if (a.t === 'DCTL' || a.t === 'DMOVE' || a.t === 'DSWITCH' || a.t === 'DSPOT') return ctlAct(a);      /* v1.03: PLAY DEFENSE (the lab's YOU PLAY = DEFENSE): the human's defender */
    if (isRun) {                       /* v0.9: a run play only takes SNAP, STEER and JUKE */
      if (a.t === 'SNAP' && state.phase === 'pre') snapRun();
      else if (a.t === 'JUKE' && state.read && state.read.kept === null) { if (state.t >= 0.2) { state.read.want = true; state.read.auto = false; } }      /* #843 (owner, Dec 30: 'could the keep button be a'): until the ball is given or kept, A, Space and a tap on the big button, which are the juke otherwise, mean KEEP; not in the first .2 s, so a double press on the snap keeps nothing */
      else if ((a.t === 'KEEP' || a.t === 'GIVE') && state.read && state.read.kept === null) { state.read.want = a.t === 'KEEP'; state.read.auto = false; }      /* #803 */
      else if (a.t === 'STEER') { const m = Math.hypot(a.x, a.y); steer = m > 1 ? { x: a.x / m, y: a.y / m } : { x: a.x || 0, y: a.y || 0 }; if (state.yac && m > 0.25) yacMan = true; }
      else if (a.t === 'JUKE' && a.hole && state.holes && carrier !== QB && (!carrier || carrier.x < LOS - HOLE.LINE)) { if (state.holes.open) { state.holeTo = a.hole; emit('HOLE', { side: a.hole, word: state.holes[a.hole].word }); } }      /* #856: X and B; a second press before the line does nothing */
      else if (a.t === 'JUKE' && a.hole && state.holeOk && !state.moveOk) return;      /* #856: past the line X and B are STIFF ARM and SPIN only where the page asked for those (movesOk) */
      else if (a.t === 'JUKE') { if (state.yac) yacMan = true; doJuke(a); }
      return;
    }
    if (state.trick && !state.trick.done && state.phase === 'live') { if (a.t === 'THROW' || a.t === 'THROW_AT') qbm.pend = a; return; }      /* v1.94: the QB has no ball to throw yet: it goes as soon as he has it back */
    if (state.pa && state.phase === 'live' && state.t < state.pa.free && (a.t === 'THROW' || a.t === 'THROW_AT')) { qbm.pend = a; return; }      /* v1.95: his hands are busy with the fake: the throw goes when they are free */
    if ((a.t === 'THROW' || a.t === 'THROW_AT') && state.t < qbm.pumpT) { qbm.pend = a; return; }      /* v0.33: a throw during a pump fake goes as soon as the pump is over */
    if (a.t === 'HOT' && state.phase === 'pre') { hotRoute(a); return; }
    if (a.t === 'SNAP' && state.phase === 'pre') snap();
    else if (a.t === 'THROW') throwIt(a);
    else if (a.t === 'THROW_AT') throwAt(a);
    else if (a.t === 'QBMOVE') { const m = Math.hypot(a.x, a.y); qbm.mv = m > 1 ? { x: a.x / m, y: a.y / m } : { x: a.x || 0, y: a.y || 0 }; if (state.yac && carrier === QB) { steer = qbm.mv; if (m > 0.25) yacMan = true; } }      /* v0.33: the left stick moves the QB */
    else if (a.t === 'LOOK') { if (state.ball.state === 'held') { const tg = a.target === null || a.target === undefined || !recs[a.target] ? null : a.target; if (tg !== qbm.look) { qbm.look = tg; qbm.lookT0 = state.t; state.qb.look = tg; } } }      /* v0.33: holding a receiver's button = the QB stares at him */
    else if (a.t === 'PUMP') doPump(a.target);
    else if (a.t === 'QBJUKE') qbJuke(a);
    else if (a.t === 'LOOKDIR') { if (state.ball.state === 'held') { const m = Math.hypot(a.x, a.y) || 1; let best = null, bc = 0.5; recs.forEach(function (r, i) { if (r.rtype === 'BLOCK') return; const dx = r.x - QB.x, dy = r.y - QB.y, dd = Math.hypot(dx, dy) || 1, c = (dx * a.x + dy * a.y) / (dd * m); if (c > bc) { bc = c; best = i; } }); if (best !== null && best !== qbm.look) { qbm.look = best; qbm.lookT0 = state.t; state.qb.look = best; } } }      /* v0.34: the right stick points his eyes at the receiver most in that direction */
    else if (a.t === 'STEER' && state.yac) { const m = Math.hypot(a.x, a.y); steer = m > 1 ? { x: a.x / m, y: a.y / m } : { x: a.x || 0, y: a.y || 0 }; if (m > 0.25) yacMan = true; }      /* v0.29: after a catch you steer the catcher */
    else if (a.t === 'JUKE' && state.yac) { yacMan = true; doJuke(a); }
    else if (a.t === 'GRAB') doGrab();
  }

  /* ---------- movement ---------- */
  /* ---------- v0.28 STAGE 1, THE BODY MODEL (SIM only; C.BODY is not set in ARCADE, which moves exactly as before) ----------
     A player has a speed and a heading. He gains speed at his acceleration (faster off the mark, less near top speed), brakes at BRAKE,
     turns at most TURN_W0 * TURN_V / (TURN_V + speed) radians a second (quick when slow, wide when fast), and brakes into a sharp turn.
     Acceleration comes from his speed rating (WR / TE spd, RB run, OL blk, defenders def, QB 5) and his position. */
  const BD = C.BODY || null; let stepNo = 0;
  const RHOLD = BD && BD.DROP && BD.DROP.RUSH_HOLD !== undefined ? BD.DROP.RUSH_HOLD : C.RUSH_HOLD;      /* v0.68 (SIM) */
  const CATCH_H = 1.2;      /* v0.30: chest height in yards, where a thrown ball ends its flight (drawing only) */
  function bodyRt(p) { const r = p.rt || {}; return p.pos === 'RB' ? r.run : (p.pos === 'WR' || p.pos === 'TE') ? r.spd : p.pos === 'OL' ? r.blk : (p.pos === 'DL' || p.pos === 'LB' || p.pos === 'DB') ? r.def : 5; }
  function accOf(p) { if (p.bA === undefined) { const rr = bodyRt(p); p.bA = (BD.A0 + BD.A_PER * ((rr === undefined ? 5 : rr) - 5)) * (BD.POS[p.pos] || 1); } return p.bA; }
  /* v0.64 (SIM) BODIES: each player's own height and weight, drawn from his id (not the play's random numbers: the same man is the same size every game).
     ht = height (yd), wt = weight (lb), reach = standing reach (yd), top = reach + his jump (yd): the highest a ball can be and still be his. */
  /* v0.64 (SIM): the new rules (the ball's height, the lane) draw from their own stream, seeded from the play's seed, so the play's other random numbers stay
     exactly where they were: before-and-after measurements stay paired. */
  const rngH = BD && BD.SIZE ? mulberry32((((o.rng && o.rng.seed) || 0) ^ 0x5bd1e995) >>> 0) : null;
  function hash01(s, k) { let h = (2166136261 ^ k) >>> 0; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15; return ((h >>> 0) + 0.5) / 4294967296; }
  function gzOf(s, k) { return Math.sqrt(-2 * Math.log(hash01(s, k))) * Math.cos(2 * Math.PI * hash01(s, k + 7)); }
  function bodyOf(p) {
    const S = BD.SIZE, t = S[p.pos] || S.WR, id = String(p.id || p.nm || p.role), zh = clamp(gzOf(id, 1), -2.2, 2.2), zw = clamp(0.6 * zh + 0.8 * gzOf(id, 2), -2.2, 2.2);
    p.ht = r2((t[0] + t[1] * zh) / 36); p.wt = Math.round(t[2] + t[3] * zw); p.reach = r2(p.ht * S.RCH); p.top = r2(p.reach + (S.JUMP[p.pos] || 30) / 36);
    const r = p.rt || {}, b = function (k) { return r[k] !== undefined ? r[k] : 5; };      /* v0.64 abilities: each starts from today's rating (nothing reads them yet: steps 2-6 will) */
    p.ab = p.pos === 'QB' ? { arm: b('arm'), acc: b('acc'), accMove: b('acc'), spd: b('spd'), pocket: b('acc'), decide: b('acc') }
      : p.pos === 'RB' ? { spd: b('run'), vision: b('run'), elusive: b('run'), power: b('run'), hands: b('run'), passBlk: b('run') }
      : p.pos === 'WR' || p.pos === 'TE' ? { spd: b('spd'), route: b('cat'), hands: b('cat'), blk: p.pos === 'TE' ? b('cat') : 3 }
      : p.pos === 'OL' ? { passBlk: b('blk'), runBlk: b('blk'), str: b('blk'), agil: b('blk') }
      : p.pos === 'DL' ? { speedRush: b('def'), powerRush: b('def'), runStop: b('def'), str: b('def') }
      : p.pos === 'LB' ? { cover: b('def'), runFit: b('def'), spd: b('def'), tackle: b('def'), blitz: b('def') }
      : p.pos === 'DB' ? { cover: b('def'), ball: b('def'), spd: b('def'), tackle: b('def') } : {};
  }
  /* v0.64 (SIM) DEPTH: a team's backups, generated from its id (the league data has starters only). A backup is DEPTH.DROP below his starters' average. */
  const BK_NM = ['J. ALDEN', 'T. BROOKS', 'M. CRANE', 'D. ELLIS', 'K. FORD', 'R. GAINES', 'L. HOLT', 'C. IVES', 'B. JUDD', 'S. KNOX', 'P. LANE', 'A. MOSS', 'W. NOLL', 'E. ORR', 'G. PIKE', 'N. QUINN'];
  function backupsOf(team, k) {
    const n = BD && BD.DEPTH ? BD.DEPTH[k] || 0 : 0, st = startersOf(team, k), out = [];
    for (let i = 0; i < n; i++) {
      const rt = {}; st.forEach(function (q) { Object.keys(q.rt || {}).forEach(function (key) { rt[key] = (rt[key] || 0) + q.rt[key] / st.length; }); });
      const dr = BD.DEPTH.DROP[k] || [0.5]; Object.keys(rt).forEach(function (key) { rt[key] = Math.round(Math.max(1, rt[key] - dr[Math.min(i, dr.length - 1)]) * 10) / 10; });
      const id = team.id + '-' + k + (st.length + i + 1);
      out.push({ id: id, nm: BK_NM[Math.floor(hash01(id, 3) * BK_NM.length)], ps: k, sl: st.length + i, rt: rt, st: 0, backup: true });
    }
    return out;
  }
  function bodySync(p) { const v = Math.hypot(p.vx || 0, p.vy || 0); if (p.bk !== stepNo - 1 && p.bk !== stepNo) p.bv = v; if (v > 0.3) p.bh = Math.atan2(p.vy, p.vx); else if (p.bh === undefined) p.bh = 0; p.bk = stepNo; }      /* v0.31: the heading always follows how he is really moving (a route, a run), so the turn starts from the right direction */
  /* v2.21 (#705; owner, Dec 29: 'there was an unnatural pause found for the receiver starts. was that fixed? the right way') THE START (C.START; missing = as before): nobody on offense waits. From the snap the push builds up over RAMP s
     (lean, first step, then speed) and that is all: no dead stop, no clock. The defense reacts to the snap: each man stands DT[0] to DT[0] + DT[1] s (his own), then the same build-up. Q = the one open number: how much quicker than real everybody builds up speed, offense and defense alike */
  const ST0 = C.START || null, OUT = ST0 ? ST0.OUT : 0;      /* OUT: how far a man without the ball may run off the field */
  function startOf(p) { if (p.st0 === undefined) p.st0 = p.side === 'def' ? p.mode === 'rush' || p.mode === 'qbchase' ? ST0.RUSH : ST0.DT[0] + ST0.DT[1] * hash01(String(p.id), 61) : 0; return p.st0; }
  function lineMan(p) { return p.pos === 'OL' || p.side === 'def' && (p.mode === 'rush' || p.mode === 'qbchase' || p.mode === 'wait' || p.mode === 'blocked'); }      /* the quick start (Q) is for the men who run routes, carry the ball and cover; the two lines keep the natural one, or the rush gets to the QB sooner (CHECK, #736). On a RUN everybody is quick: with slow blockers against quick linebackers a toss gained 1.8 yd, now 4.1 */
  function startK(p, v, dt) {      /* the push, 0 to 1: from a stand it builds up over RAMP s (at the snap, breaking on a ball, after a stop); a man already moving (after a cut) has it at once */
    if (!ST0) return 1; if (p.psN === undefined || stepNo - p.psN > 2) p.psh = Math.max(p.psh !== undefined && stepNo - p.psN < 6 ? p.psh : 0, Math.min(1, v / ST0.V)); p.psN = stepNo;
    const li = lineMan(p); p.psh = Math.min(1, p.psh + dt / (li && !(p.side === 'off' && (zoneRun() || isRun && C.START && runId === 'dive')) ? 0.4 : ST0.RAMP)); return (li && !isRun ? 1 : ST0.Q) * ST0.K * p.psh;
  }
  function bodyGain(p, v, top, dt) { return Math.min(top, v + startK(p, v, dt) * accOf(p) * Math.max(0.15, 1 - BD.A_K * v / Math.max(1, top)) * dt); }      /* the acceleration falls off near top speed */
  function bodyMove(p, tx, ty, spd, dt, through) {
    bodySync(p);
    if (p.ped !== undefined && p.ped < 50 && tx > p.x - 0.01) { const v = Math.min(Math.max(p.ped, 0.3), Math.max(0, 108 - p.x) * 2), l = clamp((ty - p.y) * 2, -spd, spd); tx = p.x + v; ty = p.y + l; spd = Math.min(spd, Math.hypot(v, l)); through = true; }      /* v1.96 (BODY.PEDAL): back at his pedal's speed, across as he needs */
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
    if (d < BD.ARRIVE && !through) { const s = Math.min(d, Math.max(p.bv, 1) * dt); if (d > 1e-6) { p.x += dx / d * s; p.y += dy / d * s; } p.bv = s / dt; p.vx = d > 1e-6 ? dx / d * p.bv : 0; p.vy = d > 1e-6 ? dy / d * p.bv : 0; return; }
    const th = Math.atan2(dy, dx); let df = th - p.bh; while (df > Math.PI) df -= 2 * Math.PI; while (df < -Math.PI) df += 2 * Math.PI;
    const pl = BD.PLANT && p.side === 'def' && p.mode === 'cover' && Math.abs(df) > BD.PLANT.ANG && !(LBC && p.pos === 'LB' && p.cov && p.cov.type === 'man');      /* v1.23 (SIM, BODY.PLANT): a cover man reversing (target behind him) plants and drives: he brakes at PLANT.BRAKE and can turn at up to PLANT.PIVOT yd/s, a DB's footwork, not a runner rounding a turn */
    if (p.bv < (pl ? BD.PLANT.PIVOT : BD.PIVOT)) p.bh = th;      /* nearly stopped: he can face anywhere */
    else { const w = BD.TURN_W0 * BD.TURN_V / (BD.TURN_V + p.bv) * dt * (LBC && p.pos === 'LB' && p.mode === 'cover' && p.cov && p.cov.type === 'man' ? LBC.TURN : 1); p.bh += clamp(df, -w, w); }
    let want = through ? spd : Math.min(spd, Math.sqrt(2 * BD.BRAKE * d));      /* do not run past a spot (a moving target is chased at full speed) */
    if (Math.abs(df) > BD.CUT_FROM) want = Math.min(want, spd * Math.max(BD.CUT_MIN, Math.cos(df)));      /* brake into a sharp turn */
    p.bv = want > p.bv ? bodyGain(p, p.bv, want, dt) : Math.max(want, p.bv - (pl ? BD.PLANT.BRAKE : BD.BRAKE) * dt);
    p.vx = Math.cos(p.bh) * p.bv; p.vy = Math.sin(p.bh) * p.bv; p.x += p.vx * dt; p.y += p.vy * dt; p.facing = p.bh;
  }
  /* a route: the receiver runs the drawn path, but his speed along it follows the body: he builds up from the snap and slows into each break
     (to CUT_K of top speed per radian of the turn, never under CUT_MIN), then builds up again: a sharp break costs a step, a rounded one less */
  function relOf(r) {      /* v1.54 (SIM, BODY.REL; NFL tracking): a receiver's release off the line: he leaves REL.DELAY s after the snap (+ up to DELAY_RND, fixed for him), and builds speed at ACC_K x his acceleration */
    const RL = BD && BD.REL && BD.REL.ON ? BD.REL : null; if (!RL) return null;
    if (r.relD === undefined) r.relD = RL.DELAY + RL.DELAY_RND * hash01(String(r.id), 77);
    return RL;
  }
  function routeSpeed(r, dt) {
    const RL = relOf(r); if (RL && !ST0 && state.t < r.relD) { bodySync(r); r.bv = 0; return 0; }
    bodySync(r); let want = r.spd; if (r.jamUntil && state.t < r.jamUntil) want = r.spd * CV.JAM_K;      /* v0.37: jammed at the line */
    if (r.cor) for (let i = 0; i < r.cor.length; i++) { const c = r.cor[i], ahead = c.at - r.dist; if (ahead < -0.05) continue; want = Math.min(want, Math.sqrt(c.v * c.v + 2 * BD.BRAKE * Math.max(0, ahead))); if (ahead > 12) break; }
    r.bv = want > r.bv ? (RL ? Math.min(want, r.bv + (bodyGain(r, r.bv, want, dt) - r.bv) * (ST0 ? 1 : RL.ACC_K)) : bodyGain(r, r.bv, want, dt)) : Math.max(want, r.bv - BD.BRAKE * dt);
    return r.bv;
  }
  /* how far along his route he gets in T seconds (the same rules as routeSpeed, played forward on a copy; for the auto-lead) */
  function routeAhead(r, T) {
    let v = r.bk === stepNo || r.bk === stepNo - 1 ? r.bv : Math.hypot(r.vx || 0, r.vy || 0), d = r.dist, t = 0, ps = ST0 ? Math.max(r.psh || 0, Math.min(1, v / ST0.V)) : 1; const RL = relOf(r), h = 0.02, A = accOf(r) * (ST0 ? ST0.K : RL ? RL.ACC_K : 1);
    while (t < T) { const dt = Math.min(h, T - t); if (RL && !ST0 && state.t + t < r.relD) { t += dt; continue; } let want = r.spd;
      if (r.cor) for (let i = 0; i < r.cor.length; i++) { const c = r.cor[i], ahead = c.at - d; if (ahead < -0.05) continue; want = Math.min(want, Math.sqrt(c.v * c.v + 2 * BD.BRAKE * Math.max(0, ahead))); if (ahead > 12) break; }
      v = want > v ? Math.min(want, v + (ST0 ? ST0.Q * (ps = Math.min(1, ps + dt / ST0.RAMP)) : 1) * A * Math.max(0.15, 1 - BD.A_K * v / Math.max(1, want)) * dt) : Math.max(want, v - BD.BRAKE * dt);
      d += v * dt; t += dt; }
    return d - r.dist;
  }
  /* v0.28 body: where a pursuer at speed s meets a runner at (r, v) if both run straight (the earliest t with |r + v t - d| = s t), at most CAP seconds ahead.
     With momentum, aiming at the meeting point (an angle) is what lets a defender catch a runner instead of trailing him. */
  function interceptPt(d, r, s) {
    const px = r.x - d.x, py = r.y - d.y, vx = r.vx || 0, vy = r.vy || 0, a = vx * vx + vy * vy - s * s, b = 2 * (px * vx + py * vy), c = px * px + py * py;
    let t = -1;
    if (Math.abs(a) < 1e-6) { if (b < 0) t = -c / b; }
    else { const disc = b * b - 4 * a * c; if (disc >= 0) { const sq = Math.sqrt(disc), t1 = (-b - sq) / (2 * a), t2 = (-b + sq) / (2 * a); const tt = [t1, t2].filter(function (x) { return x > 0; }); if (tt.length) t = Math.min.apply(null, tt); } }
    if (t < 0) t = Math.min(BD.INT_CAP, Math.sqrt(c) / Math.max(1, s));      /* v0.32: he cannot catch him running straight: aim as far ahead as it takes to get there, not at the cap */
    t = Math.min(t, BD.INT_CAP);
    return { x: r.x + vx * t, y: r.y + vy * t, t: t };
  }
  /* v0.32 STAGE 2: PURSUIT, LEVERAGE AND CONTAIN (SIM: C.BODY.PURSUIT; ARCADE and Stage 1 without it chase as before).
     Every step the pursuers are ranked by how soon they can meet the runner. The first goes for the tackle. Each one after him aims a little
     deeper, between the runner and the goal line (DEPTH yd a rank, at most DEPTH_MAX), so a miss is not a touchdown; a linebacker comes
     inside-out (INSIDE yd toward the middle of the field), a deep safety comes down last (SAFE_DEPTH yd deeper until the runner is SAFE_NEAR away).
     On a run, the outermost front defender on each side and the corner on that side keep CONTAIN: while the runner is behind the line + CONT_X
     and on their side, they stay outside him and in front (CONT_OUT, CONT_AHEAD), turning him back inside instead of crashing on him. */
  let pPlan = -1;
  function pursuitPlan() {
    if (pPlan === stepNo) return; pPlan = stepNo; const r = carrier; if (!r) return;
    const list = rushers.concat(defs).filter(function (d) { return d.mode === 'pursue' && !(state.t < d.stun); });
    list.forEach(function (d) { const q = interceptPt(d, r, d.spdFull); d.pq = q; });
    list.sort(function (a, b) { return a.pq.t - b.pq.t || dist(a, r) - dist(b, r); });
    list.forEach(function (d, i) { d.prank = i; });
  }
  /* #856 THE EDGE. The corner on the side the run goes to keeps his width: he is wider than the back by K of what is between them and by LEAD s of how fast the back runs outward. Before, he went for a spot 1 yd outside the back wherever the back was, ran into the middle at the snap and was blocked there */
  const CORNER = { OUT: 10, DEEP: 11 };      /* yards from the middle, yards deep */
  /* #863 a man with the edge, blocked from the inside, has his outside arm free: when the runner heads outside of him, past them both, the block can't hold him. Before, the back ran by 2 yd outside while the receiver held the corner there */
  const EDGE = { RATE: 6, NEAR: 6.5, AHEAD: 0.4, SIDE: 0.5 };      /* leverage a second, yards, seconds, yards */
  function edgeFree(d, b, r) { const c = d.cside || (d.pos !== 'DL' && Math.abs(d.y - MID) > 6 ? Math.sign(d.y - MID) : 0); return !!c && (b.y - d.y) * c < EDGE.SIDE && dist(d, r) < EDGE.NEAR && r.x < d.x + 1 && (r.y + (r.vy || 0) * EDGE.AHEAD - d.y) * c > -1 && (r.vy || 0) * c > 2; }
  const LBC = C.START ? { TAU: 0.12, TURN: 0.75 } : null;
  const SCR = { T: 0.3, LEAD: 0.4, K: 0.5, IN: 6 };
  const FORCE = { K: 0.8, LEAD: 0.3, X: 1 };
  function containAim(d, r, P) {
    if (d.sam && isRun && d.cside === d.sam && r.x < LOS + P.CONT_X && (r.y - MID) * d.sam > 1.5) {      /* #865: he starts on the line, right beside the play: he stays just outside of the runner and closes in, he doesn't run to the sideline */
      const g = dist(d, r); if (g < P.CONT_HIT || d.sam * (d.y - r.y) < -0.3) return null;
      return { x: Math.max(r.x + P.CONT_AHEAD, LOS - 1), y: clamp(r.y + d.sam * (Math.max(P.CONT_OUT, 0.3 * g) + 0.3 * Math.max(0, (r.vy || 0) * d.sam)), 1, FW - 1) };
    }
    if (!d.cside || !isRun && !d.scrE || r.x > LOS + P.CONT_X + (d.scrE ? 1 : 0)) return null;
    if (C.START && (d.scrE || d.pos === 'DB' && !d.deep && d.cside === (Math.sign(runPl.hole[1]) || -1))) {
      const out = Math.max(0, (r.vy || 0) * d.cside), gap = dist(d, r); if ((r.y - MID) * d.cside < -1.5 || gap < P.CONT_HIT || d.cside * (d.y - r.y) < -0.3) return null;
      return { x: Math.max(r.x + P.CONT_AHEAD, LOS + FORCE.X), y: clamp(r.y + d.cside * (Math.max(P.CONT_OUT, FORCE.K * gap) + FORCE.LEAD * out), 1, FW - 1) };
    }
    if (Math.sign(r.y - MID) !== d.cside && Math.abs(r.y - MID) > 1.5) return null;      /* the play is going the other way */
    if (d.cside * (d.y - r.y) < -0.3) return null;      /* the runner is already outside him: chase */
    if (dist(d, r) < P.CONT_HIT) return null;           /* close enough: make the tackle */
    return { x: Math.max(r.x + P.CONT_AHEAD, LOS + 0.5), y: r.y + d.cside * P.CONT_OUT };
  }
  function pursue(d, r, spd, dt, lead) {
    if (!BD) return moveToward(d, r.x + r.vx * lead, r.y + r.vy * lead, spd, dt);
    const P = BD.PURSUIT;
    if (!P) { const q = interceptPt(d, r, spd); return bodyMove(d, q.x, q.y, spd, dt, true); }
    pursuitPlan();
    if (d.scrE && r.x <= LOS + P.CONT_X + 1 && dist(d, r) > P.CONT_HIT && d.scrE * (d.y - r.y) > -6) return bodyMove(d, Math.max(LOS + 1, r.x + P.CONT_AHEAD + Math.max(0, r.vx || 0) * SCR.LEAD), clamp(r.y + d.scrE * Math.max(P.CONT_OUT, SCR.K * dist(d, r)), 1, FW - 1), spd, dt, true);      /* he stays in front of him too, not only outside */
    const c = containAim(d, r, P); if (c) return bodyMove(d, c.x, c.y, spd, dt, true);
    const q = d.pq || interceptPt(d, r, spd), rk = d.prank || 0; let ax = q.x, ay = q.y;
    const FL = P.FILL; if (FL && (FL.ON || fillPlan) && isRun && d.deep && d.fill === undefined && r.x >= LOS - FL.DECLARE) {      /* v1.33 (SIM, PURSUIT.FILL): the run has declared: a deep defender decides once to FILL (come down hard at the runner, no staying back) or STAY over the top as the last line (as before) */
      let nf = 0, nb = 0; rushers.concat(defs).forEach(function (o) { if (o !== d && o.mode === 'pursue' && o.x < d.x && Math.abs(o.y - r.y) < 6 && !(o.eng || o.bl)) nf++; }); recs.concat(ols).forEach(function (o) { if (o !== r && o.x > r.x - 1 && o.x < r.x + 6 && Math.abs(o.y - r.y) < 4) nb++; });
      const f = { dd: dist(d, r), dx: d.x - r.x, dy: Math.abs(d.y - r.y), rx: r.x - LOS, rv: Math.hypot(r.vx || 0, r.vy || 0), nf: nf, nb: nb, def: (d.rt && d.rt.def) || 5, t: state.t };
      if (fillPlan) { d.fill = fillN === 0 ? !!fillPlan.val : false; if (fillN === 0) emit('FILLOPP', { def: d.id, f: f }); fillN++; }
      else { const W = FL.W, x = [1, f.dd / 10, f.dy / 10, f.rx / 5, f.rv / 5, f.nf, f.nb, (f.def - 5) / 2]; let z = 0; for (let i = 0; i < W.length; i++) z += W[i] * x[i]; z += FL.NOISE * Math.max(0.3, 1 - FL.NOISE_DEF * (f.def - 5)) * gH0(); d.fill = z > 0; }
      if (d.fill) emit('FILL', { def: d.id });
    }
    if (d.fill) return bodyMove(d, q.x, q.y, spd, dt, true);
    if (P.YAC_FIT && !isRun && d.x > r.x + 0.5) { ax = Math.max(q.x, r.x) + P.YAC_FIT; return bodyMove(d, ax, ay, spd, dt, true); }      /* v1.22 (SIM, PURSUIT.YAC_FIT): after a CATCH a defender in front of the receiver (between him and the goal line) comes up and fits him at the meeting point, staying YAC_FIT yd on the goal-line side of it: no pursuit-lane depth and no deep-man waiting (those are for runs, where the defense has to keep leverage on a back with blockers) */
    if (rk > 0) {
      ax += Math.min(P.DEPTH_MAX, P.DEPTH * rk);
      if (d.pos === 'LB') ay += clamp(MID - ay, -P.INSIDE, P.INSIDE);
      if (d.deep && dist(d, r) > P.SAFE_NEAR) ax += P.SAFE_DEPTH;
      if (ax < r.x) ax = r.x;      /* never aim behind the runner */
    }
    return bodyMove(d, ax, ay, spd, dt, true);
  }
  /* v0.28: chase() = moveToward for a MOVING target (a runner, a receiver, a defender to block): the body model does not brake to stop at it */
  function chase(p, tx, ty, spd, dt) { if (BD) return bodyMove(p, tx, ty, spd, dt, true); return moveToward(p, tx, ty, spd, dt); }
  function moveToward(p, tx, ty, spd, dt, raw) {
    if (BD && !raw) return bodyMove(p, tx, ty, spd, dt);
    const dx = tx - p.x, dy = ty - p.y, d = Math.hypot(dx, dy);
    if (d < 1e-6) { p.vx = 0; p.vy = 0; return; }
    const s = Math.min(spd * dt, d);
    p.x += dx / d * s; p.y += dy / d * s; p.vx = dx / d * s / dt; p.vy = dy / d * s / dt; p.facing = Math.atan2(dy, dx);
  }
  function stand(p) { p.vx = 0; p.vy = 0; }
  /* v0.28 body: after a missed tackle he stumbles on in the same direction, slowing (STUN_BRAKE), instead of stopping dead; ARCADE: he stands */
  function stunStep(p, dt) { if (!BD) return stand(p); bodySync(p); p.bv = Math.max(0, p.bv - BD.STUN_BRAKE * dt); p.vx = Math.cos(p.bh) * p.bv; p.vy = Math.sin(p.bh) * p.bv; p.x += p.vx * dt; p.y += p.vy * dt; }

  /* ---------- v0.41 STAGE 5: THE OFFENSE'S SMARTS (SIM; BD.SMART) ----------
     SETTLE: a receiver whose route ends in a stop (hitch, curl, comeback) keeps working once he is there: he slides across, up to SET_MAX yd,
       away from the defenders around him (zone: into the window between them; man: away from his man).
     SCRAMBLE DRILL: once the QB is out of the pocket every receiver plays off him: a deep man (12+ yd) goes deep on the QB's side (from the far
       side he drifts across deep), a short man works toward the sideline the QB is heading for, ahead of him, and a crosser already heading
       that way keeps going. The QB's auto-lead then leads them along their new path.
     CHIP: on a pass play the RB first chips the edge rusher on his side (he hits him, the rusher loses CHIP_ADD s), then runs his route from there.
     COMBO (runs): a lineman whose man is a linebacker first doubles the down lineman next to him for COMBO_T s (that block holds COMBO_ADD s
       longer), then climbs to his linebacker. */
  function smartRec(r, dt) {
    const K = SM;
    if (r.chip) return chipStep(r, dt);
    if (!state.scrDrill && qbm && qbm.loose && state.ball.state === 'held' && !(state.qb.roll && BD && BD.ROLL && BD.ROLL.NO_DRILL) && qbm.y0 !== null && Math.abs(QB.y - qbm.y0) >= K.SCR_Y && Math.abs(QB.vy || 0) >= K.SCR_VY) state.scrDrill = true;      /* v0.42: only a real scramble (5+ yd off his spot, still running sideways) starts the drill */
    if (state.scrDrill && state.ball.state === 'held' && r.rtype !== 'BLOCK' && (ST0 ? r.scr || r.dist >= r.total - 0.05 : !K.DRILL_END || r.scr || !r.cont && r.dist >= r.total)) {      /* v2.19 (SMART.DRILL_END; ARCADE): only a man who has finished his route and stopped works to get open; the others keep running theirs */
      const side = Math.sign(QB.y - qbm.y0) || 1;
      if (!r.scr) { const v = Math.hypot(r.vx || 0, r.vy || 0) || 1; r.scr = { side: side, deep: r.x - LOS >= K.SCR_DEEP, keep: r.cont && r.dist < r.total + 30 && (r.vy || 0) * side >= -0.3 * v }; emit('SCRAMBLE_DRILL', { rec: r.id, keep: r.scr.keep }); }
      const S = r.scr; S.side = side;
      if (S.keep) return false;      /* v0.42: a man whose route already runs upfield or toward the QB's side keeps it; only stopped routes and routes heading away break off */
      let tx, ty;
      if (S.deep) { const mine = Math.sign(r.y - MID) === side; tx = r.x + 8; ty = mine ? r.y + side * 1 : r.y + side * 6; }
      else { tx = clamp(r.x, LOS + K.SCR_SHORT[0], LOS + K.SCR_SHORT[1]) + 1; ty = QB.y + side * K.SCR_W; }
      ty = clamp(ty, 2.5, FW - 2.5); tx = Math.min(tx, endX, BLX);
      if (BD) { bodySync(r); bodyMove(r, tx, ty, r.spd, dt, Math.hypot(tx - r.x, ty - r.y) > 1.5); } else moveToward(r, tx, ty, r.spd, dt);
      return true;
    }
    if (!r.cont && r.dist >= r.total && r.rtype !== 'BLOCK') {      /* settle in the window (v0.42: smaller, and only from SET_WAIT s after he gets there) */
      if (r.atSpot === undefined) r.atSpot = state.t; if (state.t - r.atSpot < K.SET_WAIT) return false;
      let push = 0; state.players.forEach(function (d) { if (d.side !== 'def') return; const q = dist(d, r); if (q > K.SET_R) return; const dy = r.y - d.y; push += (Math.sign(dy) || (r.y < MID ? 1 : -1)) * (K.SET_R - q) / K.SET_R; });
      const v = state.ball.state === 'air' ? 0 : clamp(push * K.SET_K, -K.SET_V, K.SET_V), o0 = r.oy || 0;      /* the ball is in the air: he holds his spot */
      r.oy = clamp(o0 + v * dt, -K.SET_MAX, K.SET_MAX); r.oyv = (r.oy - o0) / dt;
    }
    return false;
  }
  function chipStep(r, dt) {
    const c = r.chip, d = c.d, t = state.t;
    if (!c.hit && d.mode === 'rush') {
      const side = Math.sign(d.y - QB.y) || 1, tx = d.x - 0.7, ty = d.y - side * 0.6;
      chase(r, tx, ty, r.spd * 0.9, dt);
      if (dist(r, d) <= SM.CHIP_R) { c.hit = true; c.until = t + SM.CHIP_HOLD; d.tb += SM.CHIP_ADD; emit('CHIP', { rb: r.id, rusher: d.id }); }
      else if (t < SM.CHIP_MAX) return true;
    }
    if (c.hit && t < c.until) { stand(r); return true; }
    const dx = r.x - r.route[0].x, dy = r.y - r.route[0].y;      /* release: his route starts where he is */
    r.route = r.route.map(function (p) { return { x: p.x + dx, y: p.y + dy }; }); r.dist = 0; r.chip = null; r.bv = 0;
    return false;
  }
  function chipInit() {
    const rb = recs[4]; if (!rb || rb.rtype === 'BLOCK' || !PR) return;
    const side = Math.sign(rb.y0 - MID) || (rb.route && rb.route.length > 1 ? Math.sign(rb.route[rb.route.length - 1].y - MID) : 1) || 1;
    let best = null, bd = 1e9; rushers.forEach(function (d) { if (Math.abs(d.y0 - MID) <= PR.EDGE_Y || Math.sign(d.y0 - MID) !== side) return; const q = dist(d, rb); if (q < bd) { bd = q; best = d; } });
    const need = best && (rushers.length >= 5 || (best.bl && best.bl.pos === 'OL' && best.rt.def >= best.bl.rt.blk + SM.CHIP_EDGE));      /* he chips only when it is needed: a 5+ man rush, or an edge rusher clearly better than the tackle */
    if (need && bd < SM.CHIP_FROM) rb.chip = { d: best, hit: false, until: 0 };
  }
  /* v2.20 (ALIVE; ARCADE): a teammate has caught the ball: he stops running his route and goes with him, in his own lane, a little ahead (looks only: he blocks nobody) */
  /* #764 point 3: a wide man told to block on a pass goes to the DB over him and stands between him and the ball */
  function wideBlk(r, dt) {
    if (r.wb === undefined) { let b = null, bd = 12; defs.forEach(function (d) { const q = dist(d, r); if (d.pos === 'DB' && q < bd) { bd = q; b = d; } }); r.wb = b; }
    const d = r.wb; if (!d) { stand(r); return; } const to = state.ball.state === 'air' ? landSpot : QB, q = Math.hypot(to.x - d.x, to.y - d.y) || 1, tx = d.x + (to.x - d.x) / q * 1.3, ty = d.y + (to.y - d.y) / q * 1.3;
    if (Math.hypot(tx - r.x, ty - r.y) < 0.4) { stand(r); r.facing = Math.atan2(d.y - r.y, d.x - r.x); return; } chase(r, tx, ty, RC.BLK_SPD, dt);
  }
  /* #764 point 4: after a catch a teammate blocks one man, from the front only, .9 s (judgment) */
  function mateBlk(r, dt) {      /* true while he is busy with a man */
    let d = r.mb; if (d && r.mbT !== undefined) {
      if (ST0 && !isRun && d.scrE && carrier && edgeFree(d, r, carrier)) r.mbT = Math.min(r.mbT, state.t + 0.12);
      if (state.t >= r.mbT || d.mode !== 'blocked') { if (d.mode === 'blocked') d.mode = 'pursue'; r.mb = null; r.mbN = (r.mbN || 0) + 1; r.mbT = undefined; return false; }
      stand(d); stand(r); r.facing = Math.atan2(d.y - r.y, d.x - r.x); return true; }
    if ((r.mbN || 0) >= 1) return false; let bd = 9; d = null;
    defs.concat(rushers).forEach(function (e) { if (e.mode !== 'pursue' || state.t < e.stun || recs.some(function (o) { return o !== r && o.mb === e; })) return; const q = dist(e, r), c = dist(e, carrier); if (q > bd || c < 2) return;
      if ((r.x - e.x) * (carrier.x - e.x) + (r.y - e.y) * (carrier.y - e.y) <= 0 && q > 1) return; bd = q; d = e; });
    r.mb = d; if (!d) return false;
    if (dist(r, d) <= RC.ENGAGE) { d.mode = 'blocked'; d.bk = r; r.mbT = state.t + 0.9; stand(d); stand(r); emit('BLOCK', { blocker: r.id, defender: d.id }); return true; }
    const q = dist(d, carrier) || 1; chase(r, d.x + (carrier.x - d.x) / q * 1, d.y + (carrier.y - d.y) / q * 1, r.spd, dt); return true;
  }
  function mateStep(r, dt) {
    if (ST0 && mateBlk(r, dt)) return;
    const K = C.ALIVE, side = Math.sign(r.y - carrier.y) || 1, gap = Math.abs(r.y - carrier.y), tx = Math.min(carrier.x + K.MATE_X, C.FIELD_LEN - 2), ty = clamp(carrier.y + side * clamp(gap * 0.6, ST0 ? 6 : 4, 14), 2, FW - 2), q = Math.hypot(tx - r.x, ty - r.y);
    if (r.x > tx + 2) { chase(r, Math.max(tx, r.x - 3), ty, r.spd * 0.45, dt); return; } if (q < 1) { stunStep(r, dt); return; } chase(r, tx, ty, r.spd * K.MATE_K, dt);
  }
  function updReceivers(dt) {
    recs.forEach(function (r) {
      if (r === QB) { r.h.push({ x: r.x, y: r.y }); return; }      /* v2.02 (the halfback pass): the back is the passer: qbStep moves him */
      const brk = r.mode === 'ball' && thr && r === thr.rec && r.brkAt !== undefined && r.dist < r.brkAt && (thr.brkOff <= BD.CATCH.BREAK.OFF || state.t < thr.t0 + (CT.RREACT || 0));      /* v2.18 (#678) */
      if (ST0 && (r.mode === 'idle' || r.mode === 'route') && r.rtype === 'BLOCK' && r.pos === 'WR' && !isRun && !(state.yac && carrier)) { wideBlk(r, dt); r.h.push({ x: r.x, y: r.y }); return; }
      if (C.ALIVE && state.yac && carrier && r !== carrier && carrier !== QB && (ST0 && r.mode === 'idle' && !isRun || r.mode === 'route' || r.mode === 'ball' || r.mode === 'pblock') && !(state.trick && state.trick.id === 'hooklat')) { mateStep(r, dt); r.h.push({ x: r.x, y: r.y }); return; }
      if (r.mode === 'route' && SM && smartRec(r, dt)) { /* v0.41: moved by the Stage 5 rules */ }
      else if (r.mode === 'route' || brk) {
        r.dist += (BD ? routeSpeed(r, dt) : r.spd) * dt;
        const q = pathPos(r, r.dist); if (r.oy) q.y = clamp(q.y + r.oy, 1, FW - 1);
        const dx = q.x - r.x, dy = q.y - r.y;
        r.vx = dx / dt; r.vy = dy / dt; if (Math.hypot(dx, dy) > 1e-6) r.facing = Math.atan2(dy, dx);
        r.x = q.x; r.y = q.y;
      } else if (r.mode === 'ball' && CT && CT.THRU && thr && r === thr.rec && !thr.junk) {      /* v1.62 (BODY.CATCH.THRU; the v1.52 trial): the target runs through the catch: he times his run to be at the spot when the ball is (never slower than THRU x his speed) and aims THRU_PAST yd past it, so he doesn't pull up and wait there (NFL 2023: an IN, OUT or SLANT is caught at about 6 yd/s) */
        const RR = CT.RREACT && thr.aim0 && state.t < thr.t0 + Math.min(CT.RREACT, (CT.RREACT_K || 99) * thr.flight) ? thr.aim0 : landSpot;      /* v1.81 (CATCH.RREACT): he runs to where the ball was meant to go until he has read its flight */
        const T = Math.max(0.05, thr.t0 + thr.flight - state.t), dx = RR.x - r.x, dy = RR.y - r.y, D = Math.hypot(dx, dy);
        const ux = D > 0.05 ? dx / D : Math.cos(r.facing || 0), uy = D > 0.05 ? dy / D : Math.sin(r.facing || 0), sp = CT.GO && D > CT.GO.NEAR ? r.spd * C.TRACK_MULT : Math.min(r.spd * C.TRACK_MULT, Math.max(D / T, r.spd * (CT.GO ? CT.GO.THRU : CT.THRU)));      /* v2.18 (#678, CATCH.GO; ARCADE): full speed until NEAR yd from the spot, then he settles under it */
        if (D > 0.05) r.thruU = { x: ux, y: uy }; const U = r.thruU || { x: ux, y: uy };
        moveToward(r, RR.x + U.x * CT.THRU_PAST, RR.y + U.y * CT.THRU_PAST, sp, dt);
      } else if (r.mode === 'ball') moveToward(r, landSpot.x, landSpot.y, r.spd * C.TRACK_MULT, dt);
      else if (r.mode === 'idle') stand(r);
      r.h.push({ x: r.x, y: r.y });
    });
  }
  /* ---------- v0.38 STAGE 4: PASS PROTECTION (SIM; BD.PRO) ----------
     At the snap every rusher gets a blocker: the five linemen, plus a back or tight end kept in to block (a BLOCK route near the box).
     Each blocker takes the nearest free rusher across from him; a blocker left over doubles the nearest pair; a rusher left over is free at once.
     A blocked rusher comes at his blocker, then drives him back toward the QB (PUSH0 + PUSHK x (def - blk) yd/s, less when doubled), the blocker
     always between him and the QB. At his beat time (B0 + BK x (blk - def) + noise, + HELP when doubled) he sheds the block and is free;
     driven into the QB's lap (within COLLAPSE yd) he is free too. A free rusher chases the QB: a sack is a tackle (qbChase). There is no sack clock.
     The side that loses first is where the pocket caves in; stepping up or sliding away from it buys time. */
  /* ---------- v0.66 (SIM) LINE PLAY: step 3 of the realism plan ----------
     A blocked rusher and his blocker are a running contest. Each rusher picks a move: SPEED (around the edge or a quick swim: his quickness
     against the blocker's feet) or POWER (a bull rush: his weight and strength against the blocker's anchor). Leverage L starts even (0); each
     moment it moves toward the rusher by a drift (no block holds forever), by his edge in the move he is using, and by noise. At L = 1 he is past
     his man. A stalled rusher switches moves once (the counter). A bull rush drives the pocket back; a speed rush runs the arc. Doubled, the
     blockers' anchor and feet add up. Nothing is rolled at the snap: when he gets free comes out of the contest. */
  const LN = BD && BD.LINE ? BD.LINE : null;
  const RU = BD && BD.RUSH && BD.RUSH.ON ? BD.RUSH : null;      /* v1.49 (SIM) THE PUSHED POCKET (NFL Big Data Bowl 2023 tracking, claude/pixel-pigskin-pc-pass-rush-nfl-dec23.md): an engaged pair keeps moving toward the QB (BASE yd/s, by the contest), the inside anchor is FLOOR yd behind the line, each block starts with its own lean (LEV0 sd), a rusher who wins comes off it moving (BURST_IN) */
  function lineAb(p, k, fb) { const a = p.ab || {}; return a[k] !== undefined ? a[k] : fb; }
  function rushPow(d) { return (wtOf(d) / 290) * (1 + LN.K * (lineAb(d, 'powerRush', (d.rt && d.rt.def) || 5) - 5)); }
  function rushSpd(d) { return Math.sqrt(290 / wtOf(d)) * (1 + LN.K * (lineAb(d, 'speedRush', (d.rt && d.rt.def) || 5) - 5)); }
  function blkAnc(b) { return (wtOf(b) / 315) * (1 + LN.K * ((b.pos === 'OL' ? lineAb(b, 'str', b.rt.blk) : PR.BACK_BLK) - 5)); }
  function blkFeet(b) { return Math.sqrt(315 / wtOf(b)) * (1 + LN.K * ((b.pos === 'OL' ? lineAb(b, 'agil', b.rt.blk) : PR.BACK_BLK) - 5)); }
  function lineAdv(d, b, move) {
    const h = d.help ? LN.HELP * d.help : 0;
    return move === 'power' ? rushPow(d) - blkAnc(b) * (1 + h) : rushSpd(d) - blkFeet(b) * (1 + h);
  }
  function lookOf(LK) {      /* v1.50: the defense's personality: from its team, the same every game (JUDGMENT spread, set from the NFL 2023 team range: press share 1-29%, median cushion 2.5-8.2 yd, inside shade 3-31%) */
    const key = String((defT && (defT.nm || defT.id)) || 'D'); let h = 2166136261; for (let i = 0; i < key.length; i++) { h ^= key.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    const u = function (k) { h = Math.imul(h ^ (h >>> 15), 2246822507 + k) >>> 0; return (h % 10000) / 10000; };
    return { press: Math.exp(LK.TEAM.PRESS * (u(1) * 2 - 1)), cush: LK.TEAM.CUSH * (u(2) * 2 - 1), shade: LK.TEAM.SHADE * (u(3) * 2 - 1) };
  }
  function lookSet(LK) {
    const lsc = LIVE_BY_ID[state.live.scheme], id = state.live.scheme, P = lookOf(LK), GS = LK.GAMBLE && state.live.gamble > 1 ? Math.pow((Math.min(10, state.live.gamble) - 1) / 9, LK.GAMBLE.POW) : 0; state.look = { press: 0, off: 0, inside: 0, outside: 0 };
    defs.forEach(function (d) {
      if (d.pos !== 'DB' || !d.cov) return;
      const man = d.cov.type === 'man', r = man ? recs[d.cov.r] : null;
      let w = r; if (!man) { let bd = 99; recs.forEach(function (q) { if (q.pos !== 'WR') return; const dd = Math.hypot(q.x - d.x, q.y - d.y); if (dd < bd && Math.abs(q.y - MID) > LK.WIDE) { bd = dd; w = q; } }); if (bd > LK.NEAR) return; }
      if (!w || w.pos !== 'WR' || Math.abs(w.y - MID) <= LK.WIDE) return;      /* outside receivers only */
      const T = LK.T[id] || LK.T[man ? (lsc && lsc.hi === 2 ? 'man2' : 'man1') : 'zone'];
      const tq = state.live.tech, off = tq === 'off' && man; let pp = off ? 0 : T[0] * P.press * (tq === 'press' && man ? LK.CALL_PRESS : 1); const rest = 1 - T[0], k = (1 - Math.min(0.9, pp)) / (rest || 1);
      const q = [Math.min(0.9, pp), T[1] * k, T[2] * k, T[3] * k], x = rng();
      const out = Math.sign(w.y - MID) || 1, sx = rng(), si = T[4] * (1 + P.shade), so = T[6] * (1 - P.shade), sh = sx < si / (si + T[5] + so) ? -1 : sx < (si + T[5]) / (si + T[5] + so) ? 0 : 1;
      if (GS > 0) { lookGamble(LK.GAMBLE, d, w, P, T, q, x, sx, si, so, out, man, tq, GS); return; }
      if (x < q[0]) { d.x = d.x0 = LOS + CV.PRESS_X; d.press = true; state.look.press++; }
      else { const b = x < q[0] + q[1] ? 0 : x < q[0] + q[1] + q[2] ? 1 : 2, R = LK.CUSH[b], c = Math.max(R[0], R[0] + (R[1] - R[0]) * rng() + P.cush) + (off ? BD.TECH.OFF_ADD : 0); if (off && BD.TECH.OFF_OVER) d.offOver = BD.TECH.OFF_OVER; d.x = d.x0 = Math.max(LOS + 1, w.x + c); d.press = false; state.look.off++; }
      d.y = d.y0 = w.y + out * sh * LK.SHADE_Y; d.lookSh = sh; if (sh < 0) state.look.inside++; else if (sh > 0) state.look.outside++;
    });
  }
  /* v2.12 (#588, owner: DEFENSE GAMBLES 1 to 10; config.js BODY.LOOK.GAMBLE): how far each outside corner goes one way or the other. g = 0 (setting 1 or missing: never
     called) to 1 (setting 10). DEPTH: MID x g of the corners who would stand 2 to 8 yd off go right up on the receiver or OFF yd off instead, each by himself. SHADE: HEAD x g of
     the head-up ones pick a side, he stands farther over, and he keeps that side all play long (d.shG yd: man, thirds, quarters and cover 2 corners): the other side is open. */
  function lookGamble(G, d, w, P, T, q, x, sx, si, so, out, man, tq, g) {
    const k = 1 - G.MID * g, m1 = q[1] * k, m2 = q[2] * k, mv = 1 - q[0] - q[3] - m1 - m2, pr = tq === 'off' && man ? 0 : clamp(0.5 * P.press / (0.5 * P.press + 0.5), 0.3, 0.7) * (tq === 'press' && man ? 1.3 : 1), tight = q[0] + mv * pr;
    const u = rng(), hd = T[5] * (1 - G.HEAD * g), sd = 100 - hd, a = sd * si / ((si + so) || 1), v = sx * 100; let sh = v < a ? -1 : v < a + hd ? 0 : 1;
    const ft = state.live.corner;      /* test only (setup.def.corner { d, sh }): every corner the same look */
    if (ft) sh = ft.sh;
    if (ft ? ft.d === 'tight' : x < tight) { d.x = d.x0 = LOS + CV.PRESS_X; d.press = true; d.lookD = 'tight'; d.offOver = -G.TRAIL * g; state.look.press++; }
    else {
      const b = ft ? (ft.d === 'mid' ? 0 : 2) : x < tight + m1 ? 0 : x < tight + m1 + m2 ? 1 : 2, R = b === 2 ? [G.OFF[0] + G.OFF_G * g, G.OFF[1] + G.OFF_G * g] : BD.LOOK.CUSH[b], c = R[0] + (R[1] - R[0]) * u;
      d.press = false; d.lookD = b === 2 ? 'off' : 'mid'; state.look.off++; d.x = d.x0 = Math.max(LOS + 1, Math.min(w.x + c, Math.max(w.x + 2, C.FIELD_LEN - 10 + G.GOAL)));
      if (b === 2) d.offOver = Math.max(tq === 'off' && man && BD.TECH.OFF_OVER || 0, G.OVER * g);
    }
    d.lookSh = sh; d.shG = sh * out * G.LEAN * g; d.shGK = g; d.y = d.y0 = clamp(w.y + out * sh * (BD.LOOK.SHADE_Y + G.OVER_Y * g), 0.8, FW - 0.8);
    if (sh < 0) state.look.inside++; else if (sh > 0) state.look.outside++;
  }
  function lineInit(d) {
    d.tb = 99; d.lev = 0; d.ctr = false; d.engT = null;
    const edge = Math.abs(d.y0 - MID) > PR.EDGE_Y, ps = lineAdv(d, d.bl, 'speed') + (edge ? 0.1 : -0.05), pp = lineAdv(d, d.bl, 'power');
    d.move = ps + (rngH() - 0.5) * 0.2 >= pp ? 'speed' : 'power';      /* he goes with what works best against this man (an edge likes the speed rush) */
    if (RU && RU.LEV0) d.lev = Math.max(LN.L_MIN, RU.LEV0 * gH0());      /* v1.49: each block starts its own way (a good get-off, a bad set) */
  }
  function lineStep(d, b, edge, dt) {
    if (state.trick && !state.trick.done) { d.lev = Math.min(d.lev, BD.TRICK.LEV); return LN.PUSH * BD.TRICK.PUSH; }      /* v1.94: the rush plays the run until the ball is back */
    if (state.pa && state.t < BD.PLAYACT.LEV_T) d.lev = Math.min(d.lev, BD.PLAYACT.LEV + (ST0 && state.paB !== undefined ? 0.7 * Math.max(0, 1 - state.paB) : 0));      /* #858: a line that isn't fooled doesn't wait */      /* v1.95 */
    const t = state.t; if (d.engT === null) d.engT = t;
    const adv = lineAdv(d, b, d.move), g = Math.sqrt(-2 * Math.log(1 - rngH() * 0.999999)) * Math.cos(2 * Math.PI * rngH());
    d.lev = Math.max(LN.L_MIN, d.lev + ((edge ? LN.DRIFT_EDGE : LN.DRIFT) + LN.RATE * adv + (ST0 ? Math.min(ST0.WEAR.MAX, ST0.WEAR.K * Math.max(0, t - ST0.WEAR.T)) : 0)) * dt + LN.SIG * Math.sqrt(dt) * g);      /* v2.21 (owner, Dec 30: 'qb has too much time'): nobody holds a block forever: from WEAR.T s on it goes to the rusher, faster and faster */
    if (!d.ctr && t - d.engT >= LN.CTR_T && d.lev < LN.CTR_L) {      /* the counter */
      d.ctr = true; const other = d.move === 'speed' ? 'power' : 'speed', oa = lineAdv(d, b, other);
      if (oa > adv - 0.05) { d.move = other; d.lev += LN.CTR_J + LN.RATE * 0.3 * Math.max(0, oa); emit('COUNTER', { rusher: d.id, move: other }); }
    }
    if (d.lev >= 1) d.tb = t;      /* past him: proStep frees him (an edge once he is around) */
    if (d.move === 'power') return LN.PUSH * clamp(0.5 + LN.PUSH_K * (rushPow(d) - blkAnc(b)) + d.lev / 2, 0.05, 2);
    return LN.EDGE_V * clamp(0.6 + (rushSpd(d) - blkFeet(b)) + d.lev / 2, 0.2, 1.6) * (edge ? 1 : 0.5);
  }
  /* v2.21 (owner, Dec 30: 'he's turning to face backwards during the play/drop'): while he may throw he keeps his chest to the defense: straight back he backs up, to the side he opens his hips, the faster the more, never past sideways */
  function qbFace() { const a = Math.atan2(QB.vy, QB.vx), sp = Math.hypot(QB.vx, QB.vy), D = Math.PI / 180, m = Math.abs(a) / D; if (m > 150) return sp < 4 ? 0 : (QB.facing < 0 ? -1 : 1) * 95 * D; return Math.sign(a) * Math.min(m, 35 + 60 * clamp((sp - 1) / 3, 0, 1)) * D; }
  function runDrive(b) { const rt = b.brt !== undefined ? b.brt : (b.rt && b.rt.blk) || 4; return (wtOf(b) / 315) * (1 + LN.K * (rt - 5)); }
  function runAnchor(d) { const a = d.ab || {}, rt = a.runStop !== undefined ? a.runStop : a.runFit !== undefined ? a.runFit : (d.rt && d.rt.def) || 5; return (wtOf(d) / 290) * (1 + LN.K * (rt - 5)); }
  function runFit(b, d) { return LN.RATE * (blkFeet(b) - Math.sqrt(290 / wtOf(d)) * (1 + LN.K * (((d.rt && d.rt.def) || 5) - 5))) + LN.FIT_SIG * gH0(); }
  function gH0() { return Math.sqrt(-2 * Math.log(1 - rngH() * 0.999999)) * Math.cos(2 * Math.PI * rngH()); }
  function geoFit(b, d) {      /* v0.92 (SIM, RUNREAD.GEO): the block's start by its geometry at contact: a man on the far side of the blocker from the hole (a down block) starts DOWN_K a yd behind (at most DOWN_MAX yd); a blocker who came more than TRAVEL0 yd to get there (a long pull, a climb) arrives off-balance: the man starts TRAVEL_K a yd ahead */
    const G = LN && BD.RUNREAD && BD.RUNREAD.GEO; if (!G || !G.ON || !isRun || !runPl) return;
    const hy = MID + runPl.hole[1], sd = Math.sign(b.y - hy) || 1, off = (d.y - b.y) * sd;
    if (off > 0) d.rlev -= G.DOWN_K * Math.min(off, G.DOWN_MAX);
    const tr = Math.hypot(b.x - b.x0, b.y - b.y0); if (tr > G.TRAVEL0) d.rlev += G.TRAVEL_K * (tr - G.TRAVEL0);
  }
  function runContest(d, b, dt) {      /* v0.66: the defender works to get off the block; the blocker drives him */
    if (BD.RUNREAD && BD.RUNREAD.DRAW_SELL && runPl && runPl.drop && d.role.indexOf('DL') === 0 && state.t < (handT()) + BD.RUNREAD.DRAW_SELL) { d.rlev = Math.min(d.rlev, 0); d.pen = Math.max(d.pen, 0); return; }      /* v0.84 (SIM): the DRAW: the line pass-sets and lets the rushers come upfield; until just after the handoff a lineman is rushing the passer, not fighting to get off a run block (he does not shed and is not in the backfield's lane) */
    const adv = runAnchor(d) - runDrive(b);
    const db = C.START && d.dblT !== undefined && state.t - d.dblT < 0.05; if (db) d.rlev = Math.max(-1, Math.min(d.rlev, 0.2) - 2 * dt);      /* #802: two men on one drive him */
    if (C.START && carrier && state.ball.state === 'carried' && edgeFree(d, b, carrier)) d.rlev += EDGE.RATE * clamp(1 + 0.15 * diffK, 0.3, 1) * dt;      /* CHECK ROUNDS: at level 1 .4 of it, from level 5 up all of it: games there had become far too hard */
    d.rlev += ((C.START && b.pos !== 'WR' ? 0 : d.rdrift) + LN.RUN_RATE * adv) * dt + LN.RUN_SIG * Math.sqrt(dt) * gH0();
    if (d.rlev >= 1) d.until = state.t;      /* off the block */
    const goal = C.START ? -(LN.PUSH + (RU ? RU.BASE * (1 + RU.BASE_L) : 0)) * (C.START.RUN_WIN || 0.7) * d.rlev - LN.RUN_PUSH * adv + (db ? 2.5 : 0) : LN.RUN_PUSH * (-adv - d.rlev / 2);      /* v2.21 (#707, GRIDIRON CAUSES): a man who wins his run block moves at RUN_WIN of the speed of one who wins it on a pass */
    if (C.START) { if (d.pv === undefined) d.pv = goal; d.pv += clamp(goal - d.pv, -accOf(d) * dt, accOf(d) * dt); d.pen = clamp(d.pen + d.pv * dt, -LN.PEN_MAX, RC.PUSH_MAX); }
    else d.pen = clamp(d.pen + goal * dt, -LN.PEN_MAX, RC.PUSH_MAX);      /* + : driven back; - : into the backfield */
  }
  /* #864 THE LINE CALL: the men on the line take the rushers in order from left to right, so no two ever cross; as many as they can reach are taken, a blitzer is left to the back before a lineman and the outer one before the inner one, the miss across is least. Before, the center chose first, always the nearest man,
     and against four men the left guard had to cross behind him to the other tackle. GRIDIRON only */
  function lineMan0(b) { return b.pos === 'OL' || b.pos === 'TE' && b.x > LOS - 2; }
  const OUTB = 2.9;      /* a blitzer from this wide is the back's man, when there is a back to take him */
  function backCan() { const rb = recs[4]; return !!rb && rb.x < LOS && dist(rb, QB) <= PR.CHECK_REL && !state.trick && !recs.some(function (r) { return r.pos === 'WR' && r.rtype === 'BLOCK'; }); }
  function lineCall(bl, free) {
    const by = function (a, b) { return a.y - b.y; }, B = bl.filter(lineMan0).sort(by), out = backCan() ? free.filter(function (d) { return d.pos !== 'DL' && Math.abs(d.y - QB.y) >= OUTB; }).sort(function (a, b) { return Math.abs(b.y - QB.y) - Math.abs(a.y - QB.y); })[0] : null, D = free.filter(function (d) { return d !== out; }).sort(by), n = B.length, m = D.length, F = [], W = [];
    for (let i = 0; i <= n; i++) { F.push([]); W.push([]); for (let j = 0; j <= m; j++) {
      if (!i && !j) { F[i][j] = 0; W[i][j] = 0; continue; } let v = 1e9, w = 0;
      if (i && F[i - 1][j] < v) { v = F[i - 1][j]; w = 1; }
      if (j) { const q = F[i][j - 1] + 60 + (D[j - 1].pos === 'DL' ? 15 : 0) - Math.min(20, 2 * Math.abs(D[j - 1].y - QB.y)); if (q < v) { v = q; w = 2; } }
      if (i && j) { const c = Math.abs(B[i - 1].y - D[j - 1].y), q = F[i - 1][j - 1] + c * c * 0.3 + c; if (c <= (B[i - 1].pos === 'OL' ? HIT.SLIDE : PR.REACH) && q < v) { v = q; w = 3; } }
      F[i][j] = v; W[i][j] = w; } }
    for (let i = n, j = m; i || j;) { const w = W[i][j]; if (w === 3) { const b = B[i - 1], d = D[j - 1]; b.pr = d; d.bl = b; free.splice(free.indexOf(d), 1); if (b.pos === 'OL') b.man = d; i--; j--; } else if (w === 1) i--; else j--; }
  }
  function proInit() {
    laneInit(); ols.concat(recs).forEach(function (h) { h.pk = null; h.seeT = 0; h.trT = undefined; });
    const QBy = QB.y;
    const bl = ols.slice().concat(recs.filter(function (r) { return r.rtype === 'BLOCK' && Math.abs(r.y - QBy) <= C.PROT_NEAR && r.x > LOS - 8; }));
    bl.forEach(function (b) { b.pr = null; b.prHelp = null; if (b.pos !== 'OL') b.mode = 'pblock'; });
    const free = rushers.slice();
    rushers.forEach(function (d) { d.bl = null; d.help = 0; d.tb = 99; d.eng = false; });
    if (ST0) lineCall(bl, free);
    bl.slice().sort(function (a, b) { return Math.abs(a.y - QBy) - Math.abs(b.y - QBy); }).forEach(function (b) {
      if (b.pr || ST0 && lineMan0(b)) return; let best = null, bd = 1e9; free.forEach(function (d) { const q = Math.abs(d.y - b.y) + (b.pos === 'OL' ? 0 : 0.5); if (q < bd) { bd = q; best = d; } });
      if (best && bd <= PR.REACH) { b.pr = best; best.bl = b; free.splice(free.indexOf(best), 1); if (b.pos === 'OL') b.man = best; }
    });
    if (PR.SLIDE && free.length) {      /* v0.81 (SIM): the slide: a blocker left with no man (none within his reach) takes the free rusher nearest him, however far (before: a 5-man rush against 6 or 7 blockers could still leave a man free when the spare blocker was over 3.5 yd away across) */
      bl.forEach(function (b) { if (b.pr || !free.length || ST0 && lineMan0(b)) return; let best = null, bd = 1e9; free.forEach(function (d) { const q = Math.abs(d.y - b.y); if (q < bd) { bd = q; best = d; } }); if (best && bd <= (ST0 ? HIT.SLIDE : PR.SLIDE)) { b.pr = best; best.bl = b; free.splice(free.indexOf(best), 1); if (b.pos === 'OL') b.man = best; } });
    }
    if (PR.CHECK_REL && free.length && !state.trick && !(ST0 && recs.some(function (r) { return r.pos === 'WR' && r.rtype === 'BLOCK'; }))) {      /* #845: on a screen the back goes out, whoever comes */      /* v0.75 (SIM): the check release: a back with a route looks for a blitzer before he goes out; with a rusher nobody has, he stays in and blocks him (the free man nearest the QB) */
      const rb = recs[4];
      if (rb && rb.rtype !== 'BLOCK' && rb.x < LOS && dist(rb, QB) <= PR.CHECK_REL) {
        let best = null, bd = 1e9; free.forEach(function (d) { const q = dist(d, QB); if (q < bd) { bd = q; best = d; } });
        if (best) { setRoute(rb, ['BLOCK', 0, 0]); rb.mode = 'pblock'; rb.pr = best; rb.prHelp = null; best.bl = rb; free.splice(free.indexOf(best), 1); bl.push(rb); emit('CHECK_STAY', { back: rb.id, rusher: best.id }); }
      }
    }
    bl.forEach(function (b) { if (b.pr) return; let best = null, bd = 1e9; rushers.forEach(function (d) { if (!d.bl) return; const q = Math.abs(d.y - b.y); if (q < bd) { bd = q; best = d; } }); if (best && bd <= PR.HELP_R) { b.prHelp = best; best.help++; } });
    rushers.forEach(function (d) {
      if (!d.bl) return;
      d.tb = clamp(PR.B0 + PR.BK * ((d.bl.pos === 'OL' ? d.bl.rt.blk : PR.BACK_BLK) - d.rt.def) + (rng() * 2 - 1) * PR.NOISE, PR.BMIN, PR.BMAX) / (C.CROWD || 1) + PR.HELP * d.help + (Math.abs(d.y0 - MID) > PR.EDGE_Y ? 0 : PR.IN_EXTRA);      /* v0.39: the middle holds longer */
      if (LN) lineInit(d);      /* v0.66: no beat time: the contest decides */
    });
  }
  /* #845 THE BLITZ. A man who comes from behind the line (off the ball, OFF yd or more) is seen SEE s late; a spare blocker takes a free man only SLIDE yd away (before 12, the left tackle for a man on the far right), else the back stays in, else he comes free; and the block starts with the push he brings: his weight and speed against the blocker's, K a yd/s over V (a lineman's own get-off) */
  const HIT = { K: .5, V: 1.6, SEE: .35, OFF: 3, SLIDE: 5 };
  function hitLean(d, b) { return HIT.K * Math.max(0, wtOf(d) * Math.hypot(d.vx || 0, d.vy || 0) / (wtOf(d) + wtOf(b)) - HIT.V); }
  /* #868 TRADING MEN (owner, Dec 30: 'blockers able to trade men mid play. they must need it for picking up blitzes anyway'). Before, every blocker got his man once, at the snap, and nobody looked again: a free rusher ran past an idle lineman a yard away.
     ONE RULE for line and back: he has the man in his own area. 1) Until there is contact the line makes its call again, from left to right: when rushers cross, the neighbors trade, nobody runs across. 2) A blocker without a man, or one who only helps, takes a free rusher who comes by him, the one nearest the QB first; not the man who has just beaten him.
     Either way he needs a moment to see it: T s, half of it (EYES) when he has no man to look at, less for good blockers (K a rating point, the neighbor who hands him over counts too), and now and then he sees it MISS s late, by rating and level; that comes from the play's seed, no random number is drawn. LEV = how far ahead a rusher is who is picked up on the run. */
  const TRD = C.START ? { LEAD: 0.2, T: 0.25, EYES: 0.5, K: 0.1, P: 0.06, PK: 0.02, LV: 0.01, MISS: 0.45, AREA: 2.2, BACK: 3.5, LEV: 0.3, REACH: 3.2, LATE: 40, OUT: 8, SWAP: 2, GAIN: 1, HOLD: 0.6 } : null;
  function trdSee(b, d) {      /* mate = who hands him over */
    const mate = d.bl && d.bl !== b ? d.bl : null, q = function (o) { return o.pos === 'OL' ? lineAb(o, 'agil', o.rt.blk) : PR.BACK_BLK; }, a = mate ? (q(b) + q(mate)) / 2 : q(b);
    const miss = hash01(b.id + '>' + d.id, ((o.rng && o.rng.seed) || 0) | 0) < clamp(TRD.P - TRD.PK * (a - 5) + TRD.LV * diffK, 0.01, 0.3);
    return { t: TRD.T * (b.pr && b.pr.mode === 'rush' ? 1 : TRD.EYES) * clamp(1 - TRD.K * (a - 5), 0.5, 1.6) + (miss ? TRD.MISS : 0), miss: miss };
  }
  function laneOn(d) { return d.lane && !d.lane.done; }
  function laneStep(d, v, dt) { const G = d.lane; if (d.x <= G.x + 0.3) { G.done = true; return false; } if (state.t < ST0.RUSH + G.wait) stand(d); else bodyMove(d, G.x, G.y, v, dt, true); return true; }
  function laneInit() {      /* FIRE X: its card says Mike and Will cross; before, both ran straight at the QB. Mike goes first, to the gap outside the guard on Will's side, Will comes behind him over the center */
    rushers.forEach(function (d) { d.lane = null; d.past = false; }); if (!TRD || !state.live || state.live.scheme !== 'firex') return;
    const L = rushers.filter(function (d) { return d.pos === 'LB' && d.x - LOS > HIT.OFF; }).sort(function (a, b) { return Math.abs(a.y - MID) - Math.abs(b.y - MID); }); if (L.length !== 2) return;
    const sg = Math.sign(L[1].y - L[0].y) || 1; L[0].lane = { x: LOS + 0.8, y: MID + sg * 2.7, wait: 0 }; L[1].lane = { x: LOS + 0.8, y: MID - sg * 0.4, wait: 0.1 };
  }
  /* how late b is for d (s; his moment to see it counts when d isn't his man yet), and how far out of b's area d comes through. d's way: where he will be LEAD s from now, then straight at the QB */
  function trdCost(b, d, back) {
    const vr = d.spdFull * (RU && RU.APPROACH ? RU.APPROACH : PR.APPROACH), vb = b.pos === 'OL' ? PR.SET_SPD : b.spd, X = d.x + (d.vx || 0) * TRD.LEAD, Y = d.y + (d.vy || 0) * TRD.LEAD, qx = QB.x - X, qy = QB.y - Y, L = Math.hypot(qx, qy) || 1, see = b.pr === d ? Math.max(0, (b.seeT || 0) - state.t) : trdSee(b, d).t;
    let late = 9; for (let q = 0; q <= L - 1.5; q += 0.5) late = Math.min(late, see + Math.max(0, Math.hypot(b.x - X - qx * q / L, b.y - Y - qy * q / L) - PR.ENGAGE) / vb - q / vr);
    const at = Math.abs(Y - b.y0), c = TRD.LATE * clamp(late, 0, 1.2) + (b.pr === d ? 0 : TRD.SWAP);
    if (back) return c + (d.pos === 'DL' ? 15 : 0); if (b.pr !== d && (at > TRD.REACH || d.x < b.x - 0.2)) return 1e6; let nr = at; ols.forEach(function (h) { nr = Math.min(nr, Math.abs(Y - h.y0)); });      /* the man outside of everybody is the tackle's, however wide */
    return c + TRD.OUT * Math.max(0, at - nr - 0.5);
  }
  function lineTrade(B, rb) {      /* the line makes its call again, from left to right as at the snap, with the men who aren't in a block yet. Who has just been given a man keeps him HOLD s: he can't change his mind on every step */
    const kept = function (b) { return b.trT !== undefined && state.t < b.trT + TRD.HOLD && b.pr && b.pr.mode === 'rush'; }; B = B.filter(function (b) { return !kept(b); }); if (rb && kept(rb)) rb = null;
    const by = function (a, b) { return a.y - b.y; }, D = rushers.filter(function (d) { return d.mode === 'rush' && !d.eng && !d.past; }).sort(function (a, b) { return a.y + (a.vy || 0) * TRD.LEAD - b.y - (b.vy || 0) * TRD.LEAD; }); if (D.length < 1) return;
    B = B.filter(function (b) { return !(b.pr && b.pr.mode === 'rush' && b.pr.eng); }).sort(by); if (!B.length) return;
    const n = B.length, F = [], W = [], open = function (d) { return rb && (d.bl === rb || !(rb.pr && rb.pr.mode === 'rush' && rb.pr.eng)) ? Math.min(60, (d.bl === rb ? 4 : 12) + trdCost(rb, d, true)) : 60 + (d.pos === 'DL' ? 15 : 0); };
    let cur = 0; D.forEach(function (d) { cur += B.indexOf(d.bl) >= 0 ? trdCost(d.bl, d) : d.bl === rb && rb ? open(d) : d.bl ? 0 : 60; });
    const L = D.filter(function (d) { return !d.bl || d.bl === rb || B.indexOf(d.bl) >= 0; }), k = L.length, none = L.filter(function (d) { return !d.bl; }).length;
    for (let i = 0; i <= n; i++) { F.push([]); W.push([]); for (let j = 0; j <= k; j++) {
      if (!i && !j) { F[i][j] = 0; W[i][j] = 0; continue; } let v = 1e9, w = 0;
      if (i && F[i - 1][j] < v) { v = F[i - 1][j]; w = 1; }
      if (j && F[i][j - 1] + open(L[j - 1]) < v) { v = F[i][j - 1] + open(L[j - 1]); w = 2; }
      if (i && j) { const q = F[i - 1][j - 1] + trdCost(B[i - 1], L[j - 1]); if (q < v) { v = q; w = 3; } }
      F[i][j] = v; W[i][j] = w; } }
    if (!(F[n][k] < cur - TRD.GAIN)) return;
    const P = [], left = []; for (let i = n, j = k; i || j;) { const w = W[i][j]; if (w === 3) { P.push([B[i - 1], L[j - 1]]); i--; j--; } else if (w === 1) i--; else { left.push(L[j - 1]); j--; } }
    if (left.length > none + (rb ? 1 : 0)) return; if (left.length && rb && !(rb.pr && rb.pr.mode === 'rush' && rb.pr.eng)) { left.sort(function (a, b) { return trdCost(rb, a, true) - trdCost(rb, b, true); }); P.push([rb, left.shift()]); }
    if (left.length > none) return; left.forEach(function (d) { d.bl = null; });      /* never one more free man than there was */
    B.concat(rb ? [rb] : []).forEach(function (b) { b.prOld = b.pr; });
    const S = P.map(function (q) { return trdSee(q[0], q[1]); }); B.concat(rb ? [rb] : []).forEach(function (b) { if (b.pr && b.pr.mode === 'rush' && !b.pr.eng) b.pr = null; });
    P.forEach(function (q, i) { const b = q[0], d = q[1]; b.pr = d; d.bl = b; if (b.pos === 'OL') b.man = d; if (b.prOld === d) return; if (b.prHelp) { if (b.prHelp.help) b.prHelp.help--; b.prHelp = null; } const s = S[i]; b.trT = state.t; b.seeT = state.t + s.t; b.pk = null; if (d.tb === undefined || d.lev === undefined) lineInit(d); emit('TRADE', { blocker: b.id, rusher: d.id, t: r2(s.t), late: s.miss }); });
    B.forEach(function (b) { if (b.pr || b.prHelp) return; let w = null, wd = PR.HELP_R; rushers.forEach(function (d) { if (d.mode !== 'rush' || !d.bl) return; const q = Math.abs(d.y - b.y); if (q < wd) { wd = q; w = d; } }); if (w) { b.prHelp = w; w.help = (w.help || 0) + 1; } });      /* who has nobody now helps, as at the snap */
  }
  function tradeStep(dt) {
    const t = state.t; if (!TRD || t < ST0.RUSH || thr || state.ball.state !== 'held' || (state.trick && !state.trick.done) || bootLike()) return;
    const rb = recs[4], paB = state.pa && !state.pa.done, B = ols.concat(recs.filter(function (r) { return r.mode === 'pblock' && !(paB && r === rb); }));
    lineTrade(B.filter(lineMan0), rb && !paB && rb.mode === 'pblock' ? rb : null);
    if (Math.abs(QB.y - (qbm && qbm.y0 !== null && qbm.y0 !== undefined ? qbm.y0 : MID)) > 4 || QB.x > LOS - 1) { B.forEach(function (h) { h.pk = null; }); return; }      /* 2) picking up a free man, while the QB is in the pocket */
    B.forEach(function (h) {
      if (h.pr && h.pr.mode === 'rush') { h.pk = null; return; }
      const vb = h.pos === 'OL' ? PR.SET_SPD : h.spd, R = h.pos === 'OL' ? TRD.AREA : TRD.BACK, ok = function (d) {
        if (d.mode !== 'qbchase' || d.wasEng === h.id || d.x < h.x - 0.2 || dist(d, QB) < 1.3 || dist(d, h) > R + 1.5) return false;
        const L = dist(d, QB), ux = (QB.x - d.x) / L, uy = (QB.y - d.y) / L, k = clamp((h.x - d.x) * ux + (h.y - d.y) * uy, 0, L); return Math.hypot(d.x + ux * k - h.x, d.y + uy * k - h.y) <= R; };
      if (h.pk && !ok(h.pk)) h.pk = null;
      if (!h.pk) { let w = null, wd = 1e9; rushers.forEach(function (d) { if (B.some(function (q) { return q !== h && q.pk === d; }) || !ok(d)) return; const q = dist(d, QB); if (q < wd) { wd = q; w = d; } }); if (!w) return; const s = trdSee(h, w); h.pk = w; h.seeT = t + s.t; h.pkMiss = s.miss; }
      const d = h.pk; if (t < h.seeT) { if (!h.prHelp) stand(h); return; }
      if (h.prHelp) { if (h.prHelp.help) h.prHelp.help--; h.prHelp = null; }
      const L = dist(d, QB) || 1, k = clamp(((h.x - d.x) * (QB.x - d.x) + (h.y - d.y) * (QB.y - d.y)) / L, PR.CONTACT, L);
      chase(h, d.x + (QB.x - d.x) * k / L, d.y + (QB.y - d.y) * k / L, vb, dt);
      if (dist(d, h) <= PR.ENGAGE) { h.pr = d; h.pk = null; if (h.pos === 'OL') h.man = d; d.bl = h; d.mode = 'rush'; d.help = 0; d.metY = d.y; d.eng = true; d.wasEng = h.id; lineInit(d); d.lev = Math.max(d.lev, TRD.LEV) + hitLean(d, h); emit('PICKUP', { blocker: h.id, rusher: d.id, late: h.pkMiss }); emit('BLOCK', { blocker: h.id, defender: d.id }); }
    });
  }
  function edgeMan(d) { return d.metY !== undefined ? Math.abs(d.metY - MID) > PR.EDGE_Y : Math.abs(d.y0 - MID) > PR.EDGE_Y; }
  function proStep(dt) {
    const t = state.t, bl0 = bootLike() && t < BOOT.LINE ? -state.qb.roll.s : 0; if (bl0) ols.forEach(function (o) { const d = o.pr; if (!(d && d.eng)) { chase(o, o.x + 0.6, o.y + bl0 * 2, RC.BLK_SPD, dt); o.bootT = t; } });
    if (TRD) tradeStep(dt);
    rushers.forEach(function (d) {
      if (d.mode !== 'rush') return;
      if (t < (ST0 ? ST0.RUSH : RHOLD)) { stand(d); if (ST0 && !bl0 && d.bl && d.bl.pos === 'OL' && !d.eng) chase(d.bl, d.bl.x - 1, d.bl.y, PR.SET_SPD * 0.6, dt); return; }
      const RB2 = state.qb.roll && state.qb.roll.k === 'boot' && BD.ROLL;      /* v1.02 (SIM): the bootleg's run fake: a rusher on the boot side may bite on it (ROLL.BITE_P, his own coin) and chase the fake toward the mesh until BOOT_FAKE + BITE_T s; one who stays home keeps contain on the QB */
      if (RB2) { if (d.bootBite === undefined) { d.bootBite = Math.sign(d.y0 - MID) === state.qb.roll.s && rng() < RB2.BITE_P; if (d.bootBite) emit('BITE', { def: d.id, fake: 'BOOT' }); } if (d.bootBite && t < RB2.BOOT_FAKE + RB2.BITE_T) { bodyMove(d, LOS - 2, MID - state.qb.roll.s * 3, d.spdFull, dt, true); return; } }
      const b = d.bl;
      if (!b && laneOn(d) && laneStep(d, d.spdFull * (RU && RU.APPROACH ? RU.APPROACH : PR.APPROACH), dt)) return;
      const edge0 = edgeMan(d);
      if (!b || (t >= d.tb && (!edge0 || !d.eng || d.x <= QB.x + PR.EDGE_SHED_X || t >= d.tb + PR.EDGE_LATE))) { d.mode = 'qbchase'; d.cd = b && edge0 && d.x < QB.x - 0.5 ? t + PR.EDGE_TURN : t; if (b) { bodySync(d); d.bv = Math.max(d.bv, d.spdFull * (edge0 ? PR.BURST : RU && RU.BURST_IN !== undefined ? RU.BURST_IN : PR.BURST_IN)); if (!edge0 || d.x > QB.x) d.bh = Math.atan2(QB.y - d.y, QB.x - d.x); }      /* v0.39: an edge ridden past the QB keeps his heading: he has to turn back */ emit('PRESSURE', BD ? { rusher: d.id, t: r2(t), blocker: b ? b.id : null, move: b ? (d.ctr ? 'counter' : d.move || null) : null, dbl: (d.help || 0) > 0, blitz: d.pos !== 'DL' } : { rusher: d.id, t: r2(t) }); return; }      /* v1.01: who beat whom, with what (speed rush, power, a counter), through a double team, a blitzer */      /* he beats the block with a burst (v0.39: an engaged edge only once he is ridden to the QB's depth, or EDGE_LATE s after his time) */
      const side = Math.sign(d.y0 - MID) || 1, edge = edgeMan(d);
      /* v0.39 the pocket: an EDGE rusher's path goes around the corner, wide of the QB (QB.y + EDGE_W) and on past him (EDGE_DEEP behind),
         and the tackle rides him further back; an INSIDE rusher comes straight at the QB but the guards and center anchor at FLOOR yd behind the line */
      let ax, ay;
      if (edge) { ax = Math.min(QB.x - PR.EDGE_DEEP, d.x - (d.eng && d.x < QB.x + 0.5 ? 2 : 0)); ay = (qbm.y0 === null ? QB.y : qbm.y0) + side * PR.EDGE_W; }      /* the arc is set off the pocket's spot, so a QB who slides toward an edge slides into him */
      else { ax = QB.x; ay = QB.y + side * 0.3; }
      const dx = ax - d.x, dy = ay - d.y, dd = Math.hypot(dx, dy) || 1, ux = dx / dd, uy = dy / dd;
      if (!d.eng) {
        if (ST0) {      /* v2.21 (#704): nobody has him yet, so he comes straight at the QB: the wide arc is the way around a man who blocks him. His blocker steps to the first spot on that way where he can be in time, a back or tight end at his own speed (SET_SPD is a lineman's set) */
          const vr = d.spdFull * (RU && RU.APPROACH ? RU.APPROACH : PR.APPROACH), vb = b.pos === 'OL' ? PR.SET_SPD : b.spd, qx = QB.x - d.x, qy = QB.y - d.y, L = Math.hypot(qx, qy) || 1; let m = null;
          if (laneOn(d) && dist(d, b) > PR.ENGAGE && laneStep(d, vr, dt)) { if (t < ST0.RUSH + HIT.SEE || t < b.seeT) stand(b); else chase(b, b.x0 - 0.8, clamp(d.y, b.y0 - 1, b.y0 + 1), vb, dt); return; }      /* #868: he runs to his gap first; the blocker waits in his own area */
          for (let q = PR.CONTACT; q <= L && !m; q += 0.25) { const px = d.x + qx * q / L, py = d.y + qy * q / L; if (Math.max(0, Math.hypot(b.x - px, b.y - py) - PR.ENGAGE) / vb <= q / vr) m = { x: px, y: py }; }
          if (!m) m = { x: d.x + qx / L * PR.CONTACT, y: d.y + qy / L * PR.CONTACT };      /* too late: he goes after him */
          bodyMove(d, QB.x, QB.y, vr, dt, true); if (!(bl0 && b.pos === 'OL') && !(state.pa && !state.pa.done && b === recs[4])) { if (d.x0 - LOS > HIT.OFF && t < ST0.RUSH + HIT.SEE || t < b.seeT) stand(b); else chase(b, m.x, m.y, vb, dt); }
        } else {
        bodyMove(d, ax, ay, d.spdFull * (RU && RU.APPROACH ? RU.APPROACH : PR.APPROACH), dt, true);
        if (!(state.pa && !state.pa.done && b === recs[4])) chase(b, d.x + ux * PR.CONTACT, d.y + uy * PR.CONTACT, PR.SET_SPD, dt);
        }      /* v1.95: the back fakes first */
        if (ST0 && d.x < b.x - 0.3 && (d.vx || 0) < -2) { d.bl = null; b.pr = null; d.past = true; return; }
        if (dist(d, b) <= PR.ENGAGE) { d.eng = true; d.wasEng = b.id; if (ST0 && LN) { d.lev += hitLean(d, b); if (d.pos !== 'DL') d.metY = d.y; } emit('BLOCK', { blocker: b.id, defender: d.id }); }
        return;
      }
      if (thr && C.ALIVE) { if (state.t < thr.t0 + C.ALIVE.LINE_T) { stand(d); stand(b); return; } const K = C.ALIVE, f = K.LINE_K * (0.85 + 0.3 * hash01(String(d.id), 5)); d.go = b.go = true; chase(d, landSpot.x, landSpot.y, d.spdFull * f, dt); chase(b, landSpot.x - 2, landSpot.y + (Math.sign(b.y - MID) || 1) * 1.5, d.spdFull * f * 0.85, dt); return; }      /* v2.20 (ALIVE; ARCADE): the ball is out: they let go, turn and jog after it instead of standing like posts until the catch */
      if (thr) { stand(d); stand(b); return; }      /* the ball is out: the fight stops where it is */
      let v = clamp(PR.PUSH0 + PR.PUSHK * (d.rt.def - (b.pos === 'OL' ? b.rt.blk : PR.BACK_BLK)), PR.PUSH_MIN, PR.PUSH_MAX) / (1 + PR.HELP_PUSH * d.help);
      if (LN) v = lineStep(d, b, edge, dt);      /* v0.66: the contest moves him (and may free him) */
      else if (edge) v *= PR.EDGE_PUSH;      /* the edge is run around the arc (faster), but past the QB */
      if (RU) v += RU.BASE * clamp(1 + RU.BASE_K * (d.rt.def - (b.pos === 'OL' ? b.rt.blk : PR.BACK_BLK)) + RU.BASE_L * d.lev, 0.2, 2) / (1 + PR.HELP_PUSH * d.help);      /* v1.49: the pocket is driven back: the pair moves toward the QB, faster when he is winning, slower when doubled */
      if (!edge) { const fl = LOS - (RU ? RU.FLOOR : PR.FLOOR); v *= clamp((d.x - fl) / (RU ? RU.FLOOR_SOFT : PR.FLOOR_SOFT), 0, 1); }      /* inside: the push dies out as he reaches the anchor point (a pocket the QB can step up into) */
      d.x += ux * v * dt; d.y += uy * v * dt; d.vx = ux * v; d.vy = uy * v; d.facing = Math.atan2(uy, ux);
      b.x = d.x + ux * PR.CONTACT; b.y = d.y + uy * PR.CONTACT; b.vx = d.vx; b.vy = d.vy; b.facing = Math.atan2(-uy, -ux);
      if (dist(d, QB) <= (C.START && Math.hypot(QB.vx || 0, QB.vy || 0) > 2 ? Math.max(ST0.ARM.R + 0.4, PR.COLLAPSE) : PR.COLLAPSE)) { if (C.START && CN && Math.hypot(QB.vx || 0, QB.vy || 0) > Math.hypot(d.vx || 0, d.vy || 0)) { if (armTry(d, QB, d.lev || 0)) { winner = d; return doSack(); } } else d.tb = t; }      /* driven into the QB: he is free next step */
    });
    ols.concat(recs).forEach(function (h) {      /* a helper stands beside the pair he doubles */
      if (!h.prHelp || h.pr || h.pk && t >= h.seeT || bl0 && h.pos === 'OL' || (state.pa && !state.pa.done && h === recs[4])) return; const d = h.prHelp; if (d.mode !== 'rush' || !d.eng) { if (h.pos === 'OL' && d.mode !== 'rush') freeBlocker(h, dt); return; }
      chase(h, d.x + (QB.x - d.x) * 0.15, d.y + (Math.sign(h.y - d.y) || 1) * 0.8, PR.SET_SPD, dt);
    });
  }
  function updRushers(dt) {
    const t = state.t, prog = clamp((t - RHOLD) / (tSack - RHOLD), 0, 1);
    rushers.forEach(function (d) {
      if (d.mode === 'pursue') { if (state.t < d.stun) { stunStep(d, dt); return; } pursue(d, carrier, d.spdFull, dt, C.PURSUE_LEAD); return; }
      if (d.mode === 'ball') { moveToward(d, landSpot.x, landSpot.y, CT && CT.OWN_SPD ? d.spdFull : wrS * C.TRACK_MULT * C.TRACK_DEF, dt); return; }      /* v0.53 (SIM): his own speed */
      if (d.mode !== 'rush') return;
      if (PR) return;      /* v0.38: proStep moves them */
      if (t < RHOLD) return;
      let f = C.RUSH_LOCK * Math.min(prog / 0.8, 1);
      if (d === winner) f = prog < 0.8 ? f : C.RUSH_LOCK + (1 - C.RUSH_LOCK) * ((prog - 0.8) / 0.2);
      if (thr) { if (d.fz === null) d.fz = Math.min(f, d === winner ? C.RUSH_LOCK : f); f = d.fz; }
      const nx = d.x0 + (QB.x - d.x0) * f, ny = d.y0 + (QB.y - d.y0) * f;
      d.vx = (nx - d.x) / dt; d.vy = (ny - d.y) / dt; d.facing = Math.atan2(QB.y - d.y0, QB.x - d.x0); d.x = nx; d.y = ny;
    });
    if (PR) { proStep(dt); ols.forEach(function (o2) { if (o2.mode === 'block' && !o2.pr && !o2.prHelp && t >= RHOLD) freeBlocker(o2, dt); else if (o2.pr && o2.pr.mode !== 'rush' && !o2.pk) freeBlocker(o2, dt); }); return; }
    ols.forEach(function (o2) {
      if (o2.mode !== 'block' || t < RHOLD) return;
      if (BD && o2.man && o2.man.mode !== 'rush') { if (state.phase === 'live') freeBlocker(o2, dt); return; }      /* v0.34 (SIM): his man is past him or chasing: he keeps moving with the play */
      let best = null, bd = 1e9;
      rushers.forEach(function (d) { if (d.mode !== 'rush') return; const q = Math.abs(d.y0 - o2.y0); if (q < bd) { bd = q; best = d; } });
      if (best && bd < 2.6) { if (BD) o2.man = best; const nx = o2.x0 + (best.x - o2.x0) * 0.55, ny = o2.y0 + (best.y - o2.y0) * 0.55; if (BD) { o2.vx = (nx - o2.x) / dt; o2.vy = (ny - o2.y) / dt; } o2.x = nx; o2.y = ny; o2.facing = Math.PI; }
    });
  }
  /* ---------- v0.37 STAGE 3: COVERAGE RULES (SIM; BD.COVER) ----------
     Each zone defender of a FULL / ADVANCED scheme gets a role from his zone: FLAT, HOOK, THIRD (outside / middle), HALF, QUARTER.
     Receivers are numbered from the sideline in: #1 outside, #2, #3.
     COVER 3 flat (1-high): jumps a receiver in the flat; with none there he sinks under #1 (walls the out and the curl).
     COVER 2 corner (2-high flat): re-routes #1 short; once #1 is past SQUAT_X he lets him go to the safety and squats outside (the corner-route hole).
     Outside THIRD: carries #1 vertical; if #1 breaks short he takes #2 vertical into his third.
     QUARTERS: the inside safety reads #2: #2 vertical = he takes him; else he helps over the top of #1. The quarter corner carries #1.
     HOOK, HALF, middle THIRD: as before (plus: a crosser leaving a short zone is passed on). Man: leverage by help, press with no help. */
  /* v0.59 (SIM): ZONE SPACING. A zone has no gaps: each zone defender owns the grass out to halfway to the next zone defender at his level
     (underneath or deep), and the outside man owns it to the sideline. Each zone's half-width becomes at least that. The role (flat, hook,
     third, quarter...) is still read from the zone as drawn (hw0). */
  /* v0.59 (SIM): ROTATING OUT OF A DISGUISE. When the defense shows one look and plays another, each coverage player takes the job nearest
     where he is lined up (his own side's flat or third, the receiver across from him), not the job that came with his place in a list.
     A best fit at the snap (the least total distance for the whole defense); a linebacker or lineman costs extra on a deep zone or on a wide receiver in man.
     The banjo pair keeps its own jobs. */
  function rotateJobs() {
    const ds = defs.filter(function (d) { return d.cov && (d.cov.type === 'zone' || d.cov.type === 'man') && !(banjo && banjo.d.indexOf(d) >= 0); });
    const jobs = ds.map(function (d) { return d.cov; }), pairs = [];
    ds.forEach(function (d, i) { jobs.forEach(function (c, j) {
      let cost;
      if (c.type === 'zone') cost = Math.abs(d.y - c.zy) + 0.5 * Math.abs(d.x - (LOS + c.depth));
      else { const r = recs[c.r]; cost = r ? Math.hypot(d.x - r.x, d.y - r.y) : 99; }
      if (d.pos !== 'DB' && (c.deep || (c.type === 'man' && c.r <= 2))) cost += CV.ROT_POS;
      pairs.push({ i: i, j: j, c: cost });
    }); });
    const n = ds.length, M = []; for (let i = 0; i < n; i++) M.push([]); pairs.forEach(function (p) { M[p.i][p.j] = p.c; });
    const asg = hungarian(M), out = []; for (let i = 0; i < n; i++) out[i] = jobs[asg[i]];
    ds.forEach(function (d, i) { d.cov = out[i]; d.pmRole = null; });
  }
  function hungarian(a) {      /* the least total cost, one job each (the Hungarian method, O(n^3)); returns job index per row */
    const n = a.length, INF = 1e18, u = new Array(n + 1).fill(0), v = new Array(n + 1).fill(0), p = new Array(n + 1).fill(0), way = new Array(n + 1).fill(0);
    for (let i = 1; i <= n; i++) {
      p[0] = i; let j0 = 0; const minv = new Array(n + 1).fill(INF), used = new Array(n + 1).fill(false);
      do {
        used[j0] = true; const i0 = p[j0]; let delta = INF, j1 = 0;
        for (let j = 1; j <= n; j++) if (!used[j]) { const cur = a[i0 - 1][j - 1] - u[i0] - v[j]; if (cur < minv[j]) { minv[j] = cur; way[j] = j0; } if (minv[j] < delta) { delta = minv[j]; j1 = j; } }
        for (let j = 0; j <= n; j++) if (used[j]) { u[p[j]] += delta; v[j] -= delta; } else minv[j] -= delta;
        j0 = j1;
      } while (p[j0] !== 0);
      do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0);
    }
    const r = new Array(n); for (let j = 1; j <= n; j++) r[p[j] - 1] = j - 1; return r;
  }
  function zoneSpace() {
    [true, false].forEach(function (deep) {
      const z = defs.filter(function (d) { return d.cov && d.cov.type === 'zone' && !!d.cov.deep === deep; }).sort(function (a, b) { return a.cov.zy - b.cov.zy; });
      z.forEach(function (d, i) {
        const cv = d.cov; if (cv.hw0 === undefined) cv.hw0 = cv.hw;
        const lo = i === 0 ? 0 : (z[i - 1].cov.zy + cv.zy) / 2, hi = i === z.length - 1 ? C.FIELD_W : (cv.zy + z[i + 1].cov.zy) / 2;
        cv.hw = Math.max(cv.hw0, cv.zy - lo, hi - cv.zy);
      });
    });
  }
  function pmRole(d, cv) {
    if (d.pmRole) return d.pmRole;
    const lsc = state.live ? LIVE_BY_ID[state.live.scheme] : null, hi = lsc ? lsc.hi : 1, dy = Math.abs(cv.zy - MID); const HW = cv.hw0 !== undefined ? cv.hw0 : cv.hw;      /* v0.59: the zone as drawn */
    let role;
    if (cv.deep) role = d.pos === 'LB' ? 'mof' : HW <= CV.QTR_HW && (hi >= 2 || !CV.SLOTS) ? 'quarter' : hi >= 2 ? 'half' : dy < 3 ? 'mof' : 'third';      /* v0.59 (SLOTS): a narrow deep zone is a quarter only in a 2-high shell; a 1-high scheme's 7-yd thirds are thirds */
    else role = dy >= CV.FLAT_DY ? (hi >= 2 && d.pos === 'DB' ? 'cflat' : 'flat') : 'hook';      /* only a corner squats; a linebacker in a 2-high flat plays it like Cover 3 */
    d.pmRole = role; return role;
  }
  /* #780: who is outside counts now, not at the line-up: when two receivers cross, the zone men trade them. A man counts once he is 2 yd past the line, a back only once he is 6 yd past it (a flat doesn't pull the deep man up) */
  function crossNums(n, side) {
    const outNow = function (r) { return (r.y + (r.vy || 0) * 0.4 - MID) * side; }, up = function (r) { return r.x - LOS > (r.pos === 'RB' ? 6 : 2); };
    for (let k = 0; k < n.length; k++) for (let i = 0; i + 1 < n.length; i++) if (up(n[i + 1]) && up(n[i]) && outNow(n[i + 1]) > outNow(n[i]) + 1) { const a = n[i]; n[i] = n[i + 1]; n[i + 1] = a; n[i].traded = 1; }
    return n;
  }
  function numbersOn(side) { const n = numbers0(side); return C.START ? crossNums(n, side) : n; }
  function numbers0(side) {      /* the receivers on that side, outside first (blockers left out) */
    return recs.filter(function (r) { return r.rtype !== 'BLOCK' && Math.sign((r.y0 === undefined ? r.y : r.y0) - MID) === side; })
      .sort(function (a, b) { return Math.abs(b.y0 - MID) - Math.abs(a.y0 - MID); });
  }
  function deepX(d, r) {      /* a deep defender on a receiver: never comes forward while he runs at him; keeps CUSH yd over him (backpedals early) */
    return r.vx > 2 ? Math.max(d.x, r.x + CV.CUSH) : Math.max(r.x + 1.5, Math.min(d.x, r.x + CV.CUSH));
  }
  /* v0.98 (SIM, COVER.KEEP): a deep defender keeps his cushion by giving ground BEFORE the receiver gets to it: with a receiver running at him he backs off
     (opens and runs), faster as the cushion runs out: standing still KEEP_RUN yd before the cushion, the receiver's own speed at the cushion. Before, he
     stood still until the receiver was 3.5 yd off, then had to start from nothing, and a vertical ran past him by 2-4 yd while the ball was in the air.
     A faster receiver than he is (SPEED_K a yd/s of edge) gets more cushion. */
  /* v1.96 (BODY.PEDAL): how fast a deep zone man gives ground now: the backpedal's own speed by the clock, or what the closest receiver coming at him asks (COVER.KEEP) */
  function pedT(d) { return pedAt(BD.PEDAL[d.pedH ? 'HALF' : 'REST']); }
  function pedAt(L) { const t = state.t; if (t <= L[0][0]) return L[0][1] * t / L[0][0]; for (let i = 1; i < L.length; i++) if (t < L[i][0]) return L[i - 1][1] + (L[i][1] - L[i - 1][1]) * (t - L[i - 1][0]) / (L[i][0] - L[i - 1][0]); return L[L.length - 1][1]; }
  function pedV(d, cv) {
    const PE = BD && BD.PEDAL && BD.PEDAL.ON ? BD.PEDAL : null; d.ped = undefined; if (guardX !== null && cv && cv.type === 'zone' && !cv.deep) return; if (PE && PE.LB && PE.LB.ON && d.pos === 'LB') { pedLB(d, cv, PE.LB); return; }
    if (!PE || !CV || !CV.KEEP || !cv || cv.type !== 'zone' || !cv.deep || d.pos !== 'DB' || state.t > PE.T || d.x0 - LOS < PE.DEEP || state.ball.state !== 'held' || qbm.loose) return;
    if (d.pedH === undefined) { const had = d.pmRole; d.pedH = pmRole(d, cv) === 'half'; d.pmRole = had; }
    if (!PE[d.pedH ? 'HALF' : 'REST']) return;
    let v = pedT(d);
    recs.forEach(function (r) { if (r.rtype === 'BLOCK' || !(r.vx > 2) || Math.abs(r.y - d.y) > PE.SIDE || r.x > d.x + 3) return; const g = d.x - r.x, cush = CV.CUSH + CV.KEEP.SPEED_K * Math.max(0, (r.spd || 0) - d.spdFull); v = Math.max(v, g < cush ? 99 : r.vx * clamp(1 - (g - cush) / CV.KEEP.RUN, 0, 1)); });
    d.ped = v;
  }
  function pedLB(d, cv, K) {      /* v2.06 (BODY.PEDAL.LB): the same for a linebacker in an underneath zone; not in man, not the Tampa middle runner */
    if (!CV || !cv || cv.type !== 'zone' || cv.deep || state.t > K.T || state.ball.state !== 'held' || qbm.loose) return;
    if (d.pedH === undefined) { const sc = state.live ? LIVE_BY_ID[state.live.scheme] : null; d.pedH = !!sc && sc.hi === 2 && defs.filter(function (q) { return q.cov && q.cov.type === 'zone' && q.cov.deep; }).length <= 3; }
    if (recs.some(function (r) { return r.rtype !== 'BLOCK' && Math.abs(r.y - cv.zy) < cv.hw + 1 && r.vx > 2 && r.x > d.x - K.PAST; })) return;
    d.ped = pedAt(K[d.pedH ? 'HI2' : 'V']);
  }
  function deepChase(d, r, ty, spd, dt) {
    const K = CV.KEEP; if (!K || !(r.vx > 2)) return chase(d, deepX(d, r), ty, spd, dt);
    const cush = CV.CUSH + offTop(d) + K.SPEED_K * Math.max(0, (r.spd || 0) - d.spdFull), g = d.x - r.x;
    if (g < cush) return chase(d, r.x + cush, ty, spd, dt);
    const vb = Math.max(Math.min(d.spdFull, r.vx * clamp(1 - (g - cush) / K.RUN, 0, 1)), d.ped === undefined ? 0 : pedT(d));
    chase(d, d.x + Math.max(vb, 0.3) * 0.5, ty, Math.min(spd, Math.max(vb, Math.abs(ty - d.y) * 2)), dt);
  }
  function ZLp(d, r, dt) {      /* v1.66 (BODY.ZLANE, PM): a flat or curl-flat defender playing a short receiver walls off the throwing lane CUSH yd from him at SHORT_CLOSE of his speed, once the receiver has broken (before: he jumped to a yard off him at full speed) */
    const ZL = BD && BD.ZLANE && BD.ZLANE.ON && BD.ZLANE.PM ? BD.ZLANE : null; if (!ZL || r.brkT === undefined || state.t < r.brkT) return false;
    const qx = QB.x - r.x, qy = QB.y - r.y, qd = Math.hypot(qx, qy) || 1; chase(d, C.START && !qbm.loose ? Math.max(r.x + qx / qd * ZL.CUSH, Math.min(d.x, LOS + 1.5)) : r.x + qx / qd * ZL.CUSH, r.y + qy / qd * ZL.CUSH, d.spd * (ZL.SPD || C.SHORT_CLOSE), dt); return true;
  }
  /* #753 (owner, Dec 29: near the goal the call decides who guards the line, so you have to read it) and #726: THE MEN UNDERNEATH GUARD THE LINE THAT COUNTS, the goal line within 13 yd on any down, the marker 5 to 13 yd away on 3rd and 4th down, in every zone call with TWO DEEP
     SAFETIES. They stand 1 yd in front of it and leave what is caught 4 yd or more short of it. With one deep safety they come up and play in front, as before. The line-up shows it: two safeties, and the linebackers deeper (at most 6.5 yd) */
  let guardX = null;
  function guardSetup(o) {
    guardX = null; if (!C.START || !CV || !state.live) return; const sc = LIVE_BY_ID[state.live.scheme]; if (!sc || !(sc.hi >= 2)) return;
    const g = C.GOAL_X - LOS, m = o.down >= 3 && isFinite(o.fdx) ? o.fdx : 99, h = g <= 13 ? g : m >= 5 && m <= 13 ? m : null; if (h === null) return; guardX = LOS + h;
    defs.forEach(function (d) { if (d.pos !== 'LB' || !d.cov || d.cov.type !== 'zone' || d.cov.deep || d.x - LOS < 2) return; const x = LOS + clamp(h - 1, 1.5, 6.5); d.x = d.x0 = x; if (d.h && d.h[0]) d.h[0].x = x; });
  }
  function guardStick(d, cv, dt) {
    let tg = null, bd = CV.HOOK_R; recs.forEach(function (r) { if (r.rtype === 'BLOCK' || Math.abs(r.y - cv.zy) > cv.hw + 1 || r.x + Math.max(0, r.vx || 0) * 0.4 < guardX - 4) return; if (Math.abs(r.vy || 0) > CV.HAND_VY && Math.sign(r.vy) === Math.sign(r.y - cv.zy) && Math.abs(r.y - cv.zy) > cv.hw * CV.HAND_K) return; const q = dist(d, r); if (q < bd) { bd = q; tg = r; } });
    if (tg && tg.x > guardX + 1) return false;
    if (tg) { if (tg.x > guardX - 2.5 && ZLp(d, tg, dt)) return true; chase(d, Math.max(tg.x + 0.5, guardX - 1.5), tg.y, d.spd * C.SHORT_CLOSE, dt); return true; }
    moveToward(d, guardX - 1, cv.zy + (d.lean || 0), d.spd * (d.x < guardX - 3 ? C.SHORT_CLOSE : C.ZONE_DROP), dt); return true;
  }
  function outThreat(d, side) {
    let b = null, bd = 14; recs.forEach(function (r) { if (r.rtype === 'BLOCK' || r.x - LOS < CV.FLAT_X || r.x - LOS > (d.flatOf === r ? 9 : 11) || d.flatOf !== r && (Math.abs(r.vx || 0) > 3 || r.brkT === undefined || state.t < r.brkT) || (r.y - MID) * side < 6 || (r.y - d.y) * side < -2) return; const q = dist(d, r);
      if (q < bd && !defs.some(function (e) { return e !== d && e.mode === 'cover' && e.cov && (e.cov.type === 'man' ? recs[e.cov.r] === r : !e.cov.deep && dist(e, r) < q); })) { bd = q; b = r; } }); return b;
  }
  function wallOff(d, side, dt) { const o = C.START ? outThreat(d, side) : null; if (!o) return false; chase(d, o.x - 1.5, o.y - side * 1, d.spdFull, dt); return true; }
  function pmStep(d, cv, t, dt) {
    if (t < d.delay + C.ZONE_DELAY) return false;
    if (thr && state.ball.state === 'air') return false;
    if (guardX !== null && !cv.deep && guardStick(d, cv, dt)) return true;
    const role = pmRole(d, cv), side = Math.sign(cv.zy - MID) || 1, nums = numbersOn(side), r1 = nums[0], r2 = nums[1];
    const flatMan = function () { let best = null, bd = 1e9; recs.forEach(function (r) { if (r.rtype === 'BLOCK') return; if (Math.abs(r.y - cv.zy) < cv.hw + 2 && r.x < LOS + CV.FLAT_X && Math.sign(r.y - MID) === side) { const q = dist(d, r); if (q < bd) { bd = q; best = r; } } }); return best; };
    if (role === 'flat') {
      if (wallOff(d, side, dt)) return true;
      const f = flatMan(); if (f) d.flatOf = f; if (f) { if (ZLp(d, f, dt)) return true; chase(d, f.x + 1, f.y, d.spdFull * (DS ? 1 : C.PRE_DEF), dt); return true; }
      if (!r1) return false;
      chase(d, clamp(r1.x - 1, LOS + 4, LOS + CV.SINK_X), cv.zy * 0.4 + r1.y * 0.6, d.spd * C.SHORT_CLOSE, dt); return true;
    }
    if (role === 'cflat') {
      if (wallOff(d, side, dt)) return true;
      const f = flatMan(); if (f && f !== r1) { if (ZLp(d, f, dt)) return true; chase(d, f.x + 1, f.y, d.spdFull * (DS ? 1 : C.PRE_DEF), dt); return true; }
      if (!r1) return false;
      if (r1.x - LOS < CV.SQUAT_X) { if (ZLp(d, r1, dt)) return true; chase(d, r1.x + 1, r1.y + side * 0.5 + (d.shG || 0), d.spdFull * (DS ? 1 : C.PRE_DEF), dt); return true; }
      chase(d, LOS + CV.SQUAT_X, clamp(r1.y + side * 1.5, 1.5, FW - 1.5), d.spd * C.SHORT_CLOSE, dt); return true;      /* he lets #1 go deep and squats */
    }
    if (role === 'third' && r1) {
      if (r1.x - LOS > (C.START && r1.traded ? 3 : 6) && r1.vx > 2) { deepChase(d, r1, r1.y + side * 0.5 + (d.shG || 0), Math.max(d.spd * C.DEEP_CLOSE, mSpd(d, r1)), dt); return true; }
      if (r2 && r2.x - LOS > 8 && r2.vx > 3 && Math.abs(r2.y - cv.zy) < cv.hw + 2) { deepChase(d, r2, r2.y, Math.max(d.spd * C.DEEP_CLOSE, mSpd(d, r2)), dt); return true; }
      moveToward(d, Math.max(LOS + 12, d.x), cv.zy, d.spd * C.DEEP_DROP, dt); return true;
    }
    if (role === 'quarter') {
      const inside = Math.abs(cv.zy - MID) < CV.QTR_IN;
      if (!inside) {
        if (!r1) return false;
        if (CV.QTR_SINK && r2 && r1.x - LOS < CV.QREAD_X + 3 && (r1.vx || 0) < 2 && r2.x - LOS > CV.QREAD_X) { chase(d, Math.max(d.x - 0.2, r2.x + 2), r2.y + (r2.vy || 0) * CV.QTR_LEAD, Math.max(d.spd * C.DEEP_CLOSE, mSpd(d, r2)), dt); return true; }      /* v0.52: #1 stopped short: the quarter corner stays deep over #2 (the corner route) */
        deepChase(d, r1, r1.y + (d.shG || 0), Math.max(d.spd * C.DEEP_CLOSE, mSpd(d, r1)), dt); return true;
      }
      const k = r2 || r1; if (!k) return false;
      if (k.x - LOS > CV.QREAD_X && k.vx > 2.5) { deepChase(d, k, k.y + (CV.QTR_LEAD ? (k.vy || 0) * CV.QTR_LEAD : 0), Math.max(d.spd * C.DEEP_CLOSE, mSpd(d, k)), dt); return true; }      /* v0.52: he leads #2's break */
      if (r1) { chase(d, Math.max(r1.x + CV.QHELP_X, LOS + CV.QHELP_MIN), r1.y * 0.4 + cv.zy * 0.6, d.spd * C.DEEP_CLOSE, dt); return true; }      /* he helps over the top of #1 (deep): the dig under him is open */
      return false;
    }
    if (role === 'half') {      /* COVER 2 safety: the deepest threat in his half, but he works from the hash: he only gets part of the way to the sideline */
      let tg = null; recs.forEach(function (r) { if (r.rtype === 'BLOCK' || Math.sign(r.y - MID) !== side || r.x - LOS < 8) return; if (!tg || r.x > tg.x) tg = r; });
      if (!tg) return false;
      deepChase(d, tg, cv.zy + (tg.y - cv.zy) * CV.HALF_Y, Math.max(d.spd * C.DEEP_CLOSE, mSpd(d, tg)), dt); return true;
    }
    if (CV.READ) {      /* v0.56: the roles left: read rules, and a man with no one to play holds his spot */
      if (role === 'mof') return pmMof(d, cv, t, dt);
      if (role === 'hook') return pmHook(d, cv, t, dt);
      pmHold(d, cv, dt); return true;
    }
    return false;      /* hook, half, middle third: the usual zone */
  }
  /* v0.56 (SIM): a zone defender with no one in his area holds his spot: his depth (never forward), drifting with the QB's eyes */
  function pmHold(d, cv, dt) {
    const LN = d.lean || 0, zx = Math.max(LOS + cv.depth, cv.deep ? d.x : LOS + 1);
    moveToward(d, Math.min(zx, 108), cv.zy + LN, d.spd * (cv.deep ? C.DEEP_DROP : C.ZONE_DROP), dt);
  }
  /* v0.56 (SIM): MIDDLE OF THE FIELD (the Cover 3 / Cover 1 free safety, the Tampa 2 linebacker). He owns the deep middle (MOF_W yd each side;
     the linebacker MOF_W_LB). A receiver past MOF_X there going vertical, or already deep, is a threat. None: he gets to his depth over the
     middle and drifts with the QB's eyes. One: he plays over him. Two or more: he splits the two deepest, deeper than both, ready for either. */
  function pmMof(d, cv, t, dt) {
    const W = d.pos === 'LB' ? CV.MOF_W_LB : CV.MOF_W, LN = d.lean || 0;
    const th = recs.filter(function (r) { return r.rtype !== 'BLOCK' && Math.abs(r.y - MID) < W && r.x - LOS > CV.MOF_X && ((r.vx || 0) > 1.5 || r.x - LOS > 15); })
      .sort(function (a, b) { return b.x - a.x; });
    const SH = CV.SHADE || 0;      /* v1.06 (SIM, COVER.SHADE): the middle safety cheats SHADE yd toward the clearly faster receiver (SHADE_DIFF+ yd/s faster than the next): the man most likely to beat a corner deep */
    let shade = 0; if (SH) { const ws = recs.filter(function (r) { return r.rtype !== 'BLOCK' && r.pos !== 'RB'; }).sort(function (p, q) { return q.spd - p.spd; }); if (ws.length > 1 && ws[0].spd - ws[1].spd >= CV.SHADE_DIFF) shade = SH * (Math.sign(ws[0].y - MID) || 0); }
    if (!th.length) { moveToward(d, Math.max(LOS + cv.depth, d.x), FMID + LN + shade, d.spd * C.DEEP_DROP, dt); return true; }      /* v1.44: the deep middle is the field's */
    const a = th[0], b = th[1];
    if (!b) { deepChase(d, a, a.y + LN * 0.5, Math.max(d.spd * C.DEEP_CLOSE, mSpd(d, a)), dt); return true; }
    const tw = SH && Math.abs(a.spd - b.spd) >= CV.SHADE_DIFF ? SH * (Math.sign((a.spd > b.spd ? a : b).y - (a.y + b.y) / 2) || 0) : 0;      /* v1.06: between two threats, toward the faster */
    if (CV.KEEP) { deepChase(d, a, (a.y + b.y) / 2 + tw + LN * 0.5, Math.max(d.spd * C.DEEP_CLOSE, mSpd(d, a), mSpd(d, b)), dt); return true; }      /* v0.98: two threats: he keeps his cushion on the deeper one, between them */
    chase(d, Math.max(deepX(d, a), deepX(d, b)), (a.y + b.y) / 2 + LN * 0.5, Math.max(d.spd * C.DEEP_CLOSE, mSpd(d, a), mSpd(d, b)), dt); return true;
  }
  /* v0.56 (SIM): HOOK / CURL. He takes the nearest route in his area (within HOOK_R yd; a crosser leaving it is passed on). A short route: he
     plays it from on top. A vertical: he carries him (underneath, inside) to HOOK_CARRY yd past his depth, then lets him go to the safety and
     sinks under him: he walls the dig and the curl. No one: he holds his spot with the QB's eyes. */
  /* #764 point 2: the outermost man underneath on a side owns the flat there: nobody stands outside of him to pass a back on to */
  function edgeUnder(d, cv) {
    if (d.edU !== undefined) return d.edU; const sd = Math.sign(cv.zy - FMID) || 1;
    return d.edU = Math.abs(cv.zy - FMID) > 3 && !defs.some(function (e) { return e !== d && e.cov && e.cov.type === 'zone' && !e.cov.deep && (e.cov.zy - cv.zy) * sd > 3; }) ? sd : 0;
  }
  function pmHook(d, cv, t, dt) {
    const eg = ST0 ? edgeUnder(d, cv) : 0; if (eg && wallOff(d, eg, dt)) return true; if (eg) { let f = null; recs.forEach(function (r) { if (r.rtype === 'BLOCK' || r.x > LOS + CV.FLAT_X || (r.y - cv.zy) * eg < 0 || (r.vy || 0) * eg < 1 && Math.abs(r.y - FMID) < CV.FLAT_DY + 3) return; if (defs.some(function (e) { return e !== d && e.mode === 'cover' && !e.cov.deep && dist(e, r) < dist(d, r); })) return; if (!f || (r.y - f.y) * eg > 0) f = r; }); if (f) { if (ZLp(d, f, dt)) return true; chase(d, f.x + 1, f.y, d.spdFull, dt); return true; } }
    const LN = d.lean || 0, deepEnd = LOS + cv.depth + CV.HOOK_CARRY;
    let tg = null, bd = CV.HOOK_R, sinkOn = null;
    recs.forEach(function (r) {
      if (r.rtype === 'BLOCK' || Math.abs(r.y - cv.zy) > cv.hw + 1 || r.x < LOS + 1) return;
      if (Math.abs(r.vy || 0) > CV.HAND_VY && Math.sign(r.vy) === Math.sign(r.y - cv.zy) && Math.abs(r.y - cv.zy) > cv.hw * CV.HAND_K) return;      /* a crosser leaving his zone is passed on */
      if (r.x > deepEnd) { if (!sinkOn || r.x < sinkOn.x) sinkOn = r; return; }      /* past his carry: the safety's man; he sinks under him */
      const q = dist(d, r); if (q < bd) { bd = q; tg = r; }
    });
    if (tg) {
      if ((tg.vx || 0) > 2 && tg.x > LOS + cv.depth - 1) { chase(d, Math.min(tg.x - 1, deepEnd), tg.y - Math.sign(tg.y - MID) * 0.8, Math.min(d.spdFull, Math.max(d.spd * C.SHORT_CLOSE, tg.spd)), dt); return true; }      /* carry the vertical, inside and under */
      const tx = (tg.vx || 0) > C.MAN_BAIL_VX && d.x > tg.x + 0.5 ? Math.max(tg.x + 0.5, d.x) : tg.x + 0.5;
      if (ZLp(d, tg, dt)) return true;
      chase(d, tx, tg.y, d.spd * C.SHORT_CLOSE, dt); return true;
    }
    if (sinkOn) { moveToward(d, Math.max(d.x, LOS + cv.depth + 2), cv.zy * 0.5 + sinkOn.y * 0.5 + LN * 0.5, d.spd * C.ZONE_DROP, dt); return true; }      /* under the vertical he let go: the dig and curl window */
    pmHold(d, cv, dt); return true;
  }

  /* v0.44 SCRAMBLE DEFENSE (SIM; BD.SMART.PL_*): when the scramble drill starts, every zone defender PLASTERS: he takes the nearest receiver
     in his area (deep men take deep receivers, man defenders stay on their men) and plays him like man, over the top if deep, underneath if
     short. A zone defender left with no one SPIES the QB: he mirrors him a few yards past the line, and comes up once the QB gets near it. */
  function plasterInit() {
    const taken = {}; defs.forEach(function (d) { if (d.cov && d.cov.type === 'man') taken[d.cov.r] = 1; });
    /* #764 (owner, Dec 29: 'yes, looks like mistake'): on a rollout a man with a DEEP zone keeps it; only the men underneath leave theirs, and never for a receiver already PL_DEEP yd deep. Before, it asked how deep he stood at that moment */
    const zs = defs.filter(function (d) { return d.mode === 'cover' && d.cov && d.cov.type !== 'man' && !(ST0 && d.cov.deep); }).sort(function (a, b) { return a.x - b.x; });
    if (ST0) defs.forEach(function (d) { if (d.mode === 'cover' && d.cov && d.cov.type !== 'man' && d.cov.deep) d.plast = { deep: true }; });      /* v0.44: the underneath men pick first (the nearest receivers), then the deep men take what is left, deep ones first */
    zs.forEach(function (d) {
      const deep = !ST0 && d.x - LOS >= SM.PL_DEEP; let best = null, bd = SM.PL_R;
      recs.forEach(function (r, i) { if (taken[i] || r.rtype === 'BLOCK' || r.mode !== 'route') return; if (ST0 && r.x - LOS >= SM.PL_DEEP) return; if (deep && r.x - LOS < SM.PL_DEEP - 4) return; const q = dist(d, r); if (q < bd) { bd = q; best = i; } });
      if (best === null && deep) { const side = Math.sign(QB.y - MID) || 1; let b2 = 1e9; recs.forEach(function (r, i) { if (taken[i] || r.rtype === 'BLOCK' || r.mode !== 'route') return; const q = dist(d, r) - (Math.sign(r.y - MID) === side ? 4 : 0); if (q < b2 && q < SM.PL_R * 1.5) { b2 = q; best = i; } }); }      /* a deep man with no deep receiver drops on top of the nearest one, the QB's side first */
      if (best !== null) { taken[best] = 1; d.plast = { r: best }; } else d.plast = deep ? { deep: true } : { spy: true };
    });
    emit('PLASTER', { n: zs.length });
  }
  function plasterStep(d, dt) {
    if (!state.plaster) { state.plaster = true; plasterInit(); }
    const P = d.plast; if (!P) return false;
    if (P.deep) return false;      /* nobody near: he keeps his deep zone */
    if (P.spy) {
      const near = QB.x >= LOS - SM.SPY_COME, tx = near ? QB.x + 0.5 : Math.max(LOS + SM.SPY_X, Math.min(d.x, LOS + SM.SPY_X + 3)), ty = QB.y;
      chase(d, tx, ty, d.spdFull * (near ? 1 : SM.SPY_K), dt); return true;
    }
    const r = recs[P.r], deep = !ST0 && d.x - LOS >= SM.PL_DEEP - 2, side = Math.sign(QB.y - r.y) || 0;
    const tx = deep ? Math.max(r.x + SM.PL_OVER, d.x - 0.5) : r.x - SM.PL_UNDER, ty = r.y + (deep ? 0 : side * 0.8);      /* deep: over the top, never closer; short: underneath, toward the QB */
    chase(d, tx, ty, Math.max(r.spd, d.spdFull) * 0.97, dt); return true;
  }
  /* v0.54 (SIM): MAN COVERAGE AS A CHASE. The defender plays the receiver as he saw him a reaction time ago (REACT, less for a better defender):
     that spot, carried forward along the receiver's velocity at that moment. So he runs with him stride for stride on a straight line, and on a
     break he keeps going the old way for his reaction time before he turns (the body model then sets how fast he can turn and brake).
     He aims OVER yd over the top (downfield of him) plus the Stage 3 leverage (outside with 1-high help; inside, and trailing underneath with
     2-high help), never comes forward to close his cushion while the receiver is still going deep (he gives ground, faster as the
     cushion runs out, so he is up to speed when the receiver gets to him), and runs at the receiver's speed plus GAIN
     yd/s for each yd he is off his spot, capped at his own top speed. A slower defender loses ground; a faster one closes. */
  /* #782: a corner who stands off backs up sooner and keeps 1.5 yd on top, in man and in a deep zone */
  function offTop(d) { return C.START && d.lookD === 'off' ? 1.5 : 0; }
  /* #862 A LINEBACKER IN MAN COVERAGE: before, only the rating counted, so a linebacker of 5 covered like a cornerback of 5. He sees the break TAU s later, turns at TURN of a DB's rate and has no DB's plant and drive. GRIDIRON only */
  function manStep(d, r, under, lev, dt) {
    const rt = (d.rt && d.rt.def) || 5, lnW = learnW(recs.indexOf(r)); let tau = (d.press && MN.PRESS_TAU ? MN.PRESS_TAU : clamp(MN.REACT - MN.REACT_DEF * (rt - 5), MN.REACT_MIN, MN.REACT_MAX)) * (lnW ? 1 - LNC.TAU * lnW : 1); const H = r.h, n = H.length, top = d.burnT && state.t < d.burnT ? d.spdFull * (1 - BD.LOOK.GAMBLE.BURN * d.shGK) : d.spdFull;      /* v2.12 (#588): a tight corner who lost the hands at the line is a stride behind for BURN_T s */
    if (d.shG) { const GB = BD.LOOK.GAMBLE, q = H[Math.max(0, n - 1 - Math.round(GB.SEE / C.DT))], q0 = H[Math.max(0, n - 2 - Math.round(GB.SEE / C.DT))], v = (q.y - q0.y) / C.DT * Math.sign(d.shG); if (v > GB.VY) { tau *= 1 - GB.SIT * d.shGK; if ((q.x - q0.x) / C.DT < GB.FLATX) under -= GB.UNDER * d.shGK; } else if (v < -GB.VY) tau *= 1 + GB.LOSE * d.shGK; }      /* v2.12 (#588): a break to the side he sits on: he was waiting for it (quicker, inside it and under it); a break the other way: he is late */
    if (LBC && d.pos === 'LB' && !d.press) tau += LBC.TAU;      /* #862: he sees the break later than a DB of the same rating */
    const k = Math.min(n - 1, Math.round(tau / C.DT)), p = H[n - 1 - k], p0 = H[Math.max(0, n - 2 - k)];
    let vx = (p.x - p0.x) / C.DT, vy = (p.y - p0.y) / C.DT;
    if (MN.READ_DECEL) { const j = Math.round(0.1 / C.DT), pa = H[Math.max(0, n - 1 - k - j)], pb = H[Math.max(0, n - 2 - k - j)], vxa = (pa.x - pb.x) / C.DT, ax = (vx - vxa) / (j * C.DT); if (ax < -MN.READ_DECEL && vx > 0) vx = Math.max(0, vx + ax * tau); }      /* v1.22 (SIM, MAN.READ_DECEL): he reads the receiver sinking his hips: when the receiver (as he saw him) is slowing down by READ_DECEL+ yd/s2 going deep, he plays where that slowing takes him (no longer where full speed would), so he does not run past a stop route */
    const edge = MN.SPEED_K && r.pos !== 'RB' ? Math.max(0, (r.spd || 0) - d.spdFull) : 0, cushK = 1 + (MN.SPEED_CUSH || 0) * edge;      /* v0.98 (SIM): against a receiver faster than he is (edge yd/s), he plays SPEED_K yd a yd/s of edge deeper and gives ground SPEED_CUSH x sooner: he concedes the short throw to stay on top */
    const ovr = MN.OVER + (d.offOver || 0) - (lnW ? LNC.OVER * lnW : 0);      /* v1.34: off coverage plays further over the top */
    let tx = p.x + vx * tau + ovr + under + (MN.SPEED_K || 0) * edge, ty = p.y + vy * tau + lev;
    if (MN.MIRROR && p.x < LOS) tx = Math.max(tx, Math.min(d.x, LOS + MN.MIRROR));      /* v0.55: a back still in the backfield: he mirrors him from depth instead of running into the backfield */
    if (vx > 1 && tx < d.x) {      /* the receiver is coming at him from under his cushion: he never comes forward; he gives ground, faster as the cushion runs out */
      const g = d.x - (p.x + vx * tau), vb = Math.min(top, Math.max(MN.BACKPEDAL, vx * clamp(1 - (g - ovr - offTop(d) - (MN.SPEED_K || 0) * edge) / (MN.CUSH * cushK * rzManK), 0, 1)));
      chase(d, d.x + vb * 0.5, ty, Math.min(top, Math.hypot(vb, (ty - d.y) * MN.GAIN)), dt); return;
    }
    const off = Math.hypot(tx - d.x, ty - d.y), spd = Math.min(top, Math.hypot(vx, vy) + MN.GAIN * off);
    chase(d, tx, ty, spd, dt);
  }
  /* v1.04 (SIM) QB SPY. One coverage player (the linebacker nearest the middle who isn't blitzing; else the nearest-middle cover man) leaves his job
     and mirrors the QB SPY.DEPTH yd past the line. If the QB breaks the pocket or steps up to the line, the spy comes after him (he becomes a rusher:
     a tackle behind the line is a sack). Whatever he was covering is left open: that is the price of a spy. */
  function spyPick() {
    let best = null, bs = 1e9; defs.forEach(function (d) { if (d.mode !== 'cover') return; const s = Math.abs(d.y - MID) + (d.pos === 'LB' ? 0 : 20) + (d.x - LOS > 12 ? 10 : 0); if (s < bs) { bs = s; best = d; } });
    spyWant = null; if (!best) return; best.spy = true; state.spy = best.id; emit('SPY', { def: best.id, pos: best.pos });
  }
  function spyStep(d, dt) {
    const SP = BD.SPY;
    if (state.t < SP.T0) return false;
    if (qbm.loose || QB.x >= LOS - SP.COME) {      /* he goes: now a rusher on the QB */
      const i = defs.indexOf(d); if (i >= 0) { defs.splice(i, 1); rushers.push(d); d.mode = 'qbchase'; d.cd = state.t; d.stun = 0; d.spy = false; emit('SPY_GO', { def: d.id }); } return true;
    }
    chase(d, LOS + SP.DEPTH, clamp(QB.y, 2, FW - 2), d.spdFull * SP.K, dt); return true;
  }
  /* v2.20 (#694, setup.def.dbl; the pack's ppnDouble picks him and sets d.dbl = { r, how }): he leaves his zone and helps on one receiver. 'under': between him and the QB; 'over': on top of him. A receiver who blocks or gets out of reach: back to his zone for good */
  function dblStep(d, dt) {
    const B = d.dbl, K = DOUBLE_K, r = recs[B.r]; if (!r || r === carrier || r.rtype === 'BLOCK' || B.how === 'under' && r.x - LOS > K.REACH) { d.dbl = null; return false; }
    if (state.t < K.T0) return false; const px = r.x + (r.vx || 0) * K.LEAD, py = r.y + (r.vy || 0) * K.LEAD;
    if (B.how === 'over') { const ty = clamp(py + clamp(MID - py, -K.OVER_IN, K.OVER_IN), 2, FW - 2), tx = Math.min(Math.max(r.x + K.OVER, (r.vx || 0) > 2 ? Math.min(d.x, r.x + K.OVER_MAX) : 0), C.FIELD_LEN - 2); chase(d, tx, ty, d.spdFull * K.SPD, dt); return true; }
    const qx = QB.x - px, qy = QB.y - py, q = Math.hypot(qx, qy) || 1; chase(d, px + qx / q * K.UNDER, py + qy / q * K.UNDER, d.spdFull * K.SPD, dt); return true;
  }
  /* v2.21 (owner, Dec 29: 'should not be this easy for qb to gain yards') THE NEAREST SHORT MAN COMES UP: a QB who has left the pocket and runs forward is a runner; COME.T s later the underneath man who can cut him off soonest leaves his zone
     and goes at him (his spot is open then: the throw over him is the QB's answer). In man coverage everybody has a man: only one whose man stays in to block. Before, nobody came until the QB was over the line. One man a play */
  function comeUp() {
    if (state.upBy || state.ball.state !== 'held' || isRun || !qbm.loose || (state.trick && !state.trick.done)) return; const K = ST0.COME;
    if ((QB.vx || 0) < K.V || QB.x < LOS - K.X) { state.upT = undefined; return; } if (state.upT === undefined) state.upT = state.t; if (state.t < state.upT + K.T) return;
    let best = null, bt = 1e9; defs.forEach(function (d) { const c = d.cov; if (d.mode !== 'cover' || !c || c.deep || d.spy || d.x - LOS > K.DEEP || (c.type === 'man' && !(recs[c.r] && recs[c.r].rtype === 'BLOCK'))) return;
      const q = dist(d, { x: QB.x + (QB.vx || 0) * 0.6, y: QB.y + (QB.vy || 0) * 0.6 }) / d.spdFull; if (q < bt) { bt = q; best = d; } });
    if (!best) return; state.upBy = best.id; const i = defs.indexOf(best); defs.splice(i, 1); rushers.push(best); best.mode = 'qbchase'; best.cd = state.t; best.stun = 0; best.plast = null; emit('COMES_UP', { def: best.id });
  }
  function updDefenders(dt0) {
    const t = state.t;
    if (banjo) banjoStep();
    if (spyWant && !state.spy) spyPick();
    if (ST0) comeUp();
    defs.forEach(function (d) {
      d.ped = undefined;
      const dt = d.dropK && d.cov && d.cov.type === 'zone' && d.mode !== 'pursue' ? dt0 * d.dropK : dt0;      /* v0.27 = phone v3.25: a fake blitz's dropping lineman, in every zone move and breaking on the ball */
      if (d.tb && state.t >= d.tb && d.mode === 'cover' && state.ball.state === 'air') { d.tb = 0; d.mode = 'ball'; }      /* v0.25: the blind time is over: he breaks on the ball */
      if (ST0 && t < startOf(d) && d.mode === 'cover' && Math.hypot(d.vx || 0, d.vy || 0) < 1) { stand(d); return; }      /* v2.21: he sees the snap first */
      if (d.scrE && state.ball.state === 'air' && thr && t > thr.t0 + SCR.T) { chase(d, Math.max(landSpot.x + 1.5, LOS + 1), clamp(landSpot.y + d.scrE * Math.max(1, SCR.K * dist(d, landSpot)), 1, FW - 1), d.spdFull, dt); return; }
      if (d.mode === 'ball') { if (CT && CT.OWN_SPD) { const tu = CT.THRU && CT.THRU_DEF && thr && thr.rec && thr.rec.thruU; let ek = 1; const EA = CT.EARLY; if (tu && EA && EA.ON && thr) { const spare = thr.t0 + thr.flight - state.t - dist(d, landSpot) / Math.max(d.spdFull || 7, 1); const hg = ST0 ? clamp((thr.flight - 1.4) / 0.8, 0, 1) : 0, eK = (EA.K || 0) * (1 - hg), eT = EA.T - 0.3 * hg; ek = Math.min(d.earlyK === undefined ? 1 : d.earlyK, eK + (1 - eK) * clamp((eT + EA.W - spare) / EA.W, 0, 1));      /* #770: the longer the ball hangs (1.4 to 2.2 s), the sooner a man with time to spare plays the ball itself; before, he waited 1.5 yd behind the catch */ d.earlyK = ek; }      /* v1.82 (CATCH.EARLY): a defender who will get to the spot with time to spare plays the spot itself, not THRU_DEF past it (he sits on the route); kept once set */
        moveToward(d, landSpot.x + (tu ? tu.x * CT.THRU_DEF * ek : 0), landSpot.y + (tu ? tu.y * CT.THRU_DEF * ek : 0), CT.DEEPH ? d.spdFull * (1 - (1 - CT.DEEPH.SPD) * deepU(landSpot.x)) : d.spdFull, dt); return; }      /* v1.62 (CATCH.THRU_DEF): with the target running through the catch, a defender breaks to where he is going (THRU_DEF yd past the spot) */ const und = d.cov && d.cov.type === 'man' && recs[d.cov.r].x > d.x + C.MAN_UNDER; moveToward(d, landSpot.x, landSpot.y, wrS * (und ? 1 : C.TRACK_MULT) * C.TRACK_DEF, dt); return; }      /* v0.53 (SIM): his own speed */      /* v0.25 = v3.19: 1.0 x (not 1.15) when underneath his man */
      if (d.mode === 'pursue') { if (state.t < d.stun) { stunStep(d, dt); return; } pursue(d, carrier, d.spdFull, dt, C.PURSUE_LEAD); return; }
      if (d.mode !== 'cover') { stand(d); return; }
      if (d.flea && t >= d.flea.t0) { if (t < d.flea.t1 && (!thr)) { chase(d, Math.max(recs[4].x, LOS - 1), recs[4].y, d.spdFull * BD.TRICK.SPD, dt); return; } d.flea = null; }      /* v1.94: he plays the run */
      if (d.pab && t >= d.pab.t0) { if (t < d.pab.t1 && state.ball.state === 'held' && !qbm.loose) { if (bootLike()) chase(d, LOS + 2.5, d.y + (recs[4].y - state.qb.roll.s * 3 - d.y) * BOOT.FLOW, d.spdFull * BOOT.SPD, dt); else chase(d, LOS + 1, d.y + (recs[4].y - d.y) * 0.3, d.spdFull * BD.PLAYACT.SPD, dt); return; } d.pab = null; }      /* v1.95: he steps up for the run */
      if (d.spy) { if (state.ball.state === 'held' && !carrier) { if (spyStep(d, dt)) return; } else { d.spy = false; if (state.ball.state === 'air') { d.mode = 'ball'; return; } } }      /* v1.04: the spy mirrors the QB; once the ball is out he goes to it */
      if (d.bite && t >= d.bite.t0 && t < d.bite.t1 && state.ball.state === 'held') { chase(d, d.bite.x, d.bite.y, d.spdFull * EY.BITE_SPD, dt); return; }      /* v0.33: he bites on the pump fake */
      if (d.jump && state.ball.state === 'held' && t < d.jump.t1) { const r = recs[d.jump.r]; chase(d, r.x + (r.vx || 0) * EY.JUMP.LEAD, r.y + (r.vy || 0) * EY.JUMP.LEAD, d.spdFull, dt); return; }      /* v1.32 (SIM, EYES.JUMP): he jumps the route the QB is staring at: drives on where the receiver is going */
      if (d.dbl && dblStep(d, dt)) return;      /* v2.20 (#694): the second man on the favorite receiver */
      if (SM && SM.PL_R && state.scrDrill && state.ball.state === 'held' && t >= d.delay && d.cov && d.cov.type !== 'man' && plasterStep(d, dt)) return;      /* v0.44: plaster on a scramble */
      pedV(d, d.cov);
      const cv = d.cov, LN = d.lean || 0;      /* v0.33 (SIM): a zone defender with no receiver to play drifts with the QB's eyes (d.lean) */
      if (t < d.delay && !(MN && MN.NO_READ && cv.type === 'man' && !(d.beatT && t < d.beatT))) { moveToward(d, d.x + 10, d.y, C.BACKPEDAL, dt); return; } /* RULES 4: backpedals while he reads (v0.68 SIM: not a man defender: his lag is in manStep) */
      if (C.ALIVE && cv.type === 'zone' && thr && state.ball.state === 'air' && state.t > thr.t0 + C.ALIVE.FLOW_T && !d.tb && !recs.some(function (r) { return r.rtype !== 'BLOCK' && dist(r, d) < C.ALIVE.FLOW_R; })) { chase(d, landSpot.x + (landSpot.x < d.x ? 2 : 0), landSpot.y, d.spdFull * C.ALIVE.FLOW_K, dt); return; }      /* v2.20 (ALIVE; ARCADE): the ball is thrown elsewhere and nobody is near him: he starts toward it instead of standing on his spot until the catch */
      if (cv.type === 'man') {
        const r = recs[cv.r];
        let ms = r.spd * C.MAN_SPD * cv.slow, ax = r.x + C.MAN_OFF, lev = 0;
        if (CV && state.live && d.pos === 'DB' && r.pos !== 'RB') {      /* v0.37 leverage: 1-high man = outside (force him in to the safety), 2-high man = inside and trail underneath, no help = inside */
          const lsc = LIVE_BY_ID[state.live.scheme], out = Math.sign(r.y - MID) || 1, hi = lsc ? lsc.hi : 1;
          if (hi === 1) lev = out * CV.LEV; else { lev = -out * CV.LEV; if (hi === 2) ax = r.x - CV.TRAIL_X; }
          if (d.lookSh) lev = d.lookSh * out * CV.LEV + (d.shG || 0);      /* v1.50 (BODY.LOOK): a corner shaded inside plays inside leverage, outside plays outside (head-up keeps the coverage's rule) */
        }
        if (MN) { manStep(d, r, ax - r.x - C.MAN_OFF, lev, dt); return; }      /* v0.54 (SIM) */
        if (r.x - LOS < C.MAN_DRIVE_X && r.vx < C.MAN_DRIVE_VX && d.x > r.x + C.MAN_DRIVE_D) { chase(d, r.x + C.MAN_DRIVE_OFF, r.y, Math.max(ms, d.spdFull * (DS ? 1 : C.PRE_DEF)), dt); return; }      /* v0.25 = phone v3.32: drive downhill on a short route */
        if (r.vx > C.MAN_BAIL_VX && d.x > ax) { chase(d, Math.max(ax, d.x + r.vx * C.MAN_BAIL_LEAD), r.y, ms * C.MAN_BAIL_SPD, dt); return; }      /* v0.24 = phone v3.01: he bails with a receiver running at him, never comes forward */
        /* v0.24 = phone v2.93: more than 4 yd from his aim point he runs spdFull*.95 until within 4 (the TE/LB slow factor stays on the normal speed) */
        if (C.MAN_CATCH && t < C.MAN_CATCH_T && Math.hypot(d.x - ax, d.y - r.y) > C.MAN_CATCH_D) ms = Math.max(ms, d.spdFull * C.MAN_CATCH);
        chase(d, ax, r.y + lev, ms, dt);
      } else if (cv.live) {
        if (CV && pmStep(d, cv, t, dt)) return;      /* v0.37: the coverage's own rules (pattern match) */      /* v0.15.1: the phone's zoneStep (v1.62) for a FULL scheme; BASIC keeps the lab's own zone below */
        if (thr && state.ball.state === 'air' && !(CT && CT.ZAIR && landSpot.x - state.los < CT.ZAIR) && dist(d, landSpot) < 6) { moveToward(d, landSpot.x, landSpot.y, d.spd * 0.8, dt); return; }      /* the ball is up and lands within 6 yd of him: he runs at it */
        const deep = cv.deep, xa = deep ? LOS + cv.depth - 9 : LOS + 1, xb = LOS + cv.depth + (deep ? 1e9 : C.SHORT_KEEP);      /* v0.24: deep box has no back edge (phone v2.93); shallow keeps to depth+11 (v2.99) */
        const inBox = function (r) { return Math.abs(r.y - cv.zy) < cv.hw && r.x >= xa && r.x <= xb; };
        let tgt = null, bd = 99;
        if (t > d.delay + C.ZONE_DELAY) {
          if (deep) {      /* v0.24 = phone v2.68/v2.93: the DEEPEST receiver in his zone at any distance; he keeps a lock while that receiver stays past xa and within hw+4 of the zone */
            let bs = -99;      /* v0.25 = phone v3.32: the most dangerous receiver: depth + 1.5 x the nearest other defender (cap 8); 3 yd wider past 10; blockers skipped */
            recs.forEach(function (r) {
              if (r.rtype === 'BLOCK' || !(Math.abs(r.y - cv.zy) < cv.hw + (r.x >= LOS + C.DEEP_WIDE_X ? C.DEEP_WIDE : 0) && r.x >= xa)) return;
              let o = 99; defs.concat(rushers).forEach(function (e) { if (e !== d) o = Math.min(o, dist(e, r)); });
              const sc = (r.x - LOS) + C.DEEP_SCORE_K * Math.min(o, C.DEEP_SCORE_CAP); if (sc > bs) { bs = sc; tgt = r; }
            });
            const lk = d.zl;
            if (lk && lk.x >= xa && Math.abs(lk.y - cv.zy) < cv.hw + C.DEEP_LOCK_W && (!tgt || tgt.x <= lk.x)) tgt = lk;
            d.zl = tgt;
          } else recs.forEach(function (r) {      /* shallow: nearest within 6; past depth+4 only if no other pass defender is within 5 yd of him (phone v2.99) */
            if (!inBox(r)) return; const q = dist(d, r);
            if (CV && Math.abs(r.vy || 0) > CV.HAND_VY && Math.sign(r.vy) === Math.sign(r.y - cv.zy) && Math.abs(r.y - cv.zy) > cv.hw * CV.HAND_K) return;      /* v0.37: a crosser leaving his zone is passed on to the next defender */
            if (r.x > LOS + cv.depth + 4 && defs.some(function (e) { return e !== d && e.mode === 'cover' && dist(e, r) < C.SHORT_ALONE; })) return;
            if (q < 6 && q < bd) { bd = q; tgt = r; }
          });
        }
        if (tgt && deep) {
          let tx = tgt.vx > C.MAN_BAIL_VX ? Math.max(tgt.x + C.DEEP_OVER, d.x) : Math.max(tgt.x + C.DEEP_OVER, Math.min(d.x, tgt.x + C.DEEP_CUSHION));      /* up to 4 yd cushion; never forward while the receiver comes at him (v3.01) */
          tx += Math.max(0, tgt.vx) * C.DEEP_LEAD;
          const ty = tgt.y + LN * 0.5;      /* v0.25 = phone v3.32: he plays the one receiver (no split); v0.33: half the eyes' pull */
          chase(d, tx, ty, Math.max(d.spd * C.DEEP_CLOSE, mSpd(d, tgt)), dt);      /* as fast as the receiver (v2.99) */
        } else if (tgt) {
          const tx = tgt.vx > C.MAN_BAIL_VX && d.x > tgt.x + 0.5 ? Math.max(tgt.x + 0.5, d.x) : tgt.x + 0.5;      /* v3.01: no charging a receiver running past him */
          const ZL = BD && BD.ZLANE && BD.ZLANE.ON ? BD.ZLANE : null;      /* v1.66 (BODY.ZLANE): an underneath zone defender walls off the throwing lane: he stands CUSH yd from the receiver on the line to the QB (NFL: the hook/curl defender sits in the window), not half a yard off him */
          if (ZL) { const qx = QB.x - tgt.x, qy = QB.y - tgt.y, qd = Math.hypot(qx, qy) || 1; chase(d, tgt.x + qx / qd * ZL.CUSH, tgt.y + qy / qd * ZL.CUSH, d.spd * C.SHORT_CLOSE, dt); }
          else chase(d, tx, tgt.y, d.spd * C.SHORT_CLOSE, dt);
        } else if (deep) moveToward(d, Math.min(LOS + cv.depth, d.x0 + t * C.DEEP_DROP_SPD, 108), cv.zy + LN, d.spd * C.DEEP_DROP, dt);      /* v2.99: deep drop 8 yd/s at .9 */
        else moveToward(d, Math.min(LOS + cv.depth, d.x0 + t * 6, 108), cv.zy + LN, d.spd * C.ZONE_DROP, dt);
      } else {
        const zx = LOS + cv.depth;
        let tgt = null;
        if (t >= d.delay + C.ZONE_DELAY) {
          const rd = cv.deep ? C.ZONE_READ_DEEP : C.ZONE_READ_SHORT; let bs = 1e9;
          recs.forEach(function (r) {
            if (Math.abs(r.y - cv.zy) > cv.hw + 1.5 || Math.hypot(r.x - zx, r.y - cv.zy) > rd) return;
            const sc = Math.hypot(r.x - zx, r.y - cv.zy) - 0.12 * (r.x - LOS) * (cv.deep ? 1 : 0);
            if (sc < bs) { bs = sc; tgt = r; }
          });
        }
        if (tgt) chase(d, tgt.x + (cv.deep ? C.DEEP_OVER : C.SHORT_OFF), tgt.y + (cv.deep ? LN * 0.5 : 0), d.spd * (cv.deep ? C.DEEP_CLOSE : C.SHORT_CLOSE), dt);
        else moveToward(d, zx, cv.zy + LN, d.spd * C.ZONE_DROP, dt);
      }
    });
  }

  /* ---------- the ball: flight, catch, interception ---------- */
  /* v0.53 (SIM): how long after the throw a defender breaks on the ball. A zone defender (eyes on the QB) or a man defender facing within SEE rad of the QB sees it leave and breaks after REACT;
     with his back to the QB (running with a receiver) he only knows when the receiver looks back and reaches: BACK_LATE s before it gets there,
     and he never sees the ball itself (p.blindBall: he can only play through the receiver's hands). */
  function deepU(x) { const H = CT && CT.DEEPH; return H && H.ON ? clamp((x - state.los - H.FROM) / H.W, 0, 1) : 0; }      /* v1.91 (CATCH.DEEPH, STADIUM ARCADE): 0 on a short ball, 1 on a deep one; missing = 0 = as before */
  function catchReact(p, land, flight) {
    const f = p.facing !== undefined ? p.facing : (p.bh || 0), a = Math.atan2(QB.y - p.y, QB.x - p.x); let df = Math.abs(a - f); while (df > Math.PI) df = Math.abs(df - 2 * Math.PI);
    const rt = (p.rt && p.rt.def) || 5;
    if (df <= CT.SEE || (p.cov && p.cov.type !== 'man')) { p.blindBall = false;      /* a zone defender has his eyes on the QB even while he runs */
       return Math.max(0.05, CT.REACT - CT.REACT_DEF * (rt - 5)); }
    if (p.lookD === 'off' && p.cov) { const r = recs[p.cov.r]; if (r && p.x > r.x + BD.LOOK.GAMBLE.TOP) { p.blindBall = false; return CT.REACT + BD.LOOK.GAMBLE.BALL_T; } }      /* v2.12 (#588): a corner playing off, still on top of his man, has the ball in front of him */
    p.blindBall = true; return Math.max(CT.REACT, flight - CT.BACK_LATE);
  }
  /* v0.53 (SIM): the ball gets to its spot. Whoever is there plays it: every receiver and every pass defender within REACH + LUNGE yd of the spot.
     A defender who saw the ball and is INT_EDGE yd closer than the receiver plays it himself (a pick or a knock-down). Otherwise each defender who gets to the
     catch within SECURE s tries to get it out (more the sooner he is there; through the hands only if he never saw it), then the receiver tries to catch it
     (his hands, less on a lunge). No ring, no separation bonus: position at the moment the ball arrives decides it. */
  function closeT(d, L, q) {      /* how long he needs to get a hand to the spot from how he is moving now (his speed toward it, plus his acceleration) */
    const s = Math.max(0, q - CT.REACH); if (s <= 0) return 0;
    const v = Math.max(0, ((d.vx || 0) * (L.x - d.x) + (d.vy || 0) * (L.y - d.y)) / Math.max(q, 1e-6)), a = accOf(d);
    return (-v + Math.sqrt(v * v + 2 * a * s)) / a;
  }
  function catchLand(L, oob) {
    const ball = state.ball, RM = CT.REACH + CT.LUNGE;
    if (thr && thr.junk) { ball.height = 0; return incomplete('THROWN_AWAY'); }      /* v1.25 (BODY.JUNK): a throw-away: it hits the grass (or goes out of bounds) */
    let rec = null, rq = 1e9;
    recs.forEach(function (r) { if (r.rtype === 'BLOCK' && r.mode !== 'ball') return; const q = dist(r, L); if (q < rq) { rq = q; rec = r; } }); if (ST0 && thr && thr.rec && rec !== thr.rec && dist(thr.rec, L) <= RM) { rec = thr.rec; rq = dist(rec, L); }      /* v2.21: if the man it was thrown to can reach it, it is his */
    const GB = CT.GRAB && state.grab && thr && thr.rec && rec === thr.rec ? CT.GRAB : null, dvU = GB && state.grab.move === 'dive' ? GB.DIVE : 0;      /* v1.93: his dive */
    if (rq > RM + dvU) rec = null;
    const H = thr.ln ? thr.h1 : null, over = function (p) { return H !== null && p.top !== undefined && H > p.top; };      /* v0.64: the ball's height when it gets there */
    let why0 = 'NO_RECEIVER';
    if (H !== null && H < CT.LOW) { if (!oob) return incomplete('LOW'); }
    if (rec && over(rec)) { rec = null; why0 = 'OVERTHROWN'; }      /* over his head, even jumping */
    const ds = defs.concat(rushers).filter(function (d) { return d.mode !== 'rush' && d.mode !== 'qbchase' && !over(d) && dist(d, L) <= RM + (d.spdFull || 8) * CT.SECURE + 1; })
      .map(function (d) { const q = dist(d, L); return { d: d, q: q, ta: closeT(d, L, q), saw: !d.blindBall && d.mode === 'ball' }; }).sort(function (a, b) { return a.q - b.q; });
    if (!rec && !ds.length) ball.height = 0;
    if (oob && CT.SIDELINE && rec && L.x >= 0 && L.x <= C.FIELD_LEN && rec.y > CT.SIDELINE.IN && rec.y < FW - CT.SIDELINE.IN && rng() < CT.SIDELINE.FEET) oob = false;      /* v0.73 (SIM): a ball coming down at (or past) the sideline that his man can reach with his feet still in: he catches it in bounds (the toe tap); the ball's landing spot is not where he catches it */
    if (oob) return incomplete('OOB');
    const dr = function (d) { return (d.rt && d.rt.def) || 5; };
    const lungeK = function (q) { return q <= CT.REACH ? 1 : 1 - CT.LUNGE_K * (q - CT.REACH) / CT.LUNGE; };
    const hgtK = function (p) { return H === null || p.reach === undefined ? 1 : clamp(1 - CT.HIGH_K * Math.max(0, H - p.reach) - CT.LOW_K * Math.max(0, CT.COMF - H), 0.2, 1); };      /* v0.64: a jump or a scoop is harder */
    const hpK = function (d) { return H === null || !rec || d.top === undefined || H <= Math.min(rec.reach, d.reach) ? 1 : clamp(1 + CT.HP_K * (d.top - rec.top), 0.3, 1.7); };      /* v0.64: a high ball goes to whoever gets higher */
    const dU = deepU(L.x), DH = dU > 0 ? CT.DEEPH : null, dI = (DH ? 1 - (1 - DH.INT) * dU : 1) * (CT.PICK === undefined ? 1 : CT.PICK), dP = DH ? 1 - (1 - DH.PBU) * dU : 1;      /* v1.91 (CATCH.DEEPH) */
    const ID = !C.START && CT.INTD && CT.INTD.ON ? CT.INTD : null, dB = ID ? clamp((L.x - state.los - ID.FROM) * ID.K, 0, ID.MAX) : 0;      /* v1.70 (CATCH.INTD): on a ball thrown past FROM air yards, a defender in position catches more of what he gets his hands on (K a yard, up to MAX): he has had time to find it. NFL 2023: about 1 interception to 4.3 balls defended (the lab had 1 to 8), and picks on 10+ yd balls 4.7-5.1% (lab 1.3-2.7%) */
    const first = ds.find(function (e) { return e.saw && e.q <= RM; });
    if (first && (!rec || first.q <= rq - CT.INT_EDGE)) {      /* he is there first: his ball */
      const pk = clamp((rec ? CT.INT_HANDS : CT.INT_FREE) + dB + CT.INT_DEF * (dr(first.d) - 5), 0.05, 0.9) * lungeK(first.q) * hgtK(first.d) * dI;
      if (rng() < pk) return intercept(first.d);
      return incomplete(rec ? 'BROKEN_UP' : why0, first.d);
    }
    if (!rec) return incomplete(why0);
    for (let i = 0; i < ds.length; i++) {      /* defenders at the catch point try to get it out, the nearest first */
      const e = ds[i]; if (e.ta >= CT.SECURE) continue;      /* he gets to the catch while it is being secured */
      const p = (GB && GB.PBU ? GB.PBU : 1) * clamp(CT.PBU + CT.PBU_DEF * (dr(e.d) - 5), 0.05, 0.95) * Math.pow(1 - e.ta / CT.SECURE, CT.LATE_POW || 1) * (e.saw ? 1 : CT.PBU_BLIND) * hpK(e.d) * (CT.PBU_ZONE && e.d.cov && e.d.cov.type === 'zone' && L.x - state.los < (CT.PBU_ZONE_X || 99) ? CT.PBU_ZONE : 1) * dP;      /* v1.73 (CATCH.PBU_ZONE): a zone defender coming to the catch knocks it away less than one on the man (NFL 2023, 0-9 air yards, 1-2 yd of room at the arrival: caught 69% vs zone, 65% vs man; the lab had 55% vs zone, 69% vs man) */
      if (rng() < p) { if (e.saw && e.q <= RM && e.q - rq < CT.INT_EDGE && rng() < (CT.TIP + dB) * dI) return intercept(e.d); return incomplete('BROKEN_UP', e.d); }
    }
    const lk = dvU ? (rq <= CT.REACH ? 1 : 1 - CT.LUNGE_K * (rq - CT.REACH) / (CT.LUNGE + dvU)) : lungeK(rq), hk = hgtK(rec);
    let pc = clamp(CT.HANDS + CT.HANDS_K * (rec.cat - 5), 0.5, 0.99) * lk * hk;
    if (thr.bullet && thr.d < CT.BULLET_D) pc -= CT.BULLET_CLOSE;
    if (rng() < pc) return complete(rec);
    return incomplete(CT.MISS_WHY && lk < CT.MISS_WHY ? 'REACHED' : CT.MISS_WHY && hk < CT.MISS_WHY ? (H !== null && H > (rec.reach || 0) ? 'TOO_HIGH' : 'TOO_LOW') : 'DROPPED');      /* v1.12: a miss on a hard ball (a lunge, a jump, a scoop: catch chance cut below MISS_WHY) is named for it; DROPPED is a ball he had */
  }
  function catchChance(r, thrownDist, bullet, dd, nd, miss) {
    const acc = QB.rt.acc;
    let pc = C.CATCH_BASE + C.CATCH_GAP * Math.min(dd, 5) + C.CATCH_REC * (r.cat - 5) + C.CATCH_QB * (acc - 5)
      - C.CATCH_DEPTH * Math.max(0, thrownDist - C.CATCH_DEPTH_FROM) - C.CATCH_DEF * ((nd ? nd.rt.def : 5) - 5)
      - C.CATCH_MISS * Math.max(0, miss - C.CATCH_MISS_FROM) - (thr && thr.to.x - LOS >= C.CONTEST_DEEP ? C.CONTEST_K_DEEP : C.CONTEST_K) * Math.max(0, C.CONTEST_FROM - dd) - (bullet ? C.BULLET_PC : 0);
    pc = clamp(pc, C.PC_MIN, C.PC_MAX);
    if (dd >= C.OPEN_DD) pc = Math.max(pc, C.OPEN_PC - (bullet ? C.BULLET_PC : 0));
    return pc;
  }
  function nearestDefNot(p, skip) { let b = null, bd = 1e9; state.players.forEach(function (q) { if (q.side !== 'def' || skip(q)) return; const d = dist(p, q); if (d < bd) { bd = d; b = q; } }); return { d: b, dd: bd }; }
  function nearestDef(p) { let b = null, bd = 1e9; state.players.forEach(function (q) { if (q.side !== 'def') return; const d = dist(p, q); if (d < bd) { bd = d; b = q; } }); return { d: b, dd: bd }; }
  function intP(base, d, qbTerm) { return clamp(base + C.INT_DEF_K * (d.rt.def - 5) + (qbTerm ? C.INT_QB_K * (5 - QB.rt.acc) : 0), 0, 1); }
  function resolveLanding() {
    const L = thr.to, bullet = thr.bullet, ball = state.ball;
    ball.x = L.x; ball.y = L.y; ball.height = thr && thr.ln ? thr.h1 : CATCH_H;
    const oob = L.y <= C.OOB_MARGIN || L.y >= FW - C.OOB_MARGIN || L.x < 0 || L.x > C.FIELD_LEN;
    if (CT && thr && thr.batted) return incomplete('BATTED', batV ? rushers.concat(defs).find(function (q) { return q.id === batV.id; }) : null);      /* v0.60: knocked down at the line */
    if (CT) return catchLand(L, oob);      /* v0.53 (SIM) */
    const R = ringR(QB.rt.acc, bullet);
    let rec = null, rd = 1e9;
    recs.forEach(function (r) { const q = dist(r, L); if (q <= R && q < rd) { rd = q; rec = r; } });
    const nl = PR ? nearestDefNot(L, function (q) { return q.mode === 'rush' || q.mode === 'qbchase'; }) : nearestDef(L);      /* v0.50 (SIM): a pass rusher (still rushing or chasing the QB) does not pick off a pass that lands by him */
    if (!rec && !(nl.d && nl.dd <= C.LOOSE_R)) ball.height = 0;      /* v0.30: nobody there: the ball hits the grass */
    if (oob) return incomplete('OOB');
    if (!rec) {
      if (nl.d && nl.dd <= C.LOOSE_R && rng() < intP(C.INT_OPEN, nl.d, false)) return intercept(nl.d);
      return incomplete('NO_RECEIVER');
    }
    const nr = nearestDef(rec), dd = nr.dd;
    if (nl.d && nl.dd <= C.CONTEST_R && rd - nl.dd >= C.CONTEST_EDGE && rng() < intP(C.CONTEST_P, nl.d, true)) return intercept(nl.d);
    const pc = catchChance(rec, thr.d, bullet, dd, nr.d, rd);
    if (rng() < pc) return complete(rec);
    if (nl.d && nl.dd <= C.FAIL_R && rng() < intP(C.INT_FAIL, nl.d, true)) return intercept(nl.d);
    return incomplete('DROPPED');
  }
  /* #863 a ball caught behind the line or just past it (a screen, a swing): the man who can be outside of the ball first has the edge, as on a run. Before, everybody ran straight at the ball and the way outside was always right */
  function screenEdge(r) { const sg = Math.sign(r.y - MID) || 1; let w = null, wq = 0; defs.concat(rushers).forEach(function (d) { d.scrE = 0; if (d.pos === 'DL' || d.x - LOS > CORNER.DEEP + 3 || (d.y - r.y) * sg < -SCR.IN) return; const tx = r.x + 1.5, ty = r.y + sg * 1.5, q = Math.hypot(d.x + (d.vx || 0) * 0.4 - tx, d.y + (d.vy || 0) * 0.4 - ty) / (d.spdFull || 7); if (!w || q < wq) { w = d; wq = q; } }); if (w) { w.cside = sg; w.deep = false; w.scrE = sg; } }
  function complete(r) {
    const ball = state.ball; ball.state = 'carried'; ball.carrier = r.id;
    if (state.grab && state.grab.id === r.id && CT && CT.GRAB) { const G = CT.GRAB, dv = state.grab.move === 'dive'; state.grab.caught = true; state.grab.up = r2(state.t + (dv ? G.DOWN : G.HANG)); if (dv) { r.downT = state.t + G.DOWN; r.vx = 0; r.vy = 0; r.bv = 0; } else { r.vx *= G.SLOW; r.vy *= G.SLOW; r.bv = (r.bv || 0) * G.SLOW; } }
    else if (state.grab) state.grab.caught = false;      /* a teammate got there first */
    if (r.leapU) { r.top -= r.leapU; r.reach -= r.leapU; r.leapU = 0; }
    carrier = r; r.mode = 'run'; r.catchX = r.x; r.catchT = state.t; state.yac = true;      /* v0.29: the lab hands the stick to you now */
    r.safe = BD && BD.NO_SAFE ? 0 : (r.x - LOS >= C.SAFE_LONG || state.defense === 'MAN' || (state.live && (C.SAFE_MAN.indexOf(state.live.scheme) >= 0 || state.live.man))) ? 0 : C.TK_SAFE;      /* v0.27: an ADVANCED man scheme (family M) too */      /* v0.25 = phone v3.13/v3.21 */
    emit('CATCH', BD ? { receiver: r.id, x: r2(r.x), y: r2(r.y), air: r2(r.x - LOS), room: r2(roomAt(r)) } : { receiver: r.id, x: r2(r.x), y: r2(r.y), air: r2(r.x - LOS) });      /* v1.00: room = the nearest defender when the ball got there */
    defs.concat(rushers).forEach(function (d) { d.mode = 'pursue'; d.cd = 0; d.stun = 0; d.cside = 0; d.deep = BD && BD.PURSUIT ? d.x - r.x >= BD.PURSUIT.DEEP_X : false; });
    if (ST0 && !defs.some(function (d) { return d.scrE; }) && r.x < LOS + 2) screenEdge(r); else if (ST0) defs.forEach(function (d) { if (d.scrE) { d.cside = d.scrE; d.deep = false; } });
    if (ST0) recs.forEach(function (o) { if (o.rtype === 'BLOCK' && o.wb && o !== r && dist(o, o.wb) < 2.5) { o.mb = o.wb; o.mbT = state.t + 0.9; o.wb.mode = 'blocked'; o.wb.bk = o; } });      /* v0.32: after a catch, a defender 8+ yd past the catch is the deep man */
  }
  function helpOf(d) { return d.cov && d.cov.type === 'man' && thr && thr.rec && recs[d.cov.r] === thr.rec ? 'MAN' : d.pos === 'DB' && d.x0 - LOS >= 8 ? 'SAFETY' : d.pos === 'DL' ? 'LINEMAN' : 'ZONE'; }      /* v1.00: who made the play on the ball: the target's own man, a safety coming over, a zone defender, a lineman */
  function roomAt(r) { let m = 99; defs.concat(rushers).forEach(function (q) { m = Math.min(m, dist(q, r)); }); return m; }
  function incomplete(why, by) {
    if (state.grab) state.grab.caught = false;
    state.ball.state = 'dead'; state.ball.height = 0;      /* v0.30: an incomplete pass ends on the grass */
    const ie = by ? { why: why, target: thr.rec ? thr.rec.id : null, by: by.id } : { why: why, target: thr.rec ? thr.rec.id : null }; if (BD && thr.rec) ie.room = r2(roomAt(thr.rec)); if (BD && by) ie.help = helpOf(by); emit('INCOMPLETE', ie); if (thrRec) thrRec.why = why + (ie.help ? '/' + ie.help : '');      /* v1.43: why it fell (for the by-route numbers) */      /* v0.63: who knocked it down */
    whistle('INCOMPLETE', null, 0);
  }
  function intercept(d) {
    if (state.grab) state.grab.caught = false;
    state.ball.state = 'picked'; state.ball.carrier = d.id; d.stat.pk = 1; if (thrRec && BD) thrRec.why = 'INT/' + helpOf(d);
    emit('INTERCEPTION', BD ? { defender: d.id, x: r2(d.x), y: r2(d.y), help: helpOf(d) } : { defender: d.id, x: r2(d.x), y: r2(d.y) });
    const RT = BD && BD.RET && BD.RET.ON ? BD.RET : null;      /* v1.53 (SIM, BODY.RET; bulletin #332): the pick is run back */
    if (RT) { const own = C.FIELD_LEN - C.GOAL_X;
      if (xCap < 1e8 || noRet || d.x >= C.GOAL_X) { retInfo = { px: r2(d.x), py: r2(d.y), ex: r2(d.x), ey: r2(d.y), by: d.id, tkl: null, td: false, tb: d.x >= C.GOAL_X && xCap >= 1e8, two: xCap < 1e8, oob: false }; return whistle('INTERCEPTED', d, 0); }      /* in his own end zone: a touchback; on a two-point try: dead at once */
      retStart(d, RT, own); return; }
    whistle('INTERCEPTED', d, 0);
  }
  /* v0.64 (SIM) THE LANE: a defender the ball passes on its way (not at the catch point: catchLand has that) can get a hand on it if he sees it and it is under his top reach.
     He gets one try, where the ball passes closest to him. A lob over a linebacker goes over him; a bullet he can reach does not. */
  function facesThrow(d) { const f = d.facing !== undefined ? d.facing : (d.bh || 0), a = Math.atan2(thr.from.y - d.y, thr.from.x - d.x); let df = Math.abs(a - f); while (df > Math.PI) df = Math.abs(df - 2 * Math.PI); return df <= CT.SEE; }
  function laneCheck(b) {
    const L = thr.to;
    if (Math.hypot(L.x - b.x, L.y - b.y) <= CT.REACH + CT.LUNGE) return;
    const all = defs.concat(rushers);
    for (let i = 0; i < all.length; i++) {
      const d = all[i]; if (d.top === undefined || d.mode === 'rush' || d.mode === 'qbchase' || d.mode === 'blocked') continue;
      const st = thr.ln[d.id], q = Math.hypot(d.x - b.x, d.y - b.y);
      if (st && st.done) continue;
      if (q <= CT.LANE_R && (!st || q < st.q)) { thr.ln[d.id] = { q: q, h: b.height }; continue; }      /* still closing on it */
      if (!st) continue;
      st.done = true;      /* the ball is past him: his one try, at its closest */
      if (st.h > d.top || st.h < CT.LOW || d.blindBall || !((d.cov && d.cov.type === 'zone') || facesThrow(d))) continue;
      const rt = (d.rt && d.rt.def) || 5, hk = st.h > d.reach ? Math.max(0.2, 1 - CT.HIGH_K * 2 * (st.h - d.reach)) : 1;
      if (rngH() < clamp(CT.LANE_P + CT.LANE_DEF * (rt - 5), 0.05, 0.8) * (1 - st.q / CT.LANE_R) * hk) {
        if (rngH() < CT.LANE_INT) return intercept(d);
        return incomplete('TIPPED', d);
      }
    }
  }
  function updBall(dt) {
    const b = state.ball;
    if (state.trick && (!state.trick.done || state.trick.phase === 'pitch') && b.state !== 'held') return;      /* v1.94: trickStep has the ball */
    if (b.state === 'held') { b.x = QB.x; b.y = QB.y; b.height = 1.2; }
    else if (b.state === 'air') {
      const u = (state.t - thr.t0) / thr.flight;
      if (u >= 1) { resolveLanding(); return; }
      b.x = thr.from.x + (thr.to.x - thr.from.x) * u; b.y = thr.from.y + (thr.to.y - thr.from.y) * u;
      if (thr.ln) { b.height = thr.h0 * (1 - u) + thr.h1 * u + thr.peak * 4 * u * (1 - u); laneCheck(b); return; }      /* v0.64 (SIM): the ball's real height, and the defenders it passes */
      b.height = 1.2 * (1 - u) + CATCH_H * u + thr.peak * 4 * u * (1 - u);      /* v0.30: the ball comes down to the catcher's chest (CATCH_H), not his feet: drawing only */
    } else if (b.state === 'carried') { b.x = carrier.x; b.y = carrier.y; b.height = 0.9; }
  }

  /* ---------- after the catch ---------- */
  /* v0.29: the catcher is yours. Until you touch the stick (or juke) the game runs him as before (straight, sliding away from a tackler in front);
     from your first push on, he runs where you steer, exactly like a called run (the same speeds, brake, juke and body model). The bots never steer, so they play as before. */
  /* v0.39 SIM: the carrier's wanted velocity from the stick. Stick back (b = how far) brakes him to a stop at b = STOP, and past that he runs
     backwards, up to BACK of his speed at full stick back. Sideways speed is free (up to VY_MAX), the total never more than his speed. */
  function backRun(spd, r) {
    const K = BD.BACK, b = Math.max(0, -steer.x), f = b <= K.STOP ? 1 - b / K.STOP : -K.BACK * (b - K.STOP) / (1 - K.STOP);
    const sp = f >= 0 ? spd * Math.max(f, Math.abs(steer.y)) : spd;      /* going forward: as before (a side push still runs at full speed) */
    let vy = clamp(steer.y, -1, 1) * Math.min(RC.VY_MAX, sp), vx = f >= 0 ? 0 : f * spd;
    if (r.y < 4 && vy < 0) vy *= 0.5; else if (r.y > FW - 4 && vy > 0) vy *= 0.5;
    if (f >= 0) vx = Math.sqrt(Math.max(0, sp * sp - vy * vy)) * (f > 0 ? 1 : 0);
    const m = Math.hypot(vx, vy); if (m > spd) { vx *= spd / m; vy *= spd / m; }
    return { x: vx, y: vy };
  }
  function yacStep(r, spd, dt) {
    let sp = spd * (1 - RC.BRAKE * Math.max(0, -steer.x)), vyT = clamp(steer.y, -1, 1) * Math.min(RC.VY_MAX, sp);
    if (juke && state.t - juke.t0 < RC.JUKE_T) { const jm = jkMove(spd, vyT); sp = jm.sp; vyT = jm.vy; }
    else if (juke) juke = null;
    if (r.y < 4 && vyT < 0) vyT *= 0.5; else if (r.y > FW - 4 && vyT > 0) vyT *= 0.5;
    if (BD) bodySync(r);
    let vxT = Math.sqrt(Math.max(0, sp * sp - vyT * vyT)); const k = Math.min(1, RC.ACC * dt);
    if (BD && BD.BACK && !juke) { const v = backRun(spd, r); vxT = v.x; vyT = v.y; }      /* v0.39 SIM: the stick back slows him, then turns him around (he can run backwards) */
    r.vx += (vxT - r.vx) * k; r.vy += (vyT - r.vy) * k;
    if (BD) { const cap = bodyGain(r, r.bv, Math.max(r.bv, spd * jkBoost()), dt), v = Math.hypot(r.vx, r.vy); if (v > cap) { r.vx *= cap / v; r.vy *= cap / v; } r.bv = Math.min(v, cap); }
    r.x += r.vx * dt; r.y += r.vy * dt; r.facing = Math.atan2(r.vy, r.vx);
    if (r.y <= 0.5 || r.y >= FW - 0.5) { r.y = clamp(r.y, 0, FW); emit('OUT_OF_BOUNDS', {}); return whistle(r === QB ? 'RUSH' : 'COMPLETE', null, r.x - LOS); }
    if (r.x <= 0) { r.x = 0; emit('OUT_OF_BOUNDS', {}); return whistle(r === QB ? 'RUSH' : 'COMPLETE', null, r.x - LOS); }      /* v2.20 (#700) */
    if (r.x >= C.GOAL_X) return whistle(r === QB ? 'RUSH' : 'COMPLETE', null, r.x - LOS);
  }
  function updCarrier(dt) {
    const r = carrier, spd = r.spd * C.RUN_BOOST;
    const lying = r.downT && state.t < r.downT; if (lying) { r.vx = 0; r.vy = 0; r.bv = 0; }      /* v1.93: after a diving catch he gets up first */
    else if (yacMan) { yacStep(r, spd, dt); if (state.phase !== 'live') return; }      /* v0.29: you steer him (stick / arrows, A or RT = juke) */
    else {
    let vyT = 0, near = null, nd = 1e9;
    defs.concat(rushers).forEach(function (d) { const dx = d.x - r.x; if (dx > -1 && dx < 7 && Math.abs(d.y - r.y) < 4 && dx < nd) { nd = dx; near = d; } });
    if (near) vyT = -Math.sign(near.y - r.y || 1) * 0.55 * spd;
    if (r.y < 5) vyT = Math.max(vyT, 0.5 * spd); else if (r.y > FW - 5) vyT = Math.min(vyT, -0.5 * spd);
    { const SO = BD && BD.SIDE && BD.SIDE.ON ? BD.SIDE : null, sl = Math.min(r.y, FW - r.y); if (SO && r !== QB && (sl <= SO.IN || (sl <= SO.SL && (r.y < FMID ? (r.vy || 0) < -0.5 : (r.vy || 0) > 0.5))) && defs.concat(rushers).some(function (d) { return (SO.ANY || d.x > r.x - 1) && dist(d, r) <= SO.R && !(state.t < (d.stun || 0)); })) vyT = (r.y < FMID ? -1 : 1) * SO.K * spd; }      /* v1.62 (BODY.SIDE): near the sideline with a tackler on him, he takes what he has and steps out (NFL 2023: about a third of out and flat catches end out of bounds; before, he always cut back inside within 5 yd of it) */
    let sp2 = spd; if (BD) { bodySync(r); sp2 = bodyGain(r, r.bv, spd, dt); r.bv = sp2; }      /* v0.28 body: a receiver caught standing still builds up speed */
    r.vy += (clamp(vyT, -sp2, sp2) - r.vy) * Math.min(1, 6 * dt); r.vy = clamp(r.vy, -sp2, sp2);
    r.vx = Math.sqrt(Math.max(0, sp2 * sp2 - r.vy * r.vy));
    r.x += r.vx * dt; r.y += r.vy * dt; r.facing = Math.atan2(r.vy, r.vx);
    if (r.y <= 0.5 || r.y >= FW - 0.5) { r.y = clamp(r.y, 0, FW); return whistle(r === QB ? 'RUSH' : 'COMPLETE', null, r.x - LOS); }
    if (r.x <= 0) { r.x = 0; emit('OUT_OF_BOUNDS', {}); return whistle(r === QB ? 'RUSH' : 'COMPLETE', null, r.x - LOS); }      /* v2.20 (#700) */
    if (r.x >= C.GOAL_X) return whistle(r === QB ? 'RUSH' : 'COMPLETE', null, r.x - LOS);
    }
    /* tackle attempts (RULES 7) */
    if (state.t < r.catchT + (r.safe !== undefined ? r.safe : C.TK_SAFE)) return;
    const all = defs.concat(rushers);
    if (CN && holdStep(r, C.DT, r === QB ? 'RUSH' : 'COMPLETE')) return;      /* v0.65 */
    for (let i = 0; i < all.length; i++) {
      const d = all[i];
      if (d.mode !== 'pursue' || d.cd > state.t || state.t < d.stun) continue;
      const behind = d.x < r.x, reach = behind ? C.TK_REACH_BEHIND : C.TK_REACH_HEAD, q = dist(d, r);
      if (q > reach) continue;
      state.contact = { by: d.id, runner: r.id, t: state.t };      /* v0.62 view only: the moment a tackle try starts */
      if (lying) { emit('CONTACT', { defender: d.id, runner: r.id, angle: 'head-on', x: r2(r.x - LOS) }); d.stat.tkl = 1; return whistle('COMPLETE', d, r.x - LOS); }      /* v1.93: touched on the ground */
      let near = 0; all.forEach(function (e) { if (dist(e, r) <= C.TK_EXTRA_R) near++; });
      const rr = r.pos === 'RB' ? r.rt.run : r.rt.spd;
      if (CN) {      /* v0.65: contact (a QB on the run can fumble; a receiver's fumbles wait for the game to count them) */
        if (contactTry(d, r, state.t < (r.jk || 0))) { if (wrap(d, r, r === QB)) return; continue; }
        d.stun = state.t + C.TK_STUN[0] + rng() * (C.TK_STUN[1] - C.TK_STUN[0]); d.cd = state.t + C.TK_COOL; emit('MISSED_TACKLE', { defender: d.id }); continue;
      }
      let p = C.TK_BASE + C.TK_DEF_K * (d.rt.def - 5) - C.TK_RUNNER * (rr - 5) + C.TK_EXTRA * (near - 1);
      if (q >= C.TK_LONG) p *= C.TK_LONG_MULT;
      p = clamp(p, C.TK_MIN, C.TK_MAX);
      if (state.t < (r.jk || 0)) { const M = RC.JUKE_M; p *= clamp(M[0] - (rr - 5) * M[1], M[2], M[3]); }      /* v0.29: a juke after the catch works as on a run */
      if (TKP) p = tkChance(d, r, p, all);
      if (rng() < p) { d.stat.tkl = 1; return whistle(r === QB ? 'RUSH' : 'COMPLETE', d, r.x - LOS + (TKP ? tkFall(d, r) : 0)); }
      d.stun = state.t + C.TK_STUN[0] + rng() * (C.TK_STUN[1] - C.TK_STUN[0]); d.cd = state.t + C.TK_COOL; if (TKP) tkStumble(r, rr);
      emit('MISSED_TACKLE', { defender: d.id });
    }
  }


  /* ---------- v0.9: the run play ---------- */
  const RC = C.RUN;
  function nearestFree(from, list, used) { let b = null, bd = 1e9; list.forEach(function (d) { if (used.indexOf(d) >= 0) return; const q = Math.abs(d.y0 - from.y0); if (q < bd) { bd = q; b = d; } }); return b; }
  function inBox(d) {      /* v0.95: a front man on a run: a lineman, anyone rushing in this call, or a backer within 8 yd deep and BOX_LB yd of the ball, or a DB within BOX_W; without a called defense, the old rule (linemen, backers and the DB4 safety within 8 yd) */
    if (!called) return d.x0 - LOS < 8 && (d.pos !== 'DB' || d.role === 'DB4');
    return d.pos === 'DL' || d.blitz || (d.x0 - LOS < 8 && Math.abs(d.y0 - MID) <= (d.pos === 'LB' ? BD.FRONTS.BOX_LB : BD.FRONTS.BOX_W));      /* a backer counts out to BOX_LB yd (a 4-3's outside backers), a DB to BOX_W */
  }
  function slotOf(name) { const all = state.players; for (let i = 0; i < all.length; i++) if (all[i].role === name) return all[i]; return null; }
  function frontMatch(spots, cands, none) {      /* v0.91: the line call: give each blocker (by his target spot) one front man so the total miss (yd across + half yd deep) is least; with none, a blocker may take nobody at that cost; at most 8 x 8, by search */
    const k = spots.length, out = new Array(k), cur = new Array(k), usedC = cands.map(function () { return false; }); let best = 1e9;
    const cost = function (i, j) { return Math.abs(cands[j].y0 - spots[i].y) + 0.5 * Math.abs(cands[j].x0 - spots[i].x); };
    (function go(i, acc) { if (acc >= best) return; if (i === k) { best = acc; for (let q = 0; q < k; q++) out[q] = cur[q]; return; }
      for (let j = 0; j < cands.length; j++) { if (usedC[j]) continue; usedC[j] = true; cur[i] = j; go(i + 1, acc + cost(i, j)); usedC[j] = false; }
      if (none !== undefined) { cur[i] = -1; go(i + 1, acc + none); } })(0, 0);
    return out.map(function (j) { return j === undefined || j < 0 ? null : cands[j]; });
  }
  function setupRun() {
    let rp = runPl;
    state.concept = runId ? rp.name : 'RUN'; state.playId = runVar || runId || 'inside'; state.run = true;
    if (rp.rush) { front = (opts_front !== undefined && opts_front !== null) ? !!opts_front : rng() < rp.FRONT_P; state.front = front; } else state.front = null;
    state.runFront = null; state.runReadOn = !!runPl.read;      /* v0.91: the back reads this run (the AI runner follows sim.info.runRead) */
    called = !!(BD && BD.FRONTS && BD.FRONTS.ON && BD.FRONTS.CALLED && state.live);      /* v0.95: the called defense is already lined up (setup); no random front */
    if (called) {
      state.runFront = 'call:' + state.live.scheme;
      rushers.forEach(function (d) { d.blitz = d.pos !== 'DL'; }); defs.forEach(function (d) { d.blitz = false; });      /* a backer or a DB who was rushing the passer in this call shoots his gap on a run */
      if (rp.rush && (opts_front === undefined || opts_front === null)) { const lsc = LIVE_BY_ID[state.live.scheme]; front = rushers.length >= 5 || !!(lsc && lsc.fam === 'B'); state.front = front; }      /* a DRAW: a blitz or a run front is a run look (the backers come); a 3- or 4-man rush with zones behind is the pass look it was made for (the backers drop) */
    } else
    if (BD && BD.FRONTS && BD.FRONTS.ON && rngH) {      /* v0.91 (SIM): the defense's run front is not always the same 4-3: WIDE (the old one), OVER (the line shifted to the TE), UNDER (away from him, the strong backer on the line), BEAR (both guards and the center covered); and a safety comes down into the box on SAFETY_P of runs. Its own stream (rngH), so nothing else moves */
      const FR = BD.FRONTS, s = Math.sign(recs[3].y - MID) || -1, fl = -s, ls = rushers.filter(function (d) { return d.pos === 'DL'; }), bs = defs.filter(function (d) { return d.pos === 'LB'; });
      let u = rngH(), nm = null; for (const k in FR.P) { u -= FR.P[k]; if (u < 0) { nm = k; break; } } nm = nm || 'wide';
      if (rp.rush && !front) nm = 'wide';      /* a draw against a pass-rush look: the defense is in its pass alignment, not a run front */
      const F = FR.SET[nm], put = function (d, a) { d.x = d.x0 = LOS + a[0]; d.y = d.y0 = MID + a[1] * fl; };
      if (F && ls.length === F.dl.length && bs.length === F.lb.length) { ls.forEach(function (d, i) { put(d, F.dl[i]); }); bs.forEach(function (d, i) { put(d, F.lb[i]); }); }
      const sd = rngH() < FR.SAFETY_P && !(rp.rush && !front), fs = defs.filter(function (d) { return d.role === 'DB4'; })[0];
      if (sd && fs) put(fs, FR.SAFETY);
      state.runFront = nm + (sd ? '+S' : '');
    }
    if (rp.jet) {      /* v1.35 JET SWEEP: WR3 comes across in jet motion and takes the ball as he passes the QB; he is the runner (recs[4]) and the back is a blocker in his place */
      motionSet({ kind: 'JET', r: 2 }, BD.MOTION, rp);
      if (state.motion) { const t2 = recs[2]; recs[2] = recs[4]; recs[4] = t2; } else { rp = runPl = C.RUNPLAYS.outside; runId = 'outside'; state.playId = 'outside'; state.concept = rp.name; }
    }
    if (C.START && (runId === 'ozone' || rp.read2) && (recs[4].y - MID) * rp.hole[1] > 0) { const q = recs[4]; q.y = 2 * MID - q.y; if (q.y0 !== undefined) q.y0 = q.y; }      /* #802 */
    const rb = recs[4]; rb.mode = rp.qb ? 'idle' : 'hand'; rb.route = null; if (rp.qb) rb.wasBlk = true; if (rp.qb === 'sneak') { QB.x = LOS - 1; QB.y = MID; } if (rp.qbAt) { QB.x = LOS + rp.qbAt[0]; QB.y = MID - rp.qbAt[1] * Math.sign(rp.hole[1]); QB.h = [{ x: QB.x, y: QB.y }]; if (state.ball.state === 'held') { state.ball.x = QB.x; state.ball.y = QB.y; } }      /* v1.04: on a QB run the back is a blocker; a sneak is from under center */
    { const ms = C.START && rp.meshFar || rp.mesh || RC.MESH, hx = LOS + rp.hole[0], hy = MID + rp.hole[1];      /* v0.76: the runner's planned path, for drawing only (the lab shows it like a route): his spot, the mesh, the hole, and on up the field */
      const r0 = rp.qbAt ? QB : rb; state.runPath = rp.qbAt ? [{ x: r2(QB.x), y: r2(QB.y) }, { x: r2(LOS - 2), y: r2(hy * 0.8 + QB.y * 0.2) }, { x: r2(hx), y: r2(hy) }, { x: r2(hx + 8), y: r2(hy) }] : [{ x: r2(r0.x), y: r2(r0.y) }, { x: r2(LOS + ms[0]), y: r2(MID + ms[1]) }, { x: r2(hx), y: r2(hy) }, { x: r2(hx + 8), y: r2(hy + (rp.hole[1] < -6 ? -1 : 0)) }];
      if (ST0 && !rp.qb && Math.abs(rp.hole[1]) > 6) { const wy = r2(MID + rp.hole[1] * 0.77); state.runPath = state.runPath.slice(0, 2).concat([{ x: r2(LOS - 1.5), y: wy }, { x: r2(hx + 8), y: wy }]); } }
    recs.slice(0, 4).forEach(function (r) { r.mode = 'idle'; r.route = null; r.h = [{ x: r.x, y: r.y }]; });
    const lbs = defs.filter(function (d) { return d.role.indexOf('LB') === 0; }), dbs = defs.filter(function (d) { return d.role.indexOf('DB') === 0; }), used = [];
    const pairs = [];
    ols.forEach(function (o2) { o2.pullMe = false; o2.climb = false; });
    const zoneIt = !!(state.runFront && rp.rush && front && BD.FRONTS.DRAW_ZONE);      /* v0.93: a draw against a run front: the line sees it and blocks the front zone-style (the backers it would leave to drop are not dropping) */
    if (rp.blk && !zoneIt) {
      /* v0.14: the play's own table of who blocks whom */
      const FRw = BD && BD.FRONTS && state.runFront && BD.FRONTS.SET.wide, flw = -(Math.sign(recs[3].y - MID) || -1);      /* v0.91 (SIM): the line call: the play's table names who to block against the WIDE front; against any front the blockers share out the front men (linemen, backers, a safety in the box) so each gets the man nearest where his WIDE man would be (frontMatch) */
      let frontC = rushers.concat(defs).filter(inBox);
      const nFp = rp.blk.filter(function (pr) { return /^(DL|LB)\d$/.test(pr[1]) && slotOf(pr[0]); }).length;
      if (called && frontC.length > nFp) { const hy2 = MID + rp.hole[1]; frontC = frontC.slice().sort(function (a, b) { return (a.x0 - LOS + 0.25 * Math.abs(a.y0 - hy2)) - (b.x0 - LOS + 0.25 * Math.abs(b.y0 - hy2)); }).slice(0, nFp); }      /* v0.96: more front men than blockers: block the nearest to the hole (on the line first) and leave the farthest from it, as a line counts the box; before, a blitzer in the A gap could go free while a lineman took a safety 6 yd off */
      if (ST0 && called && rp.rush && !rp.blk.some(function (pr) { return pr[0] === 'TE'; })) { const te = recs[3], sm = frontC.filter(function (d) { return d.pos === 'LB' && d.x0 - LOS < 2.5 && Math.abs(d.y0 - te.y0) < 3; })[0]; if (sm && te.x > LOS - 2) { frontC = frontC.filter(function (d) { return d !== sm; }); used.push(sm); pairs.push([te, sm, RC.TE_BLK + rp.blkAdd]); } }      /* #865: a draw has no job for the tight end: a linebacker on the line next to him is his, otherwise the tackle took him and the far tackle had to cross the whole line */
      const fp = FRw ? rp.blk.filter(function (pr) { return /^(DL|LB)\d$/.test(pr[1]) && slotOf(pr[0]); }) : [];
      const fm = fp.length ? frontMatch(fp.map(function (pr) { const m = /^(DL|LB)(\d)$/.exec(pr[1]), a = FRw[m[1] === 'DL' ? 'dl' : 'lb'][+m[2] - 1] || [1.3, 0]; return { x: LOS + a[0], y: MID + a[1] * flw }; }), frontC, called ? BD.FRONTS.NONE : undefined) : [];      /* v0.95: against a called defense there may be fewer front men than the table names: a blocker may take nobody (at NONE yd), and then climbs to whoever is left */
      rp.blk.forEach(function (pr) {
        const fi = fp.indexOf(pr), b = slotOf(pr[0]); let d = fi >= 0 ? fm[fi] : slotOf(pr[1]);
        if (called && b && fi < 0 && /^DB/.test(pr[1])) d = nearestFree(b, dbs.filter(function (q) { return !inBox(q); }), used);      /* v0.95: a receiver blocks the DB nearest him outside the box (a called defense's DB numbers say nothing about where they stand) */
        if (called && b && fi < 0 && /^(DL|LB)/.test(pr[1]) && !fp.length) d = null;
        if (!b || !d || used.indexOf(d) >= 0) return;
        const rt = (b.pos === 'OL' ? b.rt.blk : b.pos === 'TE' ? RC.TE_BLK : RC.WR_BLK) + rp.blkAdd + (b.pos === 'WR' ? rp.wrAdd : 0);
        used.push(d); pairs.push([b, d, rt]); b.pullMe = !!(rp.pull && rp.pull.indexOf(pr[0]) >= 0);      /* v0.87: a play's own pullers (COUNTER) */
      });
      if (called) rp.blk.forEach(function (pr) {      /* v0.95: a lineman or the TE the line call left with nobody climbs to the nearest man still free (front men first, then anyone within 12 yd) */
        const b = slotOf(pr[0]); if (!b || (b.pos !== 'OL' && b.pos !== 'TE') || pairs.some(function (q) { return q[0] === b; })) return;
        const d = nearestFree(b, frontC, used) || nearestFree(b, rushers.concat(defs).filter(function (q) { return q.x0 - LOS < 12; }), used); if (!d) return;
        used.push(d); pairs.push([b, d, (b.pos === 'OL' ? b.rt.blk : RC.TE_BLK) + rp.blkAdd]); b.pullMe = !!(rp.pull && rp.pull.indexOf(pr[0]) >= 0);
      });
    } else {
      /* who blocks whom (v0.9): each OL takes the DL nearest his spot, the spare OL and the TE take LBs, each WR takes the DB nearest him (the safety and one LB stay free) */
      if (BD && BD.FRONTS && state.runFront) {      /* v0.91 (SIM): zone rules against any front: the five linemen and the TE share out the front men so each takes the man nearest him (least total yd across + half yd deep); the one left over is the farthest */
        const te = recs[3], fc = rushers.concat(defs).filter(inBox), sgF = -(Math.sign(rp.hole[1]) || -1);
        const farE = rp.split || rp.read2 ? fc.filter(function (d) { return d.x0 - LOS < 2.5 && (d.y0 - MID) * sgF > 1.8; }).sort(function (a, b) { return (b.y0 - a.y0) * sgF; })[0] || null : null, bl = rp.split && farE ? ols.slice() : ols.concat([te]); te.split = null;      /* #803: SPLIT ZONE: the far end is the tight end's; READ OPTION: nobody blocks him */
        if (farE && rp.read2) { const o5 = sgF > 0 ? ols.slice().sort(function (a, b) { return b.y0 - a.y0; })[0] : ols.slice().sort(function (a, b) { return a.y0 - b.y0; })[0], near = fc.filter(function (d) { return d !== farE && d.x0 - LOS >= 2.5 && (d.y0 - MID) * sgF > -0.5; }).sort(function (a, b) { return dist(a, o5) - dist(b, o5); })[0], cov = fc.some(function (d) { return d !== farE && d.x0 - LOS < 2.5 && Math.abs(d.y0 - o5.y0) < 1; }); if (near && !cov) { used.push(near); pairs.push([o5, near, o5.rt.blk + rp.blkAdd]); bl.splice(bl.indexOf(o5), 1); o5.climb = true; } }      /* he leaves the end and goes straight up to the backer on that side */
        if (farE) { used.push(farE); if (rp.split) { te.split = farE; pairs.push([te, farE, RC.TE_BLK + SPLIT.BLK]); } else state.read = { end: farE.id, crash: null, want: false, kept: null }; }
        const line = fc.filter(function (d) { return d !== farE && d.x0 - LOS < 2.5; }), back = fc.filter(function (d) { return d.x0 - LOS >= 2.5; }), hy1 = MID + rp.hole[1], got = {};
        /* covered / uncovered: a blocker with a man on the line within COVER yd across of him (nearest first, each man once) blocks him; the uncovered climb to the nearest backer, toward the hole first */
        const CV = BD.FRONTS.COVER || 1.3, cl = [];
        bl.forEach(function (b) { line.forEach(function (d) { const q = Math.abs(d.y0 - b.y0); if (q <= CV) cl.push([q, b, d]); }); });
        if (called && BD.FRONTS.COVER_BEST) { const zs = zoneRun() ? runSide() * (runId === 'ozone' ? 1.1 : 0.5) : 0, mt = frontMatch(bl.map(function (b) { return { x: b.x0, y: b.y0 + zs }; }), line, BD.FRONTS.COVER_NONE); bl.forEach(function (b, i) { const d = mt[i]; if (d && Math.abs(d.y0 - b.y0 - zs) <= CV + 1.2) { got[b.role] = d; used.push(d); } }); }      /* v0.96: against a called defense the covered men are shared out so the whole line's total miss is least (a guard takes the A-gap blitzer and the tackle the 3-technique, not the guard the nearer man and the tackle a 3-yd chase) */
        else cl.sort(function (a, b2) { return a[0] - b2[0]; }).forEach(function (c) { if (got[c[1].role] || used.indexOf(c[2]) >= 0) return; got[c[1].role] = c[2]; used.push(c[2]); });
        if ((zoneRun() || C.START && runId === 'dive') && !line.some(function (d) { return used.indexOf(d) < 0; })) { const up = bl.filter(function (b) { return !got[b.role]; }), bk = back.filter(function (d) { return used.indexOf(d) < 0; }), m2 = frontMatch(up.map(function (b) { return { x: LOS + 4.5, y: b.y0 + (zoneRun() ? runSide() * 0.8 : 0) }; }), bk, 14); up.forEach(function (b, i) { if (m2[i]) { got[b.role] = m2[i]; used.push(m2[i]); } }); }      /* #802 */
        bl.slice().sort(function (a, b2) { return Math.abs(a.y0 - hy1) - Math.abs(b2.y0 - hy1); }).forEach(function (b) { if (got[b.role]) return;
          let best = null, bd = 1e9; back.concat(line).forEach(function (d) { if (used.indexOf(d) >= 0) return; const q = Math.abs(d.y0 - b.y0 - (zoneRun() ? runSide() * 0.8 : 0)) + 0.5 * Math.abs(d.x0 - LOS - 1.3) + (d.x0 - LOS < 2.5 ? (called ? BD.FRONTS.LINE_FIRST : 2) : 0);      /* v0.96: against a called defense a man still free on the line (a blitzer in a gap) is picked up before anyone is climbed to */ if (q < bd) { bd = q; best = d; } });
          if (best) { got[b.role] = best; used.push(best); } });
        bl.forEach(function (b) { pairs.push([b, got[b.role] || null, (b === te ? RC.TE_BLK : b.rt.blk) + (zoneRun() || C.START && runId === 'dive' ? rp.blkAdd : 0)]); });
      } else {
      ols.forEach(function (o2) { const d = nearestFree(o2, rushers, used); if (d) { used.push(d); pairs.push([o2, d, o2.rt.blk]); } else pairs.push([o2, null, o2.rt.blk]); });
      pairs.forEach(function (pr) { if (!pr[1]) { const d = nearestFree(pr[0], lbs, used); if (d) { used.push(d); pr[1] = d; } } });
      const te = recs[3]; { const d = nearestFree(te, lbs, used); if (d) { used.push(d); pairs.push([te, d, RC.TE_BLK]); } }
      }
      recs.slice(0, 3).forEach(function (w) { const d = nearestFree(w, dbs, used); if (d) { used.push(d); pairs.push([w, d, RC.WR_BLK]); } });
    }
    if (BD && BD.RUNREAD && (BD.RUNREAD.PLAYSIDE || runPl.playside)) {      /* v0.83 (SIM): block the playside first: the blockers given a linebacker take the linebackers nearest the hole (each the nearest of them to himself), and the one left free is the backside one, who has the farthest to go. Before, the table named LB1-LB3 by slot, so on some fronts the playside linebacker was the free one */
      const hy0 = MID + rp.hole[1], lbP = pairs.filter(function (pr) { return pr[1] && pr[1].role.indexOf('LB') === 0; });
      const want = lbs.slice().sort(function (a, b) { return Math.abs(a.y - hy0) - Math.abs(b.y - hy0); }).slice(0, lbP.length);
      const freeP = (BD.FRONTS && state.runFront) ? [] : lbP.slice(); want.forEach(function (d) { let best = null, bd = 1e9; freeP.forEach(function (pr) { const q = dist(pr[0], d); if (q < bd) { bd = q; best = pr; } }); if (best) { best[1] = d; freeP.splice(freeP.indexOf(best), 1); } });      /* the linebacker nearest the hole gets the nearest of these blockers, and so on */
      pairs.forEach(function (pr) { pr[0].izCombo = null; pr[0].izTake = false; });
      if (runPl.playside && lbP.length && !state.runFront) {      /* (with the fronts on, the covered/uncovered rule already gives the climbers; their double team is the general combo below) */      /* v0.86 inside zone: the linebacker over the hole is the job of the lineman nearest him (usually the center or a guard), who doubles the down lineman first and climbs when the backer commits; whoever had the backer takes that lineman's down man */
        const L = lbP.map(function (pr) { return pr[1]; }).sort(function (a, b) { return Math.abs(a.y - hy0) - Math.abs(b.y - hy0); })[0];
        let o = null, od = 1e9; pairs.forEach(function (pr) { if (pr[0].pos === 'OL' && pr[1] && Math.abs(pr[0].y - L.y) < od) { od = Math.abs(pr[0].y - L.y); o = pr; } });
        const pl = pairs.find(function (pr) { return pr[1] === L; });
        if (o && pl && o !== pl && o[1].role.indexOf('DL') === 0) { const dl = o[1]; o[1] = L; pl[1] = dl; o[0].izCombo = dl; pl[0].izTake = true; }
      }
    }
    if (called) pairs.forEach(function (pr) {      /* v0.96: a receiver can't get to a blitzer coming off the edge in time: the lineman or TE nearest him (within 2.5 yd across) takes the blitzer, and the receiver takes that man */
      if (pr[0].pos !== 'WR' || !pr[1] || !pr[1].blitz) return; let sw = null, sd = 2.5;
      pairs.forEach(function (q) { if ((q[0].pos === 'OL' || q[0].pos === 'TE') && q[1] && !q[1].blitz && !q[0].pullMe) { const dd = Math.abs(q[0].y0 - pr[1].y0); if (dd < sd) { sd = dd; sw = q; } } });
      if (sw) { const t = sw[1]; sw[1] = pr[1]; pr[1] = t; } });
    if (called && BD.FRONTS.PULL_FRONT) {      /* v0.96: a puller whose man is a DB off the box (the table's corner or safety) leads on the first free front man nearest the hole instead (a blitzing edge, a backer): the first threat, as a pulling lineman does */
      const hyP = MID + rp.hole[1], byLine = pairs.filter(function (pr) { return pr[0].pos !== 'WR'; }).map(function (pr) { return pr[1]; });
      pairs.forEach(function (pr) { if (!pr[0].pullMe || !pr[1] || inBox(pr[1])) return;
        let best = null, bd = 1e9; rushers.concat(defs).forEach(function (d) { if (!(inBox(d) || (d.pos === 'LB' && d.x0 - LOS < 6)) || byLine.indexOf(d) >= 0) return; const q = Math.abs(d.y0 - hyP) + 0.5 * (d.x0 - LOS) - (d.blitz ? 2 : 0); if (q < bd) { bd = q; best = d; } });
        if (best) { const wr = pairs.find(function (q) { return q[0].pos === 'WR' && q[1] === best; }); if (wr) wr[1] = pr[1]; byLine.push(best); pr[1] = best; } });      /* (a man a receiver had: the receiver takes the puller's DB) */
    }
    if (ST0) pairs.slice().forEach(function (pr) {      /* #745: the wide man on the run's side takes the DB over him; whoever had that DB takes the wide man's */
      if (pr[0].pos !== 'WR' || Math.sign(pr[0].y0 - MID) !== Math.sign(runPl.hole[1])) return; let ov = null, od = 12; dbs.forEach(function (d) { const q = dist(d, pr[0]); if (q < od) { od = q; ov = d; } });
      if (!ov || ov === pr[1] || ov.blitz) return; const h = pairs.find(function (q) { return q[1] === ov; }); if (h && h[0].pos === 'WR') return; if (h) h[1] = pr[1]; pr[1] = ov; });
    if (ST0 && called) for (let n = 0; n < 6; n++) { let sw = false; pairs.forEach(function (a) { pairs.forEach(function (b) { if (sw || a === b || !a[1] || !b[1] || a[0].pullMe || b[0].pullMe || a[0] === recs[3] && recs[3].split || b[0] === recs[3] && recs[3].split || (a[0].pos !== 'OL' && a[0] !== recs[3]) || (b[0].pos !== 'OL' && b[0] !== recs[3]) || a[1].x0 - LOS > 2.5 || b[1].x0 - LOS > 2.5) return; if ((a[0].y0 - b[0].y0) * (a[1].y0 - b[1].y0) < -0.01) { const d = a[1]; a[1] = b[1]; b[1] = d; sw = true; } }); }); if (!sw) break; }      /* #865: two blockers who don't pull never cross on men on the line */
    pairs.forEach(function (pr) { if (!pr[1]) return; pr[0].mode = 'seek'; pr[0].tgt = pr[1]; pr[0].brt = pr[2]; blockers.push(pr[0]); });
    rushers.concat(defs).forEach(function (d) { d.mode = 'wait'; d.shed = false; d.stun = 0; d.cd = 0; d.jk = 0; d.bk = null; });
  }
  function snapRun() {
    state.phase = 'live'; state.t = 0; if (state.read) { state.read.crash = rng() < READ.CRASH; state.read.auto = !!readAuto; if (readAuto) state.read.want = state.read.crash !== (rng() < READ.ERR); }
    const rb = recs[4]; rb.spd += (rng() * 2 - 1) * C.SPD_NOISE; carrier = rb; rb.jk = 0;
    if (runPl.qb) { carrier = QB; QB.mode = 'qbhold'; QB.jk = 0; QB.spd = QB.qbt ? QB.qbt.spd : C.QBM.SPD; QB.rt = Object.assign({}, QB.rt, { run: QB.rt.run || 5 }); if (runPl.qb === 'wing') { QB.spd = rb.spd; QB.rt.run = rb.rt && rb.rt.run || QB.rt.run; } }      /* v1.04 (SIM): QB SNEAK / QB DRAW: the QB keeps it (QB.mode 'qbhold' until runPl.hand s, then 'run') */
    const rl = runPl.rush ? (front ? runPl.front : runPl.rush) : null;
    const dm = 1 + 0.035 * diffK, rm = 1 - 0.06 * diffK;     /* phone difficulty: pursuit speed x(1 + .035 k), reaction x(1 - .06 k) */
    if (BD && BD.PURSUIT) {      /* v0.32 Stage 2: who keeps contain on each side (the outermost front man and the corner), who is a deep safety */
      const all0 = rushers.concat(defs); all0.forEach(function (d) { d.cside = 0; d.deep = d.x0 - LOS >= BD.PURSUIT.DEEP_X; });
      if (C.START) [-1, 1].forEach(function (sd) { let w = null; all0.forEach(function (d) { if (d.pos === 'DB' && (d.y0 - MID) * sd >= CORNER.OUT && d.x0 - LOS < CORNER.DEEP && (!w || (d.y0 - w.y0) * sd > 0)) w = d; }); if (w) w.deep = false; });      /* #863: a corner who stands off (COVER 3, FIRE ZONE) is no deep safety: he has the edge like the others. Before, nobody had it there */
      [-1, 1].forEach(function (sd) {
        let edge = null, cb = null;
        all0.forEach(function (d) { const off = (d.y0 - MID) * sd; if (off <= 0) return;
          const fe = state.runFront && BD.FRONTS.EDGE, tk = fe && blockers.some(function (b) { return b.tgt === d; });      /* v0.93 (fronts on, EDGE): the edge is the outermost front man nobody blocks */
          if ((called ? inBox(d) && !d.deep : (d.pos === 'DL' || d.pos === 'LB' || (fe && d.role === 'DB4' && !d.deep))) && d.x0 - LOS < (fe ? 8 : 6) && !tk && (!edge || off > (edge.y0 - MID) * sd)) edge = d;      /* v0.95: against a called defense, any front man (a blitzing corner too) */
          if (d.pos === 'DB' && !d.deep && !(called && inBox(d)) && (!cb || off > (cb.y0 - MID) * sd)) cb = d; });
        if (!edge && state.runFront && BD.FRONTS.EDGE) { all0.forEach(function (d) { if (d.pos === 'DB' && d !== cb && !blockers.some(function (b) { return b.tgt === d; }) && (!edge || Math.abs(d.y0 - (MID + sd * 8)) < Math.abs(edge.y0 - (MID + sd * 8)))) edge = d; }); }      /* everyone on that side blocked: the nearest free safety forces it */
        if (edge) edge.cside = sd; if (cb) cb.cside = sd; const sm = all0.filter(function (d) { return d.sam === sd; })[0]; if (sm) sm.cside = sd; });      /* #865: the linebacker on the line next to the tight end sets the edge there, blocked or not */
    }
    rushers.concat(defs).forEach(function (d) {
      d.spdFull = defTop(d) * (C.DEF_ROLL[0] + rng() * (C.DEF_ROLL[1] - C.DEF_ROLL[0])) * dm;
      d.trapRd = false; d.fitDone = false; d.fitOn = !!(BD && BD.FITS && BD.FITS.ON && !runPl.drop && (d.pos === 'DL' || d.blitz || (BD.FITS.LB_ON && (called ? d.pos !== 'DL' && inBox(d) : (d.pos === 'LB' || (d.role === 'DB4' && d.x0 - LOS < 8))))));      /* v0.95: a blitzer always plays his gap the way a lineman does (he shoots it) */      /* v0.91: who plays a gap (FITS.ON) */
      const rd = d.role.indexOf('DL') === 0 || d.blitz || d.sam ? RC.DL_READ : d.role.indexOf('LB') === 0 ? RC.LB_READ : RC.DB_READ;      /* v0.95: a blitzer is going at the snap: a lineman's get-off */
      d.rstart = (rd[0] + rng() * (rd[1] - rd[0])) * rm;
      if (BD && BD.RUNREAD) {      /* v0.78 (SIM): when a run defender starts is a read, not a timer: a lineman feels his blocker fire out; a linebacker reads the guards and the backfield flow; a corner in man reads his receiver turn into a block; a deep defender reads the line and the backfield. Each takes his reaction time (a better defender is quicker). The same rng draw as before, so the rest of the play's draws line up */
        const RR = BD.RUNREAD, g0 = d.rstart / rm, u = (g0 - rd[0]) / ((rd[1] - rd[0]) || 1), key = d.role.indexOf('DL') === 0 || d.blitz || d.sam ? RR.DL : d.role.indexOf('LB') === 0 ? RR.LB : (d.cov && d.cov.type === 'man' && d.x0 - LOS < BD.PURSUIT.DEEP_X ? RR.DB_MAN : RR.DB_DEEP);
        d.rstart = Math.max(0.05, (key[0] + u * (key[1] - key[0]) - RR.DEF_K * (((d.rt && d.rt.def) || 5) - 5)) * rm);
      }
      if (quickRead() && d.pos !== 'DL' && !d.blitz) d.rstart *= d.role.indexOf('LB') === 0 ? 0.85 : 0.85;      /* #807: with the quick start the back and the handoff came sooner, the defence's read did not */
      if (C.START && !d.blitz && d.pos !== 'DL' && (wideOf() && runId !== 'ozone' || runPl.jet)) d.rstart *= d.cside && d.cside === runSide() ? 0.55 : 0.85;      /* #863 (owner: 'the defense generally has a problem with contain'): the ball goes wide at once: the man with the edge on that side comes up at once, the others read it as soon as any other run (#807 had left TOSS and JET SWEEP out) */
      if (C.START && (runId === 'dive' || runId === 'trap') && d.role.indexOf('LB') === 0) d.rstart *= 0.5;      /* #802: it hits right in front of them, there is nothing to wait for */
      if (BD && BD.FITS && BD.FITS.PULL_KEY && BD.FITS.LB_ON && runPl.pull && d.role.indexOf('LB') === 0) d.rstart = Math.max(0.05, d.rstart - BD.FITS.PULL_KEY);      /* v0.94 (SIM): a backer keys the guards; a pulling guard is the loudest key there is, so on a play with a puller he reads it PULL_KEY s sooner (no rng draw) */
      if (rl) d.rstart = Math.max(0, d.rstart + (d.role.indexOf('LB') === 0 ? rl.lbDelay : d.role.indexOf('DB') === 0 ? rl.dbDelay : 0));      /* v0.14 DRAW: the LBs / DBs that dropped read late (or early against a run front) */
      d.drop = !!(rl && rl.lbDrop && d.role.indexOf('LB') === 0 && !d.blitz); d.pushK = runPl.push;
      const base = d.role.indexOf('DL') === 0 ? RC.DL_BASE : d.role.indexOf('LB') === 0 ? RC.LB_BASE : RC.DB_BASE;
      d.dur = 0; d.base = base;
    });
    blockers.forEach(function (b) {
      const d = b.tgt, isDL = d.role.indexOf('DL') === 0; d.dur = clamp(d.base + RC.BLK_K * (b.brt - d.rt.def) + (rng() * 2 - 1) * RC.BLK_NOISE * runPl.noise, RC.BLK_MIN, RC.BLK_MAX);
      if (rl && isDL) d.dur = clamp(d.dur * rl.holdK, RC.BLK_MIN, RC.BLK_MAX * rl.holdK);
      if (BD && BD.PURSUIT && BD.PURSUIT.HOLD_K) d.dur *= BD.PURSUIT.HOLD_K;      /* v0.32 Stage 2: run blocks hold a little less in SIM (defenders who get off a block are slower to recover than in ARCADE) */
      if (rng() < clamp(RC.BEAT_BASE + RC.BEAT_K * (d.rt.def - b.brt) + (rl && isDL ? rl.beatAdd : 0), RC.BEAT_MIN, RC.BEAT_MAX + (rl && isDL ? rl.beatAdd : 0))) d.dur = RC.BEAT_T[0] + rng() * (RC.BEAT_T[1] - RC.BEAT_T[0]);   /* the blocker is beaten: he is off him almost at once */
    });
    if (BD && BD.FITS && BD.FITS.TRAP_READ && rngH && runPl.kick) blockers.forEach(function (b) { const d = b.tgt; if (!b.pullMe || d.pos !== 'DL') return; d.trapRd = rngH() < clamp(BD.FITS.TRAP_READ + BD.FITS.TRAP_K * (((d.rt && d.rt.def) || 5) - 5), 0, 0.9); });      /* v0.94 (SIM) READING THE TRAP: the man a trap leaves unblocked feels nobody block him and the guard next to him block down; a lineman who reads it (TRAP_READ, + TRAP_K a rating point) doesn't take the free run into the backfield: he sits on the line and closes toward the ball, so the trapper has to dig him out of the hole (rngH, its own stream) */
    if (LN) blockers.forEach(function (b) { const d = b.tgt; const f0 = runFit(b, d); b.fit = f0 + LN.FIT0 + (LN.FIT_PLAY[runId || 'inside'] || 0); d.rlev = -LN.FIT_LEV * f0; if (BD.RUNREAD && BD.RUNREAD.REACH_K && !runPl.drop && !(b.pullMe && BD.FRONTS && BD.FRONTS.PULL_NO_REACH)) {      /* v0.93: a play's puller (a trap or a kick-out) comes from inside with the angle: not a reach */ const sg = Math.sign(runPl.hole[1]) || -1, out = (d.y0 - b.y0) * sg; if (out > 0 && out < BD.RUNREAD.REACH_MAX && (b.y0 - MID) * sg < Math.abs(runPl.hole[1])) d.rlev += BD.RUNREAD.REACH_K * out; }      /* v0.83 (SIM): a reach block: when the hole is outside the blocker, a defender lined up outside him (toward the hole, up to REACH_MAX yd) is that much harder to get to the outside of; he starts with leverage, REACH_K per yd (not a draw: the line pass-sets) */ d.dur = 99; d.rdrift = (LN.RUN_DRIFT[d.pos] || 0.6) / (rl && d.role.indexOf('DL') === 0 ? rl.holdK : 1); });      /* v0.66: run blocks are a contest too; who wins the first fit starts ahead (a defender who beats it badly is through at once). A draw: the rushing linemen are easier to ride */      /* v0.66: run blocks are a contest too (a draw: the rushing linemen are easier to ride) */
    if (LN && BD && BD.RUNREAD && (BD.RUNREAD.IZ_TAKE_LEV || BD.RUNREAD.IZ_TAKE_P)) blockers.forEach(function (b) { if (!b.izTake) return; b.tgt.rlev += BD.RUNREAD.IZ_TAKE_LEV || 0; if (BD.RUNREAD.IZ_TAKE_P && rngH() < BD.RUNREAD.IZ_TAKE_P) { b.tgt.rlev += BD.RUNREAD.IZ_TAKE_WIN; } });      /* v0.86 inside zone: the lineman taking over a down man from the next spot over starts behind (the down man can win early and make it a short run); on IZ_TAKE_P of runs he beats it at the snap (IZ_TAKE_WIN more leverage) and is in the backfield */
    if (BD && BD.RUNB) { const hy = MID + runPl.hole[1]; blockers.forEach(function (b) { b.seal = Math.sign(b.tgt.y0 - hy) || (b.y0 < hy ? -1 : 1); b.wash = 0; if (LN) { b.lev = b.fit > 0; return; } b.lev = rng() < clamp(BD.RUNB.WIN0 + (BD.RUNB.WIN_PLAY[runId || 'inside'] || 0) + BD.RUNB.WIN_K * (b.brt - b.tgt.rt.def), 0.1, 0.9); });      /* b.lev: did he win the angle? (a lost one = his man gets across his face toward the hole) */ }      /* v0.48: each blocker keeps his man on the far side of the hole */
    if (SM && SM.COMBO_T) blockers.forEach(function (b) {      /* v0.41 COMBO: a lineman on a linebacker first doubles the down lineman beside him */
      if (b.pos !== 'OL' || b.tgt.role.indexOf('LB') !== 0 || (called && (b.tgt.blitz || b.tgt.x0 - LOS < 2.5))) return;      /* v0.96: not on a backer who is on the line or blitzing: he is a front man, blocked at once */
      let h = null, hd = 1e9; blockers.forEach(function (o) { if (o === b || o.tgt.role.indexOf('DL') !== 0) return; const q = Math.abs(o.tgt.y0 - b.y0) + (zoneRun() && (o.tgt.y0 - b.y0) * runSide() < -0.4 ? 0.9 : 0); if (q < hd) { hd = q; h = o.tgt; } });
      if (h && hd <= SM.COMBO_R) { if (runId !== 'dive') b.combo = { d: h, until: SM.COMBO_T + (state.runFront && runPl.playside ? BD.FRONTS.IZ_ADD + rngH() * BD.FRONTS.IZ_RND : 0) };      /* v0.92: with the fronts on, an inside-zone climber's double team lasts IZ_ADD s more plus up to IZ_RND s (a late climb lets the backer fill) */ h.dur += SM.COMBO_ADD; if (LN) h.rlev -= SM.COMBO_ADD * h.rdrift; }      /* v0.66: the double team sets him back */
    });
    blockers.forEach(function (b) { if (b.izCombo && SM) { b.combo = { d: b.izCombo, until: SM.COMBO_T + (BD.RUNREAD.IZ_COMBO_ADD || 0) + (BD.RUNREAD.IZ_COMBO_RND ? rngH() * BD.RUNREAD.IZ_COMBO_RND : 0) }; } });      /* v0.86: the inside-zone climber doubles his old down man first (with the man who took him over), then climbs; when he leaves varies by up to IZ_COMBO_RND s (a late climb lets the backer fill the hole) */
    handPlan();
    emit('SNAP', { concept: state.concept, defense: state.defense });
  }
  function jkBoost() { return BD && BD.CONTACT && BD.CONTACT.JUKE_BOOST !== undefined ? BD.CONTACT.JUKE_BOOST : RC.JUKE_BOOST; }      /* v0.87 (SIM): a cut costs speed, it doesn't add it */
  function jkMove(spd, vyT) {      /* v0.87 (SIM, CONTACT.MOVES): what the move does to his feet. A juke cuts (JUKE_VY across); a spin keeps his line but costs speed; a stiff arm keeps his line and nearly all his speed */
    const MV = BD && BD.CONTACT && BD.CONTACT.MOVES, k = juke.move;
    if (MV && k === 'spin') return { sp: spd * MV.SPIN_SPD, vy: vyT };
    if (MV && k === 'stiff') return { sp: spd * MV.STIFF_SPD, vy: vyT };
    if (MV && k === 'juke' && state.t < juke.t0) return { sp: spd * MV.PLANT_SPD, vy: vyT };      /* v0.90: the plant step: he keeps his line at PLANT_SPD for PLANT s (the cut starts at t0) */
    return { sp: spd * jkBoost(), vy: clamp(vyT + juke.dir * RC.JUKE_VY, -RC.VY_MAX * 1.2, RC.VY_MAX * 1.2) };
  }
  /* v1.93 (CATCH.GRAB; FUN): the player goes for the ball: the target dives or leaps. Once a throw */
  function doGrab() {
    const G = CT && CT.GRAB; if (!G || !thr || !thr.rec || thr.junk || thr.batted || state.grab || state.ball.state !== 'air' || !landSpot) return;
    const T = thr.t0 + thr.flight - state.t, r = thr.rec; if (T > G.WIN || T <= 0) return;
    const v = r.spd || 7, gap = dist(r, landSpot) - v * T, dive = gap > G.GAP;
    if (!dive && r.top !== undefined) { r.top += G.LEAP; r.reach += G.LEAP; r.leapU = G.LEAP; }
    state.grab = { id: r.id, move: dive ? 'dive' : 'leap', t0: r2(state.t), at: r2(thr.t0 + thr.flight), dir: r2(Math.atan2(landSpot.y - r.y, landSpot.x - r.x)), caught: null, up: null };
    emit('GRAB', { by: r.id, move: state.grab.move, at: state.grab.at, dir: state.grab.dir });
  }
  function doJuke(a) {
    if (state.phase !== 'live' || !carrier || carrier.mode !== 'run' || state.t < jukeCd) return;
    let dir = Math.abs(steer.y) > 0.2 ? Math.sign(steer.y) : 0, near = null, nd = 1e9;
    rushers.concat(defs).forEach(function (d) { const q = dist(d, carrier); if (d.mode === 'pursue' && q < nd) { nd = q; near = d; } });
    const MP = BD && BD.CONTACT && BD.CONTACT.MOVES && BD.CONTACT.MOVES.PICK_OFF !== undefined ? BD.CONTACT.MOVES.PICK_OFF : null, ask = MP !== null && a && (a.move === 'spin' || a.move === 'stiff' || a.move === 'juke') ? a.move : null;      /* v1.93: a named move (FUN) */
    if (ask && a.dir) dir = Math.sign(a.dir);
    if (!dir) dir = near ? (carrier.y >= near.y ? 1 : -1) : 1;
    if (carrier.y < 6) dir = 1; else if (carrier.y > FW - 6) dir = -1;
    juke = { t0: state.t, dir: dir }; jukeCd = state.t + RC.JUKE_CD;
    carrier.jk = state.t + RC.JUKE_WIN;      /* v0.24 = phone v3.01: a window that lowers the tackle chance; no stun, no free pass */
    const MV = BD && BD.CONTACT && BD.CONTACT.MOVES;
    if (MV) {      /* v0.87 (SIM): one button, the move that fits the man it is aimed at (the nearest pursuer): square in front and close, a SPIN; coming from the side, a STIFF ARM (not at a man behind him: a cut); else a JUKE (a cut). The move works on that man only */
      const a0 = near ? angOf(near, carrier) : 0; juke.move = !near || a0 === 2 ? 'juke' : a0 === 1 ? 'stiff' : nd < MV.SPIN_R ? 'spin' : 'juke'; carrier.jkFit = 1; if (ask) { if (ask !== juke.move) carrier.jkFit = MP; juke.move = ask; } carrier.jkOn = near; carrier.jkMove = juke.move;
      const pT = juke.move === 'juke' && MV.PLANT ? MV.PLANT : 0; if (pT) { juke.t0 = state.t + pT; carrier.jk = state.t + pT + RC.JUKE_WIN; }      /* v0.90 (#280): a juke plants first: the cut and its window start PLANT s later */
      emit('JUKE', pT ? { dir: dir, move: juke.move, at: near ? near.id : null, plantT: pT } : { dir: dir, move: juke.move, at: near ? near.id : null }); return;
    }
    emit('JUKE', { dir: dir });
  }
  /* v2.21 THE TOSS (ST0): the way he runs: to the play's own spot outside (hole), a little back from the line until he turns up */
  function tossOf() { return ST0 && runPl && runPl.name === 'TOSS' ? ST0.TOSS : null; }
  function handT() { return (runPl.hand || RC.HAND_T) * (ST0 && !runPl.drop && !runPl.qb && ST0.HAND || 1); }      /* when the back gets the ball. With the quick start everybody is there sooner, so the hand-off is sooner too; on the old clock the line was in the backfield first (POWER, CHECK, #756) */
  function wideOf() { return !!(ST0 && runPl && !runPl.qb && Math.abs(runPl.hole[1]) > 6); }      /* #751 */
  function tossDir(rb) { const dx = LOS - 1.5 - rb.x, dy = MID + runPl.hole[1] * 0.8 - rb.y, d = Math.hypot(dx, dy) || 1; return { x: dx / d, y: dy / d }; }
  function stepRun(dt) {
    const t = state.t, rb = recs[4], all = rushers.concat(defs);
    /* the offense: handoff, runner, blockers */
    if (runPl.drop && (rb.mode === 'hand' || QB.mode === 'qbhold')) QB.x = LOS + C.QB_X - Math.min(t * C.QB_DROP, runPl.dropMax !== undefined ? runPl.dropMax : C.QB_DROP_T * C.QB_DROP);      /* v1.04: a QB draw's drop is short (dropMax yd) */      /* v0.14 DRAW: the QB drops back exactly as on a pass */
    if (rb.mode === 'hand') {
      const TS = tossOf(), mesh = C.START && runPl.meshFar || runPl.mesh || RC.MESH, hT = TS ? TS.T : handT(), mx = LOS + mesh[0], my = MID + mesh[1], d0 = TS ? 0 : Math.hypot(mx - rb.x, my - rb.y);
      if (TS) { const h = tossDir(rb); bodySync(rb); rb.bv = bodyGain(rb, rb.bv, rb.spd * C.RUN_BOOST, dt); rb.vx = h.x * rb.bv; rb.vy = h.y * rb.bv; rb.x += rb.vx * dt; rb.y += rb.vy * dt; rb.facing = Math.atan2(rb.vy, rb.vx); }      /* v2.21 (owner, Dec 29: 'on tosses, the rb is running backwards'): he runs wide from the snap and takes the toss on the run; before, his spot was half a yard away: he stood there, facing the QB, until the ball came, and started from a stand */
      else if (state.read && (rb.ride !== undefined || t >= hT && d0 < 0.8 || t >= hT + 0.5)) { if (rb.ride === undefined) rb.ride = t; moveToward(rb, LOS + runPl.hole[0], MID + runPl.hole[1], rb.spd * C.RUN_BOOST * READ.RIDE_V, dt, true); }      /* #803: the QB rides him: the ball stays in both men's hands a moment longer, time to read the end */
      else moveToward(rb, mx, my, rb.spd * C.RUN_BOOST * (C.START && runPl.appr ? runPl.appr * Math.min(1, 0.3 + t / 0.3) : RC.APPR), dt, true);      /* v0.32: the RB's steps to the mesh are scripted (no body model): he gets there on time, as in ARCADE */
      const due = state.read ? rb.ride !== undefined && (t >= rb.ride + READ.RIDE || rushers.concat(defs).some(function (d) { return d.mode === 'pursue' && dist(d, rb) < READ.HIT; })) : t >= hT && d0 < 0.8 || t >= hT + 0.5;
      if (due && state.read && state.read.want) {      /* #803: he keeps it: the back goes on with empty arms, the QB starts from where he is seen */
        state.read.kept = true; state.read.at = t; rb.mode = 'idle'; rb.wasBlk = true; rb.fakeT = t; rb.catchT = t; if (hv && hv.at) { QB.x = hv.at.x; QB.y = hv.at.y; } hv = null; hw = null; if (state.hand) state.hand = Object.assign({}, state.hand, { phase: 'done' });
        QB.mode = 'run'; QB.catchT = t; QB.jk = 0; QB.spd = QB.qbt ? QB.qbt.spd : C.QBM.SPD; QB.rt = Object.assign({}, QB.rt, { run: QB.rt.run || 5 }); QB.vx = READ.V0 * 0.6; QB.vy = -runSide() * READ.V0 * 0.8; QB.bv = READ.V0; carrier = QB; state.ball.state = 'carried'; state.ball.carrier = QB.id; if (BD) bodySync(QB); emit('QB_KEEP', { runner: QB.id, kind: 'read', x: r2(QB.x), y: r2(QB.y) });
      } else if (due) { if (state.read) { state.read.kept = false; state.read.at = t; }
        rb.mode = 'run'; rb.catchT = t; state.ball.state = 'carried'; state.ball.carrier = rb.id;
        if (BD && !TS) { bodySync(rb); rb.bv = Math.max(rb.bv, BD.HAND_V * rb.spd * C.RUN_BOOST); }      /* v0.28 body: he takes the ball on the move (his first steps are not drawn), not from a standing start */
        emit('HANDOFF', { runner: rb.id, x: r2(rb.x), y: r2(rb.y) });
      }
    }
    if (QB.mode === 'qbhold' && t >= (runPl.hand || 0)) {      /* v1.04: the QB keeps it and goes */
      QB.mode = 'run'; QB.catchT = t; state.ball.state = 'carried'; state.ball.carrier = QB.id; if (BD) bodySync(QB);
      emit('QB_KEEP', { runner: QB.id, kind: runPl.qb, x: r2(QB.x), y: r2(QB.y) });
    }
    if (state.ball.state === 'held') { state.ball.x = QB.x; state.ball.y = QB.y; state.ball.height = 1.2; }
    if (carrier && carrier.mode === 'run') runnerStep(dt);
    { const SN = BD && BD.SNEAK && BD.SNEAK.ON ? BD.SNEAK : null; if (SN && runPl.qb === 'sneak' && carrier === QB && QB.mode === 'run' && state.phase === 'live' && QB.x - LOS >= SN.FALL) { QB.x += SN.LUNGE; if (ST0 && QB._ax !== undefined) QB._ax += SN.LUNGE; if (ST0) { QB.vx = 0; QB.vy = 0; /* he is down, he doesn't run on */ }      /* #753: the speed limit at the end of the step took the fall back, so the ball lay .7 yd short: from the 2 he never scored */
      emit('QB_FALL', { runner: QB.id, x: r2(QB.x), y: r2(QB.y) }); return whistle('RUSH', null, QB.x - LOS); } }      /* v1.56 (SIM, BODY.SNEAK): a QB on a sneak falls forward once he is through (FALL yd past the line, + LUNGE): NFL sneaks gain a yard or two, rarely more */
    const RR3 = BD && BD.RUNREAD;
    recs.forEach(function (r) { if (r !== carrier) { if (r.fakeT !== undefined && state.t < r.fakeT + 0.6) { chase(r, LOS + 1, MID + runPl.hole[1], r.spd * 0.9, dt); return; } if (r.mode === 'seek' || r.mode === 'engaged') blockStep(r, dt); else if (BD && r.mode === 'idle' && (r.wasBlk || (RR3 && RR3.MOVE))) freeBlocker(r, dt); else stand(r); } });      /* v0.84 (SIM): a receiver left out of the pairing works too (runs with the play and looks for a man) */
    if (RR3 && RR3.QB_FAKE && carrier !== QB && rb.mode !== 'hand' && rb.catchT !== undefined) {      /* v0.84 (SIM): the QB carries out his fake (a few yards of bootleg away from the run), then drifts after the play */
      const ts = t - rb.catchT, aw = -(Math.sign(runPl.hole[1]) || -1);
      if (ts < RR3.QB_FAKE) moveToward(QB, QB.x - 0.4, QB.y + aw * 3, RR3.QB_FAKE_V, dt); else if (carrier) moveToward(QB, carrier.x - 7, QB.y + clamp(carrier.y - QB.y, -2, 2), RR3.QB_DRIFT_V, dt);      /* he trails the play, about 7 yd behind it */
    }
    ols.forEach(function (o2) { if (o2.combo && o2.mode === 'seek' && comboOn(o2, t) && o2.combo.d.mode !== 'pursue' && !(BD && BD.RUNREAD && BD.RUNREAD.PULL && o2.tgt && Math.abs(o2.y0 - o2.tgt.y0) > BD.RUNREAD.PULL)) {      /* v0.83: a puller does not combo first; v0.86 (COMBO_LB): the double team ends when his linebacker comes within COMBO_LB yd (eyes on the backer: he comes off when the backer commits, not on a clock) */ const h = o2.combo.d; if (zoneRun() && dist(o2, h) < 1.6 && blockers.some(function (q) { return q !== o2 && q.tgt === h && dist(q, h) < 1.8; })) h.dblT = t; if (zoneRun() && dist(o2, h) <= RC.ENGAGE && h.mode !== 'blocked' && !h.shed) { h.mode = 'blocked'; h.until = t + h.dur; h.blkT = t; h.pen = 0; h.bk = o2; h.px = h.x; h.pv = (wtOf(o2) * (o2.vx || 0) + wtOf(h) * (h.vx || 0)) / (wtOf(o2) + wtOf(h)); geoFit(o2, h); emit('BLOCK', { blocker: o2.id, defender: h.id }); } chase(o2, h.x - 0.9, h.y + (o2.y0 < h.y ? -0.5 : 0.5), RC.BLK_SPD, dt); return; } if (zoneStep(o2, dt)) return; if (o2.mode === 'seek' || o2.mode === 'engaged') blockStep(o2, dt); else if (BD) freeBlocker(o2, dt); });      /* v0.41: the combo, then he climbs */
    all.forEach(function (d) { defStep(d, dt); });
    recs.forEach(function (r) { r.h.push({ x: r.x, y: r.y }); });
    if (state.ball.state === 'carried') { state.ball.x = carrier.x; state.ball.y = carrier.y; state.ball.height = 0.9; }
    if (state.phase !== 'live') return;
    if (carrier && carrier.mode === 'run') runTackles();
    if (state.phase !== 'live') return;
    if (state.t >= C.MAX_PLAY_T) whistle('RUSH', null, carrier.x - LOS);
  }
  /* v0.34 (SIM): a blocker whose man got past him keeps playing: he turns and runs toward the defender nearest the ball (drawing and feel; he does not block again) */
  function freeBlocker(b, dt) {
    const tgt = carrier || QB; let best = null, bd = 1e9;
    if (BD.RUNREAD && BD.RUNREAD.REBLOCK && (b.reblk || 0) < BD.RUNREAD.REBLOCK && carrier) {      /* v0.84 (SIM): a blocker with no man (his man shed him, or he had none) picks up the nearest defender still heading for the ball and blocks him (REBLOCK times a play at most); else he runs with the play as before */
      let rb2 = null, rd2 = BD.RUNREAD.REBLOCK_R; rushers.concat(defs).forEach(function (d) { if (d.mode === 'blocked' || d.hold || d.bk === b || d.x < b.x + 0.3) return;      /* not a man already past him into the backfield */ const q = dist(d, b); if (q < rd2 && dist(d, carrier) < dist(b, carrier) + 2) { rd2 = q; rb2 = d; } });
      if (rb2) { b.reblk = (b.reblk || 0) + 1; b.mode = 'seek'; b.tgt = rb2; b.brt = b.brt !== undefined ? b.brt : (b.pos === 'OL' ? b.rt.blk : RC.WR_BLK); rb2.shed = false; if (LN) { rb2.rlev = BD.RUNREAD.REBLOCK_LEV; rb2.rdrift = rb2.rdrift || (LN.RUN_DRIFT[rb2.pos] || 0.6); } if (blockers.indexOf(b) < 0) blockers.push(b); return; }
    }
    rushers.concat(defs).forEach(function (d) { const q = dist(d, tgt); if (q < bd && d.mode !== 'blocked') { bd = q; best = d; } });
    if (!best || dist(b, best) < 0.9) { stunStep(b, dt); return; }
    chase(b, best.x - 0.6, best.y, BD.OL_CHASE * (b.pos === 'OL' ? 1 : 1.15), dt);
  }
  /* #803 BOOTLEG: line, back and QB start like STRETCH to the other side, then the QB goes away from it */
  const BOOT = { LINE: 0.45, QB: { x: 0.12, y: 0.17 }, MESH: [-4, 0.4], SHOW: 1.5, LB: 0.64, SPD: 0.45, FLOW: 0.3, UP: 0 };
  function bootLike() { return !!(C.START && !isRun && state.qb && state.qb.roll && state.qb.roll.k === 'boot' && playPA); }
  /* #829 what the pictures draw for BOOTLEG's back: the way of his fake (paStep's own two points), then only what is left of it. The play book calls him BLOCK, so before there was a block mark on the spot he runs away from */
  function bootLeft(b, STEP) {
    const live = state.phase === 'live', sg = -state.qb.roll.s; if (live && (!state.pa || state.pa.done)) return null;
    const P = [[b.x0 !== undefined ? b.x0 : b.x, b.y0 !== undefined ? b.y0 : b.y], [LOS + BOOT.MESH[0], MID + sg * BOOT.MESH[1]], [LOS + 1, MID + sg * 9]]; if (!live) { P[0] = [b.x, b.y]; return P; }
    const L = [0, 1].map(function (i) { return Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]); }), i = state.pa.phase === 'mesh' ? 0 : 1, u = clamp(((b.x - P[i][0]) * (P[i + 1][0] - P[i][0]) + (b.y - P[i][1]) * (P[i + 1][1] - P[i][1])) / (L[i] * L[i] || 1), 0, 1), st = STEP || 1, from = Math.ceil(((i ? L[0] : 0) + u * L[i]) / st) * st;
    if (L[0] + L[1] - from < 0.5) return null; const k = from < L[0] ? 0 : 1, w = (from - (k ? L[0] : 0)) / L[k]; return [[P[k][0] + (P[k + 1][0] - P[k][0]) * w, P[k][1] + (P[k + 1][1] - P[k][1]) * w]].concat(P.slice(k + 1));
  }
  function zoneRun() { return !!(C.START && isRun && runPl && (runId === 'inside' || runId === 'ozone')); }
  function runSide() { return Math.sign(runPl.hole[1]) || -1; }
  /* #802 the first step belongs to the play: for the first .35 s an uncovered man goes up and toward the run (inside about 45 degrees, outside flat); who has a man on the line goes to him */
  function zoneStep(b, dt) {
    if (!zoneRun() || b.pos !== 'OL' || b.climb || b.mode !== 'seek' || state.t > 0.35) return false; const m = b.combo ? b.combo.d : b.tgt, sg = runSide(); if (m && m.x0 - LOS < 2.5 && (m.y - b.y) * sg > -0.7 - (runId === 'inside' && b === (sg < 0 ? ols[4] : ols[0]) ? 9 : 0)) return false;
    chase(b, b.x + (runId === 'inside' ? 2 : 0.6), b.y + sg * 2, RC.BLK_SPD, dt); return true;
  }
  /* #802 the climb looks at the linebacker: he leaves the double when the backer comes within NEAR yd, goes past him toward the run, or at the latest after MAX s */
  function comboOn(b, t) { const c = b.combo; if (!zoneRun() || !b.tgt) return t < c.until; if (c.off) return false; if (c.d.mode === 'blocked' && c.d.bk === b && t < 1.3) return true; if (t < 0.4) return true; const q = b.tgt, sg = runSide(); if (dist(b, q) < 4.3 || (q.y - b.y) * sg > 1.5 || t > 0.9) c.off = true; return !c.off; }
  /* #803 SPLIT ZONE: the tight end runs flat behind the line to the far end and hits him from the inside */
  const SPLIT = { X: 2, SPD: 7, BLK: 1.5, NEAR: 1.8, HOLE: 1.6 };
  /* #803 READ OPTION: the far end picks before the snap whether he goes for the back or stays for the QB; the player's KEEP before the handoff decides, without it the back gets it (AUTO: the QB reads for himself) */
  const READ = { CRASH: 0.5, ERR: 0.15, FOOL: [1.0, 1.5], END: 0.35, OUT: 5.5, SIT: 0.6, FLAT: 1.5, V0: 5.5, RIDE: 0.35, RIDE_V: 0.5, HIT: 1.4 };
  function blockStep(b, dt) {
    const d = b.tgt; b.wasBlk = true;
    if (b.split && b.split === d && b.mode === 'seek' && Math.abs(b.y - d.y) > SPLIT.NEAR && d.mode !== 'blocked') { b.pull = Math.min(SPLIT.SPD, (b.pull || 0) + 16 * dt); moveToward(b, LOS - SPLIT.X, d.y, b.pull, dt, true); b.facing = Math.atan2(d.y - b.y, 0.5); return; }
    if (b.mode === 'seek' && BD && BD.RUNREAD && BD.RUNREAD.PULL && b.pos === 'OL' && (b.pullMe ? Math.abs(b.y - d.y) > 1.2 : d.role.indexOf('LB') === 0 && Math.abs(b.y - d.y) > BD.RUNREAD.PULL) && b.x < LOS + 1) {      /* v0.83 (SIM): a lineman whose man is far across the formation pulls: he runs along behind the line (not through the traffic) until he is level with him, then turns up on him */
      const ps = Math.min(runPl.pullSpd || BD.RUNREAD.PULL_SPD, (b.pull || 0) + (runPl.pullA || BD.RUNREAD.PULL_A) * dt);      /* v0.93: a play can set its pullers' speed (TRAP: a short pull at full speed) */ b.pull = ps; moveToward(b, LOS - BD.RUNREAD.PULL_X, d.y, ps, dt, true); b.facing = Math.sign(d.y - b.y) * Math.PI / 2; return;      /* he opens his hips and runs flat down the line (PULL_SPD, building up at PULL_A), not a lineman's turn-and-chase */
    }
    if (b.mode === 'seek') {
      if (zoneRun() && d.mode === 'blocked' && d.bk && d.bk !== b && d.bk.combo && d.bk.combo.d === d && dist(b, d) <= RC.ENGAGE) { d.bk = b; b.mode = 'engaged'; }
      else if (dist(b, d) <= RC.ENGAGE && !d.shed && d.mode !== 'blocked') { b.mode = 'engaged'; d.mode = 'blocked'; d.until = state.t + d.dur; d.blkT = state.t; d.pen = 0; d.bk = b; d.px = d.x; if (C.START) d.pv = (wtOf(b) * (b.vx || 0) + wtOf(d) * (d.vx || 0)) / (wtOf(b) + wtOf(d)); geoFit(b, d); emit('BLOCK', { blocker: b.id, defender: d.id }); }
      else { chase(b, d.x, d.y, RC.BLK_SPD, dt); return; }
    }
    if (b.mode === 'engaged') { stand(b); b.facing = 0; if (b.seal && BD && BD.RUNB) { b.x = d.x - BD.RUNB.SET_X; b.y = d.y - b.seal * BD.RUNB.SET_Y; b.facing = Math.atan2(b.seal * 0.6, 1); } else { b.x = d.x - 0.95; b.y = d.y + (b.y0 < d.y ? -0.15 : 0.15); } }      /* v0.48 (SIM): he sets up on the hole side of his man */
  }
  function readEnd(d, dt) {      /* the end nobody blocks, until the ball is given or kept (and a moment longer when he has guessed wrong) */
    const R = state.read, rb = recs[4], t = state.t, sg = -runSide(); if (!R || R.end !== d.id || d.mode === 'blocked' || d.hold) return false;
    if (t < C.START.RUSH) { stand(d); return true; }
    const dec = R.kept === null ? null : t - R.at;
    if (R.crash) { if (dec === null || R.kept && dec < READ.END) { if (R.kept) d.stun = R.at + READ.END + 0.35; d.fitDone = true; bodyMove(d, LOS - READ.FLAT, dec === null ? Math.min(0, (rb.y - MID) * sg) * sg + MID - sg * 1 : rb.y, d.spdFull, dt, true); return true; } return false; }
    if (dec === null || !R.kept && dec < 0.2) { bodyMove(d, LOS + 0.2, d.y0 + sg * 0.3, d.spdFull * READ.SIT, dt, true); return true; }
    return false;
  }
  function defStep(d, dt) {
    if (state.read && state.phase === 'live' && readEnd(d, dt)) { d.mode = 'pursue'; return; }
    const t = state.t; let r = carrier; if (state.read && state.read.kept && d.id !== state.read.end && d.mode !== 'blocked') { if (d.fool === undefined) d.fool = READ.FOOL[0] + rng() * (READ.FOOL[1] - READ.FOOL[0]); if (t < state.read.at + d.fool) r = recs[4]; } if (C.START && runPl.meshFar && r && r.mode === 'hand') { r = Object.create(r); r.y = MID + runSide() * 2; r.vy = runSide() * 2; }
    if (d.mode === 'blocked') {
      if (LN && d.bk) runContest(d, d.bk, dt);      /* v0.66 */
      if (t >= d.until) { d.mode = 'pursue'; d.shed = true; if (d.bk) { d.bk.mode = 'idle'; stand(d.bk); } return; }
      const push = LN ? d.pen : Math.min(RC.PUSH_MAX, RC.PUSH * d.pushK * (t - (d.until - d.dur)));
      d.x = d.px + push; stand(d); d.facing = Math.PI;
      const RB = BD && BD.RUNB, sl = RB && d.bk && d.bk.seal && d.bk.lev ? d.bk.seal : 0;
      if (sl && r) {      /* v0.48 (SIM) leverage: the blocker is on the hole side of him. Toward the hole he barely moves (SEAL_K) and is washed away from it;
                             if the runner cuts back to HIS side, he flows freely and gets off the block CUT_SHED times faster */
        const toward = Math.sign(r.y - d.y) === -sl;
        if (toward) { if (d.bk.wash < RB.WASH_MAX) { const w = Math.min(RB.WASH * dt, RB.WASH_MAX - d.bk.wash); d.bk.wash += w; d.y += sl * w; } }
        else if (Math.abs(r.y - d.y) > 0.5) { d.until -= dt * (RB.CUT_SHED - 1); if (LN) d.rlev += dt * (RB.CUT_SHED - 1) * d.rdrift; }
        if (BD.PURSUIT && Math.abs(r.y - d.y) > BD.PURSUIT.FLOW_FROM) { const fl = Math.sign(r.y - d.y) * Math.min(BD.PURSUIT.FLOW * (toward ? RB.SEAL_K : 1) * dt, Math.abs(r.y - d.y) - BD.PURSUIT.FLOW_FROM); d.y += fl; d.vy = fl / dt; }
      } else if (BD && BD.PURSUIT && r && Math.abs(r.y - d.y) > BD.PURSUIT.FLOW_FROM) { const fl = Math.sign(r.y - d.y) * Math.min(BD.PURSUIT.FLOW * dt, Math.abs(r.y - d.y) - BD.PURSUIT.FLOW_FROM); d.y += fl; d.vy = fl / dt; }      /* v0.32 Stage 2: a blocked defender works along the line with the play (FLOW yd/s), so when he gets off the block he is near the runner and already moving */
      return;
    }
    if (d.mode === 'wait') {
      if (t >= (C.START && (d.role.indexOf('DL') === 0 || d.blitz) ? C.START.RUSH : d.rstart)) { d.mode = 'pursue'; return; }
      if (d.role.indexOf('DB') === 0 || d.drop) moveToward(d, d.x + 10, d.y, C.BACKPEDAL * (quickRead() ? 0.3 : 1), dt); else stand(d);      /* #807: he reads a run on flat feet, he doesn't back out of it */
      return;
    }
    if (d.mode === 'pursue') {
      if (t < d.stun) { stunStep(d, dt); return; }
      const lead = Math.min(RC.LEAD_MAX, RC.LEAD_K * dist(d, r) / d.spdFull);      /* aim where the runner will be (an intercept), not where he is */
      const RR2 = BD && BD.RUNREAD, flow = RR2 && RR2.LB_FLOW && d.pos === 'LB' && !d.shed && r && r.x < LOS + RR2.FLOW_X && dist(d, r) > RR2.FLOW_NEAR;      /* v0.83 (SIM): a linebacker scrapes over the top until the back declares (past the line, or close): he flows to the ball at full speed but stays FLOW_DEPTH yd on his side of the line instead of running into the backfield, so the blockers can get up to him and the back can cut behind him */
      const FT = BD && BD.FITS;
      if (BD && BD.RUNREAD && BD.RUNREAD.DRAW_RUSH && runPl.drop && (d.pos === 'DL' || d.blitz) && !d.shed && state.t < (handT()) + (runPl.qb && BD.RUNREAD.QBDRAW_READ ? BD.RUNREAD.QBDRAW_READ : BD.RUNREAD.DRAW_SELL)) { if (runPl.qb) { const sd = Math.sign(d.y - QB.y) || 1; bodyMove(d, QB.x - 1.5, QB.y + sd * BD.RUNREAD.QBDRAW_W, d.spdFull, dt, true); } else bodyMove(d, QB.x, QB.y, d.spdFull, dt, true); return; }      /* v1.04: on a QB DRAW the rusher's pass rush aims past the QB's shoulder in his own lane (QBDRAW_W yd outside him), the way a rusher rushes a passer, so the QB can step up past him */      /* v0.95 (SIM): the DRAW sells pass: a free rusher (a lineman nobody blocked, a blitzer) goes for the QB until just after the handoff, the way he would on a pass, and the back runs past him */
      if (BD && BD.RUNREAD && BD.RUNREAD.QBDRAW_DROP && runPl.qb === 'draw' && d.pos !== 'DL' && !d.blitz && !d.shed && state.t < (handT()) + BD.RUNREAD.QBDRAW_READ) { bodyMove(d, Math.max(d.x, LOS + BD.RUNREAD.QBDRAW_DROP), d.y, d.spdFull * 0.8, dt, true); return; }      /* v1.12 (SIM): on a QB DRAW the linebackers read pass (the QB drops, the line pass sets) and drop to QBDRAW_DROP yd until QBDRAW_READ s after the QB takes off (it takes a linebacker that long to see he is running): the draw's whole idea */
      const oy = r ? r.y - MID : 0, lbOut = FT && d.pos !== 'DL' && r && ((FT.LB_OUT && Math.abs(r.y - d.y0) > FT.LB_W + FT.LB_OUT) || (FT.BOX && Math.abs(oy) > FT.BOX && (r.vy || 0) * oy > 0 && (!FT.BACKSIDE || (d.y0 - MID) * oy > -FT.BACKSIDE)));      /* v0.94 (SIM) FILL, THEN CHASE: a backer plays his gap only until the ball declares: the back heading out past the tackle box (BOX yd from the middle, still moving out), or LB_OUT yd beyond his slide. Then he leaves the gap and runs his pursuit angle (scrape over the top). The backside backer (lined up more than BACKSIDE yd on the far side) stays home for the cutback until the back crosses the line */
      if (lbOut) d.fitDone = true;      /* once he has left it he doesn't go back to it */
      if (FT && d.fitOn && !d.fitDone && r && !d.cside && r.x < LOS + FT.DECLARE_X && dist(d, r) > FT.NEAR && state.t < FT.MAX_T) {      /* v0.91 (SIM) GAP FIT: until the ball declares (the back past the line, or on him), a front man plays his own gap: a lineman steps a yard into the backfield in his gap and stays within DL_W yd of it across; a backer comes downhill to LB_X yd and slides with the back up to LB_W yd (his scrape). He does not run at the mesh. The contain men keep contain */
        const isDL = d.pos === 'DL' || d.blitz, w = d.trapRd ? FT.TRAP_W : isDL ? FT.DL_W : FT.LB_W, gy = d.y0 + clamp(r.y - d.y0, -w, w), gx = LOS + (d.trapRd ? FT.TRAP_X : isDL ? FT.DL_X : FT.LB_X);
        bodyMove(d, gx, gy, d.spdFull, dt, true); return;
      }
      if (flow) { const q = interceptPt(d, r, d.spdFull); bodyMove(d, Math.max(q.x, LOS + RR2.FLOW_DEPTH), q.y, d.spdFull, dt, true); return; }
      pursue(d, r, d.spdFull, dt, lead);
    }
  }
  /* #807 (owner, Dec 30: 'back has to pick. it goes too fast'): THE BACK LOOKS. Until he sees daylight he runs at his play's patience (part of his speed), then he bursts. With no finger on the stick he picks his own gap, and before the line he may change it once; the cut costs him speed */
  const PACE = { P: { inside: 0.75, ozone: 0.85, counter: 1, power: 0.75, tackle: 0.7, dive: 0.85, trap: 0.85, draw: 0.9 }, ROOM: 2, MAX: 0.7, EDGE: 0.6, CUT: 0.12 };
  function wingMan(r) { return !!(C.START && isRun && runId === 'wing' && r === QB); }      /* TEST 17 (#808): on SINGLE WING the QB is the back: he looks for his gap, is grabbed and bumped like one */
  function quickRead() { return !!(C.START && isRun && runId !== 'counter' && !runPl.drop && !runPl.qb && !runPl.jet && (!wideOf() || runId === 'ozone')); }
  /* bodies count: a man in a block (either side) whom the back brushes slows him, the nearer the more, and turns him off a little */
  const BUMP = { R: 0.9, MIN: 0.6, V: 2 };
  function bump(r) {
    if (!C.START || !isRun || r === QB && !wingMan(r) || r.x > LOS + 4) return null; let k = 1, py = 0;
    const see = function (o) { const q = dist(o, r); if (q < BUMP.R && o.x > r.x - 0.4) { const n = 1 - q / BUMP.R; k = Math.min(k, 1 - (1 - BUMP.MIN) * n); py += (Math.sign(r.y - o.y) || 1) * n * BUMP.V; } };
    rushers.concat(defs).forEach(function (d) { if (d.mode === 'blocked') see(d); }); blockers.forEach(function (b) { if (b !== r && b.mode === 'engaged') see(b); });
    return k < 1 ? { k: k, y: clamp(py, -BUMP.V, BUMP.V) } : null;
  }
  function keepLook(r) {      /* the QB who kept it, by himself: around the end, then up the field */
    if (!state.read || r !== QB || !state.read.kept) return null; const sg = -runSide(), left = MID + sg * READ.OUT - r.y;
    return { y: r.x < LOS + 1 ? clamp(left / Math.hypot(left, LOS + 1.5 - r.x), -0.95, 0.95) : clamp(left / 8, -0.4, 0.4), p: 1 };
  }
  const HOLE = { RUNS: { inside: [3.5, 10], dive: [3.5, 10], trap: [3.5, 10], ozone: [0, 14], toss: [-7.25, 18.15, 'TURN UP', 'STAY WIDE'] }, LINE: 0.5 };      /* yards from the middle: the cut back, the bounce */
  function backLook(r) {
    if (state.holeTo && r === recs[4] && r.x < LOS + 1 && state.t >= r.catchT) {      /* #856: he was told where; one cut, and it costs what his own cut costs */
      if (r.told === undefined) { r.told = state.holes[state.holeTo].y; r.toldT = state.t; r.toss = false; r.gap = r.told; r.cuts = 1; r.burst = r.burst || state.t; r.vx *= 1 - PACE.CUT; r.vy *= 1 - PACE.CUT; r.bv *= 1 - PACE.CUT; }
      const left = r.told - r.y; return { y: clamp(left / Math.max(0.5, Math.hypot(left, LOS + 1.5 - r.x)), -0.95, 0.95), p: 1 };
    }
    if (!C.START || !isRun || !wingMan(r) && (r === QB || r !== recs[4]) || runPl.jet || r.toss || wideOf() && runId !== 'ozone' || state.t < r.catchT) return null;
    const hy = MID + runPl.hole[1] * (runPl.split && r !== QB ? -SPLIT.HOLE : 1), sg = runSide(), past = r.x >= LOS + 1, RR = (BD && BD.RUNREAD) || {}, ax = past ? r.x + 5 : Math.max(r.x + 2, LOS + 1.5), all = defs.concat(rushers);
    const room = function (y) { let m = 99; all.forEach(function (d) { if (d.x < r.x - 1.5) return; const q = Math.hypot(d.x + (d.vx || 0) * 0.5 - ax, d.y + (d.vy || 0) * 0.5 - y) * (d.mode === 'blocked' ? 2 : 1); m = Math.min(m, q); }); return m; };
    const gd = !past && !!runPl.pull; /* a play with a puller: he trusts the drawn hole and the guard in front of him */ const val = function (y) { return room(y) - (gd ? 0 : (RR.LANE_COST || 0.25) * Math.abs(y - r.y)) - (past ? 0 : (gd ? 1.6 : RR.LANE_HOLE || 0.15) * Math.abs(y - hy)); };
    const L = (past ? [r.y - 6, r.y - 3, r.y, r.y + 3, r.y + 6] : [hy, hy + 3, hy - 3, hy - sg * 6, MID - runPl.hole[1] * 0.4]).filter(function (y) { return y >= 2 && y <= FW - 2; });
    let b = L[0], bs = -1e9; L.forEach(function (y) { const v = val(y); if (v > bs) { bs = v; b = y; } });
    if (past) { if (r.gapT === undefined || state.t - r.gapT >= 0.3) { r.gapT = state.t; r.gapD = b - r.y; } r.gap = r.y + r.gapD * 0.5; } else if (r.gap === undefined) { r.gap = b; r.cuts = 0; } else if (r.cuts < 1 && Math.abs(b - r.gap) > 1.5 && bs > val(r.gap) + PACE.EDGE) { r.cuts = 1; r.gap = b; r.vx *= 1 - PACE.CUT; r.vy *= 1 - PACE.CUT; r.bv *= 1 - PACE.CUT; }
    if (!r.burst && PACE.P[runId]) { const free = Math.abs(steer.y) > 0.15 ? r.y + clamp(steer.y, -1, 1) * 2 : r.gap; if (r.x >= LOS - 0.3 || state.t - r.catchT > PACE.MAX || room(free) >= PACE.ROOM * (r.x < LOS - 2.5 ? 1.4 : 1)) r.burst = state.t; }
    return { y: clamp((r.gap - r.y) / 2.5, -1, 1) * 0.9, p: r.burst || !PACE.P[runId] ? 1 : PACE.P[runId] };
  }
  function runnerStep(dt) {      /* his own choice goes in where the stick would, for this step only: the finger always takes over */
    const look = keepLook(carrier) || backLook(carrier), st = steer; if (look && Math.hypot(st.x, st.y) < 0.15) steer = { x: 1, y: look.y };
    runnerMove(dt, look); steer = st;
  }
  function runnerMove(dt, look) {
    const r = carrier, spd0 = r.spd * C.RUN_BOOST, spd = spd0 * (look ? look.p : 1), t = state.t;
    if (r.toss === undefined) r.toss = !!(wideOf() && r === recs[4]); if (r.toss) { if (Math.hypot(steer.x, steer.y) > 0.15 || Math.abs(r.y - MID) > Math.abs(runPl.hole[1]) * 0.7 || t > 2.2) r.toss = false; else { const h = tossDir(r), v = r.bk === stepNo || r.bk === stepNo - 1 ? r.bv : Math.hypot(r.vx, r.vy); r.bv = bodyGain(r, v, spd, dt); r.bk = stepNo; r.vx = h.x * r.bv; r.vy = h.y * r.bv; r.x += r.vx * dt; r.y += r.vy * dt; r.facing = Math.atan2(r.vy, r.vx); return; } }      /* v2.21: until the stick says something he keeps going wide, as the play is drawn */
    let sp = spd * (1 - RC.BRAKE * Math.max(0, -steer.x)), vyT = clamp(steer.y, -1, 1) * Math.min(RC.VY_MAX, sp);
    if (juke && t - juke.t0 < RC.JUKE_T) { const jm = jkMove(spd, vyT); sp = jm.sp; vyT = jm.vy; }
    else if (juke) juke = null;
    if (r.y < 4 && vyT < 0) vyT *= 0.5; else if (r.y > FW - 4 && vyT > 0) vyT *= 0.5;   /* a runner who hugs the sideline is not pushed out by the stick alone (a soft edge) */
    if (BD) bodySync(r);
    let vxT = Math.sqrt(Math.max(0, sp * sp - vyT * vyT)); const k = Math.min(1, RC.ACC * dt);
    if (BD && BD.BACK && !juke) { const v = backRun(spd, r); vxT = v.x; vyT = v.y; }      /* v0.39 SIM: the stick back slows him, then turns him around (he can run backwards) */
    r.vx += (vxT - r.vx) * k; r.vy += (vyT - r.vy) * k;
    { const bp = bump(r); if (bp) { const v0 = Math.hypot(r.vx, r.vy), m = spd0 * bp.k; if (v0 > m) { const f = Math.max(m / v0, 1 - 12 * dt); r.vx *= f; r.vy *= f; if (r.bv > v0 * f) r.bv = v0 * f; } r.y += bp.y * dt; } }
    if (BD) { const cap = bodyGain(r, r.bv, Math.max(r.bv, spd * jkBoost()), dt), v = Math.hypot(r.vx, r.vy); if (v > cap) { r.vx *= cap / v; r.vy *= cap / v; } r.bv = Math.min(v, cap); }      /* v0.28 body: the runner builds up to his speed */
    const xPrev = r.x; r.x += r.vx * dt; r.y += r.vy * dt; r.facing = Math.atan2(r.vy, r.vx); if (runLosY === null && xPrev < LOS && r.x >= LOS) runLosY = r.y;      /* v1.00: where he crossed the line */
    if (r.y <= 0.5 || r.y >= FW - 0.5) { r.y = clamp(r.y, 0, FW); emit('OUT_OF_BOUNDS', {}); return whistle('RUSH', null, r.x - LOS); }
    if (r.x <= 0) { r.x = 0; emit('OUT_OF_BOUNDS', {}); return whistle('RUSH', null, r.x - LOS); }      /* v2.20 (#700) */
    if (r.x >= C.GOAL_X) return whistle('RUSH', null, r.x - LOS);
  }

  /* ---------- v0.49 TACKLING PHYSICS (SIM; BD.TACKLE) ----------
     MASS x SPEED: the chance is scaled by (tackler's momentum / runner's momentum)^EXP, kept within [MIN_K, MAX_K]. The tackler's momentum
       counts his own speed toward the runner plus BASE_V (a standing tackler still has his body), the runner's his full speed.
     ANGLE: from behind it is an arm tackle (x BEHIND_K). GANG: each other defender within GANG_R adds GANG (on top of the old TK_EXTRA).
     FALL FORWARD: a tackled runner falls forward FALL_K x his forward speed (at most FALL_MAX yd); hit head-on only HEAD_K of that, scaled by
       his weight over the tackler's. BROKEN TACKLE: the runner loses STUMBLE (less a little per rating point over 5) of his speed. */
  const TKP = BD && BD.TACKLE ? BD.TACKLE : null;
  function tkMass(p) { return (TKP.MASS[p.pos] || 220); }
  function tkChance(d, r, p, all) {
    const rv = Math.hypot(r.vx || 0, r.vy || 0), dx = r.x - d.x, dy = r.y - d.y, dd = Math.hypot(dx, dy) || 1;
    const close = Math.max(0, ((d.vx || 0) * dx + (d.vy || 0) * dy) / dd);      /* the tackler's speed toward the runner */
    const k = Math.pow((tkMass(d) * (close + TKP.BASE_V)) / (tkMass(r) * Math.max(TKP.BASE_V, rv)), TKP.EXP);
    let q = p * clamp(k, TKP.MIN_K, TKP.MAX_K);
    if (d.x < r.x - 0.3) q *= TKP.BEHIND_K;
    let g = 0; all.forEach(function (e) { if (e !== d && dist(e, r) <= TKP.GANG_R) g++; }); q += TKP.GANG * g;
    return clamp(q, C.TK_MIN, TKP.P_MAX);
  }
  function tkFall(d, r) {
    const fwd = Math.max(0, r.vx || 0), head = d.x > r.x + 0.3;
    const f = Math.min(TKP.FALL_MAX, fwd * TKP.FALL_K) * (head ? TKP.HEAD_K * tkMass(r) / tkMass(d) : 1);
    if (f > 0.05) { r.x += f; emit('FALL_FORWARD', { runner: r.id, yds: r2(f) }); }
    return f;
  }
  function tkStumble(r, rating) {
    const f = 1 - clamp(TKP.STUMBLE - TKP.STUMBLE_K * ((rating || 5) - 5), 0.1, 0.6);
    r.vx *= f; r.vy *= f; if (r.bv !== undefined) r.bv *= f;
  }
  /* ---------- v0.65 (SIM) CONTACT: step 2 of the realism plan ----------
     A tackle try (a defender in reach) is a contact. First the WHIFF: did he get hold of him at all (the runner sliding sideways faster than he can
     follow, him coming in out of control, a juke, elusiveness against tackling)? If he did, the HIT: momentum along the line between them
     (each man's own weight), which can slow, stop or knock the runner back; then the HOLD: the runner keeps driving, the tacklers on him slow him
     by their grip (weight, tackling, angle: an arm tackle from behind holds little) against his drive (weight, power), more men join, and he either
     goes down or breaks free. Nothing is rolled for the tackle itself except the whiff and the break-free chance. */
  const CN = BD && BD.CONTACT ? BD.CONTACT : null;
  function wtOf(p) { return p.wt || (TKP && TKP.MASS[p.pos]) || 220; }
  function tklOf(d) { const a = d.ab || {}; return a.tackle !== undefined ? a.tackle : a.runStop !== undefined ? a.runStop : (d.rt && d.rt.def) || 5; }
  function powOf(r) { const a = r.ab || {}; return a.power !== undefined ? a.power : r.pos === 'TE' ? 6 : 4.5; }
  function eluOf(r) { const a = r.ab || {}; return a.elusive !== undefined ? a.elusive : a.spd !== undefined ? a.spd : 5; }
  /* v2.21 (#720, GRIDIRON CAUSES): A BLOCKED MAN HAS ONE ARM. A QB on the move who passes within arm's length (TK_REACH_HEAD) of a man in a block gives him one try: he gets an arm free the likelier the better he stands in his block
     (his leverage, -1 to 1), may miss like anybody (contactTry), and holds on with an arm tackle's grip (ANG[2]). Before, he was let go of his block and sacked him like a free man */
  const RUN_REACH = C.START ? { ARM: 0.5, HEAD: 0.7, BEHIND: 1.0, TO: 3, BOX: 4.5 } : null;      /* yards: a blocked man's arm; a free man in front of him and behind him, until the back is TO yd past the line */
  function shortArm(r) { return !!(RUN_REACH && isRun && (r !== QB || state.read || wingMan(r)) && runId !== 'dive' && runId !== 'trap'); }      /* DIVE and TRAP hit while the linemen still stand square: there they keep the full arm, or a yard would be a gift */
  function armTry(d, r, lev) {
    const qb = r === QB && !isRun, q = dist(d, r); if (d.armed || q > (qb ? ST0.ARM.R : shortArm(r) ? RUN_REACH.ARM : C.TK_REACH_HEAD)) return false;      /* v2.21 (owner, Dec 29: 'a dline should usually be able to grab him in that traffic'): at a QB who runs through the line he reaches ARM.R yd, and he waits until the QB is as near as he gets */
    if (qb) { const o = d.armQ; d.armQ = q; if (q > C.TK_REACH_HEAD && (o === undefined || q < o - 1e-4)) return false; }
    d.armed = true;
    if (rng() >= (C.START && isRun ? clamp(lev, 0, 1) : clamp((lev + 1) / 2 + (qb ? ST0.ARM.P : 0), 0, 1)) || !contactTry(d, r, false)) return false;
    d.armT = true; state.contact = { by: d.id, runner: r.id, t: state.t }; return true;
  }
  function angOf(d, r) { if (d.armT && !(C.START && isRun)) return 2;      /* 0 head-on (he meets him), 1 from the side, 2 from behind */
    const rv = Math.hypot(r.vx || 0, r.vy || 0); if (rv < 0.5) return 0;
    const c = ((d.x - r.x) * r.vx + (d.y - r.y) * r.vy) / (rv * (dist(d, r) || 1));      /* + : the tackler is where he is going */
    return c > 0.5 ? 0 : c > -0.4 ? 1 : 2;
  }
  function jkWhiff(d, r, close) {      /* the extra miss chance a move gives against this tackler */
    const bite = CN.JUKE_BITE ? clamp((close - CN.JUKE_BITE[0]) / (CN.JUKE_BITE[1] - CN.JUKE_BITE[0]), 0, 1) : 1, MV = CN.MOVES;
    if (!MV) return CN.W_JUKE * bite;
    if (r.jkOn !== d) return 0;      /* v0.87: a move beats the man it was aimed at, not everyone who arrives in the next half second */
    const fit = r.jkFit === undefined ? 1 : r.jkFit;      /* v1.93: a named move that doesn't fit works less */
    if (r.jkMove === 'spin') return MV.W_SPIN * bite * fit;
    if (r.jkMove === 'stiff') { const a = r.ab || {}, pw = a.power !== undefined ? a.power : 5; return MV.W_STIFF * clamp(wtOf(r) / wtOf(d), 0.6, 1.5) * (1 + MV.POW_K * (pw - 5)) * fit; }      /* a stiff arm: his weight over the tackler's, and his power */
    return CN.W_JUKE * bite * fit;
  }
  function contactTry(d, r, jk) {
    const dx = r.x - d.x, dy = r.y - d.y, q = Math.hypot(dx, dy) || 1, ux = dx / q, uy = dy / q;
    const lat = Math.abs(-(r.vx || 0) * uy + (r.vy || 0) * ux), close = Math.max(0, (d.vx || 0) * ux + (d.vy || 0) * uy), tk = tklOf(d);
    const held = r.hold && r.hold.ds.length;      /* a man already wrapped up is easy to get hold of */
    let pw = CN.W0 + CN.W_LAT * Math.max(0, lat - CN.ADJ * (1 + CN.ADJ_K * (tk - 5))) + CN.W_FAST * Math.max(0, close - CN.V_CTRL) + CN.W_ELU * (eluOf(r) - 5) - CN.W_TKL * (tk - 5) + (jk ? jkWhiff(d, r, close) : 0);      /* v0.87 (SIM): a juke fools a tackler only as far as he has committed (JUKE_BITE: none closing at 2 yd/s or less, all at 6+); with MOVES, only the man the move was aimed at (jkWhiff) */
    pw = held ? CN.W_MIN : clamp(pw, CN.W_MIN, CN.W_MAX);
    const u0 = rng(); d.tq = u0 >= pw ? 2 * (u0 - pw) / Math.max(0.01, 1 - pw) : 0; return u0 >= pw;      /* v2.21 (#707): how well he got him: 0 fingertips, 2 square */
  }
  function wrap(d, r, canFumble) {      /* he has him: the hit, then he holds on */
    const dx = r.x - d.x, dy = r.y - d.y, q = Math.hypot(dx, dy) || 1, ux = dx / q, uy = dy / q, mr = wtOf(r), md = wtOf(d);
    const ang = angOf(d, r), first = !(r.hold && r.hold.ds.length), GQ = C.START && isRun && d.tq !== undefined ? d.tq : 1, HT = CN.HIT * GQ;
    if (first) {
      const vr = (r.vx || 0) * ux + (r.vy || 0) * uy, vd = (d.vx || 0) * ux + (d.vy || 0) * uy, v2 = (mr * vr + md * vd * HT) / (mr + md * HT);
      let nvx = (r.vx || 0) + (v2 - vr) * ux, nvy = (r.vy || 0) + (v2 - vr) * uy;
      if (nvx < -CN.KB_MAX) { nvy *= -CN.KB_MAX / nvx; nvx = -CN.KB_MAX; }
      r.vx = nvx; r.vy = nvy; r.hold = { ds: [], t0: state.t, v: Math.hypot(nvx, nvy), dir: Math.atan2(nvy, nvx), ang: ang };
      if (canFumble) {
        const imp = (md / 220) * Math.max(0, vd - vr) / CN.IMP0, sec = (r.ab && r.ab.hands !== undefined && r.pos !== 'RB') ? r.ab.hands : 5;
        if (rngH() < CN.F0 * imp * imp * (1 - CN.SEC_K * (sec - 5)) && C.FUMBLES) return fumble(d, r);
      }
    } else if (canFumble && r.hold.ds.length === 1 && rngH() < CN.F_STRIP && C.FUMBLES) return fumble(d, r);
    d.hold = { ox: d.x - r.x, oy: d.y - r.y, g: (md / 220) * (1 + CN.TK_A * (tklOf(d) - 5)) * CN.ANG[ang] * Math.max(0.05, GQ) };
    d.stun = state.t + 99; r.hold.ds.push(d);
    emit('CONTACT', BD ? { defender: d.id, runner: r.id, angle: ['head-on', 'side', 'behind'][ang], x: r2(r.x - LOS) } : { defender: d.id, runner: r.id, angle: ['head-on', 'side', 'behind'][ang] }); if (isRun && !runFirst && r === carrier) runFirst = { pos: d.pos, x: r2(r.x - LOS), free: !d.bk, blitz: !!d.blitz, t: r2(state.t) };      /* v1.00: the run's first contact */
    return false;
  }
  function fumble(d, r) {
    if (rngH() < CN.LOST) { emit('FUMBLE', { runner: r.id, defender: d.id }); d.stat.tkl = 1; state.ball.state = 'dead'; whistle('FUMBLE', d, r.x - LOS); return true; }
    emit('FUMBLE_KEPT', { runner: r.id, defender: d.id }); d.stat.tkl = 1; whistle(isRun || r === QB ? 'RUSH' : 'COMPLETE', d, r.x - LOS); return true;      /* the offense falls on it: down at the spot */
  }
  function holdStep(r, dt, kind) {      /* the runner drives on, the men on him drag him down; true when the play ended */
    const h = r.hold, t = state.t;
    if (!h || !h.ds.length) { r.lx = r.x; r.ly = r.y; return false; }
    const lx = r.lx !== undefined ? r.lx : r.x, ly = r.ly !== undefined ? r.ly : r.y;
    let g = 0; h.ds.forEach(function (d) { g += d.hold.g; });
    const drive = (wtOf(r) / 220) * (1 + CN.PW_A * (powOf(r) - 5));
    if (rngH() < CN.BRK * Math.pow(drive / Math.max(0.05, g), CN.BRK_EXP) * dt) {      /* he breaks free */
      h.ds.forEach(function (d) { d.hold = null; d.stun = t + C.TK_STUN[0] + rngH() * (C.TK_STUN[1] - C.TK_STUN[0]); d.cd = t + C.TK_COOL; emit('MISSED_TACKLE', { defender: d.id, broken: true }); });
      r.hold = null; r.bv = Math.max(0, h.v); r.lx = r.x; r.ly = r.y; return false;
    }
    if (CN.TRIP_K && h.ang > 0 && h.v > CN.TRIP_V && rngH() < CN.TRIP_K * (h.v - CN.TRIP_V) * dt) {      /* v0.69: tripped up at speed */
      const d = h.ds[0]; d.stat.tkl = 1; h.ds.forEach(function (e) { e.hold = null; }); emit('TRIPPED', { runner: r.id, defender: d.id });
      r.x += Math.cos(h.dir) * Math.min(1.5, h.v * 0.15); whistle(kind, d, r.x - LOS); return true;      /* he falls forward a little */
    }
    const ctk = CT && CT.THRU && CT.THRU_TK && !isRun && thr && r === thr.rec ? CT.THRU_TK : 1;      /* v1.62 (CATCH.THRU_TK): a receiver wrapped up after the catch goes down THRU_TK x faster */
    h.v -= CN.DECEL * ctk * (g / drive) * dt;
    if (CN.STRIDE && t - h.t0 >= CN.STRIDE.T && h.v > 0) h.v = Math.min(h.v, Math.max(CN.STRIDE.V_MIN, CN.STRIDE.V + CN.STRIDE.PW * (powOf(r) - 5)) * Math.min(1, drive / Math.max(0.05, g)));      /* v0.79 (SIM): wrapped up, he loses his stride: after STRIDE.T s he can only churn forward (STRIDE.V yd/s, more for a powerful runner, less when the men on him outweigh him); before, a man grabbed from behind kept running at full speed and dragged the tackler 4-5 yd */
    const wantA = Math.hypot(r.x - lx, r.y - ly) > 1e-4 ? Math.atan2(r.y - ly, r.x - lx) : h.dir;      /* where he is trying to go */
    if (h.v > 0) h.dir = h.dir + clamp(((wantA - h.dir + 3 * Math.PI) % (2 * Math.PI)) - Math.PI, -1.5 * dt, 1.5 * dt);      /* held, he turns slowly */
    const v = h.v; r.x = lx + Math.cos(h.dir) * v * dt; r.y = ly + Math.sin(h.dir) * v * dt; r.vx = Math.cos(h.dir) * v; r.vy = Math.sin(h.dir) * v; r.bv = Math.abs(v);
    if (ST0) h.ds.forEach(function (d) { const L = Math.hypot(d.hold.ox, d.hold.oy); if (L > ST0.WRAP) { const k = Math.max(ST0.WRAP, L - 4 * dt) / L; d.hold.ox *= k; d.hold.oy *= k; } });      /* v2.21 (owner, Dec 29: 'why guy tackled?'): who has a man closes in on him, chest to chest; before, he held him from up to a yard away until he fell */
    h.ds.forEach(function (d) { d.x = r.x + d.hold.ox; d.y = r.y + d.hold.oy; d.vx = r.vx; d.vy = r.vy; });
    r.lx = r.x; r.ly = r.y;
    if ((v <= CN.STOP_V && t - h.t0 >= CN.MIN_HOLD) || t - h.t0 >= CN.MAX_HOLD) {
      const d = h.ds[0]; d.stat.tkl = 1; h.ds.forEach(function (e) { e.hold = null; });
      if (CN.FALL && Math.cos(h.dir) > 0) { const fw = CN.FALL * Math.cos(h.dir) * Math.min(1, drive / Math.max(0.05, g)); r.x += fw; }      /* v0.83 (SIM): brought down going forward, he falls forward (the ball is spotted where it lands, not where his feet stopped): up to FALL yd, less when they outweigh him */
      whistle(kind, d, r.x - LOS); return true;
    }
    return false;
  }
  function runTackles() {
    const r = carrier, t = state.t, all = rushers.concat(defs);
    if (t < r.catchT + C.TK_SAFE) return;
    if (CN && holdStep(r, C.DT, 'RUSH')) return;      /* v0.65 */
    for (let i = 0; i < all.length; i++) {
      const d = all[i];
      if (C.START && CN && isRun && d.mode === 'blocked' && !(r.hold && r.hold.ds.length) && armTry(d, r, d.rlev || 0)) { d.mode = 'pursue'; d.shed = true; if (d.bk) { d.bk.mode = 'idle'; stand(d.bk); } if (wrap(d, r, true)) return; d.armT = false; continue; }
      if (d.mode !== 'pursue' || d.cd > t || t < d.stun) continue;
      const behind = d.x < r.x, sh = shortArm(r) && !(state.read && state.read.end === d.id) && r.x < LOS + RUN_REACH.TO && Math.abs(r.y - MID) < RUN_REACH.BOX, reach = state.read && state.read.end === d.id && t < state.read.at + 0.8 ? 1.6 : behind ? (sh ? RUN_REACH.BEHIND : C.TK_REACH_BEHIND) : sh ? RUN_REACH.HEAD : C.TK_REACH_HEAD, q = dist(d, r);
      if (q > reach) continue;
      state.contact = { by: d.id, runner: r.id, t: state.t };      /* v0.62 view only: the moment a tackle try starts */
      let near = 0; all.forEach(function (e) { if (dist(e, r) <= C.TK_EXTRA_R) near++; });
      if (CN) {      /* v0.65: contact */
        if (contactTry(d, r, t < (r.jk || 0))) { if (wrap(d, r, true)) return; continue; }
        d.stun = t + C.TK_STUN[0] + rng() * (C.TK_STUN[1] - C.TK_STUN[0]); d.cd = t + C.TK_COOL; emit('MISSED_TACKLE', { defender: d.id }); continue;
      }
      let p = C.TK_BASE + C.TK_DEF_K * (d.rt.def - 5) - C.TK_RUNNER * (r.rt.run - 5) + C.TK_EXTRA * (near - 1);
      if (q >= C.TK_LONG) p *= C.TK_LONG_MULT;
      p = clamp(p, C.TK_MIN, C.TK_MAX);
      if (t < (r.jk || 0)) { const M = RC.JUKE_M; p *= clamp(M[0] - (r.rt.run - 5) * M[1], M[2], M[3]); }
      if (TKP) p = tkChance(d, r, p, all);
      if (rng() < p) {
        d.stat.tkl = 1;
        if (rng() < RC.FUMBLE && C.FUMBLES) { emit('FUMBLE', { runner: r.id, defender: d.id }); state.ball.state = 'dead'; return whistle('FUMBLE', d, r.x - LOS); }
        return whistle('RUSH', d, r.x - LOS + (TKP ? tkFall(d, r) : 0));
      }
      d.stun = t + C.TK_STUN[0] + rng() * (C.TK_STUN[1] - C.TK_STUN[0]); d.cd = t + C.TK_COOL; if (TKP) tkStumble(r, r.rt.run);
      emit('MISSED_TACKLE', { defender: d.id });
    }
  }

  /* ---------- ending the play ---------- */
  function whistle(kind, who, yds) {
    if (state.phase === 'dead') return;
    { const WO = BD && BD.WIDE && BD.WIDE.ON && BD.WIDE.OOB_R; if (WO && carrier && who && who.side !== carrier.side && (kind === 'COMPLETE' || kind === 'RUSH') && Math.min(carrier.y, FW - carrier.y) <= WO) { if (ST0) { const o = carrier.y < MID ? -1 : 1, v = Math.sqrt(2 * 5 * (Math.min(carrier.y, FW - carrier.y) + 1)); [carrier, who].forEach(function (m) { m.vy = o * v; m.vx = clamp(m.vx || 0, -3, 3); }); state.runOn = true; /* v2.21: driven out, he goes over the line after the whistle; before, he was put on it in one step */ } else carrier.y = carrier.y < MID ? 0 : FW; emit('OUT_OF_BOUNDS', { forced: true, by: who.id }); } }      /* v1.55 (BODY.WIDE.OOB_R; NFL: about a third of sideline catches end out of bounds): brought down within OOB_R yd of the sideline = driven out of bounds (no random draw) */
    state.phase = 'dead'; state.outcome = kind; if (ST0 && carrier && ((!who && (carrier.y <= 0.5 || carrier.y >= FW - 0.5 || carrier.x <= 0 || carrier.x >= C.GOAL_X)) || (retInfo && retInfo.td))) state.runOn = true;      /* v2.21: he ran out by himself, or scored on his feet (#759): after the whistle he runs on over the line and slows down (pack.js ppnCoast) */
    vwEnd = { who: who || null, kind: kind };      /* v0.45: for the view fields only */
    const fin = { COMPLETE: kind === 'COMPLETE' ? r1(yds) : 0, INCOMPLETE: 0, INTERCEPTED: 0, SACKED: r1(yds), RUSH: r1(yds), FUMBLE: r1(yds) };
    const pl = {}; const g = (p) => pl[p.id] || (pl[p.id] = {});
    const passer = g(QB);
    if (kind === 'RUSH' || kind === 'FUMBLE') { const rn = g(carrier); rn.car = 1; rn.ryd = fin[kind]; if (kind === 'FUMBLE') rn.fum = 1; if (who) g(who).tkl = 1; }
    else if (kind === 'SACKED') { passer.sck = 1; if (who) g(who).sck = 1; }      /* v1.57b: a ball still held at MAX_PLAY_T is a sack with no sacker (#352: it threw here) */
    else { passer.att = 1; if (kind === 'COMPLETE') { passer.cmp = 1; passer.yds = fin.COMPLETE; } else if (kind === 'INTERCEPTED') passer.int = 1; else passer.yds = 0; }
    if (thr && thr.rec) { const t = g(thr.rec); t.tgt = 1; if (kind === 'COMPLETE') { t.rec = 1; t.yds = fin.COMPLETE; } }
    if (kind === 'INTERCEPTED') { if (ret) { g(ret.d).pk = 1; if (who && who.side === 'off') g(who).tkl = 1; } else g(who).pk = 1; }      /* v1.53: on a return the pick is the returner's; the man who brought him down gets the tackle */
    if (kind === 'COMPLETE' && who) g(who).tkl = 1;
    res = { wk: 0, h: 0, a: 1, sc: [0, 0], src: 'pc',
      play: Object.assign({ concept: state.concept, defense: state.defense, outcome: kind, yds: fin[kind], tt: tThrow === null ? null : r2(tThrow),
        t: r2(state.t), rushT: r2(tSack), thr: thrRec, land: landSpot ? { x: r2(landSpot.x), y: r2(landSpot.y) } : null }, state.live ? { scheme: state.live.scheme, look: state.live.look, rush: rushers.length } : {}), pl: pl };
    if (C.BODY && C.BODY.HASH) { const eb = kind === 'INCOMPLETE' || kind === 'THROWN_AWAY' ? null : carrier || (kind === 'SACKED' ? QB : null); res.play.bd = r2(BDY); res.play.endY = eb ? r2(eb.y - FMID) : null; }      /* v1.44: where across the field it started and ended (from the middle; null = no carrier: the spot stays) */
    if (retInfo) { if (ret) { const R = ret.d; retInfo.ex = r2(R.x); retInfo.ey = r2(R.y); retInfo.tkl = who && who.side === 'off' ? who.id : retInfo.tkl; }
      retInfo.yds = r1(retInfo.px - retInfo.ex); retInfo.pickYd = r1(retInfo.px - LOS); res.play.ret = retInfo; }      /* v1.53: px/py where he picked it, ex/ey where he went down (field yards: x along, 0-120, the offense going up; y across), yds = return yards, by / tkl = who returned it / who brought him down, td = a pick-six, tb = a touchback, two = a two-point try (dead at once) */
    if (isRun) { res.play.runPlay = runVar || runId || 'inside'; if (front !== null) res.play.front = front; }      /* v0.14: which run play (and, for a draw, which front) */
    const we = { outcome: kind, yds: fin[kind], who: who ? who.id : null };
    if (BD && isRun && carrier) { const fc = state.contact || null; we.hole = runPl ? r2(MID + runPl.hole[1]) : null; we.ry = r2(runLosY !== null ? runLosY : carrier.y); if (who) { we.whoFree = !who.bk; we.whoBlitz = !!who.blitz; we.whoPos = who.pos; } we.first = runFirst; }      /* v1.00: for the run note: where he crossed the line vs the hole, the tackler (never blocked? a blitzer?), the first contact */
    emit('WHISTLE', we);
    state.players.forEach(function (p) { if (p.mode !== 'dead') { if (BD && BD.COAST && BD.COAST.ON) p.cv = { x: p.vx || 0, y: p.vy || 0 }; p.vx = 0; p.vy = 0; } });      /* v1.74 (BODY.COAST): each man's speed at the whistle is kept as p.cv, so the play pack can let him slow down after it (looks only) */
  }
  function doSack() {
    const r = QB; winner.x = r.x - 0.8; winner.y = r.y;
    emit('SACK', BD ? { qb: r.id, rusher: winner.id, t: r2(state.t), blitz: winner.pos !== 'DL', beat: winner.wasEng || null, rush: rushers.length, held: !!(qbm && qbm.moved) } : { qb: r.id, rusher: winner.id });      /* v1.00: for the play note: when, a blitzer or a lineman, the blocker he beat (null: nobody blocked him), how many rushed, whether the QB had left his spot */
    whistle('SACKED', winner, r.x - LOS);
  }

  /* ---------- v0.33: THE QB MOVES, PUMP FAKES, AND DEFENDERS READ HIM ----------
     QB: after his drop (QB_DROP_T) the left stick moves him (C.QBM). Moving 3+ yd to the side or 3+ yd deeper than his drop takes him out of the
     pocket: the sack clock stops and the rushers chase him; a sack is then a tackle (SACK_R, SACK_P). Across the line he is a runner (the stick
     steers, A / RT jukes). Out of bounds: the play ends there. Throwing on the move is less accurate (RUN_SCATTER per yd/s).
     PUMP: the QB fakes toward a receiver (PUMP_T, no throw meanwhile; a throw pressed during it goes right after).
     EYES (SIM only, BD.EYES): zone defenders drift toward where the QB looks: the receiver whose button is held (a stare), or the side he rolls to.
     A pump makes them bite toward that receiver for a moment. Man defenders watch their man (only a short route's man bites on a pump).
     A zone defender leaning with the eyes when the ball goes the other way breaks late. */
  const EY = BD && BD.EYES ? BD.EYES : null;
  const CV = BD && BD.COVER ? BD.COVER : null;
  const SM = BD && BD.SMART ? BD.SMART : null;      /* v0.41 Stage 5: the offense's smarts (SIM) */
  const DS = !!(BD && BD.DSPD);      /* v0.55: own speeds before the catch (SIM) */
  const mSpd = function (d, r) { return DS ? Math.min(d.spdFull, r.spd) : r.spd * C.PRE_DEF; };      /* as fast as the receiver he is matching (ARCADE: .95 of him) */
  const MN = BD && BD.MAN ? BD.MAN : null;      /* v0.54: man coverage as a chase (SIM) */
  const CT = BD && BD.CATCH ? BD.CATCH : null;      /* v0.53: the catch by position (SIM) */
  const PR = BD && BD.PRO ? BD.PRO : null;      /* v0.38 Stage 4: real pass protection (SIM) */      /* v0.37 Stage 3: coverage rules (SIM) */
  function doPump(target) {
    if (state.phase !== 'live' || state.ball.state !== 'held' || state.t < qbm.pumpT) return;
    const r = recs[target]; if (!r) return;
    qbm.pumpT = state.t + C.QBM.PUMP_T; qbm.pumps++; state.qb.pump = qbm.pumpT; qbm.look = target; qbm.lookT0 = state.t - (EY ? EY.PUMP_STARE : 0); state.qb.look = target;
    emit('PUMP', { target: r.id, n: qbm.pumps });
    if (!EY) return;
    const k = Math.pow(EY.PUMP_DECAY, qbm.pumps - 1);
    defs.forEach(function (d) {
      if (d.mode !== 'cover' || !d.cov) return;
      const sk = k * clamp(1 - EY.BITE_DEF * (d.rt.def - 5), 0.4, 1.3), t0 = state.t + EY.BITE_REACT;
      if (d.cov.type === 'man') { if (d.cov.r === target && r.x - LOS < EY.BITE_MAN_X) d.bite = { t0: t0, t1: t0 + EY.BITE_T * sk, x: r.x + 0.5, y: r.y }; return; }      /* only his man on a short route */
      if (dist(d, r) > EY.BITE_R) return;
      const bx = d.cov.deep ? Math.max(r.x + 2, d.x - EY.BITE_DEEP_X * sk) : r.x + 1, by = d.y + clamp(r.y - d.y, -EY.BITE_Y, EY.BITE_Y) * sk;
      d.bite = { t0: t0, t1: t0 + EY.BITE_T * sk, x: bx, y: by };
    });
    const bit = defs.filter(function (d) { return d.bite && d.bite.t0 > state.t; }); if (bit.length) emit('BITE', { ids: bit.map(function (d) { return d.id; }), deep: bit.some(function (d) { return d.cov && d.cov.deep; }) });      /* v1.01: who bit on the pump */
  }
  /* v1.99 (BODY.LEARN): how well they know receiver i on this play (0 to 1): opts.learn = { s, w: [5 shares] } from the pack; missing = 0 = as before */
  const LNC = BD && BD.LEARN && BD.LEARN.ON ? BD.LEARN : null;
  let LNY0 = null;      /* where each receiver lined up (across the field), taken at the snap */
  function learnW(i, own) { const L = LNC && state.learn; return L && i >= 0 && L.w ? L.s * Math.max(L.w[i] || 0, own ? 0 : LNC.ALL) : 0; }
  function learnLean(d) {      /* where a zone defender cheats: toward the learned men near his zone, weighted */
    let v = 0; if (!LNC || !state.learn) return 0; if (!LNY0) LNY0 = recs.map(function (r) { return r.y; }); if (state.t < LNC.T0) return 0;
    recs.forEach(function (r, i) { const k = learnW(i, 1); if (!k || r.rtype === 'BLOCK') return; const A = state.learn.at && state.learn.at[i], y = A !== undefined ? LNY0[i] + (LNY0[i] < MID ? -A : A) : r.y + (r.vy || 0) * LNC.LEAD; if (Math.abs(y - d.cov.zy) <= LNC.NEAR + (d.cov.hw || 0)) v += k * clamp(y - d.cov.zy, -LNC.LEAN, LNC.LEAN); }); return clamp(v, -LNC.LEAN, LNC.LEAN);
  }
  function eyesStep(dt) {
    if (!EY || state.ball.state !== 'held') return;
    const vy = QB.vy || 0;
    if (Math.abs(vy) > EY.ROLL_V) qbm.rollT += dt; else qbm.rollT = Math.max(0, qbm.rollT - 2 * dt);
    let ey = null, stare = 0;
    if (qbm.look !== null && recs[qbm.look]) { ey = recs[qbm.look].y; stare = state.t - qbm.lookT0; }
    else if (qbm.rollT > 0) { ey = QB.y + Math.sign(vy || 1) * EY.ROLL_Y; stare = qbm.rollT; }
    const JP = EY.JUMP && (EY.JUMP.ON || jumpPlan) && qbm.look !== null && recs[qbm.look] ? EY.JUMP : null;
    defs.forEach(function (d) {
      if (!d.cov || d.cov.type !== 'zone') return;
      if (JP && !d.cov.deep && !d.jump && !d.jumpSeen && d.mode === 'cover' && !d.spy) {      /* v1.32 (SIM, EYES.JUMP): an underneath zone defender, the QB staring at a man near him: jump the route, or hold his zone (once a play) */
        const r = recs[qbm.look], react = clamp(EY.REACT - EY.REACT_DEF * (d.rt.def - 5), 0.15, 0.6), dr = dist(d, r);
        if (stare > react && dr < JP.R && r.x - LOS < JP.MAX_X && r.x - LOS > -1) {
          d.jumpSeen = true;
          let nb = 0; recs.forEach(function (q) { if (q !== r && q.x > d.x && q.x - d.x < 12 && Math.abs(q.y - d.y) < 8) nb++; });
          const f = { dr: dr, rx: r.x - LOS, dx: d.x - LOS, nb: nb, st: stare, def: d.rt.def || 5, rv: Math.hypot(r.vx || 0, r.vy || 0), tw: ((r.x - d.x) * (r.vx || 0) + (r.y - d.y) * (r.vy || 0)) < 0 ? 1 : 0 };
          let go;
          if (jumpPlan) { go = jumpN === 0 ? jumpPlan.val : false; if (jumpN === 0) emit('JUMPOPP', { def: d.id, r: qbm.look, f: f }); jumpN++; }
          else { const W = JP.W, x = [1, f.dr / 5, f.rx / 10, f.dx / 10, f.nb, f.st, (f.def - 5) / 2, f.rv / 5, f.tw]; let z = 0; for (let i = 0; i < W.length; i++) z += W[i] * x[i]; z += JP.NOISE * Math.max(0.3, 1 - JP.NOISE_DEF * (f.def - 5)) * gH0(); go = z > 0; }
          if (go) { d.jump = { r: qbm.look, t1: state.t + JP.T }; emit('JUMP', { def: d.id, r: qbm.look }); }
        }
      }
      const lmax = d.cov.deep ? EY.LEAN_DEEP : EY.LEAN_SHORT, react = clamp(EY.REACT - EY.REACT_DEF * (d.rt.def - 5), 0.15, 0.6);
      let want = 0;
      if (ey !== null && stare > react) want = clamp(ey - d.cov.zy, -lmax, lmax) * Math.min(1, (stare - react) / EY.BUILD);
      const lnL = learnLean(d); if (lnL && Math.abs(lnL) > Math.abs(want)) want = lnL;
      d.lean = (d.lean || 0) + (want - (d.lean || 0)) * Math.min(1, (lnL ? LNC.RATE : want ? EY.RATE : EY.BACK) * dt);
    });
  }
  function qbRun() {      /* the QB crossed the line: he is a runner now */
    carrier = QB; QB.mode = 'run'; QB.catchT = state.t; QB.catchX = QB.x; QB.safe = 0; QB.spd = QB.qbt ? QB.qbt.spd : C.QBM.SPD; QB.rt = Object.assign({}, QB.rt, { run: QB.rt.run || 5, spd: QB.rt.spd || 5 });      /* a copy: the team's own ratings are never changed */
    state.ball.state = 'carried'; state.ball.carrier = QB.id; state.yac = true; yacMan = true; steer = qbm.mv; state.qb.loose = true;
    emit('SCRAMBLE', { x: r2(QB.x), y: r2(QB.y) });
    defs.concat(rushers).forEach(function (d) { d.mode = 'pursue'; d.cd = 0; d.stun = 0; d.cside = 0; d.deep = EY ? d.x - QB.x >= BD.PURSUIT.DEEP_X : false; d.bite = null; });
  }
  /* v2.14 (#604 item 2, owner's yes; PIXEL's qs.js): THE QB'S JUKE IN THE POCKET. a = { x, y } (field direction): one burst of D yd in T s, then CD s before the next. A free rusher within R yd who is
     coming at him may miss: MISS + MISS_K a point of the QB's speed, less as he is farther off (all of it inside NEAR yd), DECAY x for each juke before it on this play; he slides by for STUN s.
     Nobody jukes unless this action comes, and only then are random numbers drawn, so every other play is as before. A throw during the burst is a throw on the run. */
  function qbJuke(a) {
    const J = BD && BD.QBJUKE && BD.QBJUKE.ON ? BD.QBJUKE : null, L = Math.hypot(a.x || 0, a.y || 0);
    if (!J || !(L > 0.01) || state.phase !== 'live' || state.ball.state !== 'held' || state.t < (qbm.jcd || 0) || state.t < qbm.pumpT || (state.pa && state.t < state.pa.free)) return;
    if (qbm.y0 === null) qbm.y0 = QB.y;
    const n = qbm.jn || 0, k = Math.pow(J.DECAY, n), beat = [];
    qbm.jn = n + 1; qbm.jcd = state.t + J.CD; if (state.t >= dropT()) qbm.moved = true; qbm.jk = { x: a.x / L, y: a.y / L, t1: state.t + J.T };
    rushers.forEach(function (d) {
      if (d.mode !== 'qbchase' || state.t < d.stun) return; const q = dist(d, QB); if (q > J.R || (d.vx || 0) * (QB.x - d.x) + (d.vy || 0) * (QB.y - d.y) <= 0) return;
      const p = clamp(J.MISS + J.MISS_K * ((QB.rt.spd === undefined ? 5 : QB.rt.spd) - 5) - J.MISS_K * ((d.rt.def || 5) - 5), 0.1, 0.8) * k * clamp((J.R - q) / (J.R - J.NEAR), 0, 1);
      if (rng() < p) { d.stun = state.t + J.STUN; beat.push(d.id); emit('MISSED_TACKLE', { defender: d.id }); }
    });
    state.qb.juke = { t0: r2(state.t), t1: r2(qbm.jk.t1), x: r2(qbm.jk.x), y: r2(qbm.jk.y) };
    emit('QBJUKE', { qb: QB.id, x: state.qb.juke.x, y: state.qb.juke.y, dir: a.y < 0 ? -1 : 1, n: qbm.jn, beat: beat });
  }
  function dropT() { return state.qb.drop ? state.qb.drop.t : C.QB_DROP_T; }
  function dropBack() { return state.qb.drop ? state.qb.drop.back : C.QB_DROP_T * C.QB_DROP; }
  function dropXAt(t) { return LOS + C.QB_X - Math.min(t, dropT()) / dropT() * dropBack(); }
  function qbStep(dt) {
    const Q = C.QBM, dropX = dropXAt(state.t), m = qbm.mv, mm = Math.hypot(m.x, m.y);
    if (qbm.y0 === null) qbm.y0 = QB.y;
    const RO = state.qb.roll && BD.ROLL;
    if (RO && (mm < 0.2 || qbm.mv === qbm.smv) && state.ball.state === 'held') {      /* v1.02: the called QB path: a sprint-out or roll goes from the snap (ROLL.T0) to ROLL.Y yd outside, ROLL.X yd deep; a bootleg sells the run fake the other way first (BOOT_FAKE s), then boots out; past the spot he keeps drifting toward the sideline (DRIFT) */
      const sd = state.qb.roll.s * (state.qb.roll.k === 'boot' ? 1 : 1), boot = state.qb.roll.k === 'boot', t0 = boot ? RO.BOOT_FAKE : RO.T0;
      if (state.t >= t0) { const ty = MID + sd * RO.Y, tx = ST0 ? Math.max(LOS - RO.X, Math.min(LOS + C.QB_X, 11)) : LOS - RO.X, dx = tx - QB.x, dy = ty - QB.y, dd = Math.hypot(dx, dy); qbm.mv = qbm.smv = dd > 0.8 ? { x: dx / dd, y: dy / dd } : ST0 && (sd > 0 ? FW - QB.y : QB.y) < 5 ? { x: 0, y: 0 } : { x: 0.3, y: sd * RO.DRIFT }; qbm.scripted = true; }      /* v2.21 (owner, Dec 29: 'don't run out of bounds on called rollouts either'): by himself he stops 5 yd from the sideline and never goes back over his own goal line */
      else if (boot && bootLike()) { qbm.mv = qbm.smv = { x: BOOT.QB.x, y: sd * BOOT.QB.y }; qbm.scripted = true; }
      else if (boot) { qbm.mv = qbm.smv = { x: ST0 && LOS + C.QB_X < 12 ? 0 : -0.5, y: -sd * 0.3 }; qbm.scripted = true; }
    }
    const m2 = qbm.mv, mm2 = Math.hypot(m2.x, m2.y);
    if (!qbm.moved && (mm2 < 0.2 || (!ST0 && state.t < dropT() && !(RO && qbm.scripted)))) { QB.x = dropX; QB.vx = state.qb.drop && state.t < dropT() ? -dropBack() / dropT() : 0; QB.vy = 0; if (qbm.jk && state.t < qbm.jk.t1) { QB.vy = qbm.jk.y * BD.QBJUKE.D / BD.QBJUKE.T; QB.y = clamp(QB.y + QB.vy * dt, 2, FW - 2); } return; }      /* v2.14: a juke during the drop goes sideways only; the drop goes on */      /* v0.67: in his drop he is moving back (a throw now is off his back foot) */      /* the drop as before (bots never move him) */
    qbm.moved = true; const jk = qbm.jk && state.t < qbm.jk.t1 ? qbm.jk : null, JV = jk ? BD.QBJUKE.D / BD.QBJUKE.T : 0;
    const sp = (state.t < qbm.pumpT ? Q.PUMP_SLOW : 1) * (QB.qbt ? QB.qbt.spd : Q.SPD), tvy = m2.y * sp; let tvx = m2.x * sp; if (ST0 && !RO && state.qb.drop) { if (m2.x > 0.4) qbm.fwd = true; if (!qbm.fwd && !jk && state.t < dropT() && Math.abs(m2.x) <= 0.4 && QB.x > LOS + C.QB_X - dropBack()) tvx = -dropBack() / dropT(); }      /* v2.21 (CHECK, #720): a step aside doesn't end the drop, he goes on back while he slides; a push forward ends it */
    if (jk) { QB.vx = jk.x * JV; QB.vy = jk.y * JV; bodySync(QB); QB.bv = JV; }
    else if (BD) { bodySync(QB); const k = Math.min(1, (qbm.jk && state.t < qbm.jk.t1 + 0.3 ? BD.QBJUKE.STOP : Q.ACC) * dt); QB.vx += (tvx - QB.vx) * k; QB.vy += (tvy - QB.vy) * k; const cap = bodyGain(QB, QB.bv, sp, dt), v = Math.hypot(QB.vx, QB.vy); if (v > cap) { QB.vx *= cap / v; QB.vy *= cap / v; } QB.bv = Math.min(v, cap); }
    else { const k = Math.min(1, Q.ACC * dt); QB.vx += (tvx - QB.vx) * k; QB.vy += (tvy - QB.vy) * k; }
    QB.x += QB.vx * dt; QB.y += QB.vy * dt; if (Math.hypot(QB.vx, QB.vy) > 0.3) QB.facing = ST0 && !carrier ? qbFace() : Math.atan2(QB.vy, QB.vx); else QB.facing = 0;
    if (QB.y <= 0.5 || QB.y >= FW - 0.5) { QB.y = clamp(QB.y, 0, FW); carrier = QB; emit('OUT_OF_BOUNDS', {}); return whistle('RUSH', null, QB.x - LOS); }
    if (QB.x <= 0) { QB.x = 0; carrier = QB; emit('OUT_OF_BOUNDS', {}); return whistle('RUSH', null, QB.x - LOS); }      /* v2.20 (#700): out of the back of his own end zone: the play ends, a safety */
    if (QB.x >= LOS) return qbRun();
    if (!qbm.loose && (Math.abs(QB.y - qbm.y0) > Q.ESC_Y || QB.x < LOS + C.QB_X - dropBack() - Q.ESC_BACK)) {      /* out of the pocket: the rush becomes a chase */
      qbm.loose = true; state.qb.loose = true; emit('SCRAMBLE', { pocket: false });
      rushers.forEach(function (d) { if (d.mode === 'rush') { d.mode = 'qbchase'; d.cd = state.t + (BD && BD.CHASE ? BD.CHASE.DELAY + (BD.CHASE.SHED && d.eng ? BD.CHASE.SHED * (d.lev >= 0.5 ? 0.5 : 1) : 0) : Q.CHASE_DELAY); } });      /* v1.06 (SIM, CHASE.SHED): a rusher still in his block when the QB breaks the pocket has to get off it first (half the time if he was already winning it) */
    }
  }
  function qbChase(dt) {      /* rushers after a QB out of the pocket; a sack is a tackle */
    rushers.forEach(function (d) {
      if (d.mode !== 'qbchase') return;
      if (state.t < d.cd) { if (ST0 && d.eng && state.ball.state === 'held' && Math.hypot(QB.vx || 0, QB.vy || 0) > 2 && armTry(d, QB, d.lev || 0)) { winner = d; return doSack(); } stunStep(d, dt); return; }
      if (state.t < d.stun) { stunStep(d, dt); return; }
      if (BD && BD.CHASE) {      /* v0.60: own speed; the rusher outside the QB on his running side keeps contain */
        const K = BD.CHASE, sp = d.spdFull * K.K, q = interceptPt(d, QB, sp), sd = Math.sign(QB.vy || 0);
        let wide = null; if (sd !== 0 && Math.abs(QB.vy) > 2) rushers.forEach(function (e) { if (e.mode === 'qbchase' && Math.sign(e.y - QB.y) === sd && (!wide || (e.y - wide.y) * sd > 0)) wide = e; });
        bodyMove(d, q.x, q.y + (d === wide ? sd * K.CONTAIN : 0), sp, dt, true);
      } else if (BD) { const q = interceptPt(d, QB, d.spdFull * C.QBM.CHASE_K); bodyMove(d, q.x, q.y, d.spdFull * C.QBM.CHASE_K, dt, true); } else moveToward(d, QB.x + QB.vx * 0.3, QB.y + QB.vy * 0.3, d.spdFull * C.QBM.CHASE_K, dt);
      if (dist(d, QB) <= (RU && RU.SACK_R ? RU.SACK_R : C.QBM.SACK_R) && state.phase === 'live' && state.ball.state === 'held') {      /* v1.49 (RUSH.SACK_R): the reach at which a rusher gets a hand on him */
        state.contact = { by: d.id, runner: QB.id, t: state.t };      /* v0.62 view only */
        if (CN ? contactTry(d, QB, false) : rng() < clamp(C.QBM.SACK_P + C.TK_DEF_K * (d.rt.def - 5), 0.3, 0.95)) { winner = d; return doSack(); }      /* v0.65: a sack is a tackle on the QB: if he gets hold of him, he is down */
        d.stun = state.t + C.TK_STUN[0] + rng() * (C.TK_STUN[1] - C.TK_STUN[0]); emit('MISSED_TACKLE', { defender: d.id });
      }
    });
  }

  /* ---------- v0.45 VIEW STATE (output only) ----------
     After every step each player gets plain fields a view can draw without guessing. Nothing in the sim reads them; no rng is used.
     p.act  : stance | ready | run | drop | throw | pump | block | beaten | rush | cover | catch | carry | juke | tackle | down | idle
     p.face : body direction, radians (0 = downfield, +x; pi/2 = toward +y)
     p.look : what his head points at: a player id (string), {x, y} on the field, or null (straight ahead)
     p.pump : the QB only: { target: id, k: 0..1 } during a pump fake, else null
     v0.62 (for the 3D page, bulletin #242): act 'hit' (the QB for .4 s after QB_HIT; p.hitBy and look = the hitter), act 'bat' (the rusher who
     batted the ball, .5 s); state.contact = { by, runner, t } the moment each tackle try starts (made or missed); p.drop on the QB = { start, back, steps }. */
  let vwEnd = null;
  function vwId(p) { return p ? p.id : null; }
  function viewState() {
    const t = state.t, ph = state.phase, b = state.ball, air = b.state === 'air', bp = { x: r2(b.x), y: r2(b.y) };
    const pumpOn = qbm && qbm.pumpT && t < qbm.pumpT && b.state === 'held', thrT = thr ? thr.t0 + thr.flight : null;
    if (ph !== 'dead') vwEnd = null;
    state.players.forEach(function (p) {
      let act = 'idle', look = null;
      const sp = Math.hypot(p.vx || 0, p.vy || 0), off = p.side === 'off', lineman = p.pos === 'OL' || p.pos === 'DL';
      if (ph === 'pre') { act = lineman ? 'stance' : 'ready'; look = off ? (p === QB ? { x: r2(p.x + 15), y: r2(p.y) } : null) : vwId(QB); }
      else if (ph === 'dead') {
        const w = vwEnd && vwEnd.who, k = vwEnd && vwEnd.kind;
        if (w === p) act = k === 'INTERCEPTED' ? 'catch' : 'tackle';
        else if ((k === 'SACKED' && p === QB) || ((k === 'RUSH' || k === 'COMPLETE') && p === carrier && w)) act = 'down';
        else act = 'idle';
        look = w && p !== w ? vwId(w) : null;
      } else if (p === carrier) {
        act = juke && t - juke.t0 < RC.JUKE_T ? 'juke' : (!isRun && p !== QB && p.catchT !== undefined && t - p.catchT < 0.4 ? 'catch' : 'carry');
        look = { x: r2(p.x + 10), y: r2(p.y) };
      } else if (p === QB) {
        if (b.state === 'held') {
          if (pumpOn) { act = 'pump'; look = vwId(recs[qbm.look]); }
          else { act = isRun ? (sp > 0.5 ? 'run' : 'ready') : (!qbm.moved && t < dropT() ? 'drop' : sp > 1 ? 'run' : 'ready');
            if (qbm.look !== null && recs[qbm.look]) look = vwId(recs[qbm.look]);
            else if (qbm.rollT > 0) look = { x: r2(QB.x + 10), y: r2(QB.y + Math.sign(QB.vy || 1) * 12) };
            else look = { x: r2(QB.x + 15), y: r2(QB.y) }; }
        } else { act = tThrow !== null && t - tThrow < 0.3 ? 'throw' : (sp > 1 ? 'run' : 'ready'); look = air ? bp : (landSpot ? { x: r2(landSpot.x), y: r2(landSpot.y) } : null); }
      } else if (off) {
        if (p.pos === 'OL') {
          if (isRun) { act = p.mode === 'engaged' ? 'block' : p.mode === 'seek' ? 'run' : p.wasBlk ? 'beaten' : 'run'; look = vwId(p.combo && t < p.combo.until ? p.combo.d : p.tgt); }
          else { const m = p.pr || p.man || p.prHelp; act = p.go && air ? 'run' : m && (m.mode === 'qbchase' || m.mode === 'pursue') ? 'beaten' : 'block'; look = p.go && air ? bp : vwId(m); }
        } else if (p.go && air) { act = 'run'; look = bp;
        } else if (p.mode === 'pblock') { const m = p.pr || p.prHelp; act = m && m.mode !== 'rush' ? 'beaten' : 'block'; look = vwId(m); }
        else if (p.mode === 'engaged') { act = 'block'; look = vwId(p.tgt); }
        else if (p.mode === 'seek') { act = 'run'; look = vwId(p.tgt); }
        else if (p.mode === 'idle' && p.wasBlk) { act = 'beaten'; look = vwId(carrier); }
        else if (p.mode === 'hand') { act = 'run'; look = vwId(QB); }
        else if (p.chip) { act = p.chip.hit ? 'block' : 'run'; look = vwId(p.chip.d); }
        else if (p.mode === 'route' || p.mode === 'ball') {
          const mine = thr && thr.rec === p && (air || ph !== 'live');
          act = p.rtype === 'BLOCK' ? 'block' : mine && thrT - t <= 0.4 ? 'catch' : 'run';
          look = mine ? bp : (p.rtype === 'BLOCK' ? null : { x: r2(p.x + 10), y: r2(p.y) });
        } else { act = 'idle'; look = null; }
      } else {      /* defense */
        if (p.stun && t < p.stun) { act = 'tackle'; look = vwId(carrier || QB); }
        else if (p.go && air) { act = 'run'; look = bp; }
        else if (p.mode === 'blocked' || (p.mode === 'rush' && p.eng)) { act = 'block'; look = vwId(p.bk || p.bl); }
        else if (p.mode === 'rush' || p.mode === 'qbchase') { act = 'rush'; look = vwId(QB); }
        else if (p.mode === 'pursue') { act = 'run'; look = vwId(carrier); }
        else if (p.mode === 'wait') { act = 'ready'; look = vwId(carrier || QB); }
        else if (p.mode === 'ball') { act = thrT !== null && thrT - t <= 0.4 && thr && dist(p, thr.to) < 2 ? 'catch' : 'cover'; look = bp; }
        else if (p.mode === 'cover') {
          act = 'cover';
          if (air) look = p.cov && p.cov.type === 'man' && !(p.tb && t >= p.tb) ? vwId(recs[p.cov.r]) : bp;
          else if (p.plast && state.plaster) look = p.plast.spy || p.plast.deep ? vwId(QB) : vwId(recs[p.plast.r]);
          else look = p.cov && p.cov.type === 'man' ? vwId(recs[p.cov.r]) : vwId(QB);
        } else { act = 'idle'; look = null; }
      }
      if (p === QB && qbHitV && t < qbHitV.until) { act = 'hit'; look = qbHitV.by; }      /* v0.62: hit as he threw */
      if (batV && p.id === batV.id && t < batV.until) act = 'bat';      /* v0.62: hands up, batting the ball */
      if (p.ht !== undefined) { const pz = p.pos0 || p.pos, ps = PC_BODY_SIZE[pz] || PC_BODY_SIZE.WR, sz = BD.SIZE[pz] || BD.SIZE.WR; p.size = { h: p.ht, w: r2(ps.w * Math.sqrt(p.wt / sz[2])) }; }      /* v0.64: his own height and width (yd) for the 3D page */
      p.act = act; p.look = look; p.face = typeof p.facing === 'number' ? p.facing : (off ? 0 : Math.PI);
      if (p === QB) { p.hitBy = qbHitV && t < qbHitV.until ? qbHitV.by : null; p.drop = state.qb.drop ? { start: -C.QB_X, back: state.qb.drop.back, steps: state.qb.drop.steps, t: state.qb.drop.t, kind: state.qb.drop.kind } : { start: -C.QB_X, back: r2(C.QB_DROP_T * C.QB_DROP), steps: 3 }; }      /* v0.62: every pass is a 3-step drop from 5 yd back today (QB types will vary it) */
      p.pump = p === QB && pumpOn ? { target: vwId(recs[qbm.look]), k: r2(clamp(1 - (qbm.pumpT - t) / C.QBM.PUMP_T, 0, 1)) } : null;
    });
  }
  /* v0.62 FILM (output only): what it takes to rebuild this play exactly: the seed, the config and teams it was built with, the setup, and every
     step's actions. Recording reads nothing back and draws no random numbers. */
  let qbHitV = null, batV = null;      /* v0.62 view only: the QB hit as he threw (by whom, until when), the rusher who batted the ball */
  const film = { v: 1, seed: o.rng && o.rng.seed !== undefined ? o.rng.seed : null, config: o.config, teams: o.teams, setup: null, n: 0, acts: [] };
  /* v2.16 (BODY.HANDOFF, #619) THE HANDOFF, for the eye only. The rules know one moment: until it the ball is the QB's, from it on the back's, wherever the QB stands. After every step handView puts the QB and the ball
     where a real handoff has them; before the next step handOff puts the sim's own numbers back, so not one yard changes. state.hand (runs only, from the snap on) =
     { kind: 'give' | 'toss', qb, by, t0, t1, x, y, phase, k, raw }: t0 = the ball starts to leave the QB's hands, t1 = the back has it (his arms close), x, y = where the two meet (known from the start, exact from the exchange on),
     phase 'drop' (a draw: he shows a pass), 'open' (he turns and steps), 'reach' (ball out in both hands), 'give' (k 0 to 1, both have a hand on it; on a pitch: in the air), 'fake' (empty hands, until the fake is over), 'done'; raw = the sim's own QB spot */
  let hv = null, hw = null;
  function handPlan() {
    const H = BD && BD.HANDOFF; hv = null; if (!H || !H.ON || !isRun || !runPl || runPl.qb || recs[4].mode !== 'hand') return;
    const rb = recs[4], ms = C.START && runPl.meshFar || runPl.mesh || RC.MESH, hT = handT(), mx = LOS + ms[0], my = MID + ms[1], L0 = Math.hypot(mx - rb.x, my - rb.y); let v = rb.spd * C.RUN_BOOST * RC.APPR;
    if (C.START && runPl.appr) { let q = 0, k = 0; while (k < hT + 0.5 && !(k >= hT && L0 - q < 0.8)) { q = Math.min(L0, q + rb.spd * C.RUN_BOOST * runPl.appr * Math.min(1, 0.3 + k / 0.3) * 0.01); k += 0.01; } v = q / Math.max(0.05, k); }      /* #814: he starts slower on these plays: where he is when he gets it */
    const TS = tossOf(); let far = 0; if (TS) { let q = 0, ps = 0; for (let k = 0; k < TS.T; k += 0.01) { ps = Math.min(1, ps + 0.01 / ST0.RAMP); q = Math.min(rb.spd * C.RUN_BOOST, q + ST0.Q * ST0.K * ps * accOf(rb) * 0.01); far += q * 0.01; } }
    const td = TS ? tossDir(rb) : null, tH = TS ? TS.T + 0.015 : Math.min(hT + 0.5, Math.max(hT, (L0 - 0.8) / v)) + 0.015, go = Math.min(L0, v * tH), R = TS ? { x: rb.x + td.x * far, y: rb.y + td.y * far } : { x: rb.x + (mx - rb.x) * go / (L0 || 1), y: rb.y + (my - rb.y) * go / (L0 || 1) };
    const q0 = hw || { x: QB.x, y: QB.y }, c = runPl.drop ? { x: q0.x - 2 * H.DROP, y: q0.y } : null, f = c ? { x: q0.x - H.DROP, y: q0.y } : q0, d = Math.hypot(f.x - R.x, f.y - R.y) || 1, room = c ? 9 : H.V * tH, want = Math.max(0, d - H.GAP), L = Math.min(want, room);
    const pitch = want - L > 0.35, E = { x: f.x + (R.x - f.x) * (pitch ? Math.min(L, want) : want) / d, y: f.y + (R.y - f.y) * (pitch ? Math.min(L, want) : want) / d }, gap = Math.hypot(E.x - R.x, E.y - R.y), fl = pitch ? Math.max(H.FLY, (gap - H.REACH) / H.BALL) : 0;
    hv = { q0: { x: q0.x, y: q0.y }, c: c ? { x: 2 * (q0.x - H.DROP) - (q0.x + E.x) / 2, y: q0.y } : null, E: E, tH: tH, R: R, pitch: pitch, t0: pitch ? Math.max(H.SNAP, tH - fl) : tH - H.GIVE[0], fl: fl, got: null, off: null };
    hv.t1 = pitch ? Math.max(tH, hv.t0 + fl) : tH + H.GIVE[1]; if (state.read) { hv.t0 += READ.RIDE; hv.t1 += READ.RIDE; }
  }
  function handOff() { if (!hw || !hw.on) return; const w = hw.on, b = state.ball; QB.x = w.x; QB.y = w.y; QB.vx = w.vx; QB.vy = w.vy; QB.facing = w.f; b.x = w.bx; b.y = w.by; b.height = w.bh; hw.on = null; }
  /* the flea flicker's first handoff: a pass play, so the QB is on his drop: he leans to the back as he comes by (the closer the back, the farther), and is on his own spot again BACK s later */
  function fleaView(H) {
    const T = state.trick, rb = recs[4], b = state.ball, K = BD.TRICK, t = state.t; if (!T || T.id !== 'flea' || state.phase !== 'live' || !K || (T.hand === undefined && T.phase !== 'mesh')) return;
    if (T.hand !== undefined && t > T.hand + H.BACK) { if (state.hand) state.hand = Object.assign({}, state.hand, { phase: 'done', raw: { x: r2(QB.x), y: r2(QB.y) } }); return; }
    const w = { x: QB.x, y: QB.y, vx: QB.vx, vy: QB.vy, f: QB.facing, bx: b.x, by: b.y, bh: b.height }, d = Math.hypot(rb.x - w.x, rb.y - w.y) || 1, far = K.MESH_R + 2; hw = { on: w };
    if (T.hand === undefined) { const near = clamp((far - d) / 1.5, 0, 1), sh = Math.max(0, d - H.GAP) * near * near * (3 - 2 * near), ox = (rb.x - w.x) / d, oy = (rb.y - w.y) / d, out = H.REACH * near; hv = { fx: ox * sh, fy: oy * sh, fc: Math.atan2(oy, ox) }; QB.x = w.x + hv.fx; QB.y = w.y + hv.fy; if (near > 0.1) QB.facing = QB.face = hv.fc * Math.min(1, near * 2); b.x = QB.x + ox * out; b.y = QB.y + oy * out; b.height = 1.2 - 0.15 * near;
      state.hand = { kind: 'give', qb: QB.id, by: rb.id, t0: null, t1: null, x: r2((QB.x + rb.x) / 2), y: r2((QB.y + rb.y) / 2), k: 0, phase: near > 0.3 ? 'reach' : 'open', raw: { x: r2(w.x), y: r2(w.y) } }; return; }
    if (!hv) return; const e = Math.min(1, (t - T.hand) / H.BACK), q = 1 - e * e * (3 - 2 * e), k = clamp((t - T.hand) / H.GIVE[1], 0, 1); QB.x = w.x + hv.fx * q; QB.y = w.y + hv.fy * q; if (e < 0.2) QB.facing = QB.face = hv.fc;
    if (!hv.ex) { hv.ex = { x: r2((QB.x + rb.x) / 2), y: r2((QB.y + rb.y) / 2) }; }
    if (k < 1 && b.state === 'carried') { const dx = rb.x - QB.x, dy = rb.y - QB.y, dd = Math.hypot(dx, dy) || 1, o = Math.min(H.REACH, dd / 2), ax = QB.x + dx / dd * o, ay = QB.y + dy / dd * o, s = k * k * (3 - 2 * k); b.x = ax + (rb.x - ax) * s; b.y = ay + (rb.y - ay) * s; b.height = 1.05 - 0.15 * s; }
    state.hand = { kind: 'give', qb: QB.id, by: rb.id, t0: T.hand, t1: r2(T.hand + H.GIVE[1]), x: hv.ex.x, y: hv.ex.y, k: r2(k), phase: k < 1 ? 'give' : t < T.hand + 0.65 ? 'fake' : 'done', raw: { x: r2(w.x), y: r2(w.y) } };
  }
  function handView() {
    const H = BD && BD.HANDOFF, t = state.t; if (H && H.ON && !isRun && state.trick) return fleaView(H); if (!H || !H.ON || !isRun || !runPl || runPl.qb) return;
    if (state.phase === 'pre') {      /* a jet sweep comes at once: the QB stands where the man goes by */
      if (!runPl.jet) return; const w = { x: QB.x, y: QB.y, vx: QB.vx, vy: QB.vy, f: QB.facing, bx: state.ball.x, by: state.ball.y, bh: state.ball.height };
      hw = { x: LOS + H.JET[0], y: MID + (Math.sign((runPl.mesh || RC.MESH)[1]) || -1) * H.JET[1], on: w }; QB.x = hw.x; QB.y = hw.y; if (state.ball.state === 'held' && Math.hypot(w.bx - w.x, w.by - w.y) < 0.01) { state.ball.x = QB.x; state.ball.y = QB.y; } return;
    }
    if (!hv) return; const b = state.ball, rb = recs[4], w = { x: QB.x, y: QB.y, vx: QB.vx, vy: QB.vy, f: QB.facing, bx: b.x, by: b.y, bh: b.height }, last = hv.at || hv.q0, dt = Math.max(1e-6, t - (hv.lt || 0)); hw = { on: w };
    let x, y, f; const face = Math.atan2(rb.y - last.y, rb.x - last.x);
    if (hv.got === null && rb.mode !== 'hand') { hv.got = t; hv.off = { x: last.x - w.x, y: last.y - w.y }; hv.ex = { x: r2((last.x + rb.x) / 2), y: r2((last.y + rb.y) / 2) }; }
    if (hv.got === null) {
      if (rb.ride !== undefined) { if (!hv.rd) hv.rd = { x: rb.x, y: rb.y, ex: hv.E.x, ey: hv.E.y }; const q = Math.hypot(hv.rd.ex - hv.rd.x, hv.rd.ey - hv.rd.y) || 1; hv.E = { x: rb.x + (hv.rd.ex - hv.rd.x) / q * H.GAP, y: rb.y + (hv.rd.ey - hv.rd.y) / q * H.GAP }; }
      const u = Math.min(1, t / hv.tH), s = u * u * (2 - u);
      if (hv.c) { x = (1 - u) * (1 - u) * hv.q0.x + 2 * u * (1 - u) * hv.c.x + u * u * hv.E.x; y = (1 - u) * (1 - u) * hv.q0.y + 2 * u * (1 - u) * hv.c.y + u * u * hv.E.y; f = u < 0.55 ? 0 : face * Math.min(1, (u - 0.55) / 0.3); }
      else { x = hv.q0.x + (hv.E.x - hv.q0.x) * s; y = hv.q0.y + (hv.E.y - hv.q0.y) * s; f = face * Math.min(1, t / 0.2); }
    } else {
      const u = Math.min(1, (t - hv.got) / H.BACK), k = 1 - u * u * (3 - 2 * u); x = w.x + hv.off.x * k; y = w.y + hv.off.y * k; f = u < 0.2 ? face : w.f;
    }
    QB.x = x; QB.y = y; QB.vx = (x - last.x) / dt; QB.vy = (y - last.y) / dt; QB.facing = f; hv.at = { x: x, y: y }; hv.lt = t;
    const t0 = hv.got !== null && !hv.pitch ? Math.min(hv.t0, hv.got) : hv.t0, t1 = hv.pitch ? Math.max(hv.t1, hv.got || 0) : (hv.got === null ? Math.max(hv.t1, t + 0.02) : hv.got + H.GIVE[1]), k = clamp((t - t0) / Math.max(0.02, t1 - t0), 0, 1);
    const dd = Math.hypot(rb.x - x, rb.y - y) || 1, out = H.REACH * clamp((t - (t0 - H.OUT)) / H.OUT, 0, 1), hx = x + (rb.x - x) / dd * Math.min(out, dd / 2), hy = y + (rb.y - y) / dd * Math.min(out, dd / 2);
    if (k <= 0) { hv.rel = null; b.x = hx; b.y = hy; b.height = 1.2 - 0.15 * out / H.REACH; }
    else if (k < 1) { if (!hv.rel) hv.rel = { x: hx, y: hy }; const s = hv.pitch ? k : k * k * (3 - 2 * k), a = hv.pitch ? hv.rel : { x: hx, y: hy }; b.x = a.x + (rb.x - a.x) * s; b.y = a.y + (rb.y - a.y) * s; b.height = 1.05 - 0.15 * s + (hv.pitch ? 1.2 * k * (1 - k) : 0); }
    if (Math.hypot(QB.vx, QB.vy) > 0.5 && QB.act === 'ready') QB.act = 'run'; QB.face = f;
    state.hand = { kind: hv.pitch ? 'toss' : 'give', qb: QB.id, by: rb.id, t0: r2(t0), t1: r2(t1), x: hv.ex ? hv.ex.x : r2((hv.E.x + hv.R.x) / 2), y: hv.ex ? hv.ex.y : r2((hv.E.y + hv.R.y) / 2), k: r2(k), phase: k > 0 && k < 1 ? 'give' : k <= 0 ? (hv.c && t < hv.tH * 0.55 ? 'drop' : t >= t0 - H.OUT ? 'reach' : 'open') : t < t1 + 0.55 ? 'fake' : 'done', raw: { x: r2(w.x), y: r2(w.y) } };
  }
  /* #819: HOW OPEN EVERY RECEIVER WAS. While the QB has the ball a plain copy of where everybody is, every .05 s, the last .5 s kept; worked out once, at the throw or the sack. Reads only: no random number, nothing moved, no route asked (pathPos settles a route near the back line, that would change the play) */
  let opQ = [], opN = 0;
  function openLook() {
    if (!BD || isRun || state.trick || state.phase !== 'live' || state.ball.state !== 'held' || carrier) return;
    if (opN++ % 3 && opQ.length) return;
    const P = state.players, a = new Array(P.length); for (let i = 0; i < P.length; i++) { const p = P[i]; a[i] = [p.x, p.y, p.facing || 0, p.vx || 0, p.vy || 0, p.side === 'def' ? (p.mode === 'rush' || p.mode === 'qbchase' || p.mode === 'blocked' ? 1 : 0) : p !== QB && p.mode === 'route' && p.rtype && p.rtype !== 'BLOCK' && !p.chip ? 2 : 3]; }
    opQ.push({ t: state.t, a: a }); if (opQ.length > 11) opQ.shift();
  }
  function openDone() {
    if (state.openAt || !opQ.length || state.phase === 'pre') return; const thrown = state.ball.state === 'air' && thr, sacked = state.phase === 'dead' && !thrown && !thrRec && !carrier; if (!thrown && !sacked) return;
    let q = opQ[opQ.length - 1]; if (sacked) opQ.forEach(function (z) { if (z.t <= state.t - 0.3) q = z; });
    const P = state.players, qi = P.indexOf(QB), qx = q.a[qi][0], qy = q.a[qi][1], men = [];
    P.forEach(function (r, i) {
      const m = q.a[i]; if (m[5] !== 2) return; let gx = m[0], gy = m[1], room = 99, lane = 99;
      for (let k = 0; k < 2; k++) { const f = Math.max(C.MIN_FLIGHT, Math.hypot(gx - qx, gy - qy) / airSpeed(QB.rt.arm, true, 0, undefined, Math.hypot(gx - qx, gy - qy))); gx = m[0] + m[3] * f; gy = m[1] + m[4] * f; }
      const d = Math.hypot(gx - qx, gy - qy) || 1, ux = (gx - qx) / d, uy = (gy - qy) / d;
      P.forEach(function (o, j) { const z = q.a[j]; if (o.side !== 'def') return; room = Math.min(room, Math.hypot(z[0] - m[0], z[1] - m[1])); if (z[5] === 1) return; const al = (z[0] - qx) * ux + (z[1] - qy) * uy; if (al > 2 && al < d - 1) lane = Math.min(lane, Math.abs((z[0] - qx) * uy - (z[1] - qy) * ux)); });
      men.push({ id: r.id, slot: r.role, room: r2(room), lane: r2(lane), air: r2(gx - LOS), d: r2(d) });
    });
    state.openAt = { t: r2(q.t), how: thrown ? 'throw' : 'sack', to: thrown && thrRec && thrRec.to || null, men: men, players: P.map(function (p, i) { return { id: p.id, x: r2(q.a[i][0]), y: r2(q.a[i][1]), facing: q.a[i][2] }; }), qb: { x: r2(qx), y: r2(qy) } };
  }
  function step(dt, actions) { film.n++; if (actions && actions.length) film.acts.push([film.n, JSON.parse(JSON.stringify(actions))]); handOff(); openLook(); step0(dt, actions); viewState(); handView(); openDone(); }      /* v0.45: the view fields are written after every step (output only) */
  /* v1.03 PLAY DEFENSE. One defender (state.ctl) is the human's: DCTL {id} picks him, DSWITCH takes the defender nearest the ball, DMOVE {x, y} is the stick
     (field yards, length 0..1 = walk to full speed). Every rule still runs for him (his call's job, blocks, tackles, catches): only his feet are the human's,
     and only while he is free (not in a block, not wrapping up a runner). With no DCTL action nothing here runs: every old play and film is unchanged. */
  function ctlDef() { if (!state.ctl) return null; for (let i = 0; i < state.players.length; i++) { const p = state.players[i]; if (p.id === state.ctl && p.side === 'def') return p; } return null; }
  function ctlAct(a) {
    if (a.t === 'DCTL') { state.ctl = a.id || null; ctlMv = { x: 0, y: 0 }; return; }
    if (a.t === 'DSPOT' && state.phase === 'pre') { const d = state.players.find(function (p) { return p.id === a.id && p.side === 'def'; }); if (d) { d.x = d.x0 = clamp(a.x, LOS + 0.8, LOS + 25); d.y = d.y0 = clamp(a.y, 1, FW - 1); } return; }      /* v1.05: PLAY DEFENSE: the human moves his man before the snap (on his side of the ball) */
    if (a.t === 'DMOVE') { const m = Math.hypot(a.x || 0, a.y || 0); ctlMv = m > 1 ? { x: a.x / m, y: a.y / m } : { x: a.x || 0, y: a.y || 0 }; return; }
    if (a.t === 'DSWITCH' && state.ctl) {
      const b = carrier || (state.ball.state === 'air' && thr ? thr.to : QB);
      let best = null, bd = 1e9; state.players.forEach(function (p) { if (p.side !== 'def') return; const q = Math.hypot(p.x - b.x, p.y - b.y); if (q < bd) { bd = q; best = p; } });
      if (best && best.id !== state.ctl) { state.ctl = best.id; emit('DSWITCH', { def: best.id }); }
    }
  }
  function ctlSave() { const d = ctlDef(); return d ? { d: d, x: d.x, y: d.y, vx: d.vx, vy: d.vy, f: d.facing } : null; }
  function ctlMove(sv, dt) {
    if (!sv || state.phase !== 'live') return; const d = sv.d;
    if (d.eng || d.mode === 'blocked' || d.hold || (d.stun && d.stun > state.t) || d.mode === 'down') return;      /* in a block, wrapping up, or on the ground: the rules have him */
    d.x = sv.x; d.y = sv.y; d.vx = sv.vx; d.vy = sv.vy; d.facing = sv.f;
    const m = Math.hypot(ctlMv.x, ctlMv.y), spd = (d.spdFull || (d.rt && d.rt.spd) || 6) * Math.min(1, m);
    if (m < 0.15) { const k = Math.min(1, 6 * dt); d.vx -= d.vx * k; d.vy -= d.vy * k; d.x += d.vx * dt; d.y += d.vy * dt; return; }
    if (BD) bodyMove(d, d.x + ctlMv.x / m * 5, d.y + ctlMv.y / m * 5, spd, dt, true);
    else { d.vx = ctlMv.x * spd; d.vy = ctlMv.y * spd; d.x += d.vx * dt; d.y += d.vy * dt; }
    d.x = clamp(d.x, -5, 125); d.y = clamp(d.y, -OUT, FW + OUT); if (Math.hypot(d.vx, d.vy) > 0.3) d.facing = Math.atan2(d.vy, d.vx);
    if (!isRun && state.ball.state === 'held' && d.x <= LOS - 0.5 && d.mode !== 'qbchase' && d.mode !== 'rush') { const i = defs.indexOf(d); if (i >= 0) { defs.splice(i, 1); rushers.push(d); d.mode = 'qbchase'; d.cd = state.t; d.stun = 0; d.blitz = true; emit('DBLITZ', { def: d.id }); } }      /* he crossed the line while the QB has the ball: he is rushing now (a sack is a tackle on the QB) */
  }
  /* v1.53 (SIM, BODY.RET; bulletin #332) THE INTERCEPTION RETURN. The picker runs for the other end zone (down the field: x falling); his teammates
     block (each takes the nearest pursuer not taken, after BLK_REACT s); the offense sees it late (REACT s, a lineman or the QB REACT_OL s) and then
     chases at its own speed and tackles with the engine's contact rules (contactTry, wrap, holdStep), each man with a tackle rating by position (TKL).
     It ends on a tackle, out of bounds, a touchdown (the goal line at x = FIELD_LEN - GOAL_X) or after MAX_T s. No random draw before the pick. */
  function retStart(d, RT, own) {
    const offP = state.players.filter(function (p) { return p.side === 'off'; });
    const NR = ST0 && RT.NEAR ? RT.NEAR : null;      /* v2.23 (START; bulletin #821): the man beside the catch sees it first: his wait grows with how far he is from it, up to the full wait at NEAR.R yd; the QB watched his own throw (REACT_QB) */
    offP.forEach(function (p) { const nk = NR ? Math.min(1, dist(p, d) / NR.R) : 1; p.retT = state.t + (NR && p === QB ? RT.REACT_QB : p.pos === 'OL' || p === QB ? RT.REACT_OL : RT.REACT) * (NR ? NR.MIN + (1 - NR.MIN) * nk : 1) + rng() * RT.REACT_RND * (NR ? NR.RND + (1 - NR.RND) * nk : 1); p.ab = Object.assign({}, p.ab || {}, { tackle: RT.TKL[p.pos] !== undefined ? RT.TKL[p.pos] : RT.TKL.X }); p.stun = 0; p.cd = 0; p.hold = null; p.retBlk = null; });
    defs.concat(rushers).forEach(function (q) { q.hold = null; q.retBy = null; });
    ret = { d: d, t0: state.t, own: own, RT: RT, offP: offP, blk: defs.concat(rushers).filter(function (q) { return q !== d; }) };
    retInfo = { px: r2(d.x), py: r2(d.y), ex: r2(d.x), ey: r2(d.y), by: d.id, tkl: null, td: false, tb: false, two: false, oob: false };
    d.mode = 'run'; d.catchT = state.t; d.catchX = d.x; d.hold = null; d.stun = 0; d.vx = 0; d.vy = 0; d.bv = 0; ret.go = state.t + (RT.TURN || 0) + rng() * (RT.TURN_RND || 0);      /* he caught it facing the throw: he gathers and turns before he runs */
    state.ball.state = 'carried'; state.ball.carrier = d.id; state.ret = { carrier: d.id, t0: r2(state.t) };
    emit('RETURN', { carrier: d.id, x: r2(d.x), y: r2(d.y), dir: -1 });      /* for the view: the ball changes sides (the carrier is a defender running down the field) */
  }
  /* v2.23 (START; bulletin #821): THE ANGLE. A man between the returner and the goal line runs to where he can cut him off once he is at full speed. He used to
     aim by the speed the returner had right then, so while the returner was still starting up he ran at the spot of the catch and was passed */
  function retAngle(p, R, sp, own) {
    const v = R.spdFull * (ret.RT.CARRY || 1), lag = Math.max(0, 1 - (R.bv || 0) / v) * 0.5, vy = clamp(R.vy || 0, -2, 2);
    let q = null; for (let T = 0.1; T < 8; T += 0.1) { const go = Math.max(0, T - lag), x = R.x - v * go, y = clamp(R.y + vy * Math.min(go, 1), 1, FW - 1); q = { x: Math.max(x, own), y: y, t: T }; if (Math.hypot(q.x - p.x, q.y - p.y) - 0.5 <= sp * T || x <= own) break; }
    return q;
  }
  function retStep(dt) {
    const R = ret.d, RT = ret.RT, t = state.t, RS = R.spdFull * (ST0 && RT.CARRY ? RT.CARRY : 1);      /* v2.23 (START; #821): with the ball under his arm and men to look for he is a little slower than a man just running */
    state.ball.x = R.x; state.ball.y = R.y; state.ball.height = 0.9;
    /* the returner: down the field, away from the nearest man in front of him */
    if (t < ret.go) { stand(R); } else if (!(CN && R.hold && R.hold.ds.length)) {
      let near = null, nd = 1e9; ret.offP.forEach(function (p) { const dx = R.x - p.x; if (dx > -1 && dx < 7 && Math.abs(p.y - R.y) < 4 && dx < nd && !(p.retBlk && t < p.retBlk.until)) { nd = dx; near = p; } });
      let vyT = near ? -Math.sign(near.y - R.y || 1) * 0.55 * RS : 0;
      if (R.y < 5) vyT = Math.max(vyT, 0.5 * RS); else if (R.y > FW - 5) vyT = Math.min(vyT, -0.5 * RS);
      let sp = RS; if (BD) { sp = bodyGain(R, R.bv || 0, RS, dt); R.bv = sp; }
      R.vy += (clamp(vyT, -sp, sp) - (R.vy || 0)) * Math.min(1, 6 * dt); R.vy = clamp(R.vy, -sp, sp);
      R.vx = -Math.sqrt(Math.max(0, sp * sp - R.vy * R.vy)); R.x += R.vx * dt; R.y += R.vy * dt; R.facing = Math.atan2(R.vy, R.vx);
    }
    if (R.y <= 0.5 || R.y >= FW - 0.5) { R.y = clamp(R.y, 0, FW); retInfo.oob = true; emit('OUT_OF_BOUNDS', {}); return whistle('INTERCEPTED', R, 0); }
    if (R.x <= ret.own) { retInfo.td = true; emit('TOUCHDOWN', { carrier: R.id, pick6: true }); return whistle('INTERCEPTED', R, 0); }
    if (t - ret.t0 >= RT.MAX_T) return whistle('INTERCEPTED', R, 0);
    /* his blockers */
    if (t >= ret.t0 + RT.BLK_REACT) ret.blk.forEach(function (b) {
      if (b.retOn && b.retOn.retBlk && b.retOn.retBlk.by === b && t < b.retOn.retBlk.until) { const p = b.retOn; b.x = p.x - (p.x - R.x) / Math.max(0.5, dist(p, R)) * 0.9; b.y = p.y - (p.y - R.y) / Math.max(0.5, dist(p, R)) * 0.9; b.vx = p.vx; b.vy = p.vy; return; }
      if (b.retOn && (!b.retOn.retBlk || t >= b.retOn.retBlk.until)) { b.retDone = true; b.retOn = null; }
      if (b.retDone) { if (BD) bodyMove(b, R.x + 3, R.y, (b.spdFull || 6) * 0.7, dt, true); else moveToward(b, R.x + 3, R.y, 5, dt); return; }
      let best = null, bd = 1e9; ret.offP.forEach(function (p) { if (p.retBlk || ret.blk.some(function (o) { return o !== b && o.retOn === p; })) return; const q = dist(p, R); if (q < RT.BLK_R && q < bd && dist(b, p) < RT.BLK_REACH) { bd = q; best = p; } });
      if (!best) { if (BD) bodyMove(b, R.x + 2, R.y, (b.spdFull || 6) * 0.8, dt, true); else moveToward(b, R.x + 2, R.y, 5, dt); return; }
      b.retOn = best; const ux = (R.x - best.x), uy = (R.y - best.y), un = Math.hypot(ux, uy) || 1;
      if (BD) bodyMove(b, best.x + ux / un * 0.8, best.y + uy / un * 0.8, b.spdFull || 6, dt, true); else moveToward(b, best.x, best.y, 6, dt);
      if (dist(b, best) <= RT.BLK_ENGAGE) { best.retBlk = { by: b, until: t + RT.BLK_T[0] + rng() * (RT.BLK_T[1] - RT.BLK_T[0]) }; emit('BLOCK', { blocker: b.id, defender: best.id }); }
    });
    /* the offense: late, then the chase; a man being blocked is held up */
    ret.offP.forEach(function (p) {
      if (t < p.retT) { if (BD) bodyMove(p, p.x + (p.vx || 0) * 0.1, p.y + (p.vy || 0) * 0.1, Math.hypot(p.vx || 0, p.vy || 0) * 0.85, dt, true); return; }
      if (p.retBlk && t < p.retBlk.until) { stand(p); p.x -= (p.retBlk.by.vx || 0) * 0 ; return; }
      if (t < (p.stun || 0)) { stand(p); return; }
      p.mode = 'pursue'; const sp = (p.spdFull || p.spd || 6) * (p.pos === 'OL' ? RT.OL_SPD : 1), q = ST0 && RT.ANGLE && p.x < R.x ? retAngle(p, R, sp, ret.own) : interceptPt(p, R, sp);
      if (BD) bodyMove(p, q.x, q.y, sp, dt, true); else moveToward(p, q.x, q.y, sp, dt);
    });
    /* tackles: the contact rules */
    if (CN && holdStep(R, dt, 'INTERCEPTED')) return;
    for (let i = 0; i < ret.offP.length; i++) {
      const p = ret.offP[i]; if (p.mode !== 'pursue' || t < (p.stun || 0) || (p.cd || 0) > t || (p.retBlk && t < p.retBlk.until)) continue;
      const behind = p.x > R.x, reach = behind ? C.TK_REACH_BEHIND : C.TK_REACH_HEAD; if (dist(p, R) > reach) continue;
      state.contact = { by: p.id, runner: R.id, t: t };
      if (CN) { if (contactTry(p, R, false)) { if (wrap(p, R, false)) return; continue; } p.stun = t + C.TK_STUN[0] + rng() * (C.TK_STUN[1] - C.TK_STUN[0]); p.cd = t + C.TK_COOL; emit('MISSED_TACKLE', { defender: p.id }); continue; }
      if (rng() < C.TK_BASE) { retInfo.tkl = p.id; return whistle('INTERCEPTED', p, 0); }
    }
  }
  function step0(dt, actions) {
    if (state.phase === 'dead') return;
    if (actions) for (let i = 0; i < actions.length; i++) act(actions[i]);
    if (state.phase !== 'live') return;
    state.t += dt; stepNo++;
    const AC = BD && BD.ACCEL && BD.ACCEL.ON ? BD.ACCEL : null;
    if (AC) state.players.forEach(function (p) { p._ax = p.x; p._ay = p.y; });
    if (state.ctl) { const sv = ctlSave(); step1(dt); ctlMove(sv, dt); } else step1(dt);
    if (AC) accelCap(AC, dt);
    if (C.ALIVE && state.phase === 'live') apart(dt);
  }
  /* v1.59 (SIM, BODY.ACCEL; bulletin #328, NFL tracking via PC 3D): no man changes speed faster than his position's limit (yd/s2, about the NFL's
     99th percentile): after the step his move is scaled so his speed is within [last - DEC x dt, last + ACC x dt], in the direction he moved
     (a sudden stop keeps his last direction for the steps it takes to slow down). Blocks then ease in instead of a one-step lurch. No random draw. */
  /* v2.20 (ALIVE.APART; ARCADE): two teammates in one spot ease apart (APART yd between them, at most APART_V yd/s each); never the ball's man, the receiver it is thrown to or a man in a block */
  function apart(dt) {
    if (isRun) return; const K = C.ALIVE, L = state.players.filter(function (p) { return p !== carrier && p !== QB && !(thr && p === thr.rec) && !(p.hold) && (p.go || p.mode === 'cover' || p.mode === 'ball' || p.mode === 'pursue' || p.mode === 'route' || p.mode === 'block' && !(p.pr && p.pr.mode === 'rush') || p.mode === 'pblock' && !(p.pr && p.pr.mode === 'rush')) && state.t > 1; });
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const a = L[i], b = L[j]; if (a.side !== b.side) continue; let dx = b.x - a.x, dy = b.y - a.y, q = Math.hypot(dx, dy); if (q >= K.APART) continue; if (q < 0.02) { dx = 0; dy = 1; q = 1; }
      const s = Math.min(K.APART_V * dt, (K.APART - Math.min(q, K.APART)) / 2), ux = dx / q * s, uy = dy / q * s; a.x -= ux; a.y = clamp(a.y - uy, K.EDGE, FW - K.EDGE); b.x += ux; b.y = clamp(b.y + uy, K.EDGE, FW - K.EDGE); }
  }
  function accelCap(AC, dt) {
    state.players.forEach(function (p) {
      if (p._ax === undefined || p.mode === 'dead') return;
      if (p.mode === 'hand' || (ST0 && p.mode === 'route' && !p.scr && !p.chip && p.rtype !== 'BLOCK') || (AC.FREE_T && p.catchT !== undefined && p.catchT !== null && carrier === p && state.t - p.catchT < AC.FREE_T)) { p._av = Math.hypot(p.x - p._ax, p.y - p._ay) / dt; p._avx = (p.x - p._ax) / dt; p._avy = (p.y - p._ay) / dt; return; }      /* the scripted mesh and the first FREE_T s with the ball are left alone (the handoff is a scripted path) */
      const dx = p.x - p._ax, dy = p.y - p._ay, d = Math.hypot(dx, dy), v = d / dt, v0 = p._av !== undefined ? p._av : v;
      const A = (ST0 && (isRun || !lineMan(p)) ? ST0.Q : 1) * (AC.A[p.pos] || AC.A.X) * (p === QB && qbm && qbm.jk && state.t < qbm.jk.t1 + 0.3 ? BD.QBJUKE.ACC : 1), lo = Math.max(0, v0 - A * AC.DEC_K * dt), hi = v0 + A * dt;
      let v1 = v;
      if (v > hi) v1 = hi; else if (v < lo) v1 = lo;
      if (v1 !== v) {
        if (d > 1e-6) { p.x = p._ax + dx * v1 / v; p.y = p._ay + dy * v1 / v; }
        else if (p._adx !== undefined) { p.x = p._ax + p._adx * v1 * dt; p.y = p._ay + p._ady * v1 * dt; }
        else v1 = 0;
        p.x = clamp(p.x, -5, C.FIELD_LEN + 5); p.y = clamp(p.y, -OUT, FW + OUT);
        const m = Math.hypot(p.vx || 0, p.vy || 0); if (m > 1e-6) { p.vx *= v1 / m; p.vy *= v1 / m; }
        if (p.bv !== undefined) p.bv = Math.min(p.bv, v1 + 0.01);
      }
      if (AC.VEC_K && p._avx !== undefined) {      /* and no instant turn: the whole velocity changes by at most VEC_K x his limit (a cut takes a few steps, as a real one does) */
        const vx = (p.x - p._ax) / dt, vy = (p.y - p._ay) / dt, ex = vx - p._avx, ey = vy - p._avy, e = Math.hypot(ex, ey), mx = A * AC.VEC_K * dt;
        if (e > mx) { const k = mx / e, nx = p._avx + ex * k, ny = p._avy + ey * k; p.x = clamp(p._ax + nx * dt, -5, C.FIELD_LEN + 5); p.y = clamp(p._ay + ny * dt, -OUT, FW + OUT); const m = Math.hypot(p.vx || 0, p.vy || 0), nv = Math.hypot(nx, ny); if (m > 1e-6) { p.vx *= nv / m; p.vy *= nv / m; } if (p.bv !== undefined) p.bv = Math.min(p.bv, nv + 0.01); v1 = nv; }
      }
      if (C.ALIVE && p !== carrier && !(p === QB && state.ball.state === 'held') && state.ball.state !== 'loose') {      /* v2.20 (ALIVE.EDGE; ARCADE): nobody without the ball runs off the field: at the line he slides along it. (Before, a cover man who ran 1 yd out was put back in one step, and that step counted as 60 yd/s, so he shot across the field) */
        if (ST0) {      /* v2.21 (owner, Dec 29: 'allow players to run out of bounds a little. it looks unnatural for them to just stick to the sideline'): he runs over the line, slows down and stops within OUT yd */
          const sl = function (v, room) { return Math.min(v, Math.sqrt(2 * 9 * Math.max(0, room))) * dt; }, my = p.y - p._ay, mx = p.x - p._ax; let ny = my, nx = mx;
          if (p.y < 0 && my < 0) ny = -sl(-my / dt, p._ay + OUT); else if (p.y > FW && my > 0) ny = sl(my / dt, FW + OUT - p._ay);
          if (p.x < 0 && mx < 0) nx = -sl(-mx / dt, p._ax + OUT); else if (p.x > C.FIELD_LEN && mx > 0) nx = sl(mx / dt, C.FIELD_LEN + OUT - p._ax);
          if (ny !== my || nx !== mx) { p.y = p._ay + ny; p.x = p._ax + nx; if (ny !== my) p.vy = ny / dt; if (nx !== mx) p.vx = nx / dt; v1 = Math.hypot(nx, ny) / dt; if (p.bv !== undefined) p.bv = Math.min(p.bv, v1 + 0.01); }
        } else { const E = C.ALIVE.EDGE, lo = Math.min(E, p._ay), hi = Math.max(FW - E, p._ay), xh = Math.max(C.FIELD_LEN - E, p._ax); let hit = false;
        if (p.y < lo) { p.y = lo; hit = true; } else if (p.y > hi) { p.y = hi; hit = true; } if (hit) p.vy = 0;
        if (p.x > xh) { p.x = xh; p.vx = 0; hit = true; } else { const xl = Math.min(E, p._ax); if (p.x < xl) { p.x = xl; p.vx = 0; hit = true; } } if (hit) { v1 = Math.hypot(p.x - p._ax, p.y - p._ay) / dt; if (p.bv !== undefined) p.bv = Math.min(p.bv, v1 + 0.01); } }
      }
      const md = Math.hypot(p.x - p._ax, p.y - p._ay); if (md > 1e-6) { p._adx = (p.x - p._ax) / md; p._ady = (p.y - p._ay) / md; }
      p._avx = (p.x - p._ax) / dt; p._avy = (p.y - p._ay) / dt; p._av = v1;
    });
  }
  /* v1.95 (BODY.PLAYACT) PLAY ACTION: state.pa = { by, phase: 'mesh' | 'show' | 'done', done, free }: the back's fake; the ball stays the QB's */
  function paStart() {
    const PB = ST0 && state.paB !== undefined ? state.paB : 1, K = BD.PLAYACT, boot = state.qb.roll && state.qb.roll.k === 'boot';
    state.pa = { by: recs[4].id, phase: 'mesh', done: false, free: boot ? K.FREE_BOOT : K.FREE };
    if (state.qb.drop && !boot) state.qb.drop = Object.assign({}, state.qb.drop, { t: r2(state.qb.drop.t + K.DROP_T), ready: r2(state.qb.drop.ready + K.DROP_T) });
    defs.forEach(function (d) { const u = rng(), v = rng(), w = rng(), dep = d.x0 - LOS, lb = d.pos !== 'DB', man = d.cov && d.cov.type === 'man'; if (d.spy || dep < 2 || (!lb && (dep >= K.DEEP || man)) || u >= (lb ? bootLike() ? BOOT.LB : K.LB : K.NEAR) * PB) return; const t0 = K.SEE + v * K.SEE_RND; d.pab = { t0: t0, t1: t0 + K.UP + w * K.UP_RND + (bootLike() ? BOOT.UP : 0) }; emit('BITE', { def: d.id, fake: 'PA' }); });
  }
  function paStep(dt) {
    const K = BD.PLAYACT, A = state.pa, rb = recs[4], t = state.t, eng = rb.pr && rb.pr.eng;
    if (bootLike()) { const sg = -state.qb.roll.s; if (t >= BOOT.SHOW || state.ball.state !== 'held') { A.done = true; A.phase = 'done'; return; } const v = rb.spd * C.RUN_BOOST * 0.85 * Math.min(1, 0.3 + t / 0.3);
      if (A.phase === 'mesh') { moveToward(rb, LOS + BOOT.MESH[0], MID + sg * BOOT.MESH[1], v, dt, true); if (Math.hypot(rb.x - LOS - BOOT.MESH[0], rb.y - MID - sg * BOOT.MESH[1]) < 1) { A.phase = 'show'; A.at = r2(t); emit('FAKE', { qb: QB.id, back: rb.id, x: r2(rb.x), y: r2(rb.y) }); } }
      else chase(rb, LOS + 1, MID + sg * 9, rb.spd * 0.95, dt); return; }
    if (t >= K.SHOW || eng || state.ball.state !== 'held' || qbm.loose) { A.done = true; A.phase = 'done'; return; }
    if (A.phase === 'mesh') { const mx = QB.x + K.MESH_X, sd = Math.sign(rb.y0 - QB.y) || 1; chase(rb, mx, QB.y + sd * 0.4, rb.spd, dt); if (Math.hypot(rb.x - mx, rb.y - QB.y) < 1.5) { A.phase = 'show'; A.at = r2(t); emit('FAKE', { qb: QB.id, back: rb.id, x: r2(rb.x), y: r2(rb.y) }); } }
    else chase(rb, LOS - 1.5, QB.y - (Math.sign(rb.y0 - QB.y) || 1) * 1.2, rb.spd, dt);
  }
  /* v1.94 (BODY.TRICK, FUN) THE FLEA FLICKER: state.trick = { id, by, phase: 'mesh' | 'run' | 'turn' | 'pitch' | 'back', done, ... }. While it is on, the ball is not the QB's:
     no sack, no throw (a throw asked for early goes when he has it back), and the rush reads run (lineStep) */
  function trickStep(dt) {
    const K = BD.TRICK, T = state.trick, rb = recs[4], t = state.t, b = state.ball; if (!K) { T.done = true; return; }
    if (T.id === 'hbpass') return hbStep(dt, K, T, rb, t, b);
    if (T.phase === 'mesh') {
      const mx = QB.x + K.MESH_X, my = QB.y; chase(rb, mx, my, rb.spd, dt);
      if (Math.hypot(rb.x - mx, rb.y - my) <= K.MESH_R && t >= dropT()) {
        T.phase = 'run'; T.hand = r2(t); b.state = 'carried'; b.carrier = rb.id; emit('HANDOFF', { runner: rb.id, x: r2(rb.x), y: r2(rb.y), trick: T.id });
        defs.forEach(function (d) { const man = d.cov && d.cov.type === 'man', deep = d.x0 - LOS >= 8, pr = (man ? K.BITE.MAN : deep ? K.BITE.S : d.pos === 'DB' ? K.BITE.CB : K.BITE.LB) * clamp(1 - K.LVL * diffK, 0.4, 1.3) * Math.pow(K.AGAIN, T.again || 0); const u = rng(), v = rng(); if (u < pr) d.flea = { t0: t + K.SEE + v * K.SEE_RND, t1: 1e9, v: v }; });
      }
      return;
    }
    let near = null, nd = 1e9; defs.concat(rushers).forEach(function (d) { if (d.bl && d.mode === 'rush') return; const q = dist(d, rb); if (q < nd) { nd = q; near = d; } });
    if (T.phase === 'run') {
      chase(rb, LOS - K.RUN_X, rb.y, rb.spd, dt);
      if (rb.x >= LOS - K.RUN_X - 0.4 || nd <= K.PRESS || t - T.hand > 1.6) { T.phase = 'turn'; T.turn = r2(t); }
    } else if (T.phase === 'turn') {
      chase(rb, rb.x + 0.05, rb.y, 1, dt); rb.facing = Math.PI;
      if (t - T.turn >= K.TURN) { T.phase = 'pitch'; T.at = t; T.fl = K.FL * clamp(dist(rb, QB) / 5, 0.5, 1.4); T.fx = rb.x; T.fy = rb.y; b.state = 'air'; b.carrier = null; emit('PITCH', { by: rb.id, to: QB.id, x: r2(rb.x), y: r2(rb.y), flight: r2(T.fl) }); defs.forEach(function (d) { if (d.flea) d.flea.t1 = t + K.BACK + d.flea.v * K.BACK_RND; }); }
    }
    if (T.phase === 'pitch') {
      const u = clamp((t - T.at) / T.fl, 0, 1); b.x = T.fx + (QB.x - T.fx) * u; b.y = T.fy + (QB.y - T.fy) * u; b.height = 1 + 1.4 * u * (1 - u) * 2; chase(rb, rb.x, rb.y, 1, dt);
      if (u >= 1) { T.phase = 'back'; T.done = true; T.back = r2(t); b.state = 'held'; b.x = QB.x; b.y = QB.y; b.height = 1.2; rb.mode = 'idle'; rb.rtype = 'BLOCK'; emit('PITCH_BACK', { qb: QB.id, x: r2(QB.x), y: r2(QB.y) }); }
      return;
    }
    b.x = rb.x; b.y = rb.y; b.height = 0.9;
    if (near && nd <= K.TKL_R && t >= (near.cd || 0) && t >= (near.stun || 0)) {      /* caught before the pitch: a run play that lost yards */
      carrier = rb; rb.catchT = null; state.contact = { by: near.id, runner: rb.id, t: t };
      if (CN ? contactTry(near, rb, false) : rng() < 0.7) { T.done = true; T.phase = 'down'; return whistle('RUSH', near, rb.x - LOS); }
      carrier = null; near.stun = t + C.TK_STUN[1]; near.cd = t + C.TK_COOL; emit('MISSED_TACKLE', { defender: near.id });
    }
  }
  /* v2.02 (BODY.TRICK, FUN) THE HALFBACK PASS: state.trick = { id, by (who tosses), phase: 'mesh' | 'pitch' | 'back', done, thrower }. The QB tosses it to the back on the run; from then on the back IS the passer: the
     variable QB points at him, and his pos says 'QB' so that every rule and view about the man with the ball in the pocket (throwing, moving, the rush, a sack, a scramble) works on him. The old QB stays where he is, out of the play */
  function hbStep(dt, K, T, rb, t, b) {
    if (!T.s) T.s = Math.sign(rb.y0 - QB.y) || 1;      /* to his own side */
    if (T.phase === 'mesh' || T.phase === 'pitch') chase(rb, LOS - K.BACK_X, QB.y + T.s * K.WIDE, rb.spd, dt);
    if (T.phase === 'mesh') {
      if (t < K.T0) return;
      T.phase = 'pitch'; T.by = QB.id; T.at = t; T.fl = K.FL; T.fx = QB.x; T.fy = QB.y; b.state = 'air'; b.carrier = null; emit('PITCH', { by: QB.id, to: rb.id, x: r2(QB.x), y: r2(QB.y), flight: r2(T.fl), trick: T.id });
    }
    const u = clamp((t - T.at) / T.fl, 0, 1); b.x = T.fx + (rb.x - T.fx) * u; b.y = T.fy + (rb.y - T.fy) * u; b.height = 1 + 1.4 * u * (1 - u) * 2;
    if (u < 1) return;
    const q = QB; T.phase = 'back'; T.done = true; T.back = r2(t); T.hand = r2(t); T.thrower = rb.id; q.pos0 = 'QB'; q.pos = 'RB'; q.mode = 'idle'; q.vx = q.vy = 0;
    rb.pos0 = 'RB'; rb.pos = 'QB'; rb.mode = 'idle'; rb.rtype = 'BLOCK'; rb.route = null; rb.rt = Object.assign({}, rb.rt, { arm: K.ARM, acc: K.ACC }); rb.qbt = Object.assign({}, q.qbt || { move: 1, acc: 0 }, { spd: rb.spd * K.SPD_K }); if (q.qbp) rb.qbp = q.qbp;
    QB = rb; state.qb.id = rb.id; state.qb.drop = null; state.qb.roll = BD.ROLL ? { k: 'sprint', s: T.s } : null; qbm.moved = true; qbm.y0 = MID; qbm.mv = qbm.smv = { x: 0, y: T.s };
    b.state = 'held'; b.x = rb.x; b.y = rb.y; b.height = 1.2;
    emit('HANDOFF', { runner: rb.id, x: r2(rb.x), y: r2(rb.y), trick: T.id });
    defs.forEach(function (d) { const man = d.cov && d.cov.type === 'man', deep = d.x0 - LOS >= 8, pr = (man ? K.BITE.MAN : deep ? K.BITE.S : d.pos === 'DB' ? K.BITE.CB : K.BITE.LB) * clamp(1 - K.LVL * diffK, 0.4, 1.3) * Math.pow(K.AGAIN, T.again || 0); const w = rng(), v = rng(); if (w < pr) d.flea = { t0: t + K.SEE + v * K.SEE_RND, t1: t + K.BACK + v * K.BACK_RND, v: v }; });
    if (T.again && rng() < 1 - Math.pow(K.AGAIN, T.again)) { let w = null, wd = 1e9; defs.forEach(function (d) { if (d.pos !== 'LB' || d.mode !== 'cover' || d.x0 - LOS >= 8 || (d.cov && d.cov.type === 'man' && d.cov.r !== 4)) return; const q = Math.hypot(d.x - LOS, d.y - (QB.y + T.s * 5)); if (q < wd) { wd = q; w = d; } }); if (w) { w.flea = { t0: t, t1: 1e9, v: 0 }; T.spy = w.id; } }      /* he has seen it before */
  }
  /* v2.03 (BODY.TRICK, FUN) THE HOOK AND LATERAL: state.trick = { id, by (the hook man), to (the man who gets the pitch), phase: 'route' | 'go' | 'pitch' | 'run' | 'kept', ... }. A normal pass until the hook man is thrown to */
  function hlStep(dt) {
    const K = BD.TRICK, T = state.trick, t = state.t, b = state.ball, hm = recs.find(function (r) { return r.id === T.by; }), tr = recs.find(function (r) { return r.id === T.to; }); if (!K || !hm || !tr) return;
    const s = Math.sign(hm.y0 - tr.y0) || 1;
    if (T.phase === 'route') { if (!thr) return; if (thr.rec !== hm) { T.phase = 'kept'; return; } T.phase = 'go'; tr.mode = 'lat'; }
    if (T.phase === 'go') {
      if (carrier && carrier !== hm) { T.phase = 'kept'; tr.mode = 'idle'; return; }
      const gx = hm.x - K.BACK, gy = clamp(hm.y + s * K.SIDE, 1.5, FW - 1.5), left = b.state === 'air' ? Math.max(0.1, thr.t0 + thr.flight + K.FL - t) : 0.05, dd = Math.hypot(gx - tr.x, gy - tr.y);
      chase(tr, gx, gy, Math.min(tr.spd * K.SPD, Math.max(3, dd / left)), dt);
      if (carrier !== hm) return;
      const T0 = hm.catchT; if (hm.downT && t < hm.downT || (hm.hold && hm.hold.ds.length) || t - T0 > K.WAIT) { T.phase = 'kept'; tr.mode = 'idle'; return; }
      if (dist(tr, hm) > K.R || tr.x + Math.max(tr.bv || 0, Math.hypot(tr.vx || 0, tr.vy || 0)) * K.FL + 0.3 > hm.x) return;      /* never a forward pitch */
      T.phase = 'pitch'; T.at = t; T.fl = K.FL; T.fx = hm.x; T.fy = hm.y; hm.mode = 'idle'; carrier = tr; tr.mode = 'run'; tr.catchX = tr.x; tr.catchT = t + K.FL; tr.safe = 0; b.state = 'air'; b.carrier = null; juke = null;
      emit('PITCH', { by: hm.id, to: tr.id, x: r2(hm.x), y: r2(hm.y), flight: r2(K.FL), trick: T.id });
      const pf = K.FOOL * clamp(1 - K.LVL * diffK, 0.4, 1.3) * Math.pow(K.AGAIN, T.again || 0); defs.concat(rushers).forEach(function (d) { const u = rng(), v = rng(); if (dist(d, hm) <= K.FOOL_R && u < pf) d.stun = Math.max(d.stun || 0, t + K.STUN + v * K.STUN_RND); });
    }
    if (T.phase !== 'pitch') return;
    const u = clamp((t - T.at) / T.fl, 0, 1); b.x = T.fx + (tr.x - T.fx) * u; b.y = T.fy + (tr.y - T.fy) * u; b.height = 1 + 1.2 * u * (1 - u); if (u < 1) return;
    let nd = 99, nr = null; defs.concat(rushers).forEach(function (d) { const q = dist(d, tr); if (q < nd) { nd = q; nr = d; } });
    T.phase = 'run'; T.hand = r2(t); b.state = 'carried'; b.carrier = tr.id; b.x = tr.x; b.y = tr.y;
    if (nr && rng() < K.LOSE + (nd <= K.LOSE_R ? K.LOSE_D : 0) && C.FUMBLES) { T.phase = 'lost'; emit('FUMBLE', { runner: tr.id, defender: nr.id }); b.state = 'dead'; return whistle('FUMBLE', nr, tr.x - LOS); }
    emit('HANDOFF', { runner: tr.id, x: r2(tr.x), y: r2(tr.y), trick: T.id });
  }
  function step1(dt) {
    if (ret) { retStep(dt); return; }      /* v1.53: an interception being returned */
    if (isRun) { stepRun(dt); return; }
    if (state.trick && !state.trick.done) { trickStep(dt); if (state.phase !== 'live') return; }
    if (state.pa && !state.pa.done) paStep(dt);
    if (state.ball.state === 'held') { qbStep(dt); if (state.phase !== 'live') return; }
    if (qbm.pend && state.t >= qbm.pumpT && !(state.pa && state.t < state.pa.free) && state.ball.state === 'held') { const a = qbm.pend; qbm.pend = null; act(a); }      /* v0.33: the throw held back by a pump */
    eyesStep(dt);
    updReceivers(dt); updRushers(dt); if (qbm.loose || PR) qbChase(dt); if (state.phase !== 'live') return; updDefenders(dt); rzClamp(); updBall(dt); if (state.trick && state.trick.id === 'hooklat' && state.phase === 'live') { hlStep(dt); if (state.phase !== 'live') return; }
    if (xCap < 1e8) state.players.forEach(function (p) { if (p.x > xCap) p.x = xCap; });
    if (state.phase !== 'live') return;
    if (carrier) updCarrier(dt);
    if (state.phase !== 'live') return;
    if (!PR && !thr && !qbm.loose && state.ball.state === 'held' && state.t >= tSack) doSack();      /* v0.38: with real protection there is no sack clock */      /* v0.33: out of the pocket there is no clock: the chase decides */
    else if (state.t >= C.MAX_PLAY_T) whistle(carrier ? (carrier === QB ? 'RUSH' : 'COMPLETE') : (state.ball.state === 'held' ? 'SACKED' : 'INCOMPLETE'), null, carrier ? carrier.x - LOS : (state.ball.state === 'held' ? QB.x - LOS : 0));
  }

  return {
    motionSpot: motionSpot, state: state, setup: function (so) { film.setup = JSON.parse(JSON.stringify(so || {})); hv = null; hw = null; const r = setup(so); viewState(); handView(); return r; }, step: step, film: function () { return film; },
    drainEvents: function () { const e = events; events = []; return e; },
    result: function () { return res; },
    strengths: function () { return teamStats; },
    /* read-only helpers for the lab / input layer (no rng, no state change) */
    info: {
      runRead: function () {      /* v0.85: the back's read (for the lab's AI and the bots; read-only, no rng): which lane to run. Lanes: the hole, a gap either side of it, and the cutback (back across the formation). Each is scored by how much room it will have when he gets there (every defender in front of him moved on by his speed for .5 s; a man still blocked counts as half as close), minus the cost of getting across. Before the line he picks a lane; past it he runs to daylight (the widest room ahead). Returns the steer {x, y} */
        const r = carrier; if (!r || !state.run || !runPl) return null;
        const RRd = (BD && BD.RUNREAD) || {}, hy = MID + runPl.hole[1], sg = Math.sign(runPl.hole[1]) || -1, past = r.x >= LOS + runPl.hole[0] + 1;
        const lanes = past ? [r.y - 6, r.y - 3, r.y, r.y + 3, r.y + 6] : [hy, hy + 3, hy - 3, hy - sg * 6, MID - runPl.hole[1] * 0.4];
        const ax = past ? r.x + 5 : Math.max(r.x + 2, LOS + runPl.hole[0] + 1);
        let best = null, bs = -1e9;
        lanes.forEach(function (y) { if (y < 2 || y > FW - 2) return; let m = 99;
          defs.concat(rushers).forEach(function (d) { if (d.x < r.x - 1.5) return; const px = d.x + (d.vx || 0) * 0.5, py = d.y + (d.vy || 0) * 0.5, q = Math.hypot(px - ax, py - y) * (d.mode === 'blocked' ? 2 : 1); m = Math.min(m, q); });
          const sc = m - (RRd.LANE_COST || 0.25) * Math.abs(y - r.y) - (past ? 0 : (RRd.LANE_HOLE || 0.15) * Math.abs(y - hy)); if (sc > bs) { bs = sc; best = y; } });
        if (best === null) return { x: 1, y: 0 };
        return { x: 1, y: clamp((best - r.y) / 2.5, -1, 1) * 0.9 };
      },
      lead: function (target, kind, pw) { const r = recs[target]; return r ? leadSpot(r, kind === 'bullet', pw) : null; },
      clamp: function (x, y, kind, margin, pw) { return clampSpot(x, y, kind === 'bullet', !!margin, pw); },
      ring: function (kind) { return ringR(QB.rt.acc, kind === 'bullet'); },
      flight: function (x, y, kind, pw) { const b = kind === 'bullet', d = dist(QB, { x: x, y: y }); return Math.max(C.MIN_FLIGHT, d / airSpeed(QB.rt.arm, b, floatF(x, b), pw, d)); },
      qb: function () { return { x: QB.x, y: QB.y }; },
    },
  };
}

/* ---- input.js ---- */
/* input.js - the ONLY file that knows what a button or key is. Turns them into ACTIONS (for the sim) and UI intents (for the lab).
   poll(ctx) -> { actions:[{t:"SNAP"}|{t:"THROW",target,kind}], ui:[{t:"CONCEPT",d}|{t:"DEFENSE",d}|{t:"RESET"}|{t:"SETTINGS"}|{t:"ANY"}|{t:"NAV",dx,dy}|{t:"PICK",i}|{t:"OK"}|{t:"KICK"}|{t:"PRACTICE"}|{t:"PBACK"}|{t:"LOADFILE"}|{t:"DEFTEAMS"}] }
   v0.8 (the game): ctx.screen is set (and ctx.phase = 'screen') while a game screen is up (the 4th-down box, the drive banner, halftime, final). On a screen PICK i = X / Y / B (keys 1 / 2 / 3) and OK = A (Enter / Space);
   before the snap KICK = Y (key F: the late field goal); on the start screen PRACTICE = Y (key P).
   v0.9 (the run): before the snap RUN = pad X / key X (A / Space is still the pass snap). ctx.run is set while a run play is live: then the left stick (aimStick setting) or the ARROW keys STEER (a field direction,
   through ctx.aimDir so it follows the camera) and JUKE = pad A or RT / key Space or J; the throw schemes are not used on a run.
   v0.12 (the call sheet): ctx.sheet is set while it is up; pad / keys then give NAV{dx,dy,ok}, STAB{d} (LB / RB, Q / E) and SBACK (B / Escape / C). Before the snap pad B / key C = CALLSHEET.
   v0.11 (the pick screen): ctx.pick is set while it is up; keys / pad then give NAV{dx,dy,ok} (pad A = ok), PBACK (Backspace / pad B), LOADFILE (L / pad X), DEFTEAMS (D / pad Y).
   v0.16 / v0.17 (the cameras): the ISO view flips corner with key Z or a press of the right stick (R3) (UI CORNER). In the FREE view (ctx.freeView) poll() also returns out.cam = { orbX, orbY, panX, panY, wheel (canvas pixels / wheel units),
   yawRate, pitchRate (degrees per second), zoomRate (-1 in .. +1 out), mod (the pad camera modifier LT is held) } and UI CAM {c:'reset'|'follow'|'follow_on'|'preset', i}. Mouse: left-drag orbits, wheel zooms, right-drag pans, double click = FOLLOW.
   Keys: I J K L orbit, U O zoom, H FOLLOW / FIXED, R reset (Shift+R is still RESET PLAY), 7 8 9 presets. Pad: HOLD LT = camera mode: the RIGHT stick orbits, D-pad up / down zoom, no other button starts anything (a button already held still finishes),
   and the right stick is NOT the aim stick while LT is held; R3 resets. Everything in the cameras is "the picture follows the input": right = the scene turns right, down = the camera rises, up / U / wheel up = closer.
   ctx = { phase: 'pre'|'live'|'dead'|'start', settingsOpen: bool, settings: {...}, now: seconds } */

/* throw schemes are pluggable objects: onPress / onRelease / onStick / onFire return actions (arrays).
   ctx given to them: { phase, settings, now, dt, rt (right trigger 0..1), world } where world is a read-only view of the play the lab builds from sim.info:
   world.los, world.qb() -> {x,y}, world.lead(target, kind) -> auto-lead spot, world.clamp(x, y, kind, margin) -> spot inside field and QB range,
   world.ring(kind) -> catch ring radius, world.flight(x, y, kind) -> seconds.  view(now, ctx) -> what the renderer should draw for this scheme (or null).
   Scheme 1 = face buttons (tap bullet, hold lob). Scheme 2 = free aim (stick moves a ring). Scheme 3 = hybrid (button locks, stick adjusts, release throws). */
/* v0.28: scheme 1, lob or bullet. LOB BY = RT: hold RT when you let go of the receiver's button = lob, no RT = bullet. LOB BY = HOLD: the old rule (hold the button the lob hold time = lob). */
function s1Lob(ctx, dur) { return ctx.settings.lobBy === 'HOLD' ? dur >= ctx.settings.holdTime : (ctx.rt || 0) > PC_AIM.TRIGGER_LOB; }
/* v0.35 HOLD TO POWER: how long the receiver's button was held, 0..1 (CFG.QBM.POW_T); only when SETTINGS > HOLD TO POWER is ON */
function holdPow(ctx, dur) { if (!ctx.settings.holdPower) return undefined; const T = CFG.QBM.POW_T; return Math.max(0, Math.min(1, (dur - T[0]) / T[1])); }
function makeScheme1() {
  const held = {}, pump = {}; let pend = null; /* held: target -> press time; pend: a quick tap that waits for a second tap (v0.33 pump fake) */
  function fire(p) { return [{ t: 'THROW', target: p.target, kind: p.kind, power: p.power }]; }
  return {
    num: 1,
    name: '1: face buttons pick the receiver: button = bullet, RT + button = lob, double-tap = pump fake (LOB BY = HOLD: tap = bullet, hold = lob)',
    onPress: function (target, now, ctx) {
      if (ctx.phase !== 'live') return [];
      if (pend && pend.target === target && now - pend.t < PC_AIM.DBL_TAP) { pend = null; pump[target] = true; return [{ t: 'PUMP', target: target }]; }      /* v0.33: the second tap = pump fake */
      const out = pend ? fire(pend) : []; pend = null;      /* another receiver pressed: the waiting tap throws now */
      held[target] = now; out.push({ t: 'LOOK', target: target }); return out;
    },
    onRelease: function (target, now, ctx) {
      if (pump[target]) { delete pump[target]; delete held[target]; return []; }      /* the pump's own release: nothing (his eyes stay on that receiver) */
      if (held[target] === undefined) return [];       /* press began outside live play (e.g. the A that snapped) */
      const dur = now - held[target]; delete held[target];
      if (ctx.phase !== 'live') return [];
      const kind = s1Lob(ctx, dur) ? 'lob' : 'bullet';      /* v0.28: LOB BY = RT (default): RT held = lob, else a bullet; LOB BY = HOLD: the old tap = bullet, hold = lob */
      if (dur < PC_AIM.TAP_MAX) { pend = { target: target, t: now, kind: kind, power: holdPow(ctx, dur) }; return []; }      /* v0.33: a quick tap waits DBL_TAP for a second tap */
      return [{ t: 'THROW', target: target, kind: kind, power: holdPow(ctx, dur) }];
    },
    tick: function (now, ctx) { if (pend && (now - pend.t >= PC_AIM.DBL_TAP || ctx.phase !== 'live')) { const p = pend; pend = null; return ctx.phase === 'live' ? fire(p) : []; } return []; },
    onStick: function () { return []; },
    onFire: function () { return []; },
    view: function () { return null; },
    holding: function (now, ctx) { /* for drawing: which target is held and whether it has become a lob */
      for (const k in held) { const lob = s1Lob(ctx, now - held[k]); return { target: +k, lob: lob, bullet: !lob, t: now - held[k], power: holdPow(ctx, now - held[k]) }; }      /* v0.28: the tag shows LOB or BULLET */
      return null;
    },
    reset: function () { for (const k in held) delete held[k]; for (const k in pump) delete pump[k]; pend = null; },
  };
}

/* the ring spot after the gentle pull toward the nearest receiver's predicted catch spot (AIM ASSIST, scheme 2) */
function assistSpot(spot, kind, ctx) {
  const A = ctx.settings.aimAssist, w = ctx.world; let x = spot.x, y = spot.y;
  if (A > 0) {
    let bd = 1e9, bs = null;
    for (let i = 0; i < 5; i++) { const q = w.lead(i, kind); if (!q) continue; const d = Math.hypot(q.x - spot.x, q.y - spot.y); if (d < bd) { bd = d; bs = q; } }
    if (bs && bd < A) { const k = PC_AIM.ASSIST_PULL * (1 - bd / A); x += (bs.x - spot.x) * k; y += (bs.y - spot.y) * k; }
  }
  return w.clamp(x, y, kind, true);
}
function ringPair(world, kind, x, y, active) { const p = world.clamp(x, y, kind, true); return { x: p.x, y: p.y, r: world.ring(kind), kind: kind, active: active }; }

/* SCHEME 2: FREE AIM. CURSOR model: the left stick sets the SPEED of the aim ring (PC_AIM.CURSOR_SPEED x settings.aimSens yd/s at full stick), it stays where you leave it.
   Throw with RT or A: tap = bullet, hold longer than the lob hold time and release = lob. */
function makeScheme2() {
  let cur = null, fire = null;   /* cur = {x,y} raw ring spot; fire = {src, t0} while a throw button is down */
  function kindNow(now, ctx) { return fire && now - fire.t0 >= ctx.settings.holdTime ? 'lob' : 'bullet'; }
  function assisted(kind, ctx) { return assistSpot(cur, kind, ctx); }
  return {
    num: 2,
    name: '2: free aim - left stick moves the ring, RT or A throws (tap = bullet, hold = lob)',
    onPress: function () { return []; },
    onRelease: function () { return []; },
    onStick: function (sx, sy, ctx) {
      if (ctx.phase !== 'live') return [];
      const w = ctx.world;
      if (!cur) { const q = w.qb(); cur = { x: w.los - PC_AIM.START_BACK, y: q.y }; }
      const p = w.clamp(cur.x + sx * PC_AIM.CURSOR_SPEED * ctx.settings.aimSens * ctx.dt, cur.y + sy * PC_AIM.CURSOR_SPEED * ctx.settings.aimSens * ctx.dt, 'lob', true);
      cur.x = p.x; cur.y = p.y; return [];
    },
    onFire: function (src, down, now, ctx) {
      if (ctx.phase !== 'live' || !cur) { if (!down && fire && fire.src === src) fire = null; return []; }
      if (down) { if (!fire) fire = { src: src, t0: now }; return []; }
      if (!fire || fire.src !== src) return [];
      const kind = kindNow(now, ctx), p = assisted(kind, ctx); fire = null;
      return [{ t: 'THROW_AT', x: p.x, y: p.y, kind: kind, scheme: 2 }];
    },
    view: function (now, ctx) {
      if (!cur || ctx.phase !== 'live') return null;
      const w = ctx.world, kn = kindNow(now, ctx), q = w.qb(), pb = assisted('bullet', ctx), pl = assisted('lob', ctx);
      const act = kn === 'bullet' ? pb : pl;
      return { rings: [{ x: pl.x, y: pl.y, r: w.ring('lob'), kind: 'lob', active: kn === 'lob' }, { x: pb.x, y: pb.y, r: w.ring('bullet'), kind: 'bullet', active: kn === 'bullet' }],
        from: q, to: act, label: 'BULLET ' + w.flight(pb.x, pb.y, 'bullet').toFixed(2) + 's   LOB ' + w.flight(pl.x, pl.y, 'lob').toFixed(2) + 's' };
    },
    holding: function () { return null; },
    reset: function () { cur = null; fire = null; },
  };
}

/* SCHEME 3: HYBRID. A face button LOCKS the receiver (ring on his auto-lead spot); while it is held the left stick shifts the aim point
   (stick position = offset from the auto-lead, full stick = settings.hybridMax yards); RELEASE throws THROW_AT to that spot.
   RT pulled past half at release = LOB, otherwise BULLET. Stick untouched = exactly the spot scheme 1 would throw to. */
function makeScheme3() {
  let order = [], sx = 0, sy = 0, tx = 0, ty = 0, fresh = false, lastT = null, pend = null; const pt = {}, pump = {};     /* order = held targets, last = the locked one; v0.33: pt = press times, pend = a quick tap waiting for a second tap, pump = a held second tap */
  function kindOf(ctx) { return ctx.rt > PC_AIM.TRIGGER_LOB ? 'lob' : 'bullet'; }
  function fire(p, ctx) { const osx = sx, osy = sy; sx = p.sx || 0; sy = p.sy || 0; const q = spot(p.target, p.kind, ctx, p.power); sx = osx; sy = osy; return q ? [{ t: 'THROW_AT', x: q.x, y: q.y, kind: p.kind, scheme: 3, power: p.power, to: p.target }] : []; }
  function spot(target, kind, ctx, pw) {
    const s = ctx.world.lead(target, kind, pw); if (!s) return null;
    let ox = sx * ctx.settings.hybridMax, oy = sy * ctx.settings.hybridMax; const m = Math.hypot(ox, oy);
    if (m > ctx.settings.hybridMax) { ox *= ctx.settings.hybridMax / m; oy *= ctx.settings.hybridMax / m; }
    return { x: s.x + ox, y: s.y + oy };
  }
  return {
    num: 3,
    name: '3: hybrid - hold a button to lock the receiver, LT + left stick shifts the aim, release throws (RT held = lob), double-tap = pump fake; left stick moves the QB',
    onPress: function (target, now, ctx) {
      if (ctx.phase !== 'live') return [];
      if (pend && pend.target === target && now - pend.t < PC_AIM.DBL_TAP) { pend = null; pump[target] = true; return [{ t: 'PUMP', target: target }]; }      /* v0.33: the second tap = pump fake */
      const out = pend ? fire(pend, ctx) : []; pend = null;
      order = order.filter(function (t) { return t !== target; }); order.push(target); pt[target] = now; sx = 0; sy = 0; tx = 0; ty = 0;      /* a new lock starts with no adjustment */
      out.push({ t: 'LOOK', target: target }); return out;
    },
    onRelease: function (target, now, ctx) {
      if (pump[target]) { delete pump[target]; order = order.filter(function (t) { return t !== target; }); return []; }      /* the pump's own release: nothing (his eyes stay on that receiver) */
      const i = order.indexOf(target); if (i < 0) return [];
      const was = order[order.length - 1] === target; order.splice(i, 1);
      if (!was || ctx.phase !== 'live') return [];
      const kind = kindOf(ctx);
      const pw = holdPow(ctx, now - (pt[target] || now));
      if (now - (pt[target] || 0) < PC_AIM.TAP_MAX) { pend = { target: target, t: now, kind: kind, sx: sx, sy: sy, power: pw }; return []; }      /* v0.33: a quick tap waits DBL_TAP for a second tap */
      const p = spot(target, kind, ctx, pw); if (!p) return [];
      return [{ t: 'THROW_AT', x: p.x, y: p.y, kind: kind, scheme: 3, power: pw, to: target }];
    },
    tick: function (now, ctx) {
      const dt = lastT === null ? 0 : Math.max(0, Math.min(0.1, now - lastT)); lastT = now;      /* v0.39: the aim eases toward where the stick points (PC_AIM.HYB_RATE of full stick a second), so it is not twitchy */
      if (fresh) { const dx = tx - sx, dy = ty - sy, d = Math.hypot(dx, dy), mv = PC_AIM.HYB_RATE * dt; if (d <= mv) { sx = tx; sy = ty; } else { sx += dx / d * mv; sy += dy / d * mv; } }
      fresh = false;
      if (pend && (now - pend.t >= PC_AIM.DBL_TAP || ctx.phase !== 'live')) { const p = pend; pend = null; return ctx.phase === 'live' ? fire(p, ctx) : []; } return []; },
    onStick: function (x, y) { tx = x; ty = y; fresh = true; return []; },      /* v0.39: eased in tick; v0.33: the input layer only sends the stick here while LT is held */
    onFire: function () { return []; },
    view: function (now, ctx) {
      if (!order.length || ctx.phase !== 'live') return null;
      const w = ctx.world, t = order[order.length - 1], kind = kindOf(ctx), pw = holdPow(ctx, now - (pt[t] || now)), p0 = spot(t, kind, ctx, pw); if (!p0) return null;
      const p = w.clamp(p0.x, p0.y, kind, true, pw), q = w.qb();
      return { rings: [{ x: p.x, y: p.y, r: w.ring(kind), kind: kind, active: true }], from: q, to: p,
        label: (kind === 'lob' ? 'LOB ' : 'BULLET ') + w.flight(p.x, p.y, kind, pw).toFixed(2) + 's' };
    },
    holding: function (now, ctx) { if (!order.length) return null; const t = order[order.length - 1]; return { target: t, lob: kindOf(ctx) === 'lob', bullet: kindOf(ctx) !== 'lob', t: now - (pt[t] || now), power: holdPow(ctx, now - (pt[t] || now)) }; },
    reset: function () { order = []; sx = 0; sy = 0; tx = 0; ty = 0; fresh = false; pend = null; for (const k in pump) delete pump[k]; },
  };
}

/* ---- gamepad mapping: logical control name -> source. source = {k:'b',i} button | {k:'a',i,d,b} axis past neutral b in direction d | {k:'v',i,v} hat axis at value v ---- */

const PAD_LOGICAL = ['A', 'B', 'X', 'Y', 'RB', 'LB', 'RT', 'START', 'BACK', 'LEFT', 'RIGHT', 'UP', 'DOWN', 'LT', 'R3'];   /* v0.16: LT and R3 are the camera buttons (ISO corner flip, later the FREE camera) */
const PAD_TARGET_NAMES = ['X', 'Y', 'B', 'A', 'RB'];   /* target 0..4 = WR1, WR2, WR3, TE, RB */
const PAD_STEPS = [
  { n: 'A', label: 'SNAP / TE  (the A button)' }, { n: 'X', label: 'WR1  (the X button)' }, { n: 'Y', label: 'WR2  (the Y button)' },
  { n: 'B', label: 'WR3  (the B button; before the snap it opens the call sheet)' }, { n: 'RB', label: 'RB TARGET  (the RB button)' }, { n: 'START', label: 'START  (settings)' },
  { n: 'BACK', label: 'BACK  (reset play)' }, { n: 'LB', label: 'LEFT BUMPER  (change throw scheme)' }, { n: 'RT', label: 'RIGHT TRIGGER  (throw, schemes 2 and 3)', dpad: true }, { n: 'LEFT', label: 'D-PAD LEFT', dpad: true }, { n: 'RIGHT', label: 'D-PAD RIGHT', dpad: true },
  { n: 'UP', label: 'D-PAD UP', dpad: true }, { n: 'DOWN', label: 'D-PAD DOWN', dpad: true },
  { n: 'LT', label: 'LEFT TRIGGER  (camera modifier, FREE view)', dpad: true }, { n: 'R3', label: 'RIGHT STICK PRESS  (flip ISO corner / reset FREE camera)' },
];
function standardMap() { const m = {}; PAD_LOGICAL.forEach(function (n) { m[n] = { k: 'b', i: INPUT_MAP.pad[n] }; }); return m; }
function srcDown(pad, s) {
  if (s.k === 'b') { const b = pad.buttons[s.i]; return !!b && (b.pressed || b.value > 0.6); }
  const v = pad.axes[s.i]; if (v === undefined) return false;
  if (s.k === 'a') return (v - s.b) * s.d > 0.6;
  return Math.abs(v - s.v) < 0.12;
}
/* 0..1 how far a mapped control is pushed (a trigger's analogue value); buttons without an analogue value give 0 or 1 */
function srcValue(pad, s) {
  if (s.k === 'b') { const b = pad.buttons[s.i]; return !b ? 0 : (b.value > 0 ? b.value : (b.pressed ? 1 : 0)); }
  const v = pad.axes[s.i]; if (v === undefined) return 0;
  if (s.k === 'a') return Math.max(0, Math.min(1, (v - s.b) * s.d / (Math.abs(1 - s.b * s.d) || 1)));
  return Math.abs(v - s.v) < 0.12 ? 1 : 0;
}
function srcKey(s) { return s.k + s.i + (s.k === 'a' ? (s.d > 0 ? '+' : '-') : s.k === 'v' ? '@' + s.v.toFixed(2) : ''); }
function srcText(s) { return s.k === 'b' ? 'button ' + s.i : s.k === 'a' ? 'axis ' + s.i + (s.d > 0 ? ' +' : ' -') : 'hat axis ' + s.i + ' = ' + s.v.toFixed(2); }
function loadPadMaps() { try { return JSON.parse(localStorage.getItem(PADMAP_KEY)) || {}; } catch (e) { return {}; } }
function savePadMaps(m) { try { localStorage.setItem(PADMAP_KEY, JSON.stringify(m)); } catch (e) {} }

function createInput() {
  const schemes = { 1: makeScheme1(), 2: makeScheme2(), 3: makeScheme3() };
  let curScheme = schemes[1];
  const st = { padName: null, mode: 'key', prevName: {}, curName: {}, rawPrev: {}, pin: (function () { try { return localStorage.getItem(PADPICK_KEY) || null; } catch (e) { return null; } })(), axBase: {}, lastPress: {}, keyQ: [], maps: loadPadMaps(), remap: null, pad: null, val: {}, held: {}};
  function hub() { const h = typeof globalThis !== 'undefined' ? globalThis.PPPAD : null; return h && typeof h.read === 'function' ? h : null; }      /* v2.10 (#596): the game's padhub.js: one controller for the whole game, already translated */
  function pads() {
    const h = hub(); if (h) { const p = h.read(); return p ? [p] : []; }
    const l = (typeof navigator !== 'undefined' && navigator.getGamepads) ? navigator.getGamepads() : [], o = [];
    for (let i = 0; i < l.length; i++) if (l[i] && l[i].connected) o.push(l[i]);
    return o;
  }
  function rawKeys(p) {   /* every raw button / moved axis, whatever the layout */
    const o = {}, base = st.axBase[p.index] || (st.axBase[p.index] = Array.prototype.slice.call(p.axes));
    for (let i = 0; i < p.buttons.length; i++) { const b = p.buttons[i]; if (b.pressed || b.value > 0.6) o['b' + i] = 1; }
    for (let i = 0; i < p.axes.length; i++) if (Math.abs(p.axes[i] - base[i]) > 0.5) o['a' + i] = 1;
    return o;
  }
  function isJunk(id) { return /keychron|keyboard|mouse|trackpad|touchpad|touch pad/i.test(id || ''); }
  function pinPad(id) { st.pin = id; try { if (id) localStorage.setItem(PADPICK_KEY, id); else localStorage.removeItem(PADPICK_KEY); } catch (e) {} }
  function pick(now) {    /* state is tracked PER PAD (by getGamepads index); the pad with the most recent press wins; keyboard-like pads only as a last resort; a pinned pad (by id) beats both */
    const L = pads(); if (!L.length) return null;
    const fresh = {};
    L.forEach(function (p) {
      const k = rawKeys(p), prev = st.rawPrev[p.index] || {}; let nw = false;
      for (const x in k) if (!prev[x]) nw = true;
      st.rawPrev[p.index] = k; fresh[p.index] = nw; if (nw) st.lastPress[p.index] = now;
      const map = mapOf(p), cur = {}; PAD_LOGICAL.forEach(function (n) { cur[n] = srcDown(p, map[n]); }); st.val[p.index] = { RT: srcValue(p, map.RT) };
      st.prevName[p.index] = st.curName[p.index] || {}; st.curName[p.index] = cur;
    });
    let pool = L.filter(function (p) { return !isJunk(p.id); }); if (!pool.length) pool = L;
    let best = null;
    if (st.remap) best = L.filter(function (p) { return p.index === st.remap.index; })[0] || null;
    if (!best && st.pin && !hub()) { const pp = L.filter(function (p) { return p.id === st.pin; }); if (pp.length) pool = pp; }
    if (!best) { let bt = -1; best = pool[0]; pool.forEach(function (p) { const t = st.lastPress[p.index] === undefined ? -1 : st.lastPress[p.index]; if (t > bt) { bt = t; best = p; } }); }
    return { pad: best, fresh: fresh[best.index], freshAll: L.filter(function (p) { return fresh[p.index]; }) };
  }
  function mapOf(pad) { return !hub() && st.maps[pad.id] ? Object.assign(standardMap(), st.maps[pad.id]) : standardMap(); }
  function idle(pad, R) {
    for (let i = 0; i < pad.buttons.length; i++) { const b = pad.buttons[i]; if (b.pressed || b.value > 0.6) return false; }
    for (let i = 0; i < pad.axes.length; i++) if (Math.abs(pad.axes[i] - R.base[i]) > 0.3) return false;
    return true;
  }
  function detect(pad, R, dpad) {
    for (let i = 0; i < pad.buttons.length; i++) { const b = pad.buttons[i]; if (b.pressed || b.value > 0.6) return { k: 'b', i: i }; }
    if (dpad) for (let i = 0; i < pad.axes.length; i++) {
      const v = pad.axes[i], nb = R.base[i];
      if (Math.abs(v - nb) > 0.5) return Math.abs(nb) > 1.05 ? { k: 'v', i: i, v: v } : { k: 'a', i: i, d: v > nb ? 1 : -1, b: nb };
    }
    return null;
  }
  function advance(out) {
    const R = st.remap; R.i++; R.wait = true;
    if (R.i >= PAD_STEPS.length) { st.maps[R.padId] = R.map; savePadMaps(st.maps); st.remap = null; out.ui.push({ t: 'REMAP_END', ok: true }); }
  }
  function remapStep(pad, out) {
    const R = st.remap;
    if (R.wait) { if (idle(pad, R)) R.wait = false; return; }
    const step = PAD_STEPS[R.i], s = detect(pad, R, step.dpad); if (!s) return;
    const key = srcKey(s);
    for (const n in R.map) if (srcKey(R.map[n]) === key) { R.msg = 'ALREADY USED FOR ' + n + ' - PRESS ANOTHER'; R.wait = true; return; }
    R.map[step.n] = s; R.msg = ''; advance(out);
  }
  /* v0.17: the mouse for the FREE camera. Events only collect here; poll() hands them over when ctx.freeView is set and drops them otherwise. */
  const mouse = { down: -1, lx: 0, ly: 0, orbX: 0, orbY: 0, panX: 0, panY: 0, wheel: 0, dbl: 0 };
  if (typeof window !== 'undefined' && typeof document !== 'undefined' && document.getElementById('cv')) {
    const cvEl = document.getElementById('cv'), k = function () { const r = cvEl.getBoundingClientRect(); return r.width ? cvEl.width / r.width : 1; };
    cvEl.addEventListener('mousedown', function (e) { mouse.down = e.button; mouse.lx = e.clientX; mouse.ly = e.clientY; });
    window.addEventListener('mousemove', function (e) {
      if (mouse.down !== 0 && mouse.down !== 2) return; const kk = k(), dx = (e.clientX - mouse.lx) * kk, dy = (e.clientY - mouse.ly) * kk; mouse.lx = e.clientX; mouse.ly = e.clientY;
      if (mouse.down === 0) { mouse.orbX += dx; mouse.orbY += dy; } else { mouse.panX += dx; mouse.panY += dy; }
    });
    window.addEventListener('mouseup', function () { mouse.down = -1; });
    cvEl.addEventListener('wheel', function (e) { mouse.wheel += e.deltaY * (e.deltaMode === 1 ? 33 : 1); e.preventDefault(); }, { passive: false });
    cvEl.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    cvEl.addEventListener('dblclick', function () { mouse.dbl++; });
  }
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', function (e) { st.held[e.key] = true; if (e.repeat) return; st.keyQ.push({ key: e.key, down: true, shift: e.shiftKey }); if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].indexOf(e.key) >= 0) e.preventDefault(); });
    window.addEventListener('blur', function () { st.held = {}; });      /* v2.21: a key let go in another window never tells us */
    window.addEventListener('keyup', function (e) { st.held[e.key] = false; st.keyQ.push({ key: e.key, down: false, shift: e.shiftKey }); });
  }
  function dz(v, z) { return Math.abs(v) < z ? 0 : v; }
  function poll(ctx) {
    const out = { actions: [], ui: [] }, now = ctx.now, cm = { orbX: 0, orbY: 0, panX: 0, panY: 0, wheel: 0, yawRate: 0, pitchRate: 0, zoomRate: 0, mod: false };
    out.cam = cm;
    /* the scheme in use: the saved setting with a controller, scheme 1 with the keyboard (schemes 2 and 3 are controller only) */
    const want = st.mode === 'pad' ? (schemes[ctx.settings.scheme] || schemes[1]) : schemes[1];
    if (want !== curScheme) { curScheme.reset(); curScheme = want; }
    out.scheme = curScheme;
    /* ---- keyboard ---- */
    const q = st.keyQ; st.keyQ = [];
    q.forEach(function (e) {
      if (!e.down) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (st.remap) { if (k === 'Escape') { st.remap = null; out.ui.push({ t: 'REMAP_END', ok: false }); } else if (k === ' ' || k === 'Enter') { st.remap.msg = ''; advance(out); } return; }
      if (k === 't') { out.ui.push({ t: 'TEST' }); return; }
      if (ctx.view === 'test') {
        if (k === 'Escape') out.ui.push({ t: 'TEST' });
        else if (k === 'u') pinPad(null);
        else if (/^[0-9]$/.test(k)) { const pp = pads().filter(function (p) { return p.index === +k; })[0]; if (pp) pinPad(pp.id); }
        return;
      }
      if (ctx.phase === 'start' && k === 'p') { out.ui.push({ t: 'PRACTICE' }); if (st.mode !== 'pad') st.mode = 'key'; return; }
      out.ui.push({ t: 'ANY', src: 'key' });
      if (st.mode !== 'pad') st.mode = 'key';
      if (ctx.settingsOpen) {
        if (k === INPUT_MAP.keySettings) out.ui.push({ t: 'SETTINGS' });
        else out.ui.push({ t: 'NAV', ok: k === 'Enter', dx: k === INPUT_MAP.keyRight ? 1 : k === INPUT_MAP.keyLeft ? -1 : 0, dy: k === INPUT_MAP.keyDown ? 1 : k === INPUT_MAP.keyUp ? -1 : 0, tab: k === 'q' || k === 'Q' || k === 'PageUp' ? -1 : k === 'e' || k === 'E' || k === 'PageDown' ? 1 : 0 });      /* v0.47: Q / E or PAGE UP / DOWN change the settings page */
        return;
      }
      if (ctx.sheet || ctx.dcall) {      /* v0.12: the call sheet (v0.13 also the defense pick screen): arrows move, Enter / Space picks, Q / E (or left / right on the tab row) change the tab, Escape or C closes without changing */
        if (k === 'Escape' || k === 'c' || k === 'Backspace') out.ui.push({ t: 'SBACK' }); else if (k === 'q') out.ui.push({ t: 'STAB', d: -1 }); else if (k === 'e') out.ui.push({ t: 'STAB', d: 1 });
        else out.ui.push({ t: 'NAV', ok: k === 'Enter' || k === ' ', dx: k === INPUT_MAP.keyRight ? 1 : k === INPUT_MAP.keyLeft ? -1 : 0, dy: k === INPUT_MAP.keyDown ? 1 : k === INPUT_MAP.keyUp ? -1 : 0 });
      }
      else if (k === INPUT_MAP.keySettings) out.ui.push({ t: 'SETTINGS' });
      else if (ctx.pick) {      /* v0.11: the team / game pick screen: arrows move and change, Enter or Space = go, L = load a league file, D = default teams, Backspace = back */
        if (k === 'Backspace') out.ui.push({ t: 'PBACK' }); else if (k === 'l') out.ui.push({ t: 'LOADFILE' }); else if (k === 'd') out.ui.push({ t: 'DEFTEAMS' });
        else out.ui.push({ t: 'NAV', ok: k === 'Enter' || k === ' ', dx: k === INPUT_MAP.keyRight ? 1 : k === INPUT_MAP.keyLeft ? -1 : 0, dy: k === INPUT_MAP.keyDown ? 1 : k === INPUT_MAP.keyUp ? -1 : 0 });
      }
      else if (ctx.screen) { if (k === '1' || k === '2' || k === '3') out.ui.push({ t: 'PICK', i: +k - 1 }); else if (k === 'Enter' || k === INPUT_MAP.keySnap) out.ui.push({ t: 'OK' }); else if (k === 'v') out.ui.push({ t: 'VIEW' }); }
      else if (k === 'z' && ctx.settings.camView === 'iso') out.ui.push({ t: 'CORNER' });      /* v0.16: ISO: Z flips the corner */
      else if (ctx.freeView && (k === 'h' || k === '7' || k === '8' || k === '9' || (k === 'r' && !e.shift))) out.ui.push({ t: 'CAM', c: k === 'h' ? 'follow' : k === 'r' ? 'reset' : 'preset', i: k === 'h' || k === 'r' ? 0 : +k - 7 });      /* v0.17: FREE: H, R and 7 8 9 (Shift+R is still RESET PLAY) */
      else if (ctx.freeView && 'ijkluo'.indexOf(k) >= 0) { /* held keys are read after the key queue: I J K L orbit, U O zoom (J no longer jukes in this view; SPACE does) */ }
      else if (k === 'g') out.ui.push({ t: 'TAKEOVER' });      /* v0.19: AI OFFENSE: take over / give back (the lab turns a pad BACK press into the same thing while the AI is on) */
      else if (ctx.defense && ctx.phase === 'pre' && k === 'p') out.ui.push({ t: 'SPY' });      /* v1.04: PLAY DEFENSE: a QB spy on / off */
      else if (ctx.defense && ctx.phase === 'pre' && (k === 'q' || k === 'e')) out.ui.push({ t: 'DPICK', d: k === 'q' ? -1 : 1 });      /* v1.03 PLAY DEFENSE: change your man */
      else if (ctx.defense && ctx.phase === 'live' && k === INPUT_MAP.keySnap) out.actions.push({ t: 'DSWITCH' });      /* v1.03: jump to the man nearest the ball */
      else if (k === INPUT_MAP.keyReset) out.ui.push({ t: 'RESET' });
      else if (k === 'f' && ctx.phase === 'pre') out.ui.push({ t: 'KICK' });
      else if (k === 'x' && ctx.phase === 'pre') out.ui.push({ t: 'RUN' });
      else if (k === 'c' && ctx.phase === 'pre') out.ui.push({ t: 'CALLSHEET' });
      else if ((k === INPUT_MAP.keySnap || k === 'j') && ctx.phase === 'live' && ctx.run) out.actions.push({ t: 'JUKE' });
      else if (ctx.moves && ctx.phase === 'live' && ctx.run && (k === 'q' || k === 'e')) out.actions.push({ t: 'JUKE', move: k === 'q' ? 'spin' : 'stiff', hole: k === 'q' ? 'L' : 'R' });      /* v1.93 (#476, FUN): ctx.moves = state.moves; ctx.air = the ball is in the air */
      else if (ctx.moves && ctx.air && ctx.phase === 'live' && (k === INPUT_MAP.keySnap || k === 'j')) out.actions.push({ t: 'GRAB' });
      else if (k === 'm' || k === 'M') out.ui.push({ t: 'FILM', note: true });
      else if (k === 'w' || k === 'W') out.ui.push({ t: 'WHY' });      /* v0.62: the WHY overlay on / off */      /* v0.62: SAVE PLAY with a note (and the first pick of the film folder) */
      else if (k === 'v') out.ui.push({ t: 'VIEW' });
      else if (k === INPUT_MAP.keySnap) { if (ctx.phase === 'pre') out.actions.push({ t: 'SNAP' }); }
      else if (!ctx.defense && (INPUT_MAP.keyTargets.indexOf(e.key) >= 0 || INPUT_MAP.keyTargets.indexOf(k) >= 0 || (e.shift && '!@#$%'.indexOf(e.key) >= 0))) {
        let i = INPUT_MAP.keyTargets.indexOf(k); if (i < 0) i = '!@#$%'.indexOf(e.key);
        if (ctx.phase === 'live') out.actions.push({ t: 'THROW', target: i, kind: e.shift ? 'lob' : 'bullet' });
        else if (ctx.phase === 'pre' && !e.shift) out.actions.push({ t: 'HOT', i: i });      /* v1.39: before the snap, a receiver's number changes his route (a hot route; SIM) */
      } else if (ctx.phase === 'pre' && !(ctx.defense && e.shift)) {      /* v1.05: in PLAY DEFENSE, SHIFT + arrows move your man instead */
        if (k === INPUT_MAP.keyLeft) out.ui.push({ t: 'CONCEPT', d: -1 });
        else if (k === INPUT_MAP.keyRight) out.ui.push({ t: 'CONCEPT', d: 1 });
        else if (k === INPUT_MAP.keyUp) out.ui.push({ t: 'DEFENSE', d: -1 });
        else if (k === INPUT_MAP.keyDown) out.ui.push({ t: 'DEFENSE', d: 1 });
      }
    });
    /* ---- gamepad ---- */
    let padSteer = null, padMove = null, padDef = null; const padIdle = function () { return st.mode === 'pad' ? { x: 0, y: 0 } : null; };      /* v2.21 (owner, Dec 29: 'qb is still just running backwards by default'): with a controller in hand its stick alone moves the man. Before, a resting stick fell back to the arrow keys, and an arrow pressed before the snap and let go during the play stayed held for good (the game keeps that key-up to itself): every play began with a full push */
    const P = pick(now), pad = P && P.pad; st.pad = pad || null;
    if (pad) {
      st.padName = pad.id;
      const cur = st.curName[pad.index], prev = st.prevName[pad.index] || {};
      if (st.remap) { remapStep(pad, out); return out; }
      if (ctx.view === 'test') { const f = P.freshAll.filter(function (p) { return !isJunk(p.id); })[0]; if (f && f.id !== st.pin) pinPad(f.id); }   /* a button on a pad, in the test view, picks it */
      if (P.fresh) { st.mode = 'pad'; const w2 = schemes[ctx.settings.scheme] || schemes[1]; if (w2 !== curScheme) { curScheme.reset(); curScheme = w2; out.scheme = w2; }      /* v2.10: the controller's first press already counts in its own throw style */ if (ctx.view !== 'test') out.ui.push({ t: 'ANY', src: 'pad' }); }
      if (ctx.view === 'test') return out;
      const modOn = !!(ctx.freeView && cur.LT && !ctx.settingsOpen);      /* v0.17: LT held in the FREE view = camera mode */
      const pressed = n => !modOn && cur[n] && !prev[n], released = n => !cur[n] && prev[n];
      if (ctx.settingsOpen) {
        if (pressed('START') || pressed('B')) out.ui.push({ t: 'SETTINGS' });
        const dx = pressed('RIGHT') ? 1 : pressed('LEFT') ? -1 : 0, dy = pressed('DOWN') ? 1 : pressed('UP') ? -1 : 0;
        if (dx || dy || pressed('A')) out.ui.push({ t: 'NAV', dx: dx, dy: dy, ok: pressed('A') });
        if (pressed('LB')) out.ui.push({ t: 'NAV', dx: 0, dy: 0, ok: false, tab: -1 }); if (pressed('RB')) out.ui.push({ t: 'NAV', dx: 0, dy: 0, ok: false, tab: 1 });      /* v0.47: LB / RB change the settings page */
      } else {
        if (pressed('START')) out.ui.push({ t: 'SETTINGS' });
        if (ctx.sheet || ctx.dcall) {      /* v0.12: the call sheet (v0.13: also the defense pick screen): D-pad or left stick moves (one step per push), A picks, B closes, LB / RB change the tab */
          let dx = pressed('RIGHT') ? 1 : pressed('LEFT') ? -1 : 0, dy = pressed('DOWN') ? 1 : pressed('UP') ? -1 : 0;
          const ax = pad.axes[0] || 0, ay = pad.axes[1] || 0, sd = Math.abs(ax) > 0.6 && Math.abs(ax) >= Math.abs(ay) ? (ax > 0 ? 'r' : 'l') : Math.abs(ay) > 0.6 ? (ay > 0 ? 'd' : 'u') : '';
          if (sd && sd !== st.sheetDir) { if (sd === 'r') dx = 1; else if (sd === 'l') dx = -1; else if (sd === 'd') dy = 1; else dy = -1; }
          st.sheetDir = sd;
          if (dx || dy || pressed('A')) out.ui.push({ t: 'NAV', dx: dx, dy: dy, ok: pressed('A') });
          if (pressed('B')) out.ui.push({ t: 'SBACK' }); if (pressed('LB')) out.ui.push({ t: 'STAB', d: -1 }); if (pressed('RB')) out.ui.push({ t: 'STAB', d: 1 });
          return out;
        }
        if (ctx.pick) {
          const dx = pressed('RIGHT') ? 1 : pressed('LEFT') ? -1 : 0, dy = pressed('DOWN') ? 1 : pressed('UP') ? -1 : 0;
          if (dx || dy || pressed('A')) out.ui.push({ t: 'NAV', dx: dx, dy: dy, ok: pressed('A') });
          if (pressed('B')) out.ui.push({ t: 'PBACK' }); if (pressed('X')) out.ui.push({ t: 'LOADFILE' }); if (pressed('Y')) out.ui.push({ t: 'DEFTEAMS' });
          return out;
        }
        { const l3 = !!(pad.buttons[10] && pad.buttons[10].pressed); if (l3 && !st.l3) out.ui.push({ t: 'FILM' }); st.l3 = l3; }      /* v0.62: the left stick press (button 10) = SAVE PLAY */
        if (pressed('BACK') && !(ctx.pad2 && ctx.phase === 'pre')) out.ui.push({ t: 'RESET' });
        if (cur.R3 && !prev.R3) { if (ctx.settings.camView === 'iso') out.ui.push({ t: 'CORNER' }); else if (ctx.freeView) out.ui.push({ t: 'CAM', c: 'reset', i: 0 }); }      /* v0.16: ISO: the right stick press flips the corner; v0.17: FREE: it resets the camera */
        if (ctx.phase === 'start' && pressed('Y')) out.ui.push({ t: 'PRACTICE' });
        if (ctx.screen) { if (pressed('X')) out.ui.push({ t: 'PICK', i: 0 }); if (pressed('Y')) out.ui.push({ t: 'PICK', i: 1 }); if (pressed('B')) out.ui.push({ t: 'PICK', i: 2 }); if (pressed('A')) out.ui.push({ t: 'OK' }); if (pressed('RB')) out.ui.push({ t: 'VIEW' }); }
        const ltPre = !!cur.LT && !ctx.freeView && ctx.phase === 'pre';      /* v0.34: LT held before the snap: the receiver buttons pick where the eyes start */
        if (ltPre && !ctx.pad2) PAD_TARGET_NAMES.forEach(function (n, target) { if (pressed(n)) out.ui.push({ t: 'EYES0', target: target }); });
        if (ctx.phase === 'pre' && !ctx.freeView) {      /* v0.35: the right stick before the snap points where the eyes start (one pick per push) */
          const rx = pad.axes[2] || 0, ry = pad.axes[3] || 0, rm = Math.hypot(rx, ry);
          if (rm > 0.6 && !st.rflick) { st.rflick = true; const v = ctx.aimDir ? ctx.aimDir(rx / rm, ry / rm) : { x: rx / rm, y: ry / rm }; out.ui.push({ t: 'EYESDIR', x: v.x, y: v.y }); }
          else if (rm < 0.3) st.rflick = false;
        }
        const P2 = !!ctx.pad2 && !ctx.defense;      /* #837 (the owner's yes, Dec 30): A snap, B play call, X NEXT play, Y LINEUP (held Y_HOLD s: FLIP), LB MOTION, LT TIPS (while it is held), RB held + a letter a route, BACK the camera */
        if (P2 && !!cur.LT !== !!st.tips && (ctx.phase === 'pre' || st.tips)) { st.tips = !!cur.LT && ctx.phase === 'pre'; out.ui.push({ t: 'TIPS', on: st.tips }); }
        const HM = INPUT_MAP.padHot, hotOk = !!HM && ctx.phase === 'pre' && !ctx.defense && (P2 || !ltPre);      /* v1.86 (#412): hold padHot + a receiver's button = a hot route */
        if (hotOk && cur[HM] && !modOn && !st.hot) st.hot = { used: !pressed(HM) };      /* RB held from earlier (a throw, the start screen) still makes hot routes, but letting it go isn't a VIEW press */
        const hotOn = hotOk && !!st.hot && !!cur[HM] && !modOn; out.hotHeld = hotOn;
        if (hotOn) PAD_TARGET_NAMES.forEach(function (n, i) { const b = n === HM ? INPUT_MAP.padHotBack : n; if (b && pressed(b)) { st.hot.used = true; out.actions.push({ t: 'HOT', i: i }); } });
        if (st.hot && !cur[HM]) { if (hotOk && !st.hot.used && !P2) out.ui.push({ t: 'VIEW' }); st.hot = null; }      /* let go without a receiver: VIEW */
        if (!hotOk) st.hot = null;
        if (!P2 || ctx.phase !== 'pre' || hotOn) st.y0 = null;
        if (P2 && ctx.phase === 'pre' && !hotOn) {
          if (pressed('Y')) st.y0 = now;
          if (st.y0 !== null && st.y0 !== undefined) { if (cur.Y && now - st.y0 >= INPUT_MAP.yHold) { st.y0 = null; out.ui.push({ t: 'FLIP' }); } else if (!cur.Y) { st.y0 = null; out.ui.push({ t: 'LINEUP' }); } }
          if (pressed('X')) out.ui.push({ t: 'NEXT' }); if (pressed('B')) out.ui.push({ t: 'CALLSHEET' }); if (pressed('LB')) out.ui.push({ t: 'MOTION' }); if (pressed('BACK')) out.ui.push({ t: 'VIEW' });
          if (pressed('A')) out.actions.push({ t: 'SNAP' });
          if (pressed('LEFT')) out.ui.push({ t: 'CONCEPT', d: -1 }); if (pressed('RIGHT')) out.ui.push({ t: 'CONCEPT', d: 1 }); if (pressed('UP')) out.ui.push({ t: 'DEFENSE', d: -1 }); if (pressed('DOWN')) out.ui.push({ t: 'DEFENSE', d: 1 });
        } else if (ctx.phase === 'pre' && !ltPre && !hotOn) {
          if (pressed('Y')) out.ui.push(ctx.defense ? { t: 'DPICK', d: -1 } : { t: 'KICK' });
          if (pressed('X')) out.ui.push(ctx.defense ? { t: 'DPICK', d: 1 } : { t: 'RUN' });
          if (pressed('B')) out.ui.push(ctx.defense ? { t: 'SPY' } : { t: 'CALLSHEET' });
          if (pressed('A')) out.actions.push({ t: 'SNAP' });
          if (pressed('LB')) out.ui.push({ t: 'SCHEME', d: 1 });
          if (!hotOk && pressed('RB')) out.ui.push({ t: 'VIEW' });
          if (pressed('LEFT')) out.ui.push({ t: 'CONCEPT', d: -1 });
          if (pressed('RIGHT')) out.ui.push({ t: 'CONCEPT', d: 1 });
          if (pressed('UP')) out.ui.push({ t: 'DEFENSE', d: -1 });
          if (pressed('DOWN')) out.ui.push({ t: 'DEFENSE', d: 1 });
        }
        const runLive = ctx.phase === 'live' && ctx.run;
        if (ctx.defense && ctx.phase === 'live' && pressed('A')) out.actions.push({ t: 'DSWITCH' });      /* v1.03 */
        if (runLive && (pressed('A') || pressed('RT'))) out.actions.push({ t: 'JUKE' });
        if (runLive && ctx.moves) { if (pressed('B')) out.actions.push({ t: 'JUKE', move: 'spin', hole: 'R' }); if (pressed('X')) out.actions.push({ t: 'JUKE', move: 'stiff', hole: 'L' }); }      /* v1.93 (#476, FUN) */
        if (ctx.moves && ctx.air && ctx.phase === 'live' && !ctx.defense && pressed('A')) out.actions.push({ t: 'GRAB' });
        const sc = out.scheme, lt = !!cur.LT && !ctx.freeView, sctx = { phase: ctx.phase, settings: ctx.settings, now: now, dt: ctx.dt || 0, rt: (st.val[pad.index] || {}).RT || 0, world: ctx.world, lt: lt };
        const push = function (l) { l.forEach(function (a) { out.actions.push(a); }); };
        const noThrow = runLive || ctx.defense;      /* v1.10: in PLAY DEFENSE the face buttons don't load a throw (the AI is the QB) */
        if (!noThrow && (sc.num === 1 || sc.num === 3)) PAD_TARGET_NAMES.forEach(function (n, target) {
          if (pressed(n)) push(sc.onPress(target, now, sctx));
          if (released(n)) push(sc.onRelease(target, now, sctx));
        });
        if (!noThrow && sc.tick) push(sc.tick(now, sctx));      /* v0.33: a quick tap that waited for a pump's second tap throws now */
        if (!noThrow && sc.num === 2) ['RT', 'A'].forEach(function (n) {
          if (pressed(n)) push(sc.onFire(n, true, now, sctx));
          if (released(n)) push(sc.onFire(n, false, now, sctx));
        });
        /* left stick: radial dead zone, the rest of the travel rescaled to 0..1, then the curve */
        const si = ctx.settings.aimStick === 'right' ? 2 : 0, ax = pad.axes[si] || 0, ay = pad.axes[si + 1] || 0, mag = Math.hypot(ax, ay), dzv = Math.min(0.95, ctx.settings.deadzone);
        let sx = 0, sy = 0;
        if (mag > dzv && mag > 0) { let m = Math.min(1, (mag - dzv) / (1 - dzv)); if (ctx.settings.stickCurve !== 'linear') m = m * m; sx = ax / mag * m; sy = ay / mag * m; }
        if (modOn && si === 2) { sx = 0; sy = 0; }      /* v0.17: while LT is held the right stick belongs to the camera: it must not also aim or steer */
        if (ctx.aimDir) { const v = ctx.aimDir(sx, sy); sx = v.x; sy = v.y; }   /* the camera turns a screen direction into a field direction */
        if (ctx.freeView) {      /* v0.17: the camera: right stick orbits and D-pad up / down zoom while LT is held */
          cm.mod = modOn;
          if (modOn) {
            const bx = pad.axes[2] || 0, by = pad.axes[3] || 0, bm = Math.hypot(bx, by), bz = Math.min(0.95, ctx.settings.deadzone);
            if (bm > bz && bm > 0) { let m = Math.min(1, (bm - bz) / (1 - bz)); if (ctx.settings.stickCurve !== 'linear') m = m * m; cm.yawRate = bx / bm * m * PC_CAM2.ORBIT_RATE; cm.pitchRate = by / bm * m * PC_CAM2.PITCH_RATE; }
            cm.zoomRate = (cur.DOWN ? 1 : 0) - (cur.UP ? 1 : 0);
          }
        }
        if (ctx.phase === 'live' && ctx.qbBall && !runLive && si === 0 && !modOn && !(sc.holding && sc.holding(now, sctx))) {      /* v0.34: the right stick points the QB's eyes (when no receiver is locked) */
          const rx = pad.axes[2] || 0, ry = pad.axes[3] || 0, rm = Math.hypot(rx, ry);
          if (rm > 0.5) { const v = ctx.aimDir ? ctx.aimDir(rx / rm, ry / rm) : { x: rx / rm, y: ry / rm }; out.actions.push({ t: 'LOOKDIR', x: v.x, y: v.y }); }
        }
        padDef = { x: sx, y: sy };      /* v1.03: PLAY DEFENSE moves his man with the left stick */
        if (runLive) padSteer = { x: sx, y: sy };
        else if (sc.num === 2) push(sc.onStick(sx, sy, sctx));
        else if (sc.num === 3 && lt) push(sc.onStick(sx, sy, sctx));      /* v0.33: LT + left stick = adjust the throw */
        else padMove = { x: sx, y: sy };      /* v0.33: the left stick moves the QB */
      }
    } else if (st.padName && st.mode === 'pad') { st.padName = null; st.mode = 'key'; }
    if (ctx.freeView && !st.remap && ctx.view !== 'test') {      /* v0.17: held camera keys (read every poll, so a key held is a steady orbit) and the mouse */
      const H = function (c) { return !!(st.held[c] || st.held[c.toUpperCase()]); };
      cm.yawRate += ((H('l') ? 1 : 0) - (H('j') ? 1 : 0)) * PC_CAM2.KEY_ORBIT; cm.pitchRate += ((H('k') ? 1 : 0) - (H('i') ? 1 : 0)) * PC_CAM2.KEY_ORBIT; cm.zoomRate += (H('o') ? 1 : 0) - (H('u') ? 1 : 0);
      cm.orbX = mouse.orbX; cm.orbY = mouse.orbY; cm.panX = mouse.panX; cm.panY = mouse.panY; cm.wheel = mouse.wheel;
      if (mouse.dbl) out.ui.push({ t: 'CAM', c: 'follow_on', i: 0 });
    }
    mouse.orbX = mouse.orbY = mouse.panX = mouse.panY = mouse.wheel = 0; mouse.dbl = 0;
    if (ctx.phase === 'live' && !ctx.run && ctx.qbBall && !st.remap && ctx.view !== 'test' && !ctx.settingsOpen) {      /* v0.33: a pass play: one QBMOVE per poll (the pad stick, otherwise the arrow keys) */
      let v = padMove && (padMove.x || padMove.y) ? padMove : padIdle();
      if (!v) { const kx = (st.held.ArrowRight ? 1 : 0) - (st.held.ArrowLeft ? 1 : 0), ky = (st.held.ArrowDown ? 1 : 0) - (st.held.ArrowUp ? 1 : 0); v = ctx.aimDir ? ctx.aimDir(kx, ky) : { x: kx, y: ky }; }
      out.actions.push({ t: 'QBMOVE', x: v.x, y: v.y });
    }
    if (ctx.defense && (ctx.phase === 'live' || ctx.phase === 'pre') && !st.remap && ctx.view !== 'test' && !ctx.settingsOpen) {      /* v1.03 PLAY DEFENSE: one DMOVE per poll, the pad stick if pushed, otherwise the arrow keys (v1.05: before the snap too, the keys only with SHIFT held: plain UP / DOWN change the call) */
      let v = padDef && (padDef.x || padDef.y) ? padDef : null;
      if (!v && ctx.phase === 'pre' && !(st.held.Shift)) v = { x: 0, y: 0 };
      if (!v) { const kx = (st.held.ArrowRight ? 1 : 0) - (st.held.ArrowLeft ? 1 : 0), ky = (st.held.ArrowDown ? 1 : 0) - (st.held.ArrowUp ? 1 : 0); v = ctx.aimDir ? ctx.aimDir(kx, ky) : { x: kx, y: ky }; }
      out.actions.push({ t: 'DMOVE', x: v.x, y: v.y });
    }
    if (ctx.phase === 'live' && ctx.run && !st.remap && ctx.view !== 'test' && !ctx.settingsOpen) {      /* a run: one STEER per poll, the pad stick if it is pushed, otherwise the arrow keys */
      let v = padSteer && (padSteer.x || padSteer.y) ? padSteer : padIdle();
      if (!v) { const kx = (st.held.ArrowRight ? 1 : 0) - (st.held.ArrowLeft ? 1 : 0), ky = (st.held.ArrowDown ? 1 : 0) - (st.held.ArrowUp ? 1 : 0); v = ctx.aimDir ? ctx.aimDir(kx, ky) : { x: kx, y: ky }; }
      out.actions.push({ t: 'STEER', x: v.x, y: v.y });
    }
    if (st.mode === 'pad' && st.pad && ctx.phase === 'live' && ctx.world && !ctx.run && !ctx.defense && ctx.qbBall !== false) {      /* v2.10 (#596): what the view should draw for the controller: the held receiver's tag (BULLET / LOB) and, in HYBRID, the spot */
      const mx = { phase: ctx.phase, settings: ctx.settings, now: now, dt: 0, rt: (st.val[st.pad.index] || {}).RT || 0, world: ctx.world }, sc = out.scheme;
      out.marks = { holding: sc.holding ? sc.holding(now, mx) : null, aim: sc.view ? sc.view(now, mx) : null };
    }
    return out;
  }
  return { poll: poll, state: st,
    get scheme() { return curScheme; },
    resetSchemes: function () { for (const k in schemes) schemes[k].reset(); },
    glyphs: function () { return st.mode === 'pad' ? INPUT_MAP.padGlyphs : INPUT_MAP.keyTargets; },
    padName: function () { return st.padName; }, mode: function () { return st.mode; },
    rt: function () { return st.pad ? ((st.val[st.pad.index] || {}).RT || 0) : 0; },
    /* controller test view: what every connected pad really reports right now */
    snapshot: function () {
      const L = pads(), act = st.pad ? st.pad.index : -1;
      return { active: act, pads: L.map(function (p) {
        const pr = []; for (let i = 0; i < p.buttons.length; i++) if (p.buttons[i].pressed || p.buttons[i].value > 0.6) pr.push(i);
        return { index: p.index, id: p.id, mapping: p.mapping, nButtons: p.buttons.length, pressed: pr, axes: Array.prototype.slice.call(p.axes), junk: isJunk(p.id), pinned: !!st.pin && p.id === st.pin };
      }) };
    },
    status: function () { const L = pads(); return { all: L.map(function (p) { return { index: p.index, id: p.id, junk: isJunk(p.id) }; }), real: L.filter(function (p) { return !isJunk(p.id); }).length, pin: st.pin }; },
    pin: pinPad,
    needsRemap: function () { return !!(st.pad && st.pad.mapping !== 'standard' && !st.maps[st.pad.id]); },
    hasCustomMap: function () { return !!(st.pad && st.maps[st.pad.id]); },
    clearMap: function () { if (st.pad) { delete st.maps[st.pad.id]; savePadMaps(st.maps); } },
    beginRemap: function () {
      if (!st.pad) return false;
      st.remap = { padId: st.pad.id, index: st.pad.index, i: 0, map: {}, base: Array.prototype.slice.call(st.pad.axes), wait: true, msg: '' }; return true;
    },
    cancelRemap: function () { st.remap = null; },
    remapState: function () { const R = st.remap; return R ? { i: R.i, total: PAD_STEPS.length, step: PAD_STEPS[R.i], msg: R.msg, wait: R.wait, padId: R.padId, done: Object.keys(R.map).map(function (n) { return n + ': ' + srcText(R.map[n]); }) } : null; },
  };
}

/* ---- touch.js ---- */
/* v1.72 (#384, owner: "Yes to all"): NEW's TOUCH CONTROLS IN THE PACK. One set of numbers and rules for the lab, the PC and the phone; the game only places its
   buttons and passes touches here (no copies of these numbers in the game). Carried over from the game's n3.js (v5.48-v5.54, Build), which carried them from
   the lab's phone controls (lab v1.11-v1.17), with #380 (across 30 yd) and #381 (PULL help: the pack adds help to every THROW_AT) in.

   const T = PPNEW.touch({ view, canvas });      view = the pack's PPNEW.view object (project, aimDir); canvas = the 3D canvas (its CSS rect and pixel size)
   Each touch / mouse pointer:  T.down(e, ctx), T.move(e, ctx), T.up(e, ctx)    e = { id, x, y, t }  (clientX / clientY in CSS px, t in ms)
                                ctx = { state (the sim's live state, PPNEW.play(...).state), keys ({x, y} on the screen from the arrows / WASD; it wins over the stick), pre (before the snap, our ball, ready), live (in a live play), pass ('AUTO' | 'PULL' | 'BUTTONS'), camera ('side' | 'behind' | 'classic') }
                                each returns true when the pack took the touch (the game then stops it there)
   The BUTTONS pad (the game draws it):  T.padDown(i, t), T.padUp(i, t)    i = 0..4 = WR1 WR2 WR3 TE RB (the pack's order)
   Each frame:  const o = T.poll(ctx)  -> { actions: [...] for play.step (THROW, THROW_AT, JUKE, GRAB, QBMOVE / STEER from the stick), snap: true once when a touch asks to snap,
                                            marks: { aim, holding, pullFrom } for the view's marks (pullFrom, v1.82 #419: PULL before the snap until a drag starts = { id, x, y, z, sx, sy (CSS px: the centre a press is measured from), r (CSS px), feet: { sx, sy }, back: { x, y } (screen unit vector toward his own goal) }, else null), padOn: whether the pad should show }
   v2.09 (#585): ctx.multi: true = the game passes EVERY finger's down / move / up (one rolls, another throws); ctx.sens = PULL SENSITIVITY 1 to 10 (5 or missing = PIXEL's feel; PPNEW.pullSens(n) is the factor).
   v2.13 (#604), each only when the game asks for it, so an older game plays as before:
     ctx.bulletOk: true = PULL's BULLET switch may be used (not in CASUAL). T.bullet() flips it, or T.bullet(true / false); a short still tap of a second finger while the first aims flips it too. On: this pull is a bullet
       at any distance, held to the bullet's own reach. o.bullet from poll says how it stands; it goes off by itself when the play ends.
     ctx.starts: true = PULL without a SNAP button. PASS: a touch on the QB snaps, as before; a tap on a receiver snaps and throws to him (o.snap, then the THROW comes by itself once the play is live). RUN: a touch on the
       man who gets the ball, or on the QB, snaps. marks.pullFrom is that man, with run: true on a run, and ring = the radius to draw (CSS px; r stays the touch radius).
     ctx.walk: true = our play is called but the men are still walking up (ctx.state = the men as drawn, ctx.called = the called play's own state): with ctx.starts the same touches ask for the snap then too, as SNAP does.
     ctx.padWay = BULLET OR LOB for the BUTTONS pad: 'hold' (missing: tap = bullet, hold = lob), 'pick' (the game picks: a lead within 15 yd = bullet, beyond = lob; tap and hold are the same), 'slide' (tap = bullet, slide up
       28 px off the button = lob), 'holdbullet' (tap = lob, hold = bullet). Give T.padDown(i, t, e) and T.padMove(i, e) the finger ({ x, y }) for the slide. marks.holding.lob says what it would be now.
     ctx.qbJuke: true (v2.14) = a flick of a finger that isn't aiming (25 px or more, lifted within 200 ms) while the QB holds the ball jukes him that way (QBJUKE). A finger that stays down rolls him, from 150 ms on, as in PIXEL.
     marks.drag (v2.14, pack 58, #609) = { dx, dy }, page px from the press to the finger that aims a PULL (for the PULL LINE); null inside the dead zone and when nobody pulls.
     o.rush = 0 to 1, how close the nearest rusher is to getting home (for the RUSH BAR), with or without any of these.
   T.cancel(id) drops one finger (pointercancel), T.cancel() every pointer.  PPNEW.touchTune is the numbers (read only). */
const PP_TOUCH = { qbZ: 1.2, pull: 140, dead: 30, unitH: 300, unitW: 600, min: 14, down: 39.7, across: 32.6, back: 6, bullet: 15, qbR: 70, left: 0.6, tap: 300, hold: 250, snap: 30, snapWait: 250, tag: 36, mouseYd: 0.09, mouseMin: 10, mouseTag: 60, kick: 90, kickX: 64, swipe: 350, swipeMin: 24, ring: 15.4, slide: 28, tapWait: 1500, pickR: 5, flick: 200, flickMin: 25, flickHold: 150 };      /* v1.88 (#441): a kick: 90 px back = full power (PIXEL's), 64 px sideways = full aim */
/* v2.09 (#585, owner: "pull throw is too sensitive ... default to same feel as pixel"): PIXEL's own numbers (p4-play.js aimLanding, cancelR): 3.4 px a px downfield at 12 px a yard, 1.5 across at
   6.45, a full throw at 140 of PIXEL's drawing units. A unit is the field's height / 300 (or its width / 600 if that is less) CSS px, as PIXEL's fit() works out, so the pull grows with the
   screen: on 844x390 a full throw is 182 px, 0.22 yd a px downfield and 0.18 across. Letting go within 30 px of the press throws nothing. ctx.sens (1 to 10, 5 = PIXEL; ppnPullSens) scales the
   yards a px, not the dead zone. Before: 140 px on every screen, 14 px dead.
   pull: a full pull is 39.7 yd downfield, 32.6 across, at most 6 yd back.
   A landing within 15 yd is a bullet, beyond it a lob. The QB answers a press within 70 px; the right 40% of the field also starts a PULL. Taps under 300 ms,
   a button or tag held 250 ms throws a lob. v1.97 (#500, owner): a touch on the QB snaps at once, as in PIXEL, and the same finger's pull then aims the throw; not in the
   first 250 ms after the men are set (snapWait), so a tap that hurries the line-up doesn't snap: then, or anywhere else on the field, a snap drag is 30 px back. A tag answers within 36 px (60 canvas px for a mouse click). */
const ppnPullSens = function (n) { n = +n; if (!isFinite(n)) return 1; n = Math.max(1, Math.min(10, n)); return n <= 5 ? 0.5 + 0.125 * (n - 1) : 1 + 0.12 * (n - 5); };      /* 1 = half, 5 = PIXEL, 10 = 1.6 times */
const PP_GLYPHS = ['X', 'Y', 'B', 'A', 'RB'];
function createTouch(o) {
  const K = PP_TOUCH, V = o.view, CV = o.canvas;
  let PS = {}, padP = null, q = [], snapReq = false, preT = null, aim = null, hold = null, tdir = null, aimId = null, holdId = null, dirId = null, bul = false, want = null;
  /* v2.09 (#585, owner: "rolling with left thumb makes it where you can't throw"): every finger is its own pointer (PS[id]); one can roll while another aims, in any order, and letting one go never
     drops the other. The game says ctx.multi: true when it passes every finger's moves and ups here; without it a new press replaces the old one, as before (an old game would leave a finger stuck). */
  const AIMK = { pull: 1, pullpre: 1, tag: 1 };
  const others = function (id) { return Object.keys(PS).map(function (i) { return PS[i]; }).filter(function (p) { return String(p.id) !== String(id); }); };
  const aimer = function (id) { return others(id).some(function (p) { return AIMK[p.k] || p.mouse; }) || !!padP; };
  const dirSet = function (p, d) { if (d) { if (dirId === null || dirId === p.id || !PS[dirId]) { tdir = d; dirId = p.id; } } else if (dirId === p.id) { tdir = null; dirId = null; } };
  const aimSet = function (p, a) { aim = a; aimId = a ? p.id : null; };
  const drop = function (p) { delete PS[p.id]; if (dirId === p.id) { tdir = null; dirId = null; } if (aimId === p.id) { aim = null; aimId = null; } if (holdId === p.id) { hold = null; holdId = null; } };
  const put = function (p) { PS[p.id] = p; return p; };
  const qbOf = function (st) { const qq = st.qb, id = qq && typeof qq === 'object' ? qq.id : qq; return st.players.find(function (p) { return p.id === id; }) || st.players.find(function (p) { return p.pos === 'QB' && p.side === 'off'; }); };
  const rect = function () { return CV.getBoundingClientRect(); };
  const k = function () { const r = rect(); return CV.width / (r.width || 1); };      /* canvas px per CSS px */
  const scr = function (x, y, z) { try { const r = rect(), kk = k(), s = V.project(x, y, z || 0); if (!s || s.hide) return null; return { x: r.left + s.x / kk, y: r.top + s.y / kk }; } catch (e) { return null; } };
  const unit = function () { const r = rect(), u = Math.min((r.height || K.unitH) / K.unitH, (r.width || K.unitW) / K.unitW); return u > 0 ? u : 1; };      /* v2.09: PIXEL's drawing unit in CSS px */
  const passOf = function (ctx) { const v = ctx.pass || 'AUTO'; return v === 'AUTO' ? (ctx.camera === 'side' || ctx.camera === 'classic' ? 'PULL' : 'BUTTONS') : v; };      /* v1.82 (#420): CLASSIC's top view drags like SIDE */
  const held = function (st) { return !!(st && st.ball && (st.ball.state === 'held' || (st.trick && !st.trick.done))); };      /* v1.94: during a flea flicker a drag aims already; the throw goes when he has it back */
  const tagAt = function (st, cx, cy, R) { if (typeof V.tagAt === 'function') { try { const r = rect(), kk = k(), i = V.tagAt((cx - r.left) * kk, (cy - r.top) * kk, R * kk); if (typeof i === 'number') return i; } catch (x) {} }      /* view L3D 1.38+: the tags as drawn (they follow the drawn men) */ const T = st.targets || []; let best = -1, bd = R; T.forEach(function (id, i) { const p = st.players.find(function (qq) { return qq.id === (id && id.id || id); }); if (!p) return; const s = scr(p.x, p.y, 2.2); if (!s) return; const d = Math.hypot(s.x - cx, s.y - cy); if (d < bd) { bd = d; best = i; } }); return best; };
  const arcadeP = function (st) { return !!st && st.style === 'arcade'; };      /* v2.18 (#678, owner Dec 29): in ARCADE a pull is a normal throw at any distance unless BULLET is on, as on PIXEL; SIM keeps the 15 yd rule for now */
  /* v2.21 (#793, owner, Dec 30: 'yes'): a full pull goes farther than PIXEL's (39.7 and 32.6): GRIDIRON's men are led twice as far; since TEST 13 on a curve (land) */
  const land = function (st, p, cx, cy) {      /* PULL: drag back from the target; the landing spot and the kind */
    const qb = qbOf(st); if (!qb) return null; const dx = p.x - cx, dy = p.y - cy, L = Math.hypot(dx, dy); if (L < K.dead) return null;
    const f = V.aimDir(dx / L, dy / L), kk = Math.min(1, L * (p.sn1 || 1) / (K.pull * unit())); const g = kk + 0.5 * kk * kk * kk * kk;      /* v2.21 (#793, his own idea, Dec 30: 'almost something like log scale on the pull'): the first part of the pull is as fine as PIXEL's, the last part reaches far: half a pull 21 yd downfield, 3/4 36, a full one 60 */ let ax = f.x * K.down * g; const ay = f.y * K.across * g; if (ax < -K.back) ax = -K.back;
    const d = Math.hypot(ax, ay); return { x: qb.x + ax, y: qb.y + ay, kind: bul || (d <= K.bullet && !arcadeP(st)) ? 'bullet' : 'lob', yd: Math.round(d) };
  };
  const shown = function (st, a) {      /* v2.07 (#570): the target is drawn where the throw is held to (the field, his range), not where the finger points */
    if (!a || typeof st.aimSpot !== 'function') return a; const s = st.aimSpot(a.x, a.y, a.kind || 'lob'); return s && isFinite(s.x) && isFinite(s.y) ? Object.assign({}, a, { x: s.x, y: s.y }) : a;
  };
  const tagD = function (cx, cy, i) { try { const L = V.tags && V.tags(), g = L && L.find(function (q) { return q && q.i === i; }); if (g) { const rr = rect(), kk = k(); return Math.hypot(rr.left + g.x / kk - cx, rr.top + g.y / kk - cy); } } catch (x) {} return null; };      /* v2.07: how far a press is from a drawn tag's middle, CSS px */
  const mouseAim = function (st, p, cx, cy) { const dx = cx - p.x, dy = cy - p.y, L = Math.hypot(dx, dy); if (L < K.mouseMin) return null; const qb = qbOf(st); if (!qb) return null; const d = V.aimDir(dx / L, dy / L), yd = Math.max(4, Math.min(55, L * K.mouseYd)); return { x: qb.x + d.x * yd, y: qb.y + d.y * yd }; };
  const kickOf = function (p, x, y) { const dx = p.x - x, dy = p.y - y, L = Math.hypot(dx, dy); if (L < 1) return { power: 0, aim: 0 }; const f = V.aimDir(dx / L, dy / L); return { power: Math.max(0, Math.min(1, f.x * L / K.kick)), aim: Math.max(-1, Math.min(1, f.y * L / K.kickX)) }; };      /* v1.88: a kick's drag, back from the posts */
  /* v2.21 (#784, #785): PULL's help, seen. lead = the right spot of the receiver the aim is nearest to (6 yd), hit = near enough that the ball goes to him. ctx.pullAt 'RECEIVER': the pull points at the men as they run now; the nearest within 5 yd is picked and stays until another is a yard nearer; the aim jumps to his right spot */
  const pullMen = function (st, kind) { const T = st.targets || []; return T.map(function (id, i) { const p = st.players.find(function (q) { return q.id === id; }), L = p && !(p.rtype === 'BLOCK' && p.mode !== 'route') && typeof st.leadAt === 'function' ? st.leadAt(i, kind) : null; return L ? { i: i, p: p, x: L.x, y: L.y } : null; }).filter(Boolean); };
  let picked = null;
  const pullPick = function (st, a) { if (!a || !st || !held(st)) { picked = null; return null; } const M = pullMen(st, a.kind || 'lob').map(function (m) { m.q = Math.hypot(m.p.x - a.x, m.p.y - a.y); return m; }).filter(function (m) { return m.q <= K.pickR; }).sort(function (x, y) { return x.q - y.q; }); let b = M[0] || null; const was = M.find(function (m) { return m.i === picked; }); if (was && b.q > was.q - 1) b = was; picked = b ? b.i : null; return b; };
  const atMan = function (ctx) { return !!ctx && ctx.pullAt === 'RECEIVER'; };
  const swipe = function (dx, dy) { const L = Math.hypot(dx, dy); if (L < K.swipeMin) return null; let f; try { f = V.aimDir(dx / L, dy / L); } catch (x) { return null; } return f.x > 0.7 ? { t: 'JUKE', move: 'stiff' } : f.x < -0.7 ? { t: 'JUKE', move: 'spin' } : { t: 'JUKE', move: 'juke', dir: f.y > 0 ? 1 : -1 }; };
  const callOf = function (ctx) { return ctx.called || ctx.state; };
  const starter = function (ctx) {      /* v2.13: the man whose touch starts the play */
    const st = ctx.state, c = callOf(ctx); if (!c || !c.run) return qbOf(st); const id = typeof c.runnerId === 'function' ? c.runnerId() : null;
    return st.players.find(function (p) { return p.id === id; }) || st.players.find(function (p) { return p.role === 'RB' && p.side === 'off'; }) || qbOf(st);
  };
  const near = function (p, e, R) { const s = p && scr(p.x, p.y, K.qbZ); return s ? Math.hypot(s.x - e.x, s.y - e.y) < R ? Math.hypot(s.x - e.x, s.y - e.y) : null : null; };
  const pick = function (st, i) { const a = st && typeof st.leadAt === 'function' ? st.leadAt(i, 'bullet') : null; return !a || a.d <= K.bullet ? 'bullet' : 'lob'; };      /* PULL's own rule, measured to where he leads the man now */
  const padKind = function (ctx, t) { const w = (ctx && ctx.padWay) || 'hold', h = t - padP.t0 >= K.hold; return w === 'pick' ? pick(ctx.state, padP.i) : w === 'slide' ? (padP.up ? 'lob' : 'bullet') : w === 'holdbullet' ? (h ? 'bullet' : 'lob') : h ? 'lob' : 'bullet'; };
  const T = {
    bullet: function (v) { bul = v === undefined ? !bul : !!v; return bul; },
    down: function (e, ctx) {
      const st = ctx.state; const wk = !!(ctx.starts && ctx.walk && !ctx.live), go = !!(ctx.starts && passOf(ctx) === 'PULL' && (ctx.pre || wk)); if (!st || !(ctx.pre || ctx.live || wk)) return false;
      if (!ctx.multi) { others(null).forEach(drop); }
      let P = null; const ks = others(e.id), sn1 = ctx.sens === undefined ? 1 : ppnPullSens(ctx.sens);
      if (st.kick && st.kick.mine === false) { P = { id: e.id, x: e.x, y: e.y, t0: e.t, mv: false, pr: true, k: ctx.pre ? 'snap' : 'stick' }; put(P); return true; }      /* v1.89: their punt, my returner: tap = snap, then a tap = fair catch, then a drag steers and a tap jukes */
      if (st.kick) { if (st.kick.plan || ks.length) return true; P = { id: e.id, x: e.x, y: e.y, t0: e.t, mv: false, kick: true, a: { power: 0, aim: 0 } }; put(P); return true; }      /* v1.88 (#441): field goals and extra points: drag back anywhere */
      if (e.mouse) { if (!ctx.live) return false; P = { id: e.id, x: e.x, y: e.y, t0: e.t, mv: false, mouse: true, run: !held(st) }; put(P); return true; }
      const r = rect(), right = e.x - r.left > r.width * K.left, qb = qbOf(st), qs = qb && scr(qb.x, qb.y, K.qbZ), onQb = !!qs && Math.hypot(qs.x - e.x, qs.y - e.y) < K.qbR;
      P = put({ id: e.id, x: e.x, y: e.y, t0: e.t, mv: false, sn1: sn1, left: !right });
      if (ctx.live && held(st) && aimer(e.id)) { P.k = 'stick'; P.sec = true; return true; }      /* v2.09: somebody is aiming already: this finger rolls */
      if (go && !st.kick) {      /* v2.13 (#604): the circled man starts the play */
        want = null; const c = callOf(ctx), run = !!c.run, tg = run ? -1 : tagAt(st, e.x, e.y, K.tag), qd = near(qb, e, K.qbR), td = tg >= 0 && qd !== null ? tagD(e.x, e.y, tg) : null;
        if (run) { P.k = near(starter(ctx), e, K.qbR) !== null || qd !== null ? 'snapped' : 'none'; if (P.k === 'snapped') snapReq = true; return true; }
        if (tg >= 0 && !(td !== null && qd < td)) { P.k = 'tagpre'; P.tg = tg; P.pull = onQb || right; return true; }
        if (qd !== null) { P.k = 'pullpre'; snapReq = true; return true; }
        P.k = wk ? 'none' : 'snap'; P.pull = right; return true;
      }
      if (ctx.pre) { P.k = 'snap'; P.pull = passOf(ctx) === 'PULL' && (onQb || right); if (onQb && preT !== null && e.t - preT >= K.snapWait) { P.k = P.pull && !st.run ? 'pullpre' : 'snapped'; snapReq = true; } }      /* v1.97 (#500) */
      else if (held(st)) { const tg = tagAt(st, e.x, e.y, K.tag); const pl = passOf(ctx) === 'PULL', qd = onQb ? Math.hypot(qs.x - e.x, qs.y - e.y) : 1e9, td = tg >= 0 && pl && onQb ? tagD(e.x, e.y, tg) : null;
        if (tg >= 0 && !(td !== null && qd < td)) { P.k = 'tag'; P.tg = tg; P.pl = pl; hold = { target: tg }; holdId = P.id; }      /* v2.07 (#570): a press nearer the QB than the tag beside him is a pull (a quick tap there still throws to the tag's man) */
        else if (pl && (onQb || right)) { P.k = 'pull'; P.tg = tg; } else P.k = right ? 'tap' : 'stick'; }
      else P.k = right ? 'juke' : 'stick';
      return true;
    },
    move: function (e, ctx) {
      const P = PS[e.id]; if (!P) return false; const st = ctx.state, dx = e.x - P.x, dy = e.y - P.y, L = Math.hypot(dx, dy); P.dx = dx; P.dy = dy;
      if (P.pr) { if (L > K.min) { P.mv = true; if (P.k === 'snap' && ctx.live) P.k = 'stick'; if (P.k === 'stick') { try { dirSet(P, V.aimDir(dx / L, dy / L)); } catch (x) {} } } else dirSet(P, null); return true; }
      if (P.kick) { if (L > K.min) P.mv = true; P.a = kickOf(P, e.x, e.y); if (ctx.pre && !P.sn && L >= K.snap && P.a.power > 0) { P.sn = true; snapReq = true; } return true; }
      if (P.mouse) { if (P.run) { if (L > K.min) { P.mv = true; try { dirSet(P, V.aimDir(dx / L, dy / L)); } catch (x) {} } } else aimSet(P, st ? shown(st, mouseAim(st, P, e.x, e.y)) : null); return true; }
      if (L > K.min) P.mv = true;
      if (P.k === 'none') return true;
      if (P.k === 'snapped' && ctx.starts && ctx.live && st && !held(st)) P.k = 'stick';      /* v2.13: the thumb that started the run steers it */
      if (P.k === 'tagpre') { if (L < K.dead) return true; P.k = ctx.live && !P.pull ? 'stick' : 'snap'; }      /* v2.13: not a tap: a drag back, as anywhere else */
      if (P.k === 'snap' && ctx.live && ctx.multi && (P.left || aimer(P.id))) P.k = 'stick';      /* v2.09: a thumb that lay on the left before the snap rolls after it */
      if (P.k === 'snap') { if (L >= K.snap) { let f = null; try { f = V.aimDir(dx / L, dy / L); } catch (x) {} if (f && f.x < -0.3) { P.k = P.pull ? 'pullpre' : 'snapped'; snapReq = true; } } return true; }      /* drag back: the snap (with PULL the same drag goes on into the throw) */
      if (P.k === 'stick' && ctx.qbJuke && ctx.live && st && held(st) && e.t - P.t0 < K.flickHold) { P.lx = dx; P.ly = dy; return true; }      /* v2.14: a flick or a roll? */
      if (P.k === 'stick') { P.lx = undefined; if (L > K.min) { try { dirSet(P, V.aimDir(dx / L, dy / L)); } catch (x) {} } else dirSet(P, null); return true; }
      if (P.k === 'tag' && P.pl && L >= K.dead) { P.k = 'pull'; P.tg = -1; if (holdId === P.id) { hold = null; holdId = null; } }      /* v2.07 (#570), v2.09: a held tag that is dragged past the dead zone is a pull (a tap that slips a little still throws to him) */
      if (P.k === 'pull' || P.k === 'pullpre') { if (ctx.live && st) { P.k = 'pull'; const a = land(st, P, e.x, e.y); aimSet(P, shown(st, a)); } return true; }
      if (P.k === 'tag' && hold && holdId === P.id) hold.lob = e.t - P.t0 >= K.hold;
      return true;
    },
    up: function (e, ctx) {
      const p = PS[e.id]; if (!p) return false; const st = ctx.state, dt = e.t - p.t0, live = !!ctx.live; drop(p);
      if (p.pr) { if (!p.mv && dt < K.tap) { if (live && st) q.push({ t: st.ball.state === 'carried' ? 'JUKE' : 'FAIR' }); else snapReq = true; } return true; }
      if (p.kick) { const a = kickOf(p, e.x, e.y); if (p.mv && a.power >= 0.05 && (live || p.sn) && st && st.kick && !st.kick.plan) q.push({ t: 'KICK', power: a.power, aim: a.aim }); return true; }      /* let go: the kick (a tap or a drag forward does nothing) */
      if (p.mouse) {
        if (p.run) { if (!p.mv && dt < K.tap && live) q.push({ t: st && st.moves && st.ball.state === 'air' ? 'GRAB' : 'JUKE' }); return true; }
        const to = st ? mouseAim(st, p, e.x, e.y) : null; if (!live || !st) return true;
        if (to) { q.push({ t: 'THROW_AT', x: to.x, y: to.y, kind: 'lob' }); return true; }
        const tg = tagAt(st, e.x, e.y, K.mouseTag / k()); if (tg >= 0) q.push({ t: 'THROW', target: tg, kind: 'bullet' }); return true;
      }
      if (p.k === 'none') return true;
      if (p.k === 'tagpre') { if (dt < K.tap) { snapReq = !live; want = { tg: p.tg, t: e.t }; } return true; }      /* v2.13: snap, and the ball goes to him */
      if (p.k === 'tag') { if (live) q.push({ t: 'THROW', target: p.tg, kind: dt >= K.hold ? 'lob' : 'bullet' }); return true; }
      if (p.k === 'pull' || p.k === 'pullpre') { const to = live && st ? land(st, p, e.x, e.y) : null; const pm = to && atMan(ctx) ? pullPick(st, to) : null; picked = null; if (pm) q.push({ t: 'THROW', target: pm.i, kind: to.kind }); else if (to) q.push({ t: 'THROW_AT', x: to.x, y: to.y, kind: to.kind }); else if (p.k === 'pull' && p.tg >= 0 && !p.mv && dt < K.tap && live && st && held(st)) q.push({ t: 'THROW', target: p.tg, kind: 'bullet' }); return true; }
      if (ctx.qbJuke && live && st && held(st) && (p.k === 'stick' || p.k === 'tap') && dt < K.flick) { const fx = e.x - p.x, fy = e.y - p.y, FL = Math.hypot(fx, fy); if (FL >= K.flickMin) { let f = null; try { f = V.aimDir(fx / FL, fy / FL); } catch (x) {} if (f) q.push({ t: 'QBJUKE', x: Math.round(f.x * 100) / 100, y: Math.round(f.y * 100) / 100 }); return true; } }
      if (p.sec && live && st && held(st)) { if (ctx.bulletOk && passOf(ctx) === 'PULL' && !p.mv && dt < K.tap) bul = !bul; return true; }      /* v2.09: the rolling finger's tap doesn't throw while the other one aims */
      if (!p.mv && dt < K.tap && live && st) { if (held(st)) { const tg = tagAt(st, e.x, e.y, K.tag); if (tg >= 0) q.push({ t: 'THROW', target: tg, kind: 'bullet' }); } else if (st.moves && st.ball && st.ball.state === 'air') q.push({ t: 'GRAB' }); else if (p.k === 'juke' || p.k === 'stick') q.push({ t: 'JUKE' }); }
      else if (p.mv && live && st && st.moves && dt < K.swipe && (p.k === 'juke' || p.k === 'tap') && st.ball && st.ball.state === 'carried') { const mv = swipe(e.x - p.x, e.y - p.y); if (mv) q.push(mv); }      /* v1.93 (#476, FUN): a quick swipe right of the stick: forward = STIFF ARM, back = SPIN, sideways = a JUKE that way */
      return true;
    },
    padDown: function (i, t, e) { padP = { i: i, t0: t, y: e && isFinite(e.y) ? e.y : null, up: false }; hold = { target: i }; holdId = null; },
    padMove: function (i, e) { if (padP && padP.i === i && padP.y !== null && e && isFinite(e.y)) padP.up = padP.y - e.y >= K.slide; },
    padUp: function (i, t, ctx) { const p = padP, kd = p ? padKind(ctx, t) : null; padP = null; if (holdId === null) hold = null; if (p && (!ctx || ctx.live)) q.push({ t: 'THROW', target: p.i, kind: kd }); },
    cancel: function (id) { if (id !== undefined && id !== null) { const p = PS[id]; if (p) drop(p); return; } PS = {}; padP = null; aim = null; hold = null; tdir = null; aimId = holdId = dirId = null; bul = false; want = null; },      /* v2.09: cancel(id) ends one finger only (pointercancel); cancel() all of them */
    poll: function (ctx) {
      const st = ctx && ctx.state, acts = q; q = []; if (!ctx || !ctx.pre) preT = null; else if (preT === null && ctx.t !== undefined) preT = ctx.t;      /* v1.97: since when the ball can be snapped */
      if (st && st.kick && st.kick.mine === false) { const sn = snapReq; snapReq = false; if (ctx.live && st.ball.state === 'carried') { const kd = ctx.keys && (ctx.keys.x || ctx.keys.y) ? V.aimDir(ctx.keys.x, ctx.keys.y) : null, f = kd || tdir || { x: 0, y: 0 }; acts.push({ t: 'STEER', x: f.x, y: f.y }); } return { actions: acts, snap: sn, marks: { aim: null, holding: null, pullFrom: null, kick: null }, padOn: false, stick: !!tdir, glyphs: null }; }
      if (st && st.kick) { const sn = snapReq; snapReq = false; return { actions: acts, snap: sn, marks: { aim: null, holding: null, pullFrom: null, kick: (function () { const P = others(null).find(function (p) { return p.kick; }); return P ? ppnKickMark(st, P.a.power, P.a.aim) : null; })() }, padOn: false, stick: false, glyphs: null }; }
      if (!ctx || !ctx.live || !ctx.bulletOk) bul = false;      /* v2.13: BULLET ends with the play */
      if (ctx && ctx.live && ctx.t !== undefined) others(null).forEach(function (p) { if (p.k === 'stick' && p.lx !== undefined && ctx.t - p.t0 >= K.flickHold) { const L = Math.hypot(p.lx, p.ly); if (L > K.min) { try { dirSet(p, V.aimDir(p.lx / L, p.ly / L)); } catch (x) {} } p.lx = undefined; } });
      if (want && ctx) { if (ctx.live && st && held(st)) { acts.push({ t: 'THROW', target: want.tg, kind: pick(st, want.tg) }); want = null; } else if (ctx.t !== undefined && ctx.t - want.t > K.tapWait) want = null; }
      if (padP && hold && ctx && ctx.t !== undefined) hold.lob = padKind(ctx, ctx.t) === 'lob';
      if (st && ctx.live) { const qbB = held(st), run = !!st.run || (!qbB && st.ball && st.ball.state === 'carried'), kd = ctx.keys && (ctx.keys.x || ctx.keys.y) ? (function () { try { return V.aimDir(ctx.keys.x, ctx.keys.y); } catch (x) { return null; } })() : null, f = kd || tdir || { x: 0, y: 0 }; acts.push(run || !qbB ? { t: 'STEER', x: f.x, y: f.y } : { t: 'QBMOVE', x: f.x, y: f.y }); }
      const sn = snapReq; snapReq = false; let m = null;
      if (st && aim) { const qb = qbOf(st); m = { from: qb ? { x: qb.x, y: qb.y } : aim, to: { x: aim.x, y: aim.y }, rings: [{ x: aim.x, y: aim.y, r: 1.6, active: true }] };
        const pl = ctx.live && aimId !== null && PS[aimId] && PS[aimId].k === 'pull' && held(st);
        if (pl && atMan(ctx)) { const b = pullPick(st, aim); if (b) { m.to = { x: b.x, y: b.y }; m.rings = [{ x: b.x, y: b.y, r: 1.6, active: true }]; m.pick = b.i; } }
        else if (pl) { const H = pullMen(st, aim.kind || 'lob').map(function (q) { q.q = Math.hypot(q.x - aim.x, q.y - aim.y); return q; }).sort(function (x, y) { return x.q - y.q; })[0]; if (H && H.q <= 6) { const R = CFG.BODY && CFG.BODY.CATCH && CFG.BODY.CATCH.PULL && CFG.BODY.CATCH.PULL.R || 2.5; m.lead = { x: H.x, y: H.y, hit: H.q <= (arcadeP(st) && typeof STYLE_ARCADE !== 'undefined' ? STYLE_ARCADE.PULL_R : R) }; } } } else picked = null;
      let pf = null;      /* v1.82 (#419): PULL before the snap: where a press grabs the QB (the same centre and 70 px as T.down's onQb), until a drag starts */
      if (st && (ctx.pre || (ctx.starts && ctx.walk && !ctx.live)) && passOf(ctx) === 'PULL' && !others(null).some(function (p) { return p.mv && p.k !== 'none'; })) { const qb = ctx.starts ? starter(ctx) : qbOf(st), c0 = qb && scr(qb.x, qb.y, K.qbZ), f0 = qb && scr(qb.x, qb.y, 0), b0 = qb && scr(qb.x - 3, qb.y, 0); if (c0) { let bx = -1, by = 0; if (f0 && b0) { const L = Math.hypot(b0.x - f0.x, b0.y - f0.y); if (L > 1e-6) { bx = (b0.x - f0.x) / L; by = (b0.y - f0.y) / L; } } pf = { id: qb.id, x: qb.x, y: qb.y, z: K.qbZ, sx: c0.x, sy: c0.y, r: K.qbR, feet: f0 ? { sx: f0.x, sy: f0.y } : null, back: { x: bx, y: by } }; if (ctx.starts) { pf.ring = Math.round(K.ring * unit() * 10) / 10; pf.run = !!callOf(ctx).run; } } }
      return { actions: acts, snap: sn, marks: { aim: m, holding: hold ? Object.assign({}, hold) : null, pullFrom: pf, drag: (function () { const p = st && aim && ctx.live && aimId !== null ? PS[aimId] : null; return p && p.k === 'pull' && isFinite(p.dx) ? { dx: p.dx, dy: p.dy } : null; })() }, padOn: !!(st && ctx.live && passOf(ctx) === 'BUTTONS' && held(st)), stick: !!tdir, glyphs: passOf(ctx || {}) === 'BUTTONS' ? PP_GLYPHS.slice() : null, bullet: bul, rush: st && ctx.live && typeof st.rushNow === 'function' ? st.rushNow() : 0 };
    },
    tune: function () { return Object.assign({}, K); }
  };
  return T;
}

/* ---- kick.js ---- */
/* kick.js - v1.88 (#441, owner Dec 25: "Yes" to kicks played on STADIUM). PART A: FIELD GOALS AND EXTRA POINTS as plays of the pack.
   PPNEW.play(setup) with setup.kick gives a kick instead of a pass or run; every other setup is untouched (no setup.kick = this file is never used).
     setup.kick = { type: 'fg' | 'xp', wind: { c, a } (the phone's G.wind.c and windAl(): crosswind, + = toward high y; along, + = at the kicker's back), gust: a number (missing = the pack rolls -1 .. +1 in halves, as PIXEL),
                    call: 'SAFE' | 'BLOCK' (missing = rolled with blockP, default BLOCKP), k: { acc, rng } (missing = the team's kicker) }
     setup.spot.los = where the ball is snapped (an extra point: missing = 85, a 33 yd kick), spot.hash as on any play, teams as on any play.
   The play object is the same as a pass play's: state, step(dt, actions), done(), result(), film(). Actions: { t: 'SNAP' } and { t: 'KICK', power: 0..1, aim: -1..1 } (aim + = toward high y, the offense's right; 1 = AIM_YD),
   { t: 'KICK', auto: 1 } = a fair kick (just enough power, the wind allowed for; for KICKS AUTO).
   state.kick = { type, dist, wind, gust, call, need (the least power that reaches), max (yd at full power), hold: { x, y }, posts: { x, y, half, bar }, contact (s after the snap, once known), plan: { power, aim } | null, rush: 0..1 (1 = the free time is up), out }.
   MAKE CHANCE = PIXEL's own numbers (p3.js kickFire / kMake), so a kicker is worth the same on both engines. The spread is in PIXEL yards (posts +-3.5 there, +-3.08 real yards here: everything sideways is scaled by that).
   BLOCK CHANCE = PIXEL's RUSH METER, counted from the snap. How the men rush, the ball's arc and the times are mine (judgment), except the 1.3 s from snap to kick and the real posts. */
const PP_KICK = { HOLD: { fg: 7, xp: 8 }, XP_LOS: 85, POSTX: 121, HALF: 3.08, BAR: 3.33,
  R0: 40, R1: 3.5, S0: 0.59, S1: 0.13, SD: 30, SP: 0.4, XPK: 0.5, WINDK: 0.006, PX: 3.5, AIM: 10,      /* PIXEL: range, spread, wind, posts, full aim */
  T_SNAP: 0.42, T_DOWN: 0.75, T_OP: 1.3, LEAD: 0.45, T_MAX: 3.8,      /* the snap reaches the holder, the ball is down, the soonest kick, let go -> foot on the ball, the rush gets there anyway */
  FREE: { fg: 1.6, xp: 2.0 }, FAST: 1.3, FLAT: 0.06, PER: 0.05, CAP: 0.4, BLOCKP: 0.15, AUTO: 1.04, SLOPE: 0.75, G: 10.73, DEAD: 0.45, DOINK: 0.12 };
function ppnKickRange(k, al) { return PP_KICK.R0 + PP_KICK.R1 * k.rng + (al || 0); }
function ppnKick(su, opts) {
  if (su.kick.type === 'punt' || su.kick.type === 'puntret' || su.kick.type === 'ko' || su.kick.type === 'koret') return ppnPunt(su, opts);      /* v1.89: punt.js */
  opts = opts || {}; const Q = PP_KICK, kk = su.kick || {}, sp = su.spot || {}, type = kk.type === 'xp' ? 'xp' : 'fg', no = function (r) { return { supported: false, reason: r, notes: [] }; };
  if (su.v !== 1) return no('setup version ' + su.v + ' (pack reads v1)'); if (kk.type !== 'fg' && kk.type !== 'xp') return no('kick ' + kk.type + ' is not in the pack yet');
  const los = isFinite(sp.los) && sp.los !== null ? +sp.los : type === 'xp' ? Q.XP_LOS : NaN; if (!isFinite(los)) return no('no line of scrimmage');
  if (los < 1 || los > 99) return no('line of scrimmage ' + los);
  /* the men: a normal play's 22 (same teams, same ids, so between plays each man walks to his place), then the kicking places */
  const base = ppnPlay({ v: 1, type: 'pass', teams: su.teams, call: { name: 'SMASH', spots: { recs: [] } }, def: { id: 'c2' }, spot: { los: los, down: sp.down || 4, togo: sp.togo || 10, fd: sp.fd, hash: sp.hash }, moment: { level: su.moment && su.moment.level, seed: su.moment && su.moment.seed } }, { level: opts.level });
  if (!base.supported) return base;
  const S = base.state, rnd = mulberry32(((((su.moment && su.moment.seed) >>> 0) || 1) ^ 0x4B1C4) >>> 0), DT = 1 / 60;
  const ms = su.teams && su.teams.me || {}, team = ppnTeam(ms.name || 'MY TEAM', { off: ms.off, def: ms.def, qb: ms.qb, rb: ms.rb, ol: ms.ol, wr: ms.wr, k: ms.k }, ms && su.teams.roster, su.teams && su.teams.names || null, 0), KM = team.ro.filter(function (m) { return m.ps === 'K'; })[0];
  const K = { acc: ppnN(kk.k && kk.k.acc, KM.rt.acc), rng: ppnN(kk.k && kk.k.rng, KM.rt.rng) }, w = kk.wind || {}, wc = +w.c || 0, wa = +w.a || 0;
  const r1 = rnd(), r2 = rnd(), call = kk.call === 'BLOCK' || kk.call === 'SAFE' ? kk.call : r2 < (isFinite(kk.blockP) ? kk.blockP : Q.BLOCKP) ? 'BLOCK' : 'SAFE';
  const gust = isFinite(kk.gust) && kk.gust !== null ? +kk.gust : Math.round((r1 * 2 - 1) * 2) / 2, wind = wc + (kk.wind ? gust : 0);
  const X = 10 + los, yc = CFG.FIELD_W / 2, by = S.ball.y, hx = X - Q.HOLD[type], dist = 120 - hx, maxR = ppnKickRange(K, wa), LK = Q.HALF / Q.PX, xpk = type === 'xp' ? Q.XPK : 1;
  const free = Q.FREE[type] / (call === 'BLOCK' ? Q.FAST : 1), D = S.players, role = {}; D.forEach(function (p) { role[p.side + p.role] = p; });
  const kr = role.offRB; Object.assign(kr, { id: KM.id, nm: KM.nm, pos: 'K', role: 'K', rt: { acc: K.acc, rng: K.rng } });
  const put = function (p, x, y, job, face) { p.x = p.x0 = x; p.y = p.y0 = y; p.vx = p.vy = 0; p.facing = p.face = face; p.job = job; p.look = { x: hx, y: by }; p.drop = null; p.act = job === 'HOLD' || job === 'KICK' || job === 'BACK' ? 'ready' : 'stance'; p.mode = 'kick'; p.rtype = null; p.path = null; };
  ['OL1', 'OL2', 'OL3', 'OL4', 'OL5'].forEach(function (r, i) { put(role['off' + r], X - 1, by + (i - 2) * 1.0, i === 2 ? 'SNAP' : 'LINE', 0); });
  put(role.offTE, X - 1, by - 3, 'LINE', 0); put(role.offWR3, X - 1, by + 3, 'LINE', 0); put(role.offWR1, X - 2, by - 3.9, 'WING', -0.35); put(role.offWR2, X - 2, by + 3.9, 'WING', 0.35);
  put(role.offQB, hx - 0.15, by + 0.75, 'HOLD', -0.35); put(kr, hx - 2.7, by - 1.9, 'KICK', 0.6);
  const RS = [['DL1', -2.4], ['DL2', -0.85], ['DL3', 0.85], ['DL4', 2.4], ['LB1', -3.7], ['LB3', 3.7]], pi = Math.PI, blk = call === 'BLOCK';
  RS.forEach(function (r) { put(role['def' + r[0]], X + 1.2, by + r[1], 'RUSH', pi); }); put(role.defLB2, X + (blk ? 1.3 : 3.6), by + (blk ? 0 : 0.4), blk ? 'RUSH' : 'BACK', pi);
  put(role.defDB1, X + 1.2, by - 5.2, 'EDGE', pi); put(role.defDB2, X + 1.2, by + 5.2, 'EDGE', pi);
  put(role.defDB3, X + (blk ? 1.3 : 9), by + (blk ? -6.4 : -5), blk ? 'EDGE2' : 'BACK', pi); put(role.defDB4, X + (blk ? 1.3 : 9), by + (blk ? 6.4 : 5), blk ? 'EDGE2' : 'BACK', pi);
  D.forEach(function (p) { p.kv = 0.9 + rnd() * 0.2; });
  Object.assign(S, { phase: 'pre', t: 0, targets: [], run: null, runPath: null, outcome: null, concept: type === 'xp' ? 'EXTRA POINT' : 'FIELD GOAL', ball: { x: X, y: by, height: 0.15, state: 'ground', carrier: null } });
  const need = dist / maxR, kst = S.kick = { type: type, dist: dist, wind: wind, along: wa, gust: kk.wind ? gust : 0, call: call, need: need, max: maxR, hold: { x: hx, y: by }, posts: { x: Q.POSTX, y: yc, half: Q.HALF, bar: Q.BAR }, contact: null, plan: null, rush: 0, out: null };
  const autoPlan = function () { return { power: Math.min(1, need * Q.AUTO), aim: Math.max(-1, Math.min(1, -wind * dist * Q.WINDK * xpk / Q.AIM)) }; };
  let F = null, after = 0, blocker = null, resv = null;
  const fl = { v: 1, pack: PPNEW_API_PACK, eng: PPN_VER, setup: JSON.parse(JSON.stringify(su)), opts: { level: opts.level, clockK: opts.clockK, pocket: opts.pocket }, steps: [] };
  const flPush = function (dt, acts) { const L = fl.steps[fl.steps.length - 1]; if (!acts.length && L && L.length === 2 && L[1] === dt) L[0]++; else fl.steps.push(acts.length ? [1, dt, JSON.parse(JSON.stringify(acts))] : [1, dt]); };
  const go = function (p, x, y, v, dt, face) {      /* run to a spot, never faster than v */
    const dx = x - p.x, dy = y - p.y, L = Math.hypot(dx, dy), s0 = Math.hypot(p.vx, p.vy), sp1 = Math.min(v, s0 + 14 * dt, L / dt); if (L < 1e-6) { p.vx = p.vy = 0; } else { p.vx = dx / L * sp1; p.vy = dy / L * sp1; } p.x += p.vx * dt; p.y += p.vy * dt;
    const a = face !== undefined ? face : sp1 > 0.4 ? Math.atan2(p.vy, p.vx) : p.facing; let d = a - p.facing; while (d > pi) d -= 2 * pi; while (d < -pi) d += 2 * pi; p.facing += Math.max(-7 * dt, Math.min(7 * dt, d)); p.face = p.facing; };
  const men = function (dt) {
    const t = S.t, kicked = !!F, tA = free + Q.LEAD;      /* tA: when the first rusher can be at the ball: just after the last free kick */
    D.forEach(function (p) {
      if (p.side === 'off') {
        const sd = p.y0 < by ? -1 : 1;
        if (p.job === 'HOLD') { p.act = 'idle'; go(p, p.x0, p.y0, 2, dt, -0.35); return; }
        if (p.job === 'KICK') { p.act = 'idle';
          const c = kst.contact; if (c === null) { go(p, p.x0, p.y0, 2, dt, 0.6); return; }
          if (!kicked) { const left = c - t, px = hx - 0.35, py = by - 0.25, L = Math.hypot(px - p.x, py - p.y); if (left <= Q.LEAD) { const v = L / Math.max(dt, left); p.vx = (px - p.x) / (L || 1) * v; p.vy = (py - p.y) / (L || 1) * v; p.x += p.vx * dt; p.y += p.vy * dt; p.facing = p.face = Math.atan2(py - p.y0, px - p.x0); } else go(p, p.x0, p.y0, 2, dt, 0.6); }
          else go(p, hx + 1.6, by + 0.5, Math.max(0.6, 4.5 - 4 * after), dt, 0);
          return; }
        const back = Math.min(1, t / 2) * (p.job === 'WING' ? 0.5 : p.job === 'SNAP' ? 1.2 : 1.0) * (blk ? 1.25 : 1); p.act = kicked && after > 0.5 ? 'idle' : 'block'; go(p, p.x0 - back, p.y0 + sd * 0.15 * back, 3, dt, p.job === 'WING' ? sd * 0.5 : 0); return;
      }
      if (kicked) { p.act = p === blocker ? (after < 0.8 ? 'bat' : 'idle') : 'idle'; const k = Math.max(0, 1 - after * 1.6); go(p, p.x + p.vx * k, p.y + p.vy * k, Math.hypot(p.vx, p.vy) * k, dt); return; }
      const sd = p.y0 < by ? -1 : 1;
      if (p.job === 'RUSH') { const push = Math.min(1, t / 2) * 1.0 * (blk ? 1.25 : 1); p.act = 'block'; go(p, X + 0.15 - push, p.y0, 4, dt, pi); }
      else if (p.job === 'BACK') { p.act = 'idle'; go(p, p.x0 - 1.5, p.y0, 3, dt, pi); }
      else {      /* the edge: round the wing, then flat to a point just in front of the ball; his speed is set so he gets there at tA (the second man off the edge a little later) */
        const e2 = p.job === 'EDGE2' ? 0.3 : 0, wx = X - 2.6, wy = by + sd * (5.0 + e2 * 2), ex = hx + 1.7 + e2 * 3, ey = by + sd * (0.9 + e2 * 2); p.act = 'rush';
        const d1 = Math.hypot(wx - p.x, wy - p.y), d2 = Math.hypot(ex - wx, ey - wy); if (!p.turned && d1 < 0.5) p.turned = true; const L = p.turned ? Math.hypot(ex - p.x, ey - p.y) : d1 + d2, left = Math.max(0.12, tA + 0.05 + e2 - t), v = Math.min(8.5, L / left * (0.97 + 0.03 * p.kv));
        if (p.turned) go(p, ex, ey, v, dt); else go(p, wx, wy, v, dt);
      }
    });
  };
  const fire = function (es) {      /* foot on the ball: everything is decided here */
    const pl = kst.plan, pw = Math.max(0.05, Math.min(1, pl.power)), reach = pw * maxR, g = (rnd() + rnd() + rnd() - 1.5) * 2, sg = (Q.S0 + (10 - K.acc) * Q.S1) * (dist / Q.SD) * (1 + Q.SP * pw) * xpk;
    const aim = pl.aim * Q.AIM, wd = wind * dist * Q.WINDK * xpk, off = aim + wd + g * sg, late = Math.max(0, S.t - Q.LEAD - free), pb = Math.min(Q.CAP, late / 0.1 * Q.PER) + (blk ? Q.FLAT : 0), blkd = rnd() < pb, short = reach < dist, wide = Math.abs(off) > Q.PX;
    const RX = kst.posts.x - hx, rr = reach * RX / dist, V2 = Math.max(rr / Math.max(0.35, 1 - Q.BAR / (Q.SLOPE * Math.max(rr, 1))), 6), vx = Math.sqrt(V2 * Q.G / (2 * Q.SLOPE));      /* the arc comes down through the bar's height exactly at its reach; vx from gravity, so it hangs as long as a real one */
    const doink = !short && Math.abs(Math.abs(off) - Q.PX) * LK < Q.DOINK, inner = (aim + g * sg) * LK, bend = wd * LK;
    F = { t: 0, vx: vx, R2: V2, RX: RX, side: inner, bend: bend, blk: blkd, ok: !blkd && !short && !wide };
    kst.out = { ok: F.ok, why: blkd ? 'BLOCKED' : short ? (reach > dist - 0.6 && !wide ? 'CROSSBAR' : 'SHORT') : wide ? (off < 0 ? 'WIDE_LEFT' : 'WIDE_RIGHT') : 'GOOD', post: doink || (short && reach > dist - 0.6 && !wide), off: Math.round(off * LK * 100) / 100, reach: Math.round(reach * 10) / 10, late: Math.round(late * 100) / 100 };
    if (blkd) { let bd = 1e9; D.forEach(function (p) { if (p.job !== 'EDGE' && p.job !== 'RUSH') return; const d = p.job === 'EDGE' ? Math.max(0, Math.hypot(p.x - (hx + 2), p.y - by) - 1.2) * 20 : 4 + Math.abs(p.y - by); if (d < bd) { bd = d; blocker = p; } }); }      /* an edge man who has got there, or else a man in the middle of the line with his hands up */
    S.ball.state = 'air'; S.ball.carrier = null; es.push({ type: 'KICK', t: S.t, power: pw, aim: pl.aim, dist: dist, reach: kst.out.reach, flight: Math.round(RX / vx * 100) / 100 });
  };
  const ballAt = function (dt, es) {
    const b = S.ball, t = S.t, h = role.offQB;
    if (!F) {
      if (t < Q.T_SNAP) { const u = t / Q.T_SNAP; b.state = 'air'; b.x = X - 0.3 + (hx + 0.35 - X + 0.3) * u; b.y = by + 0.25 * u; b.height = 0.35 + 0.75 * u + Math.sin(pi * u) * 0.25; }
      else { const u = Math.min(1, (t - Q.T_SNAP) / (Q.T_DOWN - Q.T_SNAP)); if (b.state !== 'held') { b.state = 'held'; b.carrier = h.id; es.push({ type: 'HOLD', t: t }); } b.x = hx + 0.35 * (1 - u); b.y = by + 0.25 * (1 - u); b.height = 1.1 - 0.95 * u; }
      return; }
    F.t += dt; const d = F.vx * F.t;
    if (F.blk) {      /* low into his hands, then loose on the grass beside him */
      if (!F.hit) { const L = Math.hypot(blocker.x - 0.4 - hx, blocker.y - by) || 1, u = Math.min(1, d / L); F.vx = 17; b.x = hx + (blocker.x - 0.4 - hx) * u; b.y = by + (blocker.y - by) * u; b.height = 0.15 + 2.6 * u; if (u >= 1) { F.hit = F.t; F.bx = b.x; F.by = b.y; blocker.act = 'bat'; es.push({ type: 'KICK_BLOCKED', t: t, by: blocker.id }); } return; }
      const q = F.t - F.hit, k = Math.min(q, 1.1); b.x = F.bx - k * 2.4; b.y = F.by + (blocker.y0 < by ? 1 : -1) * k * 2.2; b.height = Math.max(0.15, 2.75 - 5.4 * q * q); if (b.height <= 0.16) b.state = 'ground'; if (q > 0.95 && !F.over) over(es); return; }
    const u = Math.min(d, F.R2) / F.RX, slope = Q.SLOPE; let x = hx + Math.min(d, F.R2), y = by + (yc - by) * u + F.side * u + F.bend * u * u, z = 0.15 * (1 - Math.min(1, u * 4)) + slope * Math.min(d, F.R2) * (1 - Math.min(d, F.R2) / F.R2);
    if (F.t0 === undefined && x >= kst.posts.x) { F.t0 = F.t; F.y0 = y; F.z0 = z; if (kst.out.post) es.push({ type: 'KICK_POST', t: t }); }
    if (kst.out.post && F.t0 !== undefined && !F.ok) { const q = F.t - F.t0; x = kst.posts.x - Math.min(q, 1.2) * 5; y = F.y0 + (F.y0 < yc ? -1 : 1) * Math.min(q, 1.2) * 1.5; z = Math.max(0.15, F.z0 - 5.4 * q * q); }
    if (d >= F.R2) { x = hx + F.R2 + Math.min(1, (d - F.R2) / 8) * 3; z = 0.15; }      /* down: it rolls on a little */
    b.x = x; b.y = y; b.height = z; if (z <= 0.16 && d >= F.R2) b.state = 'ground';
    if (!F.over && (F.t0 !== undefined && F.t - F.t0 > Q.DEAD || F.t0 === undefined && d >= F.R2 + 1)) over(es);
  };
  const over = function (es) { F.over = true; S.phase = 'dead'; S.outcome = kst.out.ok ? 'KICK_GOOD' : 'KICK_NO_GOOD'; es.push({ type: kst.out.ok ? 'KICK_GOOD' : 'KICK_NO_GOOD', t: S.t, why: kst.out.why, post: !!kst.out.post }); D.forEach(function (p) { p.cv = { x: p.vx, y: p.vy }; }); resv = result(); fl.end = ppnFilmEnd(S, resv); };
  const result = function () {
    if (S.phase !== 'dead') return null; const o = kst.out, xs = Math.round((hx - 10) * 10) / 10;
    return { kind: type, good: o.ok, why: o.why, post: !!o.post, blocked: o.why === 'BLOCKED', dist: Math.round(dist), off: o.off, x: los, holdX: xs, type: 'kick', run: false, secs: type === 'fg' ? 5 : 0, clockDone: false, who: { nm: kr.nm, pos: 'K', slot: 'K', key: kr.nm }, passer: 'QB', ret: null, ctx: null, qx: xs, qy: ppnY(by), ry: 20, across: 0, bp: { x: los, y: ppnY(by) }, td: null, rc: { kick: type },
      eng: { v: PPN_VER, outcome: S.outcome, yds: 0, t: Math.round(S.t * 100) / 100, contact: kst.contact, power: kst.plan && kst.plan.power, aim: kst.plan && kst.plan.aim, call: call, reach: o.reach, late: o.late } }; };
  const step = function (dt, actions) {
    dt = dt || DT; if (!opts.raw) dt = Math.max(1, Math.round(dt * PPN_DTU)) / PPN_DTU; const es = [];
    if (S.phase === 'dead') { if (F && !F.blk) ballAt(dt, []); ppnCoast(S, dt); return es; }
    const acts = (actions || []).filter(function (a) { return a && (a.t === 'SNAP' || a.t === 'KICK'); }).map(function (a) { return a.t === 'KICK' && !a.auto ? { t: 'KICK', power: Math.round(Math.max(0, Math.min(1, +a.power || 0)) * 1000) / 1000, aim: Math.round(Math.max(-1, Math.min(1, +a.aim || 0)) * 1000) / 1000 } : a.t === 'KICK' ? { t: 'KICK', auto: 1 } : { t: 'SNAP' }; });
    flPush(dt, acts);
    acts.forEach(function (a) { if (S.phase === 'pre') { S.phase = 'live'; S.t = 0; es.push({ type: 'SNAP', t: 0 }); }      /* a KICK before the snap snaps it too */
      if (a.t === 'KICK' && !kst.plan) { const p = a.auto ? autoPlan() : { power: a.power, aim: a.aim }; kst.plan = p; kst.contact = Math.max(Q.T_OP, S.t + Q.LEAD); } });
    if (S.phase !== 'live') return es;
    S.t += dt; kst.rush = Math.min(1, S.t / free); if (F) after += dt;
    if (!F && kst.contact !== null && S.t >= kst.contact) { fire(es); }
    if (!F && kst.contact === null && S.t >= Q.T_MAX) { kst.out = { ok: false, why: 'NO_KICK', post: false, off: 0, reach: 0, late: Math.round((S.t - free) * 100) / 100 }; F = {}; over(es); return es; }
    men(dt); ballAt(dt, es); return es; };
  return { supported: true, reason: null, notes: [], kick: true, sim: { info: base.sim.info, state: S, result: function () { return { play: { outcome: S.outcome, yds: 0, t: S.t, thr: null, kick: resv }, pl: {} }; } }, state: S, step: step, done: function () { return S.phase === 'dead'; }, result: function () { return resv; }, setup: su, film: function () { return JSON.stringify(fl); } };
}
/* THE KICK'S INPUT. Touch and mouse: PPNEW.touch does it by itself when ctx.state is a kick (drag back from the posts: how far = power, sideways = aim; the drag snaps the ball, letting go kicks it).
   PPNEW.kickInput() is the controller and keyboard: const o = KI.poll({ state, pre, live, pad (a Gamepad, standard layout), keys: { left, right, up, down, fire } (held), dt }) -> { actions, snap, marks }
   A / Space snaps. Then the left stick: back = power, sideways = aim the other way (like the drag); A / Space again kicks. Keys: DOWN / UP power, LEFT / RIGHT aim. */
function createKickInput() {
  let was = true, pw = 0, am = 0, cur = null;
  return { poll: function (c) {
    const st = c.state, out = { actions: [], snap: false, marks: { kick: null } }; if (!st || !st.kick) { was = true; return out; } if (cur !== st) { cur = st; pw = 0; am = 0; was = true; }
    const p = c.pad, k = c.keys || {}, dt = c.dt || 1 / 60, b = !!(p && p.buttons && p.buttons[0] && p.buttons[0].pressed) || !!k.fire, hit = b && !was; was = b;
    const ax = p && p.axes ? p.axes[0] || 0 : 0, ay = p && p.axes ? p.axes[1] || 0 : 0, L = Math.hypot(ax, ay);
    if (st.kick.mine === false) {      /* v1.89: my man takes their punt: A = snap, then fair catch, then a juke; the stick or the arrows steer him (c.aimDir = the view's, so they follow the camera) */
      if (st.phase === 'pre') { if (hit) out.snap = true; return out; } if (st.phase !== 'live') return out; const kx = (k.right ? 1 : 0) - (k.left ? 1 : 0), ky = (k.down ? 1 : 0) - (k.up ? 1 : 0), sx = L > 0.2 ? ax : kx, sy = L > 0.2 ? ay : ky;
      if (st.ball.state === 'carried') { const m = Math.min(1, Math.hypot(sx, sy)), f = m > 0 ? (c.aimDir ? c.aimDir(sx / Math.hypot(sx, sy), sy / Math.hypot(sx, sy)) : { x: -sy, y: sx }) : { x: 0, y: 0 }; out.actions.push({ t: 'STEER', x: f.x * m, y: f.y * m }); if (hit) out.actions.push({ t: 'JUKE' }); } else if (hit) out.actions.push({ t: 'FAIR' });
      return out; }
    if (st.phase === 'live' && !st.kick.plan) {
      if (L > 0.2) { pw = Math.max(0, Math.min(1, ay)); am = Math.max(-1, Math.min(1, -ax)); if (Math.abs(am) < 0.08) am = 0; }
      else { pw = Math.max(0, Math.min(1, pw + ((k.down ? 1 : 0) - (k.up ? 1 : 0)) * 0.9 * dt)); am = Math.max(-1, Math.min(1, am + ((k.right ? 1 : 0) - (k.left ? 1 : 0)) * 0.6 * dt)); }
      out.marks.kick = ppnKickMark(st, pw, am); if (hit && pw >= 0.05) out.actions.push({ t: 'KICK', power: pw, aim: am }); }
    else if (st.phase === 'pre' && hit) out.snap = true;
    return out; } };
}
function ppnKickMark(st, power, aim) { const K = st.kick; if (K.landAt) { const l = K.landAt(power, aim); return { from: { x: K.hold.x, y: K.hold.y }, to: l, land: l, punt: true, power: power, need: K.need, enough: power >= K.minp && power <= K.need + 0.03, long: K.need < 1 && power > K.need + 0.03, rush: K.rush, aim: aim }; }      /* a punt: where it comes down, and need = the power that drops it at their 9 (1 = a full punt) */
  return { from: { x: K.hold.x, y: K.hold.y }, to: { x: K.posts.x, y: K.posts.y + aim * PP_KICK.AIM * PP_KICK.HALF / PP_KICK.PX }, power: power, need: K.need, enough: power >= K.need, rush: K.rush, aim: aim }; }
/* v1.90 (#461 kicks default to AUTO, #462 pace): any kick settled at once, by itself, with nothing to watch. PPNEW.kickNow(setup) -> { supported, reason, result, state, film() }: the same play, the same odds and the same film as watching it on AUTO */
function ppnKickNow(su, opts) { const j = ppnKickJob(su, opts); while (!j.done) j.go(1e9); return j.out; }
/* v2.17 (#646, Main: 'their kickoff is worked out all at once and holds the game up'): the same kick in slices. PPNEW.kickJob(setup) -> { done, out, go(ms) }: call go(8) once a frame until done; out is then what kickNow gives (supported false included).
   The first go() only lines the kick up, the later ones play it; the steps, the seed and so the result and the film are kickNow's own (kickNow runs this job to its end). */
function ppnKickJob(su, opts) {
  const J = { done: false, out: null, go: null }, now = function () { return typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now(); }; let p = null, n = 0;
  const end = function (o) { J.done = true; J.out = o; return true; };
  J.go = function (ms) {
    if (J.done) return true; const t0 = now(); ms = ms > 0 ? ms : 8;
    if (!p) {
      if (!su || !su.kick) return end({ supported: false, reason: 'not a kick', notes: [] }); p = ppnPlay(su, opts || {}); if (!p.supported) return end(p); if (ms < 1e8) return false;
    }
    if (!n) { const mine = su.kick.type !== 'puntret' && su.kick.type !== 'koret'; p.step(1 / 60, mine ? [{ t: 'SNAP' }, { t: 'KICK', auto: 1 }] : [{ t: 'SNAP' }, { t: 'AUTO' }]); n = 1; }
    while (!p.done() && n++ <= 3600) { p.step(1 / 60, []); if (!(n & 3) && now() - t0 >= ms) { if (p.done()) break; return false; } }
    return end({ supported: true, reason: null, notes: [], result: p.result(), state: p.state, film: p.film });
  };
  return J;
}

/* ---- punt.js ---- */
/* punt.js - v1.89 (#441 part B, owner Dec 25: "Yes" to punts and punt returns played on STADIUM). setup.kick.type:
     'punt'     my team punts, their man returns it (or fair catches, lets it roll ...)
     'puntret'  they punt, MY man returns it and the player steers him. Everything is turned round so I run toward x 110, as on any play.
   setup.kick = { type, wind: { c, a } (c in my field directions, a + = behind the kicker), mode: 'deep' | 'short' (a hint for the auto kick), k: { acc, rng } (missing = the team's kicker; 5 / 5 for theirs) }; setup.spot.los = the line, in MY yards, for both.
   Actions: SNAP; KICK { power, aim } or { auto: 1 } ('punt'; in 'puntret' they kick by themselves); in 'puntret' FAIR (or JUKE before the catch) = fair catch, then STEER { x, y } and JUKE. No stick = he runs straight ahead. AUTO = he does it all himself (KICKS AUTO).
   DISTANCE: the average NET is PIXEL's punt (34 + 1.7 x range, + 1.5 yd a yard of tail wind); PIXEL has no returns, so the kick itself goes GAP yd farther.
   Rates (fair catch, return, downed, out of bounds, touchback, return yards) are set against the NFL's 2024 regular season (32 teams, 2,034 punts). How each man runs is judgment.
   Inside, the kick always goes toward +x; out() turns it round for 'puntret'. */
const PP_PUNT = { BASE: 34, PER: 1.7, MEAN: 1, GAP: [6, 0.7], ALONG: 1.5, CROSS: 0.5, SD: 4.2, SDY: [3.6, 0.4], AIM: 20, MINP: 0.35, HANG: [2.95, 0.031, 0.2], G: 10.73,
  DEEP: 14.5, T_SNAP: 0.78, T_OP: 2.05, LEAD: 0.45, FREE: 2.6, PER01: 0.05, CAP: 0.4, BLOCKP: 0.006, T_MAX: 5, STEP: 2.4,
  PR_DEEP: 45, LEAVE: 8, EDGE: 5, FC: [1.6, 2], FC20: 3, ROLL: [0.4, 7], SPD: { GUN: 9.2, WING: 8.5, PP: 8.4, LINE: 7.9, LS: 7.6, P: 7.4, VISE: 9.1, HOLD: 7.9, BACK: 8.5, PR: 8.6 }, SPDK: 0.12,
  JAM: 0.45, JAM_OUT: 0.3, BLK: 0.55, BLK_OUT: 1, TKL: 0.74, TKLB: 0.2, JUKE: 0.5, JUKE_T: 0.4, JUKE_CD: 0.9, ACC: 8, TURN: 5.5, REACH: 1.15, SEE: 1.6, DOWN: 1.3 };
/* v1.90 (#441 part C, owner Dec 25: "Yes" to kickoffs): 'ko' = I kick off and they return it, 'koret' = they kick off and MY man returns it. The NFL's kickoff of 2025 and 2026: the ball on the kicker's 35, his ten
   mates on the receivers' 40, nine receivers between their 35 and 30, two back; nobody but the kicker and the two may move until the ball is caught or lands. It must land inside their 20: short or out of bounds = their 40,
   in the end zone on the fly = their 35, rolling in = their 20. Set against the 2025 season (32 teams, 2,785 kickoffs). Same code as the punt's return; only these numbers and the line-up differ. */
const PP_KO = { SPOT: 35, FULL: [66, 1.1], ALONG: 0.8, CROSS: 0.5, SD: 3.8, SDY: [4.6, 1.0], AIM: 21, MINP: 0.3, HANG: [2.1, 0.03, 0.15], T_OP: 1.3, LEAD: 1.3, T_MAX: 1e9, TARGET: 107.6,
  SPD: { P: 8.4, COV: 9.2, SETUP: 8.3, PR: 8.5, R2: 8.5 }, BLK: 0.5, BLK_OUT: 0.65, TKL: 0.62, TKLB: 0.14, SEE: 1.6, ROLL: [0.4, 6], TB: 35, TB_ROLL: 20, SHORT: 40, SIDE: 2.5 };
function ppnPuntReach(k, al) { const Q = PP_PUNT; return Q.BASE + Q.PER * k.rng + Q.MEAN + Q.GAP[0] + Q.GAP[1] * (k.rng - 5) + Q.ALONG * (al || 0); }
function ppnPunt(su, opts) {
  opts = opts || {}; const kk = su.kick || {}, sp = Object.assign({}, su.spot || {}), KO = kk.type === 'ko' || kk.type === 'koret', Q = KO ? Object.assign({}, PP_PUNT, PP_KO) : PP_PUNT, mine = kk.type === 'punt' || kk.type === 'ko', no = function (r) { return { supported: false, reason: r, notes: [] }; };
  if (KO) { sp.los = mine ? (isFinite(sp.los) && sp.los !== null ? +sp.los : Q.SPOT) : (isFinite(sp.los) && sp.los !== null ? +sp.los : 100 - Q.SPOT); sp.hash = 0; }
  if (su.v !== 1) return no('setup version ' + su.v + ' (pack reads v1)'); if (!isFinite(sp.los) || sp.los === null) return no('no line of scrimmage'); const los = +sp.los; if (los < 1 || los > 99) return no('line of scrimmage ' + los);
  const base = ppnPlay({ v: 1, type: 'pass', teams: su.teams, call: { name: 'SMASH', spots: { recs: [] } }, def: { id: 'c2' }, spot: { los: los, down: sp.down || 4, togo: sp.togo || 10, fd: sp.fd, hash: sp.hash }, moment: { level: su.moment && su.moment.level, seed: su.moment && su.moment.seed } }, { level: opts.level });
  if (!base.supported) return base;
  const S = base.state, rnd = mulberry32(((((su.moment && su.moment.seed) >>> 0) || 1) ^ 0x9D3A7) >>> 0), FW = CFG.FIELD_W, pi = Math.PI, gs = function () { return (rnd() + rnd() + rnd() - 1.5) * 2; };
  const cx = function (x) { return mine ? x : 120 - x; }, cy = function (y) { return mine ? y : FW - y; };      /* the same both ways */
  const clampY = function (y) { return Math.max(1, Math.min(FW - 1, y)); };
  const ms = su.teams && su.teams.me || {}, team = ppnTeam(ms.name || 'MY TEAM', { off: ms.off, def: ms.def, qb: ms.qb, rb: ms.rb, ol: ms.ol, wr: ms.wr, k: ms.k }, su.teams && su.teams.roster, su.teams && su.teams.names || null, 0), KM = team.ro.filter(function (m) { return m.ps === 'K'; })[0], th = su.teams && su.teams.them || {};
  const K = mine ? { acc: ppnN(kk.k && kk.k.acc, KM.rt.acc), rng: ppnN(kk.k && kk.k.rng, KM.rt.rng) } : { acc: ppnN(kk.k && kk.k.acc, 5), rng: ppnN(kk.k && kk.k.rng, 5) }, w = kk.wind || {}, wc = (+w.c || 0) * (mine ? 1 : -1), wa = +w.a || 0;
  const X = cx(10 + los), by = cy(S.ball.y), D = S.players, R = {}; D.forEach(function (p) { R[p.side + p.role] = p; });
  /* the men */
  const M = [], add = function (role, x, y, job, u, pair) { const p = R[role], rt = p.rt || {}, r = rt.spd || rt.run || rt.def || rt.blk || 5, m = { p: p, u: u, job: job, x: x, y: y, x0: x, y0: y, vx: 0, vy: 0, f: u === 'K' ? 0 : pi, v: Q.SPD[job] + Q.SPDK * (r - 5), rt: r, st: 'set', pair: pair, act: 'ready', cd: 0 }; M.push(m); p.job = job; p.mode = 'kick'; p.rtype = null; p.path = null; p.drop = null; return m; };
  if (mine) { Object.assign(R.offQB, { id: KM.id, nm: KM.nm, rt: { acc: K.acc, rng: K.rng } }); }
  else {      /* my fastest receiver goes back for it; he takes the quarterback's place on the field, and a reserve takes his */
    const ws = ['offWR1', 'offWR2', 'offWR3'].map(function (k) { return R[k]; }), f = ws.reduce(function (a, b) { return (b.rt.spd || 0) > (a.rt.spd || 0) ? b : a; }), q = R.offQB, me = { id: f.id, nm: f.nm, rt: f.rt };
    Object.assign(f, { id: 'rsv' + (ppnHash(f.id) % 1e6).toString(36), nm: 'RESERVE', rt: { spd: 5, cat: 5 } }); Object.assign(q, me); }
  const KU = mine ? { P: 'offQB', PP: 'offWR3', LS: 'offOL3', L: ['offOL1', 'offOL2', 'offOL4', 'offOL5'], W: ['offTE', 'offRB'], G: ['offWR1', 'offWR2'] } : { P: 'defDB3', PP: 'defDB4', LS: 'defLB2', L: ['defDL1', 'defDL2', 'defDL3', 'defDL4'], W: ['defLB1', 'defLB3'], G: ['defDB1', 'defDB2'] };
  const RU = mine ? { PR: 'defDB3', H: ['defDL1', 'defDL2', 'defDL3', 'defDL4', 'defLB1', 'defLB3'], B: ['defLB2', 'defDB4'], V: ['defDB1', 'defDB2'] } : { PR: 'offQB', H: ['offOL1', 'offOL2', 'offOL3', 'offOL4', 'offOL5', 'offTE'], B: ['offWR3', 'offRB'], V: ['offWR1', 'offWR2'] };
  let P, PP, LS, G = [], cov, PR, R2 = null; const reach = KO ? Q.FULL[0] + Q.FULL[1] * (K.rng - 5) + Q.ALONG * wa : ppnPuntReach(K, wa);
  if (KO) {
    P = add(KU.P, X - 7, by - 2.6, 'P', 'K'); cov = [KU.G[0], KU.W[0]].concat(KU.L.slice(0, 2), [KU.LS, KU.PP], KU.L.slice(2), [KU.W[1], KU.G[1]]).map(function (r, i) { return add(r, 70, by + (i - 4.5) * 5, 'COV', 'K'); });
    [RU.V[0], RU.H[4], RU.H[0], RU.H[1], RU.H[2], RU.H[3], RU.H[5], RU.V[1]].forEach(function (r, i) { const f = i === 2 || i === 5; add(r, f ? 79 : 75, by + (i - 3.5) * 5.6, 'SETUP', 'R'); }); add(RU.B[0], 76, by + 0.4, 'SETUP', 'R');
    PR = add(RU.PR, 104, by - 9, 'PR', 'R'); R2 = add(RU.B[1], 104, by + 9, 'R2', 'R');
    const free = cov.slice(); M.filter(function (m) { return m.job === 'SETUP'; }).forEach(function (h) { let b = null, bd = 1e9; free.forEach(function (c) { const d = Math.abs(c.y - h.y); if (d < bd) { bd = d; b = c; } }); if (b) { free.splice(free.indexOf(b), 1); h.pair = b; } });
  } else {
    P = add(KU.P, X - Q.DEEP, by, 'P', 'K'); PP = add(KU.PP, X - 5, by + 1.2, 'PP', 'K'); const gy = [Math.max(4, by - 19), Math.min(FW - 4, by + 19)];
    LS = add(KU.LS, X - 1, by, 'LS', 'K'); KU.L.forEach(function (r, i) { add(r, X - 1, by + [-2.2, -1.1, 1.1, 2.2][i], 'LINE', 'K'); }); KU.W.forEach(function (r, i) { add(r, X - 2, by + (i ? 3.4 : -3.4), 'WING', 'K'); }); G = KU.G.map(function (r, i) { return add(r, X - 1, gy[i], 'GUN', 'K'); });
    cov = [LS].concat(M.filter(function (m) { return m.job === 'LINE' || m.job === 'WING'; }), [PP]);
    RU.H.forEach(function (r, i) { add(r, X + 1.2, by + [-1.7, -0.6, 0.6, 1.7, -3.2, 3.2][i], 'HOLD', 'R'); }); RU.B.forEach(function (r, i) { add(r, X + 5 + i * 3, by + (i ? 5 : -4), 'BACK', 'R'); }); RU.V.forEach(function (r, i) { add(r, X + 0.8, gy[i] + (i ? -0.7 : 0.7), 'VISE', 'R', G[i]); });
    PR = add(RU.PR, Math.min(110 - 8, X + Math.min(Q.PR_DEEP, reach - 3)), clampY(by * 0.6 + FW * 0.2), 'PR', 'R');
    { const free = cov.slice(); M.filter(function (m) { return m.job === 'HOLD' || m.job === 'BACK'; }).forEach(function (h) { let b = null, bd = 1e9; free.forEach(function (c) { const d = Math.abs(c.y - h.y) + (c === PP || c === LS ? 1 : 0); if (d < bd) { bd = d; b = c; } }); if (b) { free.splice(free.indexOf(b), 1); h.pair = b; } }); }
  }
  const B = { x: X, y: by, z: 0.15, st: 'ground', c: null };
  const kst = S.kick = { type: kk.type, mine: mine, dist: Math.round(reach), wind: +w.c || 0, along: wa, call: 'SAFE', need: 1, max: reach, minp: Q.MINP, hold: { x: cx(KO ? X : X - Q.DEEP + Q.STEP), y: cy(by) }, los: 10 + los, goal: cx(110), posts: null, contact: null, plan: null, rush: 0, out: null, returner: PR.p.id, fair: false };
  const landOf = function (pw, aim) { const y = by + aim * Q.AIM + wc * Q.CROSS; return { x: X + reach * Math.max(Q.MINP, pw), y: y }; };
  kst.need = Math.min(1, Math.max(Q.MINP, ((KO ? Q.TARGET : 110 - 9) - X) / reach)); if (KO) kst.minp = (91 - X) / reach; kst.landAt = function (pw, aim) { const l = landOf(pw, mine ? aim : -aim); return { x: cx(l.x), y: cy(l.y) }; };
  const autoPlan = function () { const s = rnd() < 0.5 ? -1 : 1; return { power: kst.need < 1 ? Math.max(Q.MINP, kst.need - 0.01) : 1, aim: Math.max(-1, Math.min(1, s * (KO ? rnd() * 0.45 : 0.35 + rnd() * 0.65) - wc * Q.CROSS / Q.AIM)) }; };
  Object.assign(S, { phase: 'pre', t: 0, targets: [], run: null, runPath: null, outcome: null, yac: false, ret: null, concept: KO ? 'KICKOFF' : 'PUNT' });
  let fall = null, selfRun = mine, F = null, E = null, car = null, resv = null, stick = null, cd0 = 0, jukeT = -9, endT = 0, catchX = 0, blocker = null, want = null, lastAim = pi;
  const fl = { v: 1, pack: PPNEW_API_PACK, eng: PPN_VER, setup: JSON.parse(JSON.stringify(su)), opts: { level: opts.level, clockK: opts.clockK, pocket: opts.pocket }, steps: [] };
  const flPush = function (dt, acts) { const L = fl.steps[fl.steps.length - 1]; if (!acts.length && L && L.length === 2 && L[1] === dt) L[0]++; else fl.steps.push(acts.length ? [1, dt, JSON.parse(JSON.stringify(acts))] : [1, dt]); };
  const sync = function () { M.forEach(function (m) { const p = m.p; p.x = cx(m.x); p.y = cy(m.y); p.vx = mine ? m.vx : -m.vx; p.vy = mine ? m.vy : -m.vy; p.facing = p.face = mine ? m.f : m.f + pi; p.act = m.act; p.look = { x: cx(B.x), y: cy(B.y) }; }); const b = S.ball; b.x = cx(B.x); b.y = cy(B.y); b.height = B.z; b.state = B.st; b.carrier = B.c ? B.c.p.id : null; };
  M.forEach(function (m) { if (m.job !== 'P' && m.job !== 'PP' && m.job !== 'PR' && m.job !== 'BACK' && !KO) m.act = 'stance'; }); sync(); M.forEach(function (m) { m.p.x0 = m.p.x; m.p.y0 = m.p.y; });
  const go = function (m, x, y, v, dt, face) {      /* toward a spot: speed up and turn like a man */
    const dx = x - m.x, dy = y - m.y, L = Math.hypot(dx, dy), wv = Math.min(v, L / dt, m.chase ? 99 : Math.sqrt(16 * L)), tx = L > 1e-6 ? dx / L * wv : 0, ty = L > 1e-6 ? dy / L * wv : 0, ax = tx - m.vx, ay = ty - m.vy, A = Math.hypot(ax, ay), mx = (wv < Math.hypot(m.vx, m.vy) ? 16 : Q.ACC) * dt, k = A > mx ? mx / A : 1;
    m.vx += ax * k; m.vy += ay * k; m.x += m.vx * dt; m.y += m.vy * dt; const s = Math.hypot(m.vx, m.vy), a = face !== undefined ? face : s > 0.6 ? Math.atan2(m.vy, m.vx) : m.f; let d = a - m.f; while (d > pi) d -= 2 * pi; while (d < -pi) d += 2 * pi; m.f += Math.max(-8 * dt, Math.min(8 * dt, d)); };
  const stop = function (m, dt) { const s = Math.hypot(m.vx, m.vy), k = s > 0 ? Math.max(0, s - 9 * dt) / s : 0; m.vx *= k; m.vy *= k; m.x += m.vx * dt; m.y += m.vy * dt; };
  const near = function (o, list) { let b = null, bd = 1e9; list.forEach(function (m) { const d = Math.hypot(m.x - o.x, m.y - o.y); if (d < bd) { bd = d; b = m; } }); return { m: b, d: bd }; };
  const KM_ = M.filter(function (m) { return m.u === 'K'; }), RM0 = M.filter(function (m) { return m.u === 'R'; });
  const moved = function () { return !!car || !!(F && (F.down || F.touched)); };
  const fire = function (es) {
    const pl = kst.plan, late = Math.max(0, S.t - Q.LEAD - Q.FREE), pb = KO ? 0 : Q.BLOCKP + Math.min(Q.CAP, late / 0.1 * Q.PER01), blk = rnd() < pb, l = landOf(pl.power, mine ? pl.aim : -pl.aim), pw = Math.max(Q.MINP, pl.power), g1 = gs(), g2 = gs(), g3 = gs();
    const gross = Math.max(18, l.x - X + g1 * Q.SD * (0.35 + 0.65 * pw) * (KO ? 1 + 0.05 * (5 - K.acc) : 1)), sdy = (Q.SDY[0] + Q.SDY[1] * (10 - K.acc)) * (0.5 + 0.5 * pw), H = Math.max(2.6, Q.HANG[0] + Q.HANG[1] * gross + g3 * Q.HANG[2]);
    F = { t: 0, x0: B.x, y0: B.y, x1: X + gross, y1: l.y + g2 * sdy, H: H, blk: blk, gross: gross, late: late };
    /* a ball that crosses the sideline in the air is out where it crosses */
    if (F.y1 < 0 || F.y1 > FW) { const u = ((F.y1 < 0 ? 0 : FW) - F.y0) / (F.y1 - F.y0); F.oobU = u; }
    B.st = 'air'; B.c = null; P.st = 'done'; kst.out = { ok: true, why: 'KICKED', land: { x: cx(F.x1), y: cy(F.y1) }, hang: Math.round(H * 100) / 100, gross: Math.round(gross * 10) / 10 };
    if (KO) { if (Math.hypot(R2.x - F.x1, R2.y - F.y1) < Math.hypot(PR.x - F.x1, PR.y - F.y1)) { const z = PR; PR = R2; R2 = z; PR.job = PR.p.job = 'PR'; R2.job = R2.p.job = 'R2'; kst.returner = PR.p.id; } F.out = Math.min(F.y1, FW - F.y1) < Q.SIDE; F.leave = F.x1 >= 110 || F.x1 < 90 || F.oobU !== undefined || F.out; }      /* the man nearer to it takes it; one in the end zone, short or going out is left alone */
    else if (blk) { blocker = near({ x: B.x + 2, y: B.y }, RM0.filter(function (m) { return m.job === 'HOLD'; })).m; kst.out = { ok: false, why: 'BLOCKED', land: null, hang: 0, gross: 0 }; }
    else { const inG = F.x1 > 110 - Q.LEAVE, run = Math.hypot(F.x1 - PR.x, F.y1 - PR.y) / 7.2 + 0.6; const edge = Math.min(F.y1, FW - F.y1) < Q.EDGE; F.leave = inG || !!F.oobU || run > H || edge; }
    es.push({ type: 'KICK', t: S.t, punt: !KO, kickoff: KO, power: pl.power, aim: pl.aim, gross: kst.out.gross, hang: kst.out.hang, flight: kst.out.hang, land: kst.out.land }); };
  const finish = function (why, x, es, by) {
    if (E) return; E = { why: why, x: x, by: by || null }; S.phase = 'dead'; endT = S.t; const tb = why === 'TOUCHBACK', bx = KO && tb ? 110 - (F.rolled ? Q.TB_ROLL : Q.TB) : KO && (why === 'OOB' || why === 'SHORT') ? 110 - Q.SHORT : tb ? 90 : x, td = why === 'RETURN_TD', net = td ? X - 10 : bx - X;
    S.outcome = (KO ? 'KICKOFF_' : 'PUNT_') + why; kst.out = Object.assign({}, kst.out, { why: why, ok: true }); M.forEach(function (m) { m.p.cv = { x: mine ? m.vx : -m.vx, y: mine ? m.vy : -m.vy }; });
    es.push({ type: KO ? 'KICKOFF_END' : 'PUNT_END', t: S.t, why: why, by: by ? by.p.id : null }); if (td) es.push({ type: 'TOUCHDOWN', t: S.t, carrier: car.p.id });
    const r1 = function (v) { return Math.round(v * 10) / 10; }, ph = function (v) { return r1(cx(v) - 10); }, ret = car ? r1(catchX - (td ? 10 : x)) : 0;
    resv = { kind: kk.type, end: why, why: why, x: td ? (mine ? 0 : 100) : ph(bx), good: null, blocked: why === 'BLOCKED', td: td, tb: tb, gross: F && !F.blk ? r1(Math.min(110, F.oobU !== undefined ? x : F.x1) - X) : 0, net: r1(net), land: F && !F.blk ? ph(Math.min(120, F.x1)) : null, hang: kst.out.hang || 0, retYds: ret, returned: why === 'RETURN' || why === 'RETURN_OOB' || td, los: los, type: 'kick', run: false, secs: KO ? 0 : 4, clockDone: false,
      who: car ? { nm: car.p.nm, key: car.p.nm, pos: car.p.pos, slot: 'PR' } : null, passer: 'QB', ret: null, ctx: null, qx: ph(P.x), qy: ppnY(P.p.y), ry: 20, across: 0, bp: { x: ph(bx), y: tb || KO && (why === 'OOB' || why === 'SHORT') ? 20 : ppnY(cy(B.y)) }, rc: { kick: kk.type },
      eng: { v: PPN_VER, outcome: S.outcome, yds: 0, t: Math.round(S.t * 100) / 100, contact: kst.contact, power: kst.plan && kst.plan.power, aim: kst.plan && kst.plan.aim } };
    sync(); fl.end = ppnFilmEnd(S, resv); };
  const ballStep = function (dt, es) {
    const t = S.t;
    if (car) { B.x = car.x; B.y = car.y; B.z = 1.1; B.st = 'carried'; B.c = car; return; }
    if (!F && KO) { B.st = 'ground'; B.x = X; B.y = by; B.z = 0.15; return; }
    if (!F) {
      if (t < Q.T_SNAP) { const u = t / Q.T_SNAP; B.st = 'air'; B.x = X - 0.3 - (Q.DEEP - 0.6) * u; B.y = by; B.z = 0.35 + 0.95 * u + Math.sin(pi * u) * 0.5; }
      else { if (B.st !== 'held') es.push({ type: 'HOLD', t: t }); B.st = 'held'; B.c = P; B.x = P.x + 0.4; B.y = P.y; B.z = 1.1; const c = kst.contact; if (c !== null && c - t < 0.25) B.z = Math.max(0.5, 1.1 - (0.25 - (c - t)) * 2.6); }
      return; }
    F.t += dt;
    if (F.blk) { if (!F.hit) { const L = Math.max(0.6, Math.hypot(blocker.x - F.x0, blocker.y - F.y0)), u = Math.min(1, F.t * 17 / L); B.x = F.x0 + (blocker.x - F.x0) * u; B.y = F.y0 + (blocker.y - F.y0) * u; B.z = 0.6 + 2 * u; if (u >= 1) { F.hit = F.t; F.bx = B.x; F.by = B.y; blocker.act = 'bat'; blocker.cd = S.t + 0.8; es.push({ type: 'KICK_BLOCKED', t: t, by: blocker.p.id }); } return; }
      const q = F.t - F.hit, k = Math.min(q, 1.1); B.x = F.bx - k * 1.5; B.y = F.by + (blocker.y0 < by ? 1 : -1) * k * 2.2; B.z = Math.max(0.15, 2.6 - 5.4 * q * q); if (B.z <= 0.16) B.st = 'ground'; if (q > 1.3) finish('BLOCKED', B.x, es, blocker); return; }
    const u = F.t / F.H;
    if (u < 1 || !F.down) { const q = Math.min(1, u); B.x = F.x0 + (F.x1 - F.x0) * q; B.y = F.y0 + (F.y1 - F.y0) * q; B.z = 0.5 * (1 - q) + 4 * q * (1 - q) * Q.G * F.H * F.H / 8;
      if (F.oobU !== undefined && q >= F.oobU) { finish('OOB', Math.min(109, B.x), es); return; }
      const h = PR; if (!F.leave && u > 0.8 && B.z < 2 && Math.hypot(h.x - F.x1, h.y - F.y1) < 1.1) {      /* the catch */
        catchX = h.x; car = h; h.act = 'catch'; h.cd = S.t + 0.25; S.yac = !mine; if (mine) S.ret = { carrier: h.p.id, t0: Math.round(S.t * 100) / 100 }; es.push({ type: 'CATCH_K', t: t, by: h.p.id, fair: !!kst.fair }); lastAim = pi;
        if (kst.fair) { ballStep(dt, es); finish('FAIR_CATCH', h.x, es, h); } return; }
      if (u >= 1) { F.down = true; const rl = Q.ROLL[0] + gs() * 0.2, L = Q.ROLL[1] * (0.5 + rnd()) * (rnd() < 0.16 ? -0.4 : 1), a = Math.atan2(F.y1 - F.y0, F.x1 - F.x0) + gs() * 0.35; F.rv = { x: Math.cos(a) * L * 1.5, y: Math.sin(a) * L * 1.5 }; if (F.out) F.rv = { x: 2, y: F.y1 < FW / 2 ? -7 : 7 }; F.rt = F.t; B.st = 'ground'; es.push({ type: 'BOUNCE', t: t }); if (B.x >= 110) { finish('TOUCHBACK', 110, es); } else if (KO && B.x < 90) finish('SHORT', B.x, es); }
      return; }
    const q = F.t - F.rt, k = Math.exp(-1.5 * q); B.x += F.rv.x * k * dt; B.y += F.rv.y * k * dt; B.z = 0.15 + Math.abs(Math.sin(q * 5.5)) * 2.2 * Math.exp(-1.8 * q); B.st = B.z > 0.3 ? 'air' : 'ground';      /* it bounces and rolls */
    if (KO) { F.rolled = true; if (!F.out && Math.hypot(PR.x - B.x, PR.y - B.y) < 1 && B.z < 1.6) { catchX = PR.x; car = PR; PR.act = 'catch'; PR.cd = S.t + 0.3; S.yac = !mine; if (mine) S.ret = { carrier: PR.p.id, t0: Math.round(S.t * 100) / 100 }; es.push({ type: 'CATCH_K', t: t, by: PR.p.id, fair: false }); lastAim = pi; return; } }      /* picked up off the bounce */
    if (B.x >= 110) { finish('TOUCHBACK', 110, es); return; } if (B.y < 0 || B.y > FW) { finish('OOB', B.x, es); return; }
    const n = near(B, KM_); if (n.d < 0.9 && q > 0.15) { B.st = 'held'; B.c = n.m; finish('DOWNED', B.x, es, n.m); return; } if (q > 3.2) finish('DOWNED', B.x, es, n.m);
  };
  const menStep = function (dt, es) {
    const t = S.t, kicked = !!F, tk = kst.contact, tA = Q.FREE + Q.LEAD + 0.1, LX = F && !F.blk ? F.x1 : null, tgt = car || (F && F.down ? B : LX !== null ? { x: LX, y: clampY(F.y1), vx: 0, vy: 0 } : null);
    M.forEach(function (m) {
      if (m === fall) return; if (m.cd > t && m.act === 'down') { stop(m, dt); return; } if (m.act === 'down') m.act = 'idle';
      /* the kicking team */
      if (KO && !moved() && m !== P && m !== PR) { if (m === R2 && F) { m.act = 'idle'; go(m, Math.min(F.x1 - 9, 99), F.y1 + (R2.y0 < PR.y0 ? -2.5 : 2.5), 6.5, dt, pi); } else { m.act = 'ready'; stop(m, dt); } return; }      /* nobody moves until it is caught or lands */
      if (KO && m === P && !kicked) { m.act = 'idle'; if (tk !== null) { const left = tk - t, L = Math.hypot(X - 0.3 - m.x, by - 0.2 - m.y); if (left > 0) { const v = L / Math.max(dt, left), a = Math.atan2(by - m.y, X - m.x); m.vx = Math.cos(a) * v; m.vy = Math.sin(a) * v; m.x += m.vx * dt; m.y += m.vy * dt; m.f = a; } } else stop(m, dt); return; }
      if (m.u === 'K') {
        if (m === P) { if (!kicked) { m.act = 'idle'; if (tk !== null && tk - t < 0.9) go(m, X - Q.DEEP + Q.STEP, by, 4, dt, 0); else stop(m, dt); } else { if (F.t < 0.7) { m.act = 'kick'; stop(m, dt); } else if (car && Math.hypot(car.x - P.x, car.y - P.y) < 18) { m.act = 'idle'; m.chase = true; const T1 = Math.min(1.5, Math.hypot(car.x - P.x, car.y - P.y) / 14); go(m, car.x + car.vx * T1, clampY(car.y + car.vy * T1), m.v, dt); } else if (tgt) { m.act = 'idle'; go(m, Math.min(tgt.x - 18, X + 12), tgt.y * 0.5 + FW * 0.25, 4.5, dt); } } return; }
        const released = m.job === 'GUN' ? t > 0.05 : kicked || (tk !== null && t > tk - 0.15);
        if (!released) { m.act = 'block'; go(m, m.x0 - Math.min(1, t) * (m === PP ? 0 : 1.6), m.y0 * 0.93 + by * 0.07, 3.2, dt, 0); return; }
        if (F && F.blk) { m.act = 'idle'; stop(m, dt); return; }
        /* cover: his own lane until he is near, then to the man or the ball. A blocked man is slow until he sheds it */
        m.chase = !!car; let v = m.v; if (m.bk) { v *= m.job === 'GUN' ? Q.JAM : Q.BLK; }
        m.act = 'idle';
        if (!tgt) { go(m, m.x + 20, m.y, v, dt); return; }
        const dx = tgt.x - m.x, dy = tgt.y - m.y, L = Math.hypot(dx, dy); let ax = tgt.x, ay = tgt.y;
        if (car) { let T0 = 0; for (let i = 0; i < 5; i++) { ax = Math.max(10, tgt.x + Math.min(car.vx, -4) * T0); ay = clampY(tgt.y + car.vy * 0.7 * T0); T0 = Math.min(Q.SEE, Math.hypot(ax - m.x, ay - m.y) / v); } }      /* he runs to where he can meet the runner, looking at most SEE s ahead */
        if (F && F.down && !car) { go(m, B.x + F.rv.x * 0.15, B.y, v, dt); return; }
        const lane = KO ? (m.y0 - tgt.y) * 0.55 * Math.max(0, Math.min(1, (L - 9) / 20)) : m === G[0] || m === G[1] ? 0 : (m.y0 - by) * 2.4 * Math.max(0, Math.min(1, (L - 7) / 20));
        if (!car && L < 2.6 && !(F && F.leave)) { m.act = 'ready'; go(m, tgt.x - 2.4 * Math.sign(dx || 1), m.y, 3, dt, Math.atan2(dy, dx)); return; }      /* he gives him room to catch it */
        if (!car && F && F.leave && L < 4 && LX > 110 - Q.LEAVE - 1) { go(m, Math.min(108.5, LX + 1.5), clampY(F.y1 + (m.y0 < by ? -1.2 : 1.2)), v, dt); return; }      /* he gets between the ball and the goal line */
        go(m, ax, ay + lane, car && L < 4 && tgt.x > m.x + 0.5 ? Math.min(v, 6.8) : v, dt); return; }      /* under control when the runner is coming at him */
      /* the receiving team */
      if (m === PR) {
        if (m === car) { carry(dt, es); return; }
        if (!F || F.blk) { m.act = 'ready'; stop(m, dt); return; }
        if (F.t < 0.35) { m.act = 'ready'; return; }
        if (KO && F.down && !F.out) { m.act = 'idle'; go(m, B.x + F.rv.x * 0.1, B.y + F.rv.y * 0.1, 7.5, dt); return; } if (KO && F.leave) { m.act = 'ready'; stop(m, dt); return; }
        if (F.leave) { m.act = 'idle'; go(m, Math.min(m.x, F.x1 - 1), F.y1 + (F.y1 > FW / 2 ? -9 : 9), 4.5, dt, pi); return; }
        m.act = 'idle'; go(m, F.x1, F.y1, 7.8, dt, Math.hypot(m.x - F.x1, m.y - F.y1) < 3 ? pi : undefined); return; }
      if (m === blocker) { if (m.cd < t) m.act = 'idle'; stop(m, dt); return; } if (F && F.blk) { m.act = 'idle'; stop(m, dt); return; }
      const c = m.pair;
      if (!kicked && m.job === 'HOLD') { const rush = Math.abs(m.y0 - by) > 2.5; if (tk !== null && t > tk - 0.1) { m.act = 'idle'; stop(m, dt); } else if (rush) { m.act = 'rush'; const tx = X - Q.DEEP + Q.STEP + 1.6, ty = by + (m.y0 < by ? -1 : 1) * 1.1, L = Math.hypot(tx - m.x, ty - m.y); go(m, tx, ty, Math.min(7, L / Math.max(0.15, tA - t)), dt); } else { m.act = 'block'; go(m, X - 0.3 - Math.min(1, t) * 0.8, m.y0, 3, dt, pi); } return; }
      if (!kicked && m.job === 'BACK') { m.act = 'ready'; go(m, m.x0 + Math.max(0, t - 1) * 1.5, m.y0, 3, dt, pi); return; }
      if (c) {      /* run with his man, between him and the ball; when he has him he slows him */
        const g = tgt || { x: c.x + 10, y: c.y }, dx = g.x - c.x, dy = g.y - c.y, L = Math.hypot(dx, dy) || 1; m.act = c.bk === m ? 'block' : 'idle'; go(m, c.x + dx / L * 0.75, c.y + dy / L * 0.75, m.v + (c.bk === m ? 0.6 : 0), dt); return; }
      m.act = 'idle'; if (tgt) go(m, tgt.x - (KO ? 5 : 8), tgt.y, m.v, dt); });
    blocks(dt, es); if (car) tackles(dt, es);
    /* nobody stands inside another man */
    for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) { const a = M[i], b = M[j], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy); if (d < 0.6 && d > 1e-6 && a !== car && b !== car) { const k = Math.min(0.6 - d, 3 * dt) / 2 / d; a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k; } }
  };
  const blocks = function (dt, es) {
    if (!F && kst.contact === null) { G.forEach(function (c, i) { const v = M.filter(function (m) { return m.job === 'VISE'; })[i]; grab(c, v, dt, es, Q.JAM_OUT); }); return; }
    if (KO && !moved()) return; RM0.forEach(function (m) { if (m === PR) return; if (m === R2 && car) { const n = near(m, KM_.filter(function (c) { return c !== P && !c.bk && c.act !== 'down' && c.x < m.x + 2; })); if (n.m && n.d < 9 && !(m.pair && m.pair.bk === m)) m.pair = n.m; } if (m.pair) grab(m.pair, m, dt, es, m.job === 'VISE' ? Q.JAM_OUT : Q.BLK_OUT); }); };
  const grab = function (c, m, dt, es, out) {      /* m blocks c: takes hold when close, keeps him until he sheds it (out = chances a second), then can't take the same man again for a while */
    const d = Math.hypot(c.x - m.x, c.y - m.y);
    if (c.bk === m) { if (d > 1.9 || rnd() < 1 - Math.exp(-out * (1 + 0.08 * (c.rt - m.rt)) * dt) || m.act === 'down') { c.bk = null; m.off = S.t + 1.6; } }
    else if (!c.bk && d < 1.2 && !(m.off > S.t) && m.act !== 'down') { c.bk = m; es.push({ type: 'BLOCK', t: S.t, blocker: m.p.id, defender: c.p.id }); } };
  const carry = function (dt, es) {
    const m = car, t = S.t;
    if (fall) {      /* wrapped up: he falls forward as far as his speed takes him */
      const s = Math.hypot(m.vx, m.vy), k = s > 0 ? Math.max(0, s - 32 * dt) / s : 0; m.vx *= k; m.vy *= k; m.x += m.vx * dt; m.y += m.vy * dt; m.act = 'down'; fall.vx = m.vx; fall.vy = m.vy; fall.x += m.vx * dt; fall.y += m.vy * dt; fall.act = 'tackle';
      if (m.x <= 10) finish('RETURN_TD', 10, es, null); else if (m.y < 0.3 || m.y > FW - 0.3) finish('RETURN_OOB', Math.min(110, m.x), es, fall); else if (s * k < 0.5) finish(m.x >= 110 ? 'TOUCHBACK' : 'RETURN', Math.min(110, m.x), es, fall); return; }
    if (t - 0.12 < (m.cd - 0.25)) { stop(m, dt); m.act = 'catch'; return; } m.act = t - jukeT < Q.JUKE_T ? 'juke' : 'carry';
    let a;
    if (!selfRun) { const s = stick && Math.hypot(stick.x, stick.y) > 0.2 ? stick : null; a = s ? Math.atan2(cy(0) ? -s.y : s.y, -s.x) : pi; }      /* the stick is in my field directions; inside, everything is turned round */
    else {      /* their returner: the lane with the fewest free men in it, still going forward */
      if (t >= cd0) { cd0 = t + 0.12; let best = pi, bs = -1e9; for (let i = -7; i <= 7; i++) { const q = pi + i * 0.17, ux = Math.cos(q), uy = Math.sin(q); let s = -ux * 2.2 - Math.abs(i) * 0.02 - Math.abs(q - lastAim) * 0.5;
          KM_.forEach(function (c) { if (c.act === 'down') return; const dx = c.x - m.x, dy = c.y - m.y, L = Math.hypot(dx, dy); if (L > 16) return; const f = (dx * ux + dy * uy) / (L || 1); if (f > 0.35) s -= (c.bk ? 0.4 : 1) * (f - 0.35) * 14 / (L + 2); });
          const yy = m.y + uy * 8; if (yy < 2 || yy > FW - 2) s -= 1.6; if (s > bs) { bs = s; best = q; } } lastAim = best; }
      a = lastAim; if (t - jukeT > Q.JUKE_CD) { const n = near(m, KM_.filter(function (c) { return !c.bk && c.act !== 'down'; })); if (n.d < 2.4 && rnd() < 2.2 * dt) juke(es, n.m); } }
    const s0 = Math.hypot(m.vx, m.vy), ca = s0 > 0.5 ? Math.atan2(m.vy, m.vx) : a; let d = a - ca; while (d > pi) d -= 2 * pi; while (d < -pi) d += 2 * pi;
    const na = ca + Math.max(-Q.TURN * dt, Math.min(Q.TURN * dt, d)), v = m.v * (1 - Math.min(0.35, Math.abs(d) * 0.25)), s1 = s0 < v ? Math.min(v, s0 + Q.ACC * dt) : Math.max(v, s0 - 12 * dt); m.vx = Math.cos(na) * s1; m.vy = Math.sin(na) * s1; m.x += m.vx * dt; m.y += m.vy * dt; if (t - jukeT < Q.JUKE_T) m.y += (want || 1) * 3.2 * dt; m.f = na;
    if (m.x <= 10) { finish('RETURN_TD', 10, es, null); return; } if (m.y < 0.3 || m.y > FW - 0.3) { es.push({ type: 'OUT_OF_BOUNDS', t: t }); finish('RETURN_OOB', Math.min(110, m.x), es, null); } };
  const juke = function (es, n) { const t = S.t; if (!car || t - jukeT < Q.JUKE_CD) return; jukeT = t; const c = n || near(car, KM_).m; want = c && c.y > car.y ? -1 : 1; es.push({ type: 'JUKE', t: t, dir: mine ? want : -want, move: 'juke' }); };
  const tackles = function (dt, es) {
    if (fall) return; KM_.forEach(function (c) { if (E || fall || c === P && c.x > car.x || c.act === 'down' || c.cd > S.t) return; const d = Math.hypot(c.x - car.x, c.y - car.y); if (d > Q.REACH || S.t < car.cd) return;
      let p = c.bk ? Q.TKLB : Q.TKL + 0.02 * (c.rt - car.rt); if (c === P) p *= 0.6; if (S.t - jukeT < Q.JUKE_T) p *= Q.JUKE; const s = Math.hypot(car.vx, car.vy); if (c.x > car.x + 0.4) p *= 0.85;
      if (rnd() < p) { c.act = 'tackle'; c.cd = S.t + 3; car.act = 'down'; fall = c; es.push({ type: 'TACKLE', t: S.t, tackler: c.p.id, defender: c.p.id, runner: car.p.id }); }
      else if (!c.bk) { c.act = 'down'; c.cd = S.t + Q.DOWN; car.vx *= 0.72; car.vy *= 0.72; es.push({ type: 'MISSED_TACKLE', t: S.t, defender: c.p.id }); } else c.cd = S.t + 0.5; }); };
  const decideFair = function () {      /* about a second before it comes down: is the first man there with him? */
    if (KO || F.leave || F.fcd || F.t < F.H - 0.9) return; F.fcd = true; if (!selfRun) return;
    let q = 1e9; KM_.forEach(function (c) { if (c === P) return; const L = Math.hypot(F.x1 - c.x, F.y1 - c.y) - c.v * (c.bk ? 0.55 : 1) * 0.9; if (L < q) q = L; });
    const thr = Q.FC[0] + gs() * Q.FC[1] + (F.x1 > 90 ? Q.FC20 : 0); if (q < thr) kst.fair = true; };
  const step = function (dt, actions) {
    dt = dt || 1 / 60; if (!opts.raw) dt = Math.max(1, Math.round(dt * PPN_DTU)) / PPN_DTU; const es = [];
    if (S.phase === 'dead') { ppnCoast(S, dt); return es; }
    const r2 = function (v) { return Math.round(Math.max(-1, Math.min(1, +v || 0)) * 100) / 100; }, r3 = function (v, lo) { return Math.round(Math.max(lo, Math.min(1, +v || 0)) * 1000) / 1000; };
    const acts = (actions || []).filter(function (a) { return a && (a.t === 'SNAP' || a.t === 'KICK' && mine || !mine && (a.t === 'STEER' || a.t === 'JUKE' || a.t === 'FAIR' || a.t === 'AUTO')); }).map(function (a) { return a.t === 'KICK' ? a.auto ? { t: 'KICK', auto: 1 } : { t: 'KICK', power: r3(a.power, 0), aim: r3(a.aim, -1) } : a.t === 'STEER' ? { t: 'STEER', x: r2(a.x), y: r2(a.y) } : { t: a.t }; });
    flPush(dt, acts);
    acts.forEach(function (a) { if (a.t === 'AUTO') { selfRun = true; return; } if (a.t === 'STEER') { stick = a; return; } if (a.t === 'JUKE' || a.t === 'FAIR') { if (car) { if (a.t === 'JUKE') juke(es, null); } else if (!KO && F && !F.blk && !F.leave && F.t > 0.3 && !kst.fair) { kst.fair = true; es.push({ type: 'FAIR_SIGNAL', t: S.t, by: PR.p.id }); } return; }
      if (S.phase === 'pre') { S.phase = 'live'; S.t = 0; es.push({ type: 'SNAP', t: 0 }); if (!mine) { kst.plan = autoPlan(); kst.contact = Q.T_OP + rnd() * 0.15; } } if (a.t === 'KICK' && !kst.plan) { kst.plan = a.auto ? autoPlan() : { power: a.power, aim: a.aim }; kst.contact = Math.max(Q.T_OP, S.t + Q.LEAD); } });
    if (S.phase !== 'live') return es;
    S.t += dt; kst.rush = Math.min(1, S.t / Q.FREE); if (!F && kst.contact !== null && S.t >= kst.contact) { ballStep(0, es); fire(es); }
    if (!F && kst.contact === null && S.t >= Q.T_MAX) { finish('NO_KICK', P.x, es, null); return es; }
    if (F && !F.blk && !car) { const f0 = kst.fair; decideFair(); if (kst.fair && !f0) es.push({ type: 'FAIR_SIGNAL', t: S.t, by: PR.p.id }); }
    menStep(dt, es); if (!E) ballStep(dt, es); sync(); return es; };
  return { supported: true, reason: null, notes: [], kick: true, sim: { info: base.sim.info, state: S, result: function () { return { play: { outcome: S.outcome, yds: 0, t: S.t, thr: null, kick: resv }, pl: {} }; } }, state: S, step: step, done: function () { return S.phase === 'dead'; }, result: function () { return resv; }, setup: su, film: function () { return JSON.stringify(fl); } };
}

/* ---- brain.js ---- */
const makeBrain = (function () { const module = { exports: {} };
'use strict';
const BRAIN_VERSION='brain 1.3 (Nov 24 2026: obs.runs + call.runPlay pass-through, STEERCAP, RUNS off, EDGEPEN, preset real; lab dodges; 1.2 = obs.field.oob, HOLE_GAIN, mid preset; 1.1 = obs.field, obs.run, gameStats, lab preset)';
/* brain.js (BOTS chat A, Nov 23 2026). Pixel Pigskin offense brain: plain JavaScript, no jsdom, no window, no game code.
   Observation in, action out. Extracted from bot10.js (the decisions only); everything the bot did through the game's internals
   (reading G, calling pp.snap / pp.throwAt / pp.doKick ...) now happens in an ADAPTER that builds `obs` and applies the returned action.
   Interface: claude/pixel-pigskin-brain-interface.md (units: yards, seconds; the offense moves toward +x; x = yards from the offense's own goal line (0..100), y = 0..40 across).

     const brain = makeBrain({skill, seed, params})   // skill: casual | default | strong | bomber | tester | mid | lab | real ; seed: number (its OWN mulberry32 stream) or pass rng: () => [0,1)
     brain.offense(obs)  -> {type, play, go4?}         // before the snap. type: pass | run | fg | punt | xp | two ; play: a concept name from obs.playbook or null (the game picks)
     brain.tick(obs)     -> {throw:{x,y,bullet}} | {steer, juke} | {kick:{aim,power}} | null      // after the snap, once per frame the adapter chooses (the bot used every game step of 0.033 s)
     brain.defense(obs)  -> null   // defense belongs to BOTS chat B (def-*.js): not here
     brain.reseed(n)               // restart the brain's own random stream (adapters do it at the start of a game and after each opponent drive, to replay a game)
     brain.stats()                 // counters the harness prints (throws, throw-aways, 4th-down tries ...): not decisions
     brain.gameStats()             // the same counters for THIS game only (since newGame()); stats() / T1 / CNT / CALLS stay live totals
   v1.1 (Nov 23 2026) adds OPTIONAL inputs, all off unless the observation carries them (no field = exactly the phone brain of v1.0, proved game for game):
     obs.field = {h, y0?, w?}   sidelines at y0 and y0+h (default 0 and 40; the phone's own {h:40} counts as no field). Moves the sideline steering edge, the out-of-bounds guard, the throw-away targets and the route clamp; clamps aimed throws into the field
     obs.run = {hole:{x,y}}     phase 'run' only: steer to the play's hole while it is ahead and the nearest defender is not in the way, else the old rule (any skill; the phone never sends it)
     skill 'lab'                a preset for the PC lab (holds the ball to about 1.4 s); the other presets are unchanged

   v1.2 (Nov 24 2026) adds, again OPTIONAL (no new input = exactly brain 1.1, proved game for game):
     obs.field.oob = yards          width of the strip along each sideline that the LAB counts as out of bounds (the lab: 1.0). The route clamp, the OBPEN guard and the aimed-throw clamp move in by that much (+ param OOBPAD, default 0; `lab` and `mid` set .5, because the sim scatters every throw about +-.5 yd). The throw-away still aims .3 yd from the sideline, so it still lands out.
     param HOLE_GAIN (default 1)    scales the hole-following steer (measured: lower is not better, see the lab report 2); RUNS:'steer' (dodging) is the run gain: strong and mid have it, lab and tester do not
     skill 'mid'                    preset between tester and lab (first release about 1.0 s, depth weight +.06, dodging runner); the other presets are unchanged
   v1.3 (Nov 24 2026) adds, again OPTIONAL (no new input and a phone preset = exactly brain 1.2, proved game for game):
     obs.runs = [{id, hole:{x,y}}]  presnap only: the run plays the game offers, each with its hole. Answer: call.runPlay = id (param RUNPLAY names the one to ask for; '' = never ask). Without obs.runs the answer is exactly as before.
     param RUNPLAY (default '')     the run play to ask for ('outside' in lab, mid, real: measured the best fixed play on 200 games a cell, no situation rule beat it)
     param STEERCAP (default 1)     largest steer magnitude of the hole-follow and of the dodge (lab, mid, real: .7; with it the adapter's brake flag is not needed)
     param RUNS 'off'               switches dodging off even when the preset has it
     params EDGEPEN, EDGEW (0, 3)   receiver score loses EDGEPEN per yard inside EDGEW yards of a sideline (needs obs.field; real: 2 and 5)
     skill 'lab' now dodges (RUNS steer, STEERCAP .7); skill 'mid' STEERCAP .7; skill 'real' is new; casual, default, strong, bomber and tester are unchanged
   The brain never sees the defensive scheme id, the rush assignments, the sack clock or who is in man or zone: those are `truth`, kept by the adapter for logs.
   Decisions use only what the offense could see: positions and velocities, its own routes as drawn, down, distance, clock, score, its own ratings. */
const _mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const PRESETS={
 default:{},
 casual:{AIMERR:1.2,OPEN:1.5,MINWAIT:.55,NOADJ:1,NORP:1,RANDCALL:1,RT:'0.25,0.45',RUNSHARE:.40},
 strong:{MINWAIT:1.4,RUNS:'steer'},
 bomber:{RUNSHARE:.08,YARDW:.30,Z_YARDW:.30,M_YARDW:.30,OPEN:1.2,MAXWAIT:3.0,MINWAIT:.9,PICKTOP:4,NORP:1,DEEPCALL:1},
 /* tester: fitted Nov 20 2026 to the first real games (cp 61%, 12.3 yds/att, 27 att, ~25 points): bomber style, aim error 3.3, depth preference .12 */
 tester:{RUNSHARE:.08,YARDW:.12,Z_YARDW:.12,M_YARDW:.12,OPEN:1.2,MAXWAIT:3.0,MINWAIT:.9,PICKTOP:4,NORP:1,DEEPCALL:1,AIMERR:3.3,PAT:'chart',GO4:'short'},
 /* lab: OPTIONAL preset for the PC lab (Nov 23 2026); NOT for the phone game. Tester's style, but it holds the ball to about 1.4 s before the first release: the lab's sack clock is about 1.6 s and at 0.9 s every receiver
    is 6 to 10 yd clear, so the OPEN test alone never says wait. Depth preference .06 lower than the tester's .12 -> -.1 (a deep throw spends 1.5 s in the air; 11% of 15 to 25 yd throws were intercepted at 1 s).
    Fitted on 200 lab games a cell WITH obs.field and obs.run on (the lab adapter should send both; see claude/pixel-pigskin-bots-brain-lab-report.md). */
 lab:{RUNSHARE:.08,YARDW:-.1,Z_YARDW:-.1,M_YARDW:-.1,OPEN:1.2,MAXWAIT:3.0,MINWAIT:1.4,PICKTOP:4,NORP:1,AIMERR:3.3,PAT:'chart',GO4:'short',OOBPAD:.5,RUNS:'steer',STEERCAP:.7,RUNPLAY:'outside'},   /* 1.3: lab now dodges (RUNS steer), caps the steer at .7 and, when the adapter sends obs.runs, asks for the outside run */
 /* mid (v1.2): between tester and lab. Depth preference +.06 (flats no longer win ties), first release at about 1.0 s, with obs.field.oob the aimed throw stays .5 yd further in. See the lab report 2 for the table. */
 mid:{RUNS:'steer',RUNSHARE:.08,YARDW:.06,Z_YARDW:.06,M_YARDW:.06,OPEN:1.2,MAXWAIT:3.0,MINWAIT:1.0,PICKTOP:4,NORP:1,AIMERR:3.3,PAT:'chart',GO4:'short',OOBPAD:.5,STEERCAP:.7,RUNPLAY:'outside'},   /* 1.3: STEERCAP .7 (the brake flag is not needed), outside run when obs.runs is sent */
 /* real (v1.3): between mid and lab, fitted on 200 lab games a cell for the four realism targets (sacks .5-1.5, interceptions 1.0-1.5, completion 55-65 %, yd/att 9-12). EDGEPEN keeps throws off the sidelines. See claude/pixel-pigskin-bots-run-choice-report.md. */
 real:{RUNS:'steer',RUNSHARE:.08,YARDW:.06,Z_YARDW:.06,M_YARDW:.06,OPEN:7,PRESS:1.0,MAXWAIT:3.0,MINWAIT:1.0,PICKTOP:4,NORP:1,AIMERR:3.4,PAT:'chart',GO4:'short',OOBPAD:.5,STEERCAP:.7,RUNPLAY:'outside',EDGEPEN:2,EDGEW:5}};
const DEFAULTS={OPEN:2.2,MINWAIT:.55,PRESS:3.0,MAXWAIT:2.6,DEAD:.8,AIMERR:.4,TICK:.05,PREDH:.5,ARMPEN:.5,YARDW:.06,OBPEN:3,TAX:4,TREAD:.45,TMAN:.8,READWAIT:1,ROTYW:.08,RUSHK:1.3,RUSHCL:.8,ZDROP:1,MANDROP:2,
 ROTMV:1.2,DEEPD:8,MLDIST:3,MLN:2,BLITZN:5,B_MINWAIT:.45,B_PRESS:1.5,B_OPEN:1.5,B_SHORT:.15,B_NEAR:.03,M_YARDW:0,Z_YARDW:.16,PICKTOP:8,SHORTYD:3,LONGYD:8,RZ:10,TWOFR:.3,
 LONG3:7,SHORT3:3,RUNSHORT:1.6,RUN3SHORT:1.8,SHARE_K:.5,NOADJ:0,NORP:0,RANDCALL:0,DEEPCALL:0,ST_LOOK:.7,ST_RANGE:14,ST_CLOSE:9,ST_JUKE:2.0,ST_SPACE:0,ST_JCD:.8,ST_EDGE:5,ST_GAIN:1,RUNSHARE:.35,OOBPAD:0,HOLE_GAIN:1,STEERCAP:1,HOLE_AHEAD:.5,HOLE_NEAR:3.5,HOLE_LAT:2.5,HOLE_K:2,EDGEPEN:0,EDGEW:3};
const CALLW0={base:{quick:.5,med:1,deep:.5},short:{quick:3,med:0,deep:-2},long:{quick:-1.5,med:1.5,deep:1.5},rz:{gl:1.2,deep:-3,quick:.5},twomin:{side:4},hi2:{deep:-.8,med:.5},hi1:{deep:.8},manlook:{quick:.4,med:.3}};
const SIDE=new Set(['out','corner','flat','comeback']);
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y),clampv=(x,a,b)=>Math.max(a,Math.min(b,x));
/* OPTIONAL obs.field = {h, y0?, w?, oob?}: the sidelines are at y = y0 and y = y0+h (y0 default 0; the phone is h 40, y0 0). w (length) is carried for the adapter, the brain does not use it.
   oob (yards, brain 1.2): the width of the strip along each sideline in which the GAME calls a ball out (the PC lab: 1.0). With oob > 0 the three margins that keep a ball or a receiver in play
   (aimed-throw clamp .3, receiver clamp .5, out-of-bounds guard .8) start at the edge of that strip: edge + oob + margin. The throw-away target keeps its own margin from the SIDELINE (y0+.3), because it must still land out.
   No oob (or 0): every number is what brain 1.1 used. Without a field F0 holds the phone's literal numbers (so nothing moves by even a rounding step). */
const F0={on:false,lo:0,hi:40,mid:20,clLo:.5,clHi:39.5,obLo:.8,obHi:39.2,taLo:.3,taHi:39.7,amLo:.3,amHi:39.7};
let _fKey=null,_fVal=F0;
function fieldOf(o,pad){const f=o&&o.field;if(!f||!(f.h>0)||!isFinite(f.h))return F0;const y0=isFinite(f.y0)?+f.y0:0,oob=(f.oob>0&&isFinite(f.oob))?+f.oob+(pad>0?+pad:0):0;if(f.h===40&&y0===0&&!oob)return F0;   /* the phone's own field = no field at all: nothing moves, not even the aimed-throw clamp */
 if(_fKey&&_fKey.h===f.h&&_fKey.y0===y0&&_fKey.oob===oob)return _fVal;const lo=y0,hi=y0+f.h;_fKey={h:f.h,y0,oob};
 _fVal={on:true,lo,hi,mid:(lo+hi)/2,clLo:lo+oob+.5,clHi:hi-oob-.5,obLo:lo+oob+.8,obHi:hi-oob-.8,taLo:lo+.3,taHi:hi-.3,amLo:lo+oob+.3,amHi:hi-oob-.3};return _fVal}

function makeBrain(opts){
 opts=opts||{};
 const skill=String(opts.skill||'default').toLowerCase();
 if(!PRESETS[skill])throw new Error('unknown skill '+skill);
 const PR=PRESETS[skill],OV=opts.params||{};
 const has=n=>OV[n]!=null&&OV[n]!=='';
 const K=(n,d)=>has(n)?+OV[n]:(n in PR?+PR[n]:d),KS=(n,d)=>has(n)?String(OV[n]):(n in PR?String(PR[n]):d);
 const C={};for(const n in DEFAULTS)C[n]=K(n,DEFAULTS[n]);
 const RUNSMODE=(r=>r==='off'?'':r)(KS('RUNS','')),RUNPLAYP=KS('RUNPLAY',''),PATP=KS('PAT','coin'),GO4P=KS('GO4','none');
 let RTLO=.1,RTHI=.25;{const s=KS('RT','');if(s){const a=s.split(',').map(Number);RTLO=a[0];RTHI=a.length>1?a[1]:a[0]}}
 const CALLW=JSON.parse(JSON.stringify(CALLW0));
 if(C.DEEPCALL){CALLW.base={quick:-1,med:.5,deep:2.5};CALLW.short={quick:1,med:0,deep:-.5};CALLW.hi2={deep:0,med:.5}}
 const FORCEPLAY=opts.forceCall||null;   /* a concept name every pass snap (the harness's CALL switch); 'random' = no call, the game picks */
 let FORCE=FORCEPLAY==='random'?'random':FORCEPLAY;
 if(!FORCE&&C.RANDCALL)FORCE='random';
 let rng=typeof opts.rng==='function'?opts.rng:_mb((opts.seed|0));
 const rnd=(a,b)=>a+rng()*(b-a),gauss=()=>{let u=0,v=0;while(!u)u=rng();while(!v)v=rng();return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v)};
 /* ---------- memory across plays ---------- */
 const mem={callcnt:{run:0,pass:0},lastJuke:-9};
 const T1={n:0,tsum:0,OPEN:0,PRESS:0,MAXWAIT:0,away:0,lost:0};
 const CNT={go4:0,two:0,pat:0,carries:0,jukes:0};
 const CALLS={};
 let P=null;          /* state of the current play */
 const snap=()=>({T1:Object.assign({},T1),CNT:Object.assign({},CNT),calls:Object.assign({},CALLS),callcnt:Object.assign({},mem.callcnt)});
 let G0={T1:{},CNT:{},calls:{},callcnt:{}};   /* totals at the start of this game (zero until newGame()) */
 let FEAT=null,PBREF=null;
 /* ---------- playbook features (obs.playbook: [{name, routes:[{t,d,end:{x,y}}]}], blockers already left out) ---------- */
 function buildFeat(pb){
  PBREF=pb;
  FEAT=pb.filter(q=>q.name!=='HAIL MARY').map(q=>{const rs=q.routes;const n=rs.length||1;const ends=rs.map(s=>s.end||{x:(s.d||0),y:s.y||20});
   return{q,n,rs,ends,quick:rs.filter(s=>(s.d||0)<=9).length/n,med:rs.filter(s=>(s.d||0)>=10&&(s.d||0)<=15).length/n,deep:rs.filter(s=>(s.d||0)>=16).length/n,side:rs.filter(s=>SIDE.has(s.t)&&(s.d||0)>=6).length/5}})}
 const glFeat=(f,gd)=>{const e=f.rs.map(s=>(s.d||0));let c=0;e.forEach(d=>{if(d>=gd-2&&d<=gd+8)c++});
  let pr=0;for(let i=0;i<f.rs.length;i++)for(let j=i+1;j<f.rs.length;j++){const a=e[i],b=e[j];if(a>=gd-2&&b>=gd-2&&a<=gd+8&&b<=gd+8&&Math.abs(f.ends[i].y-f.ends[j].y)<=5)pr++}
  return c+.25*pr};
 /* ---------- helpers on obs ---------- */
 const dist1=o=>Math.max(.5,Math.min(o.fd,100)-o.los);
 function preRead(o){const los=o.los;let deep=0,man=0;
  for(const d of o.defenders)if(d.x-los>=C.DEEPD)deep++;
  const eligible=o.receivers.filter(r=>r.route!=='block');
  for(const r of eligible){for(const d of o.defenders){if(d.k==='DL')continue;if(Math.abs(d.y-r.y)<=2.2&&d.x-los>=0&&d.x-los<=C.MLDIST){man++;break}}}
  return{deep,man,manLook:man>=C.MLN}}
 /* ---------- before the snap ---------- */
 function pickConcept(o,pre){
  const d1=dist1(o),gd=100-o.los;
  const half1End=o.clock>o.qLen*2&&o.clock<=o.qLen*2+o.qLen*C.TWOFR,gameEnd=o.clock<=o.qLen*C.TWOFR;
  const sit=['base'];if(d1<=C.SHORTYD)sit.push('short');if(d1>=C.LONGYD)sit.push('long');if(gd<=C.RZ)sit.push('rz');
  if((half1End||(gameEnd&&o.score.me<=o.score.op))&&!o.pat)sit.push('twomin');
  if(pre.deep>=2)sit.push('hi2');else sit.push('hi1');if(pre.manLook)sit.push('manlook');
  const sc=FEAT.map(f=>{let s=0;for(const k of sit){const w=CALLW[k];for(const n in w){s+=w[n]*(n==='gl'?glFeat(f,gd):f[n])}}return{f,s:s+rng()*.01}}).sort((a,b)=>b.s-a.s);
  const top=sc.slice(0,Math.max(1,C.PICKTOP)),pk=top[Math.floor(rng()*top.length)];
  return pk.f.q.name}
 function runOrPass(o,run){
  if(C.NORP)return rng()<run?'run':'pass';
  const d1=dist1(o),tot=mem.callcnt.run+mem.callcnt.pass,share=tot?mem.callcnt.run/tot:run;
  let p=Math.min(.9,Math.max(.05,run+C.SHARE_K*(run-share)));
  if(o.down===3&&d1>=C.LONG3)p=0;else if(o.down===3&&d1<=C.SHORT3)p=Math.min(.9,p*C.RUN3SHORT);else if(d1<=C.SHORTYD)p=Math.min(.9,p*C.RUNSHORT);
  return rng()<p?'run':'pass'}
 /* 4th down: none = kick or punt; short = go for it on 4th and 2 or less from the 45 on, and when trailing in the last half quarter from the 40 on */
 function goFor(o){if(GO4P!=='short')return false;const togo=dist1(o);
  if((togo<=2&&o.los>=45&&o.los<100)||(o.clock<=o.qLen*.5&&o.score.me<o.score.op&&o.los>=40)){CNT.go4++;return true}return false}
 /* extra point: coin = 50/50; kick = always kick; chart = a late-game chart (mine, not official): in the 4th quarter go for two when the lead after the touchdown is -2, -5 or +5, else kick */
 function patTwo(o){if(PATP==='kick'){CNT.pat++;return false}let t;if(PATP==='chart'){const d=o.score.me-o.score.op;t=o.clock<=o.qLen&&(d===-2||d===-5||d===5)}else t=rng()<.5;if(t)CNT.two++;CNT.pat++;return t}
 function pickRun(o){for(const r of o.runs)if(r&&r.id===RUNPLAYP)return r.id;return null}
 function offense(o){
  P=null;
  if(o.mode==='patchoice'){ /* the game is asking: extra point or two */
   return{type:patTwo(o)?'two':'xp'}}
  if(o.down===4&&!goFor(o)){return{type:o.los>=55?'fg':'punt'}}
  if(!FEAT||PBREF!==o.playbook)buildFeat(o.playbook);
  const pre=preRead(o);
  const type=runOrPass(o,C.RUNSHARE);mem.callcnt[type]++;
  if(type==='run')CNT.carries++;
  let play=null;
  if(type==='pass'){if(FORCE&&FORCE!=='random')play=FORCE;else if(!FORCE)play=pickConcept(o,pre);if(play)CALLS[play]=(CALLS[play]||0)+1}
  P={pre,next:0,pending:null,read:null,cover:null,rushSet:new Set(),blitz:false,man:false,zone:false,rot:false,rt:null,type};
  if(type==='run'&&RUNPLAYP&&Array.isArray(o.runs)){const rp=pickRun(o);if(rp)return{type,play,go4:o.down===4,runPlay:rp}}   /* 1.3: only when the adapter lists its run plays (obs.runs) and the param RUNPLAY names one */
  return{type,play,go4:o.down===4}}
 /* ---------- after the snap: predicting a receiver, scoring him ---------- */
 const airSpd=(o,x)=>{const fl=o.bullet?0:clampv((x-o.los-10)/15,0,1);return o.ballSpeed*(1-.18*fl)};
 function predictRec(r,t,F){
  F=F||F0;let x=r.x,y=r.y,i=0,left=r.spd*t;const path=r.path;
  for(let g=0;g<20&&left>0;g++){
   const pt=path[i];
   if(!pt){if(r.cont){const a=r.lastLeg[1],b=r.lastLeg[0];const ux=a.x-b.x,uy=a.y-b.y,L=Math.hypot(ux,uy)||1;x+=ux/L*left;y+=uy/L*left}break}
   const d=Math.hypot(pt.x-x,pt.y-y);
   if(d<=left){x=pt.x;y=pt.y;left-=d;i++}else{x+=(pt.x-x)/d*left;y+=(pt.y-y)/d*left;left=0}}
  return{x,y:clampv(y,F.clLo,F.clHi)}}   /* a route that leaves the field is held at the sideline band (phone: 0.5..39.5) */
 const maxThrow=o=>(28+3*o.qb.arm)*(o.bullet?.7:1);
 function lead(o,r,extra){const q=o.qb,F=fieldOf(o,C.OOBPAD);let p={x:r.x,y:r.y},tf=dist(q,r)/airSpd(o,r.x);
  for(let i=0;i<4;i++){p=predictRec(r,extra+tf,F);tf=Math.max(.3,dist(q,p)/airSpd(o,p.x))}
  return{p,tf}}
 function scoreRec(o,r,ctx){
  const F=fieldOf(o,C.OOBPAD),q=o.qb,{p,tf}=lead(o,r,ctx.rtMean),arr=ctx.rtMean+tf,h=Math.min(arr,C.PREDH);let sep=12;
  for(const d of o.defenders){const dx=d.x+d.vx*h,dy=d.y+d.vy*h;const s=Math.hypot(dx-p.x,dy-p.y);if(s<sep)sep=s}
  const over=Math.max(0,dist(q,p)-maxThrow(o));
  let s=sep-C.ARMPEN*over+ctx.yardw*(p.x-o.los)-((p.y<=F.obLo||p.y>=F.obHi)?C.OBPEN:0);
  if(C.EDGEPEN&&F.on){const ed=Math.min(p.y-F.lo,F.hi-p.y);if(ed<C.EDGEW)s-=C.EDGEPEN*(C.EDGEW-Math.max(0,ed))}   /* 1.3: sideline habit, default 0 = off */
  if(ctx.blitz)s+=C.B_NEAR*Math.max(0,12-(p.x-o.los))-C.B_SHORT*Math.max(0,p.x-o.los-6);
  return{r,s,sep,p}}
 function throwAway(o){const F=fieldOf(o,C.OOBPAD);let best=null,bd=-1;for(const y of[F.taLo,F.taHi]){const x=o.los+C.TAX;let m=99;for(const d of o.defenders)m=Math.min(m,Math.hypot(d.x-x,d.y-y));if(m>bd){bd=m;best=({x,y})}}
  return{throw:{x:best.x,y:best.y,bullet:false}}}
 /* reading the defense from how it MOVES (the observation the offense really has) */
 function readRush(o){const t=o.t,q=o.qb;let rush=0;const set=new Set();
  o.defenders.forEach((d,i)=>{const p0=o.preSnap.defenders[i],disp=Math.hypot(d.x-p0.x,d.y-p0.y),cl=dist(p0,q)-dist(d,q);
   if(disp<C.RUSHK*t&&cl>=C.RUSHCL*disp){rush++;set.add(i)}});
  return{rush,set}}
 function readCover(o){let drop=0,rot=0,cov=0;
  o.defenders.forEach((d,i)=>{if(P.rushSet.has(i))return;cov++;const p0=o.preSnap.defenders[i],dx=d.x-p0.x;
   if(p0.x-o.los>=C.DEEPD&&dx<=-C.ROTMV)rot++;
   if(dx>=C.ZDROP)drop++});
  return{mir:cov-drop,drop,rot,cov,man:drop<=C.MANDROP}}
 function fire(o){
  const why=P.pending.why;let r=o.receivers.find(x=>x.id===P.pending.rid),away=false;   /* the receiver as he is NOW (the game's object moves between the decision and the release) */
  if(why!=='OPEN'){
   const ctx={rtMean:0,blitz:!!P.blitz,yardw:(P.man?C.M_YARDW:P.zone?C.Z_YARDW:C.YARDW)+(P.rot?C.ROTYW:0)};let best=null;
   for(const x of o.receivers){if(x.route==='block')continue;const sr=scoreRec(o,x,ctx);if(!best||sr.s>best.s)best=sr}
   if(!best||best.sep<C.DEAD)away=true;else r=best.r}
  const t=o.t;T1.n++;T1.tsum+=t;P.why=why;P.tt=t;
  if(away){P.away=1;T1.away++;T1[why]++;return throwAway(o)}
  T1[why]++;
  const {p}=lead(o,r,0);
  const tx=p.x+gauss()*C.AIMERR;let ty=p.y+gauss()*C.AIMERR;
  const F=fieldOf(o,C.OOBPAD);if(F.on)ty=clampv(ty,F.amLo,F.amHi);   /* only when the adapter sent a field: an aimed throw never leaves it (the phone path is untouched) */
  return{throw:{x:tx,y:ty,bullet:false}}}
 function passTick(o){
  const t=o.t;
  if(!P.rt)P.rt=rnd(RTLO,RTHI);
  const STEP2=true;
  if(STEP2&&!P.read&&t>=C.TREAD){const r=readRush(o);P.read=r;P.rushSet=r.set;P.blitz=r.rush>=C.BLITZN&&!C.NOADJ;P.readInfo={rush:r.rush}}
  if(STEP2&&P.read&&!P.cover&&t>=C.TMAN){const c=readCover(o);P.cover=c;P.man=c.man&&!C.NOADJ;P.zone=!c.man&&!C.NOADJ;P.rot=c.rot>0&&!C.NOADJ;P.readInfo=Object.assign(P.readInfo||{},{man:c.man,mir:c.mir,rot:c.rot,cov:c.cov})}
  if(P.pending){if(t>=P.pending.at)return fire(o);return null}
  if(t<P.next)return null;P.next=t+C.TICK;
  const blitz=!!P.blitz,minwait=blitz?C.B_MINWAIT:(STEP2&&C.READWAIT&&!C.NOADJ?Math.max(C.MINWAIT,C.TMAN):C.MINWAIT),open=blitz?C.B_OPEN:C.OPEN,press=C.PRESS*(blitz?C.B_PRESS:1);
  if(t<minwait)return null;
  const ctx={rtMean:(RTLO+RTHI)/2,blitz,yardw:(P.man?C.M_YARDW:P.zone?C.Z_YARDW:C.YARDW)+(P.rot?C.ROTYW:0)};
  let best=null;for(const r of o.receivers){if(r.route==='block')continue;const sr=scoreRec(o,r,ctx);if(!best||sr.s>best.s)best=sr}
  if(!best)return null;
  const q=o.qb;let dq=99;for(const d of o.defenders){const s=dist(d,q);if(s<dq)dq=s}
  let why=null;if(best.s>=open)why='OPEN';else if(dq<=press)why='PRESS';else if(t>=C.MAXWAIT)why='MAXWAIT';
  if(why)P.pending={at:t+P.rt,why,rid:best.r.id};
  return null}
 /* ---------- steering the ball carrier (skill strong: RUNS=steer) ---------- */
 /* OPTIONAL obs.run = {hole:{x,y}} (the play's designed hole, same axes as the rest). Follow it while it is ahead of the carrier and the nearest defender is not in the way;
    otherwise return null and the caller falls back to today's rule. Never asks for the lab's "brake" (the action has one steer number, -1..1 across the field). */
 function holeSteer(o,F){
  const r=o.runner,h=o.run&&o.run.hole;if(!r||!h||!isFinite(h.x)||!isFinite(h.y))return null;
  if(!(h.x-r.x>C.HOLE_AHEAD))return null;
  const dy=h.y-r.y,sg=Math.sign(dy);let nd=null,nn=99;
  for(const d of o.defenders){const dx=d.x-r.x;if(dx<-1)continue;const dd=Math.hypot(dx,d.y-r.y);if(dd<nn){nn=dd;nd=d}}
  if(nd&&nn<=C.HOLE_NEAR&&sg!==0&&Math.sign(nd.y-r.y)===sg&&Math.abs(nd.y-r.y)<=Math.abs(dy)+.5&&Math.abs(nd.y-r.y)<C.HOLE_LAT)return null;   /* he stands between me and the hole */
  let sv=clampv(dy/C.HOLE_K,-1,1);
  const E=C.ST_EDGE;if(r.y<F.lo+E)sv=Math.max(sv,(F.lo+E-r.y)/E);if(r.y>F.hi-E)sv=Math.min(sv,-(r.y-(F.hi-E))/E);
  return{steer:clampv(sv*C.ST_GAIN*C.HOLE_GAIN,-C.STEERCAP,C.STEERCAP)}}
 function steerTick(o){
  const r=o.runner;if(!r)return null;
  if(RUNSMODE==='steerrun'&&o.type!=='run')return null;
  const F=fieldOf(o,C.OOBPAD);
  const th=[];
  for(const d of o.defenders){const dx=d.x-r.x,dy=d.y-r.y;if(dx<-2)continue;const dd=Math.hypot(dx,dy);if(dd>C.ST_RANGE)continue;th.push({d,dd})}
  th.sort((a,b)=>a.dd-b.dd);
  let sv=0;
  if(th.length){
   const n=th[0],t=Math.min(C.ST_LOOK,n.dd/Math.max(6,r.spd||9));
   const lat=x=>(x.d.y+x.d.vy*t)-(r.y+r.vy*t);
   const py=lat(n),s=Math.abs(py)<.4?(r.y<F.mid?1:-1):Math.sign(py);
   const same=th.length>1&&Math.sign(lat(th[1]))===s;
   const closeness=clampv(1.3-n.dd/C.ST_CLOSE,.25,1);
   if(!same)sv=-s*closeness;else if(Math.abs(py)<2.5)sv=-s*closeness*.6;else sv=0}
  const E=C.ST_EDGE;if(r.y<F.lo+E)sv=Math.max(sv,(F.lo+E-r.y)/E);if(r.y>F.hi-E)sv=Math.min(sv,-(r.y-(F.hi-E))/E);
  const act={steer:clampv(sv*C.ST_GAIN,-C.STEERCAP,C.STEERCAP)};
  const t=o.t;
  if(!(r.jcd>0)&&t-mem.lastJuke>=C.ST_JCD){
   for(const d of o.defenders){const dd=dist(d,r);if(dd<C.ST_JUKE&&((d.x-r.x)*(d.vx-r.vx)+(d.y-r.y)*(d.vy-r.vy))<0){if(C.ST_SPACE&&o.defenders.some(q=>q!==d&&dist(q,r)<C.ST_SPACE))break;/* v0.87 (PC SIM, ST_SPACE): a move needs space: no move with a second man within ST_SPACE yd (in traffic he just runs) */act.juke=true;mem.lastJuke=t;CNT.jukes++;break}}}
  return act}
 /* ---------- kicks: aim for the wind, power for the distance (obs.kick = {dist, maxR, wind}) ---------- */
 function kickTick(o){const a=o.kick;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;return{kick:{aim:-ao*10,power:140*pw}}}
 function tick(o){
  if(o.phase==='kickaim')return kickTick(o);
  if(!P)return null;
  if(o.phase==='back'&&o.type==='pass')return passTick(o);
  if(o.phase==='run'){
   if(o.run){const a=holeSteer(o,fieldOf(o,C.OOBPAD));if(a)return a}   /* obs.run only: any skill follows the hole while it is clear */
   if(RUNSMODE)return steerTick(o)}
  return null}
 return{
  skill,params:C,offense,tick,version:BRAIN_VERSION,
  T1,CNT,CALLS,callcnt:mem.callcnt,cur(){return P},setForce(f){FORCE=f||null;if(!FORCE&&C.RANDCALL)FORCE='random'},   /* live counters (the harness reads them), the current play's state, a switch for the matrix harness */
  defense(obs){return null},   /* BOTS chat B writes the defensive brain (def-*.js); nothing here */
  reseed(n){rng=_mb(n|0)},
  setRng(f){rng=f},
  newGame(){P=null;G0=snap()},   /* also restarts gameStats() */
  gameStats(){const n=snap(),d=(a,b)=>{const r={};for(const k in a)r[k]=typeof a[k]==='number'?a[k]-(b&&b[k]||0):a[k];return r};
   const T=d(n.T1,G0.T1),calls=d(n.calls,G0.calls),cc=d(n.callcnt,G0.callcnt);
   return{throws:T.n,releaseSum:T.tsum,releaseMean:T.n?T.tsum/T.n:0,why:{OPEN:T.OPEN,PRESS:T.PRESS,MAXWAIT:T.MAXWAIT,away:T.away},lost:T.lost,
    runCalls:cc.run,passCalls:cc.pass,concepts:calls,carries:d(n.CNT,G0.CNT).carries,jukes:d(n.CNT,G0.CNT).jukes,goForIt:d(n.CNT,G0.CNT).go4,two:d(n.CNT,G0.CNT).two,pat:d(n.CNT,G0.CNT).pat}},   /* this game only (since newGame(); a brain that never had newGame() counts from creation) */
  stats(){return{T1:Object.assign({},T1),CNT:Object.assign({},CNT),calls:Object.assign({},CALLS),callcnt:Object.assign({},mem.callcnt)}},
  lastRead(){return P&&P.readInfo?Object.assign({},P.readInfo):null},   /* what the brain thought it saw (for a log; compare with the adapter's truth) */
  runsMode:RUNSMODE,runShare:C.RUNSHARE
 }}
if(typeof module!=='undefined'&&module.exports)module.exports={makeBrain,PRESETS,_mb,BRAIN_VERSION};

return module.exports.makeBrain; })();

/* ---- brain-adapter.js ---- */
/* brain-adapter.js - v0.18 (BRAIN ADAPTER, stage 1); v0.20 adds the brain 1.1 inputs (see THE v0.20 INPUTS below); v0.21 adds the brain 1.2 inputs (field.oob, brake ON); v0.22 adds the brain 1.3 inputs (obs.runs, call.runPlay, run play default outside). The PC lab's side of "one brain, three adapters" (claude/pixel-pigskin-bots-plan.md section 2).
   The brain (src/brain.js = D:\PigskinBots\brain.js, copied byte for byte, never edited here) is plain JavaScript: an observation goes in, an action comes out. It has no game code.
   This file is the DRIVER: it builds the brain's observation from the lab's sim and game state, and turns the brain's action into the SAME actions a human's controller makes
   (game.act CALL / PICK, sim actions SNAP, THROW_AT, STEER, JUKE). It runs in node (tests, test/brain_run.js) and in the page (stage 2). No DOM, no input, no Math.random, no Date.now.
   It only READS sim.state / game.state (it copies what it reads; nothing is changed) and never calls drainEvents. The sim files are untouched.

   THE CONTRACT: claude/pixel-pigskin-brain-interface.md. Section 6 (adapter obligations) is followed like this:
     1. the same playbook ARRAY OBJECT is passed to brain.offense every call (built once, concept order = PLAYS order);
     2. the pre-snap defender snapshot is taken after the call is applied and the play rebuilt, before SNAP, and kept for the whole play;
     3. tick() is called at every sim step of the dropback and the run (1/60 s), and a returned throw is applied in the same step;
     4. receiver ids are the index in sim.state.targets (stable for the play); path = only the route points NOT YET reached;
     5. one brain per game (per createBrainPlayer), never per play.

   COORDINATES AND UNITS (tested in test/brain_adapter.js):
     brain x = lab x - 10   (the lab's field is 120 long with two 10 yd end zones; the brain's x is yards from the offense's own goal line, 0..100, the goal line at 100 = the lab's GOAL_X 110)
     brain y = lab y - PHONE_Y0 (6.65)   (the lab's field is 53.3 wide; the brain's is 40. The lab's plays, receivers and defenders are ALREADY built in the phone's 0..40 units plus this same shift,
                                          so this is a pure translation: every distance the brain measures is a true lab distance, nothing is scaled.)
     What it costs: the brain's sidelines (y 0 and 40) sit 6.65 yd INSIDE the lab's real sidelines, so (a) its own idea of "out of bounds" (OBPEN at y <= .8 or >= 39.2) and its sideline steering are 6.65 yd early,
     (b) a route that runs into the lab's extra strip (y < 0 or > 40 in brain units) is predicted by the brain as ending at y .5 / 39.5 (it clamps), and (c) a throw-away to y .3 / 39.7 would land IN BOUNDS in the lab.
     (c) is fixed here: when the brain says it is throwing the ball away (brain.cur().away), the spot is moved to the lab's real sideline (y 0.4 or 52.9: out of bounds, the same effect as in the phone). (a) and (b) are left as they are and reported.
   THE v0.20 INPUTS (brain 1.1, claude/pixel-pigskin-brain-interface.md sections 3 and 4; every one is optional for the brain, and the options below switch each off again):
     field   {w: 120, h: 53.3, y0: -6.65} on EVERY obs (presnap, patchoice, every tick): the lab's sidelines as they appear in brain y (brain y = lab y - 6.65, so lab y 0 is brain -6.65 and lab y 53.3 is brain 46.65).
             Built from CFG.FIELD_LEN, CFG.FIELD_W and BA_DY, never typed in. With it the brain's own throw-away comes back at lab y 0.3 or 53.0 and the AWAY_Y override below is NOT applied (it stays only for field:false).
     run     {hole:{x, y}} on every tick of the run phase of a DESIGNED run play (never after a catch): x = S.los - 10 + RUNPLAYS[id].hole[0], y = FIELD_W/2 + RUNPLAYS[id].hole[1] - 6.65
             (hole[0] = yards past the line, hole[1] = yards from the field's centre line, both in lab yards; the lab's own scripted run bot reads them the same way). The play's design, never truth about the defense.
     brake   steer x = 1 instead of 0 while the brain steers a run (option brake; default OFF in v0.20, ON from v0.21).
   THE v0.21 INPUTS (brain 1.2, claude/pixel-pigskin-bots-brain-lab-report-2.md section 7):
     field.oob  CFG.OOB_MARGIN (1.0 yd) inside the very same frozen field object on every obs (option oob:false leaves it out). The brain keeps its aimed throws, predicted routes and out-of-bounds guard
                outside that strip; the throw-away still goes to y0+.3 / y0+h-.3 (it must land out).
     brake   default ON (option brake:false and the page setting AI RUN BRAKE turn it off): steer {x:1, y}. The sim brakes only for x < 0; a unit steer vector with y large costs speed, x = 1 damps the sideways part.
     preset mid  (a brain preset, nothing to do in the adapter).
   THE v0.22 INPUTS (brain 1.3, claude/pixel-pigskin-bots-run-choice-report.md, the list at its end):
     obs.runs   [{id, hole:{x, y}}] for every id in CFG.RUNPLAYS on every PRESNAP observation (x = los + hole[0], y = FIELD_W/2 + hole[1] - 6.65, from the config; one frozen array per los). Option runsObs (default true; false = the v0.21 calls).
     call.runPlay  the brain's answer for type 'run' (its param RUNPLAY; lab, mid and real ask for 'outside'): it is run instead of the option runPlay, and ITS hole goes in obs.run on every tick of the run.
     runPlay option default is now 'outside' (was 'inside'); it decides for brains that do not ask (tester, casual ...) and when runsObs is false.
     counters brain.newGame() when the player is made (one brain per game), P.gameStats() = brain.gameStats().
   THE CLOCK: the brain's seconds are the sim's game seconds (state.t). The lab's pace factor (GAME_SPEED .61) belongs to the caller's real-time clock, never to the sim, so the brain never sees it. */

const BA = {
  DX: 10,                    /* lab x -> brain x */
  RUN_PLAY: 'outside',       /* the brain's "run" is one thing; the lab has four run plays. v0.22: OUTSIDE is the default (the best fixed play in 200-game tables, BOTS chat A's run-choice report; v0.18 to v0.21 used the inside run). The brain may ask for another one (obs.runs / call.runPlay, option runsObs) */
  AWAY_Y: [0.4, 52.9],       /* the lab sidelines (out of bounds is within OOB_MARGIN 1.0 of the edge) */
};
const BA_DY = PHONE_Y0;      /* lab y -> brain y: y - 6.65 (config.js) */

/* ---------- the playbook: [{name, routes:[{t, d, y, end:{x,y}}]}], blockers left out. Built ONCE (the brain caches its features of this very array). ---------- */
let BA_PLAYBOOK = null;
function brainPlaybook() {
  if (BA_PLAYBOOK) return BA_PLAYBOOK;
  BA_PLAYBOOK = PLAYS.map(function (pl) {
    const geom = playGeom(pl);      /* x from the line, y in the phone's 0..40 (the lab's shift removed) */
    const routes = [];
    pl.p.forEach(function (s, i) {
      if (s.t === 'BLOCK') return;
      const pts = geom[i].pts, last = pts[pts.length - 1];
      routes.push({ t: s.t.toLowerCase(), d: s.d, y: s.y, end: { x: last.x, y: last.y } });
    });
    return { name: pl.name, routes: routes };
  });
  return BA_PLAYBOOK;
}

/* ---------- plain readers (they copy; nothing is changed) ---------- */
function baXf(p) { return { x: p.x - BA.DX, y: p.y - BA_DY, vx: p.vx || 0, vy: p.vy || 0 }; }
function baDef(p) { const o = baXf(p); o.k = p.role.slice(0, 2); return o; }
function baDefenders(S) { const out = []; for (let i = 0; i < S.players.length; i++) { const p = S.players[i]; if (p.side === 'def') out.push(baDef(p)); } return out; }
function baPlayer(S, id) { for (let i = 0; i < S.players.length; i++) if (S.players[i].id === id) return S.players[i]; return null; }
function baQB(S) { if (S.trick && S.trick.thrower) return baPlayer(S, S.trick.thrower);      /* v2.02: the halfback pass */ for (let i = 0; i < S.players.length; i++) if (S.players[i].role === 'QB') return S.players[i]; return null; }
/* the speed of an ordinary ball at the line (the sim's airSpeed(arm, lob, 0)); the brain slows it for deep throws itself, the way the sim's float does */
function baBallSpeed(arm) { const C = activeCfg(); return (C.ARM_BASE + C.ARM_PER * arm) * C.LOB_MULT * C.THROW_K; }      /* v0.28: the REALISM config in use */
/* the points of a receiver's route that are still ahead of him, in brain units. The start point (cum 0) is never ahead. */
function baPath(r) {
  const out = []; if (!r.route || r.mode !== 'route') return out;
  for (let i = 1; i < r.route.length; i++) if (r.cum[i] > r.dist + 1e-9) out.push({ x: r.route[i].x - BA.DX, y: r.route[i].y - BA_DY });
  return out;
}
function baLastLeg(r) {
  if (!r.route || r.route.length < 2) return null;
  const n = r.route.length, b = r.route[n - 2], a = r.route[n - 1];
  return [{ x: b.x - BA.DX, y: b.y - BA_DY }, { x: a.x - BA.DX, y: a.y - BA_DY }];
}

/* ============================================================================================================================================
   createBrainPlayer({host, skill, seed, params, makeBrain, runPlay})
   host = { game, sim(), rebuild() }  game = the createGame object; sim() = the sim now on the field (or one that can be shown); rebuild() = build the play again from the game's standing call
   (the lab: newPlay(); the headless runner: cur = game.newSim()). The player never builds a sim itself.
   ============================================================================================================================================ */
function createBrainPlayer(o) {
  const host = o.host, game = host.game, GS = game.state;
  const mk = o.makeBrain || (typeof makeBrain !== 'undefined' ? makeBrain : null);
  if (!mk) throw new Error('createBrainPlayer: no makeBrain (src/brain.js is not loaded)');
  const RUFIX = (function () { const c = activeCfg(); return !!(c.BODY && c.BODY.RUSH && c.BODY.RUSH.ON && c.BODY.RUSH.HELD_FIX); })();      /* v1.49 */
  const QPICK = (function () { const c = activeCfg(); return !!(c.BODY && c.BODY.QBPICK && c.BODY.QBPICK.EV && PC_AIQB.EV && PC_AIQB.EV.ON); })();      /* v1.64: on the run, under pressure and at his clock he takes the open man worth the most (expected yards), not the most open one (missing = the most open) */
  const RTAFT = (function () { const c = activeCfg(); return c.BODY && c.BODY.QBRHY && c.BODY.QBRHY.RT_AFTER !== undefined ? c.BODY.QBRHY.RT_AFTER : null; })();      /* v1.61: the AI QB's rhythm (missing = READS.RT_LEAD as before) */
  const RUDS = (function () { const c = activeCfg(); return !!(c.BODY && c.BODY.RUSH && c.BODY.RUSH.ON && c.BODY.RUSH.DROP_SEE); })();      /* v1.61 (RUSH.DROP_SEE): pressure is seen during the drop too, from RUSH.SEE s (missing = the old early return) */
  const RUSEE = (function () { const c = activeCfg(); return c.BODY && c.BODY.RUSH && c.BODY.RUSH.ON && c.BODY.RUSH.SEE ? c.BODY.RUSH.SEE : 0; })();      /* v1.49: he sees pressure from SEE s (before: only once his drop and hitch were done) */
  const SIMQ = o.qbSense !== false && (function () { const c = activeCfg(); return !!(c.BODY && c.BODY.PRO); })();      /* v0.50: built in SIM (the lab makes a new brain player per game) */
  const brain = mk({ skill: o.skill || 'tester', seed: o.seed === undefined ? 1 : o.seed, params: SIMQ && o.simTune !== false ? Object.assign({}, PC_AIQB.PARAMS, o.params || {}) : o.params });      /* v0.50: in SIM a more patient passer (PC_AIQB.PARAMS) */
  const pb = brainPlaybook(), runPlay = RUNPLAYS_ALL[o.runPlay] ? o.runPlay : BA.RUN_PLAY;      /* v0.22: an unknown id falls back to the default; the old v0.21 behavior is {runPlay:'inside', runsObs:false} */
  /* v0.20 options. field and runHole default ON (the lab's way of calling brain 1.1); field:false / runHole:false give the v0.19 observations again (the comparison runs and the old tests use them). */
  const INSET = +o.fieldInset || 0;      /* an experiment, default 0 (the true sidelines): tell the brain the field is INSET yards narrower on each side (the lab calls a ball within OOB_MARGIN 1.0 of the sideline out; the brain's own margins are .3 to .8) */
  /* v0.21: field.oob (brain 1.2) = the lab's OOB_MARGIN from the config (the width of the strip along each sideline in which the SIM calls a ball out: sim.js resolveLanding, y <= OOB_MARGIN or y >= FIELD_W - OOB_MARGIN). Option oob:false leaves it out (the v0.20 field), oob:<number> sends that number (tests). */
  const OOB = o.oob === false ? null : (typeof o.oob === 'number' ? o.oob : CFG.OOB_MARGIN);
  const FIELD = o.field === false ? null : Object.freeze(o.field && typeof o.field === 'object' ? o.field : (function () { const f = { w: CFG.FIELD_LEN, h: CFG.FIELD_W - 2 * INSET, y0: -BA_DY + INSET }; if (OOB !== null) f.oob = OOB; return f; })());
  /* v0.22 (brain 1.3, interface section 9): option runsObs, default ON. On every presnap observation the adapter lists the lab's run plays with their holes (obs.runs, brain units, from the config); when the brain answers type 'run' with call.runPlay = one of those ids, that play is run (and its hole goes in obs.run on every tick of it); otherwise the option runPlay decides, as in v0.21. runsObs:false = the v0.21 observations and calls exactly. */
  const RUNSOBS = o.runsObs !== false;
  const RUNS_BY_LOS = {};      /* the list depends on the line of scrimmage only (its x); one frozen array per los, so the same los gives the very same object */
  function runsFor(los) { const k = String(los); if (RUNS_BY_LOS[k]) return RUNS_BY_LOS[k]; return (RUNS_BY_LOS[k] = Object.freeze(Object.keys(CFG.RUNPLAYS).map(function (id) { const hl = CFG.RUNPLAYS[id].hole; return Object.freeze({ id: id, hole: Object.freeze({ x: los + hl[0], y: CFG.FIELD_W / 2 + hl[1] - BA_DY }) }); }))); }
  const RUNHOLE = o.runHole !== false, BRAKE = o.brake !== false, HOLE_FLIP = !!o.holeFlip;      /* holeFlip is a test switch (the sign check): the hole's y is mirrored about the centre line */
  if (brain.newGame) brain.newGame();      /* the zero point of brain.gameStats() (a brain 1.0 has neither; the adapter still runs it) */
  const P = {
    brain: brain, playbook: pb, runId: null, held: null, snap: null, type: null, call: null, jukeT: -9, lastTruth: null, log: [], thrown: false,
    plays: 0, calls: { pass: 0, run: 0, punt: 0, fg: 0, go: 0, xp: 0, two: 0 }, errors: [],
  };

  /* ----- the pre-snap observation: mode 'presnap' (and 'patchoice' for the extra point box) ----- */
  function buildPre(sim, mode) {
    const g = GS, two = g.phase === 'two';
    const los = two ? PC_GAME.TWO_LOS : g.los, fd = two ? 100 : g.fd;
    const o2 = { mode: mode, down: two ? 1 : g.down, los: los, fd: fd, clock: g.clock, qLen: g.qLen, pat: two, score: { me: g.score[0], op: g.score[1] }, playbook: pb, defenders: [], receivers: [] };
    if (FIELD) o2.field = FIELD; if (RUNSOBS && mode === 'presnap') o2.runs = runsFor(los);      /* v0.22: the run plays and their holes, on the play-call observation only (not the extra-point box, not a tick) */
    if (sim && mode === 'presnap') {
      const S = sim.state; o2.defenders = baDefenders(S);
      S.targets.forEach(function (id, i) { const r = baPlayer(S, id), q = baXf(r); o2.receivers.push({ id: i, x: q.x, y: q.y, route: r.rtype.toLowerCase() }); });
    }
    return o2;
  }
  /* ----- the in-play observation ----- */
  function buildTick(sim, phase) {
    const S = sim.state, qb = baQB(S), q = baXf(qb);
    const ob = { phase: phase, type: S.run ? 'run' : 'pass', t: S.t, los: S.los - BA.DX, qb: { x: q.x, y: q.y, arm: qb.rt.arm }, bullet: false, ballSpeed: baBallSpeed(qb.rt.arm),
      defenders: baDefenders(S), preSnap: { defenders: P.snap }, receivers: [], runner: null };
    S.targets.forEach(function (id, i) {
      const r = baPlayer(S, id), p = baXf(r);
      ob.receivers.push({ id: i, x: p.x, y: p.y, spd: r.spd, route: r.rtype ? r.rtype.toLowerCase() : 'block', path: baPath(r), cont: !!r.cont, lastLeg: baLastLeg(r) });
    });
    if (FIELD) ob.field = FIELD;
    if (phase === 'run') {
      const c = baPlayer(S, S.ball.carrier), p = baXf(c);
      ob.runner = { x: p.x, y: p.y, vx: p.vx, vy: p.vy, spd: c.spd, jcd: Math.max(0, P.jukeT + CFG.RUN.JUKE_CD - S.t) };
      if (RUNHOLE && S.run) { const hl = RUNPLAYS_ALL[P.runId || runPlay].hole; ob.run = { hole: { x: S.los - BA.DX + hl[0], y: CFG.FIELD_W / 2 + (S.bd || 0) + ((HOLE_FLIP ? -1 : 1) * (S.flip ? -1 : 1) * hl[1]) - BA_DY } };      /* v1.45: the hole moves with the ball (hash) and turns over with a flipped run */
        if ((RUNPLAYS_ALL[P.runId || runPlay].read || S.runReadOn) && sim.info && sim.info.runRead) { const rr = sim.info.runRead(); if (rr) ob.run.hole.y = c.y + rr.y / 0.9 * 2.5 - BA_DY; } }      /* v0.88 (SIM): a read play (OUTSIDE ZONE): the hole is the lane the back's read picks (sim.info.runRead: bounce, the hole, cut up or cut back), not a fixed spot */      /* a designed run only: after a catch (S.run false) there is no hole */
    }
    return ob;
  }
  function truthOf(sim) {      /* what the brain must NOT see (contract section 5): kept for logs only */
    const S = sim.state; let man = 0, zone = 0, rush = 0;
    S.players.forEach(function (p) { if (p.side !== 'def') return; if (p.mode === 'rush') rush++; else if (p.cov && p.cov.type === 'man') man++; else if (p.cov) zone++; });
    return { scheme: S.live ? S.live.scheme : null, look: S.live ? S.live.look : null, defense: S.defense, rush: rush, man: man, zone: zone };
  }

  /* v1.29 (SIM, PC_AIQB.CALL) RUN OR PASS BY THE SITUATION (owner, Dec 20 2026: step 3 of the decision plan; "this is a more pass happy game ... allow for that style").
     The chance he calls a run: NFL-like by down and distance (RUN[down] by yards to go: about half on 1st-and-10, most on 3rd-and-1, almost none on
     3rd-and-long), more near the goal line, more when protecting a 4th-quarter lead, far less when behind late or in a 2-minute drill; then times the
     team's style (STYLE: BALANCED about 42% runs over a game like the NFL average, PASS about 30%, AIR about 20%). Which run: by the yards to go (MIX). */
  P.style = o.callStyle || null;      /* the team's style (lab setting AI OFFENSE STYLE), else PC_AIQB.CALL.STYLE */
  function callStyle() { const C0 = PC_AIQB.CALL; return (P.style && C0.LEAN[P.style] !== undefined) ? P.style : C0.STYLE; }
  function runChance(o) {
    const C0 = PC_AIQB.CALL, togo = Math.max(1, o.fd - o.los), dn = Math.min(4, Math.max(1, o.down)), tbl = C0.RUN[dn];
    let p = tbl[tbl.length - 1][1]; for (let i = 0; i < tbl.length; i++) if (togo <= tbl[i][0]) { p = tbl[i][1]; break; }
    if (dn === 1 && togo > 10) p = C0.FIRST_LONG;
    if (100 - o.los <= C0.GOAL_R) p += C0.GOAL_ADD;
    const qL = o.qLen || 900, half = o.clock > qL * 2 ? o.clock - qL * 2 : o.clock, lead = (o.score.me || 0) - (o.score.op || 0);
    if (o.clock <= qL && lead >= C0.LEAD_PTS) p *= C0.LEAD_K;      /* 4th quarter, ahead: run the clock */
    else if ((o.clock <= qL && lead <= -C0.TRAIL_PTS) || (half <= C0.TWO_MIN && lead <= 0)) p *= C0.HURRY_K;      /* behind late, or a 2-minute drill: throw */
    return Math.max(0, Math.min(0.9, p * C0.LEAN[callStyle()]));
  }
  /* v1.39 (SIM, PC_AIQB.AUD) THE AI QB'S AUDIBLE: with motion, the tell says man or zone (a zone tell can be a man defense that bumped, AUD.BUMP_P).
     From the coordinator's measured table (BODY.DC.EV.MAT: what each defense gives up to a short, middle or deep pass), what each kind is worth against the
     defenses that fit the tell, against what it is worth on average; if another kind gains AUD.MIN more than his call's kind, he checks to a play of that kind. */
  function shellOf(S) {      /* v1.40: how many deep safeties he sees before the snap (9+ yd off the ball, 0-2) */
    let n = 0; S.players.forEach(function (p) { if (p.side === 'def' && (p.pos === 'S' || p.pos === 'CB' || p.pos === 'DB') && p.x - S.los >= 9) n++; }); return Math.min(2, n);
  }
  function audibleFor(sim, o, id) {
    const S = sim.state, m = S.motion, A = PC_AIQB.AUD, B = activeCfg().BODY, EV = B && B.DC && B.DC.EV;
    const SH = A.SHELL_ON ? A.SHELL : null, sh = shellOf(S); if (A.DUMP) A.DUMP.push([S.live && S.live.scheme, sh, m ? m.tell : null]);      /* v1.40: the measuring hook (aiqb AQ="AUD.DUMP=[]") */
    if ((!m && !SH) || !EV || !EV.MAT) return null;
    const togo = Math.max(1, o.fd - o.los), GE = EV.GE || [1, 2, 3, 5, 7, 10, 15];
    const ge = function (row) { for (let i = 0; i < GE.length; i++) if (GE[i] >= togo) return row[i + 1]; return row[GE.length] * GE[GE.length - 1] / togo; };
    const val = function (row) { return row[0] + EV.FD * ge(row); }, kinds = ['short', 'mid', 'deep'], keys = Object.keys(EV.MAT).filter(function (k) { return k.indexOf('|') < 0; });
    /* v1.40: with A.SHELL, what each defense is worth is weighted by how often it is called (the prior) and how likely it is to show this many deep safeties
       (and, with motion, this tell); without it, as v1.39 (motion only, every defense alike) */
    const prior = function (k) { return SH ? (SH[k] ? SH[k][0] : 0) : 1; };
    const like = function (k) { const isMan = A.MAN.indexOf(k) >= 0; const tl = !m ? 1 : m.tell === 'MAN' ? (isMan ? 1 : 0) : (isMan ? A.BUMP_P : 1); return tl * (SH && SH[k] ? SH[k][1 + sh] : 1); };
    const all = {}, obs = {}; let ws = 0, wp = 0; kinds.forEach(function (q) { all[q] = 0; obs[q] = 0; });
    keys.forEach(function (k) { const p0 = prior(k); if (!p0) return; const w = p0 * like(k); ws += w; wp += p0; kinds.forEach(function (q) { const v = val(EV.MAT[k][q]); all[q] += p0 * v; obs[q] += w * v; }); });
    if (!ws || !wp) return null; kinds.forEach(function (q) { obs[q] /= ws; all[q] /= wp; });
    const kindOf = function (pid) { const d = playDepthOf(pid); return d <= 10 ? 'short' : d < 20 ? 'mid' : 'deep'; }, cur = kindOf(id);
    let best = cur, bg = 0; kinds.forEach(function (q) { const g = (obs[q] - all[q]) - (obs[cur] - all[cur]); if (g > bg) { bg = g; best = q; } });
    if (best === cur || bg < A.MIN) return null;
    const pool = PLAY_RANDOM_IDS.filter(function (pid) { return kindOf(pid) === best; }); return pool.length ? pool[Math.floor(qrng() * pool.length)] : null;
  }
  function runMix(o) {
    const C0 = PC_AIQB.CALL, togo = Math.max(1, o.fd - o.los), m = togo <= 2 ? C0.MIX.SHORT : (o.down >= 2 && togo >= 7) ? C0.MIX.LONG : C0.MIX.BASE;
    let u = qrng(), id = null; Object.keys(m).forEach(function (k) { if (id === null) { u -= m[k]; if (u <= 0) id = k; } }); return id || Object.keys(m)[0];
  }
  /* ----- before the snap: one decision per call, whichever box the game is in. Returns {did, actions}. ----- */
  P.presnap = function () {
    const ph = GS.phase;
    if (ph === 'xp') {      /* the extra point box: kick (PICK 0) or go for two (PICK 1) */
      const a = brain.offense(buildPre(null, 'patchoice')); game.act({ t: 'PICK', i: a.type === 'two' ? 1 : 0 }); P.calls[a.type === 'two' ? 'two' : 'xp']++;
      return { did: a.type === 'two' ? 'two' : 'xp', actions: [] };
    }
    if (ph === 'choice') {      /* 4th down box: PUNT 0, FIELD GOAL 1, GO FOR IT 2 (the brain's call for a go is held and used at the snap) */
      const sim0 = host.sim(), o4 = buildPre(sim0, 'presnap'); if (SIMQ && PC_AIQB.CALL && PC_AIQB.CALL.ON && brain.params) brain.params.RUNSHARE = runChance(o4); const a = brain.offense(o4);
      if (a.type === 'punt') { game.act({ t: 'PICK', i: 0 }); P.calls.punt++; return { did: 'punt', actions: [] }; }
      if (a.type === 'fg') { if (game.fgDist() <= PC_GAME.FG_MAX) { game.act({ t: 'PICK', i: 1 }); P.calls.fg++; return { did: 'fg', actions: [] }; } game.act({ t: 'PICK', i: 0 }); P.calls.punt++; return { did: 'punt', actions: [] }; }
      P.held = a; P.calls.go++; game.act({ t: 'PICK', i: 2 }); return { did: 'go', actions: [] };
    }
    if (ph !== 'presnap' && ph !== 'two') return { did: 'none', actions: [] };
    const sim0 = host.sim();
    const CALLQ = SIMQ && PC_AIQB.CALL && PC_AIQB.CALL.ON, o0 = buildPre(sim0, 'presnap');
    if (CALLQ && !P.held && brain.params) brain.params.RUNSHARE = runChance(o0);
    const a = P.held || brain.offense(o0); P.held = null;
    let id;
    if (a.type === 'run' && CALLQ) id = runMix(o0);
    else if (a.type === 'run') id = (RUNSOBS && a.runPlay && RUNPLAYS_ALL[a.runPlay]) ? a.runPlay : runPlay; else { const pl = a.play ? playOf(a.play) : null; id = pl ? pl.id : 'RANDOM'; }
    game.act({ t: 'CALL', play: id }); host.rebuild();      /* the call sheet, then the play is built for it (the formation and the defense's look follow the call, as they do for a human) */
    let sim = host.sim();
    if (SIMQ && PC_AIQB.AUD && PC_AIQB.AUD.ON && a.type !== 'run' && ph === 'presnap') { const nid = audibleFor(sim, o0, id); if (nid) { game.act({ t: 'AUDIBLE', play: nid }); host.rebuild(); sim = host.sim(); id = nid; P.calls.aud = (P.calls.aud || 0) + 1; } }      /* v1.39: the tell says his call is a poor one: check to a better kind */
    P.snap = baDefenders(sim.state).map(function (d) { return { x: d.x, y: d.y, k: d.k }; });      /* the snapshot: AFTER the call, BEFORE the snap, for the whole play */
    P.type = a.type; P.call = id; P.runId = a.type === 'run' ? id : null; P.thrown = false; P.thr = null; P.jukeT = -9; P.lastTruth = truthOf(sim); P.plays++; P.calls[a.type === 'run' ? 'run' : 'pass']++;
    return { did: 'snap', actions: [{ t: 'SNAP' }] };
  };

  /* ----- one sim step: the observation, the brain's action, the lab's actions. Call it before every sim.step while the play is live. ----- */
  P.step = function () {
    const sim = host.sim(), S = sim.state;
    if (S.phase !== 'live') return [];
    const b = S.ball.state;
    if (b === 'carried' && SIMQ && PC_AIQB.RUNEV && PC_AIQB.RUNEV.ON) { const cr = baPlayer(S, S.ball.carrier); if (cr && cr.role !== 'QB' && !S.run) return runChoose(sim, S, cr); }      /* v1.28: the AI ball carrier picks his way by expected yards (after a catch; on a run once he is past the line) */
    if (b === 'carried') { if (!S.run) return []; }      /* after a catch the lab's runner is automatic (a pass play takes no STEER): nothing to steer */
    else if (b === 'held') { if (S.run || P.type !== 'pass') return []; }
    else return [];                                       /* in the air, picked, dead: the brain is done with this play */
    if (TYPEMODE && P.tyPlay !== P.plays) { P.tyPlay = P.plays; typeFor(S); }      /* v0.70: this play's QB type */
    if (b === 'held' && SIMQ && S.qb && S.qb.drop && S.t < S.qb.drop.ready && activeCfg().BODY && activeCfg().BODY.DROP) {      /* v0.67: he reads from the top of his drop; before that only a hot throw (a rusher in his face) */
      const q0 = baQB(S); let nr = 99, free = false; S.players.forEach(function (p) { if (p.side === 'def' && (p.mode === 'rush' || p.mode === 'qbchase')) nr = Math.min(nr, Math.hypot(p.x - q0.x, p.y - q0.y)); if (p.side === 'def' && p.mode === 'qbchase') free = true; });
      if (nr > activeCfg().BODY.DROP.HOT_R && !free) return [];      /* v0.68: an unblocked rusher (a blitz nobody picked up) is a hot read: he reads it now */
    }
    if (SIMQ && b === 'held' && P.type === 'pass' && QBS && QBS.on() && (!P.qm || P.qm.play !== P.plays)) { const q1 = baQB(S); P.qm = { play: P.plays, mode: 'pocket', side: 0, t0: 0, y0: q1.y, x0: null, look: null, pend: null, pumped: false }; }      /* v0.70: his pocket state exists before the brain's first throw (before, the first throw at the top of the drop skipped every pocket rule) */
    const a0 = brain.tick(buildTick(sim, b === 'held' ? 'back' : 'run'));
    const qs = b === 'held' && P.type === 'pass' && QBS && QBS.on() ? qbSense(S) : [];      /* v0.46 (SIM): the AI QB's feet and eyes */
    let a = a0;
    if (a && a.throw && QBS && P.qm && P.type === 'pass' && b === 'held') {      /* v0.46: out of the pocket the adapter makes the throw; a forced throw (MAXWAIT / PRESS) may become a scramble */
      const cw = brain.cur() && brain.cur().why;
      if (P.qm.mode !== 'pocket') a = null;
      else if (TYPEMODE && KT.READS && KT.READS.ON && ((cw !== 'MAXWAIT' && cw !== 'PRESS') || KT.READS.OWN_ALL)) a = null;      /* v0.77 (OWN_ALL): the read progression makes every pocket throw, the forced ones too */      /* v0.71: the read progression makes the throws; the brain's own throws only when forced */
      else if (activeCfg().BODY && activeCfg().BODY.DROP && activeCfg().BODY.DROP.PROG && cw !== 'MAXWAIT' && cw !== 'PRESS') {      /* v0.70: on time: not before his route breaks */
        let ti = targetOf(sim, S, a.throw); const PG = activeCfg().BODY.DROP.PROG;
        if (ti === null) { let bd = 1e9; const tx = a.throw.x + BA.DX, ty = a.throw.y + BA_DY; S.targets.forEach(function (id, i) { const q = baPlayer(S, id); if (q && q.rtype !== 'BLOCK') { const dd = Math.hypot(q.x - tx, q.y - ty); if (dd < bd) { bd = dd; ti = i; } } }); }      /* a throw to a spot: the man nearest it */
        const r = ti !== null ? baPlayer(S, S.targets[ti]) : null;
        let nr = 99, free = false; const q0 = baQB(S); S.players.forEach(function (p) { if (p.side === 'def' && (p.mode === 'rush' || p.mode === 'qbchase')) nr = Math.min(nr, Math.hypot(p.x - q0.x, p.y - q0.y)); if (p.side === 'def' && p.mode === 'qbchase') free = true; });
        if (r && r.brkT !== undefined && S.t < r.brkT - PG.EARLY && nr > activeCfg().BODY.DROP.HOT_R && !free) a = null;
      }
      else if (STYLE === 'SCRAMBLER' && S.t < KT.S_HOLD_MAX && !(brain.cur() && brain.cur().away)) {      /* v0.51 SCRAMBLER: he does not throw into coverage: the brain's man must have S_SEP yd of room at the catch */
        const ti = targetOf(sim, S, a.throw); if (ti === null || sepOf(sim, S, ti) < KT.S_SEP) { a = null; P.qm.hold = true; }
      }
      else if ((cw === 'MAXWAIT' || cw === 'PRESS') && !P.qm.tried) { P.qm.tried = true; const sd = escSide(S); if (sd && qrng() < KT.SCR_P) { P.qm.mode = 'scr'; P.qm.side = sd; P.qm.t0 = S.t; a = null; } }
    }
    if (!a) return qs;
    const acts = qs;
    if (a.throw) {
      const away = !!(brain.cur() && brain.cur().away);
      let x = a.throw.x + BA.DX, y = a.throw.y + BA_DY;
      if (away && !FIELD) y = a.throw.y <= 20 ? BA.AWAY_Y[0] : BA.AWAY_Y[1];      /* only without the field: with it the brain's own spot (lab y 0.3 / 53.0) is used */
      let tgt = null;
      if (SIMQ && PC_AIQB.AUTOLEAD && !away) { let bd = PC_AIQB.AUTOLEAD_R; S.targets.forEach(function (id, i) { const r = baPlayer(S, id); if (!r || r.rtype === 'BLOCK') return; const ls = sim.info.lead(i, a.throw.bullet ? 'bullet' : 'lob'); if (!ls) return; const q = Math.hypot(ls.x - x, ls.y - y); if (q < bd) { bd = q; tgt = i; } }); }      /* v0.50 (SIM): the brain picks the man, the QB's own feel (the sim's lead and scatter) puts it on him */
      if (tgt !== null) { const qb0 = baQB(S), lsp = sim.info.lead(tgt, 'bullet'), bul = a.throw.bullet || (lsp && Math.hypot(lsp.x - qb0.x, lsp.y - qb0.y) <= PC_AIQB.BULLET_D); acts.push({ t: 'THROW', target: tgt, kind: bul ? 'bullet' : 'lob' }); }      /* a short throw is a bullet */
      else acts.push({ t: 'THROW_AT', x: x, y: y, kind: a.throw.bullet ? 'bullet' : 'lob', scheme: 2 });
      P.thrown = true; P.thr = { x: a.throw.x, y: a.throw.y, t: S.t, away: away, bullet: !!a.throw.bullet, los: S.los - BA.DX };
    }
    let rcOn = false; if (S.run && b === 'carried' && SIMQ && PC_AIQB.RUNEV && PC_AIQB.RUNEV.ON) { const cr = baPlayer(S, S.ball.carrier); if (cr && cr.role !== 'QB' && cr.x > S.los + PC_AIQB.RUNEV.RUN_X) { rcOn = true; runChoose(sim, S, cr, true).forEach(function (x) { acts.push(x); }); } }      /* v1.28: on a run, past the line: his line from the chooser, his jukes still the brain's */
    if (a.steer !== undefined && S.run && !rcOn) acts.push({ t: 'STEER', x: BRAKE ? 1 : 0, y: a.steer });
    if (a.juke && S.run) { acts.push({ t: 'JUKE' }); if (S.t >= P.jukeT + CFG.RUN.JUKE_CD) P.jukeT = S.t; }      /* the sim ignores a juke inside its cooldown, so the adapter's own cooldown clock restarts only on a juke the sim takes */
    return acts;
  };

  /* ----- after the whistle: one log line per play (truth next to what the brain read) ----- */
  P.endPlay = function (sim) {
    const r = sim.result(), p = r.play, cur = brain.cur(), rd = brain.lastRead();
    const line = { type: P.type, call: P.call, outcome: p.outcome, yds: p.yds, tt: p.tt, t: p.t, rushT: p.rushT, away: !!(cur && cur.away), thr: P.thr, why: cur && cur.why || null, read: rd, truth: Object.assign({}, P.lastTruth, { rushers: p.rush !== undefined ? p.rush : null }) };
    P.log.push(line); return line;
  };
  P.gameStats = function () { return brain.gameStats ? brain.gameStats() : null; };

  /* ---------- v0.46 (SIM only): THE AI QB'S FEET AND EYES ----------
     The brain still decides when and where to throw; the adapter adds what a real QB does around that, using only what he can see
     (defenders' positions and speeds). Its own random numbers (seeded by the brain's seed), never the sim's.
     EYES: from EYE_T he looks at a first read (one of his receivers); when the brain decides on a throw he looks at that man.
     PUMP: when the brain decides on an OPEN throw, now and then (PUMP_P) he first pump-fakes another receiver (the throw waits for the pump).
     POCKET: a rusher within NEAR yd: if he comes from the side or behind and the middle in front is clear, the QB steps up; otherwise he
       slides away from him. A rusher within ESC yd with a lane to one side: he scrambles that way (the scramble drill starts). Out there,
       with daylight in front (no defender within LANE yd ahead) or near the sideline, he tucks it and runs. */
  const QBS = o.qbSense === false ? null : { on: function () { const c = activeCfg(); return !!(c.BODY && c.BODY.PRO); } };
  const qrng = mulberry32(((o.seed === undefined ? 1 : o.seed) ^ 0x5eed1e) >>> 0);
  let STYLE = o.qbStyle === 'SCRAMBLER' ? 'SCRAMBLER' : 'POCKET';      /* v0.51: the AI QB's style (SIM) */
  /* v0.70 QB TYPES: with qbStyle 'TYPE' (or a type's name) the AI plays the QB the sim gave him: POCKET and HYBRID play the pocket style, SCRAMBLER and
     DUAL the scrambler style; each type's own settings (PC_AIQB.TYPES) go over the shared ones. */
  const TYPEMODE = o.qbStyle === 'TYPE' ? 'TYPE' : null;      /* the old POCKET / SCRAMBLER styles stay exactly as they were */
  let KT = PC_AIQB;
  function typeFor(S) {
    if (!TYPEMODE) return;
    const ty = TYPEMODE === 'TYPE' ? (S.qb && S.qb.type) || 'HYBRID' : TYPEMODE;
    STYLE = ty === 'SCRAMBLER' || ty === 'DUAL' ? 'SCRAMBLER' : 'POCKET'; KT = Object.assign({}, PC_AIQB, PC_AIQB.TYPES[ty] || {});
  }
  function targetOf(sim, S, th) { let tgt = null, bd = PC_AIQB.AUTOLEAD_R; const x = th.x + BA.DX, y = th.y + BA_DY; S.targets.forEach(function (id, i) { const r = baPlayer(S, id); if (!r || r.rtype === 'BLOCK') return; const ls = sim.info.lead(i, th.bullet ? 'bullet' : 'lob'); if (!ls) return; const q = Math.hypot(ls.x - x, ls.y - y); if (q < bd) { bd = q; tgt = i; } }); return tgt; }
  function sepOf(sim, S, i) { const ls = sim.info.lead(i, 'bullet'); if (!ls) return 0; let m = 99; S.players.forEach(function (d) { if (d.side !== 'def') return; m = Math.min(m, Math.hypot(d.x + (d.vx || 0) * 0.3 - ls.x, d.y + (d.vy || 0) * 0.3 - ls.y)); }); return m; }
  function bestOpen(sim, S, minSep) { let best = null, bs = 0; S.targets.forEach(function (id, i) { const r = baPlayer(S, id); if (!r || r.rtype === 'BLOCK' || r.x < S.los - 2) return; const sp = sepOf(sim, S, i), sc = sp + 0.04 * (r.x - S.los); if (sp >= minSep && sc > bs) { bs = sc; best = i; } }); return best; }
  function feetSpot(S, qb, R) {      /* v1.23: the eligible man nearest the QB who is past the line: the ball goes FEET_SHORT yd short of him, into the ground (legal: there is a receiver in the area) */
    let best = null, bd = 1e9; S.targets.forEach(function (id) { const r = baPlayer(S, id); if (!r || r.rtype === 'BLOCK' || r.x < S.los) return; const d = Math.hypot(r.x - qb.x, r.y - qb.y); if (d < bd) { bd = d; best = r; } });
    if (!best || bd > R.FEET_R) return null; const k = Math.max(0, bd - R.FEET_SHORT) / bd; return { x: qb.x + (best.x - qb.x) * k, y: qb.y + (best.y - qb.y) * k };
  }
  function eyeOf(S, i, r, qb, sim, R) {      /* v0.77: the QB's 'is he open' number (v0.74 anticipation: the room he sees coming at the catch spot), used by every throw he chooses, not only his reads */
    let eye = openOf(S, r);
          if (R.SPOT_K) { const ls = sim.info.lead(i, 'bullet'); if (ls) { const fl = Math.hypot(ls.x - qb.x, ls.y - qb.y) / R.SPOT_V + R.SPOT_T, AN = R.ANT;
            if (AN && AN.ON) {      /* v0.74 ANTICIPATION: he throws to where his man is going, not where he is: room = how far each cover man will be from the catch spot when the ball gets there. A defender carries on the way he is moving for his reaction time (AN.R), then closes at SPOT_K of his speed for the rest of the flight; one running the wrong way when the route breaks is out of it. The room he sees coming can be at most AN.GROW yd more than his room now */
              let sp = 99; S.players.forEach(function (d) { if (d.side !== 'def' || d.mode === 'rush' || d.mode === 'qbchase') return; const rt = Math.min(fl, AN.R), px = d.x + (d.vx || 0) * rt, py = d.y + (d.vy || 0) * rt; const dd = Math.hypot(px - ls.x, py - ls.y) || 1, vs = Math.hypot(d.vx || 0, d.vy || 0), sf = d.spdFull || 7, mine = AN.MAN && d.cov && d.cov.type === 'man' && S.targets[d.cov.r] === r.id, toward = mine || !AN.TW ? 0 : vs > 0.5 ? Math.max(0, ((d.vx || 0) * (ls.x - px) + (d.vy || 0) * (ls.y - py)) / (vs * dd)) * Math.min(1, vs / sf) : 0; sp = Math.min(sp, dd - ((AN.K !== undefined ? AN.K : R.SPOT_K) + (1 - (AN.K !== undefined ? AN.K : R.SPOT_K)) * toward) * sf * Math.max(0, fl - rt)); });      /* he closes at SPOT_K of his speed, up to all of it when he is already running at the spot; v0.75 (AN.MAN): not the man covering him: he is chasing the receiver, not the ball, until he turns and finds it, so his running the same way earns him nothing extra */
              eye = AN.GROW ? Math.min(sp, eye + AN.GROW) : sp;      /* the room he sees coming, but no more than GROW yd over his room now */
            } else S.players.forEach(function (d) { if (d.side !== 'def' || d.mode === 'rush' || d.mode === 'qbchase') return; eye = Math.min(eye, Math.hypot(d.x - ls.x, d.y - ls.y) - R.SPOT_K * (d.spdFull || 7) * fl); }); } }      /* v0.73: he also looks where the ball will meet his man: a defender who can get there while it is in the air (SPOT_K of his speed x the flight) takes the room away; an underneath zone man sitting in the lane of an in-cut is seen */
    return eye; }
  P.evProbe = function (i) {      /* v1.27: what the QB sees for a throw to receiver i right now (his 'room coming' number, where the ball would be caught, how far, how thrown); used by tools/realism/evdata.js to learn what throws really do */
    const sim = host.sim(), S = sim.state, qb = baQB(S), R = KT.READS, r = baPlayer(S, S.targets[i]); if (!qb || !r) return null; const ls = sim.info.lead(i, 'bullet'); if (!ls) return null;
    let nd = null, ndd = 99, n5 = 0, sn = 99; S.players.forEach(function (d) { if (d.side !== 'def' || d.mode === 'rush' || d.mode === 'qbchase') return; const q = Math.hypot(d.x - r.x, d.y - r.y); if (q < ndd) { ndd = q; nd = d; } const qs = Math.hypot(d.x - ls.x, d.y - ls.y); if (qs < 5) n5++; sn = Math.min(sn, qs); });
    return { eye: eyeOf(S, i, r, qb, sim, R), depth: ls.x - S.los, dist: Math.hypot(ls.x - qb.x, ls.y - qb.y), kind: lineK(r, ls, qb, R), now: openOf(S, r), n5: n5, spot: sn, over: nd ? nd.x - r.x : 0, rel: nd ? Math.hypot(r.vx || 0, r.vy || 0) - Math.hypot(nd.vx || 0, nd.vy || 0) : 0, man: nd && nd.cov && nd.cov.type === 'man' ? 1 : 0, lead: Math.hypot(ls.x - r.x, ls.y - r.y) };
  };
  function evOf(i, S) {      /* v1.27 (SIM, PC_AIQB.EV): what a throw to receiver i is worth now, in yards: catch chance x (yards + a first-down bonus) - pick chance x INT_COST, from the model fitted on forced throws and the chooser's own throws (tools/realism/evdata.js, evlogit.js) */
    const E = PC_AIQB.EV, pb = P.evProbe(i); if (!pb) return -99; const qb = baQB(S);
    if (E.ONBRK) { const rr = baPlayer(S, S.targets[i]); if (rr && E.ONBRK[rr.rtype] !== undefined && rr.cum && rr.cum.length > 1 && (rr.dist || 0) < rr.cum[1] - E.ONBRK[rr.rtype]) return -99; }      /* v1.42: a slant or hitch is thrown on the break (within ONBRK yd of the end of his stem), not while he is still in it */
    const acc = (qb && qb.rt && qb.rt.acc) || 5; let v, pc, y;
    if (!E.W) return -99;
    {      /* the fitted model (tools/realism/evlogit.js): the same features it was fitted on */
      const ee = Math.max(-8, Math.min(8, pb.eye)), nn = Math.min(8, pb.now), dd = pb.depth / 10, ff = pb.dist / 10, x = [1, ee, Math.min(ee, 0), Math.max(ee, 2), nn, Math.min(nn, 1.5), Math.min(nn, 3), dd, dd * dd, Math.max(0, dd - 2), ff, acc - 4, dd * ee / 2, dd < 0 ? 1 : 0, dd * nn / 2, Math.min(pb.n5, 3), Math.min(pb.spot, 8) / 4, Math.min(Math.max(pb.over, -5), 5) / 5, Math.max(-3, Math.min(3, pb.rel)) / 3, pb.man, Math.min(pb.lead, 15) / 10, pb.man * dd];
      const z = function (w) { let s0 = 0; for (let j = 0; j < w.length; j++) s0 += w[j] * x[j]; return s0; };
      pc = 1 / (1 + Math.exp(-z(E.W.C))); v = [pc, 1 / (1 + Math.exp(-z(E.W.I))), 0]; y = Math.max(0, z(E.W.Y));
    }
    const togo = Math.max(1, (GS.fd || 0) - (GS.los || 0)), dn = GS.down || 1;
    const gv = y >= togo ? y + E.FD : dn >= 3 ? y * E.SHORT3 : y, ag = (S.qb && S.qb.aggr !== undefined) ? S.qb.aggr : 0.5;
    P.evLast = Object.assign({ pc: pc, pi: v[1], y: y, acc: acc }, pb);
    return pc * gv - v[1] * E.INT_COST * (1 + E.AGGR_K * (0.5 - ag)) - Math.max(0, 1 - pc - v[1]) * E.INC_COST;
  }
  P.evOf = function (i) { return evOf(i, host.sim().state); };      /* for tools/realism */
  function evHold(S) { const E = PC_AIQB.EV, tr = S.t - (S.qb && S.qb.drop ? S.qb.drop.ready : 1); return E.HOLD[Math.max(0, Math.min(E.HOLD.length - 1, Math.floor(tr / E.HB)))]; }
  function evNoise(S) { const E = PC_AIQB.EV, qb = baQB(S), acc = (qb && qb.rt && qb.rt.acc) || 5, u1 = Math.max(1e-9, qrng()), u2 = qrng(); return Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2) * E.NOISE * Math.max(0.5, 1 + E.NOISE_K * (5 - acc)); }
  /* v1.28 (SIM, PC_AIQB.RUNEV) THE BALL CARRIER'S EXPECTED-YARDS CHOOSER (owner, Dec 20 2026: step 2 of the decision plan).
     Every EVERY s he looks at a fan of directions (ANG, degrees off straight downfield). Down each one he runs at his speed; each defender he can see
     (not one locked on a block unless he is within ENG_R) needs REACT s to react and then comes at his own top speed; where the first one can get
     a hand on him (REACH yd) the run along that line ends. A direction is worth the yards downfield he gains before then (to the sideline if he gets
     there first, where he goes out), plus OPEN yd if nobody can get there within T s. Turning costs TURN yd per radian; he keeps his line unless
     another is worth HYST yd more. JUKE when one man will get to him within JUKE_T s and nobody else close behind. All judgment numbers, checked
     against what happens (tools/realism/aiqb.js, YAC and yards per carry). */
  function runChoose(sim, S, cr, noJuke) {
    const RV = PC_AIQB.RUNEV, FW = CFG.FIELD_W, sp = Math.max(4, Math.hypot(cr.vx || 0, cr.vy || 0), (cr.spd || 7) * (CFG.RUN_BOOST || 1));
    P.rc = P.rc && P.rc.play === P.plays && P.rc.id === cr.id ? P.rc : { play: P.plays, id: cr.id, th: 0, t: -9 };
    if (S.t - P.rc.t < RV.EVERY - 1e-6) return [{ t: 'STEER', x: Math.cos(P.rc.th), y: Math.sin(P.rc.th) }];
    P.rc.t = S.t;
    { const SO = activeCfg().BODY && activeCfg().BODY.SIDE && activeCfg().BODY.SIDE.ON ? activeCfg().BODY.SIDE : null, sl = Math.min(cr.y, FW - cr.y); if (SO && (sl <= SO.IN || (sl <= SO.SL && (cr.y < FW / 2 ? (cr.vy || 0) < -0.5 : (cr.vy || 0) > 0.5))) && S.players.some(function (d) { return d.side === 'def' && (SO.ANY || d.x > cr.x - 1) && Math.hypot(d.x - cr.x, d.y - cr.y) <= SO.R && !(S.t < (d.stun || 0)); })) { const sy = cr.y < FW / 2 ? -1 : 1, th = Math.atan2(sy * SO.K, Math.sqrt(Math.max(0, 1 - SO.K * SO.K))); P.rc.th = th; return [{ t: 'STEER', x: Math.cos(th), y: Math.sin(th) }]; } }      /* v1.62 (BODY.SIDE): the AI carrier steps out too, as the sim's own runner does */
    const ds = S.players.filter(function (d) { return d.side === 'def' && !(S.t < (d.stun || 0)) && (!(d.eng || d.bl) || Math.hypot(d.x - cr.x, d.y - cr.y) < RV.ENG_R); });
    let best = null, bv = -1e9, cur = -1e9;
    RV.ANG.forEach(function (deg) {
      const th = deg * Math.PI / 180, ux = Math.cos(th), uy = Math.sin(th), vy = Math.min(Math.abs(uy) * sp, CFG.RUN.VY_MAX) * Math.sign(uy), vx = Math.sqrt(Math.max(0, sp * sp - vy * vy));
      let tc = RV.T, oob = false;
      if (vy !== 0) { const ty = vy > 0 ? (FW - 0.6 - cr.y) / vy : (cr.y - 0.6) / -vy; if (ty < tc) { tc = Math.max(0, ty); oob = true; } }
      let hit = 99;
      for (let k = 1; k * RV.DT <= tc + 1e-9; k++) {
        const t = k * RV.DT, px = cr.x + vx * t, py = cr.y + vy * t;
        for (let j = 0; j < ds.length; j++) { const d = ds[j], dv = d.spdFull || d.spd || 7; if (RV.REACT + Math.max(0, Math.hypot(d.x - px, d.y - py) - RV.REACH) / dv <= t) { hit = t; break; } }
        if (hit < 99) break;
      }
      const tEnd = Math.min(tc, hit), open = hit >= 99 && !oob;
      const val = vx * tEnd + (hit < 99 && !oob ? RV.POST * vx / sp : 0) + (open ? RV.OPEN : 0) + (oob && hit >= 99 ? -RV.OOB : 0) - RV.TURN * Math.abs(th - P.rc.th);
      if (val > bv) { bv = val; best = th; }
      if (Math.abs(th - P.rc.th) < 1e-6) cur = val;
    });
    if (best !== null && (cur < -1e8 || bv > cur + RV.HYST)) P.rc.th = best;
    const acts = [{ t: 'STEER', x: Math.cos(P.rc.th), y: Math.sin(P.rc.th) }];
    if (!noJuke && RV.JUKE_T > 0 && S.t >= P.jukeT + CFG.RUN.JUKE_CD) {      /* one man about to get to him, nobody else close: make him miss */
      let n1 = 0, n2 = 0; ds.forEach(function (d) { const tt = RV.REACT * 0 + Math.max(0, Math.hypot(d.x - cr.x, d.y - cr.y) - RV.REACH) / (d.spdFull || d.spd || 7); if (tt < RV.JUKE_T) n1++; else if (tt < RV.JUKE_T * 2.5) n2++; });
      if (n1 === 1 && n2 === 0) { acts.push({ t: 'JUKE' }); P.jukeT = S.t; }
    }
    return acts;
  }
  function shortOK(sim, i, qb, R) {      /* v0.80: under duress (pressure, on the run, the scramble drill, the checkdown) he throws what he can get out quickly: a man whose ball travels no more than DURESS_MAX yd */
    if (!R.DURESS_MAX) return true; const ls = sim.info.lead(i, 'bullet'); return !ls || Math.hypot(ls.x - qb.x, ls.y - qb.y) <= R.DURESS_MAX; }
  function lineK(r, lsp, qb, R) {      /* v0.73: a bullet unless it is long AND he is going deep (over the top of the coverage) or it is past BULLET_MAX; an out or a dig 25 yd across the field goes on a line */
    const dd = lsp ? Math.hypot(lsp.x - qb.x, lsp.y - qb.y) : 0; if (dd <= R.BULLET_D) return 'bullet'; if (!R.BULLET_MAX) return 'lob';
    const sp = Math.hypot(r.vx || 0, r.vy || 0), up = sp > 1 && (r.vx || 0) > (R.EYE_UP || 0.6) * sp; return up || dd > R.BULLET_MAX ? 'lob' : 'bullet'; }
  function openOf(S, r) {      /* v0.71: how open a man is to the QB's eye: the nearest defender to HIM (not to a spot downfield), and a defender over the top (deeper, near his line) counts double */
    const EU = KT.READS && KT.READS.EYE_UP, sp = Math.hypot(r.vx || 0, r.vy || 0), up = !EU || sp < 1 || (r.vx || 0) > EU * sp;      /* v0.73: over the top matters only while he is still going up the field */
    let m = 99; S.players.forEach(function (d) { if (d.side !== 'def') return; const q = Math.hypot(d.x - r.x, d.y - r.y); const over = up && d.x > r.x + 0.5 && Math.abs(d.y - r.y) < 5 && q < 8; m = Math.min(m, over ? q * 0.5 : q); }); return m; }
  function escSide(S) {      /* a side with room to escape: no defender within ESC_LANE - .5 of a spot ESC_LANE yd that way, and room to the sideline */
    const qb = baQB(S), K = KT, defs = S.players.filter(function (p) { return p.side === 'def'; });
    let n = null, nd = 99; defs.forEach(function (d) { const q = Math.hypot(d.x - qb.x, d.y - qb.y); if (q < nd) { nd = q; n = d; } });
    const away = n ? -(Math.sign(n.y - qb.y) || 1) : 1;
    return [away, -away].find(function (s) { const y = qb.y + s * K.ESC_LANE; return y > K.EDGE && y < CFG.FIELD_W - K.EDGE && !defs.some(function (d) { return Math.hypot(d.x - qb.x, d.y - y) < K.ESC_LANE - 0.5; }); }) || 0;
  }
  function qbSense(S) {      /* v1.78 (PC_AIQB.PLANT): a pocket throw made on the move (over PLANT.V yd/s) with no rusher within PLANT.R yd waits until he has set his feet (SET mode: under SET.V, or SET.MAX s at most); NFL 2023 (BDB 2026): the QB's median speed at release 1.1 yd/s, over 2 yd/s on 23% of throws (lab 2.2, 57%) */
    const out = qbSense0(S), PL = KT.PLANT, M = P.qm;
    if (!PL || !PL.ON || !SIMQ || !TYPEMODE || !M || M.mode !== 'done' || !M.why || /RUN|SCRAMBLE|AWAY|SET/.test(M.why)) return out;
    const i = out.findIndex(function (a) { return a.t === 'THROW'; }); if (i < 0) return out;
    const qb = baQB(S), sp = Math.hypot(qb.vx || 0, qb.vy || 0); if (sp <= PL.V) return out;
    let pr = 99; S.players.forEach(function (d) { if (d.side === 'def' && (d.mode === 'rush' || d.mode === 'qbchase' || d.mode === 'pursue')) pr = Math.min(pr, Math.hypot(d.x - qb.x, d.y - qb.y)); }); if (pr <= PL.R) return out;
    const th = out[i]; P.thrown = false; M.mode = 'set'; M.setT0 = S.t; M.setTgt = th.target; M.setKind = th.kind; M.setWhy = M.why; M.why = null; M.planted = true;
    return out.filter(function (a) { return a.t !== 'THROW'; }).concat([{ t: 'QBMOVE', x: 0, y: 0 }]);
  }
  function qbSense0(S) {
    const K = KT, qb = baQB(S), t = S.t, out = [];
    if (!P.qm || P.qm.play !== P.plays) P.qm = { play: P.plays, mode: 'pocket', side: 0, t0: 0, y0: qb.y, x0: null, look: null, pend: null, pumped: false };
    const M = P.qm, defs = S.players.filter(function (p) { return p.side === 'def'; });
    const recIdx = []; S.targets.forEach(function (id, i) { const r = baPlayer(S, id); if (r && r.rtype !== 'BLOCK') recIdx.push(i); });
    /* eyes and pump */
    const cur = brain.cur(), pend = cur && cur.pending;
    if (pend && pend !== M.pend) {
      M.pend = pend; const rid = pend.rid;
      if (!M.pumped && pend.why === 'OPEN' && recIdx.length > 1 && qrng() < K.PUMP_P) { const others = recIdx.filter(function (i) { return i !== rid; }); M.pumped = true; out.push({ t: 'PUMP', target: others[Math.floor(qrng() * others.length)] }); }
      if (!M.pumped || out.length === 0) { out.push({ t: 'LOOK', target: rid }); M.look = rid; }
    } else if (M.look === null && t >= K.EYE_T && recIdx.length) { M.look = recIdx[Math.floor(qrng() * recIdx.length)]; out.push({ t: 'LOOK', target: M.look }); }
    /* feet */
    if (M.x0 === null && t >= (S.qb && S.qb.drop ? S.qb.drop.ready : CFG.QB_DROP_T)) M.x0 = qb.x;      /* v0.67: his feet start working at the top of the drop */
    if (M.x0 === null && !(RUDS && RUSEE && t >= RUSEE && K.READS && defs.some(function (d) { if (d.mode !== 'rush' && d.mode !== 'qbchase') return false; const dq = Math.hypot(d.x - qb.x, d.y - qb.y), held = d.mode === 'rush' && d.eng && !(d.lev >= 0.5); return (held ? dq * 2.5 : dq) <= K.READS.PRESS_R; }))) return out;      /* still in his drop (v1.61, RUSH.DROP_SEE: unless a rusher is on him from SEE s; then he reacts as he would after it) */
    let n = null, nd = 99; defs.forEach(function (d) { const q = Math.hypot(d.x - qb.x, d.y - qb.y); if (q < nd) { nd = q; n = d; } });
    const clearAt = function (x, y, r) { return !defs.some(function (d) { return Math.hypot(d.x - x, d.y - y) < r; }); };
    const los = S.los;
    let mv = { x: 0, y: 0 };
    const rushD = function () { let pr = 99; defs.forEach(function (d) { if (d.mode === 'rush' || d.mode === 'qbchase' || d.mode === 'pursue') pr = Math.min(pr, Math.hypot(d.x - qb.x, d.y - qb.y)); }); return pr; };
    const tuck = function () {      /* v1.04 (SIM, PC_AIQB.TUCK): on the move, he takes the yards when they are there: running straight upfield on his side, where would the first defender meet him (each at his own speed, from TUCK.REACH yd away; a man in a block needs TUCK.SHED s to get off it)? If that is TUCK.GAIN+ yd past the line he tucks it and runs. His type says how often he looks for it */
      const TU = K.TUCK; if (!TU || !TU.ON || !TYPEMODE || !SIMQ) return false; const ty = (S.qb && S.qb.type) || 'HYBRID', pk = TU.TYPES[ty] !== undefined ? TU.TYPES[ty] : 0;
      if (M.tuckSeen === undefined) M.tuckSeen = qrng() < pk; if (!M.tuckSeen) return false;
      const qP = S.players.find(function (p) { return p.side === 'off' && p.pos === 'QB'; }), qsp = (qP && qP.qbt && qP.qbt.spd) || 6, py = qb.y + (qb.vy || 0) * TU.TURN;      /* his lane: where his sideways run carries him while he turns upfield */
      const wall = S.players.some(function (p) { return p.pos !== 'QB' && p.x > qb.x + 0.5 && p.x < los + 1.5 && Math.abs(p.y - py) < TU.LANE; });      /* anyone (his own linemen too) standing in his lane to the line: no running lane yet */
      if (wall) return false;
      if (TU.OUTSIDE) {      /* v1.12 (TUCK.HELD): a rusher still getting off his block (CHASE.SHED) doesn't count */      /* v1.06: he only takes off once he is outside the rush: every rusher on his side is inside him (nearer the ball) or behind him */
        const sd = Math.sign(qb.y - CFG.FIELD_W / 2) || 1, out = Math.abs(qb.y - CFG.FIELD_W / 2);
        if (defs.some(function (d) { return (d.mode === 'rush' || d.mode === 'qbchase') && !(TU.HELD && d.cd !== undefined && d.cd > S.t + 0.15) && d.x > qb.x - TU.BEHIND && (Math.sign(d.y - CFG.FIELD_W / 2) !== sd ? false : Math.abs(d.y - CFG.FIELD_W / 2) > out - TU.OUT_GAP); })) return false;
      }
      const tLos = Math.max(0, los - qb.x) / qsp;      /* the men in coverage stay on their receivers until he crosses the line (the sim's plaster rule), then react (TUCK.REACT s) */
      let meet = null; for (let x = Math.max(qb.x, los - 3); x <= los + 20; x += 0.5) { const tq = TU.TURN + Math.hypot(x - qb.x, py - qb.y) / qsp; let hit = false; for (let k = 0; k < defs.length; k++) { const d = defs[k], v = d.spdFull || 6.5, cov = d.mode === 'cover' || d.mode === 'ball'; if ((cov ? tLos + TU.REACT : 0) + (d.eng || d.mode === 'blocked' ? TU.SHED : 0) + Math.max(0, Math.hypot(x - d.x, py - d.y) - TU.REACH) / v <= tq) { hit = true; break; } } if (hit) { meet = x; break; } }
      if (meet === null) meet = los + 20; M.tGain = Math.max(M.tGain === undefined ? -99 : M.tGain, meet - los);
      if (meet - los >= TU.GAIN) { M.mode = 'run'; M.tucked = true; return true; } return false;
    };
    const climb = function () {      /* v1.06 (SIM, PC_AIQB.TUCK.CLIMB): in the pocket, once his first read is gone (CLIMB_T s past the top of his drop), he steps up and runs through a crease: no defender within CREASE yd of his straight line up to the line, and the first man to meet him (coverage reacting late) is GAIN+ yd past it */
      const TU = K.TUCK; if (!TU || !TU.ON || !TU.CLIMB || !TYPEMODE || !SIMQ || S.qb.roll) return false; const ty = (S.qb && S.qb.type) || 'HYBRID', pk = TU.TYPES[ty] !== undefined ? TU.TYPES[ty] : 0;
      if (t < (S.qb.drop ? S.qb.drop.ready : 1) + TU.CLIMB_T) return false;
      if (M.tuckSeen === undefined) M.tuckSeen = qrng() < pk; if (!M.tuckSeen) return false;
      const crease = !defs.some(function (d) { return d.x > qb.x - 0.5 && d.x < los + 1.5 && Math.abs(d.y - qb.y) < TU.CREASE; }); if (!crease) return false;
      const qP = S.players.find(function (p) { return p.side === 'off' && p.pos === 'QB'; }), qsp = (qP && qP.qbt && qP.qbt.spd) || 6, tLos = Math.max(0, los - qb.x) / qsp;
      let meet = null; for (let x = los; x <= los + 20; x += 0.5) { const tq = TU.TURN + Math.hypot(x - qb.x, 0) / qsp; let hit = false; for (let k = 0; k < defs.length; k++) { const d = defs[k], v = d.spdFull || 6.5, cov = d.mode === 'cover' || d.mode === 'ball'; if ((cov ? tLos + TU.REACT : 0) + (d.eng ? TU.SHED : 0) + Math.max(0, Math.hypot(x - d.x, qb.y - d.y) - TU.REACH) / v <= tq) { hit = true; break; } } if (hit) { meet = x; break; } }
      if (meet === null) meet = los + 20; if (meet - los < TU.GAIN) return false;
      M.mode = 'run'; M.side = 0; M.tucked = true; M.climbed = true; return true;
    };
    const setOK = function () { const SE = K.SET; if (!SE || !SE.ON || !TYPEMODE) return false; if (rushD() <= SE.R) return false; return !(S.qb && S.qb.pers === 'IMPROVISER' && qrng() >= SE.IMPROV_P); };      /* v1.00 (SIM): room to stop and set his feet? (no rusher within SET.R yd; an IMPROVISER mostly throws on the run anyway) */
    if (M.mode === 'set') {      /* v1.00: he stopped to set his feet: he throws once he is set (under SET.V yd/s), after SET.MAX s at most, or at once if a rusher gets within SET.ABORT_R */
      const sp = Math.hypot(qb.vx || 0, qb.vy || 0);
      if (sp < K.SET.V || t - M.setT0 >= K.SET.MAX || rushD() <= K.SET.ABORT_R) { out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW', target: M.setTgt, kind: M.setKind || 'bullet' }); P.thrown = true; M.mode = 'done'; M.why = M.setWhy + (sp < K.SET.V ? ' (SET)' : ''); return out; }
      out.push({ t: 'QBMOVE', x: 0, y: 0 }); return out;
    }
    if (M.mode === 'scr' && TYPEMODE && K.READS && K.READS.ON && M.reads) {      /* v0.71: on the run, a rusher on him: his best man, else away, else he runs it */
      if (tuck()) { /* v1.04: the lane is his: he runs */ }
      let pr = 99; defs.forEach(function (d) { if (d.mode === 'rush' || d.mode === 'qbchase' || d.mode === 'pursue') pr = Math.min(pr, Math.hypot(d.x - qb.x, d.y - qb.y)); });
      if (M.mode === 'scr' && pr <= K.READS.PRESS_R) {
        let bi = null, bo = -99; M.reads.forEach(function (i) { const rr = baPlayer(S, S.targets[i]), o = openOf(S, rr); if (K.READS.ALL_EYE) { if (o < M.need * K.READS.PRESS_K0 || !shortOK(host.sim(), i, qb, K.READS)) return; const e = QPICK ? evOf(i, S) : eyeOf(S, i, rr, qb, host.sim(), K.READS); if (e > bo) { bo = e; bi = i; } return; } if (o > bo) { bo = o; bi = i; } });      /* v0.77 (ALL_EYE): among the men with the room he wanted before (PRESS_K0 x his need, by the room now), the one with the most room coming (before: the most room now, which favoured the go route running away from everyone) */
        if (bi !== null && (K.READS.ALL_EYE || bo >= M.need * K.READS.PRESS_K)) { if (setOK()) { M.mode = 'set'; M.setT0 = t; M.setTgt = bi; M.setWhy = 'ON THE RUN'; out.push({ t: 'QBMOVE', x: 0, y: 0 }); return out; } out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW', target: bi, kind: 'bullet' }); P.thrown = true; M.mode = 'done'; M.why = 'ON THE RUN'; return out; }
        if (qb.x < S.los - 1 && qrng() < K.READS.AWAY_P) { out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW_AT', x: qb.x + 12, y: qb.y < CFG.FIELD_W / 2 ? -2 : CFG.FIELD_W + 2, kind: 'lob', scheme: 2, junk: true }); P.thrown = true; M.mode = 'done'; M.why = 'AWAY'; return out; }
        M.mode = 'run';
      }
    }
    if (M.mode === 'pocket' && M.reads && M.ri >= 1) climb();      /* v1.06 */
    if (M.mode === 'pocket' && TYPEMODE && K.READS && K.READS.ON) {      /* v0.71: the read progression */
      const R = K.READS, sim = host.sim(), ag = (S.qb && S.qb.aggr) || 0.5, ty = (S.qb && S.qb.type) || 'HYBRID';
      const QPB = S.qb && S.qb.pers && typeof activeCfg === 'function' && activeCfg().BODY ? activeCfg().BODY.QBP : null, QP = QPB && QPB.ON ? QPB.SET[S.qb.pers] : null;      /* v0.99: his personality's read rules (null: the v0.98 QB) */
      if (!M.reads) {
        const depth = function (i) { const r = baPlayer(S, S.targets[i]); let mx = 0; (r.route || []).forEach(function (p) { mx = Math.max(mx, p.x - S.los); }); return mx; };
        const backs = recIdx.filter(function (i) { const r = baPlayer(S, S.targets[i]); return r.pos === 'RB'; }), outs = recIdx.filter(function (i) { return backs.indexOf(i) < 0; });
        const quick = S.qb.drop && S.qb.drop.kind === 'QUICK';
        const deepPlay = S.qb.drop && S.qb.drop.kind === 'DEEP';
        const qmin = SIMQ && R.QUICK_MIN ? R.QUICK_MIN : 0, shal = function (i) { return qmin && depth(i) < qmin ? 1 : 0; };      /* v1.19 (SIM, READS.QUICK_MIN): on a quick drop his first look is the primary (a route that gets QUICK_MIN+ yd: stick, slant, hitch), the flat is the outlet after it */
        outs.sort(function (a, b) { return quick ? (shal(a) - shal(b)) || ((baPlayer(S, S.targets[a]).brkT || 0) - (baPlayer(S, S.targets[b]).brkT || 0)) : deepPlay ? depth(b) - depth(a) : Math.abs(depth(a) - R.MID_D) - Math.abs(depth(b) - R.MID_D); });      /* a deep play reads high to low; a middle or sideline play starts with its intermediate route (nearest 12 yd) */
        M.shot = !quick && qrng() < R.SHOT0 + R.SHOT_K * ag && outs.length && depth(outs[0]) >= R.DEEP;
        if (quick && qrng() < R.SHOT0 + R.SHOT_K * ag) { const dp = outs.slice().sort(function (a, b) { return depth(b) - depth(a); })[0]; if (dp !== undefined && depth(dp) >= R.DEEP) { outs.splice(outs.indexOf(dp), 1); outs.unshift(dp); M.shot = true; } }
        M.reads = outs.slice(0, R.MAX_READS).concat(backs); M.ri = 0; M.rt0 = null; M.need = ((R.ANT && R.ANT.ON && R.ANT.NEED !== undefined ? R.ANT.NEED : R.OPEN) - R.OPEN_AGGR * ag) * (QP ? QP.NEED : 1);
      }
      const EYE = activeCfg().BODY && activeCfg().BODY.QBEYE && activeCfg().BODY.QBEYE.ON ? activeCfg().BODY.QBEYE : null, eyeR = EYE ? baPlayer(S, S.targets[M.reads[Math.min(M.ri, M.reads.length - 1)]]) : null, eyeA = eyeR ? Math.atan2(eyeR.y - qb.y, eyeR.x - qb.x) : 0;      /* v1.63 (BODY.QBEYE): where his eyes are: the man he is reading */
      let pr = 99; defs.forEach(function (d) { if (d.mode === 'rush' || d.mode === 'qbchase') { const held = d.mode === 'rush' && d.eng && !(d.lev >= 0.5); let dq = Math.hypot(d.x - qb.x, d.y - qb.y); if (eyeR && dq > EYE.FELT) { let da = Math.abs(Math.atan2(d.y - qb.y, d.x - qb.x) - eyeA); if (da > Math.PI) da = 2 * Math.PI - da; if (da > EYE.FOV * Math.PI / 180) dq *= EYE.BLIND_K; }      /* a rusher outside his view counts BLIND_K x farther until he is within FELT yd (he feels him) */ pr = Math.min(pr, held ? (RUFIX ? dq * 2.5 : dq / 2.5) : dq); } });      /* v0.72: a rusher still held by his block is not pressure yet */      /* v1.49 (BODY.RUSH.HELD_FIX): x 2.5 as meant (it divided: a held rusher counted nearer) */
      const bootT = S.qb.roll && S.qb.roll.k === 'boot' ? activeCfg().BODY.ROLL.BOOT_FAKE + activeCfg().BODY.ROLL.BOOT_READ : 0;      /* v1.02: on a bootleg his back is turned in the fake: he reacts to pressure once his eyes come up */
      if (pr <= R.PRESS_R && t >= Math.max(bootT, S.qb.drop ? (RUSEE ? Math.min(RUSEE, S.qb.drop.ready) : S.qb.drop.ready) : 1) && (!M.pressed || (R.PRESS_RE && t >= M.pressed + R.PRESS_RE))) {
        M.pressed = t;      /* v0.77 (PRESS_RE, off): still under pressure PRESS_RE s later, he decides again (before: once, then he stood there and took the sack) */      /* he decides once: get rid of it, run, or hang in (and maybe take the sack) */      /* pressure: get rid of it: his best man with a little room, else (POCKET, HYBRID) throw it away; a SCRAMBLER or DUAL runs out of it */
        let bi = null, bo = -99;
        if (SIMQ && R.PRESS_ORDER && R.ALL_EYE) { const n = M.reads.length; for (let kk = 0; kk < n && bi === null; kk++) { const ii = M.reads[(Math.min(M.ri, n - 1) + kk) % n], rr = baPlayer(S, S.targets[ii]); if (openOf(S, rr) >= M.need * R.PRESS_K0 && shortOK(host.sim(), ii, qb, R)) { bi = ii; bo = 1; } } }      /* v1.19 (SIM, READS.PRESS_ORDER): under pressure he throws to the man he is reading if he has a little room, else the next one in his order (the back last): not just whoever has the most room (that was the back, behind the line, too often) */
        if (bi === null) M.reads.forEach(function (i) { const rr = baPlayer(S, S.targets[i]), o = openOf(S, rr); if (K.READS.ALL_EYE) { if (o < M.need * K.READS.PRESS_K0 || !shortOK(host.sim(), i, qb, K.READS)) return; const e = QPICK ? evOf(i, S) : eyeOf(S, i, rr, qb, host.sim(), K.READS); if (e > bo) { bo = e; bi = i; } return; } if (o > bo) { bo = o; bi = i; } });      /* v0.77 (ALL_EYE): among the men with the room he wanted before (PRESS_K0 x his need, by the room now), the one with the most room coming (before: the most room now, which favoured the go route running away from everyone) */
        if (bi !== null && (R.ALL_EYE || bo >= M.need * R.PRESS_K)) { out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW', target: bi, kind: 'bullet' }); P.thrown = true; M.mode = 'done'; M.why = 'PRESSURE'; return out; }
        if (ty === 'SCRAMBLER' || ty === 'DUAL') { const sd = escSide(S); if (sd) { M.mode = 'scr'; M.side = sd; M.t0 = t; } }
        if (M.mode === 'pocket' && SIMQ && R.FEET && R.GROUND && Math.abs(qb.y - CFG.FIELD_W / 2) <= R.GROUND_BOX && qrng() < R.AWAY_P * (QP ? QP.AWAY : 1)) { const ft = feetSpot(S, qb, R); if (ft) { out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW_AT', x: ft.x, y: ft.y, kind: 'bullet', scheme: 2, junk: true }); P.thrown = true; M.mode = 'done'; M.why = 'AWAY (AT HIS FEET)'; return out; } }      /* v1.23 (SIM, READS.FEET): inside the tackle box a throw-away is legal when it goes to an eligible man's area: he throws it at his feet (as NFL QBs do) instead of taking the sack */
        if (M.mode === 'pocket' && qrng() < R.AWAY_P * (QP ? QP.AWAY : 1) && !(R.GROUND && Math.abs(qb.y - CFG.FIELD_W / 2) <= R.GROUND_BOX)) {      /* v0.97 (SIM, READS.GROUND): INTENTIONAL GROUNDING: inside the tackle box (GROUND_BOX yd of the ball's spot) a throw to nowhere is a foul, so he doesn't throw it away there; he hangs in (or finds a man) */ out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW_AT', x: qb.x + 12, y: qb.y < CFG.FIELD_W / 2 ? -2 : CFG.FIELD_W + 2, kind: 'lob', scheme: 2, junk: true }); P.thrown = true; M.mode = 'done'; M.why = 'AWAY'; return out; }
      }
      if (SIMQ && R.CLOCK2 && M.mode === 'pocket' && !S.qb.roll && t >= (R.CLOCK2_SET && S.qb.drop ? S.qb.drop.ready + R.CLOCK2_SET : R.CLOCK2 + (S.qb.drop ? S.qb.drop.ready - 1 : 0)) && !(ty === 'SCRAMBLER' || ty === 'DUAL')) {      /* v1.23 (SIM, READS.CLOCK2): the clock in his head for every dropback: at CLOCK2 s (later on a deeper drop); v1.24 (CLOCK2_SET): CLOCK2_SET s after he is set at the end of his drop a pocket passer is done waiting: the best man with any room (CLOCK2_K of what he wanted), else he throws it away (at a man's feet inside the tackle box, out of bounds outside it) */
        let bi = null, bo = -99; M.reads.forEach(function (i) { if (!shortOK(sim, i, qb, R)) return; const q = eyeOf(S, i, baPlayer(S, S.targets[i]), qb, sim, R); if (q < M.need * R.CLOCK2_K) return; const v = QPICK ? evOf(i, S) : q; if (v > bo) { bo = v; bi = i; } });      /* v1.64 (BODY.QBPICK): among the men with room, the most valuable throw */
        if (bi !== null) { const lsp = sim.info.lead(bi, 'bullet'); out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW', target: bi, kind: lineK(baPlayer(S, S.targets[bi]), lsp, qb, R) }); P.thrown = true; M.mode = 'done'; M.why = 'CLOCK'; return out; }
        const inBox = Math.abs(qb.y - CFG.FIELD_W / 2) <= R.GROUND_BOX, ft = inBox ? (R.FEET ? feetSpot(S, qb, R) : null) : { x: qb.x + 12, y: qb.y < CFG.FIELD_W / 2 ? -2 : CFG.FIELD_W + 2 };
        if (ft) { out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW_AT', x: ft.x, y: ft.y, kind: inBox ? 'bullet' : 'lob', scheme: 2, junk: true }); P.thrown = true; M.mode = 'done'; M.why = inBox ? 'AWAY (AT HIS FEET)' : 'AWAY'; return out; }
      }
      if (M.mode === 'pocket' && M.ri < M.reads.length) {
        const i = M.reads[M.ri], r = baPlayer(S, S.targets[i]), last = M.ri === M.reads.length - 1 && r.pos === 'RB';
        if (M.rt0 === null) M.rt0 = Math.max(t, (r.brkT || 0) - (RTAFT !== null ? -RTAFT : R.RT_LEAD !== undefined ? R.RT_LEAD : 0.15) - (QP ? QP.LEAD : 0));      /* v1.61 (BODY.QBRHY.RT_AFTER): he reads a man from RT_AFTER s after his break (NFL 2023: the ball comes out about .4-.5 s after the break), not .35 s before it */
        if (S.qb.roll && S.qb.roll.k === 'boot' && M.ri === 0) { const RO = activeCfg().BODY.ROLL; M.rt0 = Math.max(M.rt0, RO.BOOT_FAKE + RO.BOOT_READ); }      /* v1.02 (SIM): on a bootleg his eyes come up once he is out of the fake (BOOT_FAKE + BOOT_READ s) */
        if (t >= M.rt0) {
          let dmax = 0; (r.route || []).forEach(function (p) { dmax = Math.max(dmax, p.x - S.los); });
          const eye = eyeOf(S, i, r, qb, sim, R);
          const lsD = SIMQ && R.DEEP_GAP ? sim.info.lead(i, 'bullet') : null, dGap = lsD && lsD.x - S.los >= R.DEEP_AT ? R.DEEP_GAP : 0;      /* v1.25 (SIM, READS.DEEP_GAP): a ball caught DEEP_AT+ yd downfield is judged against what deep balls really do: the 'room coming' number runs DEEP_GAP yd lower for them (the long flight lets every defender close on paper), so he takes a deep shot when his man has a step, not only when he is wide open */
          const EVQ = SIMQ && PC_AIQB.EV && PC_AIQB.EV.ON;      /* v1.27: the expected-yards chooser: he throws to the man he is reading when that throw is worth more than holding on (what a typical later throw on this play is worth, learned), give or take his misjudgment; his last man (the back) when it is worth anything */
          if (EVQ && !(M.evN && M.evN[M.ri] !== undefined)) { M.evN = M.evN || {}; M.evN[M.ri] = evNoise(S); }      /* his misjudgment of this man: once per read, not a new guess every tick */
          if (EVQ ? evOf(i, S) + M.evN[M.ri] >= (last ? PC_AIQB.EV.LAST : evHold(S)) : eye >= (last ? R.CHECK_OPEN : M.need - dGap + (QP && dmax >= R.DEEP ? QP.DEEP : 0) + (R.ANT && R.ANT.ON && R.ANT.NEED !== undefined ? 0 : R.FLIGHT_K * Math.max(0, dmax - 10) / 10))) {      /* v0.99: a GUNSLINGER takes a deep ball with less room (QP.DEEP < 0), a MANAGER wants more */      /* v0.75: the anticipated room already counts the flight */      /* a longer throw needs more room: the defender closes while it is in the air */
            const lsp = sim.info.lead(i, 'bullet'); out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW', target: i, kind: lineK(r, lsp, qb, R) });
            P.thrown = true; M.mode = 'done'; M.why = (M.shot && M.ri === 0 ? 'SHOT' : 'READ ' + (M.ri + 1)); return out;
          }
          if (t >= M.rt0 + (QP ? QP.READ_DT : R.READ_DT)) { M.ri++; M.rt0 = null; }
          if (QP && QP.CLOCK && t >= QP.CLOCK + (S.qb.drop ? S.qb.drop.ready - 1 : 0) && M.ri < M.reads.length - 1) { const bk = M.reads[M.reads.length - 1]; if (baPlayer(S, S.targets[bk]).pos === 'RB') { M.ri = M.reads.length - 1; M.rt0 = null; } }      /* v0.99: the clock in his head: time's up (CLOCK s, later on a deeper drop), he skips to his back */
        }
      } else if (M.mode === 'pocket' && M.noneT && R.CHECK_K) {      /* v0.77: every read gone: he keeps looking for anyone with a little room coming (the checkdown), else he hangs in */
        if (SIMQ && R.FEET && R.AWAY_HOLD && t >= M.noneT + R.AWAY_HOLD && !(ty === 'SCRAMBLER' || ty === 'DUAL')) { const inBox = Math.abs(qb.y - CFG.FIELD_W / 2) <= R.GROUND_BOX, ft = inBox ? feetSpot(S, qb, R) : { x: qb.x + 12, y: qb.y < CFG.FIELD_W / 2 ? -2 : CFG.FIELD_W + 2 }; if (ft) { out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW_AT', x: ft.x, y: ft.y, kind: inBox ? 'bullet' : 'lob', scheme: 2, junk: true }); P.thrown = true; M.mode = 'done'; M.why = inBox ? 'AWAY (AT HIS FEET)' : 'AWAY'; return out; } }      /* v1.23 (SIM, READS.AWAY_HOLD): every read gone and no checkdown for AWAY_HOLD s: a pocket passer gets rid of it (NFL QBs throw away about 3-4% of dropbacks) instead of holding until he is sacked */
        let bi = null, bo = -99; M.reads.forEach(function (i) { if (!shortOK(sim, i, qb, R)) return; const q = eyeOf(S, i, baPlayer(S, S.targets[i]), qb, sim, R); if (q > bo) { bo = q; bi = i; } });
        if (bi !== null && bo >= M.need * R.CHECK_K * (QP ? QP.CHECK : 1)) { const lsp = sim.info.lead(bi, 'bullet'); out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW', target: bi, kind: lineK(baPlayer(S, S.targets[bi]), lsp, qb, R) }); P.thrown = true; M.mode = 'done'; M.why = 'CHECKDOWN'; return out; }
      } else if (!M.noneT) {
        M.noneT = t;      /* nothing open: his type decides */
        if (ty === 'SCRAMBLER' || ty === 'DUAL') { const sd = escSide(S); if (sd) { M.mode = 'scr'; M.side = sd; M.t0 = t; } }
      }
    }
    let nE = n, ndE = nd;
    if (TYPEMODE && K.READS && K.READS.HELD) { nE = null; ndE = 99; defs.forEach(function (d) { const held = d.mode === 'rush' && d.eng && !(d.lev >= 1), q = Math.hypot(d.x - qb.x, d.y - qb.y) * (held ? K.READS.HELD : 1); if (q < ndE) { ndE = q; nE = d; } }); }      /* v0.73: a rusher still held by his block does not chase him out of the pocket (counts HELD x farther away) */
    if (M.mode === 'pocket' && STYLE === 'SCRAMBLER') {      /* v0.51: holding for a real window; out at the first real pressure, or when time runs out */
      const sim = host.sim();
      const TR = TYPEMODE && K.READS && K.READS.HELD && M.reads, H1 = TR ? M.ri >= 1 : M.hold, HN = TR ? M.ri >= M.reads.length : M.hold;      /* v0.73: with the read progression, he breaks the pocket on habit once his first read is not there (not at 1.0-1.3 s whatever the reads), and holds to S_HOLD_MAX only once every read is gone */
      if (M.hold && !TR) { const bo = bestOpen(sim, S, K.S_OPEN); if (bo !== null) { const lsp = sim.info.lead(bo, 'bullet'); out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW', target: bo, kind: lsp && Math.hypot(lsp.x - qb.x, lsp.y - qb.y) <= K.BULLET_D ? 'bullet' : 'lob' }); P.thrown = true; M.mode = 'done'; return out; } }
      if (M.habit === undefined) M.habit = qrng() < K.S_HABIT;      /* some plays he breaks the pocket as soon as his first read is not there */
      if ((nE && ndE < K.S_ESC * (SIMQ && K.ESC_K ? K.ESC_K : 1)) || (HN && t >= K.S_HOLD_MAX) || (H1 && M.habit && t >= K.S_BREAK_T)) { const side = escSide(S); if (side) { M.mode = 'scr'; M.side = side; M.t0 = t; } }
    }
    if (M.mode === 'pocket') {
      if (SIMQ && K.STEP && K.STEP.ON && !S.qb.roll && qb.x < los - K.UP_MIN && clearAt(qb.x + 2, qb.y, K.FRONT)) {      /* v1.06 (SIM, PC_AIQB.STEP): the edge rush has reached his depth (an outside rusher at or behind him, within STEP.R yd): he climbs the pocket, away from the arc, before he thinks of leaving it */
        const edge = defs.some(function (d) { return (d.mode === 'rush' || d.mode === 'qbchase') && Math.abs(d.y - qb.y) > K.STEP.OUT && d.x <= qb.x + K.STEP.EDGE_X && Math.hypot(d.x - qb.x, d.y - qb.y) < K.STEP.R; });
        if (edge) { out.push({ t: 'QBMOVE', x: K.PLANT && K.PLANT.ON && K.PLANT.UP ? K.PLANT.UP : K.UP_SPD, y: 0 }); M.stepUp = (M.stepUp || 0) + 1; return out; }
      }
      if (nE && ndE < K.ESC * (SIMQ && K.ESC_K ? K.ESC_K : 1)) { const side = escSide(S); if (side) { M.mode = 'scr'; M.side = side; M.t0 = t; } }
      if (M.mode === 'pocket' && n && nd < K.NEAR && !S.qb.roll) {      /* v1.02: not on a called rollout (he is already on the move) */
        const fromSide = n.x <= qb.x + 1.0, front = clearAt(qb.x + 2, qb.y, K.FRONT);
        if (fromSide && front && qb.x < los - K.UP_MIN) { mv = { x: SIMQ && K.PLANT && K.PLANT.ON && K.PLANT.UP ? K.PLANT.UP : K.UP_SPD, y: 0 }; M.stepUp = (M.stepUp || 0) + 1; }      /* v1.06: counted for the play note (STEPPED UP) */
        else mv = { x: 0, y: -(Math.sign(n.y - qb.y) || 1) * (SIMQ && K.PLANT && K.PLANT.ON && K.PLANT.SLIDE ? K.PLANT.SLIDE : K.SLIDE_SPD) };
        if (Math.abs(qb.y - M.y0) > K.SLIDE_MAX && mv.y && Math.sign(mv.y) === Math.sign(qb.y - M.y0)) mv.y = 0;      /* he stays in the pocket while sliding */
      }
    }
    if (M.mode === 'scr') tuck();      /* v1.04 */
    if (M.mode === 'scr') {
      mv = { x: K.SCR_UP, y: M.side };
      if (t - M.t0 >= K.SCR_LOOK) {      /* the scramble drill: throw to a man who comes open */
        let best = null, bs = 0; S.targets.forEach(function (id, i) { const r = baPlayer(S, id); if (!r || r.rtype === 'BLOCK' || r.x < los + 1) return; let sep = 99; defs.forEach(function (d) { sep = Math.min(sep, Math.hypot(d.x - r.x, d.y - r.y)); }); if (TYPEMODE && K.READS && K.READS.ALL_EYE) { if (sep < K.SCR_OPEN || !shortOK(host.sim(), i, qb, K.READS)) return; const e = eyeOf(S, i, r, qb, host.sim(), K.READS); if (e > bs || best === null) { bs = e; best = i; } return; } const sc = sep + 0.05 * (r.x - los); if (sep >= K.SCR_OPEN && sc > bs) { bs = sc; best = i; } });      /* v0.77 (ALL_EYE): on the scramble too, the room he sees coming (before: the room now plus a bonus for depth, which favoured the deepest man) */
        if (best !== null) { if (setOK()) { M.mode = 'set'; M.setT0 = t; M.setTgt = best; M.setWhy = 'SCRAMBLE DRILL'; out.push({ t: 'QBMOVE', x: 0, y: 0 }); return out; } out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW', target: best, kind: 'bullet' }); P.thrown = true; M.mode = 'done'; M.why = 'SCRAMBLE DRILL'; return out; }
        if (t - M.t0 > K.SCR_MAX) M.mode = 'run';
      }
      const ahead = clearAt(qb.x + K.LANE / 2, qb.y, K.LANE / 2) && clearAt(qb.x + K.LANE, qb.y + M.side, K.LANE / 2), edge = qb.y < K.EDGE || qb.y > CFG.FIELD_W - K.EDGE;
      if ((t - M.t0 > (STYLE === 'SCRAMBLER' ? K.S_RUN_AFTER : K.RUN_AFTER) && ahead) || edge) M.mode = 'run';
    }
    if (M.mode === 'done') return out;
    if (M.mode === 'run') mv = { x: 1, y: M.side * 0.12 };
    if ((M.mode === 'run' || M.mode === 'scr') && TYPEMODE && K.READS && K.READS.DUMP_R && qb.x < los - 0.5 && Math.abs(qb.y - CFG.FIELD_W / 2) > K.READS.DUMP_BOX && !M.dumpTried && !M.tucked) {      /* v1.04: not once he has tucked it: he is going for the yards */      /* v0.77: about to go down behind the line outside the tackle box: throw it away (he decides once) */
      let pu = 99; defs.forEach(function (d) { if (d.mode === 'qbchase' || d.mode === 'pursue' || d.mode === 'rush') pu = Math.min(pu, Math.hypot(d.x - qb.x, d.y - qb.y)); });
      if (pu <= K.READS.DUMP_R) { M.dumpTried = true; if (qrng() < K.READS.DUMP_P) { out.push({ t: 'QBMOVE', x: 0, y: 0 }, { t: 'THROW_AT', x: qb.x + 10, y: qb.y < CFG.FIELD_W / 2 ? -2 : CFG.FIELD_W + 2, kind: 'lob', scheme: 2, junk: true }); P.thrown = true; M.mode = 'done'; M.why = 'AWAY (ON THE RUN)'; return out; } }
    }
    out.push({ t: 'QBMOVE', x: mv.x, y: mv.y });
    return out;
  }
  P.opts = { field: FIELD, runHole: RUNHOLE, brake: BRAKE, oob: OOB, runsObs: RUNSOBS, runPlay: runPlay };
  P.buildPre = buildPre; P.buildTick = buildTick; P.truthOf = truthOf;
  return P;
}

/* ---- explain.js ---- */
/* explain.js - v2.12 (#603, owner Dec 27: 'what and why things happened') WHY IT HAPPENED: the measured facts of one finished play. Facts and short codes only: the words are the game's.
   PPNEW.explain(events, state) -> null (no finished play, or a kick), or:
   { v, kind: 'pass' | 'sack' | 'run' | 'scramble', out, yds, call: { name, run }, they: { id, name, look, lookName, disguised, rush, blitz, spy }, thr, sack, rush, run, after, corner, seen, why }
     out     COMPLETE INCOMPLETE INTERCEPTED SACKED RUSH FUMBLE THROWN_AWAY. All yards are yards, all times seconds of the play's own clock (as rc.ttt; ARCADE's runs state.speed x real time).
     thr     { t, to, kind, air, qbv, moving, press, pressured, hit, batted, room, open, roomAt, openAt, bust, edge, end, by }
             room = yards to the nearest defender when he threw, roomAt = when the ball got there; open / openAt = 'open' 3+, 'step' 1.5+, 'covered' under 1.5;
             bust = 'MAN' | 'ZONE' (5+ yd open); end = why it fell (DROPPED, BROKEN_UP, OVERTHROWN ...); by = { who, help } the defender on the ball: help MAN SAFETY ZONE LINEMAN
     sack    { t, by, beat, blitz, rush, held }     beat = the blocker he beat, null = nobody blocked him; held = the QB had left his spot
     rush    the first rusher to get free: { t, by, beat, move: speed | power | counter, dbl, blitz }, null = nobody did
     run     { hole, where: 'hole' | 'outside' | 'cutback', first: { x, pos, blitz, free, t } }     first = the first hit (x = yards past the line), null = untouched
     after   { missed, broke, contact }     missed tackles by the defense (on a catch, only after it), yards after the first hit (null = never hit)
     corner  the outside corner on the man he threw to, at the snap: { who, depth: 'tight' | 'mid' | 'off', yd, shade: 'in' | 'out' | null }
     moved   the defenders who had moved before the snap (v2.15): [{ who, do: HOME FROM SHOW STEP, bluff, done }], empty when nobody did; done = he had finished (a DB who moves is always a safety: pos S)
     open    { t, how: 'throw' | 'sack', men: [{ id, slot, room, lane, air, d, open }], best, bestSlot, to, toOpen, show, players: [{ id, x, y, facing }], qb }  (#819) t = the throw, or .3 s before the sack; best = the most open man's id or null;
             show = somebody was open and the man he threw to was not: the page may offer SHOW ME; players = where all 22 stood then
     seen    0 to 1: how well the defense knew this call from before (STADIUM's own learning); 0 = not
     why     codes, the strongest first, empty when nothing clearly explains it. Bad for the offense: HIT_AS_HE_THREW BATTED SAFETY_HELP INTO_COVERAGE ON_THE_RUN DROPPED FREE_BLITZER
             NOBODY_BLOCKED_HIM HELD_IT_TOO_LONG BLITZ_GOT_HIM BLOCK_BEATEN SEEN_IT ; good: LOST_YOUR_MAN BIT_ON_THE_FAKE BROKE_TACKLES BIG_HOLE
   who = { id, pos: QB RB WR TE OL DL LB CB S, slot (offense: WR1 ..) }. Pure: reads, never draws a random number or changes the state. */
const PP_EXPLAIN = (function () {
  const OPEN = 3, STEP = 1.5, PRESS = 2.5, MOVE = 1.5, LONG = 3.5, SEEN = 0.5, HOLE = 2.5;      /* the lab's own note limits (lab.js playNote0) */
  const num = function (v) { return typeof v === 'number' && isFinite(v) ? v : null; };
  const word = function (v) { return v === null ? null : v >= OPEN ? 'open' : v >= STEP ? 'step' : 'covered'; };
  function whoOf(st, id) {
    const p = id ? st.players.find(function (q) { return q.id === id; }) : null; if (!p) return null;
    if (p.side === 'def') return { id: p.id, pos: p.pos === 'DB' ? (p.role === 'DB4' ? 'S' : 'CB') : p.pos, slot: null };
    return { id: p.id, pos: p.pos, slot: /^(WR[123]|TE|RB|QB)$/.test(p.role) ? p.role : null };
  }
  function cornerOf(st, los, tid) {
    const r = st.players.find(function (q) { return q.id === tid; }); if (!r || r.pos !== 'WR' || r.y0 === undefined) return null;
    let b = null, bd = 4; st.players.forEach(function (q) { if (q.lookSh === undefined || q.y0 === undefined) return; const d = Math.abs(q.y0 - r.y0); if (d < bd) { bd = d; b = q; } });
    if (!b) return null; const yd = b.x0 - los;
    return { who: whoOf(st, b.id), depth: yd < 2 ? 'tight' : yd < 5.8 ? 'mid' : 'off', yd: Math.round(yd * 10) / 10, shade: b.lookSh < 0 ? 'in' : b.lookSh > 0 ? 'out' : null };
  }
  /* #819: WHO WAS OPEN, from the engine's look at the throw or .3 s before the sack (state.openAt). Open = 3+ yd from the nearest defender AND nobody within 2.5 yd of the ball's way to him. Measured, 3,300 bullets, levels 3, 5, 8: such a man caught 82%, any man 62%. The most open = the bigger of the two smaller numbers; never a man behind the line */
  const LANE = 2.5;
  function openOf(st) {
    const o = st.openAt; if (!o || !o.men.length) return null; const isOpen = function (m) { return m.room >= OPEN && m.lane >= LANE && m.air >= 0; };
    const men = o.men.map(function (m) { return Object.assign({}, m, { open: isOpen(m) }); }), sc = function (m) { return Math.min(m.room, m.lane); }; let best = null; men.forEach(function (m) { if (m.open && (!best || sc(m) > sc(best))) best = m; });
    const to = men.find(function (m) { return m.slot === o.to; }) || null;
    return { t: o.t, how: o.how, men: men, best: best ? best.id : null, bestSlot: best ? best.slot : null, to: to ? to.id : null, toOpen: to ? to.open : null, show: !!best && !(to && to.open), players: o.players, qb: o.qb };
  }
  return function (events, st, names) {
    if (!st || st.phase !== 'dead' || !Array.isArray(events) || !st.players) return null;
    let i = events.length - 1; while (i >= 0 && events[i].type !== 'SNAP') i--; if (i < 0) return null;
    const ev = events.slice(i), all = function (t) { return ev.filter(function (e) { return e.type === t; }); }, one = function (t) { return ev.find(function (e) { return e.type === t; }) || null; };
    const wh = all('WHISTLE').pop(); if (!wh || st.kick) return null;
    const snap = ev[0], sk = one('SACK'), th = one('THROW'), nm = function (id) { return id ? (names && names(id)) || String(id) : null; }, los = st.los;
    const out = wh.outcome, lv = st.live || {}, run = !!st.run, look = lv.look && lv.look !== lv.scheme ? lv.look : null;
    const F = { v: 1, kind: run ? 'run' : out === 'SACKED' ? 'sack' : th ? 'pass' : 'scramble', out: out, yds: num(wh.yds) || 0, call: { name: st.concept || null, run: run },
      they: { id: lv.scheme || null, name: st.defense || null, look: look, lookName: nm(look), disguised: !!look, rush: num(snap.rushers), blitz: snap.extra > 0, spy: !!st.spy },
      thr: null, sack: null, rush: null, run: null, after: null, corner: null, moved: st.move ? st.move.men.filter(function (m) { return m.on > 0 && m.do !== 'JOG'; }).map(function (m) { const w = whoOf(st, m.id); if (w && w.pos === 'CB') w.pos = 'S'; return { who: w, do: m.do, bluff: m.bluff, done: m.done }; }) : [], seen: st.learn && st.learn.s ? st.learn.s : 0, why: [] };
    if (!run) F.open = openOf(st);
    const why = F.why, pr = ev.find(function (e) { return e.type === 'PRESSURE' && e.blocker !== undefined; });
    if (pr && !run) F.rush = { t: pr.t, by: whoOf(st, pr.rusher), beat: whoOf(st, pr.blocker), move: pr.move || null, dbl: !!pr.dbl, blitz: !!pr.blitz };
    const cI = ev.findIndex(function (e) { return e.type === 'CATCH'; }), missed = ev.filter(function (e, j) { return e.type === 'MISSED_TACKLE' && (cI < 0 || j > cI); }).length, ct = ev.find(function (e) { return e.type === 'CONTACT' && num(e.x) !== null; }), carried = run || out === 'COMPLETE' || F.kind === 'scramble';
    if (carried) F.after = { missed: missed, contact: ct && num(wh.yds) !== null ? Math.max(0, Math.round((wh.yds - ct.x) * 10) / 10) : null };
    if (F.kind === 'sack') {
      if (sk) {
        F.sack = { t: num(sk.t), by: whoOf(st, sk.rusher), beat: whoOf(st, sk.beat), blitz: !!sk.blitz, rush: num(sk.rush), held: !!sk.held };
        why.push(!sk.beat ? (sk.blitz ? 'FREE_BLITZER' : 'NOBODY_BLOCKED_HIM') : sk.t >= LONG ? 'HELD_IT_TOO_LONG' : sk.blitz ? 'BLITZ_GOT_HIM' : 'BLOCK_BEATEN');
      } else why.push('HELD_IT_TOO_LONG');      /* the play ran out with the ball still in his hands */
    } else if (th) {
      const c = one('CATCH'), inc = one('INCOMPLETE'), pk = one('INTERCEPTION'), good = out === 'COMPLETE' || (out === 'FUMBLE' && !!c), hit = !!one('QB_HIT'), bat = !!one('BATTED'), end = c || inc, by = pk ? { who: whoOf(st, pk.defender), help: pk.help || null } : inc && inc.by ? { who: whoOf(st, inc.by), help: inc.help || null } : null, away = out === 'THROWN_AWAY' || (inc && inc.why === 'THROWN_AWAY');
      const room = num(th.room), at = end ? num(end.room) : null, T = whoOf(st, th.target), bite = one('BITE');
      F.thr = { t: num(th.t), to: T ? T.slot : null, kind: th.kind, air: num(th.x) === null ? null : Math.round((th.x - los) * 10) / 10, qbv: num(th.qbv), moving: th.qbv >= MOVE, press: th.press < 90 ? num(th.press) : null, pressured: th.press <= PRESS, hit: hit, batted: bat, room: room, open: word(room), roomAt: at, openAt: word(at), bust: th.bust || null, edge: num(th.edge), end: inc ? inc.why || null : null, by: by };
      F.corner = cornerOf(st, los, th.target);
      if (!good && !away) {
        if (bat) why.push('BATTED'); if (hit) why.push('HIT_AS_HE_THREW'); if (by && by.help === 'SAFETY') why.push('SAFETY_HELP');
        if (inc && inc.why === 'DROPPED') why.push('DROPPED'); if (room !== null && room < STEP) why.push('INTO_COVERAGE'); if (th.qbv >= MOVE) why.push('ON_THE_RUN');
        if (F.seen >= SEEN) why.push('SEEN_IT');
      } else if (good) { if (th.bust) why.push('LOST_YOUR_MAN'); if (bite && bite.deep) why.push('BIT_ON_THE_FAKE'); if (missed >= 2) why.push('BROKE_TACKLES'); }
    } else if (run) {
      const fc = wh.first || null, mid = CFG.FIELD_W / 2, h = num(wh.hole), y = num(wh.ry);
      F.run = { hole: h, where: h === null || y === null ? null : Math.abs(y - h) <= HOLE ? 'hole' : Math.abs(y - mid) > Math.abs(h - mid) ? 'outside' : 'cutback', first: fc ? { x: fc.x, pos: fc.pos, blitz: !!fc.blitz, free: !!fc.free, t: num(fc.t) } : null };
      if (missed >= 2 && F.yds >= 5) why.push('BROKE_TACKLES'); if (F.yds >= 10 && (!fc || fc.x >= 5)) why.push('BIG_HOLE');
      if (fc && fc.x < 0.5 && F.yds < 4) why.push(fc.blitz ? 'BLITZ_GOT_HIM' : fc.free ? 'NOBODY_BLOCKED_HIM' : 'BLOCK_BEATEN');
    } else if (missed >= 2) why.push('BROKE_TACKLES');
    return F;
  };
})();

/* ---- pack.js ---- */
/* pack.js - v1.54 THE PLAY PACK, engine half (bulletin #340). The phone game's PLAY SETUP (pe.js v1) -> a PC-engine play -> the game's PLAY RESULT.
   Sim-side only (no page, no game.js, no brain). Built into pack/engine.js by tools/pack/build_pack.js, inside one function, with one global: PPNEW.
     PPNEW.check(setup)        -> { supported, reason, notes }       (unsupported = play that snap on CLASSIC)
     PPNEW.play(setup, opts)   -> { supported, reason, notes, state, step(dt, actions) -> the sim's events of that step, done(), result(), sim }   (lined up and waiting for SNAP; state = the sim's own live state)
     PPNEW.input()             -> input.js's createInput (pad / keys / mouse -> actions)
   opts: { clockK: game clock seconds per play second (default 1: the phone's live clock also ticks 1 a play second), level (overrides moment.level) }.
   Field: the phone's x 0-100 (my goal 0) is the lab's x - 10; the phone's y 0-40 (ball line 20, hash 5) maps piecewise to the lab's 53.3 (hash 3.08),
   so a play that ends on a hash gives the next snap that hash, and a sideline stays a sideline. */
const PPN_VER = typeof PC_VERSION !== 'undefined' ? PC_VERSION : '?';
const PPN_HASH_LAB = 3.08, PPN_HASH_PH = 5, PPN_FMID = CFG.FIELD_W / 2;
function ppnY(y) {      /* lab y -> phone y */
  const d = y - PPN_FMID, a = Math.abs(d), s = Math.sign(d);
  const p = a <= PPN_HASH_LAB ? a * PPN_HASH_PH / PPN_HASH_LAB : PPN_HASH_PH + (a - PPN_HASH_LAB) * (20 - PPN_HASH_PH) / (PPN_FMID - PPN_HASH_LAB);
  return Math.round((20 + s * Math.min(20, p)) * 10) / 10;
}
const ppnX = function (x) { return Math.round((x - 10) * 10) / 10; };
function ppnHash(s) { let h = 2166136261 >>> 0; s = String(s || ''); for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h >>> 0; }
const PPN_LAST = ['ADAMS', 'BAKER', 'CARTER', 'DAVIS', 'EVANS', 'FOSTER', 'GRANT', 'HAYES', 'IRWIN', 'JONES', 'KING', 'LANE', 'MOORE', 'NASH', 'OWENS', 'PRICE', 'QUINN', 'REED', 'SHAW', 'TATE', 'UPTON', 'VANCE', 'WARD', 'YOUNG'];
const PPN_FIRST = 'ABCDEGHJKLMNPRSTW';
/* the 23 men a lab team needs, in the lab's own order */
const PPN_SHAPE = [['QB', 1], ['RB', 1], ['WR', 3], ['TE', 1], ['OL', 5], ['DL', 4], ['LB', 3], ['DB', 4], ['K', 1]];
const ppnN = function (v, d) { v = +v; return isFinite(v) ? Math.max(1, Math.min(10, v)) : d; };
/* a team: the roster where the setup has one, otherwise the same 23 men every time for the same team name, rated from its numbers (1-10) */
function ppnTeam(name, r, ro, names, id) {
  const g = mulberry32(ppnHash(name) ^ 0x7E57), jit = function () { return Math.round((g() - 0.5) * 10) / 10; };      /* +-0.5 a man, fixed for the team */
  r = r || {}; ro = ro || {}; names = names || {};
  const off = ppnN(r.off, 5), def = ppnN(r.def !== undefined ? r.def : r.d, 5);
  const base = { QB: { arm: ppnN(ro.qb && ro.qb.arm, ppnN(r.qb, off)), acc: ppnN(ro.qb && ro.qb.acc, ppnN(r.qb, off)) }, RB: ppnN(r.rb, off), OL: ppnN(r.ol, off), WR: ppnN(r.wr, off), DEF: def, K: { acc: ppnN(ro.k && ro.k.acc, ppnN(r.k, 5)), rng: ppnN(ro.k && ro.k.rng, ppnN(r.k, 5)) } };
  const out = [];
  PPN_SHAPE.forEach(function (sh) {
    for (let sl = 0; sl < sh[1]; sl++) {
      const ps = sh[0]; let rt;
      if (ps === 'QB') rt = { arm: base.QB.arm, acc: base.QB.acc };
      else if (ps === 'RB') rt = { run: ppnN(base.RB + jit(), 5) };
      else if (ps === 'WR') { const w = ro.wr && ro.wr[sl]; rt = w ? { spd: ppnN(w.spd, base.WR), cat: ppnN(w.cat, base.WR) } : { spd: ppnN(base.WR + jit(), 5), cat: ppnN(base.WR + jit(), 5) }; }
      else if (ps === 'TE') rt = ro.te ? { spd: ppnN(ro.te.spd, base.WR), cat: ppnN(ro.te.cat, base.WR) } : { spd: ppnN(base.WR - 1 + jit(), 4), cat: ppnN(base.WR + jit(), 5) };
      else if (ps === 'OL') rt = { blk: ppnN(base.OL + jit(), 5) };
      else if (ps === 'K') rt = { acc: base.K.acc, rng: base.K.rng };
      else rt = { def: ppnN(base.DEF + jit(), 5) };
      const nmOf = { QB: names.qb, RB: names.rb, WR: names.wr && names.wr[sl], TE: names.te, K: names.k }[ps];
      const nm = nmOf || (PPN_FIRST[Math.floor(g() * PPN_FIRST.length)] + '. ' + PPN_LAST[Math.floor(g() * PPN_LAST.length)]);
      out.push({ id: 'p' + (ppnHash(name + ps + sl) % 1e8).toString(36), nm: nm, ps: ps, sl: sl, rt: rt, ag: 26, pt: 5, xp: 0, st: 0, cr: [] });
    }
  });
  return { id: id !== undefined ? id : ppnHash(name) % 1000, nm: String(name || 'TEAM').toUpperCase(), cf: 0, dv: 0, ow: 'ai', lk: { c: '#3366cc', d: '#222222' }, cr: 0, ed: 0, rc: [0, 0, 0, 0, 0], ro: out };
}
/* the phone's run kinds (pd.js run.k) and names -> the lab's run plays (SIM). pack 3: POWER is the lab's COUNTER (a pulling-guard gap run; the lab's OFF TACKLE made 1.9 yd a carry) */
const PPN_RUN = { dive: 'inside', toss: 'toss', draw: 'draw', jet: 'jet', power: 'counter', sneak: 'qbsneak', wing: 'wing' };
const PPN_RUN_NAME = { 'INSIDE ZONE': 'inside', 'STRETCH': 'ozone', 'DIVE': 'inside', 'TOSS': 'toss', 'DRAW': 'draw', 'JET SWEEP': 'jet', 'POWER': 'counter', 'QB SNEAK': 'qbsneak', 'SINGLE WING': 'wing' };
const PPN_NO = { read: 'READ OPTION (no QB read in the PC engine yet)' };
const PPN_REC_I = { WR1: 0, WR2: 1, WR3: 2, TE: 3, RB: 4 }, PPN_PHONE_I = [0, 1, 2, 4, 3];      /* pack 4 (#352): the engine's receivers are WR1 WR2 WR3 TE RB; the phone's G.recs are WR1 WR2 WR3 RB TE */
const ppnRecI = function (h) { if (h && h.slot && PPN_REC_I[h.slot] !== undefined) return PPN_REC_I[h.slot]; return h && isFinite(h.i) ? PPN_PHONE_I[+h.i] : null; };
const PPN_HOT_OK = { slant: 'SLANT', go: 'GO', out: 'OUT', in: 'IN', hitch: 'HITCH', curl: 'CURL', flat: 'FLAT', post: 'POST', corner: 'CORNER', comeback: 'COMEBACK' };
/* a play given as data (the phone's own form: {name, p: [5 x {x, y, t, d, f}], pa, run}): nobody on top of another man, nobody off the field */
function ppnCheckPlay(q) {
  if (!q || !Array.isArray(q.p) || q.p.length !== 5) return 'a play needs 5 spots';
  for (let i = 0; i < 5; i++) { const s = q.p[i]; if (!s || !isFinite(s.x) || !isFinite(s.y)) return 'spot ' + i + ' has no x / y';
    if (s.y < 0.5 || s.y > 39.5 || s.x > 0 || s.x < -12) return 'spot ' + i + ' is off the field or past the line';
    if (ROUTE_TYPES.indexOf(String(s.t).toUpperCase()) < 0 && String(s.t).toLowerCase() !== 'run') return 'spot ' + i + ' has an unknown route ' + s.t;
    for (let j = 0; j < i; j++) { const o = q.p[j]; if (Math.hypot(o.x - s.x, o.y - s.y) < 1) return 'spots ' + j + ' and ' + i + ' are on top of each other'; } }
  return null;
}
/* what this setup asks of the engine: the lab's setup options, or why it can't */
function ppnPlan(su) {
  const notes = [], no = function (why) { return { supported: false, reason: why, notes: notes }; };
  if (!su || su.v !== 1) return no('setup version ' + (su && su.v) + ' (pack reads v1)');
  const c = su.call || {}, sp = su.spot || {}, m = su.moment || {}, d = su.def || {};
  if (!isFinite(sp.los)) return no('no line of scrimmage');
  const o = { two: !!sp.pat, flip: !!c.flip, down: +sp.down || 1, fdx: isFinite(sp.fd) ? sp.fd - sp.los : +sp.togo || 10 }; if (su.noRet) o.noRet = true;      /* setup.noRet (owner, Dec 29: 'don't have interception returns during practice'): a pick is dead where he caught it */
  const trk = TRICK_PLAYS.filter(function (q) { return q.name === String(c.name || '').toUpperCase() || (c.trick && q.id === c.trick); })[0] || null;
  if (trk) { const q = ppnStyle(su, isFinite(m.level) ? m.level : 5); if (!q.trick && !su.trickOk) return no(trk.name + ' needs ARCADE with FUN and TRICK PLAYS on'); if (o.two) return no(trk.name + ' is not for two-point tries'); }
  const name = String(c.name || '').toUpperCase(), ph = PHONE_PLAYS.filter(function (q) { return q.name === name; })[0] || null;
  if (c.run) {
    const k = c.kind || (ph && ph.run && ph.run.k) || null;
    if (k && PPN_NO[k] && !(name === 'READ OPTION' && !!su.opts && su.opts.style === 'sim' && su.start !== 'old')) return no(PPN_NO[k]);
    let rid = PPN_RUN_NAME[name] || (k && PPN_RUN[k]) || null;
    if (!rid && (!ph || !ph.run) && !k) {      /* TEST 17: also from a play the pack doesn't list (the red zone plays, a player's own): RUN there fell back to PIXEL */ rid = 'inside'; notes.push('RUN from the pass play ' + name + ': the PC engine hands off INSIDE RUN from its own run formation'); }
    if (name === 'DIVE' && rid === 'inside' && !!su.opts && su.opts.style === 'sim' && su.start !== 'old') rid = 'dive';      /* #802 */
    if (!!su.opts && su.opts.style === 'sim' && su.start !== 'old') { const q = { POWER: 'power', COUNTER: 'counter', TRAP: 'trap', 'SPLIT ZONE': 'szone', 'READ OPTION': 'zread' }[name]; if (q) rid = q; if (rid === 'zread' && c.read === 'auto') o.readAuto = true; }      /* #806 */
    if (!rid || !RUNPLAYS_ALL[rid]) return no('run ' + (name || k || '?') + ' has no PC-engine run');
    o.concept = 'SMASH'; o.run = true; o.runPlay = rid; if (rid === 'wing') { o.runForm = fromPhone(PHONE_PLAYS.filter(function (q) { return q.name === 'SINGLE WING'; })[0]); [[1, -2, 15.6], [2, -2, 13], [3, -4, 18.8]].forEach(function (z) { o.runForm.p[z[0]].x = z[1]; o.runForm.p[z[0]].y = z[2]; }); }      /* v2.21: a formation of its own */
    { const ph2 = rid === 'szone' ? PHONE_PLAYS.filter(function (q) { return q.name === 'INSIDE ZONE'; })[0] : ph, phs = ph2 && ph2.run && ph2.run.h ? Math.sign(ph2.run.h[1]) : 0, lbs = Math.sign(RUNPLAYS_ALL[rid].hole[1]);      /* pack 2 (#347): the phone's hole side wins; the lab's run is mirrored when it is drawn to the other side */
      if (phs && lbs && phs !== lbs) o.flip = !o.flip; }
    if (c.pa) notes.push('run with play action: run as called');
  } else {
    let pl = null;
    if (trk) { pl = fromPhone(trk); o.trick = trk.id; }
    else if (c.play) { const bad = ppnCheckPlay(c.play); if (bad) return no('player-made play: ' + bad); pl = fromPhone(c.play); if (c.play.qp) pl.qp = c.play.qp; }
    else pl = playOf(name) || (ph && !ph.run ? fromPhone(ph) : null);
    if (!pl) return no('pass play ' + (name || '?') + ' not in the pack (send call.play as data for a player-made play)');
    if (ph && ph.nai) notes.push(name + ': the phone marks it nai; played as drawn');
    if (pl.p.some(function (s) { return s.t === 'OPT'; })) notes.push('OPTION route: no read in the PC engine yet, he runs the hitch at d+1');
    o.concept = pl; o.play = pl;
  }
  if (c.motion !== null && c.motion !== undefined) {
    if (c.run) notes.push('motion on a run: not used (the PC engine moves a man only on JET SWEEP)');
    else if (!(c.mo && c.mo.calm)) { o.motion = { kind: 'ACROSS', r: +c.motion }; if (c.mo) o.motion.own = ((m.seed) >>> 0) || 1; if (c.mo && c.mo.go) o.motion.go = 1; }
  }
  const hot = [];
  if (c.check && c.check !== 'flip' && c.check !== 'run') {
    if (c.check === 'hot' && !c.run && o.play && c.hot && (c.hot.slot || isFinite(c.hot.i))) { const ty = PPN_HOT_OK[String(c.hot.type || 'slant').toLowerCase()]; if (!ty) return no('CHECK hot: route ' + c.hot.type + ' unknown'); hot.push({ t: 'HOT', i: ppnRecI(c.hot), type: ty }); }
    else if (c.check === 'hot' && !c.run && o.play) {
      const recs = (c.spots && c.spots.recs) || [];
      recs.forEach(function (r, i) { const t = r && typeof r.route === 'string' ? r.route.toLowerCase() : null, own = o.play.p[i] && o.play.p[i].t.toLowerCase(); if (t && own && t !== own && PPN_HOT_OK[t]) hot.push({ t: 'HOT', i: ppnRecI({ slot: r.slot, i: i }), type: PPN_HOT_OK[t] }); });
      if (!hot.length) return no('CHECK hot: no changed route in call.spots.recs to tell which receiver');
    } else return no('CHECK ' + c.check + ' is not in the PC engine yet');
  }
  if (!d.id || !LIVE_BY_ID[d.id]) return no('defense ' + d.id + ' is not in the pack (the lab has the phone v5.24 tables)');
  o.live = { scheme: d.id, look: d.look && d.look !== d.id && LIVE_BY_ID[d.look] ? d.look : null };
  if (+d.gamble > 1) { o.live.gamble = Math.min(10, +d.gamble); if (d.corner) o.live.corner = d.corner; }      /* v2.12 (#588): DEFENSE GAMBLES, 1 (or missing) = as before */
  if (d.look && d.look !== d.id && !LIVE_BY_ID[d.look]) notes.push('look ' + d.look + ' unknown: real alignment shown');
  if (d.slant) notes.push('slant ' + d.slant + ': the PC engine line plays its own contest (no slant)');
  const h = isFinite(sp.hash) ? Math.max(-1, Math.min(1, +sp.hash)) : 0;
  if (!o.two && h) { o.bd = Math.round(h * PPN_HASH_LAB * 100) / 100; }
  o.diffK = (isFinite(m.level) && m.level > 0 ? Math.max(1, Math.min(10, m.level)) : 5) - 5;
  const level = o.diffK + 5;
  return { supported: true, reason: null, notes: notes, opts: o, hot: hot, los: o.two ? 98 : +sp.los, level: level };
}
const PPN_KIND = { COMPLETE: 'tackle', RUSH: 'tackle', SACKED: 'sack', INCOMPLETE: 'incomplete', THROWN_AWAY: 'incomplete', INTERCEPTED: 'int', FUMBLE: 'fumble' };
const PPN_SLOT = { QB: 'QB', RB: 'RB', WR1: 'WR1', WR2: 'WR2', WR3: 'WR3', TE: 'TE', K: 'K' };
function ppnGrp(p) { if (!p) return null; if (p.pos === 'DL') return 'DL'; if (p.pos === 'LB') return 'LB'; if (p.pos === 'DB') return p.role === 'DB4' ? 'S' : 'CB'; return null; }
function ppnStyleSpeed(level) { const S = STYLE_ARCADE.SPEED, l = isFinite(level) ? Math.max(1, Math.min(10, level)) : 5; return Math.round(Math.min(S.TOP, S.L1 + S.PER * (l - 1)) * 1000) / 1000; }
/* v1.92 (#477) THE PACK'S OWN SETTINGS: PPNEW.options(host) -> the rows the game's settings page draws; the game sends the picks back in every setup as setup.opts {id: value}.
   host (optional) = what the game itself can do, e.g. { quarter: 1 }: an option that needs the game is left out until the game says it is there, so no switch does nothing. RANKED and ONLINE send no opts: SIM. */
function ppnOptions(host, api) {
  host = host || {}; const A = { style: 'arcade' }, F = { style: 'arcade', fun: true }, L = [
    { id: 'style', label: 'STYLE', help: 'SIM plays like the pros. ARCADE is quick and fun: more time to throw, more deep balls.', kind: 'choice', choices: [{ v: 'sim', t: 'SIM' }, { v: 'arcade', t: 'ARCADE' }], def: 'sim', defBy: { casual: 'arcade' }, group: 'STYLE', where: ['settings', 'more'], scope: 'stadium' },
    { id: 'speed', label: 'GAME SPEED', help: '5 is the speed made for your level. Lower is slower.', kind: 'slider', min: 1, max: 9, step: 1, def: 5, group: 'STYLE', showIf: A, where: ['settings'], scope: 'arcade' }];
  if (host.coach) L.push({ id: 'coach', label: 'QB', help: 'COACH ONLY: you call the plays, the computer\'s QB runs them.', kind: 'choice', choices: [{ v: 'me', t: 'ME' }, { v: 'coach', t: 'COACH ONLY' }], def: 'me', group: 'PLAY', where: ['more'], scope: 'stadium' });      /* v2.01 (#522): only when the game can hide the throw controls and snap by itself */
  if (host.quarter) L.push({ id: 'quarter', label: 'QUARTER LENGTH', help: 'SHORT is 60 seconds a quarter: a game of about five minutes.', kind: 'choice', choices: [{ v: 'normal', t: 'NORMAL' }, { v: 'short', t: 'SHORT' }], def: 'normal', group: 'STYLE', showIf: A, where: ['settings', 'more'], scope: 'arcade' });
  L.push({ id: 'fun', label: 'FUN', help: 'Silly extras for ARCADE. Turn off any you do not like below.', kind: 'switch', def: false, group: 'FUN', showIf: A, where: ['settings', 'more'], scope: 'arcade' },
    { id: 'funHot', label: 'HOT STREAK', help: 'Three catches in a row and your QB is on fire, until a miss or a sack.', kind: 'switch', def: true, group: 'FUN', showIf: F, where: ['settings'], scope: 'fun' },
    { id: 'funSlow', label: 'SLOW MOTION', help: 'Deep balls slow down for a moment as they come down.', kind: 'switch', def: true, group: 'FUN', showIf: F, where: ['settings'], scope: 'fun' },
    { id: 'funMoves', label: 'MOVES', help: 'Swipe on a run: forward is a stiff arm, back is a spin, sideways is a juke. Tap while a pass is in the air to dive or leap for it.', kind: 'switch', def: true, group: 'FUN', showIf: F, where: ['settings'], scope: 'fun' });
  if (host.trick) L.push({ id: 'funTrick', label: 'TRICK PLAYS', help: 'Adds the flea flicker, the halfback pass and the hook and lateral to your play call.', kind: 'switch', def: true, group: 'FUN', showIf: F, where: ['settings'], scope: 'fun' });      /* v1.94: only when the game can call them */
  try { const v = (api || (typeof PPNEW !== 'undefined' ? PPNEW : {})).viewOptions, w = typeof v === 'function' ? v(host) : v; if (Array.isArray(w)) w.forEach(function (o) { if (o && o.id && !L.some(function (q) { return q.id === o.id; })) L.push(o); }); } catch (e) { /* the view's rows are extra: never lose the engine's */ }      /* PC 3D's own rows (camera presets, #475): view.js sets PPNEW.viewOptions = [rows] or a function */
  return JSON.parse(JSON.stringify(L));
}
const ppnOn = function (v, d) { return v === undefined || v === null ? d : !(v === false || v === 0 || /^(off|false|0|)$/i.test(String(v))); };
/* the streak runs from play to play in one game; the count a play starts with is written into its film (setup.streak), so a replay is exact. The game may send setup.streak itself. A new game (the clock goes up, another opponent, a lower score) starts at 0 */
let ppnHot = { n: 0, k: null, clock: 0, pts: 0 };
function ppnStreak(su) {
  if (isFinite(su.streak) && su.streak !== null) return Math.max(0, +su.streak);
  const m = su.moment || {}, k = String(((su.teams || {}).them || {}).name), pts = (+m.me || 0) + (+m.op || 0), ck = +m.clock || 0;
  if (ppnHot.k !== k || pts < ppnHot.pts || (ck > ppnHot.clock + 1 && !m.ot)) ppnHot.n = 0;
  ppnHot.k = k; ppnHot.pts = pts; ppnHot.clock = ck; return ppnHot.n;
}
/* v1.94: how often this trick was run before in this game (the defense remembers); counted when it is snapped, kept in the film (setup.trickN), a new game starts at 0 */
let ppnTk = { n: {}, k: null, clock: 0, pts: 0 };
function ppnAgain(su, id) {
  if (isFinite(su.trickN) && su.trickN !== null) return Math.max(0, +su.trickN);
  const m = su.moment || {}, k = String(((su.teams || {}).them || {}).name), pts = (+m.me || 0) + (+m.op || 0), ck = +m.clock || 0;
  if (ppnTk.k !== k || pts < ppnTk.pts || (ck > ppnTk.clock + 1 && !m.ot)) ppnTk.n = {};
  ppnTk.k = k; ppnTk.pts = pts; ppnTk.clock = ck; return ppnTk.n[id] || 0;
}
/* v1.99 (#509): the calls of this game so far (config.js BODY.LEARN). Only when the setup says what the game clock is (moment.clock); a new game starts empty; a film carries its own (setup.learn) */
let ppnLn = { L: [], k: null, clock: 0, pts: 0 };
/* #858 HOW MUCH THEY BELIEVE THE FAKE, 1 = as before. Every fake of the last ten plays counts, the last one most, a run between takes RUN of one away: the first fakes and one after each run are believed, the fifth in a row hardly at all. On 3rd and 4th
   down with LONG yd to go nobody waits for a run. Known before the snap and written into the film (setup.paB) */
const PP_PAB = { FADE: 0.85, RUN: 0.6, FREE: 0.9, AGAIN: 0.5, MIN: 0.05, LONG: [4, 7], K: [0.6, 0.3], TEN: 11, SECOND: 0.8 };
function ppnBelieve(su, raw) {
  if (su.paB !== undefined) return +su.paB; if (raw) return 1; const K = PP_PAB, L = ppnLn.L, sp = su.spot || {}, d = +sp.down || 1, g = +sp.togo || 10; let v = 0;
  if (ppnLearnGame(su)) for (let j = L.length - 1, a = 1; j >= 0; j--, a++) v += (L[j].pa ? 1 : L[j].n === '' ? -K.RUN : 0) * Math.pow(K.FADE, a);
  const sit = d >= 3 ? g >= K.LONG[1] ? K.K[1] : g >= K.LONG[0] ? K.K[0] : 1 : d === 2 && g >= K.TEN ? K.SECOND : 1; return Math.round(Math.max(K.MIN, sit * Math.pow(K.AGAIN, Math.max(0, v - K.FREE))) * 1000) / 1000;
}
function ppnLearnGame(su) {
  const m = su.moment || {}, k = String(((su.teams || {}).them || {}).name), pts = (+m.me || 0) + (+m.op || 0), ck = +m.clock;
  if (!isFinite(ck) || m.clock === null || m.clock === undefined) return false;
  if (ppnLn.k !== k || pts < ppnLn.pts || (ck > ppnLn.clock + 1 && !m.ot)) ppnLn.L = [];
  ppnLn.k = k; ppnLn.pts = pts; ppnLn.clock = ck; return true;
}
function ppnLearnOf(name, level, C) {
  const w = [0, 0, 0, 0, 0], y = [0, 0, 0, 0, 0], L = ppnLn.L; let v = 0, tw = 0;
  for (let j = L.length - 1, a = 1; j >= 0; j--, a++) if (L[j].n === name) { const q = Math.pow(C.FADE, a); v += q; if (L[j].to >= 0) { w[L[j].to] += q; y[L[j].to] += q * L[j].dy; tw += q; } }
  const s = Math.max(0, Math.min(1, (v - C.FROM) / (C.FULL - C.FROM))) * Math.min(1, C.LV[0] + C.LV[1] * ((level || 5) - 1));
  return s > 0 && tw > 0 ? { s: Math.round(s * 1000) / 1000, w: w.map(function (q) { return Math.round(q / tw * 1000) / 1000; }), at: w.map(function (q, i) { return q > 0 ? Math.round(y[i] / q * 10) / 10 : 0; }) } : null;
}
function ppnLearn(su, P, C, raw) {
  if (!C || !C.ON || P.opts.run || P.opts.trick) return null;
  if (su.learn !== undefined) return su.learn && su.learn.s > 0 && Array.isArray(su.learn.w) ? su.learn : null;
  if (raw || !ppnLearnGame(su)) return null; return ppnLearnOf(String((su.call || {}).name || ''), P.level, C);
}
/* the style, speed and FUN a setup asks for: setup.style / setup.speed win over setup.opts */
function ppnStyle(su, level) {
  const O = su.opts || {}, arc = String(su.style || O.style || '').toLowerCase() === 'arcade', S = STYLE_ARCADE.SPEED, own = ppnStyleSpeed(level), cl = function (v) { return Math.max(S.MIN, Math.min(S.MAX, v)); };
  if (!arc) return { arc: false, spd: 1, help: 0, hot: false, slow: false, moves: false, trick: false, streak: 0 };
  const m = su.moment || {}, H = STYLE_FUN.HELP, down = (+m.op || 0) - (+m.me || 0), help = level <= H.MAXLV && down >= H.FROM ? Math.min(1, 0.5 + 0.5 * (down - H.FROM) / (H.FULL - H.FROM)) : 0, fun = ppnOn(O.fun, false);
  return { arc: true, spd: su.speed > 0 ? cl(+su.speed) : +O.speed > 0 ? Math.round(cl(own + (+O.speed - 5) * STYLE_FUN.STEP) * 1000) / 1000 : own, help: help, hot: fun && ppnOn(O.funHot, true), slow: fun && ppnOn(O.funSlow, true), moves: fun && ppnOn(O.funMoves, true), trick: fun && ppnOn(O.funTrick, true), streak: fun && ppnOn(O.funHot, true) ? ppnStreak(su) : 0 };
}
/* v2.01 (#522, owner) COACH ONLY: the lab's AI QB (brain.js, brain-adapter.js) plays the called play: setup.opts.coach = 'coach' (or setup.coach = true). After the snap he moves, reads, throws, throws it away, or scrambles, by
   his QB TYPE; the back and the receivers with the ball pick their own way. What he does goes into the play's actions, so a film replays without him. His own random numbers come from the play's seed. */
function ppnCoach(su) { const v = su.coach !== undefined && su.coach !== null ? su.coach : (su.opts || {}).coach; return v === true || v === 1 || /^(coach|true|on|1)$/i.test(String(v)); }
const PPN_LONG = 0.05;      /* s: the longest single step */
function ppnAiQB(sim, su, P, cfg, seed) {
  const m = su.moment || {}, run = !!P.opts.run, inCfg = function (f) { const k = PC_ACTIVE; PC_ACTIVE = cfg; try { return f(); } finally { PC_ACTIVE = k; } };
  const G = { state: { phase: 'presnap', down: (su.spot || {}).down || 1, clock: isFinite(m.clock) && m.clock !== null && m.clock !== undefined ? +m.clock : 600, qLen: 900, score: [+m.me || 0, +m.op || 0], los: P.los, fd: Math.min(100, +(su.spot || {}).fd || P.los + 10) }, act: function () {}, fgDist: function () { return 30; } };
  const host = { game: G, sim: function () { return sim; }, rebuild: function () { return sim; } };
  const A = inCfg(function () { const a = createBrainPlayer({ host: host, skill: 'real', seed: (seed ^ 0x2c0ac4) >>> 0, qbStyle: 'TYPE', brake: true, runHole: true, runPlay: run ? P.opts.runPlay : undefined }); if (a.brain.params) a.brain.params.RUNSHARE = 0; return a; });
  let on = false;
  return { step: function () {
    if (sim.state.phase !== 'live') return [];
    return inCfg(function () {
      if (!on) { on = true; const pre = A.buildPre(sim, 'presnap'); A.snap = pre.defenders.map(function (d) { return { x: d.x, y: d.y, k: d.k }; }); A.brain.offense(pre); A.type = run ? 'run' : 'pass'; A.runId = run ? P.opts.runPlay : null; A.plays++; A.thrown = false; }
      if (sim.state.trick && sim.state.trick.id === 'hbpass' && !sim.state.trick.done) return [];      /* v2.02: he reads the field once the back has it */
      const L = A.step() || []; L.forEach(function (a) { if (a.t === 'THROW_AT' && a.help === undefined) a.help = 0; }); return L;
    });
  } };
}
/* #853 THE DEFENSE SHIFTS (owner, Dec 30: 'can a defense sometimes shift to a whole new defense. maybe in response to motion or a check? almost as a visual effect'): setup.def.shift = { key }: the page sends it once the player has done something on this
   down (motion, another play, another line-up, FLIP), key = one per down. The pack decides by the key: on P of the downs the men go to the spots of a call with the other number of deep safeties, each on his own clock; on REAL of those the call is
   changed too, else only where they stand. It starts T0 s after the line-up, or REST s after the man in motion is there; until then nothing has changed, so a snap before it plays the old call. Once a down: another change by him on the same down (same key)
   finds them already there. No random number of the play is drawn. For tests: shift.force 'real' | 'look', shift.to = a call.
   -> state.shift = { on, done, k 0 to 1 }, after the snap also real, from, to; event SHIFT { ids } when it starts */
const PP_SHIFT = { P: [0.2, 0.34], REAL: 1 / 3, T0: 0.35, REST: 0.3, LATE: 0.35, V: [2.6, 8.5], T: 0.75, A: 15, MIN: 0.5, ONE: ['c1', 'c3', 'fz', 'b1'], TWO: ['c2', 'c4', 'c6'], W: { c1: 0.35, c3: 0.35, fz: 0.15, b1: 0.15, c2: 0.35, c4: 0.35, c6: 0.3 } };
/* #865 which front on this down: by its key, the distance and the team, never by what the offense called. setup.def.front = a name forces it ('even' = the old one) */
function ppnFront(su, keyOf) {
  const d = su.def || {}, sp = su.spot || {}, dn = +sp.down || 1, g = +sp.togo || 10; if (d.front) return DFRONT[d.front] ? d.front : null;
  const key = d.roam && d.roam.key !== undefined ? d.roam.key : [(su.moment || {}).seed, sp.los, sp.down].join('|'), W = g <= 2 || +sp.los >= 96 ? DFRONT_P.short : dn >= 3 && g >= 7 || dn === 2 && g >= 11 ? DFRONT_P.long : DFRONT_P.base, H = DFRONT_P.HABIT, th = (su.teams || {}).them || {}, tk = String(th.id || th.name || 'T'); let sum = 0; const L = Object.keys(W).map(function (k) { const w = W[k] * (H[0] + (H[1] - H[0]) * ppnShiftH(tk, k)); sum += w; return [k, w]; });
  let u = ppnShiftH(key + '|fr', 7) * sum; for (let i = 0; i < L.length; i++) { u -= L[i][1]; if (u < 0) return L[i][0]; } return 'even';
}
let ppnSh = { key: null };
function ppnShiftH(key, a) { let n = 2166136261; const w = key + '|sh|' + a; for (let i = 0; i < w.length; i++) n = Math.imul(n ^ w.charCodeAt(i), 16777619); n = Math.imul(n ^ n >>> 15, 2246822507); n = Math.imul(n ^ n >>> 13, 3266489909); return ((n ^ n >>> 16) >>> 0) / 4294967296; }
function ppnShiftPlan(su, lv) {
  const K = PP_SHIFT, d = su.def || {}, q = d.shift; if (!q || q.key === undefined || q.key === null || (su.call || {}).trick || ((su.call || {}).mo || {}).calm || (su.spot || {}).pat || (su.spot || {}).los >= 90) return null;
  if (q.to && LIVE_BY_ID[q.to]) { if (q.force || q.t0 !== undefined) return { to: q.to, real: q.real !== undefined ? !!q.real : q.force === 'real' }; }
  const now = d.look && LIVE_BY_ID[d.look] && !(su.call || {}).run ? d.look : d.id, L = K.ONE.indexOf(now) >= 0 ? K.TWO : K.TWO.indexOf(now) >= 0 ? K.ONE : null; if (!L) return null;
  if (!q.force && ppnShiftH(q.key, 1) >= K.P[0] + (K.P[1] - K.P[0]) * (Math.max(1, Math.min(10, lv)) - 1) / 9) return null;
  let u = ppnShiftH(q.key, 3), to = L[L.length - 1]; for (let i = 0; i < L.length; i++) { if (u < K.W[L[i]]) { to = L[i]; break; } u -= K.W[L[i]]; } if (to === d.id) to = L[(L.indexOf(to) + 1) % L.length];
  return { to: to, real: q.force ? q.force === 'real' : ppnShiftH(q.key, 2) < K.REAL };
}
function ppnPlay(su, opts) {
  opts = opts || {}; if (su && su.kick) return ppnKick(su, opts);      /* v1.88 (#441): a field goal or an extra point (kick.js) */
  if (su && !su.start && !opts.raw && !ppnStyle(su, 5).arc) su = Object.assign({}, su, { start: 'q' });      /* v2.21 (owner, Dec 30: 'is quick start now the norm. if so, fold into local'): SIM is the quick start now; nobody has to ask for it. For tests: 'old' = as pack 72, 'n' = the natural start. A film played back (raw) keeps what it was made with */
  let P = ppnPlan(su); if (!P.supported) return { supported: false, reason: P.reason, notes: P.notes };
  const lv = opts.level !== undefined ? opts.level : null, lvSet = function (q) { if (lv !== null) { q.opts.diffK = Math.max(1, Math.min(10, lv)) - 5; q.level = q.opts.diffK + 5; } return q; }; lvSet(P);
  /* #853: SQ = what the page asked, SN = the shift of this down, P0 / PN = the old call / the call at the new spots, SG = he has shifted already on this down */
  const SQ = (su.def || {}).shift || null, SN = SQ && START_SET[su.start] && !su.kick && !ppnStyle(su, P.level).arc && !ppnCoach(su) ? ppnShiftPlan(su, P.level) : null, P0 = P, PN = SN ? lvSet(ppnPlan(Object.assign({}, su, { def: { id: SN.to, look: SN.to } }))) : null, SH = PN && PN.supported ? SN : null, FR = START_SET[su.start] && !su.kick && !ppnStyle(su, P.level).arc ? ppnFront(su) : null, SG = !!SH && (opts.raw ? !!SQ.gone : ppnSh.key === SQ.key && !!ppnSh.gone); if (SG && SH.real) P = PN;
  if (FR) { P0.opts.dfr = FR; if (PN && PN.supported) PN.opts.dfr = FR; }
  const t = su.teams || {}, me = t.me || {}, th = t.them || {};
  const teamA = ppnTeam(me.name || 'MY TEAM', { off: me.off, def: me.def, qb: me.qb, rb: me.rb, ol: me.ol, wr: me.wr, k: me.k }, t.roster, t.names || null, 0);
  if (Array.isArray(me.ro)) me.ro.forEach(function (q) { const m = q && q.rt && teamA.ro.find(function (z) { return z.ps === q.ps && z.sl === q.sl; }); if (m) { m.rt = Object.assign({}, m.rt, q.rt); if (q.nm) m.nm = q.nm; } });      /* his own men, linemen too (owner, Dec 30: 'so everything doesn't seem the same') */
  const teamB = th.ro && Array.isArray(th.ro) ? Object.assign({ id: th.id || 1, nm: th.name || 'THEM', lk: { c: '#cc3333', d: '#222222' } }, { ro: th.ro }) : ppnTeam(th.name || 'THEM', { off: th.off, def: th.def }, null, null, th.id || 1);
  const pkt = su.moment && su.moment.pocket !== undefined ? su.moment.pocket : (opts.pocket !== undefined ? opts.pocket : ''), STY = ppnStyle(su, P.level), arc = STY.arc, hotOn = STY.hot && STY.streak >= STYLE_FUN.HOT.N, tkC = P.opts.trick ? function (q) { return funTrickCfg(q, P.opts.trick); } : function (q) { return q; }, base = arc ? levelCfg(tkC(STY.moves ? funMovesCfg(arcadeCfg(cfgFor('SIM'))) : arcadeCfg(cfgFor('SIM'))), arcadeLv(P.level) - STYLE_FUN.HELP.LV * STY.help, STYLE_ARCADE.PF) : levelCfg(tkC(su.movesOk ? runMovesCfg(cfgFor('SIM')) : cfgFor('SIM')), P.level, pkt, coverLv(P.level)),      /* TEST 15 (owner, Dec 30: 'make arcade plays available in practice, regardless of arcade setting'): setup.trickOk = the game says a trick play may be run in SIM too */      /* v1.91 (#472): setup.style 'arcade' (config.js STYLE_ARCADE); missing or 'sim' = as before */
    SPD = !arc && START_SET[su.start] && START_SET[su.start].SPD || STY.spd,      /* v1.91: ARCADE's game speed: the whole play clock runs SPD x (men, ball, rush together). The film keeps the sim's own time, so it replays exactly */      /* v1.71 (#381): moment.pocket EASY / NORMAL / NFL (missing = NORMAL = by level: a longer pocket at levels 1-4, as before at 5 and up) */ cfg = Object.assign({}, base, { LOS: 10 + P.los }, !arc && START_SET[su.start] ? { START: Object.assign({}, START_K, START_SET[su.start]), ALIVE: STYLE_ARCADE.ALIVE, TK_REACH_BEHIND: 1.3 /* owner, Dec 29: 'ball carrier randomly falls down without being tackled': from behind a man reached 2 yd */ } : null);      /* pack 6 (#355): the level plays the pass better or worse (config.js levelCfg); level 5 = as before */
  if (base.BODY && base.BODY.DC) cfg.BODY = Object.assign({}, base.BODY, { DC: Object.assign({}, base.BODY.DC, { ON: 0 }) });      /* the game's own defense call is in charge */
  if (hotOn) { teamA.ro = teamA.ro.map(function (q) { return q.ps === 'QB' ? Object.assign({}, q, { rt: Object.assign({}, q.rt, { acc: q.rt.acc + STYLE_FUN.HOT.ACC }) }) : q; }); }      /* v1.92: the hot QB */
  const seed = ((su.moment && su.moment.seed) >>> 0) || 1, SR = { f: mulberry32(seed), n: 0, n0: 0 }, sim = createSim({ teams: [teamA, teamB], rng: SH ? function () { SR.n++; return SR.f(); } : SR.f, config: cfg }), again = function (Q) { SR.f = mulberry32(seed); for (let i = 0; i < SR.n0; i++) SR.f(); ['move', 'roam', 'motion', 'dbl'].forEach(function (k) { delete sim.state[k]; }); sim.setup(Q.opts); };      /* #853: again = the same line-up made once more, with the same random numbers */
  SR.n0 = SR.n;
  { const qt = String(me.qbType || '').toUpperCase().replace(/[^A-Z]/g, ''), QTN = { POCKET: 'POCKET', HYBRID: 'HYBRID', SCRAMBLER: 'SCRAMBLER', DUAL: 'DUAL', DUALTHREAT: 'DUAL' }; if (QTN[qt]) { P0.opts.qbType = QTN[qt]; if (PN) PN.opts.qbType = QTN[qt]; } }      /* pack 11 (owner, Dec 24): the phone's NEW-only QB TYPE setting (teams.me.qbType: POCKET / HYBRID / SCRAMBLER / DUAL). Missing or unknown = as before (the type comes from the QB's id) */
  sim.setup(P.opts);
  const paB = START_SET[su.start] && !arc && !P.opts.run && !P.opts.trick ? ppnBelieve(su, opts.raw) : 1; if (paB !== 1) sim.state.paB = paB;
  const coachOn = ppnCoach(su), aiq = coachOn && !opts.raw ? ppnAiQB(sim, su, P, cfg, seed) : null; if (coachOn) sim.state.coach = true;      /* v2.01 */
  const lnO = ppnLearn(su, P, base.BODY && base.BODY.LEARN, opts.raw); if (lnO) sim.state.learn = lnO;      /* v1.99: what they know about this play: { s 0-1, w: a share per receiver } */
  const lnY = ['WR1', 'WR2', 'WR3', 'TE', 'RB'].map(function (o) { const q = sim.state.players.filter(function (m) { return m.role === o && m.side === 'off'; })[0]; return q ? q.y : PPN_FMID; });
  const lnG = !opts.raw && su.learn === undefined && base.BODY && base.BODY.LEARN && ppnLearnGame(su);
  const tkN = P.opts.trick ? ppnAgain(su, P.opts.trick) : 0; if (P.opts.trick && P.opts.trick !== 'hooklat') sim.state.qb.drop = null;      /* the short drop, to the handoff */
  if (P.opts.trick) sim.state.trick = { id: P.opts.trick, by: sim.state.players.filter(function (q) { return q.pos === 'RB' && q.side === 'off'; })[0].id, phase: 'mesh', done: false, again: tkN };
  if (P.opts.trick === 'hooklat') { const rl = function (o) { return sim.state.players.filter(function (q) { return q.role === o && q.side === 'off'; })[0].id; }; sim.state.trick = { id: 'hooklat', by: rl('WR1'), to: rl('TE'), phase: 'route', done: true, again: tkN }; }      /* v2.03: done from the start: the QB has the ball as on any pass */      /* v1.94 */
  /* #853: where every man stands in the new look, by his id. The two safeties change jobs when that is the shorter way (the same two men, so nobody runs across the field) */
  const shSpots = function (from) {
    again(PN); const D = sim.state.players.filter(function (d) { return d.side === 'def'; }), a = D.find(function (d) { return d.role === 'DB3'; }), b = D.find(function (d) { return d.role === 'DB4'; }), w = function (p, q) { const f = from[p.id]; return f ? Math.pow(f.x - q.x, 2) + Math.pow(f.y - q.y, 2) : 0; }, sw = !!(a && b && w(a, b) + w(b, a) < w(a, a) + w(b, b)), o = {};
    D.forEach(function (d) { const q = sw && d === a ? b : sw && d === b ? a : d; o[d.id] = { x: q.x, y: q.y }; }); return { at: o, swap: sw }; };
  const shHere = function () { const o = {}; sim.state.players.forEach(function (d) { if (d.side === 'def') o[d.id] = { x: d.x, y: d.y }; }); return o; };
  const shPut = function (T) {      /* they belong to the new spots now; from: the sim holds the real call */
    if (!SH.real) again(P0); const D = sim.state.players;
    if (SH.real && T.swap) { const i = D.findIndex(function (d) { return d.side === 'def' && d.role === 'DB3'; }), j = D.findIndex(function (d) { return d.side === 'def' && d.role === 'DB4'; }), a = D[i], b = D[j]; ['id', 'nm', 'rt', 'ht', 'wt', 'reach', 'top', 'ab', 'spd', 'spdFull', 'size', 'look'].forEach(function (k) { const v = a[k]; a[k] = b[k]; b[k] = v; }); D[i] = b; D[j] = a; }
    if (P0.hot.length) sim.step(cfg.DT, P0.hot);
    if (!SH.real) D.forEach(function (d) { const q = d.side === 'def' && T.at[d.id]; if (!q || Math.hypot(q.x - d.x, q.y - d.y) < PP_SHIFT.MIN) return; d.x = d.x0 = q.x; d.y = d.y0 = q.y; d.press = false; if (d.h && d.h[0]) d.h = [{ x: d.x, y: d.y }]; }); };
  if (SG) { const f0 = P === P0 ? shHere() : (again(P0), shHere()); shPut(shSpots(f0)); }
  else if (P.hot.length) sim.step(cfg.DT, P.hot);
  const dbS = (su.def || {}).dbl; let DB = dbS ? ppnDouble(sim.state, dbS, !!(P.opts.live && P.opts.live.look)) : null; if (DB) sim.state.dbl = DB;      /* v2.20 (#694) */
  const jgS = (su.call || {}).mo;
  const rmS = START_SET[su.start] && !su.kick && !((su.call || {}).mo || {}).calm ? (su.def || {}).roam || { key: [(su.moment || {}).seed, (su.spot || {}).los, (su.spot || {}).down].join('|') } : null;
  const mvS = SG ? null : (su.def || {}).move, mvK = mvS && mvS.key !== undefined ? mvS.key : null;
  const walks = function () { const MV = mvS ? ppnMoves(sim.state, mvS, function (who) { const o = Object.assign({}, P.opts, { live: Object.assign({}, P.opts.live, { look: null }) }), z = createSim({ teams: [teamA, teamB], rng: mulberry32(seed), config: cfg }); z.setup(o); const q = z.state.players.find(function (m) { return m.side === 'def' && m.role === who; }); return q ? { x: q.x, y: q.y } : null; }) : null;      /* v2.15 (#611) */
  const JG = jgS ? jgS.go && !jgS.calm ? ppnGo(sim, jgS, MV ? MV.ids : []) : ppnJog(sim.state, jgS, MV ? MV.ids : []) : null; if (JG && JG.go) sim.state.motion = JG.go;      /* v2.16 (#620) */
  const RM = rmS ? ppnRoam(sim.state, rmS.key, (MV ? MV.ids : []).concat(JG ? JG.ids : []), [MV, JG]) : null; if (RM && JG && JG.go) { const s0 = RM.set, D = sim.state.players; RM.set = function (t) { const w = JG.now > 0 && JG.now < JG.end; s0.call(RM, t - Math.min(JG.now, JG.end)); if (w) D.forEach(function (d) { if (RM.ids.indexOf(d.id) >= 0 && JG.ids.indexOf(d.id) < 0) { d.vx = 0; d.vy = 0; if (d.act === 'ready') d.act = 'stance'; } }); }; } return { MV: MV, JG: JG, RM: RM }; };      /* v2.21; #837: while a man is in motion the others stand still, so you see who goes with him */
  let W0 = walks(); const MV = W0.MV, JG = W0.JG, RM = W0.RM;
  const CK = [[MV, mvS, function (v) { if (v) ppnMv = v; return ppnMv; }, function (S) { return S.def.move; }], [JG, jgS, function (v) { if (v) ppnJg = v; return ppnJg; }, function (S) { return S.call.mo; }], [RM, rmS, function (v) { if (v) ppnRm = v; return ppnRm; }, function (S) { return S.def.roam || (S.def.roam = { key: rmS.key }); }]].filter(function (c) { return c[0]; }).map(function (c) {      /* the walks' clocks: each counts from its own start */
    const key = c[1].key === undefined || c[1].key === null ? null : c[1] === mvS || c[1] === rmS ? c[1].key : [c[1].key, c[1].who, (su.spot || {}).los, (su.spot || {}).down, (su.def || {}).id, (su.moment || {}).seed].join('|'), m = c[2]();
    return { W: c[0], key: key, mem: c[2], src: c[3], t: isFinite(c[1].at) && c[1].at !== null && c[1].at !== undefined ? Math.max(0, +c[1].at) : !opts.raw && key !== null && m.key === key ? m.t : 0 }; });
  /* #853 the shift: a walk like the others, a pure function of its time. Before t0 the sim holds the old line-up; at t0 it is made again with the new one, and the men walk there from where they stood. Going back in time (a film starts a moment before the snap) makes the old one again */
  let SW = null; if (SH && SG) sim.state.shift = { on: false, done: true, k: 1 };
  if (SH && !SG) {
    const K = PP_SHIFT, st = sim.state, cOf = function (w) { return CK.find(function (c) { return c.W === w; }) || null; }, cM = cOf(MV), cJ = cOf(JG), cR = cOf(RM), left = function (c, w) { return c ? Math.max(0, w.end - c.t) : 0; };
    const at = isFinite(SQ.at) && SQ.at !== null && SQ.at !== undefined ? +SQ.at : 0, t0 = SQ.t0 !== undefined ? +SQ.t0 : Math.max(K.T0, cJ || cM ? Math.max(left(cJ, JG), left(cM, MV)) + K.REST : 0), base = CK.map(function (c) { return c.t - at; }), cs = CK.slice(), h = function (id, a) { return ppnShiftH(SQ.key + '|' + id, a); };
    let cur = W0, men = null, rm2 = null, said = false;
    const old = function (t) { [['MV', cM], ['JG', cJ], ['RM', cR]].forEach(function (z) { if (z[1] && cur[z[0]]) cur[z[0]].set(t + base[cs.indexOf(z[1])]); }); };
    const go = function () { old(t0); const from = shHere(), mo = st.motion || null, off = {}; if (mo) st.players.forEach(function (q) { if (q.side === 'off') off[q.id] = { x: q.x, y: q.y }; });
      shPut(shSpots(from)); if (dbS) { DB = ppnDouble(st, dbS, false); if (DB) st.dbl = DB; }
      if (mo) { const mr = st.players.find(function (d) { return d.side === 'def' && d.cov && d.cov.type === 'man' && d.cov.r === mo.r; }); st.motion = Object.assign({}, mo, { on: false, done: true, truth: mr ? 'MAN' : 'ZONE' }); }
      men = []; const rest = {}; st.players.forEach(function (d) { const a = from[d.id]; if (d.side !== 'def' || !a) return; const b = { x: d.x, y: d.y }, L = Math.hypot(b.x - a.x, b.y - a.y); rest[d.id] = b; if (L < 0.02) return; const G = { V: Math.max(K.V[0], Math.min(K.V[1], L / K.T)) * (0.92 + 0.16 * h(d.id, 2)), A: K.A }, lag = K.LATE * h(d.id, 1); men.push({ d: d, a: a, b: b, L: L, G: G, lag: lag, end: lag + ppnGoY(L, 0, G).T, press: d.press }); });
      SW.end = t0 + Math.max.apply(null, [0.1].concat(men.map(function (m) { return m.end; }))); const W = { rest: rest, end: SW.end - t0, now: 0 };
      rm2 = rmS ? ppnRoam(st, rmS.key + '|s', men.map(function (m) { return m.d.id; }), [W]) : null; SW.W = W; };
    const back = function () { again(P0); if (P0.hot.length) sim.step(cfg.DT, P0.hot); if (dbS) { DB = ppnDouble(st, dbS, !!(P0.opts.live && P0.opts.live.look)); if (DB) st.dbl = DB; } cur = walks(); men = null; rm2 = null; };
    SW = { end: t0 + 1.5, now: 0, ids: [], on: function () { return this.now > t0; }, news: function () { if (said || this.now < t0) return []; said = true; return [{ type: 'SHIFT', t: 0, ids: men.filter(function (m) { return m.L >= K.MIN; }).map(function (m) { return m.d.id; }) }]; },
      set: function (t) { this.now = t; if (t < t0) { if (men) back(); old(t); st.shift = { on: false, done: false, k: 0 }; return; } if (!men) go(); const u = t - t0; this.W.now = u;
        men.forEach(function (m) { const q = ppnGoY(m.L, u - m.lag, m.G), k = q.s / m.L, d = m.d, x = m.b.x - m.a.x, y = m.b.y - m.a.y, there = u >= m.end; d.x = d.x0 = there ? m.b.x : m.a.x + x * k; d.y = d.y0 = there ? m.b.y : m.a.y + y * k; d.vx = there ? 0 : x / m.L * q.v; d.vy = there ? 0 : y / m.L * q.v; d.press = there ? m.press : false; if (d.h && d.h[0]) d.h = [{ x: d.x, y: d.y }]; });
        if (rm2) rm2.set(u); st.shift = { on: t < SW.end, done: t >= SW.end, k: Math.min(1, u / (SW.end - t0)) }; } };
    CK.forEach(function (c) { const w = c.W; c.W = { get end() { return w.end; }, on: function () { return !men && w.on(); }, set: function () {} }; });      /* #867: once the men have been lined up anew the old walks are over; asking them crashed the snap */      /* the shift moves the others: in the old line-up as they were, in the new one they are over */
    CK.push({ W: SW, key: SQ.key, mem: function () { }, src: function (S) { S.def.shift.t0 = t0; S.def.shift.to = SH.to; S.def.shift.real = SH.real ? 1 : 0; return S.def.shift; }, t: at });
  }
  if (SH && !opts.raw && !SG) ppnSh = { key: SQ.key, gone: false };
  CK.forEach(function (c) { c.W.set(c.t); });
  if (!arc && START_SET[su.start] && su.holeOk) sim.state.holeOk = true; if (!arc && su.movesOk) sim.state.moveOk = true;
  if (!arc && (su.movesOk || sim.state.holeOk)) Object.defineProperty(sim.state, 'moves', { enumerable: true, configurable: true, get: function () { const b = this.ball, h = this.holes; return !!(su.movesOk && (this.run || b && b.state === 'carried') || h && h.open); } });      /* SPIN and STIFF ARM by name (PRACTICE, SIM): on while somebody runs with the ball, never while it flies, so nobody dives or leaps for it */
  if (arc) { sim.state.style = 'arcade'; sim.state.speed = SPD; sim.state.slow = 1; if (STY.hot) sim.state.hot = { n: STY.streak, on: hotOn }; if (STY.moves) { sim.state.moves = true; sim.state.grab = null; } }      /* v1.92, for the view: state.hot (the streak; on = on fire), state.slow (1 = normal, less = slow motion now) */
  let slowA = 0, slowB = 0; const slowK = function () { const W = STYLE_FUN.SLOW, t0 = sim.state.t; if (!(slowB > slowA) || sim.state.ball.state !== 'air' || t0 <= slowA) return 1; return 1 - (1 - W.K) * Math.min(1, (t0 - slowA) / W.EASE, Math.max(0.2, (slowB - t0) / W.EASE)); };
  const ev = { oob: false, td: false, ret: null };
  const fl = { v: 1, pack: PPNEW_API_PACK, eng: PPN_VER, setup: JSON.parse(JSON.stringify(Object.assign({}, su, STY.hot ? { streak: STY.streak } : null, P.opts.trick ? { trickN: tkN } : null, lnO ? { learn: lnO } : null, paB !== 1 ? { paB: paB } : null))), opts: { level: opts.level, clockK: opts.clockK, pocket: opts.pocket }, steps: [] };      /* pack 11 (owner, Dec 24): the FILM of this play: the setup and every step's dt and actions, so the same play can be played again exactly (PPNEW.replay) */
  const flPush = function (dt, acts) { const L = fl.steps[fl.steps.length - 1]; if (!acts.length && L && L.length === 2 && L[1] === dt) L[0]++; else fl.steps.push(acts.length ? [1, dt, JSON.parse(JSON.stringify(acts))] : [1, dt]); };
  let resDead = null; const coast = function (dt) { if (!resDead) resDead = result(); ppnCoast(sim.state, dt); };      /* the result is taken at the whistle, before anyone glides */
  const step = function (dt, actions) {
    if (CK.length && sim.state.phase === 'pre') {      /* v2.15 (#611): before the snap: real seconds, also in ARCADE; not filmed frame by frame: the snap writes the time and the last moment before it */
      const none = !actions || !actions.length;
      if (none) { CK.forEach(function (c) { c.t += dt > 0 ? dt : 0; c.W.set(c.t); if (!opts.raw) c.mem({ key: c.key, t: c.t }); }); if (SW && SW.on() && !opts.raw) ppnSh = { key: SQ.key, gone: true }; return SW ? SW.news() : []; }
      if (!opts.raw && actions.some(function (a) { return a && a.t === 'SNAP'; })) {
        const K = PP_MOVE, act = CK.filter(function (c) { return c.W.on() && c.t < c.W.end + K.FILM; }), n = act.length ? Math.floor(Math.min(K.FILM, Math.min.apply(null, act.map(function (c) { return c.t; }))) / K.DT) : 0;
        CK.forEach(function (c) { const at = n ? Math.max(0, c.t - n * K.DT) : c.t; c.src(fl.setup).at = at; c.t = at; for (let i = 0; i < n; i++) c.t += K.DT; c.W.set(c.t); c.mem({ key: null, t: 0 }); }); if (n) fl.steps.push([n, K.DT]);
        if (SG) Object.assign(fl.setup.def.shift, { gone: 1, to: SH.to, real: SH.real ? 1 : 0, t0: 0 });
      }
    }
    if (dt > PPN_LONG && !opts.raw) { const n = Math.min(12, Math.ceil(dt / PPN_LONG - 1e-6)); let ev = []; const live = sim.state.phase !== 'dead'; for (let i = 0; i < n && !(live && sim.state.phase === 'dead'); i++) ev = ev.concat(step(dt / n, i ? [] : actions) || []); return ev; }      /* v2.02 (#533): a long frame (a slow phone) is played as several short steps, so the play keeps its real length; the film holds the short steps */
    if ((arc || SPD !== 1) && sim.state.phase !== 'dead') { const sk = STY.slow ? slowK() : 1; sim.state.slow = sk; if (!opts.raw && SPD * sk !== 1) dt = (dt || cfg.DT) * SPD * sk; }
    if (aiq && sim.state.phase !== 'pre') actions = aiq.step();      /* v2.01: after the snap the player's own actions don't count */
    if (dt && !opts.raw) dt = Math.max(1, Math.round(dt * PPN_DTU)) / PPN_DTU;      /* v1.87 (#442): frame times and stick values on a fine grid (1/60 s is exactly on it), so a film is small and still exact. raw = a film being played back: its steps as they are */
    if (actions && actions.length && !opts.raw) actions = actions.map(function (a) { return a && PPN_STICK[a.t] && typeof a.x === 'number' && typeof a.y === 'number' ? Object.assign({}, a, { x: Math.round(a.x * 100) / 100, y: Math.round(a.y * 100) / 100 }) : a; });
    if (sim.state.phase === 'dead') { coast(dt || cfg.DT); return []; }      /* v1.74 (BODY.COAST): after the whistle the men slow down, the play's result already set */
    flPush(dt || cfg.DT, actions || []);
    (actions || []).forEach(function (a) { if (a && a.slot && PPN_REC_I[a.slot] !== undefined && a.target === undefined) a.target = PPN_REC_I[a.slot]; });      (actions || []).forEach(function (a) { if (a && a.t === 'THROW_AT' && !a.junk && a.help === undefined) a.help = 1; });      /* v1.71 (#381): NEW's PULL throws get the help (CATCH.PULL); send help: 0 to aim with none */      /* pack 4: an action may name its receiver by slot ('WR1'..'TE'); target is the engine's own index (WR1 WR2 WR3 TE RB) */
    if (SH && sim.state.phase === 'pre' && sim.state.shift && (actions || []).some(function (a) { return a && a.t === 'SNAP'; })) { const q = sim.state.shift, is = q.on || q.done; sim.state.shift = Object.assign({}, q, { on: false, real: is && !!SH.real, from: P0.opts.live.scheme, to: is ? SH.to : null }); }      /* #853: only now it says what it was */
    sim.step(dt || cfg.DT, actions || []);
    const es = sim.drainEvents(); es.forEach(function (e) { if (e.type === 'OUT_OF_BOUNDS') ev.oob = true; if (e.type === 'TOUCHDOWN') ev.td = true; if (STY.slow && e.type === 'THROW' && e.x - cfg.LOS >= STYLE_FUN.SLOW.AY) { slowB = sim.state.t + e.flight; slowA = slowB - Math.min(STYLE_FUN.SLOW.T, e.flight * 0.6); } });
    if (sim.state.phase === 'dead' && P.opts.trick && !opts.raw) ppnTk.n[P.opts.trick] = tkN + 1;
    if (sim.state.phase === 'dead' && lnG) { const pr = sim.result().play, th = pr.thr, ld = pr.land, i = th && th.to ? ['WR1', 'WR2', 'WR3', 'TE', 'RB'].indexOf(th.to) : -1; ppnLn.L.push({ pa: sim.state.pa ? 1 : 0, n: P.opts.run ? '' : String((su.call || {}).name || ''), to: i, dy: i >= 0 && ld ? (ld.y - lnY[i]) * (lnY[i] < PPN_FMID + (P.opts.bd || 0) ? -1 : 1) : 0 }); if (ppnLn.L.length > base.BODY.LEARN.LAST) ppnLn.L.shift(); }
    if (sim.state.phase === 'dead' && STY.hot && !P.opts.run) { const oc = sim.result().play.outcome, n1 = oc === 'COMPLETE' ? STY.streak + 1 : oc === 'RUSH' ? STY.streak : 0; sim.state.hot = { n: n1, on: n1 >= STYLE_FUN.HOT.N }; if (!opts.raw) ppnHot.n = n1; }      /* v1.92: a catch adds one, a scramble leaves it, anything else cools him */
    if (sim.state.phase === 'dead') fl.end = ppnFilmEnd(sim.state, result());      /* v1.87: how it ended, so a replay on another pack or phone can tell whether it came out the same */
    return es;      /* the sim's own events of this step, as the lab has them (for the view: SNAP, THROW, CATCH, TACKLE, RETURN ...) */
  };
  const result = function () {
    if (sim.state.phase !== 'dead') return null;
    const R = sim.result(), p = R.play, S = sim.state, los = P.los, out = p.outcome, run = !!P.opts.run;
    const pl = S.players, byId = function (id) { for (let i = 0; i < pl.length; i++) if (pl[i].id === id) return pl[i]; return null; };
    const QB = pl.filter(function (q) { return q.pos === 'QB' && q.side === 'off'; })[0] || null;
    const HB = S.trick && S.trick.thrower ? byId(S.trick.thrower) : null;      /* v2.02: the back is the passer (his pos says QB while he is) */
    let kind = PPN_KIND[out] || 'tackle';
    const carId = S.ball && S.ball.carrier, car = carId ? byId(carId) : null;
    let x = los;
    if (kind === 'incomplete') x = los;
    else if (kind === 'sack') x = QB ? ppnX(QB.x) : los + (p.yds || 0);
    else if (kind === 'int') { const rr = p.ret; x = rr ? ppnX(rr.ex) : p.land ? ppnX(p.land.x) : los; if (rr && rr.td) kind = 'pick6'; }
    else x = car ? ppnX(car.x) : los + (p.yds || 0);
    if (kind === 'tackle' && ev.oob) kind = 'oob';
    if ((kind === 'tackle' || kind === 'oob') && x >= 100) kind = 'td';      /* the field decides: past the goal line */
    if (kind === 'td') x = Math.max(100, x);
    const rnr = (kind === 'tackle' || kind === 'oob' || kind === 'td' || kind === 'fumble') && car && car.side === 'off' ? car : null;
    const rec = p.thr && p.thr.to ? pl.filter(function (q) { return q.role === p.thr.to; })[0] : null;
    const eY = car ? car.y : QB ? QB.y : PPN_FMID, bp = { x: kind === 'incomplete' ? los : x, y: kind === 'incomplete' ? 20 + (P.opts.bd ? P.opts.bd * PPN_HASH_PH / PPN_HASH_LAB : 0) : ppnY(eY) };
    const posOf = function (q) { return q === HB ? 'RB' : q.pos === 'RB' || q.pos === 'TE' || q.pos === 'QB' ? q.pos : q.pos === 'WR' ? 'WR' : q.pos; };
    const who = rnr ? { nm: rnr.nm || null, pos: posOf(rnr), slot: PPN_SLOT[rnr.role] || (rnr.pos === 'QB' ? 'QB' : null), key: rnr.nm || rnr.role } : null;
    const tk = p.ret && p.ret.tkl ? byId(p.ret.tkl) : null, plr = R.pl || {};
    let tkl = null, sck = null; Object.keys(plr).forEach(function (id) { if (plr[id].tkl && !tkl) tkl = byId(id); if (plr[id].sck && byId(id) && byId(id).side === 'def') sck = byId(id); });
    const pass = !run, rc = { pass: pass, rn: !!rnr };
    if (pass) {
      const tg = rnr || rec; if (tg && tg.role && PPN_SLOT[tg.role]) rc.tgt = PPN_SLOT[tg.role]; if (tg && tg.rtype && tg.rtype !== 'BLOCK') rc.route = tg.rtype;
      if (p.thr && p.thr.ay !== null && p.thr.ay !== undefined && kind !== 'int' && kind !== 'pick6' && kind !== 'incomplete') rc.ctx = Math.round((los + p.thr.ay) * 10) / 10;
      if (p.tt !== null && p.tt !== undefined) rc.ttt = Math.round(p.tt * 10) / 10;
      if (kind === 'sack') { rc.st = Math.round(p.t * 10) / 10; rc.by = ppnGrp(sck); }
      if (kind === 'incomplete') { rc.why = out === 'THROWN_AWAY' ? 'THROWN AWAY' : (p.thr && p.thr.why) || null; rc.over = !!(p.land && rec && p.land.x > rec.x + 1.5); }
      if (kind === 'int' || kind === 'pick6') { rc.by = ppnGrp(p.ret ? byId(p.ret.by) : null); if (p.ret) rc.ret0 = ppnX(p.ret.px); }
      if (kind === 'tackle' || kind === 'oob' || kind === 'fumble') rc.by = ppnGrp(tkl);
    } else if (kind === 'tackle' || kind === 'oob' || kind === 'fumble') rc.by = ppnGrp(tkl);
    return {
      kind: kind, x: Math.round(x * 10) / 10, across: Math.max(-1, Math.min(1, (eY - PPN_FMID) / PPN_FMID)), type: run ? 'run' : 'pass', run: run,
      secs: Math.round(p.t * (opts.clockK || 1) * 100) / 100, clockDone: false,
      who: who, passer: HB ? 'RB' : 'QB', ret: p.ret && !p.ret.tb && !p.ret.two ? { x0: ppnX(p.ret.px) } : null, ctx: rc.ctx !== undefined ? rc.ctx : null,
      qx: QB ? ppnX(QB.x) : los, qy: QB ? ppnY(QB.y) : 20, ry: car ? ppnY(car.y) : 20, bp: bp, td: kind === 'td' || kind === 'pick6' ? { x: bp.x, y: bp.y } : null,
      rc: rc, eng: { v: PPN_VER, outcome: out, yds: p.yds, t: p.t, tb: !!(p.ret && p.ret.tb), dbl: DB || undefined, shift: S.shift && S.shift.to ? { from: S.shift.from, to: S.shift.to, real: !!S.shift.real } : undefined }
    };
  };
  return { supported: true, reason: null, notes: P.notes, sim: sim, state: sim.state, step: step, done: function () { return sim.state.phase === 'dead'; }, result: function () { return resDead || result(); }, setup: su, moves: CK.length > 0,  film: function () { return JSON.stringify(fl); } };
}
function ppnCoast(st, dt) {      /* v1.74 (BODY.COAST): after the whistle each man slows from his speed at the whistle (p.cv) at DEC yd/s2; the carrier and the pile around him stay put. Looks only. PPNEW.coast(state, dt) for a view that keeps drawing after the game stops stepping */
  const C = cfgFor('SIM'), CO = C.BODY && C.BODY.COAST && C.BODY.COAST.ON ? C.BODY.COAST : null; if (!CO || !st || st.phase !== 'dead' || !(dt > 0)) return false;
  const cr = st.ball && st.ball.carrier ? st.players.find(function (q) { return q.id === st.ball.carrier; }) : null; let moving = false;
  st.players.forEach(function (p) {
    const v = p.cv; if (!v || (!v.x && !v.y)) return;
    if (cr && !st.runOn && (p === cr || Math.hypot(p.x - cr.x, p.y - cr.y) <= CO.DOWN)) { v.x = 0; v.y = 0; p.vx = 0; p.vy = 0; return; }
    if (Math.hypot(v.x, v.y) > (CO.VMAX || 11)) { v.x = 0; v.y = 0; p.vx = 0; p.vy = 0; return; }      /* a man the sim placed (a jump, not a run) does not glide */
    if (p === cr && st.runOn && !st.ranOver) { st.ranOver = true; const o = p.y < 1.2 ? -1 : p.y > C.FIELD_W - 1.2 ? 1 : 0; if (o && v.y * o < 2.6) v.y = o * 2.6; }      /* #827: also a slow man steps over the line */
    const RO = 5.2, sp = Math.hypot(v.x, v.y), rm = v.y < 0 ? p.y + RO : C.FIELD_W + RO - p.y, rx = v.x < 0 ? p.x + 3 : C.FIELD_LEN + 3 - p.x, need = function (w, room) { return Math.abs(w) > 0.1 ? Math.abs(w) * sp / (2 * Math.max(0.2, room)) : 0; }, dc = st.runOn ? Math.max(p === cr ? Math.min(CO.DEC, 6.5) : CO.DEC, need(v.y, rm), need(v.x, rx)) : CO.DEC, ns = Math.max(0, sp - dc * dt), k = sp > 0 ? ns / sp : 0; v.x *= k; v.y *= k;
    p.x = Math.max(-5, Math.min(C.FIELD_LEN + 5, p.x + v.x * dt)); p.y = Math.max(-RO, Math.min(C.FIELD_W + RO, p.y + v.y * dt)); p.vx = v.x; p.vy = v.y; if (ns > 0) moving = true;
    if (p === cr) { st.ball.x = p.x; st.ball.y = p.y; }      /* the ball goes with the man who runs on (#759) */
  });
  return moving;
}
/* v2.15 (#611, owner Dec 27: 'players moving before the snap to disguise too') THE DEFENSE MOVES BEFORE THE SNAP: setup.def.move = { key, list: [{ who, do, t, hold, dx, bluff }] } (who and when are the game's; missing = as before).
   HOME: from the look's place to where he really plays from; FROM: he lines up dx yd off his place and walks to it; SHOW: a linebacker up to the line, stays hold s, walks back; STEP: a safety dx yd toward the ball and back.
   A man's place is a pure function of the time since they were lined up, so nothing can drift: the clock runs only in p.step(dt) with no action before the snap (the game calls it each frame once the men are set). The same key = the same
   down: a new call goes on from the same time. The film keeps the time (def.move.at) and the last FILM s before the snap. No random number is drawn. A corner with a look, a pressing man or one a motion moved stays where he is. */
/* v2.20 (#694, owner Dec 29: 'proceed with 588') TWO MEN ON THE FAVORITE RECEIVER: setup.def.dbl = { who: 'WR1' | 'WR2' | 'WR3' | 'TE', how: 'under' | 'over' } (who and when are the game's; missing = as before). The helper is picked by the real call: under = the nearest
   underneath zone man, over = the nearest deep one; never a rusher, a man in man coverage or the man who is on that receiver anyway; none fits = no double. His zone stays empty. Before the snap he leans toward the receiver, not when the call is disguised.
   -> state.dbl and result().eng.dbl = { who, how, help: 'LB2' (his role) } or missing. PPNEW.double = 1 says the pack can do this. No random number */
function ppnDouble(st, B, disguised) {
  const K = DOUBLE_K, i = ['WR1', 'WR2', 'WR3', 'TE'].indexOf(String(B.who || '')), over = B.how === 'over'; if (i < 0 || st.phase !== 'pre' || st.run) return null;
  const r = st.players.find(function (q) { return q.side === 'off' && q.role === B.who; }); if (!r || !r.rtype || r.rtype === 'BLOCK') return null;
  const D = st.players.filter(function (d) { return d.side === 'def' && d.cov && d.mode === 'cover'; }), far = function (d) { return Math.abs(d.y - r.y) + 0.3 * Math.abs(d.x - r.x); };
  const own = D.find(function (d) { return d.cov.type === 'man' && d.cov.r === i; }) || D.slice().sort(function (a, b) { return far(a) - far(b); })[0];
  const h = D.filter(function (d) { return d !== own && d.cov.type === 'zone' && !d.spy && !!d.cov.deep === over && Math.abs(d.y - r.y) <= (over ? 99 : K.FAR); }).sort(function (a, b) { return far(a) - far(b); })[0]; if (!h) return null;
  h.dbl = { r: i, how: over ? 'over' : 'under' };
  if (!disguised && !h.press && h.lookSh === undefined && h.motReact === undefined && !h.motDelay) { const dy = r.y - h.y, n = Math.sign(dy) * Math.min(K.LEAN, Math.max(0, Math.abs(dy) - 2)), ok = !st.players.some(function (q) { return q !== h && q.side === 'def' && Math.hypot(q.x - h.x, q.y - h.y - n) < 1.2; }); if (ok) { h.y += n; if (h.y0 !== undefined) h.y0 += n; } }
  return { who: B.who, how: h.dbl.how, help: h.role };
}
const PP_MOVE = { V: 4.5, A: 9, NEAR: 1.2, STEP: 4, MIN: 0.6, FILM: 1.5, DT: 1 / 60 };
let ppnMv = { key: null, t: 0 }, ppnJg = { key: null, t: 0 }, ppnRm = { key: null, t: 0 };
/* v2.21 (owner, Dec 29: 'sometime have more than one defensive player moving pre snap. they can just be adjusting and roaming a little. it seems natural') SMALL ADJUSTMENTS: none to four linebackers and defensive backs take a step or two
   now and then, stand, take another, always within R yd of their own spot, until the snap. It says nothing about the call: who, when and where come from the down's own number, on runs as on passes. Who the game moves (def.move), a man in
   motion's man, a pressing corner and one with a look of his own are left alone. A man's place is a pure function of the time, as above, so a film plays it again. SHARE = how often 0, 1, 2, 3, 4 men (judgments) */
const PP_ROAM = { R: [1.1, 1.7], CB: 0.5, DEEP: 8, WAIT: 3.1, STEP: 0.2, V: [0.9, 2.3], MIN: 0.35, APART: 1, LINE: 1.8, LIFE: 1,
  LB: [0.05, 0.4, 0.4, 0.15], UP: 0.42, TO: [2.1, 3.4], WALK: [1.7, 3.1], STAY: [0.35, 1.9], SIDE: 1.6, GAP: 1.2, FROM: [3, 7.5],
  DL: { P: 0.45, N: [0.55, 0.33, 0.12], DY: [0.35, 0.85], T: [0.4, 4], AGAIN: [2.2, 7], V: [1, 1.7], APART: 1.15 } };      /* #827, PP_LIFE: every linebacker and defensive back lives by his own clock: how busy he is, when he goes, how far, how fast, in a bow, and never to the same spot twice; no two men in step. WAIT = the middle pause (s), short ones and long ones mixed; STEP = nobody starts within that many s of another man, and nobody goes where another stands or is going (APART). LB: of the linebackers FROM yd deep none, 1, 2 or 3 also threaten a blitz (TEST 13), each time to another depth (TO) in the gap nearest him, another pace, another stay, sometimes only half the way. DL: on P of the downs one, two or three linemen slide DY yd and set again, and perhaps once more later. Blitzers and droppers alike, so it gives nothing away. Judgments */
function ppnRoam(st, key, taken, walks) {
  const K = PP_ROAM, F = K.LIFE, h = function (a) { let n = 2166136261; const w = key + '|' + a; for (let i = 0; i < w.length; i++) n = Math.imul(n ^ w.charCodeAt(i), 16777619); n = Math.imul(n ^ n >>> 15, 2246822507); n = Math.imul(n ^ n >>> 13, 3266489909); return ((n ^ n >>> 16) >>> 0) / 4294967296; }, los = st.los, mix = function (r, u) { return r[0] + (r[1] - r[0]) * u; }, FWY = CFG.FIELD_W;
  if (st.phase !== 'pre' || st.kick) return null;
  const all = st.players.filter(function (d) { return d.side === 'def'; }), D = all.filter(function (d) { return d.pos === 'LB' || d.pos === 'DB'; }), after = {}; (walks || []).forEach(function (w) { if (w && w.rest) for (const id in w.rest) after[id] = w; });      /* a man who walks for the call or a motion goes on living once he is there, on that walk's clock */
  const spot = function (d) { return after[d.id] ? after[d.id].rest[d.id] : d; }, near = function (d) { const p = spot(d); return Math.min.apply(null, all.map(function (o) { const q = spot(o); return o === d ? 99 : Math.hypot(q.x - p.x, q.y - p.y); })); };
  const own = function (d) { return !d.press && d.motReact === undefined && !d.motDelay && !d.vx && !d.vy && (taken.indexOf(d.id) < 0 || !!after[d.id]); };
  const men = []; D.forEach(function (d, i) { if (!own(d)) return; const p = spot(d); if (p.x - los < K.LINE) return; const R = Math.min(d.lookSh !== undefined ? K.CB : K.R[p.x - los >= K.DEEP ? 1 : 0], (near(d) - K.APART) / 2); if (R < K.MIN) return; const z = 100 + 1000 * i, busy = h(z + 1); men.push({ d: d, x: p.x, y: p.y, R: R, z: z, w: 0.55 + 1.5 * busy * busy + (busy > 0.85 ? 1 : 0), w8: after[d.id] || null }); });      /* half the free way to the next man, so two who move never meet; w = his pauses, x the middle one */
  /* the linebackers who threaten, each in his own lane */
  const bs = D.map(function (d, i) { return { d: d, o: h(40 + i) }; }).filter(function (b) { const d = b.d; return d.pos === 'LB' && own(d) && !after[d.id] && d.lookSh === undefined && d.x - los >= K.FROM[0] && d.x - los <= K.FROM[1]; }).sort(function (a, b) { return a.o - b.o; });
  let nb = 0, ub = h(39); while (nb < K.LB.length - 1 && ub >= K.LB[nb]) { ub -= K.LB[nb]; nb++; }
  bs.slice(0, nb).forEach(function (b) { const d = b.d, x1 = los + K.TO[0]; if (d.x - x1 < 0.8) return; let gy = null, gd = 9;
    for (let y = d.y - K.SIDE; y <= d.y + K.SIDE + 1e-6; y += 0.2) { const c = Math.min.apply(null, all.map(function (o) { return o === d ? 99 : o.x - los < d.x - los - 0.3 && Math.abs(o.y - y) < 1 && o.x - los >= 3 ? 0 : o.x - los < 3 ? Math.hypot(o.x - x1, o.y - y) : (Math.abs(o.y - y) + (o.pos === 'LB' || o.pos === 'DB' ? 0 : 0.4)) / (o.x - los < d.x - los + 1 ? 1 : 0.5); })); if (c < K.GAP) continue; const q = Math.abs(y - d.y); if (q < gd) { gd = q; gy = y; } }
    if (gy === null) return; let m = men.find(function (q) { return q.d === d; }); if (!m) { const i = D.indexOf(d); m = { d: d, x: d.x, y: d.y, R: 0, z: 100 + 1000 * i, w: 0.8 + 0.8 * h(101 + 1000 * i), w8: null }; men.push(m); } m.gy = gy; });
  /* the line: a man slides, sets, and stays there */
  const L = all.filter(function (d) { return d.pos === 'DL' && taken.indexOf(d.id) < 0 && !d.vx && !d.vy && !d.press; }).sort(function (a, b) { return a.y - b.y; }), Z = K.DL;
  if (L.length > 1 && h(60) < Z.P) { let n = 1, u = h(61); while (n < Z.N.length && u >= Z.N[n - 1]) { u -= Z.N[n - 1]; n++; } const dir = h(62) < 0.5 ? -1 : 1, one = L.map(function (d, i) { return { d: d, o: h(63 + i) }; }).sort(function (a, b) { return a.o - b.o; }).slice(0, n).map(function (q) { return q.d; }), t0 = mix(Z.T, h(75) * h(76)), free = {};
    L.forEach(function (d) { free[d.id] = [-99, 99]; all.forEach(function (o) { if (o === d || Math.abs(o.x - d.x) > 1.6) return; const g = o.y - d.y, both = one.indexOf(o) >= 0 ? 0.5 : 1; if (g > 0) free[d.id][1] = Math.min(free[d.id][1], (g - Z.APART) * both); else free[d.id][0] = Math.max(free[d.id][0], (g + Z.APART) * both); }); });
    one.forEach(function (d, i) { const lo = Math.max(-Z.DY[1], free[d.id][0]), hi = Math.min(Z.DY[1], free[d.id][1]); if (hi - lo < Z.DY[0]) return; men.push({ d: d, x: d.x, y: d.y, R: 0, z: 100 + 1000 * (20 + all.indexOf(d)), w: 1, w8: null, dl: { lo: lo, hi: hi, dir: h(80 + i) < 0.75 ? dir : -dir, t0: t0 + 0.12 + 0.5 * h(84 + i) } }); }); }
  if (!men.length) return null;
  const pause = function (m, u) { return Math.max(0.12, Math.min(5, K.WAIT / F * m.w * -Math.log(1 - 0.97 * u) * 0.95)); };
  men.forEach(function (m) { m.legs = []; m.px = m.x; m.py = m.y; m.up = false; m.tEnd = m.dl ? m.dl.t0 : m.w8 ? 0.15 + pause(m, h(m.z + 2)) * 0.6 : 0.1 + pause(m, h(m.z + 2)) * 0.75; });
  let last = -9; const now = men.filter(function (m) { return !m.w8; }), still = all.filter(function (d) { return !men.some(function (m) { return m.d === d; }); }).map(spot);
  const clear = function (m, x, y) { const c0 = K.APART - 0.02, ok = function (a, b) { const q = Math.hypot(a - x, b - y); return q >= c0 || q >= Math.hypot(a - m.px, b - m.py) - 0.02; }; return men.every(function (o) { return o === m || ok(o.px, o.py); }) && still.every(function (o) { return ok(o.x, o.y); }); };
  const leg = function (m) {
    const j = m.k = (m.k || 0) + 1, z = m.z + 10 * j, t0 = m.tEnd, go = function (x, y, v, bow, rest) { if (!clear(m, x, y)) { m.tEnd = t0 + 0.3 + 0.7 * h(z + 7); return false; } if (!m.w8) last = t0; const L = Math.hypot(x - m.px, y - m.py), T = Math.max(0.36, 1.5 * L / v), nx = -(y - m.py) / (L || 1), ny = (x - m.px) / (L || 1); m.legs.push({ t0: t0, T: T, ax: m.px, ay: m.py, bx: x, by: y, cx: (m.px + x) / 2 + nx * bow * L, cy: (m.py + y) / 2 + ny * bow * L, q: 0.8 + 0.5 * h(z + 7) }); m.px = x; m.py = y; m.tEnd = t0 + T + rest; return true; };
    if (m.dl) { const q = m.dl; let g = null; for (let k = 0; k < 6 && g === null; k++) { const sg = (m.legs.length || k % 2 ? (h(z + k) < 0.5 ? -1 : 1) : q.dir) * (k > 1 ? -1 : 1), w = m.y + Math.max(q.lo, Math.min(q.hi, m.py - m.y + sg * mix(K.DL.DY, h(z + 6 - k)))); if (Math.abs(w - m.py) >= K.DL.DY[0] * 0.9) g = w; } if (g === null) { m.tEnd = t0 + 3; return; } go(m.x, g, mix(K.DL.V, h(z + 8)), 0, mix(K.DL.AGAIN, h(z + 9))); return; }
    const u = h(z), bow = 0.5 * (h(z + 5) - 0.5);
    if (m.gy !== undefined) {
      if (m.up) { if (h(z + 1) < 0.28) { go(Math.max(los + K.LINE, m.px + 0.3 * (h(z + 2) - 0.5)), m.py + (h(z + 3) < 0.5 ? -1 : 1) * (0.3 + 0.15 * h(z + 4)) * (Math.abs(m.py - m.gy) > 0.2 ? 0 : 1) + (Math.abs(m.py - m.gy) > 0.2 ? m.gy - m.py : 0) + 0.001, 1.2, 0, mix(K.STAY, h(z + 6) * h(z + 6))); return; }
        const b = Math.max(m.R, 0.4) * 0.8, a = 2 * Math.PI * h(z + 2); go(m.x + Math.cos(a) * b * 0.7, m.y + Math.sin(a) * b * (m.R ? 1 : 0.4), mix(K.WALK, h(z + 3)), bow, pause(m, h(z + 4)) * 0.8) && (m.up = false); return; }
      if (u < K.UP) { const part = h(z + 1) < 0.25 ? 0.5 + 0.25 * h(z + 2) : 1, x1 = los + mix(K.TO, h(z + 3)), y1 = m.gy + 0.35 * (h(z + 4) - 0.5); if (m.px - x1 > 0.7) { if (go(m.px + (x1 - m.px) * part, m.py + (y1 - m.py) * part, mix(K.WALK, h(z + 6)), bow * 0.6, mix(K.STAY, h(z + 8) * h(z + 8)))) m.up = part === 1; return; } } }
    /* a step or two to a new place near his own spot: never back to the very same one */
    let x = m.px, y = m.py; const R = Math.max(m.R, 0.4); for (let k = 0; k < 4; k++) { const a = 2 * Math.PI * h(z + 1 + k * 0.1), q = R * Math.sqrt(0.08 + 0.92 * h(z + 2 + k * 0.1)); x = Math.max(los + K.LINE, m.x + Math.cos(a) * q * (m.x - los >= K.DEEP ? 0.95 : 0.7)); y = Math.max(1.2, Math.min(FWY - 1.2, m.y + Math.sin(a) * q * (m.R ? 1 : 0.4))); if (Math.hypot(x - m.px, y - m.py) >= K.MIN && clear(m, x, y)) break; }
    go(x, y, mix(K.V, h(z + 3)), bow, h(z + 4) < 0.18 ? 0.02 : pause(m, h(z + 6)));
  };
  const fill = function (t) { for (;;) { let m = null; now.forEach(function (o) { if (!m || o.tEnd < m.tEnd) m = o; }); if (!m || m.tEnd >= t) return; if (m.tEnd - last < K.STEP) { m.tEnd = last + K.STEP + 0.25 * h(m.z + 500 + (m.w9 = (m.w9 || 0) + 1)); continue; } leg(m); } };
  const at = function (m, t) { if (t < 0) return null; if (m.w8) while (m.tEnd < t) leg(m); let g = null; for (let i = m.legs.length - 1; i >= 0 && !g; i--) if (m.legs[i].t0 <= t) g = m.legs[i]; if (!g) return { x: m.x, y: m.y, vx: 0, vy: 0 }; const P = function (tt) { const e = g.T ? Math.max(0, Math.min(1, (tt - g.t0) / g.T)) : 1, f = Math.pow(e, g.q), k = f * f * (3 - 2 * f), a = (1 - k) * (1 - k), b = 2 * k * (1 - k), c = k * k; return { x: a * g.ax + b * g.cx + c * g.bx, y: a * g.ay + b * g.cy + c * g.by }; }, p = P(t); if (t < g.t0 + g.T) { const p0 = P(t - 0.01), p1 = P(t + 0.01); p.vx = (p1.x - p0.x) / 0.02; p.vy = (p1.y - p0.y) / 0.02; } else { p.vx = 0; p.vy = 0; } return p; };
  const ids = men.map(function (m) { return m.d.id; }); st.roam = ids; let on = false;
  return { end: Infinity, ids: ids, on: function () { return on; }, set: function (t) { fill(t + 0.02); men.forEach(function (m) { const p = at(m, m.w8 ? m.w8.now - m.w8.end : t), d = m.d; if (!p) return; if (p.x !== m.x || p.y !== m.y) on = true; d.x = d.x0 = p.x; d.y = d.y0 = p.y; d.vx = p.vx; d.vy = p.vy; if (m.dl) d.act = p.vx || p.vy ? 'ready' : 'stance'; if (d.h && d.h[0]) { d.h[0].x = p.x; d.h[0].y = p.y; } }); } };
}
/* v2.16 (#620) A MAN IN MOTION TO READ THE DEFENSE: setup.call.mo = { who: 'WR1', dy, out, all, bluff, calm, key } (Gameplay's mo.js and pe.js; missing = nobody moves). Before the snap he jogs dy yd over (+ = higher y) in out s and is back
   on his own spot at all s; whoever has him man to man goes with him; against zone nobody does, and the short-zone men near him lean at most LEAN yd his way and come back. bluff = the other thing is shown (his man stays and a neighbor leans; or
   a zone man runs with him). Everybody ends where he stood. calm = the quiz: call.motion is left out, so the play is the one without motion; without calm the motion costs the defense what it always did. The same clock and film rules as def.move;
   another key = he runs again. -> state.motion.tell / truth 'MAN' | 'ZONE' = what was shown / what is so; state.motion.jog = { r, by (who ran with him, or null), bluff, all }. PPNEW.motion = 2 says the pack can do this */
const PP_JOG = { DY: 7, OUT: 1.3, LAG: 0.12, ROOM: 1.5, NEAR: 9, LEAN: 1.3, DEEP: 11 };
function ppnJogK(t, out, all, lag) { const e = function (f) { f = Math.max(0, Math.min(1, f)); return f * f * (3 - 2 * f); }, o = out + lag / 2; return e((t - lag) / (o - lag)) * (1 - e((t - o) / (all - o))); }
function ppnJog(st, J, taken) {
  const K = PP_JOG; if (!J || st.phase !== 'pre' || st.run) return null; const ro = ['WR1', 'WR2', 'WR3', 'TE'], i = ro.indexOf(String(J.who || '')), R = st.players.filter(function (q) { return q.side === 'off' && (ro.indexOf(q.role) >= 0 || q.pos === 'RB'); }), r = i >= 0 ? R.find(function (q) { return q.role === ro[i]; }) : null;
  if (!r || r.rtype === 'BLOCK') return null; const want = isFinite(J.dy) && +J.dy ? +J.dy : (Math.sign(PPN_FMID + (st.bd || 0) - r.y) || 1) * K.DY, dir = Math.sign(want), out = J.out > 0.2 ? +J.out : K.OUT, all = J.all > out + 0.2 ? +J.all : 2 * out; let dy = Math.abs(want);
  while (dy > 1 && (r.y + dir * dy < 2 || r.y + dir * dy > CFG.FIELD_W - 2 || R.some(function (o) { return o !== r && Math.hypot(o.x - r.x, o.y - (r.y + dir * dy)) < K.ROOM; }))) dy -= 0.5; if (dy <= 1) return null;
  const ty = r.y + dir * dy, men = [], add = function (d, n, lag, own) { const o = own || { out: 1, all: 1, keep: 0 }; men.push({ d: d, a: { x: d.x, y: d.y }, b: { x: d.x, y: d.y + n }, L: Math.abs(n), t0: 0, end: all, do: 'JOG', bluff: false, keep: o.keep, kt: function (t) { const k = ppnJogK(t, out * o.out, all * o.all, lag); return o.keep && t > lag + (out * o.out - lag / 2) * 0.99 ? Math.max(k, o.keep) : k; } }); }, hj = function (d, a) { let n = 2166136261; const w = [J.key, st.los, d.id, a, Math.round(d.y * 10)].join('|'); for (let i = 0; i < w.length; i++) n = Math.imul(n ^ w.charCodeAt(i), 16777619); n = Math.imul(n ^ n >>> 15, 2246822507); return ((n ^ n >>> 13) >>> 0) / 4294967296; };
  const D = st.players.filter(function (d) { return d.side === 'def' && d.cov && taken.indexOf(d.id) < 0; }), all0 = st.players.filter(function (d) { return d.side === 'def' && d.cov; }), man = all0.find(function (d) { return d.cov.type === 'man' && d.cov.r === i; }) || null;
  const under = D.filter(function (d) { return d !== man && d.cov.type === 'zone' && !d.cov.deep && !(d.cov.depth >= K.DEEP); }).sort(function (a, b) { return Math.abs(a.y - ty) + 0.3 * Math.abs(a.x - r.x) - Math.abs(b.y - ty) - 0.3 * Math.abs(b.x - r.x); });
  const near = under[0] || D.filter(function (d) { return d !== man && d.x - st.los < K.DEEP; }).sort(function (a, b) { return Math.abs(a.y - ty) - Math.abs(b.y - ty); })[0] || null, lean = function (d) { const n = Math.max(-K.LEAN, Math.min(K.LEAN, ty - d.y)); if (Math.abs(n) > 0.3) add(d, n * (0.45 + 0.6 * hj(d, 1)), 0.1 + 0.25 * hj(d, 2), { out: 0.8 + 0.25 * hj(d, 3), all: 0.92 + 0.08 * hj(d, 4), keep: J.calm ? 0 : 0.05 + 0.3 * hj(d, 5) }); };      /* #827 */
  let by = null, bl = !!J.bluff; add(r, dir * dy, 0);
  if (man && !(bl && near)) { bl = false; by = man; add(man, dir * dy, K.LAG); } else if (man) lean(near); else if (bl && near) { by = near; add(near, dir * dy, K.LAG); } else { bl = false; under.forEach(function (d, q) { if (Math.abs(d.y - ty) < K.NEAR && (!q || hj(d, 6) < 0.6)) lean(d); }); }
  st.motion = Object.assign({ r: i, role: r.role, kind: 'JOG', dir: dir, from: { x: r.x, y: r.y }, at: { x: r.x, y: r.y }, spot: { x: r.x, y: r.y }, pre: [] }, st.motion || {}, { tell: by ? 'MAN' : 'ZONE', truth: man ? 'MAN' : 'ZONE', jog: { r: r.id, by: by ? by.id : null, bluff: bl, all: all } });
  return ppnWalk(st, men);
}
/* #837 REAL MOTION (owner, Dec 30: 'real motion that i can see and understand'): setup.call.mo = { who, go: 1, bluff, key }. He lines up on the other side of the ball, waits WAIT s, runs behind the line to the play's own spot and stays there, so the play
   and its spacing are the drawn ones. The ball can be snapped at any moment: before (he runs his route from over there), on the way (right into it, at speed) or after. Whoever has him man to man runs with him, LAG s behind, over the top of the linebackers.
   Zone: nobody runs with him, the short men near him slide SLIDE yd. bluff: his man waits for him where he will end (looks like zone; snapped before he has crossed the ball, the nearest short zone man takes him and they trade jobs), or a zone man runs along.
   A place is a pure function of the time, as with the other walks, no random number is drawn, a film plays it again. -> state.motion = { kind: 'GO', r, role, dir, from, spot, path: [{ x, y }], t0, t1, on: he is moving, done, tell, truth, by, bluff }: for the view */
const PP_GO = { WAIT: 0.6, V: 7.5, A: 14, LAG: 0.16, OUT: [7, 8, 9, 10, 11, 12, 6], CLEAR: 2, BACK: [2.7, 3.4, 2.2, 4.1], TOP: 6, SLIDE: 1.5, NEAR: 9, MIN: 8, DEEP: 11 };
function ppnGoY(L, t, K) { const r = K.V / K.A, V = Math.min(K.V, Math.sqrt(L * K.A)), q = Math.min(r, V / K.A), T = L / V + q; if (t <= 0) return { s: 0, v: 0, T: T }; if (t >= T) return { s: L, v: 0, T: T }; if (t < q) return { s: K.A * t * t / 2, v: K.A * t, T: T }; if (t > T - q) { const u = T - t; return { s: L - K.A * u * u / 2, v: K.A * u, T: T }; } return { s: V * (t - q / 2), v: V, T: T }; }
function ppnGo(sim, J, taken) {
  const K = PP_GO, st = sim.state; if (st.phase !== 'pre' || st.run) return null; const i = ['WR1', 'WR2', 'WR3', 'TE'].indexOf(String(J.who || '')), O = st.players.filter(function (q) { return q.side === 'off'; }), r = i >= 0 ? O.find(function (q) { return q.role === J.who; }) : null; if (!r || r.rtype === 'BLOCK') return null;
  const mid = O.find(function (q) { return q.role === 'OL3'; }), M = mid ? mid.y : PPN_FMID + (st.bd || 0), los = st.los, home = { x: r.x, y: r.y }, out = Math.sign(r.y - M) || 1, W = CFG.FIELD_W, sm = function (u) { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); };
  const u = K.OUT.find(function (n) { const y = M - out * n; return y > 2 && y < W - 2 && O.every(function (o) { return o === r || o.pos === 'OL' || Math.hypot(o.x - (los - 1), o.y - y) >= K.CLEAR; }); }); if (u === undefined) return null;
  const S = { x: los - 2, y: M - out * u }, L = Math.abs(home.y - S.y), dir = out; if (L < K.MIN) return null; const T = ppnGoY(L, 0, K).T, end = K.WAIT + T + K.LAG + 0.05;
  const wayX = function (a, b, y, far, sg) { const w = sg < 0 ? Math.min(4, L / 3) : L * 0.45; const k = Math.abs(y - S.y) / L, x = a + (b - a) * k; return x + (sg < 0 ? Math.min(0, far - x) : Math.max(0, far - x)) * sm((L * k) / w) * sm((L * (1 - k)) / w); };
  let back = K.BACK[0], best = -1; K.BACK.forEach(function (b) { if (best >= 1.2) return; let c = 9; for (let n = 1; n < 24; n++) { const y = S.y + (home.y - S.y) * n / 24, x = wayX(S.x, home.x, y, los - b, -1); O.forEach(function (o) { if (o !== r) c = Math.min(c, Math.hypot(o.x - x, o.y - y)); }); } if (c > best) { best = c; back = b; } }); if (best < 0.9) return null;      /* how deep behind the line: the first way that brushes nobody */
  const all = st.players.filter(function (d) { return d.side === 'def' && d.cov; }), D = all.filter(function (d) { return taken.indexOf(d.id) < 0; }), man = all.find(function (d) { return d.cov.type === 'man' && d.cov.r === i; }) || null;
  const short = D.filter(function (d) { return d !== man && d.cov.type === 'zone' && !d.cov.deep && !d.spy && !d.dbl; }), near = function (y) { return short.slice().sort(function (a, b) { return Math.abs(a.y - y) - Math.abs(b.y - y); })[0] || null; };
  const swap = J.bluff && man ? near(S.y) : null, al0 = J.bluff && !man ? near(home.y) : null, along = al0 && Math.abs(al0.y - home.y) <= 4 ? al0 : null, by = man ? (swap ? null : man) : along, men = [];
  if (by) { const h = { x: by.x, y: by.y }, o = h.y - home.y, o0 = -Math.max(-1.5, Math.min(1.5, o)); men.push({ d: by, h: h, press: by.press, pos: function (t) { const q = ppnGoY(L, t - K.WAIT - K.LAG, K), y = S.y + dir * q.s, x = wayX(Math.max(los + 3, h.x), h.x, y, Math.max(h.x, los + K.TOP), 1); return { x: x, y: Math.max(1, Math.min(W - 1, y + o0 + (o - o0) * q.s / L)) }; } }); }
  short.forEach(function (d) { if (d === by || Math.abs(d.y - home.y) > K.NEAR && Math.abs(d.y - S.y) > K.NEAR || d.press) return; const h = { x: d.x, y: d.y }; men.push({ d: d, h: h, pos: function (t) { const q = ppnGoY(L, t - K.WAIT - 0.35, K); return { x: h.x, y: Math.max(1, Math.min(W - 1, h.y - dir * K.SLIDE * (1 - sm(q.s / L)))) }; } }); });
  const path = []; for (let n = 0; n <= 12; n++) { const y = S.y + (home.y - S.y) * n / 12; path.push({ x: wayX(S.x, home.x, y, los - back, -1), y: y }); }
  const G = { kind: 'GO', r: i, role: r.role, dir: dir, from: S, at: home, spot: home, pre: [], path: path, t0: K.WAIT, t1: K.WAIT + T, on: false, done: false, tell: by ? 'MAN' : 'ZONE', truth: man ? 'MAN' : 'ZONE', by: by ? by.id : null, bluff: !!(swap || along) };
  const rest = {}; men.forEach(function (m) { rest[m.d.id] = m.h; }); let last = null;
  const rec = function (t) { const q = ppnGoY(L, t - K.WAIT, K), y = S.y + dir * q.s; return { x: q.s >= L ? home.x : wayX(S.x, home.x, y, los - back, -1), y: q.s >= L ? home.y : y, v: q.v }; };
  return { go: G, end: end, ids: men.map(function (m) { return m.d.id; }), rest: rest, now: 0, on: function () { return this.now > 0; }, set: function (t) {
    this.now = t; const p = rec(t), p0 = rec(t - 0.01), key = [p.x, p.y, JSON.stringify(st.hot || 0)].join(); if (key !== last || p.v) { last = key; sim.motionSpot(i, p.x, p.y, p.v ? (p.x - p0.x) / 0.01 : 0, p.v ? (p.y - p0.y) / 0.01 : 0, p.x === home.x && p.y === home.y); }
    men.forEach(function (m) { const d = m.d, a = m.pos(t), b = m.pos(t - 0.01), over = t >= end; d.x = d.x0 = over ? m.h.x : a.x; d.y = d.y0 = over ? m.h.y : a.y; d.vx = over ? 0 : (a.x - b.x) / 0.01; d.vy = over ? 0 : (a.y - b.y) / 0.01; if (d.h && d.h[0]) d.h = [{ x: d.x, y: d.y }]; if (m.d === by) { d.press = over ? m.press : false; if (!over && Math.abs(d.vy) > 1) d.motReact = 0.05; else delete d.motReact; } });
    if (swap) { const early = (p.y - M) * dir < 0; if (early !== !!swap.traded) { const c = swap.cov; swap.cov = man.cov; man.cov = c; swap.traded = early; } }      /* his man is on the other side: whoever is near has him, until he crosses the ball */
    st.motion = Object.assign({}, G, { on: p.v > 0, done: t >= end, k: Math.min(1, Math.abs(p.y - S.y) / L) }); } };
}
function ppnEase(L, t) {      /* yards walked after t s on a way of L yd: a soft start and stop, V yd/s between; and the speed */
  const K = PP_MOVE, V = Math.min(K.V, Math.sqrt(L * K.A)), r = V / K.A, T = L / V + r; if (t <= 0) return { s: 0, v: 0, T: T }; if (t >= T) return { s: L, v: 0, T: T };
  if (t < r) return { s: K.A * t * t / 2, v: K.A * t, T: T }; if (t > T - r) { const q = T - t; return { s: L - K.A * q * q / 2, v: K.A * q, T: T }; } return { s: V * (t - r / 2), v: V, T: T };
}
function ppnMoves(st, mv, home) {      /* -> { set(t): puts the men where they are t s after the line-up, end: when all is still } or null */
  if (!mv || !Array.isArray(mv.list) || st.phase !== 'pre' || st.run) return null; const K = PP_MOVE, los = st.los, men = [], num = function (v, d) { return typeof v === 'number' && isFinite(v) ? v : d; };
  mv.list.slice(0, 3).forEach(function (m) {
    if (!m) return; const d = st.players.find(function (q) { return q.side === 'def' && q.role === m.who; }); if (!d || d.dbl || men.some(function (o) { return o.d === d; })) return;
    if (d.press || d.lookSh !== undefined || d.motReact !== undefined || d.motDelay || d.vx || d.vy) return;      /* his own rule or a motion wins */
    const p0 = { x: d.x, y: d.y }; let a = p0, b = p0, back = false; const dx = num(m.dx, 0);
    if (m.do === 'HOME') { const h = home && home(m.who); if (!h) return; b = h; }
    else if (m.do === 'FROM') a = { x: Math.max(los + K.NEAR, p0.x + dx), y: p0.y };
    else if (m.do === 'SHOW') { b = { x: Math.min(p0.x, los + K.NEAR), y: p0.y }; back = true; }
    else if (m.do === 'STEP') { b = { x: Math.min(Math.max(los + K.STEP, p0.x - Math.abs(dx)), p0.x), y: p0.y }; back = true; } else return;
    const L = Math.hypot(b.x - a.x, b.y - a.y); if (L < K.MIN) return;
    const t0 = Math.max(0, num(m.t, 0)), T = ppnEase(L, 0).T, hold = Math.max(0, num(m.hold, 0));
    men.push({ d: d, a: a, b: b, L: L, t0: t0, t1: t0 + T, back: back, t2: t0 + T + hold, end: back ? t0 + 2 * T + hold : t0 + T, do: m.do, bluff: !!m.bluff });
  });
  return ppnWalk(st, men);
}
function ppnWalk(st, men) {
  if (!men.length) return null;
  const end = Math.max.apply(null, men.map(function (m) { return m.end; }));
  const mine = men.map(function (m) { return m.d.id; });
  st.move = { t: 0, end: end, men: (st.move ? st.move.men : []).concat(men.map(function (m) { return { id: m.d.id, do: m.do, bluff: m.bluff, on: 0, done: false, v: 0 }; })) };      /* for the view and explain(): on = yards he has walked, done = he is where he was going, v = his speed now */
  const rest = {}; men.forEach(function (m) { if (m.d.side === 'def') rest[m.d.id] = m.do === 'JOG' ? { x: m.a.x + (m.b.x - m.a.x) * (m.keep || 0), y: m.a.y + (m.b.y - m.a.y) * (m.keep || 0) } : m.back ? m.a : m.b; });      /* #827: where each man is when it is over: from there he lives on (ppnRoam) */
  return { end: end, rest: rest, now: 0, ids: mine, on: function () { return st.move.men.some(function (m) { return m.on > 0 && mine.indexOf(m.id) >= 0; }); }, set: function (t) { this.now = t;
    st.move = { t: t, end: end, men: st.move.men.map(function (o) { return Object.assign({}, o); }) };      /* a new object each time: an early frame of a replay keeps its own */
    men.forEach(function (m, i) {
      const ret = m.back && t > m.t2, q = m.kt ? { s: m.L * m.kt(t), v: m.L * (m.kt(t + 0.01) - m.kt(t - 0.01)) / 0.02 } : ppnEase(m.L, ret ? t - m.t2 : t - m.t0), k = (ret ? m.L - q.s : q.s) / m.L, sg = (ret ? -1 : 1) * q.v / m.L, d = m.d, o = st.move.men.find(function (z) { return z.id === d.id; });
      d.x = d.x0 = m.a.x + (m.b.x - m.a.x) * k; d.y = d.y0 = m.a.y + (m.b.y - m.a.y) * k; d.vx = (m.b.x - m.a.x) * sg; d.vy = (m.b.y - m.a.y) * sg; if (d.h && d.h[0]) { d.h[0].x = d.x; d.h[0].y = d.y; }
      o.on = Math.round((ret ? m.L + q.s : q.s) * 100) / 100; o.v = Math.round(q.v * 100) / 100; o.done = t >= m.end;
    }); } };
}
const PP_BETWEEN = { SET_T: 3.15, LINGER: [0.1, 1.1], OWN: 0.4, CELL: 4, WALK: 2.8, WALK_K: [0.9, 1.25], JOG: 5, BOW: [0.12, 0.3], BOW_MAX: 3, BOW_MIN_L: 3, SPACE: 0.95, SIDE_V: 2.5, SIDE_K: 0.5, STEP_K: 1.1, LOOK: 1.0, OFF_DECAY: 1.0, NEAR: 1.5,
  TURN: 3.5, TURN_JOG: 4.4, TURN_FIRST: 1.7, TURN_GO: 0.6, RUNNER_DOWN: [1.0, 1.5], PILE_DOWN: [0.6, 1.0], TACKLER_DOWN: [0.35, 0.6], UP_T: 0.6, DOWN_R: 1.2, DEC: 5, STOP_V: 0.65, SHUF: [0.15, 0.8],      /* v2.08 (#577, owner: 'they walk or run there with moving legs, or they snap into place'): a view moves a man's legs from about 0.6 yd/s, so nobody moves slower than that: a man slowing down stops at STOP_V (was 0.3), and a standing man who must step off another waits until he needs SHUF[0] yd/s of it and then steps at SHUF[1] or more */
 
  HURRY_T: 0, JOG_FAR: 7, FAR_T: 3.5, SHIFT_T: 1.2, SHIFT_V: [4, 12.5], SHIFT_VMAX: 13, SHIFT_NEAR: 0.05, ARRIVE: 0.08 };      /* v1.84 (owner Dec 24: 'yes faster', the men's shift to a newly called play): SHIFT_T 0.9 -> 1.2 (every man within 15 yd gets there together in 1.2 s), SHIFT_V's top 8 -> 12.5 yd/s (the farthest men, up to 38 yd when a corner or a receiver changes sides, sprint); SHIFT_VMAX: never over 13, the 3D view's own limit for moving a body smoothly; SHIFT_NEAR: a man already on his spot is set from the start, so a shift with nobody to move is set() at once */
/* v1.77 (#399, PC 3D's notes from the owner's films and NFL clips; #396 shift): BETWEEN PLAYS, rebuilt. From the whistle to the next play's line-up, pure and draw-only
   (no random draws: each man's variety comes from a hash of his id and the spot; the play's result is already fixed):
   1. GLIDE: each man slows from his speed at the whistle at DEC yd/s2 (as BODY.COAST); 2. PILE: the ball carrier lies RUNNER_DOWN s, the tackler (the defender
   nearest him) TACKLER_DOWN, the rest of the pile (within DOWN_R yd) PILE_DOWN, then UP_T to get up; 3. LINGER: then he waits where he ended: men in the same
   CELL yd square leave together after LINGER s, plus up to OWN s of their own, so they drift off in loose groups; 4. a man with his back to his path turns to it
   first; 5. WALK: a calm walk (WALK yd/s x WALK_K for the man), or a jog (up to JOG x WALK_K) if a walk wouldn't get him there by SET_T; his speed is set when he
   leaves and never rises (far men are simply late; the next snap waits for set(), a tap hurries them); 6. PATH: a bow, BOW of its length to one side (at most
   BOW_MAX yd); 7. SPACING: walking men keep SPACE yd apart and slide round each other (an offset from the path that fades out on the last NEAR yd); 8. TURNS:
   at most TURN rad/s walking, TURN_JOG jogging; on his spot he turns to his stance.
   const B = PPNEW.between(state, nextSetup, opts)   state = a play's state at (or after) the whistle, or a lined-up / set state (B.state, play.state before the snap)
     opts.shift: true = a formation change from a set line-up (no glide, no pile, no linger): everyone goes straight to the new spot in about SHIFT_T s, the far men at a sprint (SHIFT_V)
     opts.set: s = a faster rhythm (hurry-up): the linger and the walk scale so a normal man is set by s
   B.step(dt) -> B.state (players with x, y, facing, vx, vy, p.btw = 'glide' | 'down' | 'up' | 'wait' | 'walk' | 'set');  B.hurry() (a cut: everyone on his spot at once, B.state.cut = true; HURRY_T > 0 = a quick run there instead);
   B.set() true when every man is set;  B.next = the next play (PPNEW.play(nextSetup)), lined up: snap it when set;  B.t = s since the start */
function ppnBetween(dead, nextSetup, opts) {
  opts = opts || {}; const K = Object.assign({}, PP_BETWEEN, opts.tune || {}), C = cfgFor('SIM'), CO = C.BODY && C.BODY.COAST && C.BODY.COAST.ON ? C.BODY.COAST : null;
  const next = ppnPlay(nextSetup, opts.play || {}); if (!next || !next.supported) return null;
  const ns = next.state, byId = {}, byRole = {}, sp = nextSetup && nextSetup.spot ? nextSetup.spot : {}, spotKey = '|' + (sp.los || 0) + '|' + (sp.down || 0) + '|' + (sp.hash || 0);
  const hf = function (str) { return (ppnHash(str + spotKey) % 100000) / 100000; }, lerp = function (r, u) { return r[0] + (r[1] - r[0]) * u; };
  const shift = !!opts.shift, pace = opts.set > 0 ? Math.max(1, K.SET_T / opts.set) : 1;
  ns.players.forEach(function (q) { byId[q.id] = q; byRole[q.side + ':' + q.role] = q; });
  let cr = !shift && dead.ball && dead.ball.carrier ? dead.players.find(function (q) { return q.id === dead.ball.carrier; }) : null;
  if (!shift && !cr && !dead.kick && (dead.outcome === 'SACKED' || dead.outcome === 'FUMBLE')) { const ct = dead.contact && dead.contact.runner; cr = (dead.outcome === 'FUMBLE' && ct !== undefined && ct !== null ? dead.players.find(function (q) { return q.id === ct; }) : null) || (dead.outcome === 'SACKED' ? dead.players.find(function (q) { return q.side === 'off' && (q.pos0 || q.pos) === 'QB'; }) : null) || null; }      /* v2.09 (#586): a sacked QB has the ball but isn't the ball's 'carrier', so he and the rusher never went down: they walked off at the whistle */
  let tk = null; if (cr) dead.players.forEach(function (q) { if (q.side !== cr.side && (!tk || Math.hypot(q.x - cr.x, q.y - cr.y) < Math.hypot(tk.x - cr.x, tk.y - cr.y))) tk = q; });
  if (tk && Math.hypot(tk.x - cr.x, tk.y - cr.y) > K.DOWN_R * 2) tk = null;
  if (dead.runOn) { cr = null; tk = null; }      /* #827: he ran out, or scored on his feet: nobody lies down, he runs on, slows down and walks back; before, he was put on the grass at the line */
  const used = {}, men = [];
  dead.players.forEach(function (p) {
    let tg = byId[p.id] && !used[p.id] ? byId[p.id] : null; if (!tg) { const r = byRole[p.side + ':' + p.role]; if (r && !used[r.id]) tg = r; }
    if (!tg) return; used[tg.id] = true;
    const cv = p.cv || (shift ? null : { x: p.vx || 0, y: p.vy || 0 }), v = !shift && cv && Math.hypot(cv.x, cv.y) <= (CO && CO.VMAX || 11) ? { x: cv.x, y: cv.y } : { x: 0, y: 0 };
    let st = shift ? 'wait' : 'glide', downT = 0;
    if (cr && (p === cr || Math.hypot(p.x - cr.x, p.y - cr.y) <= K.DOWN_R || p === tk)) { st = 'down'; downT = lerp(p === cr ? K.RUNNER_DOWN : p === tk ? K.TACKLER_DOWN : K.PILE_DOWN, hf(p.id + 'd')); v.x = 0; v.y = 0; }
    men.push({ id: tg.id, tg: tg, x: p.x, y: p.y, facing: p.facing || 0, v: v, st: st, downT: downT, t0: 0, go: shift ? 0 : null, spd: 0, wk: lerp(K.WALK_K, hf(p.id + 'w')), bw: lerp(K.BOW, hf(p.id + 'b')) * (hf(p.id + 's') < 0.5 ? -1 : 1), ox: 0, oy: 0 });
  });
  ns.players.forEach(function (q) { if (!used[q.id]) men.push({ id: q.id, tg: q, x: q.x, y: q.y, facing: q.facing || 0, v: { x: 0, y: 0 }, st: 'set', ox: 0, oy: 0 }); });
  const out = { phase: 'between', t: 0, los: ns.los, ball: { state: 'dead', x: dead.ball ? dead.ball.x : ns.los, y: dead.ball ? dead.ball.y : 26.65 }, players: men.map(function (m) {
    return Object.assign({}, m.tg, { x: m.x, y: m.y, vx: 0, vy: 0, facing: m.facing, btw: m.st, mode: 'between', act: m.st === 'set' ? m.tg.act : 'idle' }); }) };
  let t = 0, hurried = false, hurryT0 = 0;
  const angTo = function (a, b) { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  const turnTo = function (m, a, rate, dt) { const d = angTo(m.facing, a), mx = rate * dt; m.facing += Math.max(-mx, Math.min(mx, d)); return Math.abs(d); };
  const leave = function (m) {      /* the man has stopped (or got up): when he leaves, by his group */
    const cell = Math.floor(m.x / K.CELL) + ':' + Math.floor(m.y / K.CELL);
    m.go = t + (lerp(K.LINGER, hf('cell' + cell)) + K.OWN * hf(m.id + 'o')) / pace; m.st = 'wait';
  };
  const plan = function (m) {      /* his path (a bow from here to his spot) and his speed, fixed now */
    const dx = m.tg.x - m.x, dy = m.tg.y - m.y, L = Math.hypot(dx, dy); m.p0 = { x: m.x, y: m.y }; m.u = 0; m.L = L; m.oxN = undefined;
    const bow = L >= K.BOW_MIN_L && !shift ? Math.max(-K.BOW_MAX, Math.min(K.BOW_MAX, m.bw * L)) : 0; m.c = { x: (m.x + m.tg.x) / 2 - dy / (L || 1) * bow, y: (m.y + m.tg.y) / 2 + dx / (L || 1) * bow };
    if (shift) { m.spd = Math.max(K.SHIFT_V[0], Math.min(K.SHIFT_V[1], L / K.SHIFT_T)); return; }
    const left = Math.max(0.5, K.SET_T / pace - t), walk = K.WALK * m.wk * pace, jog = Math.max(K.JOG * m.wk, Math.min(K.JOG_FAR, L / K.FAR_T)) * pace; m.spd = Math.min(jog, Math.max(walk, L * 1.05 / left));      /* v1.79 (owner: 'far players can jog'): a man far from his spot jogs faster, up to JOG_FAR yd/s (L / FAR_T), still fixed when he leaves */
  };
  const bez = function (m, u) { const a = (1 - u) * (1 - u), b = 2 * u * (1 - u), c = u * u; return { x: a * m.p0.x + b * m.c.x + c * m.tg.x, y: a * m.p0.y + b * m.c.y + c * m.tg.y }; };
  const bezD = function (m, u) { return { x: 2 * (1 - u) * (m.c.x - m.p0.x) + 2 * u * (m.tg.x - m.c.x), y: 2 * (1 - u) * (m.c.y - m.p0.y) + 2 * u * (m.tg.y - m.c.y) }; };
  men.forEach(function (m, i) { if (shift && m.st === 'wait') { if (Math.hypot(m.tg.x - m.x, m.tg.y - m.y) <= K.SHIFT_NEAR && Math.abs(angTo(m.facing, m.tg.facing || 0)) < 0.05) { m.x = m.tg.x; m.y = m.tg.y; m.st = 'set'; const p = out.players[i]; p.x = m.x; p.y = m.y; p.btw = 'set'; p.act = m.tg.act; return; } plan(m); m.st = 'walk'; } });
  const B = {
    state: out, next: next, tune: K,
    step: function (dt) {
      if (!(dt > 0)) return out; t += dt; out.t = t; B.t = t;
      const px = men.map(function (m) { return m.x; }), py = men.map(function (m) { return m.y; });
      men.forEach(function (m) {
        if (m.st === 'wait' || m.st === 'turn' || m.st === 'down' || m.st === 'up') m.v = { x: 0, y: 0 };      /* standing: only a shuffle (spacing, below) moves him */
        if (m.st === 'glide') { const s0 = Math.hypot(m.v.x, m.v.y), ry = m.v.y < 0 ? m.y + 5.2 : CFG.FIELD_W + 5.2 - m.y, dc = dead.runOn && Math.abs(m.v.y) > 0.1 && ry < 8 ? Math.max(CO ? CO.DEC : K.DEC, Math.abs(m.v.y) * s0 / (2 * Math.max(0.2, ry))) : CO ? CO.DEC : K.DEC, s1 = Math.max(0, s0 - dc * dt), k = s0 > 0 ? s1 / s0 : 0; m.v.x *= k; m.v.y *= k; m.x += m.v.x * dt; m.y += m.v.y * dt; if (s1 <= K.STOP_V) { m.v = { x: 0, y: 0 }; if (hurried) { plan(m); m.st = 'walk'; } else leave(m); } }
        else if (m.st === 'down') { if (t >= m.downT || hurried) { m.st = 'up'; m.t0 = t; } }
        else if (m.st === 'up') { if (t - m.t0 >= (hurried ? 0.15 : K.UP_T)) { if (hurried) { plan(m); m.st = 'walk'; } else leave(m); } }
        else if (m.st === 'wait') {
          if (t >= m.go) { plan(m); const d0 = bezD(m, 0), a = Math.atan2(d0.y, d0.x); m.st = Math.abs(angTo(m.facing, a)) > K.TURN_FIRST ? 'turn' : 'walk'; }
        }
        if (m.st === 'turn') { const d0 = bezD(m, 0); if (turnTo(m, Math.atan2(d0.y, d0.x), K.TURN, dt) < K.TURN_GO) { plan(m); m.st = 'walk'; } }      /* re-planned from where he stands now (he may have shuffled while turning) */
        else if (m.st === 'walk') {
          const v = hurried ? Math.max(m.spd, (m.L * (1 - m.u)) / Math.max(1 / 60, K.HURRY_T - (t - hurryT0))) : shift ? m.spd : Math.max(m.spd * 0.3, m.spd - (m.hold || 0)), d = bezD(m, m.u), dl = Math.hypot(d.x, d.y) || 1e-6;
          m.u = Math.min(1, m.u + v * dt / dl); const q = bez(m, m.u), rem = m.L * (1 - m.u);
          if (hurried) { m.ox = 0; m.oy = 0; } else if (rem < K.NEAR) { if (m.oxN === undefined) { m.oxN = m.ox; m.oyN = m.oy; } const f = Math.max(0, rem / K.NEAR), gx = m.oxN * f - m.ox, gy = m.oyN * f - m.oy, gl = Math.hypot(gx, gy), gm = Math.min(K.SIDE_V, K.SIDE_K * m.spd) * dt, gk = gl > gm ? gm / gl : 1; m.ox += gx * gk; m.oy += gy * gk; }      /* the step-aside fades out on his last NEAR yd, never faster than a side step */ else { const dk = Math.exp(-K.OFF_DECAY * dt); m.ox *= dk; m.oy *= dk; }
          const nx = q.x + m.ox, ny = q.y + m.oy; m.v = { x: (nx - m.x) / dt, y: (ny - m.y) / dt }; m.x = nx; m.y = ny;
          const sp = Math.hypot(m.v.x, m.v.y), kf = shift && m.L <= (m.tg.side === 'def' ? 6 : 3); if (kf) turnTo(m, m.tg.facing || 0, K.TURN, dt); else if (shift && m.tg.side === 'def') { if (sp > 0.3) { const f0 = m.tg.facing || 0, od = angTo(f0, Math.atan2(m.v.y, m.v.x)); if (!m.sg) m.sg = od < 0 ? -1 : 1; turnTo(m, f0 + (Math.abs(od) > 1.5 ? m.sg * 1.5 : od), K.TURN, dt); } } else if (sp > 0.3) turnTo(m, Math.atan2(m.v.y, m.v.x), sp > 4 ? K.TURN_JOG : K.TURN, dt);      /* TEST 16 (owner, Dec 30: 'the mlb did a 360 spin move for no reason pre snap'): a man sent back a step or two by a motion or a CHECK turned round, walked and turned round again; he keeps his eyes on the line and steps there */
          if (m.u >= 1 && Math.hypot(m.ox, m.oy) < K.ARRIVE) { m.x = m.tg.x; m.y = m.tg.y; m.ox = 0; m.oy = 0; m.st = 'set'; m.v = { x: 0, y: 0 }; }
        }
        if (m.st === 'set') { m.v = { x: 0, y: 0 }; turnTo(m, m.tg.facing || 0, K.TURN, dt); }
      });
      if (!hurried) {      /* SPACING: a walking man looks LOOK s ahead and steps round anyone he would pass within SPACE yd (teammate or opponent); a man standing or gliding on top of another shuffles off him; at most SIDE_V yd/s sideways */
        const vx = men.map(function (m) { return m.v.x; }), vy = men.map(function (m) { return m.v.y; });
        men.forEach(function (m, i) {
          const mov = m.st === 'walk' && m.L * (1 - m.u) >= K.NEAR, stand = m.st === 'wait' || m.st === 'glide' || m.st === 'turn'; if (!mov && !stand) return;
          let sx = 0, sy = 0;
          men.forEach(function (o, j) { if (i === j || (o.st === 'set' && !mov)) return;
            const rx = px[j] - m.x, ry = py[j] - m.y, d = Math.hypot(rx, ry);
            if (d < K.SPACE && d > 1e-6) { const w = (K.SPACE - d) / K.SPACE * (o.st === 'walk' ? 0.5 : 1); sx -= rx / d * w * K.SIDE_V * 2; sy -= ry / d * w * K.SIDE_V * 2; }
            if (!mov || d > K.LOOK * 12) return;
            const wx = vx[j] - m.v.x, wy = vy[j] - m.v.y, w2 = wx * wx + wy * wy; if (w2 < 0.01) return;
            const tc = Math.max(0, Math.min(K.LOOK, -(rx * wx + ry * wy) / w2)); if (tc <= 0) return;
            let cx = rx + wx * tc, cy = ry + wy * tc, cd = Math.hypot(cx, cy); if (cd >= K.SPACE) return;
            if (cd < 0.05) { const sg = hf(m.id + o.id) < 0.5 ? 1 : -1; cx = -m.v.y * sg; cy = m.v.x * sg; cd = Math.hypot(cx, cy) || 1; }
            const k = (K.SPACE - cd) / K.SPACE * (o.st === 'walk' ? 0.5 : 1) / (tc + 0.3); sx -= cx / cd * k * K.SIDE_V; sy -= cy / cd * k * K.SIDE_V;
          });
          if (mov) { m.hold = 0; const vl = Math.hypot(m.v.x, m.v.y); if (vl > 0.3) { const ux = m.v.x / vl, uy = m.v.y / vl, along = sx * ux + sy * uy; sx -= along * ux; sy -= along * uy; if (along < 0) m.hold = -along; } }      /* a walker steps aside (sideways), or checks his stride (he walks slower next step, m.hold); he never hurries past, and ground he lost is not made up: he is simply later */
          const sl = Math.hypot(sx, sy), cap = stand ? K.SIDE_V * 0.6 : Math.min(K.SIDE_V, K.SIDE_K * m.spd); if (sl > cap) { sx *= cap / sl; sy *= cap / sl; }
          if (stand && m.st !== 'glide') { if (sl < K.SHUF[0]) return; if (sl < K.SHUF[1]) { sx *= K.SHUF[1] / sl; sy *= K.SHUF[1] / sl; } }      /* v2.08 */
          if (mov) { const vx2 = m.v.x + sx, vy2 = m.v.y + sy, v2 = Math.hypot(vx2, vy2), vmax = shift ? Math.min(m.spd * K.STEP_K, K.SHIFT_VMAX) : m.spd * K.STEP_K; if (v2 > vmax) { const k = vmax / v2; sx = vx2 * k - m.v.x; sy = vy2 * k - m.v.y; } }      /* stepping round someone never makes him faster than STEP_K x his pace (no sprint, the 3D view's rule) */
          const ddx = sx * dt, ddy = sy * dt; m.x += ddx; m.y += ddy; if (mov) { m.ox += ddx; m.oy += ddy; } m.v.x += sx; m.v.y += sy;
        });
      }
      men.forEach(function (m, i) { const p = out.players[i]; p.x = m.x; p.y = m.y; p.vx = m.v.x; p.vy = m.v.y; p.facing = m.facing; p.keepF = shift && m.st === 'walk' && m.L <= (m.tg.side === 'def' ? 6 : 3); p.btw = m.st === 'turn' ? 'wait' : m.st; p.act = m.st === 'set' ? m.tg.act : m.st === 'down' ? 'down' : Math.hypot(m.v.x, m.v.y) > 0.6 ? 'run' : 'idle'; });      /* v2.08: act said the NEXT line-up's 'ready' / 'stance' while he was still on his way */
      return out;
    },
    hurry: function () { if (hurried) return; hurried = true; hurryT0 = t;
      if (!(K.HURRY_T > 0)) { men.forEach(function (m) { m.x = m.tg.x; m.y = m.tg.y; m.v = { x: 0, y: 0 }; m.ox = 0; m.oy = 0; m.facing = m.tg.facing || 0; m.st = 'set'; }); men.forEach(function (m, i) { const p = out.players[i]; p.x = m.x; p.y = m.y; p.vx = 0; p.vy = 0; p.facing = m.facing; p.btw = 'set'; p.act = m.tg.act; }); out.cut = true; return; }      /* v1.79 (owner: 'the tap just auto sets them, like a cut'): HURRY_T 0 = a cut: everyone is on his spot at once (B.state.cut = true, so a view can cut its camera) */ men.forEach(function (m) { if (m.st === 'glide') m.v = { x: 0, y: 0 }; if (m.st === 'wait' || m.st === 'turn' || m.st === 'glide') { plan(m); m.st = 'walk'; } if (m.st === 'walk') { m.p0 = { x: m.x, y: m.y }; m.c = { x: (m.x + m.tg.x) / 2, y: (m.y + m.tg.y) / 2 }; m.u = 0; m.L = Math.hypot(m.tg.x - m.x, m.tg.y - m.y); m.ox = 0; m.oy = 0; } }); },
    set: function () { return men.every(function (m) { return m.st === 'set'; }); }
  };
  B.t = 0; return B;
}
const PPNEW_API_PACK = 77;
function ppnReplay(film) {      /* pack 11: play a film back exactly: the same setup, then every step as it was. Returns the play, done (its state and result() as they ended) */
  const F = ppnFilmRead(film), p = ppnPlay(F.setup, Object.assign({}, F.opts, { raw: 1 })); if (!p || !p.supported) return p;
  (F.steps || []).forEach(function (s) { for (let i = 0; i < s[0]; i++) p.step(s[1], s[2] ? JSON.parse(JSON.stringify(s[2])) : []); });
  return p;
}
/* ---------- films (v1.87, bulletin #442) ----------
   A FILM is what play.film() gives (JSON text: v 1, pack, eng, setup, opts, steps, end). It holds the setup and the inputs, not the picture, so it plays back exactly on the pack that made it.
   PPNEW.filmPack(film or [films]) -> one small text (teams kept once, the steps squeezed); PPNEW.filmUnpack(text) -> [films] again, exactly.
   PPNEW.reel(film, { tail: 0.8 }) -> { ok, reason, same, pack, dur, snapT, whistleT, setup, result, events: [{ t, ...event }], at(t), between(a, b) }
     at(t) = the state at t s (any t, in any order: pause, slow, scrub, backwards), men and ball smooth between two steps; draw it like a play's state. It is a copy: nothing in it changes later.
     between(a, b) = the events with a < t <= b (empty when going back).
     ok false = this pack (or this phone) doesn't play it the way it was: reason says so; don't show it. A film with no end mark (made before pack 27) is only trusted on its own pack. */
const PPN_DTU = 61440, PPN_STICK = { STEER: 's', QBMOVE: 'q', LOOKDIR: 'l' };
function ppnFilmEnd(st, res) { return { k: res ? res.kind : null, x: res ? res.x : null, p: st.players.map(function (q) { const w = st.hand && q.id === st.hand.qb && st.hand.raw ? st.hand.raw : q; return [Math.round(w.x * 10), Math.round(w.y * 10)]; }) }; }      /* v2.16: the QB's own spot, not where the handoff shows him: older films still play */
function ppnFilmRead(film) { const F = typeof film === 'string' ? JSON.parse(film) : film; if (F && F.f === 'ppf') return ppnFilmUnpack(F)[0] || null; return F && F.setup && F.steps ? F : null; }
function ppnFilmPack(films) {
  const L = (Array.isArray(films) ? films : [films]).map(ppnFilmRead).filter(Boolean), T = [], ti = {};
  const team = function (o) { const j = JSON.stringify(o === undefined ? null : o); if (ti[j] === undefined) { ti[j] = T.length; T.push(o === undefined ? null : o); } return ti[j]; };
  const act = function (a) { const k = Object.keys(a), c = PPN_STICK[a.t], x = Math.round(a.x * 100), y = Math.round(a.y * 100); return c && k.length === 3 && x / 100 === a.x && y / 100 === a.y ? c + x + '_' + y : JSON.stringify(a); };
  return JSON.stringify({ f: 'ppf', v: 2, T: T, P: L.map(function (F) {
    const su = Object.assign({}, F.setup), t = su.teams || {}, tm = [team(t.me), team(t.them)], tx = Object.keys(t).filter(function (k) { return k !== 'me' && k !== 'them' && t[k] !== undefined; }).map(function (k) { return [k, team(t[k])]; }), D = [], di = {}, out = []; delete su.teams; let ld = null, la = null;
    F.steps.forEach(function (s) { const u = Math.round(s[1] * PPN_DTU), d = u / PPN_DTU === s[1] ? u.toString(36) : '~' + s[1]; let a = ''; if (s[2] && s[2].length) { const v = s[2].map(act), j = v.join('\n'); if (di[j] === undefined) { di[j] = D.length; D.push(v); } a = ':' + di[j].toString(36); }
      const L0 = out[out.length - 1]; if (L0 && ld === d && la === a) L0.n += s[0]; else out.push({ d: d === ld ? '' : d, a: a, n: s[0] }); ld = d; la = a; });
    return { p: F.pack, e: F.eng, s: su, t: tm, u: tx.length ? tx : undefined,      /* v1.94 (#484): the rest of setup.teams (roster, names): without it a real team's film played with made-up men */ o: F.opts || {}, D: D, q: out.map(function (z) { return z.d + z.a + (z.n > 1 ? '*' + z.n.toString(36) : ''); }).join(','), z: F.end || null }; }) });
}
function ppnFilmUnpack(txt) {
  const G = typeof txt === 'string' ? JSON.parse(txt) : txt; if (!G || G.f !== 'ppf') return G && G.setup ? [G] : [];
  const cp = function (o) { return JSON.parse(JSON.stringify(o)); }, inv = {}; Object.keys(PPN_STICK).forEach(function (k) { inv[PPN_STICK[k]] = k; });
  const act = function (a) { if (a[0] === '{') return JSON.parse(a); const xy = a.slice(1).split('_'); return { t: inv[a[0]], x: +xy[0] / 100, y: +xy[1] / 100 }; };
  return G.P.map(function (P) {
    const st = []; let ld = 0;
    if (P.q) P.q.split(',').forEach(function (z) { const m = z.split('*'), n = m[1] ? parseInt(m[1], 36) : 1, w = m[0].split(':'); if (w[0]) ld = w[0][0] === '~' ? +w[0].slice(1) : parseInt(w[0], 36) / PPN_DTU; if (w[1] === undefined) st.push([n, ld]); else for (let i = 0; i < n; i++) st.push([1, ld, P.D[parseInt(w[1], 36)].map(act)]); });
    const tms = { me: cp(G.T[P.t[0]]), them: cp(G.T[P.t[1]]) }; (P.u || []).forEach(function (q) { tms[q[0]] = cp(G.T[q[1]]); });
    const su = Object.assign({}, P.s, { teams: tms }), F = { v: 1, pack: P.p, eng: P.e, setup: su, opts: P.o, steps: st }; if (P.z) F.end = P.z; return F; });
}
function ppnReel(film, o) {
  o = o || {}; const no = function (r, F) { return { ok: false, same: false, reason: r, pack: F ? F.pack : null, dur: 0 }; };
  let F = null; try { F = ppnFilmRead(film); } catch (e) { F = null; } if (!F) return no('not a film');
  let p; try { p = ppnPlay(F.setup, Object.assign({}, F.opts, { raw: 1 })); } catch (e) { return no("can't replay on this pack (made on pack " + F.pack + ')', F); }
  if (!p || !p.supported) return no("can't replay on this pack (made on pack " + F.pack + ')', F);
  const S = [], EV = []; let t = 0, snapT = null, whistleT = null;
  const shot = function () { const st = p.state, c = Object.assign({}, st); c.players = st.players.map(function (q) { return Object.assign({}, q); }); c.ball = st.ball ? Object.assign({}, st.ball) : st.ball; c.qb = st.qb ? Object.assign({}, st.qb) : st.qb; if (st.kick) c.kick = Object.assign({}, st.kick); ['trick', 'grab', 'hot', 'pa', 'read'].forEach(function (k) { if (st[k]) c[k] = Object.assign({}, st[k]); }); if (typeof st.routeLeft === 'function' && !st.kick && st.phase !== 'dead') { const L = {}; (st.targets || []).forEach(function (id) { L[id] = st.routeLeft(id, 1.45); }); c.routeLeft = function (id) { return L[id]; }; }      /* #844: also what is left of each route, and the read as it was then */      /* v1.94: copies, so an early frame doesn't know how it ended */ S.push({ t: t, st: c }); };
  shot();
  F.steps.forEach(function (s) { for (let i = 0; i < s[0]; i++) { if (p.done()) return; const es = p.step(s[1], s[2] ? JSON.parse(JSON.stringify(s[2])) : []) || []; t += s[1]; es.forEach(function (e) { EV.push(Object.assign({ t: t }, e, { at: t })); if (e.type === 'SNAP' && snapT === null) snapT = t; }); shot(); if (p.done()) whistleT = t; } });
  const res = p.result(), E = F.end; let same = true;
  if (E) { const now = ppnFilmEnd(p.state, res); same = now.k === E.k && Math.abs((now.x || 0) - (E.x || 0)) <= 0.2 && now.p.length === E.p.length && now.p.every(function (q, i) { return Math.abs(q[0] - E.p[i][0]) <= 2 && Math.abs(q[1] - E.p[i][1]) <= 2; }); }
  else same = F.pack === PPNEW_API_PACK;
  if (!same) return no(F.pack === PPNEW_API_PACK ? "this phone plays it differently from the one that made it" : "can't replay on this pack (made on pack " + F.pack + ')', F);
  const tail = p.done() ? (o.tail === undefined ? 0.8 : o.tail) : 0; for (let k = 0; k < Math.round(tail * 60); k++) { p.step(1 / 60, []); t += 1 / 60; shot(); }
  const lerp = function (a, b, k) { return a + (b - a) * k; };
  const at = function (q) {
    q = Math.max(0, Math.min(t, +q || 0)); let lo = 0, hi = S.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m].t <= q) lo = m; else hi = m; }
    const A = S[lo], B = S[hi], k = B.t > A.t ? Math.min(1, (q - A.t) / (B.t - A.t)) : 0, base = k >= 1 ? B.st : A.st, out = Object.assign({}, base);
    out.players = base.players.map(function (m, i) { const a = A.st.players[i], b = B.st.players[i], c = Object.assign({}, m); if (a && b && Math.hypot(a.x - b.x, a.y - b.y) < 2) { c.x = lerp(a.x, b.x, k); c.y = lerp(a.y, b.y, k); } return c; });
    if (base.ball) { const a = A.st.ball, b = B.st.ball; out.ball = Object.assign({}, base.ball); if (a && b && a.state === b.state && a.carrier === b.carrier) ['x', 'y', 'height'].forEach(function (z) { if (typeof a[z] === 'number' && typeof b[z] === 'number') out.ball[z] = lerp(a[z], b[z], k); }); }
    if (typeof A.st.t === 'number' && typeof B.st.t === 'number') out.t = lerp(A.st.t, B.st.t, k); return out; };
  return { ok: true, same: true, reason: null, pack: F.pack, dur: t, snapT: snapT, whistleT: whistleT, setup: F.setup, speed: p.state.speed || 1, result: res, events: EV, at: at, between: function (a, b) { return EV.filter(function (e) { return e.at > a && e.at <= b; }); } };
}
const PPNEW_API = { trade: 1, fronts: 1, ro: 1, shift: 2, holes: 1, movesAny: 1, keepA: 1, motion: 3, pad: 2, wing: 1, trickAny: 1, gap: 1, open: 1, split: 1, keep: 1,      /* TEST 13: SINGLE WING */ double: 1,      /* v2.16 (#620): the pack shows a man in motion (setup.call.mo) */ explain: function (events, state) { return PP_EXPLAIN(events, state, function (id) { return LIVE_BY_ID[id] ? LIVE_BY_ID[id].name : null; }); },      /* v2.12 (#603): the facts of a finished play (explain.js) */ learned: function (name, level) { const q = ppnLearnOf(String(name), level, cfgFor('SIM').BODY.LEARN); return q ? q.s : 0; },      /* v1.99: 0 to 1: how well the defense knows this pass play now (for a mark on its card) */ options: function (host) { return ppnOptions(host, this); },      /* v1.92 (#477) */ style: { list: ['sim', 'arcade'], min: STYLE_ARCADE.SPEED.MIN, max: STYLE_ARCADE.SPEED.MAX, speed: function (level) { return ppnStyleSpeed(level); } },      /* v1.91 (#472): STADIUM's styles; speed(level) = ARCADE's own speed at a level, min / max = the slider's ends */
  version: PPN_VER, pack: PPNEW_API_PACK, filmPack: ppnFilmPack, filmUnpack: ppnFilmUnpack, reel: ppnReel, replay: ppnReplay, coast: ppnCoast, between: ppnBetween, touch: function (o) { return createTouch(o); }, pullSens: ppnPullSens, touchTune: Object.assign({}, PP_TOUCH), glyphs: PP_GLYPHS.slice(),      /* v1.72 (#384): touch input in the pack (touch.js) */ qbTypes: [{ id: 'POCKET', name: 'Pocket passer', spd: 6.4 }, { id: 'HYBRID', name: 'Hybrid', spd: 7.0 }, { id: 'SCRAMBLER', name: 'Scrambler', spd: 7.8 }, { id: 'DUAL', name: 'Dual threat', spd: 8.4 }], kickNow: function (su, o) { return ppnKickNow(su, o); }, kickJob: function (su, o) { return ppnKickJob(su, o); }, kickInput: function () { return createKickInput(); }, kickTune: Object.assign({}, PP_KICK), puntTune: Object.assign({}, PP_PUNT), koTune: Object.assign({}, PP_KO), check: function (su) { const P = su && su.kick ? ppnKick(su, {}) : ppnPlan(su); return { supported: P.supported, reason: P.reason, notes: P.notes }; }, play: ppnPlay,
  list: function () { return { plays: PHONE_PLAYS.map(function (q) { return { name: q.name, run: q.run || null, pa: q.pa || 0, qp: q.qp || null }; }), defs: Object.keys(LIVE_BY_ID), tricks: JSON.parse(JSON.stringify(TRICK_PLAYS)) }; },
  input: function () { return typeof createInput === 'function' ? createInput() : null; }, ver: 1 };

;PC_ACTIVE = cfgFor('SIM');
PPNEW_API.files = ["rng.js","config.js","data.js","phone_plays.js","phone_defs.js","plays.js","sim.js","input.js","touch.js","kick.js","punt.js","brain.js","brain-adapter.js","explain.js","pack.js"];
root.PPNEW = Object.assign(root.PPNEW || {}, PPNEW_API);
if (typeof module === 'object' && module.exports) module.exports = root.PPNEW;
})(typeof window !== 'undefined' ? window : globalThis);

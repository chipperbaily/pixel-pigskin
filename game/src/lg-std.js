// =============================================================================
// lg-std.js  -  the rules of the STANDARD league, in one file.   (1.12: A GOOD ORDER OF THE WEEKS, rules.sched: no long home or away runs, no opponent two weeks running; 1.11: PLAYOFFS BY RANK = the top N of the final ranking, no automatic spots for conference champions; 1.10: AGING ON / OFF, L.rules.age false = no aging, setAging(L, on); 1.9: overtime, gentler aging; 1.5: TEAM COLORS far apart; 1.4: INJURIES, a setting OFF / LOW / NORMAL, default OFF = byte for byte as before; 1.3: any league shape)
//
// What is in here: the league maker (with its 10 hidden burn-in seasons), a
// team's strength worked out from its starters (the game's lgRt formula) plus
// the team edge, the 14-week schedule, standings, the top-four playoff, and
// the offseason (aging, growth toward potential, XP, retirement, rookies, edge).
// Plus the checks that need no files.
//
// Rules of this file:
//  * Pure and seeded. Every random number comes from a stream made with the
//    game's engine (mulberry32 + seedFor). No Math.random, Math.log or Math.cos.
//  * Nothing Node-only (no fs, process, require), so a browser page can load it.
//  * The rules object (rules.json) and the engine are handed in; this file
//    reads no files. The command line (pigskin-league.mjs) does that.
//  * A game's SCORE is made by the engine's own lgGame (E.game): it gets the rating
//    function rt(team) -> {off, def} and makes its own stream from
//    E.seedFor(rs, season, week, gameIndex). The team edge is added HERE, to the
//    strength numbers the rating function returns, before the engine sees them.
//
// How to use:   const STD = LGSTD.make(LGE);      // LGE = the game's engine
//               const L = STD.makeLeague(918273, rules);
//               STD.playSeason(L); STD.offseason(L, STD.newCtx());
// =============================================================================
const LGSTD = (function () {
  // 1.14: the stored Top 25 (L.pl) decides the field of a league with playoffs by rank, and a replay from the cloud takes it as it was (L.plx): today's rosters may be other men, in a Full league's offseason even without a quarterback
  const VERSION = 'lg-std 1.15 (scores like real football; 1.13: the better team counts more, catching up; 1.14: the stored Top 25 sets the field, the champion ends the season as number 1)';

  // ------------------------------------------------------------ small helpers
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);
  const round3 = (x) => Math.round(x * 1000) / 1000;
  const overall = (p) => { const v = Object.values(p.rt); return v.reduce((s, x) => s + x, 0) / v.length; };

  // Conventions copied from the game's engine (claude/pixel-pigskin-updates-v222.md):
  //  regular season: week = the week's position in the schedule list (0, 1, 2 ...), gameIndex = the pair's position in that week
  //  playoffs:       week = 100 + round, gameIndex = the game's position in that round's list
  // ASSUMPTION (could not check, the real engine file was not available): rounds count from 0.
  const PO_WEEK_BASE = 100, PO_FIRST_ROUND = 0;
  // Reserved "week" numbers for everything that is NOT a game (names, growth, retirement ...).
  // Real game weeks are below 200, so these streams can never collide with a game's stream.
  const K = { MAKER: 1001, SCHED: 1002, GROWTH: 1003, RETIRE: 1004, EDGE: 1005, TIEBREAK: 1006, ID: 1007, HURT: 1008, OT: 1009 };   // 1.9: OT = regular-season overtime (one stream per game: week = OT, gameIndex = week x 1000 + game)   // 1.4: HURT = injuries (1006 and 1007 were taken; lg-full uses 1010 to 1015, 1020 to 1031 reserved)

  // The engine's lgGame only looks at the league object to ask lgCfg(L).noTie. The REAL engine knows only the game's own
  // formats (NFL, COL) and fails for our "p8", so every game call is given this stub: NFL = ties allowed in the regular
  // season (the playoff games say so themselves with po = true).
  const GAME_STUB = { fmt: 'NFL' }, GAME_STUB_NOTIE = { fmt: 'COL' };   // COL = no ties in the regular season either (the engine only reads that from it)
  // The small ADAPTER: a Standard league seen in the game's own league shape (L.teams, L.sched, L.rec, numeric L.seed),
  // so the engine's own playWeek can run it. The league seed is our rs. (Used by the tests and by whoever glues this into the game.)
  function engineLeague(L) {
    return { fmt: L.shape && L.shape.k === 'COLLEGE' ? 'COL' : 'NFL', seed: L.rs, teams: L.teams.map((t) => ({ id: t.id, conf: t.cf })), sched: L.sch,
      rec: L.teams.map(() => ({ w: 0, l: 0, t: 0, pf: 0, pa: 0 })), hist: [] };
  }

  // 1.9 GENTLER AGING (Dec 10, 2026). rules.aging = 2 marks the new table. A league saved before it keeps its own copy of the rules (L.rules),
  // so its next offseason swaps in these growth peak, decline, retirement and rookie potential numbers once (giving the same numbers as rules.json); nothing else in the rules moves.
  // Peak 27 (QB, K 30); decline 0.02, 0.03, 0.05, 0.08, 0.1 a year past the peak, then 0.2 and up from 33 (QB, K 36); retirement 3, 6, 12, 25, 45, 65% at 32 to 37, sure at 38 (QB, K 4 years later, sure at 41).
  const AGING = { aging: 2, peakAge: 27, perYearPastPeak: [0, 0.02, 0.03, 0.05, 0.08, 0.1, 0.2, 0.25, 0.3, 0.4],
    retire: { chanceByAge: { 32: 0.03, 33: 0.06, 34: 0.12, 35: 0.25, 36: 0.45, 37: 0.65 }, forceAge: 38, forceAgeLate: 41, lateShift: { QB: 4, K: 4 } },
    ptShift: -0.2, starMult: 0.6 };
  function migrateAging(rules) {
    if (!rules || rules.aging >= AGING.aging) return false;
    rules.growth.peakAge = AGING.peakAge;
    rules.decline.perYearPastPeak = AGING.perYearPastPeak.slice();
    const A = AGING.retire;   // the same key order as rules.json
    rules.retire = { chanceByAge: clone(A.chanceByAge), belowMedianMultiplier: rules.retire.belowMedianMultiplier, forceAge: A.forceAge, forceAgeLate: A.forceAgeLate, lateShift: clone(A.lateShift) };
    // players now stay near their peak longer, so fewer are born stars (the star chances x AGING.starMult) and new potential is a little lower (AGING.ptShift):
    // stars of 7.0+ stay about 4 to 12 a season and the league level within about 0.15 of before (6 seeds x 30 seasons, the note)
    rules.potential.mean = Math.round((rules.potential.mean + AGING.ptShift) * 1000) / 1000;
    for (const k in rules.potential.star.chance) rules.potential.star.chance[k] = Math.round(rules.potential.star.chance[k] * AGING.starMult * 10000) / 10000;
    rules.aging = AGING.aging;
    return true;
  }

  // ------------------------------------------------------------ names, teams
  const SURNAMES = ('ADAMS AIKEN ALVAREZ ARCHER BAILEY BANKS BARNES BELL BENSON BISHOP BLAKE BOYD BRADY BROOKS BRYANT BURKE CALLOWAY CAMPOS CARTER CHASE CLARK COLE CONWAY COOPER CRUZ DALTON DAVIS DEAN DIAZ DIXON DUNN EASTON ELLIS EVANS FARRELL FIELDS FLYNN FORD FOSTER FOWLER FRANK GALLO GARCIA GIBBS GRANT GREEN HALE HAMMOND HARPER HART HAYES HENDRIX HOLT HOWARD HUDSON HUNT IVES JACOBS JENSEN JONES KANE KELLER KING KNOX LAMB LANE LEWIS LOGAN LOWE MACK MARSH MASON MEYER MILES MOORE MORAN NASH NOLAN OAKES OWENS PAGE PARKER PAYNE PIERCE PRICE QUINN RAMOS REED RILEY ROSS RUSSO SANDERS SHAW SIMMS SMITH SPENCER STONE TATE TODD TRAVIS VANCE WADE WARD WEBB WELLS WEST WOLFE WOOD YOUNG ZIMMER').split(' ');
  const TEAM_DEFS = [
    ['HARBOR HAWKS', '#cc3333', '#222222'], ['RIVER KINGS', '#2255cc', '#dddddd'], ['DESERT VIPERS', '#cc8822', '#331100'], ['PINE BARONS', '#1f7a3a', '#e8e8d0'],
    ['LAKE STORM', '#2a9bd6', '#102040'], ['CEDAR WOLVES', '#7a4a2a', '#f0e6d0'], ['PRAIRIE FOXES', '#d8651a', '#ffffff'], ['SUMMIT ROCKETS', '#7a2fb0', '#ffd400'],
  ];
  const B36 = '0123456789abcdefghijklmnopqrstuvwxyz';

  // ------------------------------------------------------------ pieces that need no engine
  // A new 8-character id, never one that is live or on the retired list.
  function mintId(rng, used, ctx) {
    for (;;) {
      let id = ''; for (let i = 0; i < 8; i++) id += B36[Math.floor(rng() * 36)];
      if (used.has(id)) continue;
      used.add(id);
      if (ctx) { ctx.minted++; if (ctx.ever.has(id)) ctx.reused++; ctx.ever.add(id); }   // the soak tracks every id ever made
      return id;
    }
  }
  function makeName(rng, taken) {
    for (let n = 0; ; n++) {
      const nm = String.fromCharCode(65 + Math.floor(rng() * 26)) + '. ' + rng.pick(SURNAMES);
      if (!taken.has(nm) || n > 200) { taken.add(nm); return nm; }
    }
  }
  // round to one decimal, but randomly up or down in proportion, so small yearly changes are not lost
  // ROUND 6, UPGRADES (rules.up = { mul, unitMul, over, aiCr, aiPct }): the price of one +1.0 step, the training ceiling, and the computer teams' training.
  // A league whose rules have no `up` plays the old rules (ceiling = potential) until its next offseason, which adds these defaults.
  const UP_DEFAULT = { mul: 1.5, unitMul: 2, over: 2.0, aiCr: 30, aiPct: 0.8 };
  const round1 = (x) => Math.round(x * 10) / 10;
  // one +1.0 step for a rating r (a unit of players: pass unit = true and the unit's average)
  function upPrice(rules, r, unit) { const u = rules.up || UP_DEFAULT; return Math.ceil(r * u.mul - 1e-9) * (unit ? u.unitMul : 1); }
  // the highest rating credits can lift this player to: potential + over, never past 10 (no `up` in the rules: his potential)
  function upCap(rules, p) { return rules.up ? Math.min(10, round1(p.pt + rules.up.over)) : p.pt; }
  function stochRound(x, rng) { const t = x * 10, f = Math.floor(t); return (f + (rng() < t - f ? 1 : 0)) / 10; }

  // potential (the ceiling): most players about 4 to 6.5, a few stars 7.5 to 9.4
  function drawPotential(rng, rules, pos) {
    const P = rules.potential;
    if (rng() < P.star.chance[pos]) return Math.round((P.star.min + (P.star.max - P.star.min) * Math.pow(rng(), P.star.curve)) * 10) / 10;
    const v = P.mean + (P.posShift[pos] || 0) + P.sd * (P.posSdMult[pos] ?? 1) * rng.gauss();
    return Math.round(clamp(v, P.min, P.max) * 10) / 10;
  }
  // a young player's starting ratings: low, a little higher when the potential is high
  function rookieRatings(rng, rules, pos, pt) {
    const R = rules.rookie, base = R.ratingMin + (R.ratingMax - R.ratingMin) * rng() + R.potentialPull * (pt - 5);
    const rt = {};
    for (const k of rules.ratingKeys[pos]) rt[k] = clamp(stochRound(base + R.jitter * (rng() * 2 - 1), rng), Math.min(R.floor, pt), pt);
    return rt;
  }
  function newRookie(rng, rules, pos, sl, used, taken, ctx) {
    const pt = drawPotential(rng, rules, pos);
    return { id: mintId(rng, used, ctx), nm: makeName(rng, taken), ps: pos, sl, rt: rookieRatings(rng, rules, pos, pt),
      ag: rng.int(rules.rookie.ageMin, rules.rookie.ageMax), pt, xp: 0, st: 0, cr: [] };
  }

  // ONE offseason of change for one player (his age is already +1).
  // Before the peak age: each rating closes a share of the gap to potential; XP makes the share bigger.
  // After the peak: it falls by the decline table. Small seeded noise. Never above potential.
  function applyYear(p, rules, xpEarned, rng) {
    const G = rules.growth, eff = p.ag - (G.lateShift[p.ps] || 0);
    let share = 0;
    if (eff < G.peakAge) {
      share = eff <= G.startAge ? G.maxShare : G.maxShare * clamp((G.peakAge - eff) / (G.peakAge - G.startAge), 0, 1);
      share *= 1 + G.ptLift * Math.max(0, p.pt - G.ptLiftFrom);        // high-potential players close the gap faster
      const boost = clamp(xpEarned / 100 * rules.xp.boostPer100, 0, rules.xp.maxBoost);
      share = Math.min(G.shareCap, share * (1 + boost));
    }
    const dec = rules.decline.perYearPastPeak, k = eff - G.peakAge;
    for (const key of Object.keys(p.rt)) {
      const r = p.rt[key];
      // round 6 (rules.up): a rating trained above potential is never pulled down by growth; before the peak it stays as it is, after the peak the decline still applies
      const trained = rules.up && r > p.pt + 1e-9;
      let d = eff < G.peakAge ? (trained ? 0 : share * (p.pt - r)) : (k <= 0 ? 0 : -dec[Math.min(k, dec.length - 1)]);
      d += rng.gauss() * G.noiseSd;
      let v = stochRound(r + d, rng);
      if (trained) v = (eff >= G.peakAge && k > 0) ? Math.min(v, r) : r;
      p.rt[key] = clamp(v, Math.min(rules.decline.floor, p.pt), trained ? r : p.pt);
    }
  }

  // INJURIES (1.4). A hurt player carries p.ou = games he still has to miss (1 to 4); the field is absent when he is fit (and in every league with the setting OFF).
  // The starters the team ratings read (the same counts derive() uses; the kicker is not read, so he is never hurt):
  const STARTERS = { QB: 1, RB: 1, TE: 1, WR: 3, OL: 5, DL: 4, LB: 3, DB: 4 };
  // the chance a starter is hurt after one week (or playoff round), by the league setting; the length is 1 to 4 weeks, even odds each.
  // NORMAL = about 0.44 starters a team a week (one new injury every 2 to 2.5 weeks, about one man out at a time); LOW = a third of that.
  const INJ = { LOW: 0.007, NORMAL: 0.02, drop: 2, maxWeeks: 4 };
  // the man who plays for a hurt starter when the team has nobody behind him (the Standard league): the same ratings, 2 lower, never below 1
  const standIn = (p) => { const rt = {}; for (const k in p.rt) rt[k] = Math.max(1, Math.round((p.rt[k] - INJ.drop) * 10) / 10); return { rt }; };
  // one position's starters with the hurt ones swapped out: the next fit man behind them (Full league backups), else a stand-in
  function fillIn(list, n) {
    const bench = list.slice(n).filter((p) => !p.ou);
    return list.slice(0, n).map((p) => (!p.ou ? p : bench.length ? bench.shift() : standIn(p)));
  }

  // A team's offense and defense from its starters: the game's own formula (lgRt).
  // Not stored in the file, worked out when needed. A hurt starter (p.ou) is replaced as above; with nobody hurt this is the same code and numbers as before.
  function derive(team) {
    const by = {};
    for (const p of team.ro) (by[p.ps] = by[p.ps] || []).push(p);
    for (const k in by) by[k].sort((a, b) => a.sl - b.sl);
    if (team.ro.some((p) => p.ou)) for (const k in STARTERS) by[k] = fillIn(by[k], STARTERS[k]);
    const qb = by.QB[0], rb = by.RB[0], te = by.TE[0], wr = by.WR.slice(0, 3);
    const q = (qb.rt.arm + qb.rt.acc) / 2;
    const rc = (wr.reduce((s, w) => s + w.rt.spd + w.rt.cat, 0) + te.rt.spd + te.rt.cat) / 8;
    const ol = mean(by.OL.slice(0, 5).map((p) => p.rt.blk));
    const off = (q + rc + rb.rt.run + ol) / 4;
    const def = mean([...by.DL.slice(0, 4), ...by.LB.slice(0, 3), ...by.DB.slice(0, 4)].map((p) => p.rt.def));
    return { off, def };
  }
  // who is out on a team (changes nothing): [{ id, nm, ps, sl, out }] (out = games still to miss), the starters first by position order
  function injured(L, ti) {
    const out = []; for (const p of L.teams[ti].ro) if (p.ou) out.push({ id: p.id, nm: p.nm, ps: p.ps, sl: p.sl, out: p.ou });
    return out;
  }
  // every hurt player fit again (the offseason, and setting the league to OFF)
  function healAll(L) { for (const t of L.teams) for (const p of t.ro) if (p.ou) delete p.ou; }
  // the injury checks (shared with lg-full): the setting, and every p.ou a whole number 1 to 4 on a starter in a league that has the setting on
  function checkInj(L, bad) {
    if (L.inj !== undefined && L.inj !== 'LOW' && L.inj !== 'NORMAL') bad.push('the injury setting is ' + L.inj);
    for (const t of L.teams) for (const p of t.ro) if (p.ou !== undefined) {
      if (!Number.isInteger(p.ou) || p.ou < 1 || p.ou > INJ.maxWeeks) bad.push(`${p.id} is out ${p.ou} games`);
      if (!L.inj) bad.push(`${p.id} is hurt in a league with injuries off`);
      if (!(STARTERS[p.ps] > p.sl)) bad.push(`${p.id} is hurt but is not a starter`);
    }
  }

  // THE EDGE STEP (kept here, not in the engine): the team edge (times edge.scale) is added to both.
  // This is the pair of numbers the engine's sim is given.
  function effective(team, rules) {
    const d = derive(team), e = (team.ed || 0) * rules.edge.scale;
    return { off: d.off + e, def: d.def + e };
  }

  // 14 weeks: everyone plays everyone twice, 7 home and 7 away (circle method, then the same weeks with home and away swapped)
  function makeSchedule(rng) {
    const order = rng.shuffle([0, 1, 2, 3, 4, 5, 6, 7]), weeks = [];
    let rest = order.slice(1);
    for (let r = 0; r < 7; r++) {
      const row = [order[0], ...rest], games = [];
      for (let i = 0; i < 4; i++) { const a = row[i], b = row[7 - i]; games.push((i + r) % 2 === 0 ? [a, b] : [b, a]); }
      weeks.push(games);
      rest = [rest[rest.length - 1], ...rest.slice(0, -1)];
    }
    return [...weeks, ...weeks.map((g) => g.map(([h, a]) => [a, h]))];
  }


  // =========================================================================================================
  // SHAPES (1.3). A league record may carry L.shape. NO L.shape = the 8-team league above (nothing in that path changed).
  // shape = { k: 'NFL' | 'COLLEGE' | 'CUSTOM', n teams, nc conferences, dv divisions per conference (0 = none), per teams per division
  //           (per conference when dv is 0), games a season, po playoff teams, br brackets (2 = one per conference, then a
  //           cross-conference final; 1 = one bracket), by byes per bracket, hr rounds played at the better seed's park
  //           (later rounds are neutral), noTie, cn conference names, dn division names }
  // Team id = conference * perConf + division * per + slot (the game's own numbering).
  // =========================================================================================================
  const pow2up = (x) => { let p = 1; while (p < x) p *= 2; return p; };
  const log2i = (p) => { let r = 0; while ((1 << r) < p) r++; return r; };
  const CITIES = ['HARBOR','PRAIRIE','GRANITE','MESA','LAKESIDE','SUMMIT','BAYOU','REDWOOD','NEON','IRON','COASTAL','CANYON','TIMBER','DESERT','AMBER','BLUFF','CEDAR','DELTA','EMBER','FROST','GLACIER','HIGHLAND','ISLAND','JADE','MARSH','NORTHERN','ORCHARD','PINE','QUARRY','RIDGE','SILVER','SUNSET','THUNDER','VALLEY','WILLOW','COPPER','CRIMSON','DUSTY','MAPLE','OAK'];
  const MASCOTS = ['HAWKS','FOXES','GIANTS','SCORPIONS','LOONS','YETIS','BARONS','RANGERS','KNIGHTS','OXEN','COMETS','COBRAS','BADGERS','DRAGONS','WOLVES','BISON','OTTERS','LYNX','MARLINS','MOOSE','PIRATES','ROCKETS','SHARKS','STAGS','VIPERS','WARDENS','COUGARS','HORNETS','MUSTANGS','STORM','BANDITS','PILOTS','MINERS','SPARKS','OWLS','PUMAS','HERONS','CRANES','GATORS','IBEX','WASPS','CROWS','MAMMOTHS','SABERS','PHANTOMS','WRANGLERS','MARAUDERS'];
  const ROUND_NAMES = { NFL: ['WILD CARD', 'DIVISIONAL', 'CONF FINAL', 'PIGSKIN BOWL'], COLLEGE: ['FIRST ROUND', 'QUARTERFINAL', 'SEMIFINAL', 'NATIONAL TITLE'] };
  const PRESETS = {
    NFL: { k: 'NFL', n: 32, nc: 2, dv: 4, per: 4, games: 17, po: 14, br: 2, noTie: false, hr: 3, cn: ['PIXEL CONF', 'GRIDIRON CONF'], dn: ['NORTH', 'SOUTH', 'EAST', 'WEST'] },
    COLLEGE: { k: 'COLLEGE', n: 60, nc: 6, dv: 0, per: 10, games: 12, po: 12, br: 1, noTie: true, hr: 1, cn: ['ATLANTIC', 'LAKES', 'MOUNTAIN', 'PACIFIC', 'SOUTHERN', 'PLAINS'], dn: [] },
  };
  const perConf = (S) => (S.dv ? S.dv * S.per : S.per);
  const addBy = (S) => { S.by = pow2up(S.po / S.br) - S.po / S.br; return S; };
  for (const k of Object.keys(PRESETS)) addBy(PRESETS[k]);
  // The rounds of the playoff: the bracket's rounds, plus the cross-conference final when there are two brackets.
  const poRounds = (S) => log2i(pow2up(S.po / S.br)) + (S.br === 2 ? 1 : 0);
  // COLLEGE OPTIONS (1.6), only in leagues with no ties (shape.noTie):
  //   shape.pr = 1   PLAYOFFS BY RANK: the national field is the top of the Top 25 ranking (seeded by it), not conference champions + at-large by record
  //   shape.cp = N   CONFERENCE PLAYOFFS: the best N teams of every conference (2 to 8, by conference record) play a bracket first; its winner is the
  //                  conference champion. These are rounds 0.. of the playoff window, the national rounds follow. Both fields are ABSENT when off.
  const confRounds = (S) => (S && S.cp ? log2i(pow2up(S.cp)) : 0);
  const allRounds = (S) => confRounds(S) + poRounds(S);
  // CONSOLATION (1.7): shape.co = 1, set when a league is made with ONE bracket of 4 playoff teams (a custom league with playoff 4). The two semifinal losers
  // play a second game in the final round (pair 1 of that round, the final stays pair 0). It never changes the champion. Leagues saved before 1.7 have no co: unchanged.
  const hasCons = (S) => !!(S && S.co === 1 && S.br === 1 && S.po === 4);

  // shapeOf('NFL' | 'COLLEGE' | '8' | 'P8' | undefined | { teams, conferences, divisions, games, playoff }) -> { ok, shape, msg }
  //   '8' / 'P8' / undefined / null -> { ok: true, shape: null } (the 8-team league: store nothing)
  //   a custom spec is checked and a short plain message says what is wrong ("60 teams can't split into 7 conferences")
  function shapeOf(spec) {
    if (spec == null || spec === '8' || spec === 'P8' || spec === 8 || spec === '8 TEAMS') return { ok: true, shape: null, msg: '' };
    if (typeof spec === 'string') {
      const k = spec.toUpperCase();
      if (!PRESETS[k]) return { ok: false, shape: null, msg: `no league shape called ${spec}` };
      return { ok: true, shape: addBy(clone(PRESETS[k])), msg: '' };
    }
    if (spec.preset) {        // { preset: 'COLLEGE', rankPlayoffs: true, confPlayoffs: 4 }: a preset with options
      const k = String(spec.preset).toUpperCase();
      if (!PRESETS[k]) return { ok: false, shape: null, msg: `no league shape called ${spec.preset}` };
      return withOptions(addBy(clone(PRESETS[k])), spec);
    }
    if (spec.k && spec.n && spec.nc && spec.po && spec.games && spec.per !== undefined && spec.by !== undefined) return { ok: true, shape: clone(spec), msg: '' };   // an already finished shape record
    const fail = (msg) => ({ ok: false, shape: null, msg });
    const n = spec.teams, nc = spec.conferences, games = spec.games, po = spec.playoff;
    let dv = spec.divisions === undefined ? 0 : spec.divisions;
    if (!Number.isInteger(n) || n < 4 || n > 64 || n % 2) return fail(`${n} teams won't work: use an even number from 4 to 64`);
    if (!Number.isInteger(nc) || nc < 1 || nc > 8) return fail(`${nc} conferences won't work: use 1 to 8`);
    if (n % nc) return fail(`${n} teams can't split into ${nc} conferences`);
    const pc = n / nc;
    if (pc < 2) return fail(`${nc} conferences of ${pc} team is too small: a conference needs at least 2 teams`);
    if (!Number.isInteger(dv) || dv < 0 || dv > 4) return fail(`${dv} divisions won't work: use 0 to 4 per conference`);
    if (dv === 1) dv = 0;                                   // one division per conference is just the conference
    if (dv && pc % dv) return fail(`${pc} teams in a conference can't split into ${dv} divisions`);
    if (dv && pc / dv < 2) return fail(`${dv} divisions of ${pc / dv} team is too small: a division needs at least 2 teams`);
    const maxG = Math.min(17, 2 * (n - 1));
    if (!Number.isInteger(games) || games < 6 || games > 17) return fail(`${games} games won't work: use 6 to 17`);
    if (games > maxG) return fail(`${n} teams can't play ${games} games: the most is ${maxG}`);
    if (!Number.isInteger(po) || po < 2 || po > 16) return fail(`${po} playoff teams won't work: use 2 to 16`);
    if (po > n) return fail(`${po} playoff teams is more than the ${n} teams in the league`);
    const cn = [], dn = [];
    for (let c = 0; c < nc; c++) cn.push(nc === 1 ? 'LEAGUE' : 'CONF ' + String.fromCharCode(65 + c));
    for (let d = 0; d < dv; d++) dn.push('DIV ' + (d + 1));
    const S = { k: 'CUSTOM', n, nc, dv, per: dv ? pc / dv : pc, games, po, br: 1, noTie: !!spec.noTie, hr: Math.max(0, log2i(pow2up(po)) - 1), cn, dn };
    if (po === 4) S.co = 1;      // 1.7: a 4-team playoff gets a consolation game (new leagues only; a finished shape record is taken as it is)
    return withOptions(addBy(S), spec);
  }
  // the college options (see above): spec.rankPlayoffs (true), spec.confPlayoffs (2 to 8). They only work with no ties; a plain message says what is wrong.
  function withOptions(S, spec) {
    const fail = (msg) => ({ ok: false, shape: null, msg });
    const wantPr = !!(spec.rankPlayoffs || spec.pr), cp = spec.confPlayoffs !== undefined ? spec.confPlayoffs : spec.cp;
    if (wantPr || cp) {
      if (!S.noTie) return fail('playoffs by rank and conference playoffs are for leagues with no ties');
    }
    if (wantPr) S.pr = 1;
    if (cp) {
      const pc = perConf(S);
      if (!Number.isInteger(cp) || cp < 2 || cp > 8) return fail(`${cp} conference playoff teams won't work: use 2 to 8`);
      if (S.nc < 2) return fail('conference playoffs need at least 2 conferences');
      if (S.br !== 1) return fail('conference playoffs are not for this league shape');
      if (cp > pc) return fail(`${cp} teams can't make a conference playoff in a conference of ${pc}`);
      S.cp = cp;
    }
    return { ok: true, shape: S, msg: '' };
  }
  // the name of playoff round r (0 = the first round played), for the game's screens
  //  gi (optional, 1.7): the game's place in the round; the second game of a 4-team league's last round is 'CONSOLATION' (the first, gi 0, is the round's own name)
  function roundName(S, r, gi) {
    if (!S) return ['SEMIFINAL', 'FINAL'][r];
    if (gi === 1 && hasCons(S) && r === allRounds(S) - 1) return 'CONSOLATION';
    const rc = confRounds(S);
    if (r < rc) { const fe = rc - 1 - r; return fe === 0 ? 'CONF TITLE' : fe === 1 ? 'CONF SEMIFINAL' : 'CONF ROUND ' + (r + 1); }
    r -= rc;
    if (ROUND_NAMES[S.k]) return ROUND_NAMES[S.k][r];
    const fromEnd = poRounds(S) - 1 - r;
    return fromEnd === 0 ? 'FINAL' : fromEnd === 1 ? 'SEMIFINAL' : fromEnd === 2 ? 'QUARTERFINAL' : 'ROUND ' + (r + 1);
  }
  function teamOfId(S, id) { const pc = perConf(S), cf = Math.floor(id / pc), inC = id % pc; return { cf, dv: S.dv ? Math.floor(inC / S.per) : 0 }; }

  // 64 teams need names: city + mascot from the game's own lists, drawn from a stream of its own (never the player stream); colors from the index
  function shapeTeamDefs(S, rng) {
    const out = [], seen = new Set(); let guard = 0;
    while (out.length < S.n && guard++ < 20000) {
      const nm = rng.pick(CITIES) + ' ' + rng.pick(MASCOTS);
      if (nm.length > 15 || seen.has(nm)) continue;
      seen.add(nm);
      const h = Math.round((out.length * 137.508 + rng() * 20) % 360);
      const cc = shapeCol(h); out.push([nm, cc[0], cc[1]]);
    }
    return out;
  }
  // 1.5: a new league's PRIMARY and SECONDARY are far apart: at least 3:1 (contrast ratio) AND delta E 25 or more in normal, deuteranopia and
  // protanopia vision. The same rule and the same helpers as the game's lgCol / cRat / jClose (v2.52). The first try is the old pair (62/42 and
  // the opposite hue 25/88), so a hue that already passed gives the same colors as before. When it fails, up to 60 pairs come from a tiny
  // generator seeded by the hue ALONE: it never touches the league's streams, so a seed makes exactly the same league (names, players, games) as before.
  const hx6 = (h) => (typeof h === 'string' && /^#[0-9a-fA-F]{6}$/.test(h) ? h : '#808080');
  const rgbOf = (h) => [1, 3, 5].map((i) => parseInt(hx6(h).slice(i, i + 2), 16));
  const lin1 = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  const rLum = (h) => { const [r, g, b] = rgbOf(h).map(lin1); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const cRat = (a, b) => { const x = rLum(a), y = rLum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const lab76 = (h) => { const [r, g, b] = rgbOf(h).map(lin1), f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116),
    X = f((0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047), Y = f(0.2126 * r + 0.7152 * g + 0.0722 * b), Z = f((0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883);
    return [116 * Y - 16, 500 * (X - Y), 200 * (Y - Z)]; };
  const dE76 = (a, b) => { const p = lab76(a), q = lab76(b); return Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]); };
  // Machado 2009, severity 1.0, in linear RGB (same numbers as the game's cbSim)
  const CB_M = { deutan: [[0.367322, 0.860646, -0.227968], [0.280085, 0.672501, 0.047413], [-0.011820, 0.042940, 0.968881]],
    protan: [[0.152286, 1.052583, -0.204868], [0.114503, 0.786281, 0.099216], [-0.003882, -0.048116, 1.051998]] };
  const cbSim = (h, k) => { const l = rgbOf(h).map(lin1), g = (v) => { v = Math.max(0, Math.min(1, v)); return Math.round(255 * (v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055)); };
    return '#' + CB_M[k].map((r) => g(r[0] * l[0] + r[1] * l[1] + r[2] * l[2]).toString(16).padStart(2, '0')).join(''); };
  const jClose = (a, b) => { let m = dE76(a, b); for (const k of ['deutan', 'protan']) m = Math.min(m, dE76(cbSim(a, k), cbSim(b, k))); return m; };
  const colOk = (c, d) => cRat(c, d) >= 3 && jClose(c, d) >= 25;
  function shapeCol(h) {
    const c0 = hsl(h, 62, 42), d0 = hsl((h + 180) % 360, 25, 88); if (colOk(c0, d0)) return [c0, d0];
    let z = (Math.round(h * 1000) ^ 0x9e3779b9) >>> 0;
    const r = () => { z = (z + 0x6D2B79F5) >>> 0; let t = z; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
    const OF = [0, 0, 180, 150, 210, 30, 330];
    for (let i = 0; i < 60; i++) {
      const c = hsl(h, 55 + r() * 35, 30 + r() * 22), o = OF[Math.floor(r() * OF.length)];
      const d = r() < 0.5 ? hsl((h + o) % 360, 25 + r() * 60, 10 + r() * 18) : hsl((h + o) % 360, 25 + r() * 60, 78 + r() * 14);
      if (colOk(c, d)) return [c, d];
    }
    const c = hsl(h, 62, 42); for (const d of ['#ffffff', '#10141f']) if (colOk(c, d)) return [c, d]; return [c, '#ffffff'];
  }
  function hsl(h, s, l) {
    s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l), f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    const x = (v) => Math.round(v * 255).toString(16).padStart(2, '0'); return '#' + x(f(0)) + x(f(8)) + x(f(4));
  }

  // The schedule of a shape: g weeks, EVERY team plays once each week (a perfect matching a week, like the game's own NFL schedule).
  // Games are chosen in this order: division games, then conference games, then the rest (see shapePlan). Weeks are then shuffled.
  //  * division rivals twice (once at each park) when that is at most 40% of the games, else once
  //  * conference games: the other conference opponents, each once, up to 1/2 of what is left (3/4 with no divisions)
  //  * the rest from outside the conference; when a pool runs dry a pair meets a second time, never a third unless nothing else is left
  // Home and away: every team gets floor or ceil of g/2 home games; a pair that meets twice has one game at each park.
  function shapePlan(S) {
    const g = S.games, pc = perConf(S);
    const D = S.dv ? Math.min(2 * (S.per - 1), Math.floor(g * 0.4)) : 0;
    const confPool = S.dv ? pc - S.per : pc - 1;
    const C = S.nc === 1 ? g - D : Math.min(confPool, Math.ceil((g - D) * (S.dv ? 0.5 : 0.75)));
    return { D, C, R: g - D - C };
  }
  function shapeSchedule(S, rng) {
    const n = S.n, g = S.games, pc = perConf(S), plan = shapePlan(S);
    const cf = [], dvOf = [];
    for (let i = 0; i < n; i++) { cf.push(Math.floor(i / pc)); dvOf.push(S.dv ? Math.floor((i % pc) / S.per) : 0); }
    const cat = (a, b) => (cf[a] !== cf[b] ? 2 : S.dv && dvOf[a] === dvOf[b] ? 0 : 1);
    const meet = new Uint8Array(n * n), rounds = [];
    // a group that plays itself (a division, or a conference with no divisions) with an even number of teams: the circle method, so every
    // round is a perfect matching inside each group and nobody is left out (a random search almost never finds a full round robin of 10)
    const circleGroups = (size, of) => { const gs = []; for (let k = 0; k < n / size; k++) { const ids = []; for (let i = 0; i < n; i++) if (of(i) === k) ids.push(i); gs.push(rng.shuffle(ids)); } return gs; };
    const circleRound = (gs, r) => { const out = []; for (const o of gs) { const m = o.length, rest = o.slice(1), q = r % (m - 1), row = [o[0], ...rest.slice(q).concat(rest.slice(0, q))]; for (let i = 0; i < m / 2; i++) out.push([row[i], row[m - 1 - i]]); } return out; };
    const divCircle = S.dv && S.per % 2 === 0 ? circleGroups(S.per, (i) => Math.floor(i / S.per)) : null;
    const confCircle = !S.dv && pc % 2 === 0 ? circleGroups(pc, (i) => Math.floor(i / pc)) : null;
    const stageOf = []; for (let r = 0; r < g; r++) stageOf.push(r < plan.D ? 0 : r < plan.D + plan.C ? 1 : 2);
    for (let r = 0; r < g; r++) {
      const s = stageOf[r], rIn = r - (s === 0 ? 0 : s === 1 ? plan.D : plan.D + plan.C), dm = S.per > 1 ? Math.floor(rIn / Math.max(1, S.per - 1)) : 0;
      const cost = (a, b) => { const c = cat(a, b), m = meet[a * n + b], allowed = s === 0 && c === 0 ? dm : 0;
        return (c === s ? 0 : c > s ? 3 * (c - s) : 8) + 50 * Math.max(0, m - allowed); };
      // SPEED LOOP: what each pair would cost is worked out once a round (meet does not change inside a round); same draws, same schedule
      const search = !(s === 0 && divCircle) && !(s === 1 && confCircle), CM = search ? new Int32Array(n * n) : null;
      if (CM) for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) CM[a * n + b] = CM[b * n + a] = cost(a, b);
      let best = null, bestCost = Infinity;
      if (s === 0 && divCircle) { best = circleRound(divCircle, rIn); bestCost = 0; }
      else if (s === 1 && confCircle) { best = circleRound(confCircle, rIn); bestCost = 0; }
      else for (let attempt = 0; attempt < 40; attempt++) {
        const order = rng.shuffle([...Array(n).keys()]), used = new Uint8Array(n), pairs = [];
        for (const t of order) {
          if (used[t]) continue;
          let bc = Infinity, cand = [];
          for (let u = 0; u < n; u++) { if (u === t || used[u]) continue; const c = CM[t * n + u]; if (c < bc) { bc = c; cand = [u]; } else if (c === bc) cand.push(u); }
          const u = cand[Math.floor(rng() * cand.length)]; used[t] = used[u] = 1; pairs.push([t, u]);
        }
        const K = 60 * n; let sum = 0; for (const p of pairs) sum += CM[p[0] * n + p[1]];
        for (let it = 0; it < K; it++) {
          if (sum === 0) { for (; it < K; it++) { rng(); rng(); } break; }   // nothing left to better: only the draws of the rest, so the stream stays where it was
          const i = Math.floor(rng() * pairs.length), j = Math.floor(rng() * pairs.length); if (i === j) continue;
          const P = pairs[i], Q = pairs[j], a = P[0], b = P[1], c = Q[0], d = Q[1], cur = CM[a * n + b] + CM[c * n + d], x1 = CM[a * n + c] + CM[b * n + d], x2 = CM[a * n + d] + CM[b * n + c];
          if (x1 < cur && x1 <= x2) { pairs[i] = [a, c]; pairs[j] = [b, d]; sum += x1 - cur; } else if (x2 < cur) { pairs[i] = [a, d]; pairs[j] = [b, c]; sum += x2 - cur; }
        }
        const tot = sum;
        if (tot < bestCost) { bestCost = tot; best = pairs; }
        if (tot === 0) break;
      }
      for (const [a, b] of best) { meet[a * n + b]++; meet[b * n + a]++; }
      rounds.push(best);
    }
    // orientation: first meeting of a pair by a coin, a second meeting the other way round
    const first = new Map(), G = [];     // G: { r, h, a }
    rounds.forEach((pairs, r) => pairs.forEach(([x, y]) => {
      const key = Math.min(x, y) * n + Math.max(x, y);
      let h, a;
      if (first.has(key)) { const f = G[first.get(key)]; h = f.a; a = f.h; } else { if (rng() < 0.5) { h = x; a = y; } else { h = y; a = x; } first.set(key, G.length); }
      G.push({ r, h, a });
    }));
    const dblKey = (e) => meet[e.h * n + e.a] > 1;
    const home = new Array(n).fill(0); for (const e of G) home[e.h]++;
    const lo = Math.floor(g / 2), hi = Math.ceil(g / 2);
    // move one home game along a path of single-meeting games from a team with too many to one with room (and the other way round)
    function fix(over) {
      for (let pass = 0; pass < 2; pass++) {
        for (const t of [...Array(n).keys()]) {
          if (over ? home[t] <= hi : home[t] >= lo) continue;
          const prev = new Map([[t, null]]), q = [t]; let found = -1;
          while (q.length && found < 0) {
            const x = q.shift();
            for (let i = 0; i < G.length && found < 0; i++) {
              const e = G[i]; if (pass === 0 && dblKey(e)) continue;
              const from = over ? e.h : e.a, to = over ? e.a : e.h;       // over: x gives a home game to its away opponent; under: x takes one from its home opponent
              if (from !== x || prev.has(to)) continue;
              prev.set(to, i); q.push(to);
              if (over ? home[to] < hi : home[to] > lo) found = to;
            }
          }
          if (found < 0) continue;
          for (let x = found; prev.get(x) !== null; ) { const e = G[prev.get(x)]; const from = over ? e.h : e.a; [e.h, e.a] = [e.a, e.h]; x = from; }
          home[t] += over ? -1 : 1; home[found] += over ? 1 : -1;
          return true;
        }
      }
      return false;
    }
    for (let guard = 0; guard < 4 * n * g; guard++) { if (!fix(true) && !fix(false)) break; }
    const weeks = []; for (let r = 0; r < g; r++) weeks.push([]);
    for (const e of G) weeks[e.r].push([e.h, e.a]);
    for (const w of weeks) w.sort((p, q) => Math.min(p[0], p[1]) - Math.min(q[0], q[1]));
    return rng.shuffle(weeks);
  }
  // 1.12 A GOOD ORDER OF THE WEEKS (rules.sched = 2). The makers above decide who plays whom; this decides WHEN and WHERE, whole numbers and the given
  // stream only, so every device gets the same schedule. Before, 7 of the 8 teams of the 8-team league had 7 home games in a row and 7 away games in a row,
  // and an NFL league had about 4 pairs a season that met in two weeks running.
  //  * a pair never meets again within 3 weeks when the games allow it (4 teams or a very small league: as far apart as possible)
  //  * a pair that meets twice has one game at each park; every team gets floor or ceil of half its games at home
  //  * no more than 3 home or 3 away games in a row (2 or fewer where possible)
  // A league keeps the old order until its next offseason (rules.sched is set there); a league in the cloud has it from its first season or never.
  const RUN = [0, 0, 0, 2, 30, 80, 200];      // the cost of a run of home (or away) games by its length
  function runCost(line) { let c = 0, r = 0, p = -1; for (const x of line) { if (x === p) r++; else { if (r) c += RUN[Math.min(r, 6)]; r = 1; p = x; } } return c + RUN[Math.min(r, 6)]; }
  function gapCost(d) { return d === 1 ? 60 : d === 2 ? 20 : d === 3 ? 6 : 0; }
  // the whole cost of a schedule (0 = perfect), for the checks and for whoever moves a week (n = teams)
  function schedCost(weeks, n) {
    let c = 0; const at = new Map(), line = Array.from({ length: n }, () => []);
    weeks.forEach((w, k) => w.forEach(([h, a]) => { line[h].push(1); line[a].push(0); const q = Math.min(h, a) * n + Math.max(h, a); if (at.has(q)) c += gapCost(k - at.get(q)); at.set(q, k); }));
    for (const l of line) c += runCost(l);
    return c;
  }
  // who plays whom, for groups with an odd number of teams (a division or a conference of 3, 5 ...): rivals met 0 or 3 times there. Swaps two games of one week at a time.
  function evenMeet(S, weeks, rng) {
    const n = S.n, pc = perConf(S), g = S.games, plan = shapePlan(S), T = S.dv ? Math.max(1, Math.round(plan.D / (S.per - 1))) : 0, meet = new Uint8Array(n * n);
    const cat = (a, b) => (Math.floor(a / pc) !== Math.floor(b / pc) ? 2 : S.dv && Math.floor((a % pc) / S.per) === Math.floor((b % pc) / S.per) ? 0 : 1);
    const f = (a, b, m) => (cat(a, b) === 0 ? 10 * (m - T) * (m - T) : 4 * m * (m - 1) + (cat(a, b) === 1 && m === 0 ? 1 : 0));
    const add = (a, b, d) => { meet[a * n + b] += d; meet[b * n + a] += d; }, step = (a, b, d) => { const m = meet[a * n + b]; const x = f(a, b, m + d) - f(a, b, m); add(a, b, d); return x; };
    for (const w of weeks) for (const [a, b] of w) add(a, b, 1);
    for (let it = 0; it < 400 * n * g / 10; it++) {
      const w = weeks[Math.floor(rng() * g)], i = Math.floor(rng() * w.length), j = Math.floor(rng() * w.length), flip = rng() < 0.5; if (i === j) continue;
      const [a, b] = w[i], [c, d] = w[j], x = flip ? d : c, y = flip ? c : d;
      const dl = step(a, b, -1) + step(c, d, -1) + step(a, x, 1) + step(b, y, 1);
      if (dl <= 0) { w[i] = [a, x]; w[j] = [b, y]; } else { step(a, x, -1); step(b, y, -1); step(a, b, 1); step(c, d, 1); }
    }
  }
  function orderWeeks(shape, weeks, rng) {
    const g = weeks.length, n = shape ? shape.n : 8;
    weeks = weeks.map((w) => w.map((p) => p.slice()));
    if (shape && n > 2 && ((shape.dv && shape.per % 2) || (!shape.dv && shape.nc > 1 && perConf(shape) % 2))) evenMeet(shape, weeks, rng);
    // 1. the order of the weeks: rematches far apart
    const pairs = new Map(); weeks.forEach((w, k) => w.forEach(([h, a]) => { const q = Math.min(h, a) * n + Math.max(h, a); if (!pairs.has(q)) pairs.set(q, []); pairs.get(q).push(k); }));
    const same = Array.from({ length: g }, () => new Int32Array(g));       // same[i][j]: how many pairs meet in both week i and week j
    for (const v of pairs.values()) for (const i of v) for (const j of v) if (i !== j) same[i][j]++;
    let ord = rng.shuffle([...Array(g).keys()]);
    const near = (o) => { let c = 0; for (let d = 1; d <= 3; d++) for (let i = 0; i + d < g; i++) c += same[o[i]][o[i + d]] * gapCost(d); return c; };
    let best = ord.slice(), bc = near(ord);
    for (let t = 0; t < 12 && bc > 0; t++) {
      let c = near(ord);
      for (let it = 0; it < 60 * g && c > 0; it++) {
        const i = Math.floor(rng() * g), j = Math.floor(rng() * g); if (i === j) continue;
        const o = ord.slice(); if (it % 2) [o[i], o[j]] = [o[j], o[i]]; else o.splice(j, 0, o.splice(i, 1)[0]);
        const x = near(o); if (x <= c) { ord = o; c = x; }
      }
      if (c < bc) { bc = c; best = ord.slice(); }
      ord = rng.shuffle(ord);
    }
    weeks = best.map((k) => weeks[k]);
    // 2. home and away: H[t][w] = 1 at home. A move turns one game round, or both games of a pair that meets twice
    const H = Array.from({ length: n }, () => new Uint8Array(g)), games = [], twin = new Map(), home = new Int32Array(n), lo = Math.floor(g / 2), hi = Math.ceil(g / 2);
    weeks.forEach((w, k) => w.forEach(([h, a]) => { const q = Math.min(h, a) * n + Math.max(h, a), id = games.length, e = { k, h, a, tw: -1 };
      if (twin.has(q)) { const o = twin.get(q); e.tw = o; games[o].tw = id; twin.delete(q); if (games[o].h === h) { e.h = a; e.a = h; } } else twin.set(q, id);      // the second game is at the other park
      games.push(e); H[e.h][k] = 1; home[e.h]++; }));
    const of = Array.from({ length: n }, () => []); for (const e of games) { of[e.h].push(e); of[e.a].push(e); }
    const cost = (t) => { const d = home[t] < lo ? lo - home[t] : home[t] > hi ? home[t] - hi : 0; return runCost(H[t]) + 300 * d * d; }, cur = new Int32Array(n);
    let tot = 0; for (let t = 0; t < n; t++) tot += (cur[t] = cost(t));
    const turn = (e) => { H[e.h][e.k] = 0; H[e.a][e.k] = 1; home[e.h]--; home[e.a]++; const h = e.h; e.h = e.a; e.a = h; };
    // a little worse is allowed at first (the allowance falls to 0), so it does not get stuck; the best one seen is kept
    let bt = tot, keep = games.map((e) => e.h); const N = 120 * games.length;
    for (let it = 0; it < N && bt > 0; it++) {
      const e = games[Math.floor(rng() * games.length)], f = e.tw >= 0 ? games[e.tw] : null, u = [e.h, e.a], ring = [];
      turn(e); if (f) turn(f);
      else if (rng() < 0.8) {        // a ring: the team that lost its home game gets one back from the next team, until the team that won one gives it (so everybody keeps his number of home games)
        let w = u[0]; const end = u[1];
        for (let s = 0; s < 6 && w !== end; s++) {
          const l = of[w], o = Math.floor(rng() * l.length); let c = null;
          for (let i = 0; i < l.length; i++) { const y = l[(o + i) % l.length]; if (y.tw >= 0 || y.a !== w || y === e || ring.includes(y)) continue; if (y.h === end) { c = y; break; } if (!c) c = y; }
          if (!c) break;
          turn(c); ring.push(c); w = c.a; u.push(w);
        }
      }
      let x = 0, was = 0; const z = u.filter((t, i) => u.indexOf(t) === i); for (const t of z) { x += cost(t); was += cur[t]; }
      const allow = it < N * 0.7 ? Math.floor(3 * (N * 0.7 - it) / (N * 0.7) * rng()) * 2 : 0;
      if (x - was <= allow) { tot += x - was; for (const t of z) cur[t] = cost(t); if (tot < bt) { bt = tot; keep = games.map((y) => y.h); } }
      else { for (const y of ring) turn(y); if (f) turn(f); turn(e); }
    }
    games.forEach((e, i) => { if (e.h !== keep[i]) { e.a = e.h; e.h = keep[i]; } });
    const out = weeks.map(() => []); for (const e of games) out[e.k].push([e.h, e.a]);
    for (const w of out) w.sort((p, q) => Math.min(p[0], p[1]) - Math.min(q[0], q[1]));
    return out;
  }
  // the schedule of a league record (or of a shape): the 8-team round robin when there is no shape. rules (optional): with rules.sched the weeks get the good order (1.12)
  const scheduleFor = (shape, rng, rules) => { const w = shape ? shapeSchedule(shape, rng) : makeSchedule(rng); return rules && rules.sched ? orderWeeks(shape, w, rng) : w; };

  const newCtx = () => ({ ever: new Set(), minted: 0, reused: 0 });
  const usedIds = (L) => { const s = new Set(); for (const t of L.teams) for (const p of t.ro) s.add(p.id); for (const [, id] of L.rtd) s.add(id); return s; };

  // Games and wins per team index, from the results of the season so far (regular season and playoffs).
  // XP is never stored: the league record keeps every player's xp at 0 and the offseason works it out from this.
  function tally(L) {
    const games = L.teams.map(() => 0), wins = L.teams.map(() => 0);
    for (const r of L.res) { games[r.h]++; games[r.a]++; if (r.sc[0] > r.sc[1]) wins[r.h]++; else if (r.sc[0] < r.sc[1]) wins[r.a]++; }
    return { games, wins };
  }

  // shaped leagues: the team count, every team's place, the schedule (one game a week for everyone, g games, home and away within one of even),
  // the standings (wins = losses over the league) and, when the playoffs are over, a champion
  function checkShape(L, bad) {
    const S = L.shape, g = S.games;
    if (L.teams.length !== S.n) bad.push(`${L.teams.length} teams, the shape says ${S.n}`);
    L.teams.forEach((t, i) => { const p = teamOfId(S, i); if (t.id !== i || t.cf !== p.cf || t.dv !== p.dv) bad.push(`${t.nm} is in the wrong place (conference ${t.cf}, division ${t.dv})`); });
    if (L.sch.length !== g) bad.push(`the schedule has ${L.sch.length} weeks, the shape says ${g}`);
    const home = L.teams.map(() => 0), playedBy = L.teams.map(() => 0);
    L.sch.forEach((wk, w) => {
      const seen = new Set();
      for (const [h, a] of wk) { if (h === a) bad.push(`week ${w + 1}: team ${h} plays itself`); for (const x of [h, a]) { if (seen.has(x)) bad.push(`week ${w + 1}: team ${x} twice`); seen.add(x); playedBy[x]++; } home[h]++; }
      if (seen.size !== S.n) bad.push(`week ${w + 1}: ${seen.size} teams play, not ${S.n}`);
    });
    L.teams.forEach((t, i) => { if (playedBy[i] !== g) bad.push(`${t.nm} plays ${playedBy[i]} games, not ${g}`); if (home[i] < Math.floor(g / 2) || home[i] > Math.ceil(g / 2)) bad.push(`${t.nm} has ${home[i]} home games of ${g}`); });
    if (L.ph === 'done' || L.wk >= g) {
      const sum = (k) => L.teams.reduce((s, t) => s + t.rc[k], 0);
      if (sum(0) !== sum(1)) bad.push(`wins ${sum(0)} are not losses ${sum(1)}`);
      if (sum(3) !== sum(4)) bad.push('points for and against differ');
      L.teams.forEach((t) => { const gm = t.rc[0] + t.rc[1] + t.rc[2]; if (gm !== g && L.wk >= g) bad.push(`${t.nm} has ${gm} results, not ${g}`); });
    }
    if (L.ph === 'done' && (!L.po || L.po.ch == null)) bad.push('the playoffs are over but there is no champion');
    if (S.noTie && L.teams.some((t) => t.rc[2] > 0)) bad.push('a tie in a league that has no ties');
    if (S.pr !== undefined && S.pr !== 1) bad.push('shape.pr must be 1 or absent');
    if (S.cp !== undefined && (!Number.isInteger(S.cp) || S.cp < 2 || S.cp > Math.min(8, perConf(S)) || S.nc < 2 || S.br !== 1)) bad.push('shape.cp is ' + S.cp);
    if ((S.pr || S.cp) && !S.noTie) bad.push('playoffs by rank / conference playoffs in a league with ties');
    if (S.co !== undefined && (S.co !== 1 || S.po !== 4 || S.br !== 1)) bad.push('shape.co is ' + S.co);
    if (L.pl !== undefined) {
      const m = Math.min(25, S.n), okList = (a, len) => Array.isArray(a) && a.length === len && a.every((x) => Number.isInteger(x) && x >= 0 && x < S.n) && new Set(a).size === len;
      if (!S.noTie) bad.push('a poll in a league with ties');
      else if (!L.pl || !Number.isInteger(L.pl.w) || !okList(L.pl.r, m) || !(L.pl.p.length === 0 || okList(L.pl.p, m))) bad.push('the poll is not a list of ' + m + ' different teams');
    }
  }

  // The checks that need no files. Returns a list of problems (empty = fine).
  function checkLeague(L) {
    const bad = [], rules = L.rules, ids = new Set();
    checkInj(L, bad);
    for (const t of L.teams) {
      if (t.ro.length !== 23) bad.push(`${t.nm} has ${t.ro.length} players`);
      for (const [pos, n] of rules.positions) {
        const ps = t.ro.filter((p) => p.ps === pos).sort((a, b) => a.sl - b.sl);
        if (ps.length !== n || ps.some((p, i) => p.sl !== i)) bad.push(`${t.nm} ${pos} slots wrong`);
      }
      for (const p of t.ro) {
        if (ids.has(p.id)) bad.push('duplicate id ' + p.id); ids.add(p.id);
        for (const [k, v] of Object.entries(p.rt)) {
          if (!(v >= 1 && v <= 10)) bad.push(`${p.id} ${k} ${v} outside 1 to 10`);
          if (v > p.pt + (rules.up ? rules.up.over : 0) + 1e-9) bad.push(`${p.id} ${k} ${v} above potential ${p.pt}`);
          if (Math.abs(v * 10 - Math.round(v * 10)) > 1e-6) bad.push(`${p.id} ${k} ${v} not one decimal`);
        }
      }
    }
    for (const [, id] of L.rtd) if (ids.has(id)) bad.push('retired id is live: ' + id);
    if (L.shape) checkShape(L, bad);
    return bad;
  }

  // ------------------------------------------------------------ everything that needs the engine
  function make(E) {
    if (!E || !E.mulberry32 || !E.seedFor || !E.gauss || !E.game) throw new Error('lg-std: the engine is missing mulberry32, seedFor, gauss or game');

    // A random stream for one purpose: always E.mulberry32(E.seedFor(rs, season, kind, n)).
    // The normal draw is the engine's gauss, fed by the same stream.
    function stream(rs, season, kind, n = 0) {
      const r = E.mulberry32(E.seedFor(rs, season, kind, n));
      r.gauss = () => E.gauss(r);
      r.int = (a, b) => a + Math.floor(r() * (b - a + 1));
      r.pick = (arr) => arr[Math.floor(r() * arr.length)];
      r.shuffle = (arr) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
      return r;
    }

    // ---- one game. The ONLY place a score is made: the engine's lgGame. Draws depend only on rs, season, week, gameIndex.
    // The home team is first (hfa true = home advantage for it); playoff = no ties (the engine adds 3 for a random side).
    // The engine is handed a small stub in place of the league record (see GAME_STUB); the seed is passed as rs.
    // hfa: true = home advantage for h (the 8-team league always); null = neutral park (the later rounds of a shaped league)
    function scoreGame(L, rt, week, gi, h, a, playoff, hfa = true) {
      // 1.13 THE BETTER TEAM COUNTS MORE (rules.sf, 2 = twice; absent or 1 = as before). Both sides are scaled alike, so the points a game stay. The hidden seasons (before 1) play as before: the same seed makes the same players.
      const sf = L.ssn >= 1 && L.rules.sf > 0 ? L.rules.sf : 1, r0 = rt; if (sf !== 1) rt = (i) => { const x = r0(i); return { ...x, off: x.off * sf, def: x.def * sf }; };
      const sc = E.game(L.shape && L.shape.noTie ? GAME_STUB_NOTIE : GAME_STUB, L.rs, L.ssn, week, gi, rt, h, a, playoff, hfa);
      // 1.15 SCORES LIKE REAL FOOTBALL (rules.sn = 1; absent or 0 = as before; the owner's yes, Jan 1, 2027): see realScore. A level game is made usual first, then overtime adds its 3 or 7.
      const sn = L.ssn >= 1 && L.rules.sn > 0, q = sn ? realScore(sc) : sc;
      return q[0] === q[1] && !playoff ? overtime(L, rt, week, gi, h, a, q, hfa) : q;
    }
    // 1.9 OVERTIME for a level regular-season score (ties-allowed leagues; playoffs and no-tie shapes never reach here level).
    // NFL style: a coin toss, BOTH teams get one possession, then sudden death, at most OT_POSS possessions (about a 10-minute period).
    // Each possession: a touchdown (7) or a field goal (3) with chances from the same matchup numbers as the engine's game
    // (expected points = mu / OT_PER_GAME, split TD : FG = 1 : OT_FG). Its own seeded stream, so no other game moves;
    // a game that was not level draws nothing new. Level after OT_POSS possessions = a tie (about 10% of overtimes).
    const OT_POSS = 5, OT_PER_GAME = 11, OT_FG = 0.75;
    // 1.15 each side gets the nearest score football teams really end on (3 and 7 at a time). The same side wins and a level game stays level: no draw, so nothing else in the league moves but points.
    const USUAL = [0, 3, 6, 7, 9, 10, 13, 14, 16, 17, 19, 20, 21, 23, 24, 26, 27, 28, 30, 31, 33, 34, 35, 37, 38, 40, 41, 42, 44, 45, 48, 49, 51, 52, 55, 56, 59];
    function realScore(sc) {
      const ix = (x) => { let b = 0; for (let i = 1; i < USUAL.length; i++) if (Math.abs(USUAL[i] - x) < Math.abs(USUAL[b] - x)) b = i; return b; };
      let p = ix(sc[0]), q = ix(sc[1]);
      if (p === q && sc[0] !== sc[1]) { if (sc[0] > sc[1]) { if (p < USUAL.length - 1) p++; else q--; } else if (q < USUAL.length - 1) q++; else p--; }
      return [USUAL[p], USUAL[q]];
    }
    function overtime(L, rt, week, gi, h, a, sc, hfa) {
      const r = E.mulberry32(E.seedFor(L.rs, L.ssn, K.OT, week * 1000 + gi)), t = [rt(h), rt(a)], hv = hfa === true ? 1.2 : hfa === false ? -1.2 : 0;
      const mu = (o, d, x) => Math.max(6, Math.min(40, 22 + (o - d) * 2.4 + x));
      const ep = [mu(t[0].off, t[1].def, hv), mu(t[1].off, t[0].def, -hv)].map((m) => m / OT_PER_GAME / (7 + 3 * OT_FG));
      const s = [sc[0], sc[1]];
      let p = r() < 0.5 ? 0 : 1;
      for (let i = 0; i < OT_POSS; i++, p = 1 - p) {
        const x = r();
        if (x < ep[p]) s[p] += 7; else if (x < ep[p] * (1 + OT_FG)) s[p] += 3;
        if (i >= 1 && s[0] !== s[1]) break;
      }
      return s;
    }
    // the rating function handed to the engine: team id -> { off, def } with the edge already added
    function ratingFn(L) { const eff = L.teams.map((t) => effective(t, L.rules)); return (id) => eff[id]; }

    // ---- standings
    function record(L, wk, h, a, sc, playoff, src = 'sim') {
      L.res.push({ wk, h, a, sc: [sc[0], sc[1]], src });
      if (playoff) return;
      const H = L.teams[h].rc, A = L.teams[a].rc;
      H[3] += sc[0]; H[4] += sc[1]; A[3] += sc[1]; A[4] += sc[0];
      if (sc[0] > sc[1]) { H[0]++; A[1]++; } else if (sc[0] < sc[1]) { H[1]++; A[0]++; } else { H[2]++; A[2]++; }
    }
    // team ids, best first: win share (ties count half), then points difference, then a seeded draw
    function rank(L, tag) {
      if (L.shape) return shapeTable(L, tag).order;
      const rng = stream(L.rs, L.ssn, K.TIEBREAK, tag), draw = L.teams.map(() => rng());
      const key = (t, i) => [(t.rc[0] + 0.5 * t.rc[2]) / Math.max(1, t.rc[0] + t.rc[1] + t.rc[2]), t.rc[3] - t.rc[4], draw[i]];
      return L.teams.map((t, i) => [i, key(t, i)]).sort((a, b) => b[1][0] - a[1][0] || b[1][1] - a[1][1] || b[1][2] - a[1][2]).map((x) => x[0]);
    }

    // ---- shaped leagues: standings order and the playoff field (never used when there is no L.shape)
    // key: win share (ties half), points difference, then the same seeded draw as the 8-team rank; conference win share first where a conference champion is wanted
    function shapeTable(L, tag) {
      const rng = stream(L.rs, L.ssn, K.TIEBREAK, tag), draw = L.teams.map(() => rng()), nG = L.sch.length;
      const pct = L.teams.map((t) => (t.rc[0] + 0.5 * t.rc[2]) / Math.max(1, t.rc[0] + t.rc[1] + t.rc[2])), pd = L.teams.map((t) => t.rc[3] - t.rc[4]);
      const cw = L.teams.map(() => 0), cg = L.teams.map(() => 0);
      for (const r of L.res) if (r.wk < nG && L.teams[r.h].cf === L.teams[r.a].cf) { cg[r.h]++; cg[r.a]++; if (r.sc[0] > r.sc[1]) cw[r.h] += 1; else if (r.sc[0] < r.sc[1]) cw[r.a] += 1; else { cw[r.h] += 0.5; cw[r.a] += 0.5; } }
      const cpct = L.teams.map((t, i) => (cg[i] ? cw[i] / cg[i] : 0));
      const cmp = (a, b) => pct[b] - pct[a] || pd[b] - pd[a] || draw[b] - draw[a];
      const cmpConf = (a, b) => cpct[b] - cpct[a] || cmp(a, b);
      return { cmp, cmpConf, cpct, pct, order: L.teams.map((t, i) => i).sort(cmp) };
    }
    // the groups of the standings, each best first: { overall, conf: [[ids]], div: [[[ids]]] } (with no divisions a conference is ordered by its conference record)
    function standings(L, tag = 0) {
      const S = L.shape; if (!S) throw new Error('lg-std: standings() is for shaped leagues; the 8-team league uses rank()');
      const T = shapeTable(L, tag), conf = [], div = [];
      for (let c = 0; c < S.nc; c++) {
        const ids = T.order.filter((i) => L.teams[i].cf === c);
        conf.push(S.dv || S.nc === 1 ? ids : ids.slice().sort(T.cmpConf));
        div.push(S.dv ? Array.from({ length: S.dv }, (_, d) => ids.filter((i) => L.teams[i].dv === d)) : [ids.slice()]);
      }
      return { overall: T.order, conf, div };
    }
    // the playoff field: a list of brackets, each a list of team ids in seed order.
    //  divisions: the division winners first (best record first), then the best of the rest (wild cards);
    //  no divisions, several conferences: the conference champions (best conference record) + at-large, the best champions take the byes;
    //  one conference and no divisions: simply the best records.   br 2 = a bracket per conference.
    function seedBrackets(L, tag, champs) {
      const S = L.shape, T = shapeTable(L, tag), perB = S.po / S.br, out = [];
      for (let c = 0; c < S.br; c++) {
        const pool = T.order.filter((i) => S.br === 1 || L.teams[i].cf === c);
        let autos = [];
        if (S.dv) {
          const groups = new Map(); for (const i of pool) { const k = L.teams[i].cf * 10 + L.teams[i].dv; if (!groups.has(k)) groups.set(k, i); }   // pool is already in order: first = winner
          autos = [...groups.values()].sort(T.cmp);
        } else if (S.nc > 1) {
          const groups = new Map(); for (const i of pool.slice().sort(T.cmpConf)) { if (!groups.has(L.teams[i].cf)) groups.set(L.teams[i].cf, i); }
          if (champs) champs.forEach((id, c) => groups.set(c, id));      // conference playoffs: the winner of the conference bracket is the champion
          autos = [...groups.values()].sort(T.cmp);
        }
        autos = autos.slice(0, perB);
        const rest = pool.filter((i) => !autos.includes(i)).slice(0, perB - autos.length);
        if (S.dv || !autos.length) out.push([...autos, ...rest]);
        else out.push([...autos.slice(0, S.by), ...[...autos.slice(S.by), ...rest].sort(T.cmp)]);
      }
      return out;
    }
    // ---- THE TOP 25 (leagues with no ties; 1.6). A rating for every team from the games so far, then the best 25 (all of them when fewer).
    // Each game counts as a capped margin with a win bonus (a win is worth 6 plus 0.6 a point of margin, the margin capped at 24), and the ratings are
    // solved together (Massey style), so strength of schedule is inside: beating a team that beats everybody counts for more.
    // One game's weight on the team's own preseason strength is POLL.prior (the first week of the season is that strength alone).
    const POLL = { win: 6, mult: 0.6, cap: 24, prior: 1, perUnit: 2.7, sweeps: 80, size: 25 };
    // preseason strength in points a game: the team's offense + defense (the injury list does not matter: the same all season)
    function pollPrior(L) {
      const full = (t) => Object.keys(STARTERS).every((k) => t.ro.some((p) => p.ps === k));      // 1.14: a team in the middle of its offseason may have nobody at a position: it counts as average
      const raw = L.teams.map((t) => { if (!full(t)) return null; const e = effective({ ...t, ro: t.ro.some((p) => p.ou) ? t.ro.map((p) => (p.ou ? { ...p, ou: undefined } : p)) : t.ro }, L.rules); return e.off + e.def; });
      const ok = raw.filter((x) => x !== null), m = ok.length ? ok.reduce((a, b) => a + b, 0) / ok.length : 0;
      return raw.map((x) => (x === null ? 0 : POLL.perUnit * (x - m)));
    }
    // the whole ranking, best first (all teams), from the games of the weeks before `lim` (a week number: regular season + conference rounds)
    function pollOrder(L, lim) {
      const n = L.teams.length, s0 = pollPrior(L), g = new Array(n).fill(0), e = new Array(n).fill(0), nb = L.teams.map(() => []);
      for (const r of L.res) {
        if (r.wk >= lim) continue;
        const m = r.sc[0] - r.sc[1]; if (!m) continue;
        const v = (m > 0 ? 1 : -1) * (POLL.win + POLL.mult * Math.min(Math.abs(m), POLL.cap));
        g[r.h]++; g[r.a]++; e[r.h] += v; e[r.a] -= v; nb[r.h].push(r.a); nb[r.a].push(r.h);
      }
      const x = s0.slice();
      for (let k = 0; k < POLL.sweeps; k++) for (let i = 0; i < n; i++) { let sum = POLL.prior * s0[i] + e[i]; for (const j of nb[i]) sum += x[j]; x[i] = sum / (g[i] + POLL.prior); }
      const pd = L.teams.map((t) => t.rc[3] - t.rc[4]);
      return L.teams.map((t, i) => i).sort((a, b) => x[b] - x[a] || pd[b] - pd[a] || a - b);
    }
    const pollLimit = (L) => L.sch.length + confRounds(L.shape);
    // the league record's poll: L.pl = { w: weeks counted (0 = preseason), r: [team ids, best first, 25 or fewer], p: [the list a week ago, or []] }
    const hasPoll = (L) => !!(L.shape && L.shape.noTie);
    // 1.14 THE CHAMPION IS NUMBER 1 WHEN THE SEASON IS OVER (owner, Dec 31, 2026), as in real college: after the national final he goes to the front, the others keep their order.
    // w = pollLimit + 1 says so, and p is the final ranking before the playoffs (the field of a league with playoffs by rank is read from it). CHAMP1 = false: as before.
    const CHAMP1 = true;
    function pollChamp(L) { if (!CHAMP1 || !hasPoll(L) || !L.pl || !L.po || L.po.ch == null) return; const w = pollLimit(L); if (L.pl.w !== w) return; const q = L.pl.r; L.pl = { w: w + 1, r: [L.po.ch, ...q.filter((i) => i !== L.po.ch)].slice(0, q.length), p: q }; }
    function pollTop(L) { return pollOrder(L, pollLimit(L)).slice(0, Math.min(POLL.size, L.teams.length)); }
    // after one regular-season week or conference round (w = the weeks counted)
    // 1.14: L.plx = the poll as it was stored, while a league is played again from its stored weeks (lg-cloud): nothing is worked out anew up to its week
    function pollStep(L, w) { if (!hasPoll(L)) return; if (L.plx && w <= L.plx.w) { L.pl = { ...clone(L.plx), w }; return; } const prev = L.pl ? L.pl.r : []; L.pl = { w, r: pollTop(L), p: prev }; }
    // a new season: the preseason list from strength alone
    function pollStart(L) { if (!hasPoll(L)) return; L.pl = { w: 0, r: pollTop(L), p: [] }; }
    // what to show: the saved poll, or (a league saved before 1.6) one worked out now
    function poll(L) { if (!hasPoll(L)) return null; return L.pl ? clone(L.pl) : { w: L.res.length ? L.wk : 0, r: pollTop(L), p: [] }; }

    // ---- conference playoffs: the best cp teams of every conference by conference record, one bracket each
    function confBrackets(L) {
      const S = L.shape, T = shapeTable(L, 0), out = [];
      for (let c = 0; c < S.nc; c++) out.push(T.order.filter((i) => L.teams[i].cf === c).sort(T.cmpConf).slice(0, S.cp));
      return out;
    }
    // the national field: from the Top 25 ranking (playoffs by rank) or the standings (champions + at-large); champs = the conference bracket winners, when there are any
    // (1.7 gave every conference champion an automatic bid; 1.11 removed it: playoffs by rank = the top N of the final ranking, see below.)
    function natSeeds(L, champs) {
      const S = L.shape;
      if (S.pr) {
        // 1.11 (owner, Dec 11): NO AUTOMATIC SPOTS. The field is the top S.po of the FINAL ranking (after the conference rounds, which count in it like any
        // game; there is no title bonus), seeded by that ranking, with or without conference playoffs. A champion outside the top S.po is not in. A field
        // already set (L.po.seeds) is never redone. The 1.7 rule (champions first) gave a #8 champion a place over the #4 team.
        // 1.14: the final ranking is the one that was kept after the last week, not one worked out again from today's rosters (an upgrade before the first playoff game changed the field)
        const q = L.plx || L.pl, lim = pollLimit(L), fin = q && (q.w === lim ? q.r : q.w === lim + 1 ? q.p : null); if (fin && fin.length >= S.po) return [fin.slice(0, S.po)];
        return [pollOrder(L, pollLimit(L)).slice(0, S.po)];
      }
      return seedBrackets(L, 0, champs);
    }
    // pairs of one round of a list of brackets: m0 teams to start, P = the next power of two (the byes are the first P - m0 seeds of round 0)
    function bracketPairs(alive, m0, r) {
      const P = pow2up(m0), b = P - m0, pairs = [];
      for (const x of alive) { if (r === 0) for (let i = 0; i < (m0 - b) / 2; i++) pairs.push([x[b + i], x[m0 - 1 - i]]); else for (let i = 0; i < x.length / 2; i++) pairs.push([x[i], x[x.length - 1 - i]]); }
      return pairs;
    }
    // the next playoff round of a shaped league, worked out from the seeds and the results so far.
    // With conference playoffs the first confRounds(S) rounds are the conference brackets (stage 'conf'), then come the national rounds (stage 'nat').
    function shapePoPlan(L) {
      const S = L.shape, nG = L.sch.length, rc = confRounds(S), perB = S.po / S.br, P = pow2up(perB), nbr = log2i(P), b = P - perB, total = rc + poRounds(S);
      const cs = rc ? (L.po && L.po.cs ? L.po.cs : confBrackets(L)) : null, aliveC = cs && cs.map((x) => x.slice());
      let seeds = L.po && L.po.seeds && L.po.seeds.length ? L.po.seeds : null, alive = seeds && seeds.map((x) => x.slice());
      const co = hasCons(S) && L.ssn >= 1; let lost = null;      // 1.7: the semifinal losers, better seed first (they play the consolation game in the last round). Not in the hidden seasons (ssn < 1) a league is made with: the same seed makes the same league as before
      for (let r = 0; r < total; r++) {
        const conf = r < rc, rr = r - rc;
        if (!conf && !alive) {      // the national field is set once the conference brackets are over (or at once, with none)
          const champs = rc ? aliveC.map((x) => x[0]) : null;
          seeds = natSeeds(L, champs); alive = seeds.map((x) => x.slice());
        }
        const pairs = [];
        if (conf) pairs.push(...bracketPairs(aliveC, S.cp, r));
        else if (rr < nbr) { pairs.push(...bracketPairs(alive, perB, rr)); if (co && rr === nbr - 1 && lost && lost.length === 2) pairs.push(lost.slice()); }
        else pairs.push([alive[0][0], alive[1][0]]);
        const rows = L.res.filter((x) => x.wk === nG + r);
        if (rows.length < pairs.length) return { kind: 'po', stage: conf ? 'conf' : 'nat', week: nG + r, round: r, seeds: seeds || [], cs, pairs, hfa: conf ? true : rr < S.hr ? true : null, last: r === total - 1, total, ...(pairs.length > 1 && co && r === total - 1 ? { cons: 1 } : {}) };
        const won = new Set(rows.map((x) => (x.sc[0] > x.sc[1] ? x.h : x.a)));
        if (conf) { const pb = S.cp, bb = pow2up(pb) - pb; for (let c = 0; c < aliveC.length; c++) aliveC[c] = aliveC[c].filter((id, ix) => won.has(id) || (r === 0 && ix < bb)); }
        else if (rr < nbr) {
          if (co && rr === nbr - 2) lost = alive[0].filter((id, ix) => !won.has(id) && !(rr === 0 && ix < b));
          for (let c = 0; c < alive.length; c++) alive[c] = alive[c].filter((id, ix) => won.has(id) || (rr === 0 && ix < b));
        }
      }
      return { kind: 'done', week: null, round: null, pairs: [] };
    }

    // ---- injuries: between games only. Called once after every regular-season week and every playoff round but the last.
    // Everyone who was out sits one game off his count; every starter who was fit has a small seeded chance (INJ[L.inj]) to be out 1 to 4 games.
    // Stream: kind HURT (1008), n = the week (0, 1, 2 ...) or 100 + round. Two draws for EVERY starter, hurt or not, in team and roster order,
    // so the numbers never depend on who is already hurt. A league with no L.inj does nothing at all (not even a draw).
    function injuryStep(L, n) {
      if (!L.inj) return;
      const rate = INJ[L.inj], rng = stream(L.rs, L.ssn, K.HURT, n);
      for (const t of L.teams) for (const p of t.ro) {
        if (!(STARTERS[p.ps] > p.sl)) continue;
        const a = rng(), b = rng();
        if (p.ou) { p.ou--; if (!p.ou) delete p.ou; } else if (a < rate) p.ou = 1 + Math.floor(b * INJ.maxWeeks);
      }
    }
    // the league setting: 'OFF' | 'LOW' | 'NORMAL' (a league made with no setting is OFF: the record has no inj field). Turning it OFF makes everyone fit.
    function setInjuries(L, level) {
      const v = level == null ? 'OFF' : String(level).toUpperCase();
      if (v !== 'OFF' && v !== 'LOW' && v !== 'NORMAL') bad('injuries must be OFF, LOW or NORMAL (got ' + level + ')');
      if (v === 'OFF') { delete L.inj; healAll(L); } else L.inj = v;
      return L;
    }
    // 1.10 AGING ON / OFF: off = L.rules.age false (no age +1, no yearly rating change, no retirement in the offseason); on = the key removed (no key = ON, as 1.9).
    // Change it between seasons; it acts at the next offseason. Upgrades and AI training are not affected (XP only feeds the yearly change, so it does nothing while OFF).
    function setAging(L, on) {
      if (on === false) L.rules.age = false; else delete L.rules.age;
      return L;
    }

    // ---- play: one regular-season week, the playoffs, a whole season
    function playWeek(L, w) {
      const rt = ratingFn(L);
      L.sch[w].forEach(([h, a], g) => record(L, w, h, a, scoreGame(L, rt, w, g, h, a, false), false));
      L.wk = w + 1; L.ph = 'reg';
      injuryStep(L, w); pollStep(L, w + 1);
    }
    // the score of one regular-season game on its own (for tests): same as inside playWeek
    function gameAt(L, w, g) { const [h, a] = L.sch[w][g]; return scoreGame(L, ratingFn(L), w, g, h, a, false); }

    // top four by record; 1 v 4 and 2 v 3 (round 0), then the winners (round 1), played at the better seed
    function playPlayoffs(L) {
      if (L.shape) {    // shaped league: the same rounds the human flow plays, every game from the engine
        for (let guard = 0; guard < 8; guard++) { const plan = nextGames(L); if (plan.kind !== 'po') break; playRoundSim(L, plan); }
        return;
      }
      const rt = ratingFn(L), seeds = rank(L, 0).slice(0, L.rules.league.playoffTeams), wkP = L.sch.length;
      const play = (x, y, round, g) => {
        const [h, a] = seeds.indexOf(x) < seeds.indexOf(y) ? [x, y] : [y, x];
        const sc = scoreGame(L, rt, PO_WEEK_BASE + PO_FIRST_ROUND + round, g, h, a, true);
        record(L, wkP + round, h, a, sc, true);
        return sc[0] > sc[1] ? h : a;
      };
      const w1 = play(seeds[0], seeds[3], 0, 0), w2 = play(seeds[1], seeds[2], 0, 1);
      injuryStep(L, PO_WEEK_BASE + 0);
      const ch = play(w1, w2, 1, 0);
      L.po = { seeds, ch, ru: ch === w1 ? w2 : w1 };
      L.ph = 'done'; L.wk = wkP + 2;
    }
    function playSeason(L) {
      L.res = []; L.teams.forEach((t) => { t.rc = [0, 0, 0, 0, 0]; });
      for (let w = 0; w < L.sch.length; w++) playWeek(L, w);
      playPlayoffs(L);
    }

    // ---- AI TRAINING (round 6). Every team that is not human (opts.humans and team.ow, the same rule as the games) gets round(aiCr x aiPct) credits and spends
    // them at once at the same prices and ceiling as a player: again and again it takes the lowest of QB arm, QB acc, RB, each WR's speed and catching, TE speed
    // and catching, K accuracy and range, O-LINE (unit), DEFENSE (unit), ties in that order, and buys one +1.0 step if it can pay, else stops. Starters aged 30 or
    // more (QB and K: 33) are not trained. No random numbers: the same league gives the same result. Leftover credits are dropped.
    // 1.12: with AGING OFF everybody trains (nobody ever turns 30 or retires there, so a man of 31 stayed as he was for ever) and leftover credits buy a part of a step. Returns { teams, credits }.
    const AI_STARTERS = { QB: 1, RB: 1, WR: 3, TE: 1, K: 1, OL: 5, DL: 4, LB: 3, DB: 4 };
    function aiTrain(L, opts) {
      const rules = L.rules, up = rules.up;
      if (!up) return { teams: 0, credits: 0 };
      const hu = humanSet(L, opts), noAge = rules.age === false; let teams = 0; const credits = Math.round(up.aiCr * up.aiPct);
      // 1.13 CATCHING UP (rules.cu, 0 to 1; absent or 0 = everybody the same): the last team of the season trains (1 + cu) times as much, the first (1 - cu), evenly between; all together as much as before.
      const base = up.aiCr * up.aiPct, st0 = (L.hist[L.hist.length - 1] || {}).st, cu = rules.cu > 0 && st0 && st0.length === L.teams.length ? Math.min(1, rules.cu) : 0, place = [];
      if (cu) { const w = (i) => { const c = st0[i], g = c[0] + c[1] + c[2]; return g ? (c[0] + c[2] / 2) / g : 0; }; L.teams.map((t, i) => i).sort((a, b) => w(b) - w(a) || (st0[b][3] - st0[b][4]) - (st0[a][3] - st0[a][4]) || a - b).forEach((i, k) => { place[i] = k; }); }
      const crOf = (i) => cu ? Math.round(base * (1 + cu * (2 * place[i] / (L.teams.length - 1) - 1))) : credits;
      L.teams.forEach((t, ti) => {
        if (hu.has(ti)) return;
        const st = (pos) => t.ro.filter((p) => p.ps === pos).sort((a, b) => a.sl - b.sl).slice(0, AI_STARTERS[pos]);
        const qb = st('QB'), rb = st('RB'), wr = st('WR'), te = st('TE'), kk = st('K'), ol = st('OL'), df = [...st('DL'), ...st('LB'), ...st('DB')];
        const cand = [];
        const one = (p, key) => { if (p && p.rt[key] != null) cand.push({ ps: [p], key, unit: false }); };
        one(qb[0], 'arm'); one(qb[0], 'acc'); one(rb[0], 'run');
        for (const w of wr) { one(w, 'spd'); one(w, 'cat'); }
        one(te[0], 'spd'); one(te[0], 'cat'); one(kk[0], 'acc'); one(kk[0], 'rng');
        if (ol.length) cand.push({ ps: ol, key: 'blk', unit: true });
        if (df.length) cand.push({ ps: df, key: 'def', unit: true });
        let left = crOf(ti);
        for (;;) {
          let best = null, bestV = 0, bestEl = null;
          for (const c of cand) {
            const el = c.ps.filter((p) => (noAge || p.ag < ((p.ps === 'QB' || p.ps === 'K') ? 33 : 30)) && p.rt[c.key] < upCap(rules, p) - 1e-9);
            if (!el.length) continue;
            const v = c.ps.reduce((a, p) => a + p.rt[c.key], 0) / c.ps.length;
            if (best === null || v < bestV - 1e-12) { best = c; bestV = v; bestEl = el; }
          }
          if (!best) break;
          const price = upPrice(rules, bestV, best.unit);
          if (price > left) {      // 1.12, AGING OFF: the rest of the credits buys a part of the step (0.1 or more), so a computer team isn't stuck for ever below a price it can never pay in one year
            const d = noAge ? Math.floor(10 * left / price) / 10 : 0;
            if (d > 0) for (const p of bestEl) p.rt[best.key] = Math.min(10, round1(Math.min(upCap(rules, p), p.rt[best.key] + d)));
            break;
          }
          left -= price;
          for (const p of bestEl) p.rt[best.key] = Math.min(10, round1(Math.min(upCap(rules, p), p.rt[best.key] + 1)));
        }
        teams++;
      });
      return { teams, credits };
    }

    // 1.13: an older league gets the two new rules from this offseason on; a league that has its own values (0 or 1 = off) keeps them
    function newRules(rules) { if (rules.sf == null) rules.sf = 2; if (rules.cu == null) rules.cu = 0.5; if (rules.sn == null) rules.sn = 1; }
    // ---- the offseason
    function offseason(L, ctx, opts) {
      const rules = L.rules, s = L.ssn, R = rules.retire, burn = !!(opts && opts.burn);
      const noAge = rules.age === false && !burn;   // 1.10: AGING OFF (L.rules.age === false): no age +1, no yearly change, no retirement. The hidden seasons of a new league always age.
      let migrated = false;
      if (!rules.up && !burn) { rules.up = clone(UP_DEFAULT); migrated = true; }   // an older league: the new upgrade rules start with this offseason
      if (migrateAging(rules)) migrated = true;   // 1.9: an older league: the gentler aging starts with this offseason
      healAll(L);     // injuries do not carry into the next season
      // 1. this season's games and wins per team (regular season and playoffs), from the results
      const { games, wins } = tally(L);
      const report = L.teams.map((t, i) => ({ team: i, retired: [], rookies: [] }));
      L.hist.push({ s, ch: L.po.ch, ru: L.po.ru, st: L.teams.map((t) => t.rc.slice()) });
      // 2. fold career lines, age +1, yearly change (XP speeds up growth)
      const rngG = stream(L.rs, s, K.GROWTH);
      L.teams.forEach((t, ti) => t.ro.forEach((p) => {
        p.cr.push([s, games[ti]]);
        if (noAge) return;   // 1.10: aging OFF: the GROWTH stream goes unused
        p.ag++;
        applyYear(p, rules, rules.xp.perGame * games[ti] + rules.xp.perWin * wins[ti], rngG);
      }));
      // 3. retire: age-based chance, higher if below the league median at his position; sure at 38 (QB, K 41) from 1.9 (36 and 39 before)
      const med = {};
      for (const [pos] of rules.positions) { const v = L.teams.flatMap((t) => t.ro.filter((p) => p.ps === pos).map(overall)).sort((a, b) => a - b); med[pos] = v[Math.floor(v.length / 2)]; }
      const rngR = stream(L.rs, s, K.RETIRE), used = usedIds(L);
      let retired = 0;
      const taken = L.teams.map((t) => new Set(t.ro.map((p) => p.nm)));
      L.teams.forEach((t, ti) => t.ro.forEach((p, i) => {
        if (noAge) return;   // 1.10: aging OFF: nobody retires, the RETIRE stream goes unused
        const late = R.lateShift[p.ps] || 0, eff = p.ag - late;
        let chance = p.ag >= (late ? R.forceAgeLate : R.forceAge) ? 1 : (R.chanceByAge[eff] || 0);
        if (chance < 1 && overall(p) < med[p.ps]) chance = Math.min(1, chance * R.belowMedianMultiplier);
        if (rngR() < chance) {
          // 4. the starter's slot is filled at once by a new rookie (there are no backups yet)
          L.rtd.push([s, p.id]); taken[ti].delete(p.nm);
          t.ro[i] = newRookie(rngR, rules, p.ps, p.sl, used, taken[ti], ctx);
          report[ti].retired.push({ id: p.id, nm: p.nm, ps: p.ps, sl: p.sl, ag: p.ag, ov: round3(overall(p)) });
          report[ti].rookies.push({ id: t.ro[i].id, nm: t.ro[i].nm, ps: t.ro[i].ps, sl: t.ro[i].sl, ag: t.ro[i].ag, ov: round3(overall(t.ro[i])), pt: t.ro[i].pt });
          retired++;
        }
      }));
      L.rtd = L.rtd.filter(([rs]) => rs > s - 10);
      // 5. team edge: pulled back toward 0, plus noise
      const rngE = stream(L.rs, s, K.EDGE), E_ = rules.edge;
      for (const t of L.teams) t.ed = round3(clamp(E_.keep * t.ed + E_.sd * rngE.gauss(), -E_.clamp, E_.clamp));
      // 5b. the computer teams train (rules.up; not in the hidden seasons of a new league)
      if (!burn) aiTrain(L, opts);
      // 6. next season
      L.ssn = s + 1; L.wk = 0; L.ph = 'reg'; L.po = null; L.res = [];
      L.teams.forEach((t) => { t.rc = [0, 0, 0, 0, 0]; });
      if (!burn) { rules.sched = 2; newRules(rules); }      // 1.12: an older league gets the good order of the weeks from this offseason on
      L.sch = scheduleFor(L.shape, stream(L.rs, L.ssn, K.SCHED), burn ? null : rules);
      pollStart(L);
      return { retired, report, migrated };
    }

    // ---- the league maker (8 teams first; shaped leagues are makeShapedLeague below)
    // Makes the league, then runs `burnIn` hidden seasons so ages and retirements are steady
    // before season 1 is handed back. The season counter starts at 1 (hidden seasons are -9 to 0).
    // `rs` is the league's random seed (a number). It is NOT the game's L.seed (that is the playoff seed map).
    // shape (4th argument): undefined / null / '8' = the 8-team league (the record has no "shape" field); 'NFL', 'COLLEGE', a custom spec
    // { teams, conferences, divisions, games, playoff } or a finished shape record. A shape that cannot work throws Error('lg-std: <plain message>').
    // opts (5th argument, new in 1.4): { injuries: 'OFF' | 'LOW' | 'NORMAL' } (default OFF). The setting is put in the record AFTER the hidden seasons, so
    // the players, ratings and history of a league are the same whatever the setting; with OFF there is no field at all.
    function makeLeague(rs, rules, ctx = newCtx(), shapeSpec, opts) {
      const sh = shapeOf(shapeSpec); if (!sh.ok) bad(sh.msg);
      const inj = opts && opts.injuries; if (inj != null && !['OFF', 'LOW', 'NORMAL'].includes(String(inj).toUpperCase())) bad('injuries must be OFF, LOW or NORMAL (got ' + inj + ')');
      if (sh.shape) return setInjuries(makeShapedLeague(rs, rules, ctx, sh.shape), inj);
      rules = clone(rules);
      const rng = stream(rs, 0, K.MAKER), used = new Set();
      const L = { v: 2, dp: 'std', fmt: 'p8', nm: 'PROOF 8', id: 'L' + E.seedFor(rs, 0, K.ID, 0).toString(36).slice(0, 5), cmr: null,
        ssn: 1 - rules.league.burnIn, wk: 0, ph: 'reg', burn: rules.league.burnIn, sch: [], po: null, hist: [], res: [], rs, rules, rtd: [], teams: [] };
      TEAM_DEFS.forEach(([nm, c, d], i) => {
        const taken = new Set(), ro = [];
        for (const [pos, n] of rules.positions) for (let sl = 0; sl < n; sl++) {
          // start as a rookie, then live through the same yearly change up to a random age 21 to 34
          const p = newRookie(rng, rules, pos, sl, used, taken, ctx), target = rng.int(21, 34);
          while (p.ag < target) { p.ag++; applyYear(p, rules, 35, rng); }
          ro.push(p);
        }
        L.teams.push({ id: i, nm, cf: 0, dv: i < 4 ? 0 : 1, ow: 'ai', lk: { c, d }, cr: 0, ed: 0, rc: [0, 0, 0, 0, 0], ro });
      });
      L.sch = makeSchedule(stream(rs, L.ssn, K.SCHED));
      for (let k = 0; k < rules.league.burnIn; k++) { playSeason(L); offseason(L, ctx, { burn: true }); }
      // hand back season 1: no history, no career lines from the hidden seasons
      L.ssn = 1; L.hist = []; L.res = [];
      if (rules.sched) L.sch = scheduleFor(null, stream(rs, 1, K.SCHED), rules);      // 1.12 (the hidden seasons keep the old order: the same seed makes the same players)
      for (const t of L.teams) for (const p of t.ro) p.cr = [];
      return setInjuries(L, inj);
    }


    // A league of any shape. Players are made by exactly the same code as in the 8-team league (same stream, same order, per team);
    // only the teams' names and places in the league, the schedule and the playoffs come from the shape.
    function makeShapedLeague(rs, rules, ctx, S) {
      rules = clone(rules);
      const rng = stream(rs, 0, K.MAKER), used = new Set(), teamRows = shapeTeamDefs(S, stream(rs, 0, K.MAKER, 1));
      const L = { v: 2, dp: 'std', fmt: 'p' + S.n, shape: S, nm: 'PROOF ' + S.n, id: 'L' + E.seedFor(rs, 0, K.ID, 0).toString(36).slice(0, 5), cmr: null,
        ssn: 1 - rules.league.burnIn, wk: 0, ph: 'reg', burn: rules.league.burnIn, sch: [], po: null, hist: [], res: [], rs, rules, rtd: [], teams: [] };
      teamRows.forEach(([nm, c, d], i) => {
        const taken = new Set(), ro = [];
        for (const [pos, n] of rules.positions) for (let sl = 0; sl < n; sl++) {
          const p = newRookie(rng, rules, pos, sl, used, taken, ctx), target = rng.int(21, 34);
          while (p.ag < target) { p.ag++; applyYear(p, rules, 35, rng); }
          ro.push(p);
        }
        const pl = teamOfId(S, i);
        L.teams.push({ id: i, nm, cf: pl.cf, dv: pl.dv, ow: 'ai', lk: { c, d }, cr: 0, ed: 0, rc: [0, 0, 0, 0, 0], ro });
      });
      L.sch = shapeSchedule(S, stream(rs, L.ssn, K.SCHED));
      for (let k = 0; k < rules.league.burnIn; k++) { playSeason(L); offseason(L, ctx, { burn: true }); }
      L.ssn = 1; L.hist = []; L.res = [];
      if (rules.sched) L.sch = scheduleFor(S, stream(rs, 1, K.SCHED), rules);      // 1.12
      for (const t of L.teams) for (const p of t.ro) p.cr = [];
      pollStart(L);
      return L;
    }


    // =========================================================================================================
    // ROUND 4: the shared WEEK / PLAYOFF / HUMAN logic. Everything is keyed by team INDEX (no "my team" here).
    // A human result is {a, b, pa, pb, src}: a and b are team indexes (either order), pa and pb their points, src 'hand' | 'pc' | 'sub'.
    // A finished game as stored (and as given to applyWeek / applyPlayoffRound) is {wk, h, a, sc: [home points, away points], src}
    // (the array form [h, a, homePoints, awayPoints, src] is accepted too). All errors are plain Errors that start with "lg-std:".
    // =========================================================================================================
    const HUMAN_SRC = ['hand', 'pc', 'sub'], ANY_SRC = ['sim', 'hand', 'pc', 'sub'];
    const bad = (msg) => { throw new Error('lg-std: ' + msg); };
    const isScore = (x) => Number.isInteger(x) && x >= 0;
    const teamIx = (L, x) => Number.isInteger(x) && x >= 0 && x < L.teams.length;

    // the XP a team earned for one game: 2 for starting it, 1 more for a win (rules.xp; never stored)
    function xpFor(L, won) { return L.rules.xp.perGame + (won ? L.rules.xp.perWin : 0); }
    // XP earned so far this season per team index (regular season and playoffs), worked out from the results. Same numbers the offseason uses.
    function xpSoFar(L) { const { games, wins } = tally(L); return L.teams.map((t, i) => L.rules.xp.perGame * games[i] + L.rules.xp.perWin * wins[i]); }

    // the pairs still to play: { kind: 'reg' | 'po' | 'done', week, round, pairs: [[home, away], ...] }
    //  'reg'  : regular season, week = L.wk, pairs = L.sch[week]
    //  'po'   : a playoff round (round 0 = semifinals 1 v 4 and 2 v 3, round 1 = the final), better seed at home; the seeds are drawn from
    //           the standings when the playoffs have not been opened yet (nothing is changed here)
    //  'done' : the playoffs are over (champion known): next is the offseason
    function nextGames(L) {
      const nG = L.sch.length;
      if (L.po && L.po.ch != null) return { kind: 'done', week: null, round: null, pairs: [] };
      if (!L.po && L.wk < nG) return { kind: 'reg', week: L.wk, round: null, pairs: L.sch[L.wk].map(([h, a]) => [h, a]) };
      if (L.shape) return shapePoPlan(L);
      const seeds = L.po ? L.po.seeds : rank(L, 0).slice(0, L.rules.league.playoffTeams);
      const r0 = L.res.filter((r) => r.wk === nG);
      if (r0.length < 2) return { kind: 'po', week: nG, round: 0, seeds, pairs: [[seeds[0], seeds[3]], [seeds[1], seeds[2]]] };
      const w = r0.map((r) => (r.sc[0] > r.sc[1] ? r.h : r.a)).sort((x, y) => seeds.indexOf(x) - seeds.indexOf(y));
      return { kind: 'po', week: nG + 1, round: 1, seeds, pairs: [[w[0], w[1]]] };
    }

    // the human entries checked and turned into a map "pair index" -> row. Throws on anything that is not a game of this week / round.
    function matchHum(L, hum, pairs, playoff) {
      const byGame = new Map();
      for (const e of hum || []) {
        if (!e || !teamIx(L, e.a) || !teamIx(L, e.b) || e.a === e.b) bad('a human result needs two different team indexes a and b');
        if (!isScore(e.pa) || !isScore(e.pb)) bad(`the score of the game ${e.a} v ${e.b} must be two whole numbers, 0 or more`);
        if (!HUMAN_SRC.includes(e.src)) bad(`the source of the game ${e.a} v ${e.b} must be hand, pc or sub (got ${e.src})`);
        if (playoff && e.pa === e.pb) bad(`a playoff game cannot end in a tie (${e.a} v ${e.b})`);
        const gi = pairs.findIndex(([h, a]) => (h === e.a && a === e.b) || (h === e.b && a === e.a));
        if (gi < 0) bad(`team ${e.a} v team ${e.b} is not a game of this ${playoff ? 'playoff round' : 'week'}`);
        if (byGame.has(gi)) bad(`the game ${e.a} v ${e.b} is given twice`);
        const [h] = pairs[gi];
        byGame.set(gi, { sc: h === e.a ? [e.pa, e.pb] : [e.pb, e.pa], src: e.src });
      }
      return byGame;
    }
    // the human teams = every team whose owner is not 'ai' (the team record's own field) plus opts.humans (a list of team indexes)
    function humanSet(L, opts) {
      const set = new Set((opts && opts.humans) || []);
      L.teams.forEach((t, i) => { if (t.ow !== 'ai') set.add(i); });
      return set;
    }
    // which games of this week / round have a human team but no entry: [{gi, h, a}]
    function pendingOf(L, byGame, pairs, opts) {
      const hu = humanSet(L, opts), out = [];
      pairs.forEach(([h, a], gi) => { if (!byGame.has(gi) && (hu.has(h) || hu.has(a))) out.push({ gi, h, a }); });
      return out;
    }
    // the games of the plan, in pair order, ready to record: human ones as given, every other one from the engine (src 'sim')
    function resolve(L, pairs, byGame, pending, wkEngine, playoff, hfa) {
      const rt = ratingFn(L), skip = new Set(pending.map((p) => p.gi)), out = [];
      pairs.forEach(([h, a], gi) => {
        if (skip.has(gi)) return;
        const m = byGame.get(gi);
        out.push(m ? { gi, h, a, sc: m.sc, src: m.src } : { gi, h, a, sc: scoreGame(L, rt, wkEngine, gi, h, a, playoff, hfa), src: 'sim' });
      });
      return out;
    }
    const xpOfGames = (L, games) => { const xp = L.teams.map(() => 0); for (const g of games) { xp[g.h] += xpFor(L, g.sc[0] > g.sc[1]); xp[g.a] += xpFor(L, g.sc[0] < g.sc[1]); } return xp; };
    const rows = (wk, games) => games.map((g) => ({ wk, h: g.h, a: g.a, sc: [g.sc[0], g.sc[1]], src: g.src }));

    // what a finished playoff round does to the league (the semifinal results only go into L.res)
    function openPlayoffs(L, seeds, cs) { if (!L.po) { L.po = { seeds, ch: null, ru: null }; if (cs) L.po.cs = cs; } }
    const isLast = (plan) => (plan.last !== undefined ? plan.last : plan.round === 1);
    function playRoundSim(L, plan) {
      const games = resolve(L, plan.pairs, new Map(), [], PO_WEEK_BASE + PO_FIRST_ROUND + plan.round, true, plan.hfa);
      openPlayoffs(L, plan.seeds, plan.cs);
      for (const g of games) record(L, plan.week, g.h, g.a, g.sc, true, g.src);
      closeRound(L, plan, games);
    }
    function closeRound(L, plan, games) {
      const nG = L.sch.length;
      if (isLast(plan)) {
        const f = games[0], ch = f.sc[0] > f.sc[1] ? f.h : f.a;
        L.po.ch = ch; L.po.ru = ch === f.h ? f.a : f.h; L.ph = 'done'; L.wk = nG + (plan.total || 2); pollChamp(L);
      } else {
        L.ph = 'reg'; L.wk = nG;
        if (plan.stage === 'conf') {      // a conference round: the poll moves; after the last one the conference champions are known and the national field is set
          if (plan.round === confRounds(L.shape) - 1) {
            const champs = []; for (const g of games) champs[L.teams[g.sc[0] > g.sc[1] ? g.h : g.a].cf] = g.sc[0] > g.sc[1] ? g.h : g.a;
            L.po.cc = champs; L.po.seeds = natSeeds(L, champs);
          }
          pollStep(L, nG + plan.round + 1);
        }
        injuryStep(L, PO_WEEK_BASE + plan.round);   // after every round but the last (the offseason clears them)
      }
    }

    // ONE regular-season week (the week L.wk). hum = human results; opts = { humans: [team indexes], hold: bool }.
    // Human results are recorded as given; every other game is the engine's (week = schedule position, game = pair position).
    // A game with a human team and no entry is simulated with src 'sim'; with opts.hold it is NOT, and if any such game exists NOTHING is changed:
    // you get { held: true, pending: [{gi, h, a}] } back and can call again when the missing results are in.
    // Returns { held, week, games: [{wk, h, a, sc, src}], pending, autoSim, xp: [XP earned this week per team index] }
    // (autoSim = the human-team games that had no entry and were simulated; they are in games with src 'sim').
    function playWeekWith(L, hum, opts = {}) {
      const plan = nextGames(L);
      if (plan.kind !== 'reg') bad(plan.kind === 'done' ? 'the playoffs are over: run the offseason' : 'the regular season is over: play the playoffs');
      const w = plan.week, byGame = matchHum(L, hum, plan.pairs, false), pending = pendingOf(L, byGame, plan.pairs, opts);
      if (opts.hold && pending.length) return { held: true, week: w, games: [], pending, xp: L.teams.map(() => 0) };
      const games = resolve(L, plan.pairs, byGame, [], w, false);
      for (const g of games) record(L, w, g.h, g.a, g.sc, false, g.src);
      L.wk = w + 1; L.ph = 'reg';
      injuryStep(L, w); pollStep(L, w + 1);
      return { held: false, week: w, games: rows(w, games), pending: [], autoSim: pending, xp: xpOfGames(L, games) };
    }

    // ONE playoff round (round 0 = semifinals, round 1 = the final), the same way. Opens the playoffs (seeds from the standings) when needed.
    // The final sets champion and runner-up (L.po.ch, L.po.ru), ph 'done' and the week counter; the history row is added by the offseason, as always.
    // Returns { held, round, games, pending, autoSim, xp, done, ch, ru }.
    function playoffRoundWith(L, hum, opts = {}) {
      const plan = nextGames(L);
      if (plan.kind !== 'po') bad(plan.kind === 'done' ? 'the playoffs are over: run the offseason' : 'the regular season is not finished');
      const byGame = matchHum(L, hum, plan.pairs, true), pending = pendingOf(L, byGame, plan.pairs, opts);
      if (opts.hold && pending.length) return { held: true, round: plan.round, games: [], pending, xp: L.teams.map(() => 0), done: false, ch: null, ru: null };
      const games = resolve(L, plan.pairs, byGame, [], PO_WEEK_BASE + PO_FIRST_ROUND + plan.round, true, plan.hfa);
      openPlayoffs(L, plan.seeds, plan.cs);
      for (const g of games) record(L, plan.week, g.h, g.a, g.sc, true, g.src);
      closeRound(L, plan, games);
      return { held: false, round: plan.round, games: rows(plan.week, games), pending: [], autoSim: pending, xp: xpOfGames(L, games), done: isLast(plan), ch: L.po.ch, ru: L.po.ru };
    }

    // Which games of the next week or playoff round have a human team and no entry in hum (changes nothing). [{gi, h, a}]
    function pendingGames(L, hum, opts = {}) {
      const plan = nextGames(L);
      if (plan.kind === 'done') return [];
      return pendingOf(L, matchHum(L, hum, plan.pairs, plan.kind === 'po'), plan.pairs, opts);
    }

    // the games a caller hands to applyWeek / applyPlayoffRound, checked against the pairs (home first, same order not required)
    function matchGiven(L, given, pairs, playoff) {
      if (!Array.isArray(given)) bad('the games must be a list');
      if (given.length !== pairs.length) bad(`expected ${pairs.length} games, got ${given.length}`);
      const slot = new Array(pairs.length).fill(null);
      for (const raw of given) {
        const g = Array.isArray(raw) ? { h: raw[0], a: raw[1], sc: [raw[2], raw[3]], src: raw[4] } : raw;
        if (!g || !teamIx(L, g.h) || !teamIx(L, g.a)) bad('a game needs home and away team indexes h and a');
        if (!Array.isArray(g.sc) || g.sc.length !== 2 || !isScore(g.sc[0]) || !isScore(g.sc[1])) bad(`the score of ${g.h} v ${g.a} must be two whole numbers, 0 or more`);
        if (!ANY_SRC.includes(g.src)) bad(`the source of ${g.h} v ${g.a} must be sim, hand, pc or sub (got ${g.src})`);
        if (playoff && g.sc[0] === g.sc[1]) bad(`a playoff game cannot end in a tie (${g.h} v ${g.a})`);
        const gi = pairs.findIndex(([h, a]) => h === g.h && a === g.a);
        if (gi < 0) bad(`${g.h} (home) v ${g.a} is not a game of this ${playoff ? 'playoff round' : 'week'}`);
        if (slot[gi]) bad(`the game ${g.h} v ${g.a} is given twice`);
        slot[gi] = { gi, h: g.h, a: g.a, sc: [g.sc[0], g.sc[1]], src: g.src };
      }
      return slot;          // in pair order, so the stored rows are the same whatever order they arrive in
    }
    // Record a regular-season week whose games are GIVEN (e.g. the commissioner's stored week). Nothing is simulated.
    // The result is exactly what playWeekWith would have stored for the same games. Returns { week, games, xp }.
    function applyWeek(L, given) {
      const plan = nextGames(L);
      if (plan.kind !== 'reg') bad('there is no regular-season week to apply');
      const games = matchGiven(L, given, plan.pairs, false), w = plan.week;
      for (const g of games) record(L, w, g.h, g.a, g.sc, false, g.src);
      L.wk = w + 1; L.ph = 'reg';
      injuryStep(L, w); pollStep(L, w + 1);
      return { week: w, games: rows(w, games), xp: xpOfGames(L, games) };
    }
    // The same for a playoff round (semifinals or the final). The given games must be the round's pairs, better seed at home.
    function applyPlayoffRound(L, given) {
      const plan = nextGames(L);
      if (plan.kind !== 'po') bad('there is no playoff round to apply');
      const games = matchGiven(L, given, plan.pairs, true);
      openPlayoffs(L, plan.seeds, plan.cs);
      for (const g of games) record(L, plan.week, g.h, g.a, g.sc, true, g.src);
      closeRound(L, plan, games);
      return { round: plan.round, games: rows(plan.week, games), xp: xpOfGames(L, games), done: isLast(plan), ch: L.po.ch, ru: L.po.ru };
    }

    return { stream, makeLeague, setInjuries, setAging, injured, healAll, injuryStep, playWeek, gameAt, playPlayoffs, playSeason, offseason, aiTrain, newRules, upPrice, upCap, UP_DEFAULT, applyYear, rank, standings, seedBrackets, poll, pollStart, pollOrder, shapeOf, roundName, PRESETS,
      playWeekWith, playoffRoundWith, applyWeek, applyPlayoffRound, nextGames, pendingGames, xpSoFar,
      derive, effective, overall, checkLeague, newCtx, engineLeague, INJ, STARTERS, engine: E, version: VERSION,
      game: (L, rt, week, gi, h, a, playoff, hfa = true) => scoreGame(L, rt, week, gi, h, a, playoff, hfa) };   // 1.9: the ONE score call (engine game + overtime); the game's stdGame should call this
  }

  // ROUND 5: the engine-free helpers the Full league (lg-full.js) reuses, handed out as they are (no code in them changed).
  const parts = { schedCost, K, migrateAging, AGING, checkInj, healAll, TEAM_DEFS, mintId, makeName, stochRound, drawPotential, rookieRatings, newRookie, makeSchedule, scheduleFor, shapeTeamDefs, shapeCol, colOk, cRat, jClose, teamOfId, checkShape, usedIds, tally };
  return { make, shapeOf, roundName, rounds: allRounds, confRounds, PRESETS, shapeSchedule, derive, effective, overall, checkLeague, injured, newCtx, engineLeague, parts, INJ, STARTERS, version: VERSION };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = LGSTD;

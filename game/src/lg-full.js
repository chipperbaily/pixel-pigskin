// =============================================================================
// lg-full.js  -  the FULL league (round 5, option 1: backups, draft, free agency; no money, no trades)
//
// A Full league is a new kind of league: dp 'full' (a Standard league is dp 'std' and never gets any of this).
// Same record as the Standard league (v 2, fmt 'p8', teams with ro, rc, ed ...) plus:
//   * team.ro holds 40 players: the starters (sl below the number of starters at his position) and the backups (sl at or above it)
//   * L.fa  = the free-agent pool (a list of player records)
//   * L.dr  = the offseason record, null in a season: { s, ord, cls, pk, dn } (see the API note)
//   * L.ph  = 'reg' | 'done' (as before) | 'dr' (draft) | 'fa' (free agency) | 'cut' (roster check)
//
// Rules of this file (the same as lg-std.js):
//  * Pure and seeded. Every random number comes from STD.stream = mulberry32(seedFor(rs, season, kind, n)). No Math.random, Math.log, Math.cos.
//  * Nothing Node-only (no fs, process, require). The rules (rules.json with its "full" section) and the engine are handed in.
//  * Playing the season is lg-std.js's job (playWeekWith, playoffRoundWith, applyWeek ...): they work on a Full league as they are.
//  * Injuries (lg-std 1.4, seed kind 1008 HURT, the player field p.ou): in a Full league the BACKUP plays for a hurt starter (lg-std's derive does it); the setting is makeFullLeague(rs, { rules, shape, injuries: 'OFF' | 'LOW' | 'NORMAL' }).
//  * 1.3: upgradeToFull(L, { rules, ctx }) turns a Standard league into a Full league (one way). Every shape (8, NFL 32, COLLEGE 60, custom) works:
//    the draft class (rounds x teams), its tiers and the free-agent pool scale with the number of teams (makeFullLeague and upgradeToFull use the same scaling).
//  * 1.4: WISH LISTS for a human team (the auto-draft queue of fantasy football). Draft: { t, wish: [prospect ids, best first] } = on each of his turns he gets the first
//    one still available, else the pick-for-me choice. Free agency: { t, wish: [player ids] } = the first ones still in the pool, up to his limit (holes + signs).
//    Cuts stay { t, ids }. A team with a wish list never holds the stage. Nothing else changes (every other call gives the same bytes as 1.3).
//  * 1.8: AGING OFF (L.rules.age === false, lg-std 1.10 setAging): the offseason skips age +1, the yearly change and retirement (roster and pool); the free-agent pool
//    still fades by full.fa.poolFade; the draft, free agency and the cuts run as always (the cut stage keeps every roster at its limit).
//  * 1.9: a pick the computer makes (an AI team, pick-for-me, an empty or used-up wish list) takes no kicker while the team has its kicker; a pick a person made is never changed.
//    A better kicker can still be signed in free agency.
//  * Seed kinds used here: 1010 DRAFTCLASS, 1011 FAWALK, 1012 BENCH, 1013 AIPICK, 1014 DRAFTORDER, 1015 POOLFADE
//    (plus lg-std's 1003 GROWTH, 1004 RETIRE, 1005 EDGE, 1002 SCHED). 1020 to 1031 are reserved and NOT used.
//  * A function that throws has changed nothing. Errors are plain Errors whose message starts "lg-full:".
//
// How to use:   const FULL = LGFULL.make(LGSTD, LGE);           // LGSTD = lg-std.js, LGE = the game's engine
//               const L = FULL.makeFullLeague(918273, { rules });  // rules = rules.json (with "full")
//               FULL.STD.playSeason(L); FULL.offseasonFull(L);
// =============================================================================
const LGFULL = (function () {
  const VERSION = 'lg-full 1.11 (no two men of one name in a team; 1.10: a good order of the weeks)';
  const KIND = { DRAFTCLASS: 1010, FAWALK: 1011, BENCH: 1012, AIPICK: 1013, DRAFTORDER: 1014, POOLFADE: 1015 };
  const RESERVED = { CONTRACT: 1020, RESIGN: 1021, TRADEAI: 1030, TRADEPICK: 1031 };       // not used in this round
  // the stage list, as names (a later round inserts 'resign' after 'retire' and a trade window anywhere)
  const STAGES = ['end', 'retire', 'draft', 'fa', 'cut', 'depth'];
  const PHASES = ['reg', 'done', 'dr', 'fa', 'cut'];

  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const round3 = (x) => Math.round(x * 1000) / 1000;
  const byId = (a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const bad = (msg) => { throw new Error('lg-full: ' + msg); };

  function make(LGSTD, E) {
    if (!LGSTD || !LGSTD.parts) bad('lg-std.js (version 1.2 or later, with its parts) is missing');
    const STD = LGSTD.make(E), P = LGSTD.parts, overall = STD.overall;

    // ------------------------------------------------------------ rules helpers
    const FR = (L) => L.rules.full;
    const startersOf = (rules) => Object.fromEntries(rules.positions);                       // QB 1, RB 1, WR 3 ...
    const minOf = (rules) => { const N = startersOf(rules), b = rules.full.bench, m = {}; for (const [pos, n] of rules.positions) m[pos] = n + (b[pos] || 0); return m; };
    const rosterSize = (rules) => Object.values(minOf(rules)).reduce((s, x) => s + x, 0);
    // rules for a NEW player (draft class, walk-on, backup): the potential mean is lowered by full.newPlayers.potentialMeanShift
    function newRules(rules, tier) {
      const r = clone(rules); const sh = (rules.full.newPlayers.potentialMeanShift || 0) + ((tier && tier.meanShift) || 0);
      r.potential.mean += sh; if (tier && tier.sdMult) r.potential.sd *= tier.sdMult;
      const sm = rules.full.newPlayers.starChanceMult; if (sm !== undefined && sm !== 1) for (const k of Object.keys(r.potential.star.chance)) r.potential.star.chance[k] *= sm;
      return r;
    }

    // ------------------------------------------------------------ THE ONE VALUE FUNCTION (design section 3)
    // value = W[position] x blend of rating and potential (potential counts for the young). Kicker: token weight.
    function value(p, rules) {
      const V = rules.full.value, w = V.W[p.ps] || 0, o = overall(p);
      const pull = p.ag <= V.pull[0][0] ? V.pull[0][1] : p.ag <= V.pull[1][0] ? V.pull[1][1] : 0;
      return w * ((1 - pull) * o + pull * p.pt);
    }
    // the gain a team gets from a player: his value minus the value of the man he would push out
    // (the weakest player the team keeps at that position, counting starters and backups); a hole at the position = his whole value
    function gain(L, ti, p) {
      const rules = L.rules, n = minOf(rules)[p.ps];
      const vals = L.teams[ti].ro.filter((q) => q.ps === p.ps).map((q) => value(q, rules)).sort((a, b) => b - a);
      return value(p, rules) - (vals.length >= n ? vals[n - 1] : 0);
    }

    // ------------------------------------------------------------ roster pieces
    const count = (t, pos) => t.ro.filter((p) => p.ps === pos).length;
    // 1.11: two teams may each have an E. ROSS; when one of them signs with the other's team he goes by two initials, E.B. ROSS (no draw is used)
    function ownName(t, p) {
      const has = (x) => t.ro.some((q) => q !== p && q.nm === x); if (!has(p.nm)) return;
      const m = /^(.)\. (.+)$/.exec(p.nm); if (!m) return;
      for (let k = 0; k < 26; k++) { const q = m[1] + '.' + String.fromCharCode(65 + (k + 1) % 26) + '. ' + m[2]; if (!has(q)) { p.nm = q; return; } }
    }
    function addPlayer(t, p) { ownName(t, p); p.sl = count(t, p.ps); t.ro.push(p); }                          // at the back of his position
    function removePlayer(t, p) {
      t.ro.splice(t.ro.indexOf(p), 1);
      for (const q of t.ro) if (q.ps === p.ps && q.sl > p.sl) q.sl--;                         // the others keep their order, no gap
    }
    // depth chart, best rating first (ties: id). A human may reorder with depthWith.
    function fixDepth(t) {
      const by = {}; for (const p of t.ro) (by[p.ps] = by[p.ps] || []).push(p);
      for (const k in by) by[k].sort((a, b) => overall(b) - overall(a) || byId(a, b)).forEach((p, i) => { p.sl = i; });
    }
    function holes(L, t) { const m = minOf(L.rules); let h = 0; for (const pos in m) h += Math.max(0, m[pos] - count(t, pos)); return h; }
    function humanSet(L, opts) {
      const s = new Set((opts && opts.humans) || []); L.teams.forEach((t, i) => { if (t.ow !== 'ai') s.add(i); }); return s;
    }
    // all ids / names in use (rosters, pool, open class, retired list), for minting new players
    function usedAll(L) {
      const s = P.usedIds(L); for (const p of L.fa) s.add(p.id); if (L.dr) for (const p of L.dr.cls) s.add(p.id); return s;
    }
    function takenAll(L) {
      const s = new Set(); for (const t of L.teams) for (const p of t.ro) s.add(p.nm); for (const p of L.fa) s.add(p.nm); if (L.dr) for (const p of L.dr.cls) s.add(p.nm); return s;
    }
    // the best item by a score; ties are settled with the seeded AIPICK stream (made only when a tie happens)
    function bestBy(items, score, mkRng) {
      let best = -Infinity, c = [];
      for (const it of items) { const s = score(it); if (s > best + 1e-9) { best = s; c = [it]; } else if (Math.abs(s - best) <= 1e-9) c.push(it); }
      if (!c.length) return null;
      if (c.length === 1) return c[0];
      c.sort(byId); return c[Math.floor(mkRng()() * c.length)];
    }
    // all-or-nothing for calls that can throw on a human's choice
    // (the league is put back IN PLACE, so a caller's reference to L, L.teams[i] or a roster list stays valid)
    function restore(dst, src) {
      if (Array.isArray(dst)) {
        dst.length = src.length;
        src.forEach((v, i) => { if (v && typeof v === 'object' && dst[i] && typeof dst[i] === 'object' && Array.isArray(dst[i]) === Array.isArray(v)) restore(dst[i], v); else dst[i] = v; });
      } else {
        for (const k of Object.keys(dst)) if (!(k in src)) delete dst[k];
        for (const k of Object.keys(src)) { const v = src[k]; if (v && typeof v === 'object' && dst[k] && typeof dst[k] === 'object' && Array.isArray(dst[k]) === Array.isArray(v)) restore(dst[k], v); else dst[k] = v; }
      }
    }
    function tx(L, fn) {
      const snap = JSON.stringify(L);
      try { return fn(); } catch (e) { restore(L, JSON.parse(snap)); throw e; }
    }
    // 1.10: p.tj = his first season with this team, on a man signed from the pool (his career lines from before were played for somebody else)
    const joined = (L, p) => { if (p.cr.length) p.tj = L.dr.s + 1; return p; };
    const sum = (p) => ({ id: p.id, nm: p.nm, ps: p.ps, ag: p.ag, ov: round3(overall(p)), pt: p.pt });


    // ------------------------------------------------------------ the scaled "full" section (one function, used by makeFullLeague and upgradeToFull)
    // rules.json is written for 8 teams: the class is rounds x teams, the tiers and the pool grow with teams / 8.
    function scaleFull(F0, nTeams) {
      const k = nTeams / 8;
      F0.draft.classSize = F0.draft.rounds * nTeams; F0.draft.tiers.forEach((t) => { t.n = Math.round(t.n * k); }); F0.fa.poolSize = Math.round(F0.fa.poolSize * k);
    }

    // ------------------------------------------------------------ UPGRADE: a Standard league becomes a Full league (one way, 1.3)
    // upgradeToFull(L, { rules, ctx }): rules = rules.json WITH its "full" section (the Standard loader strips it), ctx = STD.newCtx() (optional).
    // Allowed when the season is over (ph 'done') or before game 1 of a season (ph 'reg', week 0, no results, no playoffs).
    // Each team gets its backups (kind 1012, season = the current season, team index as n, the same rule as makeFullLeague), put behind the starters
    // (the starters keep their slots); dp 'full', fa [], dr null; the scaled "full" section is written into L.rules. Nothing that was played changes:
    // history, results, records, schedule, the playoffs and every career line stay. The league id and name stay too. A call that throws changes nothing.
    // Returns { added: backups per team, players: total, ssn, ph }.
    function upgradeToFull(L, options = {}) {
      if (L.dp === 'full') bad('this league is already a Full league');
      if (L.dp !== 'std') bad('only a Standard league can be upgraded');
      const rules0 = options.rules;
      if (!rules0 || !rules0.full) bad('upgradeToFull needs rules with a "full" section (rules.json)');
      const fresh = L.ph === 'reg' && L.wk === 0 && L.res.length === 0 && !L.po;
      if (!(L.ph === 'done' || fresh)) bad('a league can only be upgraded when the season is over or before the first game of a season');
      const ctx = options.ctx || STD.newCtx();
      return tx(L, () => {
        const rules = L.rules;
        rules.full = clone(rules0.full); scaleFull(rules.full, L.teams.length);
        for (const [pos] of rules.positions) if (rules.full.bench[pos] === undefined) bad('the "full" section has no bench size for ' + pos);
        L.fa = []; L.dr = null;
        const used = usedAll(L), taken = takenAll(L), nr = newRules(rules), F = rules.full; let added = 0;
        L.teams.forEach((t, ti) => {
          const rng = STD.stream(L.rs, L.ssn, KIND.BENCH, ti);
          for (const [pos] of rules.positions) for (let i = 0; i < (F.bench[pos] || 0); i++) {
            const p = P.newRookie(rng, nr, pos, 99, used, taken, ctx), target = rng.int(F.newPlayers.backupAge[0], F.newPlayers.backupAge[1]);
            while (p.ag < target) { p.ag++; STD.applyYear(p, rules, 0, rng); }
            addPlayer(t, p); added++;
          }
        });
        L.dp = 'full';
        const problems = checkFull(L);
        if (problems.length) bad('the upgrade would break the league: ' + problems[0]);
        return { added: added / L.teams.length, players: added, ssn: L.ssn, ph: L.ph };
      });
    }

    // ------------------------------------------------------------ the league maker
    // Same hidden 10 seasons as the Standard league, but with backups, the draft and free agency running in them.
    // The starters are made by the Standard maker (same stream, same code) with the lowered potential for new players;
    // backups come from kind 1012 (team index as n).
    function makeFullLeague(rs, options = {}) {
      const rules = options.rules && clone(options.rules);
      if (!rules || !rules.full) bad('makeFullLeague needs rules with a "full" section (rules.json)');
      const ctx = options.ctx || STD.newCtx(), burn = rules.league.burnIn;
      const base = newRules(rules); base.league.burnIn = 0; delete base.full;                // starters: the Standard maker, no hidden seasons yet
      // options.shape: undefined = the 8-team league; 'NFL', 'COLLEGE' or a custom spec (see LGSTD shapeOf). A shape that cannot work throws.
      const S = STD.makeLeague(rs, base, ctx, options.shape);
      if (S.shape) scaleFull(rules.full, S.shape.n);      // the draft class, its tiers and the free-agent pool grow with the number of teams (rules.json is written for 8)
      const L = { v: 2, dp: 'full', fmt: 'p8', nm: 'PROOF 8 FULL', id: 'F' + S.id.slice(1), cmr: null, ssn: 1 - burn, wk: 0, ph: 'reg', burn, sch: [], po: null, hist: [], res: [],
        rs, rules, rtd: [], fa: [], dr: null, teams: S.teams };
      if (S.shape) { L.fmt = S.fmt; L.nm = 'PROOF ' + S.shape.n + ' FULL'; L.shape = S.shape; }
      const used = usedAll(L), taken = takenAll(L), nr = newRules(rules), F = rules.full;
      L.teams.forEach((t, ti) => {
        const rng = STD.stream(rs, 0, KIND.BENCH, ti);
        for (const [pos] of rules.positions) for (let i = 0; i < (F.bench[pos] || 0); i++) {
          const p = P.newRookie(rng, nr, pos, 99, used, taken, ctx), target = rng.int(F.newPlayers.backupAge[0], F.newPlayers.backupAge[1]);
          while (p.ag < target) { p.ag++; STD.applyYear(p, rules, 0, rng); }                 // backups grow with no XP
          addPlayer(t, p);
        }
        fixDepth(t);
      });
      L.sch = P.scheduleFor(L.shape, STD.stream(rs, L.ssn, P.K.SCHED));
      for (let k = 0; k < burn; k++) { STD.playSeason(L); offseasonFull(L, { ctx, burn: true }); }
      L.ssn = 1; L.hist = []; L.res = [];
      if (rules.sched) L.sch = P.scheduleFor(L.shape, STD.stream(rs, 1, P.K.SCHED), rules);      // 1.10
      for (const t of L.teams) for (const p of t.ro) p.cr = [];
      for (const p of L.fa) p.cr = [];
      STD.setInjuries(L, options.injuries);      // 1.2: after the hidden seasons, so the league is the same whatever the setting (OFF = no field)
      return L;
    }

    // ------------------------------------------------------------ stage 1: the season is over -> growth, retirement, the draft opens
    // Needs ph 'done' (champion known). Adds the history row, career lines (starters only), age + yearly change (XP for starters only),
    // retirement (all rostered players and the pool), builds the draft class (kind 1010) and the draft order (worst first, kind 1014 for ties).
    // Returns { retired, report: [{team, retired: [{id,nm,ps,sl,ag,ov}]}], pool: n retired from the pool, class: [prospects], order: [team indexes] }.
    function openOffseason(L, opts = {}) {
      if (L.dp !== 'full') bad('this is not a Full league');
      if (L.ph !== 'done') bad(L.ph === 'reg' ? 'the season is not over yet' : 'the offseason is already open (phase ' + L.ph + ')');
      return tx(L, () => {
        P.healAll(L);      // 1.2: injuries do not carry into the next season
        if (P.migrateAging) P.migrateAging(L.rules);   // 1.7: an older league gets the gentler aging (lg-std 1.9) from this offseason on
        const rules = L.rules, R = rules.retire, s = L.ssn, N = startersOf(rules), { games, wins } = P.tally(L), noAge = rules.age === false;   // 1.8: AGING OFF (lg-std 1.10 setAging): no age +1, no yearly change, no retirement
        const report = L.teams.map((t, i) => ({ team: i, retired: [] }));
        L.hist.push({ s, ch: L.po.ch, ru: L.po.ru, st: L.teams.map((t) => t.rc.slice()) });
        // growth: starters get the XP (2 per game started, 1 per win), backups and the pool none
        const rngG = STD.stream(L.rs, s, P.K.GROWTH);
        L.teams.forEach((t, ti) => t.ro.forEach((p) => {
          const st = p.sl < N[p.ps];
          if (st) p.cr.push([s, games[ti]]);
          if (noAge) return;
          p.ag++; STD.applyYear(p, rules, st ? rules.xp.perGame * games[ti] + rules.xp.perWin * wins[ti] : 0, rngG);
        }));
        if (!noAge) L.fa.forEach((p) => { p.ag++; STD.applyYear(p, rules, 0, rngG); });
        // retirement: age chance, higher below the league median at the position (all rostered players), sure at 38 (QB, K 41) from 1.7
        const med = {};
        for (const [pos] of rules.positions) { const v = L.teams.flatMap((t) => t.ro.filter((p) => p.ps === pos).map(overall)).sort((a, b) => a - b); med[pos] = v[Math.floor(v.length / 2)]; }
        const ageChance = (p) => { if (noAge) return 0; const late = R.lateShift[p.ps] || 0, eff = p.ag - late; return p.ag >= (late ? R.forceAgeLate : R.forceAge) ? 1 : (R.chanceByAge[eff] || 0); };
        const rngR = STD.stream(L.rs, s, P.K.RETIRE); let retired = 0;
        if (!noAge) L.teams.forEach((t, ti) => {
          for (const p of t.ro.slice()) {
            let c = ageChance(p); if (c < 1 && overall(p) < med[p.ps]) c = Math.min(1, c * R.belowMedianMultiplier);
            if (rngR() < c) { L.rtd.push([s, p.id]); report[ti].retired.push({ id: p.id, nm: p.nm, ps: p.ps, sl: p.sl, ag: p.ag, ov: round3(overall(p)) }); removePlayer(t, p); retired++; }
          }
        });
        const rngP = STD.stream(L.rs, s, KIND.POOLFADE), before = L.fa.length;
        L.fa = L.fa.filter((p) => { if (rngP() < Math.max(ageChance(p), FR(L).fa.poolFade)) { L.rtd.push([s, p.id]); return false; } return true; });
        L.rtd = L.rtd.filter(([rs]) => rs > s - 10);
        // the draft class (kind 1010) and the order: worst record first (win share, then points difference, then the 1014 draw)
        const rd = STD.stream(L.rs, s, KIND.DRAFTCLASS, 0), used = usedAll(L), taken = takenAll(L), mix = [], D = FR(L).draft, cls = [];
        for (const [pos, n] of rules.positions) for (let i = 0; i < n; i++) mix.push(pos);
        let tier = 0, left = D.tiers[0].n;
        for (let i = 0; i < D.classSize; i++) {
          while (left <= 0 && tier < D.tiers.length - 1) { tier++; left = D.tiers[tier].n; }
          const pos = rd.pick(mix); cls.push(P.newRookie(rd, newRules(rules, D.tiers[tier]), pos, 99, used, taken, opts.ctx)); left--;
        }
        const dd = STD.stream(L.rs, s, KIND.DRAFTORDER, 0), draw = L.teams.map(() => dd());
        const key = (t, i) => [(t.rc[0] + 0.5 * t.rc[2]) / Math.max(1, t.rc[0] + t.rc[1] + t.rc[2]), t.rc[3] - t.rc[4], draw[i]];
        const ord = L.teams.map((t, i) => [i, key(t, i)]).sort((a, b) => a[1][0] - b[1][0] || a[1][1] - b[1][1] || a[1][2] - b[1][2]).map((x) => x[0]);
        L.dr = { s, ord, cls, pk: [], dn: [] }; L.ph = 'dr';
        return { retired, report, pool: before - L.fa.length, class: cls.map((p) => clone(p)), order: ord.slice() };
      });
    }

    // ------------------------------------------------------------ stage 2: the draft
    // humanPicks = [{t, id}] (id = a prospect's id, or null = "pick for me"); a team with entries uses them in order, one per turn.
    // opts = { humans: [team indexes], hold, ctx }. A team is human when it is in opts.humans or its team.ow is not 'ai'.
    // The AI teams pick the prospect with the biggest gain (design section 4). A human team with no entry: with hold the draft STOPS there
    // (everything before it is done and saved in L.dr; calling again with the same state and no new entry changes nothing), without hold it is picked for.
    // Returns { held, done, picks: [{n, round, t, src: 'ai'|'human'|'auto', id, nm, ps, ag, ov, pt}], pending: [{t, n, round}] }.
    function draftWith(L, humanPicks = [], opts = {}) {
      if (L.dp !== 'full') bad('this is not a Full league');
      if (L.ph !== 'dr') bad('there is no draft open (phase ' + L.ph + ')');
      return tx(L, () => {
        const hu = humanSet(L, opts), dr = L.dr, nT = L.teams.length, total = FR(L).draft.rounds * nT, out = [], entries = [], wishes = new Map();
        for (const e of humanPicks || []) {
          if (!e || !Number.isInteger(e.t) || e.t < 0 || e.t >= nT) bad('a pick needs a team index t');
          if (!hu.has(e.t)) bad(`team ${e.t} is not a human team (it has no turn to choose)`);
          if (e.wish !== undefined) {      // 1.4: a wish list: prospect ids, best first
            if (!Array.isArray(e.wish) || e.wish.some((x) => typeof x !== 'string')) bad('a wish list is a list of prospect ids');
            if (e.id !== undefined) bad('a draft entry is either an id or a wish list, not both');
            if (wishes.has(e.t)) bad(`team ${e.t} has two wish lists`);
            wishes.set(e.t, e.wish); continue;
          }
          if (e.id !== null && typeof e.id !== 'string') bad('a pick needs the prospect id (or null to pick for me)');
          entries.push({ t: e.t, id: e.id, used: false });
        }
        const picked = () => new Set(dr.pk.map((x) => x[1]));
        let pending = [];
        while (dr.pk.length < total && dr.cls.length) {
          const n = dr.pk.length, round = Math.floor(n / nT), ti = dr.ord[n % nT];
          let cand = null, src = 'ai';
          if (hu.has(ti)) {
            const done = picked(), e = entries.find((x) => x.t === ti && !x.used && (x.id === null || !done.has(x.id)));
            if (e) {
              e.used = true;
              if (e.id === null) src = 'auto';
              else { cand = dr.cls.find((p) => p.id === e.id); if (!cand) bad(`prospect ${e.id} is not available at pick ${n + 1}`); src = 'human'; }
            } else if (wishes.has(ti)) {       // 1.4: the first one on his wish list that is still there, else the pick-for-me choice
              const w = wishes.get(ti), taken = picked(); src = 'auto';
              for (const id of w) { if (taken.has(id)) continue; const c = dr.cls.find((p) => p.id === id); if (c) { cand = c; src = 'wish'; break; } }
            } else if (opts.hold) { pending = [{ t: ti, n, round }]; break; } else src = 'auto';
          }
          if (!cand) {      // 1.9: no spare kicker (only kickers left: as before)
            const useful = count(L.teams[ti], 'K') >= minOf(L.rules).K ? dr.cls.filter((p) => p.ps !== 'K') : dr.cls;
            cand = bestBy(useful.length ? useful : dr.cls, (p) => gain(L, ti, p), () => STD.stream(L.rs, dr.s, KIND.AIPICK, n));
          }
          dr.cls.splice(dr.cls.indexOf(cand), 1); addPlayer(L.teams[ti], cand); dr.pk.push([ti, cand.id]);
          out.push({ n, round, t: ti, src, ...sum(cand) });
        }
        const done = !pending.length;
        if (done) { L.fa.push(...dr.cls); dr.cls = []; dr.dn = []; L.ph = 'fa'; }
        return { held: !done, done, picks: out, pending };
      });
    }

    // ------------------------------------------------------------ stage 3: free agency
    // humanSigns = [{t, ids: [player ids from the pool]}] (an empty list = no signing). A team may sign as many players as it has holes
    // (positions under their minimum) plus fulfil full.fa.signs (2) extra. Turns go in reverse order of finish (L.dr.ord).
    // The AI team: first its holes from the pool (best value), then up to 2 with gain above full.fa.minGain.
    // A human team with no entry: with hold the stage STOPS there, without hold it is signed for like an AI team.
    // Returns { held, done, signed: [{t, src, id, nm, ps, ag, ov, pt}], pending: [{t, holes, max}] }.
    function freeAgencyWith(L, humanSigns = [], opts = {}) {
      if (L.dp !== 'full') bad('this is not a Full league');
      if (L.ph !== 'fa') bad('free agency is not open (phase ' + L.ph + ')');
      return tx(L, () => {
        const hu = humanSet(L, opts), dr = L.dr, F = FR(L).fa, m = minOf(L.rules), out = [], by = new Map(), wishBy = new Map();
        for (const e of humanSigns || []) {
          if (!e || !Number.isInteger(e.t) || e.t < 0 || e.t >= L.teams.length) bad('a signing entry needs a team index t');
          if (!hu.has(e.t)) bad(`team ${e.t} is not a human team`);
          if (e.wish !== undefined) {      // 1.4: a wish list of pool player ids, best first: the first ones still in the pool, up to his limit
            if (!Array.isArray(e.wish) || e.wish.some((x) => typeof x !== 'string')) bad('a wish list is a list of player ids');
            if (e.ids !== undefined) bad('a signing entry is either ids or a wish list, not both');
            if (wishBy.has(e.t) || by.has(e.t)) bad(`team ${e.t} has two signing entries`);
            wishBy.set(e.t, e.wish); continue;
          }
          if (!Array.isArray(e.ids)) bad('a signing entry needs a list ids');
          by.set(e.t, e.ids);
        }
        let pending = [];
        for (const ti of dr.ord) {
          if (dr.dn.includes(ti)) continue;
          const t = L.teams[ti], h = holes(L, t);
          let src = 'ai';
          if (hu.has(ti)) {
            if (by.has(ti)) {
              const ids = by.get(ti);
              if (new Set(ids).size !== ids.length) bad(`team ${ti}: a player is listed twice`);
              if (ids.length > h + F.signs) bad(`team ${ti}: at most ${h + F.signs} signings (${h} holes + ${F.signs}), got ${ids.length}`);
              for (const id of ids) {
                const p = L.fa.find((x) => x.id === id); if (!p) bad(`team ${ti}: ${id} is not in the pool`);
                L.fa.splice(L.fa.indexOf(p), 1); addPlayer(t, joined(L, p)); out.push({ t: ti, src: 'human', ...sum(p) });
              }
              dr.dn.push(ti); continue;
            }
            if (wishBy.has(ti)) {
              const seen = new Set(); let k = 0;
              for (const id of wishBy.get(ti)) {
                if (k >= h + F.signs) break; if (seen.has(id)) continue; seen.add(id);
                const p = L.fa.find((x) => x.id === id); if (!p) continue;
                L.fa.splice(L.fa.indexOf(p), 1); addPlayer(t, joined(L, p)); out.push({ t: ti, src: 'wish', ...sum(p) }); k++;
              }
              dr.dn.push(ti); continue;
            }
            if (opts.hold) { pending = [{ t: ti, holes: h, max: h + F.signs }]; break; }
            src = 'auto';
          }
          const mkRng = () => STD.stream(L.rs, dr.s, KIND.AIPICK, 100 + ti), sign = (p) => { L.fa.splice(L.fa.indexOf(p), 1); addPlayer(t, joined(L, p)); out.push({ t: ti, src, ...sum(p) }); };
          for (const pos in m) while (count(t, pos) < m[pos]) {                              // 1. holes: the best value at the position
            const c = bestBy(L.fa.filter((p) => p.ps === pos), (p) => value(p, L.rules), mkRng); if (!c) break; sign(c);
          }
          for (let k = 0; k < F.signs; k++) {                                               // 2. up to 2 more, if they help enough
            const c = bestBy(L.fa, (p) => gain(L, ti, p), mkRng);
            if (!c || gain(L, ti, c) <= F.minGain) break; sign(c);
          }
          dr.dn.push(ti);
        }
        const done = !pending.length;
        if (done) { dr.dn = []; L.ph = 'cut'; }
        return { held: !done, done, signed: out, pending };
      });
    }

    // ------------------------------------------------------------ stage 4: the roster check
    // humanCuts = [{t, ids}]: the players a human team cuts. A team that is over its size (the sum over positions of the larger of its count
    // and its minimum, minus 40) must cut exactly that many, only from positions that are above their minimum. Cut players go to the pool.
    // Then every hole is filled from the pool (best value), then from a walk-on (kind 1011, team index as n). Turns in reverse order of finish.
    // A human team with nothing to cut needs no entry. A human team over its size with no entry: with hold the stage STOPS, without hold the
    // lowest-value players are cut like an AI team's. When all teams are done: the pool is trimmed to full.fa.poolSize (best value stay),
    // every depth chart is set best rating first, the team edge moves, and the new season starts (ph 'reg', week 0, new schedule).
    // Returns { held, done, cut: [{t, id, nm, ps}], filled: [{t, from: 'pool'|'walkon', id, nm, ps}], pending: [{t, surplus, holes}], season }.
    function cutWith(L, humanCuts = [], opts = {}) {
      if (L.dp !== 'full') bad('this is not a Full league');
      if (L.ph !== 'cut') bad('the roster check is not open (phase ' + L.ph + ')');
      return tx(L, () => {
        const rules = L.rules, hu = humanSet(L, opts), dr = L.dr, m = minOf(rules), SIZE = rosterSize(rules), by = new Map(), cut = [], filled = [];
        for (const e of humanCuts || []) {
          if (!e || !Number.isInteger(e.t) || e.t < 0 || e.t >= L.teams.length) bad('a cut entry needs a team index t');
          if (!hu.has(e.t)) bad(`team ${e.t} is not a human team`);
          if (!Array.isArray(e.ids)) bad('a cut entry needs a list ids');
          by.set(e.t, e.ids);
        }
        const surplusOf = (t) => { let s = -SIZE; for (const pos in m) s += Math.max(count(t, pos), m[pos]); return s; };
        let pending = [];
        for (const ti of dr.ord) {
          if (dr.dn.includes(ti)) continue;
          const t = L.teams[ti], sur = surplusOf(t), h = holes(L, t);
          let victims = null;
          if (hu.has(ti) && sur === 0 && by.has(ti) && by.get(ti).length) bad(`team ${ti} has nothing to cut but gave ${by.get(ti).length} players`);
          if (hu.has(ti) && sur > 0) {
            if (by.has(ti)) {
              const ids = by.get(ti);
              if (new Set(ids).size !== ids.length) bad(`team ${ti}: a player is listed twice`);
              if (ids.length !== sur) bad(`team ${ti} must cut exactly ${sur} players, got ${ids.length}`);
              const left = {}; for (const pos in m) left[pos] = count(t, pos);
              victims = ids.map((id) => {
                const p = t.ro.find((x) => x.id === id); if (!p) bad(`team ${ti}: ${id} is not on the roster`);
                if (left[p.ps] <= m[p.ps]) bad(`team ${ti}: ${p.nm} (${p.ps}) cannot be cut: the position is at its minimum`);
                left[p.ps]--; return p;
              });
            } else if (opts.hold) { pending = [{ t: ti, surplus: sur, holes: h }]; break; }
          }
          if (!victims) {                                                                    // the AI rule: cut the lowest value above the minimum
            victims = []; const left = {}; for (const pos in m) left[pos] = count(t, pos);
            for (let k = 0; k < sur; k++) {
              const c = t.ro.filter((p) => left[p.ps] > m[p.ps] && !victims.includes(p)).sort((a, b) => value(a, rules) - value(b, rules) || byId(a, b))[0];
              victims.push(c); left[c.ps]--;
            }
          }
          for (const p of victims) { removePlayer(t, p); L.fa.push(p); cut.push({ t: ti, id: p.id, nm: p.nm, ps: p.ps }); }
          let wr = null;
          for (const pos in m) while (count(t, pos) < m[pos]) {                              // holes: the pool first, then a walk-on
            const pool = L.fa.filter((p) => p.ps === pos).sort((a, b) => value(b, rules) - value(a, rules) || byId(a, b));
            let p, from;
            if (pool.length) { p = joined(L, pool[0]); L.fa.splice(L.fa.indexOf(p), 1); from = 'pool'; }
            else { wr = wr || STD.stream(L.rs, dr.s, KIND.FAWALK, ti); p = P.newRookie(wr, newRules(rules), pos, 99, usedAll(L), takenAll(L), opts.ctx); from = 'walkon'; }
            addPlayer(t, p); filled.push({ t: ti, from, id: p.id, nm: p.nm, ps: p.ps });
          }
          fixDepth(t); dr.dn.push(ti);
        }
        const done = !pending.length;
        if (done) closeOffseason(L, opts);
        return { held: !done, done, cut, filled, pending, season: L.ssn };
      });
    }

    // the last step: pool trimmed, team edge, next season
    function closeOffseason(L, opts) {
      const rules = L.rules, s = L.dr.s, E_ = rules.edge;
      // round 6: an older league gets the upgrade rules now; the computer teams train (not in the hidden seasons of a new league), then every depth chart is best first again
      if (!(opts && opts.burn)) {
        if (!rules.up) rules.up = JSON.parse(JSON.stringify(STD.UP_DEFAULT));
        STD.aiTrain(L, opts);
        for (const t of L.teams) fixDepth(t);
      }
      L.fa = L.fa.sort((a, b) => value(b, rules) - value(a, rules) || byId(a, b)).slice(0, FR(L).fa.poolSize);
      const rngE = STD.stream(L.rs, s, P.K.EDGE);
      for (const t of L.teams) t.ed = round3(clamp(E_.keep * t.ed + E_.sd * rngE.gauss(), -E_.clamp, E_.clamp));
      L.ssn = s + 1; L.wk = 0; L.ph = 'reg'; L.po = null; L.res = []; L.dr = null;
      L.teams.forEach((t) => { t.rc = [0, 0, 0, 0, 0]; });
      const burn = !!(opts && opts.burn); if (!burn) { rules.sched = 2; STD.newRules(rules); }      // 1.10 (lg-std 1.12): the good order of the weeks
      L.sch = P.scheduleFor(L.shape, STD.stream(L.rs, L.ssn, P.K.SCHED), burn ? null : rules);
      STD.pollStart(L);      // a league with no ties starts the season with its preseason Top 25 (nothing for other leagues)
    }

    // ------------------------------------------------------------ depth chart
    // orders = [{t, auto: true}] (best rating first) or [{t, order: {QB: [ids best first], WR: [...]}}] (each listed position must name
    // every player of the team at that position exactly once). Allowed before the first game of a season (phase 'reg', week 0, no results):
    // XP follows the depth chart of the season that was played, so it cannot be changed during the season.
    // Returns { changed: [team indexes] }.
    function depthWith(L, orders = [], opts = {}) {
      if (L.dp !== 'full') bad('this is not a Full league');
      if (!(L.ph === 'reg' && L.wk === 0 && L.res.length === 0 && !L.po)) bad('the depth chart can only be set before the first game of a season');
      return tx(L, () => {
        const changed = [];
        for (const e of orders || []) {
          if (!e || !Number.isInteger(e.t) || e.t < 0 || e.t >= L.teams.length) bad('a depth entry needs a team index t');
          const t = L.teams[e.t];
          if (e.auto) fixDepth(t);
          else {
            if (!e.order || typeof e.order !== 'object') bad(`team ${e.t}: give auto: true or an order`);
            for (const pos of Object.keys(e.order)) {
              const ids = e.order[pos], have = t.ro.filter((p) => p.ps === pos);
              if (!have.length) bad(`team ${e.t}: unknown position ${pos}`);
              if (!Array.isArray(ids) || ids.length !== have.length || new Set(ids).size !== ids.length || ids.some((id) => !have.some((p) => p.id === id))) bad(`team ${e.t}: the ${pos} list must name each of the team's ${have.length} players once`);
              ids.forEach((id, i) => { have.find((p) => p.id === id).sl = i; });
            }
          }
          changed.push(e.t);
        }
        return { changed };
      });
    }

    // ------------------------------------------------------------ the whole offseason
    // Runs every stage that is open: opens the offseason (ph 'done'), the draft, free agency, the roster check. opts = { humans, hold, ctx,
    // picks: [{t,id}], signs: [{t,ids}], cuts: [{t,ids}] }. With no humans (and no hold) it runs by itself. With humans and hold it stops at the
    // first human turn that has no entry: held true, stage 'dr' | 'fa' | 'cut', pending [...]. Call again with more entries to go on.
    // Returns { held, stage, retired, report, picks, signed, cut, filled, pending, season }.
    function offseasonFull(L, opts = {}) {
      const out = { held: false, stage: null, retired: null, report: null, picks: [], signed: [], cut: [], filled: [], pending: [], season: null };
      if (L.ph === 'done') { const o = openOffseason(L, opts); out.retired = o.retired; out.report = o.report; }
      if (L.ph === 'dr') { const r = draftWith(L, opts.picks || [], opts); out.picks = r.picks; if (r.held) return Object.assign(out, { held: true, stage: 'dr', pending: r.pending }); }
      if (L.ph === 'fa') { const r = freeAgencyWith(L, opts.signs || [], opts); out.signed = r.signed; if (r.held) return Object.assign(out, { held: true, stage: 'fa', pending: r.pending }); }
      if (L.ph === 'cut') { const r = cutWith(L, opts.cuts || [], opts); out.cut = r.cut; out.filled = r.filled; if (r.held) return Object.assign(out, { held: true, stage: 'cut', pending: r.pending }); }
      out.season = L.ssn; return out;
    }

    // where the offseason stands (changes nothing): { stage: 'play' | 'done' | 'dr' | 'fa' | 'cut', next: {t, ...} | null, human: bool }
    function offseasonStatus(L, opts = {}) {
      const hu = humanSet(L, opts);
      if (L.ph === 'reg') return { stage: 'play', next: null, human: false };
      if (L.ph === 'done') return { stage: 'done', next: null, human: false };
      const dr = L.dr, nT = L.teams.length;
      if (L.ph === 'dr') { const n = dr.pk.length, t = dr.ord[n % nT]; return { stage: 'dr', next: { t, n, round: Math.floor(n / nT) }, human: hu.has(t) }; }
      const t = dr.ord.find((x) => !dr.dn.includes(x));
      return { stage: L.ph, next: { t }, human: hu.has(t) };
    }

    // ------------------------------------------------------------ checks (no files)
    // Returns a list of problems (empty = fine). Rosters are checked at 40 / every position at its minimum in phases 'reg' and 'done'.
    function checkFull(L) {
      const bad_ = [], rules = L.rules, m = minOf(rules), SIZE = rosterSize(rules), ids = new Set(), names = new Set();
      if (L.dp !== 'full') bad_.push('dp is not full');
      if (!PHASES.includes(L.ph)) bad_.push('phase ' + L.ph);
      if (!Array.isArray(L.fa)) bad_.push('no pool'); if (L.dr === undefined) bad_.push('no dr field');
      const chk = (p, where) => {
        if (ids.has(p.id)) bad_.push('duplicate id ' + p.id); ids.add(p.id);
        for (const [k, v] of Object.entries(p.rt)) {
          if (!(v >= 1 && v <= 10)) bad_.push(`${p.id} ${k} ${v} outside 1 to 10`);
          if (v > p.pt + (rules.up ? rules.up.over : 0) + 1e-9) bad_.push(`${p.id} ${k} ${v} above potential ${p.pt}`);
          if (Math.abs(v * 10 - Math.round(v * 10)) > 1e-6) bad_.push(`${p.id} ${k} ${v} not one decimal`);
        }
        if (!(p.xp === 0)) bad_.push(`${p.id} xp stored`);
      };
      const settled = L.ph === 'reg' || L.ph === 'done';
      for (const t of L.teams) {
        if (settled && t.ro.length !== SIZE) bad_.push(`${t.nm} has ${t.ro.length} players`);
        for (const [pos] of rules.positions) {
          const ps = t.ro.filter((p) => p.ps === pos).sort((a, b) => a.sl - b.sl);
          if (settled && ps.length !== m[pos]) bad_.push(`${t.nm} has ${ps.length} ${pos}, minimum ${m[pos]}`);
          if (ps.some((p, i) => p.sl !== i)) bad_.push(`${t.nm} ${pos} slots wrong`);
        }
        const own = new Set();        // 1.3: a name must be unique within its team in EVERY shape (the Standard rule; Standard 8-team leagues may repeat a name on two teams, and an upgraded one keeps it)
        for (const p of t.ro) { chk(p, t.nm); if (own.has(p.nm)) bad_.push('duplicate name ' + p.nm); own.add(p.nm); }
      }
      for (const p of L.fa) chk(p, 'pool');
      if (L.dr) for (const p of L.dr.cls) chk(p, 'class');
      if (settled && L.fa.length > FR(L).fa.poolSize) bad_.push('pool too big: ' + L.fa.length);
      for (const [, id] of L.rtd) if (ids.has(id)) bad_.push('retired id is live: ' + id);
      if (settled && L.dr !== null) bad_.push('dr is not null in a season');
      if (L.shape) P.checkShape(L, bad_);
      P.checkInj(L, bad_);
      return bad_;
    }
    // depth charts best rating first (ties id) for the teams in `teams` (default all): the AI default
    function depthIsBestFirst(L, teams) {
      const bad_ = [];
      for (const ti of teams || L.teams.map((t, i) => i)) {
        const t = L.teams[ti], by = {}; for (const p of t.ro) (by[p.ps] = by[p.ps] || []).push(p);
        for (const pos in by) { const s = by[pos].slice().sort((a, b) => a.sl - b.sl); for (let i = 1; i < s.length; i++) if (overall(s[i - 1]) < overall(s[i]) - 1e-12) bad_.push(`${t.nm} ${pos} not best first`); }
      }
      return bad_;
    }

    return { STD, makeFullLeague, upgradeToFull, openOffseason, draftWith, freeAgencyWith, cutWith, depthWith, offseasonFull, offseasonStatus,
      value, gain, checkFull, depthIsBestFirst, rosterSize, minOf, version: VERSION, KIND, RESERVED, STAGES, PHASES };
  }

  return { make, version: VERSION, KIND, RESERVED, STAGES, PHASES };
})();
if (typeof module !== 'undefined' && module.exports) module.exports = LGFULL;

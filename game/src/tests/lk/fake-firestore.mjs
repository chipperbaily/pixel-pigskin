// In-memory fake of the Firebase web SDK (the parts HQ uses) with a JavaScript copy of the CANDIDATE RULES
// (HQ 0.7: D:\PigskinHQ\firestore.rules.hq07-candidate; older: hq06, linked-candidate). It REFUSES what those rules refuse, as far as it is cheap to copy:
// unknown collections, field names outside the shapes, size limits, score limits, list-in-list, who may write what, the code pattern.
// It is NOT the real rules engine: the emulator test (hq-emulator.test.mjs) is the check that counts.

const DENY = () => Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
const isInt = Number.isInteger;
const isNum = (x) => typeof x === 'number' && Number.isFinite(x);
const isStr = (x) => typeof x === 'string';
const isMap = (x) => x && typeof x === 'object' && !Array.isArray(x);
const isList = Array.isArray;
const keysOnly = (d, ks) => isMap(d) && Object.keys(d).every((k) => ks.includes(k));
const keysAll = (d, ks) => isMap(d) && ks.every((k) => k in d);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const affected = (a, b) => { const ks = new Set([...Object.keys(a || {}), ...Object.keys(b || {})]); return [...ks].filter((k) => !eq((a || {})[k], (b || {})[k])); };
const subset = (arr, ks) => arr.every((k) => ks.includes(k));

export function createStore() {
  return { docs: new Map(), reads: 0, writes: 0, deletes: 0, ver: 0, listeners: new Set(), maxAccess: 0, log: [], failNext: null, ackLost: null, apps: [], now: () => Date.now() };
}
const clone = (x) => (x === undefined ? undefined : JSON.parse(JSON.stringify(x)));
// "Firestore" value checks for any write: no undefined, no list directly in a list, under 1 MiB
function checkValue(v, inList = false, path = '') {
  if (v === undefined) throw Object.assign(new Error('Unsupported field value: undefined at ' + path), { code: 'invalid-argument' });
  if (typeof v === 'function') throw Object.assign(new Error('function value at ' + path), { code: 'invalid-argument' });
  if (Array.isArray(v)) {
    if (inList) throw Object.assign(new Error('Nested arrays are not supported (at ' + path + ')'), { code: 'invalid-argument' });
    v.forEach((x, i) => checkValue(x, true, path + '[' + i + ']'));
  } else if (v && typeof v === 'object') for (const k of Object.keys(v)) checkValue(v[k], false, path + '.' + k);
}
const sizeOf = (d) => JSON.stringify(d).length;

// ---------------------------------------------------------------- the candidate rules, copied
// the league code: 6 characters (every set of rules until full2) OR, since the codes5 candidate (HQ 0.16), also 5 digits [1-9][0-9]{4}
// The older rule names (hq06 ... full2) are FEATURE sets for the older tests; every test world accepts both shapes, except a world with store.codes6 = true (the rules as they were before HQ 0.16).
const validLgCode = (c, store) => /^[A-HJKMNP-Z2-9]{6}$/.test(c) || (!(store && store.codes6) && /^[1-9][0-9]{4}$/.test(c));
const validLg = (l) => /^[A-Za-z0-9]{20}$/.test(l);
const idxForm = (i) => /^(0|[1-9][0-9]?)$/.test(i);
const WK = /^[0-9]{1,4}-[0-9]{1,3}$/, SUBK = /^[0-9]{1,4}-[0-9]{1,3}-[0-9]{1,2}$/;
const F2 = (store) => store.rules === 'full2' || store.rules === 'codes5' || store.rules === 'college';      // the Full offseason keys (HQ 0.15) are part of the codes5 candidate too
const NEW_RULES = (store) => store.rules === 'hq06' || store.rules === 'hq07' || store.rules === 'hq09' || store.rules === 'full2' || store.rules === 'codes5' || store.rules === 'college';      // the list rule and the closed-joining check (0.6)

function rulesFor(store, auth, accessCount) {
  const now = store.now();
  const signedIn = () => !!auth;
  const google = () => !!auth && auth.provider === 'google.com';
  const verifiedEmail = () => !!auth && !!auth.email && auth.emailVerified === true;
  const recentMs = (t) => isInt(t) && t > 0 && t <= now + 300000;
  const ovrAt = (l, i) => l.length <= i || (isStr(l[i]) && l[i].length <= 16 && /^[0-9]{1,4}-[0-9]{1,3}-[0-9]{1,2}$/.test(l[i]));
  const ovrOK = (l) => isList(l) && l.length <= 20 && Array.from({ length: 20 }, (_, i) => ovrAt(l, i)).every(Boolean);
  const OLDK = ['v', 'nm', 'rs', 'season', 'wk', 'ph', 'rules', 'commish', 'opts', 'hold', 'ovr', 'updatedAt'];
  const metaCore = (d) => isInt(d.v) && d.v >= 1 && d.v <= 99 && isStr(d.nm) && d.nm.length >= 1 && d.nm.length <= 40 && isNum(d.rs)
    && isInt(d.season) && d.season >= 1 && d.season <= 9999 && isInt(d.wk) && d.wk >= 0 && d.wk <= 99
    && isStr(d.ph) && d.ph.length >= 1 && d.ph.length <= 12
    && ((isStr(d.rules) && d.rules.length <= 8000) || (isMap(d.rules) && Object.keys(d.rules).length <= 60))
    && isStr(d.commish) && d.commish.length >= 1 && d.commish.length <= 128 && isMap(d.opts) && Object.keys(d.opts).length <= 20
    && typeof d.hold === 'boolean' && ovrOK(d.ovr) && recentMs(d.updatedAt);
  const metaOld = (d) => keysOnly(d, OLDK) && keysAll(d, OLDK) && metaCore(d);
  const metaBig = (d) => keysOnly(d, [...OLDK, 'lay', 'n', 'ts', 'rtd', 'shape', 'inj', 'hurt', 'cx', 'picks', ...(F2(store) ? ['dp', 'fa', 'dr'] : []), ...(store.nopl ? [] : ['pl'])]) && keysAll(d, [...OLDK, 'lay', 'n', 'ts', 'rtd']) && metaCore(d)
    && d.v === 2 && d.lay === 2 && isInt(d.n) && d.n >= 4 && d.n <= 64 && isMap(d.ts) && Object.keys(d.ts).length <= 64
    && isList(d.rtd) && d.rtd.length <= 20000 && (!('shape' in d) || (isMap(d.shape) && Object.keys(d.shape).length <= 20))
    && (!('inj' in d) || ['LOW', 'NORMAL'].includes(d.inj)) && (!('hurt' in d) || (isMap(d.hurt) && Object.keys(d.hurt).length <= 64)) && (!('cx' in d) || (isMap(d.cx) && Object.keys(d.cx).length <= 4))
    && (!('picks' in d) || (isMap(d.picks) && Object.keys(d.picks).length <= 20))   // hq09 (HQ 0.13)
    && (!('pl' in d) || (isMap(d.pl) && keysOnly(d.pl, ['w', 'r', 'p']) && keysAll(d.pl, ['w', 'r', 'p']) && isInt(d.pl.w) && d.pl.w >= 0 && d.pl.w <= 99 && isList(d.pl.r) && d.pl.r.length <= 25 && isList(d.pl.p) && d.pl.p.length <= 25))   // college (HQ 0.17): the Top 25; a world with store.nopl = true is the rules before it
    && (!F2(store) || ((!('dp' in d) || d.dp === 'full') && (!('fa' in d) || (isList(d.fa) && d.fa.length <= 400)) && (!('dr' in d) || (isMap(d.dr) && Object.keys(d.dr).length <= 6))));   // full2 (HQ 0.15)
  const metaOK = (d) => metaOld(d) || metaBig(d);
  const slotBase = (d) => keysOnly(d, ['uid', 'g', 'nm', 'since']) && keysAll(d, ['uid', 'g', 'nm', 'since'])
    && isStr(d.uid) && d.uid.length >= 1 && d.uid.length <= 128 && (d.g === null || (isStr(d.g) && d.g.length >= 3 && d.g.length <= 100))
    && isStr(d.nm) && d.nm.length >= 1 && d.nm.length <= 40 && recentMs(d.since);
  const gIsMine = (d) => d.g === null || (verifiedEmail() && d.g === auth.email);
  const nk = (x) => Object.keys(x).length;
  const lookOK = (d) => (!('lo' in d) || (isMap(d.lo) && nk(d.lo) <= 2)) && (!('sty' in d) || (isMap(d.sty) && nk(d.sty) <= 12))
    && (!('lk' in d) || (isMap(d.lk) && nk(d.lk) <= 2 && isStr(d.lk.c) && d.lk.c.length <= 9 && isStr(d.lk.d) && d.lk.d.length <= 9));   // hq09
  const extrasOK = (d) => (!('pb' in d) || (isMap(d.pb) && nk(d.pb) <= 2 && isList(d.pb.plays) && d.pb.plays.length <= 120))  // v3.04: 120 (pb120 candidate) && (!('yp' in d) || (isMap(d.yp) && nk(d.yp) <= 6))
    && (!('pv' in d) || (isMap(d.pv) && nk(d.pv) <= 80)) && (!('stx' in d) || (isMap(d.stx) && nk(d.stx) <= 6))   // hq09
    && (!F2(store) ? !('of' in d) || true : (!('of' in d) || ofOK(d.of)));   // full2 (HQ 0.15): his entries for the Full offseason
  const ofOK = (o) => isMap(o) && nk(o) <= 4 && keysOnly(o, ['s', 'dr', 'fa', 'cut']) && keysAll(o, ['s']) && isInt(o.s) && o.s >= 1 && o.s <= 9999
    && (!('dr' in o) || (isList(o.dr) && o.dr.length <= 200)) && (!('fa' in o) || (isList(o.fa) && o.fa.length <= 30)) && (!('cut' in o) || (isList(o.cut) && o.cut.length <= 20));
  const chunkOK = (d) => isMap(d) && ['id', 'nm', 'ro'].every((k) => k in d) && Object.keys(d).length <= 24
    && lookOK(d) && extrasOK(d)
    && isStr(d.id) && d.id.length >= 1 && d.id.length <= 24 && isStr(d.nm) && d.nm.length >= 1 && d.nm.length <= 40
    && isList(d.ro) && d.ro.length <= 60 && (!('up' in d) || (isList(d.up) && d.up.length <= 200))
    && (!('cr' in d) || ((isNum(d.cr) && d.cr > -1000000 && d.cr < 1000000) || (isMap(d.cr) && Object.keys(d.cr).length <= 20)));
  const gameRow = (r, n) => keysOnly(r, ['a', 'b', 'pa', 'pb', 'src']) && keysAll(r, ['a', 'b', 'pa', 'pb', 'src'])
    && isInt(r.a) && r.a >= 0 && r.a < n && isInt(r.b) && r.b >= 0 && r.b < n && r.a !== r.b
    && isInt(r.pa) && r.pa >= 0 && r.pa <= 80 && isInt(r.pb) && r.pb >= 0 && r.pb <= 80 && ['sim', 'hand', 'pc', 'sub'].includes(r.src);
  // like the rules: the first four rows and the last row are looked at (all of them in an 8-team week)
  const bxOn = () => globalThis.__BXOFF !== true;   // v2.86: the stats candidate (bx allowed); a test sets __BXOFF to play the rules before it
  const bxStr = (d, max) => !('bx' in d) || (bxOn() && isStr(d.bx) && d.bx.length >= 2 && d.bx.length <= max);
  const weekOK = (d, n) => keysOnly(d, ['games', 'by', 't'].concat(bxOn() ? ['bx'] : [])) && bxStr(d, 40000) && keysAll(d, ['games', 'by', 't']) && isList(d.games) && d.games.length >= 1 && d.games.length * 2 <= n
    && d.games.slice(0, 4).every((r) => gameRow(r, n)) && gameRow(d.games[d.games.length - 1], n) && isStr(d.by) && d.by.length >= 1 && d.by.length <= 128 && recentMs(d.t);
  const subOK = (d, n) => keysOnly(d, ['a', 'b', 'pa', 'pb', 'uid', 't', 'gi'].concat(bxOn() ? ['bx'] : [])) && bxStr(d, 2500) && keysAll(d, ['a', 'b', 'pa', 'pb', 'uid', 't', 'gi'])
    && isInt(d.a) && d.a >= 0 && d.a < n && isInt(d.b) && d.b >= 0 && d.b < n && d.a !== d.b
    && isInt(d.pa) && d.pa >= 0 && d.pa <= 80 && isInt(d.pb) && d.pb >= 0 && d.pb <= 80   // v2.82: 80 (was 56)
    && d.uid === (auth && auth.uid) && recentMs(d.t) && isInt(d.gi) && d.gi >= 0 && d.gi * 2 < n;
  const teamRef = (x) => (isInt(x) && x >= 0 && x < 64) || (isStr(x) && x.length >= 1 && x.length <= 24);
  const histOK = (d) => keysOnly(d, ['ch', 'ru', 'st', 't']) && keysAll(d, ['ch', 'ru', 'st']) && teamRef(d.ch) && teamRef(d.ru)
    && isList(d.st) && d.st.length <= 64 && (!('t' in d) || recentMs(d.t));
  return { signedIn, google, verifiedEmail, recentMs, metaOK, slotBase, gIsMine, chunkOK, weekOK, subOK, histOK, accessCount };
}

// the decision for one document operation. kind: get | list | create | update | delete. view.pre(path) / view.post(path) read documents.
function allowed(store, auth, kind, path, newData, oldData, view) {
  const parts = path.split('/'), acc = { n: 0 };
  const R = rulesFor(store, auth);
  const coll = parts[0];
  const getAfter = (p) => { acc.n++; return view.post(p); };
  const existsAfter = (p) => { acc.n++; return view.post(p) !== undefined; };
  const exists = (p) => { acc.n++; return view.pre(p) !== undefined; };
  const getPre = (p) => { acc.n++; return view.pre(p); };
  const result = (ok) => ({ ok: !!ok, access: acc.n });
  if (coll === 'leagueCodes' && parts.length === 2) {
    const code = parts[1];
    if (kind === 'get') return result(R.signedIn() && validLgCode(code, store));
    if (kind === 'create') return result(R.google() && validLgCode(code, store) && keysOnly(newData, ['lg', 'commish']) && keysAll(newData, ['lg', 'commish'])
      && isStr(newData.lg) && validLg(newData.lg) && isStr(newData.commish) && newData.commish === auth.uid);
    if (kind === 'delete') return result(R.google() && validLgCode(code, store) && oldData.commish === auth.uid);
    return result(false);
  }
  // v2.81: the ACCOUNT PLAYBOOK (rules published Dec 1 2026): users/{uid}/playbook/book, a JavaScript copy of the rule the real emulator test (rules.playbook.test.mjs) checked
  // v2.95: SEND TO ADMIN: adminReports/{id} (create only; get and list only for the admin's verified e-mail; a JavaScript copy of rules.adminreports.test.mjs's rule)
  if (coll === 'adminReports' && parts.length === 2) {
    const reportsAdmin = () => R.verifiedEmail() && auth.email === 'micah.bennett@gmail.com';
    if (kind === 'get' || kind === 'list') return result(reportsAdmin());
    if (kind !== 'create') return result(false);
    return result(R.google() && R.verifiedEmail() && /^r[a-z0-9]{10,20}$/.test(parts[1]) && keysOnly(newData, ['txt', 't', 'v', 'by', 'from']) && keysAll(newData, ['txt', 't', 'v', 'by', 'from'])
      && isStr(newData.txt) && newData.txt.length >= 1 && newData.txt.length <= 20000 && isInt(newData.t) && R.recentMs(newData.t)
      && isStr(newData.v) && newData.v.length <= 12 && isStr(newData.by) && newData.by.length <= 12 && isStr(newData.from) && newData.from.length <= 120 && newData.from === auth.email);
  }
  if (coll === 'users') {
    // v2.82: SEND TO ME: users/{uid}/reports/{id} (create only, Google sign-in of the account; a JavaScript copy of rules.reports.test.mjs's rule)
    if (parts.length === 4 && parts[2] === 'reports') {
      if (kind !== 'create') return result(false);
      return result(R.google() && auth.uid === parts[1] && /^r[a-z0-9]{10,20}$/.test(parts[3]) && keysOnly(newData, ['txt', 't', 'v', 'by']) && keysAll(newData, ['txt', 't', 'v', 'by'])
        && isStr(newData.txt) && newData.txt.length >= 1 && newData.txt.length <= 20000 && isInt(newData.t) && R.recentMs(newData.t)
        && isStr(newData.v) && newData.v.length <= 12 && isStr(newData.by) && newData.by.length <= 12);
    }
    if (parts.length !== 4 || parts[2] !== 'playbook') return result(false);
    const mine = R.google() && auth.uid === parts[1] && parts[3] === 'book';
    if (kind === 'get') return result(mine);
    if (kind === 'create' || kind === 'update') return result(mine && keysOnly(newData, ['plays', 'libv', 't', 'by', 'n']) && isList(newData.plays) && newData.plays.length <= 120
      && isInt(newData.t) && isInt(newData.libv) && isStr(newData.by) && newData.by.length <= 12 && isInt(newData.n) && (oldData == null || newData.t >= oldData.t));
    return result(false);
  }
  if (coll !== 'lgs') return result(false);
  const lg = parts[1];
  const isCommish = () => R.google() && (getAfter('lgs/' + lg) || {}).commish === auth.uid;
  const ownsSlot = (i) => !!auth && exists('lgs/' + lg + '/slots/' + i) && (getPre('lgs/' + lg + '/slots/' + i) || {}).uid === auth.uid;
  const ownsSlotAfter = (i) => !!auth && existsAfter('lgs/' + lg + '/slots/' + i) && (getAfter('lgs/' + lg + '/slots/' + i) || {}).uid === auth.uid;
  const teamN = () => (getPre('lgs/' + lg) || {}).n ?? 8;
  const layOf = () => (getPre('lgs/' + lg) || {}).lay ?? 1;
  const validIdx = (i) => idxForm(i) && Number(i) < teamN();
  if (parts.length === 2) {
    if (kind === 'get') return result(R.signedIn() && validLg(lg));
    if (kind === 'create') return result(validLg(lg) && R.google() && R.metaOK(newData) && newData.commish === auth.uid);
    if (kind === 'update') return result(validLg(lg) && (process.env.HQ_FAKE_MUTATE === 'f' ? R.signedIn() : (R.google() && oldData.commish === auth.uid)) && R.metaOK(newData) && newData.commish === oldData.commish
      && (store.rules === 'hq06' || process.env.HQ_FAKE_MUTATE === 'e' || ((newData.lay ?? 1) === (oldData.lay ?? 1) && (newData.n ?? 8) === (oldData.n ?? 8))));
    return result(false);
  }
  if (parts.length !== 4) return result(false);
  const sub = parts[2], id = parts[3];
  if (!validLg(lg)) return result(false);
  if (kind === 'get') {
    if (sub === 'slots' || sub === 'teams') return result(R.signedIn() && idxForm(id));
    if (sub === 'weeks') return result(R.signedIn() && WK.test(id));
    if (sub === 'subs') return result(R.signedIn() && SUBK.test(id));
    if (sub === 'hist') return result(R.signedIn() && /^[0-9]{1,4}$/.test(id));
    return result(false);
  }
  if (sub === 'slots') {
    if (kind === 'create') {
      if (!(R.signedIn() && idxForm(id) && R.slotBase(newData) && R.gIsMine(newData) && newData.uid === auth.uid && existsAfter('lgs/' + lg))) return result(false);
      const l = getAfter('lgs/' + lg) || {};                                                    // ONE lookup: the team count and the closed flag
      return result((process.env.HQ_FAKE_MUTATE === 'c' || Number(id) < (l.n ?? 8)) && (!NEW_RULES(store) || process.env.HQ_FAKE_MUTATE === 'b' || ((l.opts || {}).closed !== true)));
    }
    if (!validIdx(id)) return result(false);
    if (kind === 'update') return result(R.signedIn() && (
      (oldData.uid === auth.uid && subset(affected(newData, oldData), ['g']) && R.slotBase(newData) && R.gIsMine(newData))
      || (R.verifiedEmail() && isStr(oldData.g) && oldData.g === auth.email && subset(affected(newData, oldData), ['uid']) && newData.uid === auth.uid && R.slotBase(newData))
      || (isCommish() && R.slotBase(newData))));
    if (kind === 'delete') return result(R.signedIn() && (oldData.uid === auth.uid || isCommish()));
  }
  if (sub === 'teams') {
    if (kind === 'create') {
      const l = getAfter('lgs/' + lg) || {}, lay = l.lay ?? 1, comm = R.google() && l.commish === auth.uid;      // ONE lookup of the league document
      if (!(idxForm(id) && (process.env.HQ_FAKE_MUTATE === 'g' || Number(id) < (l.n ?? 8)) && R.chunkOK(newData))) return result(false);
      const ownerOk = () => (process.env.HQ_FAKE_MUTATE === 'd' ? R.signedIn() : ownsSlotAfter(id));          // 'd': anyone signed in may create a team document (layout 2)
      return result((lay === 1 && comm) || (lay === 2 && newData.id === id && (comm || ownerOk())));
    }
    if (!idxForm(id)) return result(false);
    if (kind === 'update') {
      if (isCommish() && R.chunkOK(newData)) return result(true);
      return result(ownsSlot(id) && subset(affected(newData, oldData), ['ro', 'cr', 'up', 'nm', 'lk', 'lo', 'pb', 'yp', 'pv', 'stx', ...(F2(store) ? ['of'] : [])]) && R.chunkOK(newData) && newData.ro.length === oldData.ro.length);
    }
    if (kind === 'delete') return result(layOf() === 2 && isCommish());
    return result(false);
  }
  if (sub === 'weeks') {
    if (!WK.test(id)) return result(false);
    if (kind === 'create' || kind === 'update') return result(isCommish() && R.weekOK(newData, teamN()));
    return result(false);
  }
  if (sub === 'subs') {
    if (!SUBK.test(id)) return result(false);
    if (kind === 'create' || kind === 'update') return result(R.signedIn() && R.subOK(newData, teamN()) && (ownsSlot(String(newData.a)) || ownsSlot(String(newData.b))));
    if (kind === 'delete') return result(isCommish());
    return result(false);
  }
  if (sub === 'hist') {
    if (!/^[0-9]{1,4}$/.test(id)) return result(false);
    if (kind === 'create' || kind === 'update') return result(isCommish() && R.histOK(newData));
    return result(false);
  }
  return result(false);
}
function listAllowed(store, auth, path, wheres) {
  const parts = path.split('/');
  // HQ 0.6 candidate: list of leagueCodes only for a Google-signed-in person AND a query that carries commish == uid (store.rules = 'hq06')
  if (parts[0] === 'leagueCodes' && parts.length === 1) {
    const MUT = process.env.HQ_FAKE_MUTATE;            // mutation check (sandbox): 'a' breaks the list rule (no commish filter needed)
    if (MUT === 'a') return NEW_RULES(store) && !!auth && auth.provider === 'google.com';
    return NEW_RULES(store) && !!auth && auth.provider === 'google.com' && (wheres || []).some((w) => w.field === 'commish' && w.op === '==' && w.value === auth.uid);
  }
  if (parts[0] === 'lgs' && parts.length === 3 && ['slots', 'teams', 'weeks', 'subs', 'hist'].includes(parts[2]) && validLg(parts[1])) return !!auth;
  return false;
}

// ---------------------------------------------------------------- the fake SDK
function fireListeners(store, path) {
  for (const l of [...store.listeners]) if (l.path === path) { const d = store.docs.get(path); store.reads++; Promise.resolve().then(() => l.cb(snapOf(path, d))); }
}
function snapOf(path, d) { return { id: path.split('/').pop(), exists: () => d !== undefined, data: () => (d === undefined ? undefined : clone(d.data)) }; }

// apply a list of {op, path, data}; all or nothing; the rules see the state after the whole batch (getAfter)
function commit(store, auth, ops, single) {
  if (store.hook) { const h = store.hook; store.hook = null; h(); }
  if (store.failNext && store.failNext.skip > 0) store.failNext.skip--;
  else if (store.failNext && store.failNext.when === 'before') { store.failNext = null; throw Object.assign(new Error('network down'), { code: 'unavailable' }); }
  const post = new Map(store.docs);
  const planned = [];
  for (const o of ops) {
    if (o.op === 'set' || o.op === 'update') checkValue(o.data, false, o.path);
    const pre = store.docs.get(o.path);
    if (o.op === 'set') { post.set(o.path, { data: clone(o.data) }); planned.push({ ...o, kind: pre ? 'update' : 'create', oldData: pre && pre.data }); }
    else if (o.op === 'update') { if (!pre) throw Object.assign(new Error('No document to update: ' + o.path), { code: 'not-found' }); post.set(o.path, { data: { ...clone(pre.data), ...clone(o.data) } }); planned.push({ ...o, kind: 'update', oldData: pre.data }); }
    else if (o.op === 'delete') { post.delete(o.path); planned.push({ ...o, kind: 'delete', oldData: pre && pre.data }); }
  }
  const view = { pre: (p) => (store.docs.get(p) || {}).data, post: (p) => (post.get(p) || {}).data };
  let total = 0;
  for (const p of planned) {
    if (p.kind === 'delete' && !p.oldData) continue;
    const newData = p.kind === 'delete' ? null : post.get(p.path).data;
    if (newData && sizeOf(newData) > 1048000) throw Object.assign(new Error('Document too large: ' + p.path), { code: 'invalid-argument' });
    const r = allowed(store, auth, p.kind, p.path, newData, p.oldData, view);
    store.log.push({ kind: p.kind, path: p.path, ok: r.ok, access: r.access });
    if (!r.ok) throw DENY();
    total += r.access;
    if (single && r.access > 10) throw Object.assign(new Error('too many document access calls'), { code: 'invalid-argument' });
  }
  if (total > 20) throw Object.assign(new Error('more than 20 document access calls in one batch (' + total + ')'), { code: 'invalid-argument' });
  store.maxAccess = Math.max(store.maxAccess, total);
  // commit
  const touched = [];
  for (const p of planned) {
    if (p.kind === 'delete') { store.docs.delete(p.path); store.deletes++; } else { const d = post.get(p.path); store.docs.set(p.path, { data: d.data, ver: ++store.ver }); store.writes++; }
    touched.push(p.path);
  }
  touched.forEach((p) => fireListeners(store, p));
  if (store.failNext && store.failNext.when === 'after') { store.failNext = null; throw Object.assign(new Error('network lost after commit'), { code: 'unavailable' }); }
}

export function makeSdk(store, opts = {}) {
  const users = opts.users || {};      // name -> {uid, email, displayName, provider, emailVerified}
  let nextGoogle = opts.google || null;
  const authState = { current: null, cbs: [] };
  const A = { initializeApp(config, name) { store.apps.push(name === undefined ? '[DEFAULT]' : name); return { name, config }; } };
  const F = {
    getAuth(app) {
      app.auth = app.auth || {
        get currentUser() { return authState.current; },
        authStateReady: async () => {},
      };
      return app.auth;
    },
    GoogleAuthProvider: class { setCustomParameters() {} },
    async signInWithPopup() {
      if (opts.popupError) throw Object.assign(new Error('popup'), { code: opts.popupError });
      const u = nextGoogle; if (!u) throw Object.assign(new Error('no user'), { code: 'auth/popup-closed-by-user' });
      authState.current = { uid: u.uid, email: u.email, displayName: u.displayName || null, isAnonymous: false, providerData: [{ providerId: 'google.com' }], emailVerified: u.emailVerified !== false };
      authState.cbs.forEach((c) => c(authState.current)); return { user: authState.current };
    },
    async signInAnonymously() {
      authState.current = { uid: 'anon-' + (++store.ver), email: null, displayName: null, isAnonymous: true, providerData: [] };
      authState.cbs.forEach((c) => c(authState.current)); return { user: authState.current };
    },
    async signOut() { authState.current = null; authState.cbs.forEach((c) => c(null)); },
    onAuthStateChanged(auth, cb) { authState.cbs.push(cb); Promise.resolve().then(() => cb(authState.current)); return () => {}; },
    connectAuthEmulator() {},
  };
  const authCtx = () => { const u = authState.current; return u ? { uid: u.uid, provider: u.isAnonymous ? 'anonymous' : 'google.com', email: u.email, emailVerified: u.emailVerified !== false && !u.isAnonymous } : null; };
  const X = {
    getFirestore(app) { return { app }; },
    setLogLevel() {}, connectFirestoreEmulator() {},
    doc(db, path) { return { path, id: path.split('/').pop() }; },
    collection(db, path) { return { path, collection: true }; },
    async getDoc(ref) {
      const a = authCtx(); const parts = ref.path.split('/'); store.reads++;
      const d = store.docs.get(ref.path);
      const r = allowed(store, a, 'get', ref.path, null, d && d.data, { pre: (p) => (store.docs.get(p) || {}).data, post: (p) => (store.docs.get(p) || {}).data });
      if (!r.ok) throw DENY();
      return snapOf(ref.path, d);
    },
    query(col, ...cs) { return { path: col.path, collection: true, wheres: cs.filter((c) => c && c.__where).map((c) => c.w) }; },
    where(field, op, value) { return { __where: true, w: { field, op, value } }; },
    async getDocs(col) {
      const a = authCtx();
      if (!listAllowed(store, a, col.path, col.wheres)) throw DENY();
      if (col.path === 'leagueCodes') {
        const out = []; for (const [p, d] of store.docs) { const ps = p.split('/'); if (ps.length === 2 && ps[0] === 'leagueCodes' && (col.wheres || []).every((w) => d.data[w.field] === w.value)) { out.push({ id: ps[1], data: () => clone(d.data) }); store.reads++; } }
        return { docs: out, size: out.length };
      }
      const out = []; for (const [p, d] of store.docs) { const ps = p.split('/'); if (ps.length === col.path.split('/').length + 1 && p.startsWith(col.path + '/')) { out.push({ id: ps[ps.length - 1], data: () => clone(d.data) }); store.reads++; } }
      return { docs: out, size: out.length };
    },
    async setDoc(ref, data) { commit(store, authCtx(), [{ op: 'set', path: ref.path, data }], true); },
    async updateDoc(ref, data) { commit(store, authCtx(), [{ op: 'update', path: ref.path, data }], true); },
    async deleteDoc(ref) { commit(store, authCtx(), [{ op: 'delete', path: ref.path }], true); },
    writeBatch() {
      const ops = [];
      return { set(ref, data) { ops.push({ op: 'set', path: ref.path, data }); return this; }, update(ref, data) { ops.push({ op: 'update', path: ref.path, data }); return this; },
        delete(ref) { ops.push({ op: 'delete', path: ref.path }); return this; }, async commit() { commit(store, authCtx(), ops, false); } };
    },
    // optimistic transaction: reads are versioned; if any document read changed before the commit, run again (the real SDK does the same, up to 5 times)
    async runTransaction(db, fn) {
      for (let attempt = 0; attempt < 5; attempt++) {
        const reads = new Map(), ops = [];
        const tx = {
          async get(ref) { const d = store.docs.get(ref.path); reads.set(ref.path, d ? d.ver : 0); store.reads++; return snapOf(ref.path, d); },
          set(ref, data) { ops.push({ op: 'set', path: ref.path, data }); return tx; }, update(ref, data) { ops.push({ op: 'update', path: ref.path, data }); return tx; },
          delete(ref) { ops.push({ op: 'delete', path: ref.path }); return tx; },
        };
        const out = await fn(tx);
        let clash = false; for (const [p, v] of reads) { const d = store.docs.get(p); if ((d ? d.ver : 0) !== v) clash = true; }
        if (clash) { store.txRetries = (store.txRetries || 0) + 1; continue; }
        if (ops.length) commit(store, authCtx(), ops, false);
        return out;
      }
      throw Object.assign(new Error('transaction failed after 5 tries'), { code: 'aborted' });
    },
    onSnapshot(ref, cb, errCb) {
      const a = authCtx();
      const r = allowed(store, a, 'get', ref.path, null, null, { pre: () => undefined, post: () => undefined });
      const l = { path: ref.path, cb };
      if (!r.ok) { Promise.resolve().then(() => errCb && errCb(DENY())); return () => {}; }
      store.listeners.add(l); store.reads++;
      const d = store.docs.get(ref.path); Promise.resolve().then(() => cb(snapOf(ref.path, d)));
      return () => store.listeners.delete(l);
    },
  };
  return { A, F, X, setGoogleUser(u) { nextGoogle = u; }, authState, currentUser: () => authState.current };
}
// a stand-alone adapter bound to one signed-in identity (for tests that do not go through the page)
export function signedIn(sdk, kind, user) {
  if (kind === 'google') { sdk.setGoogleUser(user); return sdk.F.signInWithPopup(); }
  return sdk.F.signInAnonymously();
}

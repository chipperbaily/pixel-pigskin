/* mv17same.js - lg-cloud 1.7 with no ENV.av (HQ, or a game that has not set it) = lg-cloud 1.6 byte for byte: the same seeded league life (create, 14 weeks,
   playoffs, offseason, a Full league's offseason steps) through both, every stored document compared. Run: node mv17same.js (needs lg-cloud.pre_1.7.js next to it). */
const vm = require('vm'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const HERE = __dirname, SRC = path.resolve(HERE, '..', '..');
function cloud(file){
  const ctx = vm.createContext({ console }); ctx.globalThis = ctx; ctx.crypto = crypto.webcrypto;
  vm.runInContext(fs.readFileSync(path.join(SRC, 'lg-engine.js'), 'utf8') + '\n;this.LGE=LGE;', ctx);
  vm.runInContext(fs.readFileSync(path.join(SRC, 'lg-std.js'), 'utf8') + '\n;this.LGSTD=LGSTD;', ctx);
  vm.runInContext(fs.readFileSync(path.join(SRC, 'lg-full.js'), 'utf8') + '\n;this.LGFULL=LGFULL;', ctx);
  const stdjs = fs.readFileSync(path.join(SRC, 'std.js'), 'utf8'); ctx.STD_RULES = JSON.parse(stdjs.match(/const STD_RULES=(\{.*\});?\n/)[1]);
  vm.runInContext(stdjs.match(/const FULL_RULES=.*\n/)[0].replace('const FULL_RULES=', 'this.FULL_RULES='), ctx);
  vm.runInContext('this.STD=LGSTD.make(LGE);this.FULL=LGFULL.make(LGSTD,LGE);', ctx);
  vm.runInContext(fs.readFileSync(path.join(HERE, file), 'utf8') + '\n;this.__ok=true;', ctx);
  let t = 1797000000000, k = 7; ctx.ENV.now = () => (t += 1000); ctx.ENV.ints = (n) => { const a = new Uint32Array(n); for (let i = 0; i < n; i++) a[i] = (k = (k * 1103515245 + 12345) >>> 0); return a; };
  return ctx;
}
const A = { uid: 'uidOwnerAAAAAAAAAAA1', email: 'owner@example.com', displayName: 'Owner' };
async function life(F, file, kind){
  const store = F.createStore(); store.rules = 'college'; let t = 1797000000000; store.now = () => (t += 1000);
  const C = cloud(file), sdk = F.makeSdk(store, { google: A }); sdk.setGoogleUser(A); await sdk.F.signInWithPopup();
  const ad = C.makeSdkAdapter(sdk.X, sdk.X.getFirestore(sdk.A.initializeApp({}, 'x'))), uid = sdk.currentUser().uid;
  const L = kind === 'full' ? C.FULL.makeFullLeague(4242, { rules: C.FULL_RULES }) : C.STD.makeLeague(4242, C.STD_RULES, C.STD.newCtx(), kind === 'nfl' ? 'NFL' : undefined);
  L.nm = 'SAME';
  const plan = C.planOf(L, uid, C.ENV.lg(), C.ENV.now(), 2); await C.createLeague(ad, plan); await C.takeSlot(ad, plan.lg, 0, uid, 'OWNER');
  const cache = { weeks: {}, hist: {} }, meta = async () => (await ad.get(C.PATH.meta(plan.lg))).data, ex = (m) => ({ season: m.season, wk: m.wk, ph: m.ph, updatedAt: m.updatedAt });
  for (let s = 0; s < 2; s++){
    for (let i = 0; i < 40; i++){ const m = await meta(); if (m.ph === 'done') break; await C.advanceWeek(ad, plan.lg, { uid, expect: ex(m), picks: {}, mode: 'sim', cache }); }
    if (kind === 'full'){ for (let i = 0; i < 6; i++){ const m = await meta(); if (m.ph === 'reg' && m.wk === 0 && i) break; await C.runFullStep(ad, plan.lg, { uid, expect: ex(m), cache, auto: true }); } }
    else { const m = await meta(); await C.runOffseason(ad, plan.lg, { uid, expect: ex(m), cache }); }
  }
  { const m = await meta(); await C.setJoining(ad, plan.lg, { uid, closed: true, expect: ex(m) }); }
  return JSON.stringify([...store.docs.entries()].map(([p, d]) => [p, d.data]).sort());
}
(async () => {
  const F = await import(path.join(HERE, 'fake-firestore.mjs'));
  let bad = 0;
  for (const kind of ['std', 'nfl', 'full']){
    const a = await life(F, 'lg-cloud.pre_1.7.js', kind), b = await life(F, 'lg-cloud.js', kind);
    const ok = a === b; if (!ok) bad++;
    console.log((ok ? 'ok   ' : 'FAIL ') + kind + ': 2 seasons + offseasons + close joining, every document identical with lg-cloud 1.6 (' + a.length + ' characters stored)');
  }
  console.log('\nmv17same: ' + (3 - bad) + ' passed, ' + bad + ' failed'); process.exit(bad ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });

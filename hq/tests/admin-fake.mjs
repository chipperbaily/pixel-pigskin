// A small in-memory fake of the Firebase web SDK for the ADMIN page test (reads only matter there): collections, where ==, orderBy (a field or the document id),
// startAfter, limit, getDoc, getDocs, the Google sign-in, and a copy of the rules the page depends on. Every WRITE function is a spy: the page must never call one.
const DENY = () => Object.assign(new Error('Missing or insufficient permissions.'), { code: 'permission-denied' });
export function makeWorld(owner) {
  const w = { docs: new Map(), reads: 0, calls: [], writes: 0, reportsRead: true, statsRead: true, openCodes: false, owner, latency: 0 };
  w.put = (path, data) => w.docs.set(path, data);
  w.sdk = (opts = {}) => {
    let cur = opts.restored && opts.google ? { uid: opts.google.uid, email: opts.google.email, displayName: opts.google.displayName || null, isAnonymous: false, providerData: [{ providerId: 'google.com' }] } : null; const cbs = [];      /* opts.restored: the browser already holds this login (a return visit) */
    const user = () => cur;
    const A = { initializeApp(config, name) { w.calls.push(['initializeApp', name]); return { name, config }; } };
    const F = {
      getAuth(app) { app.auth = app.auth || { get currentUser() { return cur; }, authStateReady: async () => {} }; return app.auth; },
      GoogleAuthProvider: class { setCustomParameters() {} },
      async signInWithPopup() {
        if (!opts.google) throw Object.assign(new Error('closed'), { code: 'auth/popup-closed-by-user' });
        cur = { uid: opts.google.uid, email: opts.google.email, displayName: opts.google.displayName || null, isAnonymous: false, providerData: [{ providerId: 'google.com' }] };
        cbs.forEach((c) => c(cur)); return { user: cur };
      },
      async signOut() { cur = null; cbs.forEach((c) => c(null)); },
      onAuthStateChanged(a, cb) { cbs.push(cb); Promise.resolve().then(() => cb(cur)); return () => {}; },
      connectAuthEmulator() {},
    };
    const clone = (x) => JSON.parse(JSON.stringify(x));
    const signed = () => !!cur && !cur.isAnonymous;
    const X = {
      getFirestore(app) { return { app }; }, initializeFirestore(app, o) { globalThis.__fsOpts = o; return { app }; }, setLogLevel() {}, connectFirestoreEmulator() {},
      doc(db, ...segs) { const path = segs.join('/'); return { path, id: path.split('/').pop() }; },
      collection(db, path) { return { path, collection: true }; },
      where(field, op, value) { return { __where: true, field, op, value }; },
      orderBy(f, dir) { return { __order: true, field: f && f.__docId ? '__id' : f, dir: dir || 'asc' }; },
      limit(n) { return { __limit: true, n }; },
      startAfter(snap) { return { __after: true, id: snap.id }; },
      documentId() { return { __docId: true }; },
      query(col, ...cs) { return { path: col.path, wheres: cs.filter((c) => c.__where), orders: cs.filter((c) => c.__order), lim: (cs.find((c) => c.__limit) || {}).n, after: cs.find((c) => c.__after) }; },
      async getDoc(ref) {
        w.calls.push(['getDoc', ref.path]); if (!signed() && !/^config\//.test(ref.path)) throw DENY(); w.reads++;
        const d = w.docs.get(ref.path); return { id: ref.id, exists: () => d !== undefined, data: () => (d === undefined ? undefined : clone(d)) };
      },
      async getDocs(q) {
        w.calls.push(['getDocs', q.path]);
        const parts = q.path.split('/'), me = cur && cur.uid;
        let ok = false;
        if (signed()) {
          if (parts[0] === 'users' && parts[2] === 'reports') ok = w.reportsRead && parts[1] === me;
          else if (q.path === 'adminReports') ok = w.reportsRead && !!cur && cur.email === 'micahbennett@gmail.com';
          else if (q.path === 'gameRecs') ok = w.reportsRead && !!cur && cur.email === 'micahbennett@gmail.com';
          else if (q.path === 'gameStats') ok = w.statsRead && me === w.owner;
          else if (q.path === 'leagueCodes') ok = w.openCodes || (q.wheres || []).some((x) => x.field === 'commish' && x.op === '==' && x.value === me);
          else if (parts[0] === 'lgs' && parts[2] === 'slots') ok = true;
        }
        if (!ok) throw DENY();
        if (w.latency) await new Promise((r) => setTimeout(r, w.latency));
        let docs = [...w.docs].filter(([p]) => p.startsWith(q.path + '/') && p.split('/').length === parts.length + 1)
          .map(([p, d]) => ({ id: p.split('/').pop(), d })).filter((x) => (q.wheres || []).every((c) => x.d[c.field] === c.value));
        const o = (q.orders || [])[0];
        if (o) docs.sort((a, b) => { const va = o.field === '__id' ? a.id : a.d[o.field], vb = o.field === '__id' ? b.id : b.d[o.field]; return (va < vb ? -1 : va > vb ? 1 : 0) * (o.dir === 'desc' ? -1 : 1); });
        if (q.after) { const i = docs.findIndex((x) => x.id === q.after.id); docs = docs.slice(i + 1); }
        if (q.lim) docs = docs.slice(0, q.lim);
        w.reads += Math.max(1, docs.length);
        return { docs: docs.map((x) => ({ id: x.id, data: () => clone(x.d) })), size: docs.length };
      },
    };
    // the ONE write the admin page may make: config/recs = {on: bool, every: int 1 to 20, rep: int 1 to 20 (optional), part: bool (optional, v4.34 part-candidate)}, admin only (a copy of the Build rules candidate block for config/{id})
    w.cfgSets = w.cfgSets || [];
    X.setDoc = async (ref, data, opt) => {
      w.calls.push(['setDoc', ref.path]);
      if (ref.path !== 'config/recs' || opt || !signed() || cur.email !== 'micahbennett@gmail.com') { w.badWrites = (w.badWrites || 0) + 1; throw DENY(); }
      const k = Object.keys(data || {}).sort().join();
      if ((k !== 'every,on' && k !== 'every,on,rep' && k !== 'every,on,part' && k !== 'every,on,part,rep') || typeof data.on !== 'boolean' || !Number.isInteger(data.every) || data.every < 1 || data.every > 20 || ('rep' in data && (!Number.isInteger(data.rep) || data.rep < 1 || data.rep > 20)) || ('part' in data && typeof data.part !== 'boolean')) { w.badWrites = (w.badWrites || 0) + 1; throw DENY(); }
      if (w.cfgFail) throw DENY();
      w.docs.set('config/recs', clone(data)); w.cfgSets.push(clone(data));
    };
    X.count = () => ({ __agg: 'count' }); X.sum = (f) => ({ __agg: 'sum', f });
    X.getAggregateFromServer = async (q, spec) => {
      w.calls.push(['aggregate', q.path]); if (!signed() || cur.email !== 'micahbennett@gmail.com') throw DENY();
      if (w.aggFail) throw DENY();
      const docs = [...w.docs].filter(([p]) => p.startsWith(q.path + '/')).map(([, d]) => d), out = {};
      for (const [k, a] of Object.entries(spec)) out[k] = a.__agg === 'count' ? docs.length : docs.reduce((t, d) => t + (typeof d[a.f] === 'number' ? d[a.f] : 0), 0);
      return { data: () => out };
    };
    /* deleteDoc (0.39): allowed only for the signed-in admin on adminReports/{id} and gameRecs/{id}, and only when w.adminDelete is not false (set it false to test the rules refusing). Counted in w.deletes, never in w.writes. */
    X.deleteDoc = async (ref) => {
      w.calls.push(['deleteDoc', ref.path]);
      const okPath = /^(adminReports|gameRecs)\/[^/]+$/.test(ref.path);
      if (!okPath || !signed() || cur.email !== 'micahbennett@gmail.com' || w.adminDelete === false) { w.badDeletes = (w.badDeletes || 0) + 1; throw DENY(); }
      w.deletes = w.deletes || []; w.deletes.push(ref.path); w.docs.delete(ref.path);
    };
    for (const k of ['updateDoc', 'addDoc', 'writeBatch', 'runTransaction']) X[k] = () => { w.writes++; throw new Error('WRITE ATTEMPTED: ' + k); };
    return { A, F, X, currentUser: user };
  };
  return w;
}

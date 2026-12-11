// shared helpers for the HQ tests (Node 18+, jsdom)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { JSDOM, VirtualConsole } from 'jsdom';
import { createStore, makeSdk } from './fake-firestore.mjs';

export const here = path.dirname(fileURLToPath(import.meta.url));
const pick = (...c) => c.find((p) => p && fs.existsSync(p));
export const LEAGUE = pick(process.env.PIGSKIN_LEAGUE, path.resolve(here, '..', '..', 'PigskinLeague'), '/home/claude/work/league');
export const GAME = pick(process.env.PIGSKIN_GAME, path.resolve(here, '..', '..', 'Pigskin'), '/mnt/user-data/uploads/Pigskin');
export const HQ_HTML = pick(process.env.HQ_HTML, path.resolve(here, '..', 'hq.html'), '/home/claude/work/hq.html');
export const V02_HTML = pick(process.env.HQ_V02, path.resolve(here, '..', 'index.html'), '/mnt/user-data/uploads/PigskinHQ/index.html');
export const rd = (p) => fs.readFileSync(p, 'utf8');
export const md5 = (s) => crypto.createHash('md5').update(s).digest('hex');
export const html = rd(HQ_HTML);

let pass = 0, fail = 0; const fails = [];
export function check(name, ok, detail) {
  if (ok) pass++; else { fail++; fails.push(name); }
  console.log((ok ? 'ok   ' : 'FAIL ') + name + (detail !== undefined && (!ok || process.env.VERBOSE) ? '  [' + detail + ']' : ''));
}
export function summary(label) {
  console.log('\n' + label + ': ' + pass + ' passed, ' + fail + ' failed' + (fail ? '\nFAILED: ' + fails.join(' | ') : ''));
  return fail === 0;
}
export const counts = () => ({ pass, fail });

// the cloud layer text of hq.html (between its two markers), run in a plain Node context with the league tool's own files
// HQ 0.7: planCreate makes a NEW league in layout 2. The older suites test the OLD layout (one document per team): they get layout 1 unless o.newLayout is set.
export function loadCloud(extra = {}, o = {}) {
  const src = o.src ? rd(o.src) : html;       // o.src: test the cloud layer file itself (before hq.html is built)
  const a = src.indexOf('/* ===== HQ CLOUD LAYER BEGIN'), b = src.indexOf('/* ===== HQ CLOUD LAYER END ===== */');
  const text = src.slice(a, b);
  const ctx = vm.createContext({ console, globalThis: null, ...extra });
  ctx.globalThis = ctx; ctx.crypto = crypto.webcrypto;
  const lge = rd(path.join(LEAGUE, 'engine', 'lg-engine.js')), lgstd = rd(path.join(LEAGUE, 'lg-std.js'));
  vm.runInContext(lge + '\n;this.LGE = LGE;', ctx);
  vm.runInContext(lgstd + '\n;this.LGSTD = LGSTD;', ctx);
  const rules = JSON.parse(rd(path.join(LEAGUE, 'rules.json'))); const fullRules = JSON.parse(JSON.stringify(rules)); delete rules.full;
  ctx.STD_RULES = rules; ctx.FULL_RULES = fullRules;
  vm.runInContext('this.STD = LGSTD.make(LGE);', ctx);
  if (o.full) { vm.runInContext(rd(path.join(LEAGUE, 'lg-full.js')) + '\n;this.LGFULL = LGFULL;', ctx); vm.runInContext('this.FULL = LGFULL.make(LGSTD, LGE);', ctx); }       // HQ 0.15: lg-cloud 1.2 runs the Full steps with FULL
  vm.runInContext(text + '\n;this.__ok = true;', ctx);
  if (!o.newLayout) vm.runInContext('var __pc = planCreate; planCreate = function(n, u, s, o){ return __pc(n, u, s, o || { layout: 1 }); };', ctx);
  return ctx;
}

// open hq.html (or another page) in jsdom with every network path recorded; the SDK comes from the fake
export function openPage(sdk, opts = {}) {
  const log = { net: [], imports: [], scripts: [], storage: [], clicked: false };
  const vc = new VirtualConsole(); const errors = [];
  vc.on('jsdomError', (e) => errors.push(String(e && e.message || e)));
  vc.on('error', (e) => errors.push(String(e)));
  const dom = new JSDOM(opts.html || html, {
    url: opts.url || 'https://chipperbaily.github.io/pixel-pigskin/hq.html', runScripts: 'dangerously', pretendToBeVisual: true, virtualConsole: vc,
    beforeParse(w) {
      w.scrollTo = () => {};
      w.HTMLCanvasElement.prototype.getContext = () => null;      // HQ 0.9: the uniform card draws on a canvas; jsdom has none (a test that wants to see the drawing installs its own)
      for (const [k, v] of Object.entries(opts.storage || {})) w.localStorage.setItem(k, v);
      const rec = (kind) => (...a) => { log.net.push([kind, String(a[0]), log.clicked]); };
      w.fetch = (...a) => { rec('fetch')(...a); return Promise.reject(new TypeError('Failed to fetch')); };
      const X = w.XMLHttpRequest; w.XMLHttpRequest = function() { const x = new X(); const o = x.open.bind(x); x.open = (m, u) => { rec('xhr')(u); return o(m, u); }; return x; };
      w.WebSocket = function(u) { rec('websocket')(u); throw new Error('no websockets'); };
      w.EventSource = function(u) { rec('eventsource')(u); throw new Error('no eventsource'); };
      try { w.navigator.sendBeacon = (u) => { rec('beacon')(u); return false; }; } catch (e) {}
      const origCreate = w.document.createElement.bind(w.document);
      w.document.createElement = (t, ...r) => { const e = origCreate(t, ...r); if (/^(script|img|link|iframe|audio|video|source)$/i.test(t)) log.scripts.push([t, log.clicked]); return e; };
      const imgSrc = Object.getOwnPropertyDescriptor(w.HTMLImageElement.prototype, 'src');
      Object.defineProperty(w.HTMLImageElement.prototype, 'src', { set(v) { rec('img')(v); imgSrc.set.call(this, v); }, get() { return imgSrc.get.call(this); } });
      const st = w.Storage.prototype, setItem = st.setItem, removeItem = st.removeItem;
      st.setItem = function(k, v) { log.storage.push(['set', k, log.clicked]); return setItem.call(this, k, v); };
      st.removeItem = function(k) { log.storage.push(['remove', k, log.clicked]); return removeItem.call(this, k); };
      w.__hqImport = (url) => {
        log.imports.push([url, log.clicked]);
        if (!sdk) return Promise.reject(new Error('no sdk in this test'));
        if (/firebase-app\.js$/.test(url)) return Promise.resolve(sdk.A);
        if (/firebase-auth\.js$/.test(url)) return Promise.resolve(sdk.F);
        if (/firebase-firestore\.js$/.test(url)) return Promise.resolve(sdk.X);
        return Promise.reject(new Error('unexpected import ' + url));
      };
    },
  });
  const w = dom.window, d = w.document;
  const api = {
    dom, w, d, log, errors,
    $: (sel) => d.querySelector(sel),
    $$: (sel) => [...d.querySelectorAll(sel)],
    text: () => d.getElementById('main').textContent,
    menuText: () => d.getElementById('menu').textContent,
    footer: () => d.getElementById('foot').textContent,
    state: () => w.state,
    async settle(ms = 3000) { const t0 = Date.now(); for (;;) { await new Promise((r) => setTimeout(r, 4)); if (!w.state.busy && !(w.state.cl && w.state.cl.busy)) { await new Promise((r) => setTimeout(r, 12)); if (!w.state.busy && !(w.state.cl && w.state.cl.busy)) return; } if (Date.now() - t0 > ms) throw new Error('page stayed busy: ' + w.state.busy); } },
    async click(sel, net = true) { const e = typeof sel === 'string' ? d.querySelector(sel) : sel; if (!e) throw new Error('no element ' + sel); if (net) log.clicked = true; e.click(); await api.settle(); },
    type(sel, v) { const e = d.querySelector(sel); e.value = v; e.dispatchEvent(new w.Event('input', { bubbles: true })); },
    ev: (code) => w.eval(code),
  };
  return api;
}
export const newWorld = () => { const store = createStore(); return { store, browser: (opts) => makeSdk(store, opts) }; };
export const GOOGLE_A = { uid: 'uidCommissionerAAAA1', email: 'chipper@example.com', displayName: 'Chipper' };
export const GOOGLE_B = { uid: 'uidSecondGoogleBBBB2', email: 'friend@example.com', displayName: 'Friend' };
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* padhub.js, Pixel Pigskin controllers (PC engine chat, #596): ONE controller for the whole game, already translated. One global: PPPAD.
   It is the GAME's file (the menus need it before the play pack is loaded); the pack's input uses it when it is there. Nothing runs by itself: every call reads navigator.getGamepads().
     PPPAD.read()       the controller in use as a STANDARD one { id, name, index, connected, mapping: 'standard', buttons[17] { pressed, value }, axes[4] }, or null. Call it once a frame or more; use it in place of gpPad().
                        While a setup runs nothing is pressed; a button held when the controller changes counts only after it was let go.
     PPPAD.list()       the controllers there are: [{ id, name, index, active, picked, known, custom }] (keyboards and mice that call themselves controllers only when there is nothing else)
     PPPAD.offer()      true = the one in use can't be read, nobody set it up, and it was never offered. Ask ONCE, not in a game, then PPPAD.offered() (whatever he answers).
     PPPAD.setup.which()    waits for a button on the controller he wants        PPPAD.setup.buttons()   button by button, for the one in use
     PPPAD.setup.state()    call it every frame while a setup is up: null = none, else { kind: 'which' | 'buttons', i, total, key, label, wait (let go first), msg, name, done, ok }; done is true exactly once, then it is null
     PPPAD.setup.skip()     leaves this button as it was        PPPAD.setup.cancel()    leaves everything as it was
     PPPAD.reset()      forgets the pick and every changed button
   WHICH ONE: the picked one (its name, and its place among those with the same name); if that is unclear or it is away: the one pressed last; before any press the first. When it comes back it is used again.
   Kept on this device only, in localStorage 'ppPad.v1' (not a game save: it must not go to another phone). */
(function (root) {
  'use strict';
  const KEY = 'ppPad.v1', ON = 0.6, NB = 17;
  const B = { A: 0, B: 1, X: 2, Y: 3, LB: 4, RB: 5, LT: 6, RT: 7, VIEW: 8, MENU: 9, LS: 10, RS: 11, UP: 12, DOWN: 13, LEFT: 14, RIGHT: 15, HOME: 16 };
  const STEPS = [['A', 'the A button (bottom)'], ['B', 'the B button (right)'], ['X', 'the X button (left)'], ['Y', 'the Y button (top)'], ['LB', 'LB, the left bumper'], ['RB', 'RB, the right bumper'], ['LT', 'LT, the left trigger'], ['RT', 'RT, the right trigger'],
    ['VIEW', 'VIEW, the small left button'], ['MENU', 'MENU, the small right button'], ['UP', 'D-pad UP'], ['DOWN', 'D-pad DOWN'], ['LEFT', 'D-pad LEFT'], ['RIGHT', 'D-pad RIGHT']];
  const STICKS = [['LX', 'the left stick, push it RIGHT'], ['LY', 'the left stick, push it DOWN'], ['RX', 'the right stick, push it RIGHT'], ['RY', 'the right stick, push it DOWN']], AX = { LX: 0, LY: 1, RX: 2, RY: 3 };
  let S = load(), last = {}, raw = {}, base = {}, cur = null, block = {}, W = null, tick = 0;
  function load() { let o = null; try { o = JSON.parse(root.localStorage.getItem(KEY)); } catch (e) { o = null; } o = o && typeof o === 'object' ? o : {}; return { pick: o.pick && o.pick.id ? o.pick : null, maps: o.maps && typeof o.maps === 'object' ? o.maps : {}, asked: o.asked && typeof o.asked === 'object' ? o.asked : {} }; }
  function save() { try { root.localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* fine: no storage */ } }
  function junk(id) { return /keychron|keyboard|mouse|trackpad|touchpad|touch pad/i.test(id || ''); }
  function nice(id) { const s = String(id || '').replace(/\s*\((?:[^()]|\([^()]*\))*\)\s*$/, '').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '').trim(); return s || 'CONTROLLER'; }
  function there() {
    let l = []; try { l = root.navigator && root.navigator.getGamepads ? root.navigator.getGamepads() : []; } catch (e) { l = []; }
    const o = []; for (let i = 0; i < (l ? l.length : 0); i++) if (l[i] && l[i].connected !== false) o.push(l[i]);
    const g = o.filter(function (p) { return !junk(p.id); }); return g.length ? g : o;
  }
  function bOn(p, i) { const b = p.buttons[i]; return !!b && (b.pressed || b.value > ON); }
  function known(p) { return p.mapping === 'standard' || !!S.maps[p.id]; }
  function keysOf(p) { const o = {}, b = base[p.index]; for (let i = 0; i < p.buttons.length; i++) if (bOn(p, i)) o['b' + i] = 1; for (let i = 0; i < p.axes.length; i++) if (Math.abs(p.axes[i] - b[i]) > 0.5) o['a' + i] = 1; return o; }
  /* who was pressed last. The same frame read twice changes nothing */
  function watch(L) {
    const fresh = {}; const here = {};
    L.forEach(function (p) {
      here[p.index] = p.id; if (!raw[p.index] || raw[p.index].id !== p.id) { raw[p.index] = { id: p.id, k: null }; base[p.index] = Array.prototype.slice.call(p.axes); delete last[p.index]; }
      const k = keysOf(p), was = raw[p.index].k; fresh[p.index] = {};
      for (const x in k) if (!was || !was[x]) fresh[p.index][x] = 1;
      if (Object.keys(fresh[p.index]).length) last[p.index] = ++tick;
      raw[p.index].k = k;
    });
    for (const i in raw) if (here[i] === undefined) { delete raw[i]; delete last[i]; delete base[i]; }
    return fresh;
  }
  function newest(L) { let b = L[0], bt = -1; L.forEach(function (p) { const t = last[p.index] === undefined ? -1 : last[p.index]; if (t > bt) { bt = t; b = p; } }); return b || null; }
  function same(L, id) { return L.filter(function (p) { return p.id === id; }); }
  function choose(L) {
    if (S.pick) { const m = same(L, S.pick.id); if (m.length) return m.length === S.pick.of && m[S.pick.n] ? m[S.pick.n] : newest(m); }
    return newest(L);
  }
  function src(p, s) {      /* 0..1 */
    if (!s) return 0;
    if (s.k === 'b') { const b = p.buttons[s.i]; return !b ? 0 : b.value > 0 ? b.value : b.pressed ? 1 : 0; }
    const v = p.axes[s.i]; if (v === undefined) return 0;
    if (s.k === 'v') return Math.abs(v - s.v) < 0.12 ? 1 : 0;      /* a D-pad that is one axis with eight values */
    return Math.max(0, Math.min(1, (v - s.b) * s.d / (Math.abs(1 - s.b * s.d) || 1)));
  }
  function standard(p) {      /* the pad with its buttons where the game expects them */
    const m = S.maps[p.id] || null, std = p.mapping === 'standard', bt = [], ax = [0, 0, 0, 0];
    for (let i = 0; i < NB; i++) { const s = m && m.b[i] !== undefined ? m.b[i] : { k: 'b', i: i }, v = src(p, s), b = s && s.k === 'b' ? p.buttons[s.i] : null; bt.push({ pressed: !!b && b.pressed || v > ON, value: v }); }
    for (let i = 0; i < 4; i++) { const s = m && m.a ? m.a[i] : undefined; ax[i] = s ? (p.axes[s.i] || 0) * s.d : std || i < 2 ? p.axes[i] || 0 : 0; }      /* an unknown controller: its right stick is anybody's guess (often a trigger that rests at -1), so nothing until it is set up */
    return { bt: bt, ax: ax };
  }
  const pack = function (p, bt, ax) { return { id: p.id, name: nice(p.id), index: p.index, connected: true, mapping: 'standard', buttons: bt, axes: ax, timestamp: p.timestamp || 0 }; };
  const none = function () { const o = []; for (let i = 0; i < NB; i++) o.push({ pressed: false, value: 0 }); return o; };
  function read() {
    const L = there(); if (!L.length) { watch(L); cur = null; return null; }
    const first = {}; L.forEach(function (p) { if (!raw[p.index]) first[p.index] = 1; });
    const fresh = watch(L), p = choose(L), s = standard(p), who = p.index + '|' + p.id;
    if (who !== cur) {      /* another controller: what is held on it already is not a press, the press that chose it is */
      if (cur !== null || first[p.index]) { block = {}; const f = fresh[p.index] || {}, m = S.maps[p.id]; s.bt.forEach(function (b, i) { const q = m && m.b[i] !== undefined ? m.b[i] : { k: 'b', i: i }; if (b.pressed && !(q && f[(q.k === 'b' ? 'b' : 'a') + q.i])) block[i] = 1; }); }
      cur = who;
    }
    if (W) { for (let i = 0; i < NB; i++) block[i] = 1; return pack(p, none(), [0, 0, 0, 0]); }
    s.bt.forEach(function (b, i) { if (!block[i]) return; if (b.pressed) s.bt[i] = { pressed: false, value: 0 }; else delete block[i]; });
    return pack(p, s.bt, s.ax);
  }
  function active() { const L = there(); if (!L.length) return null; watch(L); return choose(L); }
  function list() { const L = there(); watch(L); const a = L.length ? choose(L) : null; return L.map(function (p) { const m = same(L, p.id); return { id: p.id, name: nice(p.id), index: p.index, active: p === a, picked: !!S.pick && S.pick.id === p.id && (m.length !== S.pick.of || m[S.pick.n] === p), known: known(p), custom: !!S.maps[p.id] }; }); }

  /* ---- the setup ---- */
  function still(p, b) { for (let i = 0; i < p.buttons.length; i++) if (bOn(p, i)) return false; for (let i = 0; i < p.axes.length; i++) if (Math.abs(p.axes[i] - b[i]) > 0.3) return false; return true; }
  function end(p) { W = null; if (p) cur = p.index + '|' + p.id; for (let i = 0; i < NB; i++) block[i] = 1; }      /* what is held at the end of a setup doesn't press anything */
  function which() { const L = there(); if (!L.length) return false; watch(L); W = { kind: 'which', wait: true }; return true; }
  function buttons() {
    const p = active(); if (!p) return false;
    W = { kind: 'buttons', index: p.index, id: p.id, i: 0, wait: true, msg: '', got: {}, base: (base[p.index] || Array.prototype.slice.call(p.axes)).slice(), steps: p.mapping === 'standard' ? STEPS : STEPS.concat(STICKS) }; return true;
  }
  function keyOf(s) { return s.k + s.i + (s.k === 'a' ? (s.d > 0 ? '+' : '-') : s.k === 'v' ? '@' + s.v.toFixed(2) : ''); }
  function finish(p) {
    const m = { b: {}, a: [null, null, null, null] }, used = {}, old = S.maps[p.id] || null, std = p.mapping === 'standard'; let n = 0;
    for (const k in W.got) { const s = W.got[k]; if (AX[k] !== undefined) m.a[AX[k]] = { i: s.i, d: s.d }; else { m.b[B[k]] = s; used[keyOf(s)] = 1; } n++; }
    if (!n) return;      /* everything skipped: nothing changes */
    for (let i = 0; i < NB; i++) if (m.b[i] === undefined) { const s = old && old.b[i] !== undefined ? old.b[i] : { k: 'b', i: i }; m.b[i] = s && used[keyOf(s)] ? null : s; }      /* skipped: as it was, unless that button has a new job */
    for (let i = 0; i < 4; i++) if (!m.a[i]) m.a[i] = old && old.a && old.a[i] || (std || i < 2 ? { i: i, d: 1 } : null);
    m.a = m.a.map(function (s) { return s || { i: 99, d: 1 }; });
    S.maps[p.id] = m; save();
  }
  function state() {
    if (!W) return null;
    const L = there(), out = { kind: W.kind, i: 0, total: 1, key: '', label: '', wait: W.wait, msg: '', name: '', done: false, ok: false }; watch(L);
    if (W.kind === 'which') {
      if (!L.length) return out;
      if (W.wait) { if (L.every(function (p) { return !Object.keys(raw[p.index].k).length; })) W.wait = false; out.wait = W.wait; return out; }
      const hit = L.filter(function (p) { return Object.keys(raw[p.index].k).some(function (k) { return k[0] === 'b' || p.mapping !== 'standard'; }); })[0]; if (!hit) return out;
      const m = same(L, hit.id); S.pick = { id: hit.id, n: m.indexOf(hit), of: m.length }; save(); end(hit); out.name = nice(hit.id); out.done = out.ok = true; out.known = known(hit); return out;
    }
    const p = L.filter(function (q) { return q.index === W.index && q.id === W.id; })[0];
    if (!p) { out.name = nice(W.id); out.msg = 'GONE'; out.done = true; end(null); return out; }      /* unplugged: nothing is kept */
    out.name = nice(p.id); out.total = W.steps.length;
    const step = W.steps[W.i], stick = AX[step[0]] !== undefined;
    if (W.wait) {
      if (still(p, W.base)) W.wait = false;
      else if (W.i === 0) {      /* some triggers rest at -1 but say 0 until they are touched: before the first button, what stays put for a third of a second is the rest position */
        const now = Array.prototype.join.call(p.axes), up = !p.buttons.some(function (b, i) { return bOn(p, i); });
        W.q = up && now === W.was ? (W.q || 0) + 1 : 0; W.was = now; if (W.q > 20) { W.base = Array.prototype.slice.call(p.axes); W.wait = false; }
      }
    }
    else {
      let s = null;
      if (!stick) for (let i = 0; i < p.buttons.length && !s; i++) if (bOn(p, i)) s = { k: 'b', i: i };
      if (!s && (stick || p.mapping !== 'standard')) for (let i = 0; i < p.axes.length && !s; i++) { const v = p.axes[i], nb = W.base[i]; if (Math.abs(v - nb) > 0.7) s = Math.abs(nb) > 1.05 ? (stick ? null : { k: 'v', i: i, v: v }) : { k: 'a', i: i, d: v > nb ? 1 : -1, b: Math.abs(nb) < 0.15 ? 0 : nb }; }
      if (s) {
        let dup = ''; for (const k in W.got) if (keyOf(W.got[k]) === keyOf(s) || AX[k] !== undefined && stick && W.got[k].i === s.i) dup = k;
        W.wait = true; if (dup) W.msg = 'USED:' + dup; else { W.got[step[0]] = s; next(p); }
      }
    }
    if (!W) { out.i = out.total; out.done = out.ok = true; return out; }
    out.i = W.i; out.key = W.steps[W.i][0]; out.label = W.steps[W.i][1]; out.wait = W.wait; out.msg = W.msg; return out;
  }
  function next(p) { W.i++; W.msg = ''; W.wait = true; if (W.i >= W.steps.length) { finish(p); end(p); return true; } return false; }
  let over = null;
  function skip() { if (!W || W.kind !== 'buttons') return; const w = W, p = there().filter(function (q) { return q.index === w.index && q.id === w.id; })[0]; if (p && next(p)) over = { kind: 'buttons', i: w.steps.length, total: w.steps.length, key: '', label: '', wait: false, msg: '', name: nice(w.id), done: true, ok: true }; }
  root.PPPAD = { ver: 1, read: read, list: list,
    offer: function () { const p = active(); return !!p && !W && !junk(p.id) && !known(p) && !S.asked[p.id]; },
    offered: function () { const p = active(); if (p) { S.asked[p.id] = 1; save(); } },
    setup: { which: which, buttons: buttons, state: function () { if (over) { const o = over; over = null; return o; } return state(); }, skip: skip, cancel: function () { if (W) end(null); over = null; } },
    reset: function () { S.pick = null; S.maps = {}; S.asked = {}; save(); over = null; end(null); }, B: B };
  if (typeof module === 'object' && module.exports) module.exports = root.PPPAD;
})(typeof window !== 'undefined' ? window : globalThis);

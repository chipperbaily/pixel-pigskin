/* Pixel Pigskin service worker.
   BUMP CACHE_VERSION whenever you change sw.js, the manifest, an icon or the font (anything in PRECACHE other than index.html).
   index.html itself is fetched network-first, so a new index.html reaches players on their next online visit even without a bump;
   bumping on every release is still harmless and keeps the cache tidy. */
const CACHE_VERSION = 'pp-v342';   /* v5.69 */   /* v5.68 */   /* v5.64 */   /* v5.63 */   /* v5.62 */   /* v5.61 */   /* v5.60 */   /* v5.59 */   /* v5.58 */   /* v5.57 */   /* v5.56 */   /* v5.55 */   /* v5.54 */   /* v5.53 */   /* v5.52 */   /* v5.51 */   /* v5.50 */   /* v5.49 */   /* v5.48 */   /* v5.47 */   /* v5.46 */   /* v5.45 */   /* v5.44 */   /* v5.43 */   /* v5.40 */   /* v5.24 */   /* v5.23 */   /* v5.22 */   /* v5.21 */   /* v5.20 */   /* v5.19 */   /* v5.18 */   /* v5.17 */   /* v5.16 */   /* v5.15 */   /* v5.14 */   /* v5.13 */   /* v5.12 */   /* v5.11 */   /* v5.10 */   /* v5.09 */   /* v5.08 */   /* v5.07 */   /* v5.06 */   /* v5.05 */   /* v5.04 */   /* v5.03 */   /* v5.02 */   /* v5.01 */   /* v5.00 */   /* v4.99 */   /* v4.98 */   /* v4.97 */   /* v4.96 */   /* v4.95 */   /* v4.94 */   /* v4.93 */   /* v4.92 */   /* v4.91 */   /* v4.90 */   /* v4.89 */   /* v4.88 */   /* v4.87 */   /* v4.86 */   /* v4.85 */   /* v4.84 */   /* v4.83 */   /* v4.82 */   /* v4.70 */   /* v4.69 */   /* v4.68 */   /* v4.67 */   /* v4.66 */   /* v4.65 */   /* v4.64 */   /* v4.63 */   /* v4.62 */   /* v4.61 */   /* v4.60 */   /* v4.59 */   /* v4.58 */   /* v4.57 */   /* v4.56 */   /* v4.55 */   /* v4.54 */   /* v4.53 */   /* v4.52 */   /* v4.51 */   /* v4.50 */   /* v4.49 */   /* v4.48 */   /* v4.47 */   /* v4.46 */   /* v4.45 */   /* v4.44 */   /* v4.43 */   /* v4.42 */   /* v4.41 */   /* v4.40 */   /* v4.39: pp-v209 (CHECK plays, QUICK PLAY) */   /* v4.37: pp-v207 (playtest fixes, sideline routes) */ /* v4.36: pp-v206 (tight-line fix) */ /* v4.35: pp-v205 (playbook screens) */ /* v4.34: pp-v204 (#85 partial play data) */ /* v4.33: pp-v203 (Gameplay text) */ /* v4.32: pp-v202 (sentence case) */ /* v4.31: pp-v201 (HOME shows your team, one naming pass, PRESENTATION row); v4.30: pp-v200 (crowd bed without repeating voices); v4.29: pp-v199 (tight O-line, tuning, pregame show with the real players); v4.28: pp-v198 (owner's playtest fixes); v4.27: pp-v197 (HOME continue card text clears the stripe); v4.26: pp-v196 (balance fixes: walk-up spacing, FIRE X zones); v4.25: pp-v195 (DISPLAY / SOUND, mute buttons, music swaps, share link); v4.24: pp-v194 (behind-the-QB camera); v4.23: pp-v193 (offline states); v4.22: pp-v192 (ambiance pack 2); v4.21: pp-v191 (sound settings); v4.20: pp-v190 (menu music); v4.19: pp-v189 (double moves); v4.18: pp-v188 (ambiance pack); v4.17: pp-v187 (offense by concept); v4.16: pp-v186 (camera moments); v4.15: pp-v185 (play cam); v4.14: pp-v184 (replay last play); v4.13: pp-v183 (training room); v4.12: pp-v182 (smarter defenses, scouting line); v4.11: pp-v181 (presentation); v4.10: pp-v180 (privacy and data); v4.09: pp-v179 (smarter offense); v4.08: pp-v178 (single wing); v4.07: pp-v177 (playbook in CASUAL, QR fix); v4.06: pp-v176 (BASIC variants); v4.05: pp-v175 (BASIC 15); v4.04: pp-v174 (read order); v4.03: pp-v173 (LB crowd); v4.02: pp-v172 (defenders who cheat); v4.01: pp-v171 (QB SNEAK freeze fix); v4.00: pp-v170 (play-level counters, undercut picks); v3.99: pp-v169 (measured counters); v3.98: pp-v168 (share the game); v3.97: pp-v167 (online version check); v3.96: pp-v166 (coach's note); v3.95: pp-v165 (AI recaps on); v3.94: pp-v164 (refactor stage 5, engine.js); v3.93: pp-v163 (refactor stage 4, seeded play rolls); v3.92: pp-v162 (refactor stage 3); v3.91: pp-v161 (refactor stage 2); v3.90: pp-v160 (refactor stage 1); v3.89: pp-v159 (recaps); v3.88: pp-v158 (tendency reading); v3.87: pp-v157 (playoffs top N); v3.86: pp-v156 (read option balance); v3.85: pp-v155 (settings width); v3.84: pp-v154 (privacy page button); v3.83: pp-v153 (new-version bar); v3.82: pp-v152 (move a played league); v3.81: pp-v151 (READ OPTION); v3.80: pp-v150 (beta-check fixes); v3.79: pp-v149 (run-reading tips); v3.78: pp-v148 (shorter privacy page); v3.77: pp-v147 (POWER and QB SNEAK); v3.76: pp-v146 (line slants); v3.75: pp-v145 (beta channel: one sw.js for both, cache prefix by folder); v3.74: pp-v144 (start from a situation); v3.73: pp-v143 (privacy page in PRECACHE); v3.72: pp-v142 (clarity pass); v3.71: pp-v141 (difficulty names); v3.70: pp-v140 (balance 12); v3.69: pp-v139 (run game); v3.68: pp-v138 (whose turn); v3.67: pp-v137 (zone boxes); v3.66: pp-v136 (color crash fix); v3.65: pp-v135 (v3.64 check fixes); v3.64: pp-v134 (balance 11); v3.63: pp-v133 (online defense pictures); v3.62: pp-v132 (wide RB); v3.61: pp-v131 (leftover buttons); */   /* v3.60: pp-v130 (endgame, saves, iPhone zoom); */   /* v3.59: pp-v129 (defense pick, call play label); */   /* v3.58: pp-v128 (online fixes); */   /* v3.57: pp-v127 (settings made friendly, league screens, coach defense, MENU); */   /* v3.55: pp-v125 (account polish, iPad field margins); */   /* v3.54: pp-v124 (one-tap sign-in); */   /* v3.53: pp-v123 (tablet band and margins); */   /* v3.52: pp-v122 (HOME fits); */   /* v3.51: pp-v121 (sign-in message, iPad layout); */   /* v3.50: pp-v120 (automatic balance report); */   /* v3.49: pp-v119 (game highlights); */   /* v3.48: pp-v118 (play data, rating, play-call stats); */   /* v3.47: pp-v117 (awards, milestones, share, rivalry); */   /* v3.46: pp-v116 (polish pass 2); */   /* v3.45: pp-v115 (key players); */   /* v3.44: pp-v114 (intended receiver catches); */   /* v3.43: pp-v113 (aging switch); */   /* v3.42: pp-v112 (balance 10); */   /* v3.41: pp-v111 (play styles); */   /* v3.40: pp-v110 (first five minutes); */   /* v3.39: pp-v109 (league ties and aging); */   /* v3.38: pp-v108 (balance 9, short catches); */   /* v3.37: pp-v107 (polish pass 1); */   /* v3.36: pp-v106 (send recording); */   /* v3.35: pp-v105 (zone sink); */   /* v3.34: pp-v104 (flag a play); */   /* v3.33: pp-v103 (game recorder); */   /* v3.32: pp-v102 (fewer wide-open receivers); */   /* v3.31: pp-v101 (onside surprise 18%); */   /* v3.30: pp-v100 (FIRE X and MUG keep 5 rushers); */   /* v3.29: pp-v99 (onside kick); */   /* v3.28: pp-v98 (kick pressure, block call, fake FG); */   /* v3.27: pp-v97 (kicking batch 1); */   /* v3.26: pp-v96 (two rat schemes cut); */   /* v3.25: pp-v95 (slow dropping lineman); */   /* v3.24: pp-v94 (JET SWEEP hole); */   /* v3.23: pp-v93 (the DRAW fix); */   /* v3.22: pp-v92 (call tag, BOOK copy/restore, defense cards); */   /* v3.21: pp-v91 (no untouchable moment against man); */   /* v3.20: pp-v90 (run plays and play action); */   /* v3.19: pp-v89 (deep-ball chase rule); */   /* v3.18: pp-v88 (call a play v2); */   /* v3.13: pp-v83 (balance part 1); */   /* v3.12: pp-v82 */   /* v3.12: pp-v82 (copy league keeps the players); */   /* v3.11: pp-v81 (copy league); */   /* v3.10: pp-v80 (suggested plays); */   /* v3.09: pp-v79 (balance check fixes); v3.08: pp-v78 (defense playbook switch); v3.07: pp-v77 (43 defenses); v3.06: pp-v76 (hash starts); v3.05: pp-v75 (59-play standard playbook); v3.04: pp-v74 (playbook limit 120); v3.03: pp-v73 (a finished season opens on SEASON END); v3.02: pp-v72 (third color); v3.01: pp-v71 (juke, DB bail); v3.00: pp-v70 (clear exhibition picture, playoff results); v2.99: pp-v69 (deep routes and tackling); v2.98: pp-v68 (dress my team in a linked league); v2.97: pp-v67 (online status strip); v2.96: pp-v66 (online log in the report); v2.95: pp-v65 (send report to the admin); v2.94: pp-v64 (slower upgrades, AI teams train); v2.93: pp-v63 (deep coverage); v2.92: pp-v62 (r2); v2.90: pp-v60 (field: midfield, end zones, light rain); v2.89: pp-v59 (the library is stored as full plays); v2.88: pp-v58 (the league playbook code is gone); v2.87: pp-v57 (playbook stays out of the league); v2.86: pp-v56 (box scores); v2.85: pp-v55 (live link fold-in); v2.83: pp-v53 (champion bids, consolation game); v2.82: pp-v52 (send report, zoom lock, copy teams); v2.81: pp-v51 (the playbook goes with the account); v2.80: pp-v50 (LOOK redraw loop); v2.79: pp-v49 (clean-up of saves); v2.78: pp-v48 (the playbook stops growing); v2.77: pp-v47 (backup copy only for the open league); v2.76: pp-v46 (league lag); v2.75: pp-v45 (save to account, delete, uniforms); v2.74: pp-v44 (park view off by default); v2.73: pp-v43 (lag fixes); v2.72: pp-v42 (faster throw, helmets apart); v2.71: pp-v41 (UI polish); v2.70 was pp-v40; v2.69 was pp-v39; v2.62 was pp-v32; v2.61: bumped for the new index.html; v2.60 was pp-v30: bumped for the new index.html; v2.59 was pp-v29: bumped; v2.58 was pp-v28: bumped for the new index.html; v2.57 was pp-v27: bumped for the new index.html; v2.56 was pp-v26: bumped for the new index.html; v2.55 was pp-v25: bumped for the new index.html; v2.54 was pp-v24: bumped for the new index.html; v2.53 was pp-v23: bumped for the new index.html; v2.52 was pp-v21: bumped for the new index.html; v2.51 was pp-v20: bumped for the new index.html; v2.50 was pp-v19: bumped for the new index.html; v2.49 was pp-v18: bumped for the new index.html; v2.48 was pp-v17: v2.48: bumped for the new index.html; v2.47 was pp-v16: v2.47: bumped for the new index.html; v2.46 was pp-v15: v2.46: bumped for the new index.html; v2.45: bumped for the new index.html; v2.44: bumped for the new index.html; v2.43: bumped for the new index.html; v2.40: bumped for the new index.html; v2.39 was pp-v8: v2.39: bumped for the new index.html; v2.38 was pp-v7: bumped for the new index.html; v2.37 was pp-v6: bumped for the new index.html (the game page is part of PRECACHE); v2.36 was pp-v5; v2.35 was pp-v4; v2.34 was pp-v3: the manifest changed (fullscreen display_override) */
/* v3.75 BETA: this same file runs at the root (stable) and in beta/ (beta, scope /pixel-pigskin/beta/). The folder decides the cache name, the only difference:
   stable caches are 'pixel-pigskin-pp-vNNN', beta's 'pixel-pigskin-ppb-vNNN'. Each cleans only its own kind, and stable never answers a request under beta/. */
const BETA = /\/beta\/sw\.js$/.test(location.pathname);
const KIND = BETA ? 'pixel-pigskin-ppb-' : 'pixel-pigskin-pp-';
const CACHE = KIND + CACHE_VERSION.replace(/^pp-/, '');
const PRECACHE = [
  './',
  './index.html',
  './privacy.html',
  './manifest.webmanifest',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-512-maskable.png',
  './icons/apple-touch-icon.png',
  './fonts/press-start-2p-latin-400-normal.woff2'
];

const BASE = new URL('./', location).pathname;
/* v5.43 (#337 B): the recorded sounds are their own file, snd-<hash>.json, next to index.html (the release copy, rel.js). They live in a cache of their own
   (SNDC) that a game release does not clear: the name changes only when the sounds change. The newest file replaces the old ones in SNDC. */
const SNDC = (BETA ? 'pixel-pigskin-sndb' : 'pixel-pigskin-snd');
/* v5.71 (#350): the page's data parts (part-<name>-<hash>.json, parts.js) live there too; a new file replaces only the older ones of its own name */
const isSnd = p => p.startsWith(BASE) && /^(snd|part-[a-z]+)-[0-9a-f]{8}\.json$/.test(p.slice(BASE.length));
const sameKind = (a, b) => a.replace(/[0-9a-f]{8}\.json$/, '') === b.replace(/[0-9a-f]{8}\.json$/, '');
const OWN = new Set(PRECACHE.map(u => new URL(u, location).pathname));

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(PRECACHE.map(u =>
    fetch(new Request(u, { cache: 'reload' })).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return c.put(u, r) })
  ))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE && k !== SNDC && !k.startsWith('pixel-pigskin-snd') && (k.startsWith(KIND) || (!BETA && k.startsWith('pixel-pigskin-') && !k.startsWith('pixel-pigskin-ppb-')))).map(k => caches.delete(k))))   /* stable also drops its pre-v3.75 names (pixel-pigskin-pp-v144 and older are already this kind) */
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;               /* never touch other origins */
  /* Only THE GAME's own files are handled here (the PRECACHE list). Anything else on this site, such as hq.html, pc.html, a pc/ folder,
     their scripts or a test page, is a different app: leave it completely alone (never cached, never answered, never saved over the game page). */
  if (!BETA && url.pathname.startsWith(BASE + 'beta/')) return;   /* v3.75: the beta folder is beta's own service worker's business */
  if (isSnd(url.pathname)) {   /* v5.43: the sounds: cache first; a new file replaces the older ones */
    e.respondWith(caches.open(SNDC).then(c => c.match(req).then(hit => hit || fetch(req).then(r => {
      if (r.ok) { const copy = r.clone(); c.keys().then(ks => Promise.all(ks.filter(k => { const q = new URL(k.url).pathname; return q !== url.pathname && sameKind(q, url.pathname) }).map(k => c.delete(k)))).then(() => c.put(req, copy)) }
      return r;
    }))));
    return;
  }
  if (!OWN.has(url.pathname)) return;
  const isPage = url.pathname === BASE || url.pathname === BASE + 'index.html';
  if (isPage) {
    /* network first so updates arrive, cache fallback so it works offline */
    e.respondWith(fetch(req, { cache: 'no-cache' }).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)) }
      return r;
    }).catch(() => caches.open(CACHE).then(c => c.match('./index.html').then(r => r || c.match('./')))));
    return;
  }
  /* everything else (icons, font, manifest): cache first, then network, and remember what the network gave */
  e.respondWith(caches.open(CACHE).then(c => c.match(req)).then(hit => hit || fetch(req).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)) }
    return r;
  })));
});

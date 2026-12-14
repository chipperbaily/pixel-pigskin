/* v3.90 REFACTOR stage 1: the game step is in eng.js (gameStep), update() in p4.js = watchers, gameStep, camera and effects; a seeded game pair vs v3.89 is identical (league, exhibition, DEFENSE ONLY). usage: node v390.js */
const fs=require('fs'),one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/home/claude/base/v389.html';
const src=fs.readFileSync(NEW,'utf8'),eng=fs.readFileSync('/home/claude/pp/eng.js','utf8'),p4=['p4-draw','p4-park','p4-play','p4-bnr','p4-loop','p4'].map(f=>require('fs').readFileSync('/home/claude/pp/'+f+'.js','utf8')).join('')   /* v4.50: p4.js is six files */;
ok(/APP_VERSION="(?:3\.9\d|[4-9]\.\d\d)"/.test(src)&&/function gameStep\(dt\)/.test(src),'0: version 3.90+, gameStep is in the page');
ok(!/document\.|getElementById|\bcx\.|ctx\.|\bcam\b|\bfx\b/.test(eng.replace(/\/\*[\s\S]*?\*\//g,'')),'1: eng.js touches no page, canvas, camera or effects');
const u=p4.slice(p4.indexOf('function update(dt)'),p4.indexOf('let last=0;'));ok(/gameStep\(dt\)/.test(u)&&!/updateLive|updateKick|parkStep|G\.roP/.test(u),'2: update() calls gameStep and holds no game-state code');
const VER=(/APP_VERSION="([\d.]+)"/.exec(fs.readFileSync(NEW,'utf8'))||[])[1],PAIRV=+VER<3.93||!!process.env.OLD;   /* v3.93 changed every play roll on purpose (seeded stream): the pair against v3.89 holds for v3.90-v3.92; give OLD= to pair two builds of v3.93+ */
if(!PAIRV)ok(true,'(the seeded pair vs v3.89 is retired in v3.93, which changed the rolls on purpose; v393.js checks the stream)');
if(PAIRV)for(const seed of[20261211,777]){for(const k of['league','exh','dfo']){const a=one(OLD,seed,k),b=one(NEW,seed,k);const d=['over','me','op','qs','st','ost','snaps','log','draws'].filter(f=>a[f]!==b[f]);ok(a.over&&!d.length,'3: seed '+seed+' '+k+' identical: '+b.me+'-'+b.op+', '+b.snaps+' snaps, '+b.draws+' draws'+(d.length?' DIFF '+d:''))}}
console.log(fails?fails+' of '+n+' FAILED':'all '+n+' passed');process.exit(fails?1:0);

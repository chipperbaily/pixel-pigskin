/* v3.92 REFACTOR stage 3: the logic out of p4.js. One input object INP (eng.js): touch, the keyboard, the gamepad sheet and a bot fill it; timeouts' game half (engTimeout, toLeft, toTl)
   and the rain roll (wxRain) are in eng.js. A seeded pair vs v3.89 with the bot playing through INP: identical. usage: node v392.js */
const fs=require('fs');process.env.PAIR_INP='1';process.env.PAIR_PBP='1';process.env.PAIR_TO='1';const one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/home/claude/base/v389.html';
const p4=['p4-draw','p4-park','p4-play','p4-bnr','p4-loop','p4'].map(f=>require('fs').readFileSync('/home/claude/pp/'+f+'.js','utf8')).join('')   /* v4.50: p4.js is six files */,eng=fs.readFileSync('/home/claude/pp/eng.js','utf8');
const inp=p4.slice(p4.indexOf("cv.addEventListener('pointerdown'"),p4.indexOf('/* v2.40 TIMEOUTS.'));
ok(!/(?<![\w.])(snap|throwTo|throwAt|juke|toggleBullet|optTap|fakeKeep|gapTap|gapStep|kickFire|doKick|kickDeep|kickOnside|goForTwo)\(/.test(inp.replace(/INP\.\w+\(/g,'')),'0: touch, keys and the gamepad sheet act only through INP');
ok(/const INP=\{steer:ctrl/.test(eng)&&/function engTimeout\(\)/.test(eng)&&/function wxRain\(\)/.test(eng)&&!/function wxRain|const toLeft/.test(p4),'1: INP, engTimeout, toLeft/toTl and wxRain live in eng.js, not p4.js');
const gw=(p4.replace(/\/\*[\s\S]*?\*\//g,'').match(/\bG\.(?!mode=sv\.m)[\w.]+\s*(=[^=]|\+=|-=|\+\+|--)/g)||[]).filter(x=>!/G\.mode='over'/.test(x));
ok(gw.every(x=>/^G\.mode/.test(x)),'2: p4.js writes nothing in G but the park view\'s mode switch: '+JSON.stringify(gw));
const VER=(/APP_VERSION="([\d.]+)"/.exec(fs.readFileSync(NEW,'utf8'))||[])[1],PAIRV=+VER<3.93||!!process.env.OLD;   /* v3.93 changed every play roll on purpose (seeded stream): the pair against v3.89 holds for v3.90-v3.92; give OLD= to pair two builds of v3.93+ */
if(!PAIRV)ok(true,'(the seeded pair vs v3.89 is retired in v3.93, which changed the rolls on purpose; v393.js checks the stream)');
if(PAIRV)for(const seed of[20261211,99]){for(const k of['league','exh','dfo']){const a=one(OLD,seed,k),b=one(NEW,seed,k);const d=['over','me','op','qs','st','ost','snaps','log','draws','scr'].filter(f=>a[f]!==b[f]);ok(a.over&&!d.length,'3: seed '+seed+' '+k+' identical through INP: '+b.me+'-'+b.op+(d.length?' DIFF '+d:''))}}
console.log(fails?fails+' of '+n+' FAILED':'all '+n+' passed');process.exit(fails?1:0);

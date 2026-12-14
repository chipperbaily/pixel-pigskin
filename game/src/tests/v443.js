/* v4.43 (bulletin #103 stage 1): ENGINE EVENTS. The engine files make no presentation calls (sfx, roar, buzz, pop, crowd, amb, snd*, mus*, confetti); fx-listen.js listens to the engine's events
   and makes them. Checks: (0) no such call in the engine files (comments ignored); (1) every event the engine emits that fx-listen needs has a listener; (2) the headless engine's selfTest equals v4.42's
   (OLD_ENGINE=..., if present); (3) the presentation log of a seeded game equals v4.42's (plog.js; OLD=... if present). usage: node v443.js */
const fs=require('fs'),vm=require('vm'),cp=require('child_process');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const SRC='/home/claude/pp/',FILES='p1.js st.js sl.js tn.js cn.js pbk.js brain.js lg-drive.js hp.js dc.js gs.js op.js p2.js p3.js ps.js pd.js pc.js ro.js ors.js df.js rob.js tl.js ds.js dm.js dfo.js eng.js'.split(' ');
const GAME='st.js sl.js tn.js cn.js p2.js p3.js ps.js pc.js ro.js ors.js df.js rob.js tl.js ds.js dm.js dfo.js eng.js'.split(' ');   /* p1, hp, dc, pd, pbk, gs, op: screen code bundled into engine.js (p1 holds the sound functions themselves, hp the settings rows) */
const pat=/(?<![A-Za-z0-9_.$])(sfx|roar|buzz|pop|crowd[A-Za-z]*|amb[A-Z][A-Za-z]*|snd[A-Z][A-Za-z]*|mus[A-Z][A-Za-z]*|confetti)\(/g;
const bad=[];for(const f of GAME){const s=fs.readFileSync(SRC+f,'utf8').replace(/\/\*[\s\S]*?\*\//g,'');for(const m of s.matchAll(pat))bad.push(f+':'+m[0])}
ok(!bad.length,'0: the game files make no presentation calls '+bad.slice(0,6).join(' '));
const fl=fs.readFileSync(SRC+'fx-listen.js','utf8'),em=new Set();for(const f of GAME){const s=fs.readFileSync(SRC+f,'utf8');for(const m of s.matchAll(/engEmit\('([A-Z_0-9]+)'/g))em.add(m[1])}
const need=[...em].filter(e=>!['PLAY_RESULT','HALF','FINAL','ASK_DEFENSE'].includes(e));ok(need.every(e=>new RegExp('\\b'+e+':').test(fl)),'1: fx-listen.js listens to every new event ('+need.length+'): '+need.filter(e=>!new RegExp('\\b'+e+':').test(fl)).join(','));
ok(!/const FXL=/.test(fs.readFileSync(SRC+'engine.js','utf8')),'2: the headless engine has no listeners (fx-listen.js is not in engine.js)');
const OE=process.env.OLD_ENGINE||'';if(OE&&fs.existsSync(OE)){const run=f=>{const c=vm.createContext({console});vm.runInContext(fs.readFileSync(f,'utf8'),c);return JSON.stringify(c.PPENGINE.selfTest(7))};ok(run(OE)===run(SRC+'engine.js'),'3: the headless engine plays the same seeded games as v4.42')}
const OH=process.env.OLD||'';if(OH&&fs.existsSync(OH)&&!process.env.QUICK){let o='';try{o=cp.execSync('node '+__dirname+'/plog.js '+OH+' '+SRC+'index.html 20261211',{encoding:'utf8',stdio:['ignore','pipe','pipe']})}catch(e){o=String(e.stdout||e)}ok(/PLOG IDENTICAL/.test(o),'4: the presentation log equals v4.42 (league, exhibition, DEFENSE ONLY): '+o.trim().split('\n').join(' | '))}
console.log(fails?fails+'/'+n+' FAILED':'ALL '+n+' PASSED');process.exit(fails?1:0);

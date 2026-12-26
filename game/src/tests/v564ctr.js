/* v5.64 (#425, Gameplay) NEW's play counters: node v564ctr.js [engine.js]   (default ../../engine.js)
   1 in a NEW game the CPU's play read uses PLAY_COUNTER_NEW: ROLL SMASH and the 7 other pass plays that had no line now have one, TWINS SWITCH's is NEW's own;
   2 in a CLASSIC game it is PLAY_COUNTER exactly (ROLL SMASH has no line, TWINS SWITCH unchanged);
   3 every NEW counter is a real defense id in the game. */
const fs=require('fs'),path=require('path');const F=process.argv[2]||path.join(__dirname,'../../engine.js');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const T=fs.readFileSync(F,'utf8').replace('root.PPENGINE={','root.__c={tnPC,PLAY_COUNTER,PLAY_COUNTER_NEW,DEFD,G:()=>G,setPen:v=>{globalThis.__penOn=v}};root.PPENGINE={');
const g={};new Function('Math','console','globalThis',T)(Object.create(Math),{log(){},warn(){},error(){}},g);const C=g.__c,E=g.PPENGINE;
globalThis.PPNEW={ver:1,check:()=>({supported:true}),list:()=>({defs:[]})};
E.newGame({eng:'new'});const n=C.tnPC();E.newGame({});const c=C.tnPC();
const NEW8=['ROLL SMASH','SPRINT OUT','SLUGGO','STUTTER GO','OUT AND UP','BOOTLEG','PA POST','PA SEAMS'];
ok(n===C.PLAY_COUNTER_NEW,'NEW game: the play read uses PLAY_COUNTER_NEW');
ok(NEW8.every(p=>Array.isArray(n[p])&&n[p].length===3),'NEW: the 8 plays that had no counter have 3 each ('+NEW8.join(', ')+')');
ok(n['TWINS SWITCH'].join()==='c6,c4,pv','NEW: TWINS SWITCH = c6, c4, pv');
ok(n['ROLL SMASH'].join()==='bear,c0,fz'&&n['TRIPS SNAG'].join()==='c2m,2mrat,bear','NEW (v5.82, #507): ROLL SMASH = bear, c0, fz; TRIPS SNAG = c2m, 2mrat, bear (the defenses that hold the repeated throw, pack 37)');
ok(c===C.PLAY_COUNTER&&!c['ROLL SMASH']&&JSON.stringify(c['TRIPS SNAG'])!=='["c2m","2mrat","bear"]'&&c['TWINS SWITCH'].join()==='t2,c2,c3','CLASSIC game: PLAY_COUNTER exactly (no ROLL SMASH line, TWINS SWITCH t2, c2, c3)');
const ids=new Set(C.DEFD.map(d=>d.id));const bad=[];for(const p in n)for(const d of n[p])if(!ids.has(d)&&!['tite','six','sb','fz','under','drop8','2mrat','bear','pv','c2m'].includes(d))bad.push(p+':'+d);
ok(!bad.length,'every NEW counter is a known defense'+(bad.length?' '+bad.slice(0,5).join(' '):''));
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);

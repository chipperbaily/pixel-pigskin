/* v5.47 (#361) PACK CHECK, for moving the PLAY PACK up without a Build job. usage: node packcheck.js [play3d dir]   (default ..\..\play3d, i.e. D:\Pigskin\play3d)
   Seconds, no browser. Checks: play3d/current.js sets PP3D_CURRENT = {pack, files}; play3d/<pack>/ holds engine.js, view-data.js and view.js at exactly
   the listed sizes; engine.js loads in Node and says PPNEW.pack === pack, with play() and check().
   For the browser check (the pack in the page, 3D, cache, a short NEW game): node v545.js ..\rel  (about 4 min). */
const fs=require('fs'),path=require('path'),vm=require('vm');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const DIR0=path.resolve(process.argv[2]||[path.join(__dirname,'..','..','play3d'),path.join(__dirname,'..','play3d')].find(d=>fs.existsSync(path.join(d,'current.js')))||path.join(__dirname,'..','..','play3d'));
/* v5.93 (#607): on a copy of the site both files are checked: play3d/current.js (stable) and beta/play3d/current.js (beta); the packs are in play3d/ for both */
const BC=path.join(DIR0,'..','beta','play3d','current.js');
for(const[label,CUR]of[['',path.join(DIR0,'current.js')],...(fs.existsSync(BC)?[['beta: ',BC]]:[])]){const DIR=DIR0;
let cur=null;try{const ctx={window:{}};vm.runInNewContext(fs.readFileSync(CUR,'utf8'),ctx);cur=ctx.window.PP3D_CURRENT}catch(e){ok(false,label+'current.js: '+e.message)}
ok(cur&&+cur.pack>0&&Array.isArray(cur.files),label+'current.js: pack '+(cur&&cur.pack));
if(cur){const pd=path.join(DIR,String(cur.pack));
 for(const n of['engine.js','view-data.js','view.js','sprite.js']){   /* v5.64: sprite.js = the SPRITES look (pack 22+) */const f=(cur.files||[]).find(x=>x[0]===n);const p=path.join(pd,n);const sz=fs.existsSync(p)?fs.statSync(p).size:-1;
  ok(f&&sz===+f[1],n+': listed '+(f?f[1]:'missing')+' bytes, on disk '+(sz<0?'missing':sz))}
 try{const w={};global.window=w;delete require.cache[path.join(pd,'engine.js')];require(path.join(pd,'engine.js'));const P=w.PPNEW||global.PPNEW;
  ok(P&&P.pack===+cur.pack&&typeof P.play==='function'&&typeof P.check==='function','engine.js: PPNEW.pack '+(P&&P.pack)+', version '+(P&&P.version));
 if(cur.files.some(x=>x[0]==='sprite.js')){require(path.join(pd,'sprite.js'));ok(typeof P.spriteView==='function','sprite.js: PPNEW.spriteView is there')}
}catch(e){ok(false,'the pack did not load: '+e.message)}}
}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);

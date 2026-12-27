/* v5.90 (#528): swallowed errors are counted. Source: no plain empty catch in the game's files (each is quiet('file:function',e), or says why it is fine). Page: quiet() never shows or throws, counts by label, its first time
   joins the trail, the REPORT names it, kept over a restart by version, cleared once sent; starting up and the menus leave none. Usage: node v528.js [page dir] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const SRC=path.join(__dirname,'..'),ROOT=path.resolve(process.argv[2]||SRC);let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++;return !!c};
/* not the game's own: Gameplay's (pe, penew), the League home's (lg-, lc-, bh-, brain, std), the helper itself */
const NOT=/^(pe|penew|crumb|lg-.*|lc-.*|bh-.*|brain|std)\.js$/;
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const list=/cat (head\.html[^>]*)>/.exec(fs.readFileSync(path.join(SRC,'build.sh'),'utf8'))[1].split(/\s+/).filter(f=>f.endsWith('.js')&&!NOT.test(f)),bad=[];let n=0;
 for(const f of list){const t=fs.readFileSync(path.join(SRC,f),'utf8'),k=(t.match(/catch\s*(\(\w+\))?\s*\{\}/g)||[]).length;n+=(t.match(/quiet\('/g)||[]).length;if(k)bad.push(f+' '+k)}
 ok(!bad.length,`${list.length} files, ${n} counted catches, plain empty ones: ${bad.join(', ')||'none'}`);
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{window.__TITLE=1;for(const k of['tut','fg','n3Card'])localStorage.setItem('pixelPigskin.'+k,'1')});
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));const ev=(f,a)=>p.evaluate(f,a),go=async()=>{await p.goto('http://localhost:'+srv.address().port+'/');await p.waitForFunction(()=>window.__pp);await sleep(1200)};await go();
 await ev(()=>{const pp=__pp;for(const t of['ex','lg','new']){pp.HOME.tab=t;pp.renderHome()}for(const s of['play','dev','lg']){pp.HS.set=s;pp.openSet()}return 0});await sleep(300);
 const q0=await ev(()=>{const q=__pp.qt();return q?JSON.stringify(q.m):'{}'});ok(q0==='{}','start-up and the menus leave none '+q0);
 const r=await ev(()=>{const pp=__pp,v0=document.body.innerText;for(let i=0;i<5;i++)pp.quiet('test:one',new Error('boom ABCD-EFGH-JKMN-PQRS'));pp.quiet('test:two');pp.quiet('test:two',{code:'x/y'});let th=0;try{pp.quiet()}catch(e){th=1}
  const L=pp.buildReport('X').split('\n'),j=L.filter(x=>x.startsWith('QUIET {'));return{th,same:v0===document.body.innerText,one:L.find(x=>/^ 5x test:one/.test(x)),two:!!L.find(x=>/^ 2x test:two/.test(x)),j:j.length,o:JSON.parse(j[0].slice(6)),trail:pp.CRUMB.l.filter(x=>/QUIET test:one/.test(x)).length}});
 ok(!r.th&&r.same,'nothing shown, nothing thrown');ok(r.one&&!/ABCD/.test(r.one)&&r.two,'the report names them, a code never gets in:'+r.one);ok(r.trail===1,'in the trail once');const v=Object.keys(r.o.n)[0];ok(r.j===1&&r.o.n[v]['test:one']===5,'one line for the admin page, by version '+v);
 await ev(()=>__pp.usgFlush());await go();const k=await ev(()=>__pp.usgGet().qt);ok(k&&Object.values(k)[0]['test:one']===5,'kept after a restart, counted once');
 const m=await ev(()=>{for(let i=0;i<500;i++)__pp.quiet('t:'+i);__pp.usgFlush();const g=__pp.usgGet().qt,L=__pp.buildReport('X');return[Object.keys(Object.values(g)[0]).length,L.length]});ok(m[0]<=60&&m[1]<19000,`500 labels: ${m[0]} kept, the report ${m[1]} characters`);
 const z=await ev(()=>{__pp.repReset();return __pp.quietReport(__pp.usgGet())});ok(z.length===1&&/NONE/.test(z[0]),'cleared once a report is sent');ok(!errs.length,'no page errors '+errs.slice(0,2));
 console.log(fails?fails+' FAILED':'ALL OK');await b.close();srv.close();process.exit(fails?1:0)})();

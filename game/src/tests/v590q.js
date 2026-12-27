/* v5.90 (#545) THE CLOUD IS FULL FOR TODAY. A: cq.js alone, over a stand-in that behaves as the real SDK does when the allowance is used up (cache answers, silence, one honest transaction). B: the game page
   with the REAL Firebase SDK (npm firebase 10.14.1 in /tmp/fb, else skipped) against a server that answers 429: one plain line, no "no friends", no "game expired", the calls stop, the game goes on. */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||path.join(__dirname,'..')),FB=['/tmp/fb/node_modules/firebase/','/opt/npm-tools/node_modules/firebase/'].find(d=>fs.existsSync(d+'firebase-firestore.js'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const web=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,u);if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':{'.html':'text/html','.js':'text/javascript','.json':'application/json'}[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(0);
let full=true;const hits=[];
const J=(q,r,c,o)=>{r.writeHead(c,{'access-control-allow-origin':q.headers.origin||'*','access-control-allow-headers':q.headers['access-control-request-headers']||'*','access-control-allow-methods':'*','access-control-allow-credentials':'true','content-type':'application/json'});r.end(JSON.stringify(o))};
const fsrv=http.createServer((q,r)=>{let b='';q.on('data',c=>b+=c);q.on('end',()=>{if(q.method==='OPTIONS')return J(q,r,200,{});
 hits.push(q.url.split('?')[0].replace(/.*\//,''));J(q,r,429,{error:{code:429,message:'Quota exceeded.',status:'RESOURCE_EXHAUSTED'}})})}).listen(0);
/* the sign-in: a made-up anonymous token, enough for the SDK */
const b64=o=>Buffer.from(JSON.stringify(o)).toString('base64url'),tok=()=>b64({alg:'none'})+'.'+b64({sub:'u1',user_id:'u1',iat:Date.now()/1000|0,exp:(Date.now()/1000|0)+3600,firebase:{sign_in_provider:'anonymous'}})+'.x';
const asrv=http.createServer((q,r)=>{q.resume();q.on('end',()=>{if(q.method==='OPTIONS')return J(q,r,200,{});if(/signUp/.test(q.url))return J(q,r,200,{idToken:tok(),refreshToken:'r',expiresIn:'3600',localId:'u1'});if(/lookup/.test(q.url))return J(q,r,200,{users:[{localId:'u1',lastLoginAt:'1',createdAt:'1'}]});J(q,r,200,{id_token:tok(),access_token:tok(),refresh_token:'r',expires_in:'3600',user_id:'u1'})})}).listen(0);
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{window.__TITLE=1;try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')}catch(e){}});
 await c.route('https://www.gstatic.com/firebasejs/**',rt=>{const f=FB&&FB+rt.request().url().split('/').pop();f?rt.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:fs.readFileSync(f)}):rt.abort()});
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));const U='http://localhost:'+web.address().port+'/?cloudemu='+fsrv.address().port+':'+asrv.address().port;
 await p.goto(U);await p.waitForFunction(()=>window.__pp&&__pp.CQ);await sleep(500);
 const A=await p.evaluate(async()=>{const pp=__pp,CQ=pp.CQ,o={},T=async f=>{const t=performance.now();try{return['ok',await f(),performance.now()-t]}catch(e){return[e.code,e.cgKind,performance.now()-t]}},rs=()=>{CQ.til.r=CQ.til.w=0;CQ.ck=0;CQ.n.r=CQ.n.w=0};
  const R={path:'x/1',firestore:{},type:'document'};let st='good',tx=0;const never=new Promise(()=>{}),qe=Object.assign(new Error('q'),{code:'resource-exhausted'}),S=(e,fc)=>({exists:()=>e,data:()=>({a:1}),metadata:{fromCache:!!fc}});
  const X={doc:()=>R,getDoc:async()=>st==='good'?S(true):S(false,true),getDocs:async()=>st==='good'?{docs:[1,2,3],metadata:{fromCache:false}}:{docs:[],metadata:{fromCache:true}},setDoc:()=>st==='good'?Promise.resolve():never,updateDoc:()=>Promise.resolve(),deleteDoc:()=>Promise.resolve(),
   writeBatch:()=>({set(){},update(){},delete(){},commit:()=>st==='good'?Promise.resolve():never}),onSnapshot:(r,cb)=>{setTimeout(()=>cb(st==='good'?S(true):S(false,true)),5);return()=>{}},
   runTransaction:async(db,fn)=>{tx++;if(st==='full'||st==='writes'){let g=0;await fn({get:async()=>{if(st==='full')throw qe;return S(true)},set(){g=1},update(){g=1},delete(){g=1}});if(g)throw qe;return}return fn({get:async()=>S(st==='good'),set(){},update(){},delete(){}})}};
  const W=pp.CQ.wrap(X);rs();await W.getDoc(R);await W.getDocs(R);await W.setDoc(R,{});await W.runTransaction({},async t=>{await t.get(R);t.set(R,{})});const bt=W.writeBatch({});bt.set(R,{});bt.update(R,{});await bt.commit();o.count=[CQ.n.r,CQ.n.w];
  st='full';rs();o.docs=await T(()=>W.getDocs(R));tx=0;o.next=await T(()=>W.getDoc(R));o.nextTx=tx;rs();o.snap=await new Promise(r=>W.onSnapshot(R,s=>r('told: exists '+s.exists()),e=>r(e.cgKind)));rs();o.tx=await T(()=>W.runTransaction({},async t=>{await t.get(R)}));
  st='writes';rs();o.set=await T(()=>W.setDoc(R,{}));o.rOpen=CQ.til.r===0;st='good';o.read=(await T(()=>W.getDoc(R)))[0];CQ.til.w=Date.now()-1;o.again=(await T(()=>W.setDoc(R,{})))[0];
  st='cache';rs();o.off=await T(async()=>(await W.getDocs(R)).docs.length);rs();CQ.told=0;return o});
 ok(A.count[0]===5&&A.count[1]===4,'the counter: 5 reads and 4 writes '+A.count);
 ok(A.docs[1]==='quota','full: a list from an empty cache is refused as "quota", not shown as empty '+A.docs);ok(A.next[1]==='quota'&&A.next[2]<50&&A.nextTx===0,'full: the next call never leaves the phone');
 ok(A.snap==='quota','full: a listener says so, never "no such document" ('+A.snap+')');ok(A.tx[1]==='quota','full: a transaction says so at once '+A.tx);
 ok(A.set[1]==='quota'&&A.set[2]<9000,'only the writes are used up: a write that gets no answer is found out in '+Math.round(A.set[2])+' ms');ok(A.rOpen&&A.read==='ok','... and reading still works');ok(A.again==='ok','after the pause it is tried again, and works');
 ok(A.off[0]==='ok','a cache answer when the cloud is NOT full stays as it was');
 /* a signed-in phone does not keep asking: ten minutes of ticks on a made-up clock */
 const F=await p.evaluate(async()=>{const pp=__pp,old=pp.LN.test,n={r:0},ad={get:async()=>{n.r++;return{exists:true,data:{nick:'CHIP',r:1000,g:5,code:'123456',t:1}}},list:async()=>{n.r+=10;return[]},listWhere:async()=>{n.r++;return[]},set:async()=>{},update:async()=>{},del:async()=>{},batch:async()=>{}};
  pp.LN.test={ad,uid:'me',email:'a@b.c'};const N0=Date.now;let t=N0();Date.now=()=>t;const run=async live=>{pp.FD.live=live;pp.FD.pollAt=0;n.r=0;for(let i=0;i<240;i++){t+=2500;pp.fdTick();for(let k=0;k<12;k++)await null}return n.r};
  const o={live:await run(1),old:await run(0)};pp.CQ.til.r=t+1e9;o.full=await run(0);pp.CQ.til.r=0;Date.now=N0;pp.LN.test=old;pp.FD.live=0;return o});
 ok(F.live<=8&&F.old>=40&&F.full===0,`ten minutes signed in: ${F.live} reads with the live listener (${F.old} without it, as before; ${F.full} while the cloud is full)`);
 if(!FB)console.log('skip  B: no firebase package here');
 else{await p.goto(U);await p.waitForFunction(()=>window.__pp);await sleep(500);
  const N=()=>p.evaluate(()=>document.body.innerText.includes("cloud is full for today"));
  await p.evaluate(()=>{const pp=__pp;pp.openMenu();pp.HOME.tab='ex';pp.XH.on=true;pp.renderHome();document.querySelector('[data-ol=create]').click()});
  let t=Date.now(),m='';while(Date.now()-t<15000&&!/full for today/i.test(m)){await sleep(200);m=await p.evaluate(()=>{const e=document.getElementById('olmsg');return e?e.textContent:''})}
  ok(/full for today/i.test(m),`PLAY A FRIEND, real SDK: "${m}" after ${((Date.now()-t)/1000).toFixed(1)} s`);ok(await N(),'the line is on the screen');
  const h=hits.length;for(let i=0;i<4;i++){await p.evaluate(()=>{const b=document.querySelector('[data-ol=create]');if(b)b.click()});await sleep(700)}ok(hits.length===h,`four more taps: ${hits.length-h} calls reach the cloud`);
  await p.screenshot({path:'/tmp/v590q.png'});
  const g=await p.evaluate(async()=>{__pp.xhQuick();for(let i=0;i<200;i++){const G=__pp.G();if(G&&G.mode==='presnap')return true;if(G&&G.mode==='kickoff')__pp.kickDeep();if(G&&G.bn)G.bn.left=0;await new Promise(r=>setTimeout(r,50))}return false});ok(g,'a game starts as always')}
 ok(!errs.length,'no page errors '+errs.slice(0,2));await b.close();for(const s of[web,fsrv,asrv])s.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1)});

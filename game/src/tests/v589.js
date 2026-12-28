/* v5.89 (#561) GRIDIRON's numbers are the play card's (4 = RB, 5 = TE): the tags, the route keys before the snap, the throw keys with and without Shift; the view gets the card's colors.
   On a computer, real key presses. Usage: node v589.js [page dir] */
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const ROOT=path.resolve(process.argv[2]||process.env.N3_ROOT||path.join(__dirname,'..'));let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TY={'.html':'text/html','.js':'text/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);if(u==='/')u='/index.html';const f=path.join(ROOT,u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':TY[path.extname(f)]||'application/octet-stream'});r.end(fs.readFileSync(f))}).listen(0);
const URL=()=>'http://localhost:'+srv.address().port+'/';
const INIT=()=>{window.__N3HOLDOFF=true;   /* v5.60: whole games by script (the result-box hold is v560's) */localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');localStorage.setItem('pixelPigskin.n3Card','1');window.__INST=1};
/* one bot step: kicks, their drives, banners, the snap (hurry first), a throw at 1.4 s on passes */
const BOT=`window.__bot=async(stop,maxMs)=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),t0=performance.now(),o={snaps:0,new3d:0,shown:0,thr:0};let thrown=null;
 while(performance.now()-t0<maxMs){const G=pp.G();if(!G)break;const md=G.mode;if(stop(G,o))break;
  try{if(md==='kickoff')pp.kickDeep();else if(md==='pbp'){pp.pbpSkip();pp.pbpGo()}else if(md==='patchoice')pp.startKickAim('xp');else if(md==='kickaim')pp.kickFire(0,140);else if(md==='toask')pp.toAnswer(false,0);
   else if(md==='half'){const h=document.getElementById('bHalf');if(h)h.click()}else if(md==='dcall'){try{pp.dcAutoPick()}catch(e){}}
   else if(md==='presnap'&&!G.bn&&!(pp.BEAT&&pp.BEAT.on)){const N=pp.N3;if(G.down===4){pp.INP.call&&pp.INP.call('punt')}else if(N.v&&N.ready&&N.v.walking())N.v.hurry();else if(!N.v||!N.ready||pp.PEN.p||!pp.penOnNow()){pp.snap(G.rn?'run':'pass');o.snaps++;thrown=null}}
   else if(md==='live'&&pp.PEN.p){const st=pp.PEN.p.state;if(st.phase==='live'){o.new3d++;if(st.t>1.4&&st.ball.state==='held'&&thrown!==st){pp.INP.pack({t:'THROW',target:(o.thr++)%3,kind:'bullet'});thrown=st}}}
   if(G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null}catch(e){}
  const c=document.getElementById('n3gl');if(c&&!c.hidden)o.shown++;await W(40)}return o}`;
async function setup(p,pick){await p.goto(URL());await p.waitForFunction(()=>window.__pp);await p.evaluate(BOT);
 return p.evaluate(async pick=>{const pp=__pp,W=ms=>new Promise(r=>setTimeout(r,ms));pp.HOME.tab='ex';pp.renderHome();await W(400);pp.XH.q=60;
  const o={go:!!document.querySelector('[data-xh="go"]'),choice:__pp.n3CanOffer(),def:String(__pp.setGet('engine')==='classic')};
  if(pick){__pp.setSet('engine',pick==='new'?'new':'classic');__pp.renderHome();await W(200)}return o},pick)}
const kick=async p=>{await p.evaluate(()=>document.querySelector('[data-xh="go"]').click());await p.waitForFunction(()=>{const G=__pp.G();return G&&(G.eng!=='new'||__pp.N3.ready)||document.querySelector('#n3ld:not([hidden]) [data-n3="classic"]')},null,{timeout:240000})};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const c=await b.newContext({viewport:{width:1100,height:760}});await c.addInitScript(INIT);const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await setup(p,'new');await kick(p);
 /* the men behind the numbers: the pack's list ends TE, RB; the card's numbers are 4 = RB, 5 = TE */
 const wait=()=>p.evaluate(()=>__bot(G=>G.mode==='presnap'&&__pp.PEN.p&&!G.rn&&!G.bn&&!__pp.N3.v.walking(),90000));
 const mans=()=>p.evaluate(()=>{const st=__pp.PEN.p.state;return st.targets.map(t=>{const q=st.players.find(x=>x.id===(t&&t.id||t));return q&&q.pos})});
 await wait();const M=await mans();ok(M.length===5&&M[3]==='TE'&&M[4]==='RB','the pack lists the men '+M.join(' '));
 const tags=await p.evaluate(()=>{const N=__pp.N3,v=N.v,f=v.show;let m=null;v.show=function(a,b,c){m=c;return f.apply(this,arguments)};return new Promise(r=>setTimeout(()=>{v.show=f;r(m&&{g:m.glyphs,c:m.cols,f:m.colsField})},400))});
 ok(tags&&tags.g.join('')==='12354','the tags say '+(tags&&tags.g.join(' '))+', so RB is 4 and TE is 5');ok(tags&&tags.c&&tags.c.length===5&&tags.f&&tags.f.length===5,'the view gets the card\'s five colors');
 for(const[k,pos]of[['1',M[0]],['3',M[2]],['4','RB'],['5','TE']]){await wait();
  const h=await p.evaluate(()=>{const P=__pp.PEN.p,f=P.step;window.__hot=[];P.step=function(dt,a){(a||[]).forEach(x=>x.t==='HOT'&&__hot.push(x.i));return f.apply(this,arguments)};return 1});await p.keyboard.press(k);await p.waitForTimeout(120);
  const i=await p.evaluate(()=>__hot[0]);ok(i>=0&&(await mans())[i]===pos,'before the snap key '+k+' changes the route of the '+pos+' (man '+i+')')}
 for(const[k,pos,kind]of[['4','RB','bullet'],['5','TE','bullet'],['Shift+4','RB','lob'],['Shift+5','TE','lob']]){await wait();await p.evaluate(()=>{__pp.snap('pass')});await p.waitForFunction(()=>__pp.PEN.p&&__pp.PEN.p.state.phase==='live'&&__pp.PEN.p.state.t>.9,null,{timeout:20000});
  await p.evaluate(()=>{const P=__pp.PEN.p,f=P.step;window.__thr=null;P.step=function(dt,a){(a||[]).forEach(x=>{if(x.t==='THROW')__thr=x});return f.apply(this,arguments)}});const m=await mans();await p.keyboard.press(k);await p.waitForTimeout(250);const a=await p.evaluate(()=>__thr);
  ok(a&&m[a.target]===pos&&a.kind===kind,'in the play '+k+' throws a '+kind+' to the '+pos+': '+JSON.stringify(a))}
 await p.screenshot({path:'/tmp/v589.png'});ok(errs.length===0,'no page errors '+errs.slice(0,2).join('|'));await b.close();srv.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.message);process.exit(1)});

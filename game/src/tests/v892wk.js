/* #892 (Gameplay, Dec 30) THE WALK OF v6.61, points 1 and 4. Page test, about 20 s.  node v892wk.js [index.html]
   1 DAILY, 4th down in field goal range: FIELD GOAL is suggested only when three more points give a star, a punt never; LONG COMEBACK (played out) and any other game as before; the score is put back;
   2 a punt that comes down past the middle is at THEIR 49, not YOUR 51. */
const {chromium}=require('playwright');const URL='file://'+require('path').resolve(process.argv[2]||require('path').join(__dirname,'..','index.html'));let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const c=await b.newContext({viewport:{width:844,height:390}});
 await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp&&window.__pp.dlGen);
 const r=await p.evaluate(async()=>{const pp=window.__pp,Wt=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.dlGo(true);for(let i=0;i<200&&!(pp.G()&&pp.G().mode==='presnap');i++)await Wt(30);
  const G=pp.G(),D=G.daily;o.daily=!!D;const at=(k,me,op,los,tg,clk)=>{D.c=Object.assign({},pp.dlGen(D.c.day,k),{});D.n=3;D.me0=me;G.st=Object.assign({},G.st,{to:0,sacks:0,fdn:1});G.me=me;G.op=op;G.down=4;G.los=los;G.fd=los+tg;G.clock=clk;const s=pp.fourthSug(),y=pp.gpItems().filter(x=>/SUGGESTED/.test(x[0])).map(x=>x[0].replace(/ - SUG.*/,'')).join(',');return s+(G.me===me?'':' SCORE CHANGED')+' | '+y};
  o.rz=at('RZ',0,0,91,4,60);o.two1=at('2MIN',14,17,80,5,20);o.two2=at('2MIN',14,16,80,5,20);o.twoFar=at('2MIN',14,17,30,9,25);o.fgr=at('FGR',14,14,80,5,9);o.gau=at('GAUNT',0,0,80,5,60);o.gauFar=at('GAUNT',0,0,30,9,60);o.kill=at('KILL',17,14,35,6,30);o.cb=at('CB',10,20,30,9,89);
  G.daily=null;G.half=0;G.me=0;G.op=0;G.clock=300;G.los=91;G.fd=95;o.plain=pp.fourthSug();G.los=30;G.fd=39;o.plainFar=pp.fourthSug();return o});
 console.log('     '+JSON.stringify(r));
 ok(r.daily&&/^go \| GO/.test(r.rz),'1 RED ZONE, only a touchdown counts: '+r.rz);
 ok(/^go/.test(r.two1)&&/^fg/.test(r.two2),'1 TWO-MINUTE DRILL: 3 behind (a kick only ties) '+r.two1+', 2 behind '+r.two2);
 ok(/^fg/.test(r.fgr)&&/^fg/.test(r.gau),'1 FIELD GOAL RANGE and GAUNTLET: the kick counts, '+r.fgr+', '+r.gau);
 ok([r.twoFar,r.gauFar,r.kill].every(x=>/^go/.test(x)),'1 a punt ends the try, so never suggested: '+[r.twoFar,r.gauFar,r.kill].join(', '));
 ok(r.plain==='fg'&&r.plainFar==='punt'&&!/SCORE/.test(JSON.stringify(r)),'1 any other game as before ('+r.plain+', '+r.plainFar+'), LONG COMEBACK '+r.cb+', the score is put back');
 const s=require('fs').readFileSync(require('path').join(__dirname,'..','p3.js'),'utf8'),f=new Function(s.match(/const puntSpot=.*?;/)[0]+'return puntSpot')();
 ok(f(51)==='THEIR 49'&&f(60)==='THEIR 40'&&f(50)==='MIDFIELD'&&f(12)==='YOUR 12'&&!/PUNT TO YOUR '/.test(s)&&(s.match(/PUNT TO '\+puntSpot\(/g)||[]).length===3,'2 the punt lines: '+[51,60,50,12].map(f).join(', '));
 ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));await b.close();console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0)})();

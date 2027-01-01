/* v5.93 (#578): CALL YOUR DEFENSE on each down, the drive (p3.js dd*, lg-drive.js 1.7). No page: node v593dd.js [engine.js] [drives a row] */
const fs=require('fs'),path=require('path');const F=process.argv[2]||path.join(__dirname,'..','engine.js'),N=+process.argv[3]||12000;
globalThis.styOpp=globalThis.styMine=()=>null;globalThis.LGE={mulberry32:a=>mb(a)};   /* lg.js and lg-engine.js are not in engine.js: without these every drive falls back to CLASSIC there */
let bad=0;const ok=(c,t)=>{console.log((c?'ok   ':'FAIL ')+t);if(!c)bad++};
const mb=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
function load(seed){const M=Object.create(Math);for(const k of Object.getOwnPropertyNames(Math))M[k]=Math[k];M.random=mb(seed);const g={},src=fs.readFileSync(F,'utf8').replace('root.PPENGINE={','root.__ev=c=>eval(c);root.PPENGINE={');
 new Function('window','globalThis','Math',src)(g,g,M);const r=g.PPENGINE?g:(globalThis.PPENGINE?{PPENGINE:globalThis.PPENGINE,__ev:globalThis.__ev}:null);return r}
const mk=(seed,q)=>{const r=load(seed);r.PPENGINE.newGame({});const ev=r.__ev;ev('dcIsOn=()=>true;S.qLen=G.qLen='+(q||90)+';G.clock=G.qLen*4;G.first="me";G.mode="presnap";G.drv=1;G.dseed='+(seed*7919>>>0)+';showBanner=(a,b,t,f)=>{window.__last=[a,b];window.__go=f};window.__asks=[];gsWrite=p=>{window.__sv=JSON.stringify({p,dd:G.dd||null,ost:G.ost,dseed:G.dseed,clock:G.clock,me:G.me,op:G.op,to:G.to})}');return{r,ev}};
const listen=ev=>ev('engOn("DEF_CALL",d=>{window.__asks.push(d)})');
/* 1: without a listener (no new screen yet) the game asks once a drive, as before */
{const{ev}=mk(3);ev('window.__old=0;dcAsk=()=>{window.__old++}');ev('oppPossession(25)');ok(ev('window.__old')===1&&!ev('G.dd'),'no new screen: one call a drive, as today')}
/* 2: whole drives by calls: every ask is a real down, the last play agrees, the end is the simulator's */
{let asks=0,dr=0,wrong=[],kinds={},plays=0;for(let i=0;i<120;i++){const{ev}=mk(100+i);listen(ev);ev('G.half=1;G.first="opp";G.me='+(i%4*3)+';G.op='+(i%3*3)+';G.clock='+(178-(i*7)%165));if(ev('halfDue()'))continue;ev('oppPossession('+(5+i%60)+')');let n=0,prev=null;
  while(ev('ddAsking()')&&n++<40){const a=ev('window.__asks[window.__asks.length-1]');asks++;if(!(a.down>=1&&a.down<=4&&(a.tg==='GOAL'||a.tg===a.togo)&&a.togo>=1&&a.sp>=1&&a.sp<100&&a.drv.p+a.drv.r<=a.pl.length&&(a.first?!a.last:!!a.last.txt)&&a.ids.length===n-1&&a.clock>=0))wrong.push('shape '+JSON.stringify(a).slice(0,200));
   if(prev&&(a.sp<prev.sp-12||a.clock>prev.clock+1e-6||a.pl.length<=prev.pl.length))wrong.push('order');if(!ev('ddKnown('+JSON.stringify(a.sug)+')'))wrong.push('sug '+a.sug);prev=a;ev('window.__asks[window.__asks.length-1].go('+JSON.stringify(n%3?['c2','c1','fz','bear','c4'][(i+n)%5]:'auto')+')')}
  const l=ev('window.__last');if(!l){wrong.push('no end '+i);continue}dr++;plays+=n;const o0=ev('G.ost.dr'),c0=ev('G.clock');ev('window.__go()');if(ev('G.dd'))wrong.push('dd left');if(!ev('G.ot')&&ev('G.clock')>c0)wrong.push('clock');const w=String(l[1]).split('·')[1]||'';kinds[w.trim().split(' ')[0]]=(kinds[w.trim().split(' ')[0]]||0)+1}
 ok(dr>100&&asks/dr>4&&!wrong.length,dr+' drives, '+(asks/dr).toFixed(1)+' calls each, '+JSON.stringify(kinds)+' '+wrong.slice(0,3).join(' | '))}
/* 3: leaving in the middle: the same plays come back, whatever was called; the drive ends the same */
{let same=0,tot=0;for(let i=0;i<40;i++){const run=cut=>{const{ev}=mk(500+i);listen(ev);ev('oppPossession(25)');let n=0;while(ev('ddAsking()')&&n<30){n++;if(n===cut){const sv=ev('window.__sv');const b=mk(900+i);listen(b.ev);b.ev('Object.assign(G,JSON.parse('+JSON.stringify(sv)+'));G.dd=G.dd||undefined;S.dfx="basic"');b.ev('oppPossession(JSON.parse('+JSON.stringify(sv)+').p.x)');
      let m=n;while(b.ev('ddAsking()')&&m<30){b.ev('ddCall('+JSON.stringify(['c3','bear','c1','fz'][m%4])+')');m++}return JSON.stringify([b.ev('window.__last'),b.ev('G.ost')])}
     ev('ddCall('+JSON.stringify(['c3','bear','c1','fz'][n%4])+')')}return JSON.stringify([ev('window.__last'),ev('G.ost')])};
  tot++;const a=run(0),b=run(3);if(a===b)same++;else if(tot-same<3)console.log('   ',a.slice(0,160),'\n    ',b.slice(0,160))}
 ok(same===tot,'left after two calls and came back: '+same+' of '+tot+' drives end the same')}
/* 4: AUTO from the first snap is the drive of the setting OFF; AUTO after some calls ends the drive; a call that isn't one is refused */
{let same=0;for(let i=0;i<40;i++){const a=mk(700+i),b=mk(700+i);b.ev('dcIsOn=()=>false');listen(a.ev);a.ev('oppPossession(30)');if(a.ev('ddAsking()'))a.ev('window.__asks[0].go("rest")');b.ev('oppPossession(30)');if(JSON.stringify([a.ev('window.__last'),a.ev('G.ost')])===JSON.stringify([b.ev('window.__last'),b.ev('G.ost')]))same++}ok(same===40,'AUTO, REST OF DRIVE on the first snap = the drive with the setting off: '+same+' of 40');
 const{ev}=mk(41);listen(ev);ev('oppPossession(25)');ok(ev('ddCall("nope")')===false&&ev('ddAsking()'),'an unknown defense is refused');ev('ddCall("c2")');if(ev('ddAsking()'))ev('ddRest()');ok(!!ev('window.__last')&&ev('ddCall("c2")')===false,'AUTO after a call ends the drive, and nothing can be called afterwards')}
/* 5: DAILY never asks; CLASSIC drives take the calls too */
{const{ev}=mk(51);listen(ev);ev('G.daily={}');ev('oppPossession(25)');ok(ev('window.__asks.length')===0&&!!ev('window.__last'),'DAILY does not ask');
 const b=mk(52);listen(b.ev);b.ev('G.drv=0');b.ev('oppPossession(25)');let n=0;while(b.ev('ddAsking()')&&n++<30)b.ev('ddCall("c1")');ok(n>0&&!!b.ev('window.__last'),'a save on CLASSIC drives takes the calls')}
/* 6: timeouts: theirs when they trail late, mine when I said yes; each gives time back at its play, never more than there are */
{let th=0,mi=0,wrong=0;for(let i=0;i<60;i++){for(const w of['op','me']){const{ev}=mk(1300+i);listen(ev);ev('G.to={me:3,op:3};G.half=1;G.clock=50;G.sn=1;'+(w==='op'?'G.me=7;G.op=3;':'G.me=3;G.op=7;'));if(w==='op')ev('oppPossession(25)');else ev('toAnswer(true,25)');let n=0,p=null;while(ev('ddAsking()')&&n++<30){const a=ev('window.__asks[window.__asks.length-1]');if(p&&(a.to[w]>p.to[w]||a.to[w]<0))wrong++;p=a;ev('ddCall("c2")')}
   const t=ev('G.to');if(t.op<0||t.me<0||(w==='op'&&t.me!==3)||(w==='me'&&t.op!==3))wrong++;if(w==='op')th+=3-t.op;else mi+=3-t.me}}
 ok(th>30&&mi>30&&!wrong,'timeouts counted at the play: theirs '+th+', mine '+mi+' in 60 drives each, '+wrong+' wrong')}
/* 7: the balance, from the real table */
{const{ev}=mk(1);const B=ev('LGD'),fam=ev('Object.assign({},DC_FAM)'),nums=ev('Object.assign({},DC_NUMS)'),ids=ev('DEFD.map(d=>d.id)'),basic=ev('DEF_BASIC_IDS.slice()'),T=B.downTable().T;
 const row=pol=>{let p=0;for(let i=0;i<N;i++){const h=[],r2=mb(i*31+7),c={offense:{off:4},defense:{def:4},start:[25,25,20,35,45,12,30,55][i%8],clockGame:200+(i%130),diff:[0,3,-3,7,-7][i%5],keepPlays:false};if(pol)c.snap=s=>{const id=pol(s,r2,i);const l=B.downLean(h);h.push(fam[id]);return{id:T[id]?id:nums[id]||id,family:fam[id],lean:l}};p+=B.simDrive(c,mb(i+1)).pts}return p/N};
 const no=row(null),a={};for(const id of ids)a[id]=row(()=>id)-no;const lo=Object.entries(a).sort((x,y)=>x[1]-y[1]);console.log('     no call '+no.toFixed(2)+' points a drive. The same call on every down, against that: '+lo.map(x=>x[0]+' '+(x[1]>=0?'+':'')+x[1].toFixed(2)).join(', '));
 ok(lo[0][1]>-.17,'no single call beats thinking (best '+lo[0][0]+' '+lo[0][1].toFixed(2)+')');
 const Lg=s=>s.down>=3&&s.tg>=7||s.down===2&&s.tg>=9,pick=(L,r)=>L[Math.floor(r()*L.length)];
 const good=row((s,r)=>Lg(s)?pick(['c4','c2','c6'],r):s.tg<=2?'bear':s.down===3?pick(['c1','b1'],r):pick(['c3','c1','bear'],r))-no,back=row((s,r)=>Lg(s)?'bear':s.tg<=2?'c4':pick(basic.filter(x=>x!=='pv'),r))-no,rnd=row((s,r)=>pick(basic.filter(x=>x!=='pv'&&x!=='gl62'),r))-no;
 ev('G.dd={dr:0};G.dseed=99;G.me=0;G.op=0');const sug=row((s,r,i)=>{ev('G.dd.dr='+i);return ev('ddSuggest('+JSON.stringify({down:s.down,togo:s.tg,sp:s.spot,n:s.n,clock:200})+')')})-no;
 console.log('     sensible '+good.toFixed(2)+', the suggestion every time '+sug.toFixed(2)+', at random '+rnd.toFixed(2)+', backwards '+back.toFixed(2)+' points a drive');
 ok(good<-.1&&good>-.35,'sensible calls help, not too much');ok(sug<=.05&&sug>good-.02,'the suggestion is sound, thinking is at least as good');ok(back>good+.15,'backwards is worse than sensible')}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);

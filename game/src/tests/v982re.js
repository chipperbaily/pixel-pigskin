// #982 a game closed while THEY KICK IT ONSIDE stands and opened again in a fresh page goes on the same. node v982re.js   (PP_INDEX = index.html under test)
const fs=require('fs'),path=require('path'),os=require('os');const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',TMP=path.join(os.tmpdir(),'v982re.html');
{const h=fs.readFileSync(IDX,'utf8'),a='const TO_SAVE=35;';if(h.split(a).length!==2){console.log('FAIL no TO_SAVE line');process.exit(1)}fs.writeFileSync(TMP,h.replace(a,a+'window.__ev=c=>eval(c);'))}
const make=require('./glenv.js');let bad=0;const ok=(c,m)=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+m)};
const seedRand=(w,s)=>{let k=s;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
function boot(seed){const E=make({index:TMP}),{pp,w}=E;seedRand(w,seed);pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);return E}
let n=0;
for(const rec of[1,0])for(const how of['drive','pick six']){const E=boot(11+n),{pp,w}=E,ev=w.__ev;w.__DRV=1;
 ev(`G.half=true;G.me=24;G.op=14;G.to={me:3,op:0};G.clock=${how==='drive'?40:20};G.first='opp';G.drv=1;G.dseed=${777+n*31};oppOnsideP=()=>${rec?1:0};`);
 const st0=ev('G.clock');
 if(how==='pick six')ev('pickSix(30)');else{let i=0;do{ev(`G.dseed=${1000+i};G.op=14;G.clock=26;G.to={me:3,op:0};G.mode='banner';oppPossession(70)`);i++}while(ev('G.op')<=14&&i<400)}
 let k=0;const on=()=>ev('G.bn&&/ONSIDE/.test(JSON.stringify(G.bn))')||false;while(!on()&&k++<4000&&ev('G.mode')!=='over'){if(ev('G.mode')==='toask')ev('toAnswer(false,25)');pp.update(.05)}
 if(!on()){console.log(how,rec,'no kick seen',ev('JSON.stringify([G.mode,G.me,G.op,G.clock,G.bn&&G.bn])').slice(0,300));bad++;continue}
 const key=Object.keys(w.localStorage).filter(k=>/^pixelPigskin/.test(k)),dump={};for(const k of key)dump[k]=w.localStorage.getItem(k);
 const a=ev('JSON.stringify({me:G.me,op:G.op,clock:+G.clock.toFixed(2),to:G.to,pend:JSON.parse(localStorage.getItem(GSK+S.id)).g.pend})');
 /* closed here; opened fresh: same storage, another page */
 const go=X=>{let j=0;const sc=[X.ev('G.me'),X.ev('G.op')];const who=X.ev('G.mode');return{who}};
 const F=make({index:TMP,ls:dump,storage:dump}),fe=F.w.__ev;F.w.__DRV=1;for(const k in dump)F.w.localStorage.setItem(k,dump[k]);
 const id=ev('S.id');fe(`S=JSON.parse(${JSON.stringify(ev('JSON.stringify(S)'))})`);const line=fe('gsLine(gsRead())');let seen=0;fe('{const f=oppKickoff;oppKickoff=t=>{window.__ko=(window.__ko||0)+1;return f(t)}}');fe('{const f=oppDrive;oppDrive=(s,c)=>{let r=drvRng();window.__c=JSON.stringify([drvCtx(s,c),G.dseed,G.ost.dr,[r(),r()],COACH,S.diff]);return f(s,c)}}');F.pp.gsResume();
 const b=fe('JSON.stringify({me:G.me,op:G.op,clock:+G.clock.toFixed(2),to:G.to})'),A=JSON.parse(a),B=JSON.parse(b);
 /* go on in both */
 const run=(q,P)=>{let j=0;while(j++<4000&&!['presnap','over'].includes(q('G.mode'))){if(q('G.mode')==='toask')q('toAnswer(false,25)');P.update(.05)}return q('JSON.stringify([G.mode,G.poss,Math.round(G.los),G.me,G.op,+G.clock.toFixed(1)])')};
 ev('{const f=oppDrive;oppDrive=(s,c)=>{let r=drvRng();window.__c=JSON.stringify([drvCtx(s,c),G.dseed,G.ost.dr,[r(),r()],COACH,S.diff]);return f(s,c)}}');
 const ra=run(ev,pp),rb=run(fe,F.pp);
if(ra!==rb)console.log('A',ev('window.__c'),'\nB',fe('window.__c'));
 ok(ra===rb&&A.pend.k===(rec?'opp':'me')&&A.pend.x===(rec?46:54),how+', '+(rec?'he gets it back':'I recover')+': '+a+' | '+line+' | goes on '+ra+' | reopened '+rb);n++}
console.log(bad?'FAILURES '+bad:'ALL OK');process.exit(bad?1:0);

/* v5.81 (#492, Gameplay) THE LEVEL A GRIDIRON PLAY IS PLAYED AT, IN A LEAGUE. Node only, about 1 min.
   node v581lv.js <built engine.js> <pack engine.js>
   engine.js has tu.js's ezDrop as a stand-in (always 0), so the test puts tu.js's own rule back (one level lower, two at 5 and below, when G.ez).
   1 an exhibition (PLAY NOW / QUICK PLAY) sends S.diff exactly as before, at levels 1, 5 and 10;
   2 the first league game (G.ez, as tu.js fgStart sets it) sends PIXEL's own lower level: 5 -> 3, 8 -> 7, 1 -> 1; the next league game the saved level;
   3 HELP FOR A WEAK TEAM: on GRIDIRON their drives still go through upShift (simOpp / lg-drive's tilt), and a weak team (relief) gives up fewer points than a strong one. */
const fs=require('fs'),path=require('path');const[,,PHONE,PACK]=process.argv;const P0=require(path.resolve(PACK));
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const mem={};globalThis.localStorage={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]},key:i=>Object.keys(mem)[i]||null,get length(){return Object.keys(mem).length},clear(){}};
Object.assign(globalThis,{lgPoTie:(a,b)=>a===b?{me:true}:null,crGame:()=>({cr:0}),glList:()=>[],glAdd(){},sqNote(){},bxAdd(){},bxBuild:()=>null,crWhy:()=>null,sqKick(){},awPog:()=>null,awNoteGame(){},lgUni:()=>null});
let SRC=fs.readFileSync(PHONE,'utf8');if(!SRC.includes('ezDrop=()=>0')){console.log('FAIL the stand-in ezDrop was not found');process.exit(1)}
SRC=SRC.replace('ezDrop=()=>0',"ezDrop=()=>{if(!G||!G.ez)return 0;const d=Math.round(S&&S.diff||5);return d<=5?2:1}")
 .replace('function upShift(){','function upShift(){root.__us=(root.__us|0)+1;if(root.__tp!=null){const t=root.__tp;return t>=0?Math.min(UPCAP,UPSHIFT*t/100):Math.max(RELIEF_CAP,RELIEF_SLOPE*t/100)}')
 .replace('root.PPENGINE={','root.__lg={PEN,G:()=>G,S:()=>S,nf:()=>{newFranchise("LEAGUE",0);S.dcall="KEEP"},start:(eng,ez)=>{EXH=null;startGame();if(eng)G.eng=eng;if(ez)G.ez=1;return G},setG:f=>f(G,S)};root.PPENGINE={');
function boot(seed,tp){for(const k in mem)delete mem[k];const kp={lv:[]};const P=Object.create(P0);P.play=function(su,o){if(su&&su.moment)kp.lv.push(su.moment.level);return P0.play(su,o)};globalThis.PPNEW=P;
 const M=Object.create(Math);let s=seed;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={__tp:tp==null?null:tp};const errs=[];
 new Function('Math','console','globalThis',SRC)(M,{log(){},warn(){},error(e){errs.push(String(e&&e.message||e))}},g);return{L:g.__lg,E:g.PPENGINE,M,kp,errs,g}}
const RI={WR1:0,WR2:1,WR3:2,RB:3,TE:4};
function thr(E,X,g){const st=X.PEN.p.state;let b=null,bd=-1;for(const r of st.players)if(r.side==='off'&&RI[r.role]!==undefined&&r.rtype&&r.rtype!=='BLOCK'){let d=99;for(const q of st.players)if(q.side==='def')d=Math.min(d,Math.hypot(q.x-r.x,q.y-r.y));const sc=d+(r.x-st.los||0)*.05;if(sc>bd){bd=sc;b=r}}if(b)E.INP.throw(g.recs[RI[b.role]])}
function play(B,max){const{E,M,L}=B;let n=0;while(E.G().mode!=='over'&&n++<(max||160000)){const g=E.G();const nw=g.eng==='new'&&g.mode==='live'&&L.PEN.p&&!L.PEN.cl;if(nw){const st=L.PEN.p.state;if(st.phase==='live'&&st.ball&&st.ball.state==='held'&&st.t>1.6)thr(E,L,g)}if(!nw)E.bot(M.random);E.step(.033)}return E.G().mode}
const uniq=a=>[...new Set(a)].join(',');
/* 1 exhibitions */
for(const lv of[1,5,10]){const B=boot(11+lv);B.E.newGame({eng:'new'});B.L.setG((G,S)=>{S.diff=lv});play(B,2500);ok(B.kp.lv.length>0&&B.kp.lv.every(x=>x===lv),'1 an exhibition at level '+lv+' sends level '+uniq(B.kp.lv)+' ('+B.kp.lv.length+' plays)')}
/* 2 the first league game, then the next */
for(const[lv,want]of[[5,3],[8,7],[1,1]]){const B=boot(101+lv);B.L.nf();B.L.setG((G,S)=>{S.diff=lv});B.L.start('new',true);play(B,2500);
 ok(B.kp.lv.length>0&&B.kp.lv.every(x=>x===want),'2 the first league game at level '+lv+' sends level '+uniq(B.kp.lv)+' (PIXEL plays it at '+want+')');
 play(B);B.kp.lv.length=0;B.L.start('new',false);play(B,2500);ok(B.kp.lv.length>0&&B.kp.lv.every(x=>x===lv),'2 the next league game at level '+lv+' sends the saved level ('+uniq(B.kp.lv)+')')}
/* 3 help for a weak team: their drives on GRIDIRON */
{const pts={};for(const tp of[100,-100]){let op=0,us=0,n=0;for(let i=0;i<6;i++){const B=boot(5001+i*7919,tp);B.L.nf();B.L.start('new',false);const r=play(B);if(r==='over'){op+=B.E.G().op;n++}us+=B.g.__us|0}pts[tp]={op:op/Math.max(1,n),us,n}}
 ok(pts[100].us>0&&pts[-100].us>0,'3 on GRIDIRON their drives go through upShift ('+pts[100].us+' and '+pts[-100].us+' calls)');
 ok(pts[-100].op<pts[100].op,'3 a weak team (relief, -3 levels) gives up fewer points than a strong one (+4.5): '+pts[-100].op.toFixed(1)+' against '+pts[100].op.toFixed(1)+' a game ('+pts[-100].n+' and '+pts[100].n+' games)')}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);

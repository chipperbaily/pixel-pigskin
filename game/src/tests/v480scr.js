/* Gameplay #180 (Bots): the RB check-release never runs on the 5 screen plays (play.scr, pd.js; libv 15 puts scr:1 on books' copies, edited or not). usage: node v480scr.js [engine.js] */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8').replace(/const PX_OUT=new Map\(Object\.entries\(\{[^}]*\}\)\)/,'const PX_OUT=new Map()').replace('root.PPENGINE={','root.__y={fixPlays,G:()=>G,S:()=>S,NFLC,SCR_PLAYS};root.PPENGINE={');
function load(seed){const M=Object.create(Math);let s=seed||3;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);return g}
function snapVs(def,play,seed,edit){const g=load(seed||5),E=g.PPENGINE,H=E.hooks;E.newGame({});const G=E.G(),S=E.S();if(edit)edit(S);H.setDef(def);let k=0;while(!(G.mode==='presnap'&&G.poss==='me')&&k++<20000){E.bot(()=>.5);E.step(.033)}
 S.call=S.plays.findIndex(p=>p.name===play);H.applyCall();const r0=G.recs[3].route;E.INP.snap('pass');return{G,r0,rb:G.recs[3]}}
const SCR=['BUBBLE SCREEN','BUNCH SCREEN','2TE RB SCREEN','SPLIT SCREEN','WIDE SWING'];
{const g=load(3),Y=g.__y;ok(SCR.every(n=>{const p=Y.NFLC.find(q=>q.name===n);return p&&p.scr===1})&&Y.NFLC.filter(p=>p.scr).length===5,'library: the 5 screens (and only they) carry scr:1')}
for(const d of['c0','b1']){const a=snapVs(d,'2TE RB SCREEN');ok(a.rb.route===a.r0&&!a.rb.crel,d+', 2TE RB SCREEN: the RB runs his '+a.r0+' (no check-release)')}
{const a=snapVs('c0','SPLIT SCREEN');ok(a.rb.route===a.r0&&!a.rb.crel,'c0, SPLIT SCREEN: the RB runs his '+a.r0)}
{const a=snapVs('c0','SLANTS');ok(a.rb.route==='block'&&a.rb.crel===1,'c0, SLANTS: the check-release still keeps the RB in')}
{const a=snapVs('c0','2TE RB SCREEN',5,S=>{const p=S.plays.find(q=>q.name==='2TE RB SCREEN');p.p[0].d=9});ok(a.rb.route===a.r0&&!a.rb.crel,'an edited 2TE RB SCREEN keeps the flag (no check-release)')}
{const g=load(3),E=g.PPENGINE,Y=g.__y;E.newGame({});const S=Y.S();S.plays.forEach(p=>{if(SCR.includes(p.name))delete p.scr});const ed=S.plays.find(p=>p.name==='WIDE SWING');if(ed)ed.p[0].d=15;S.libv=14;Y.fixPlays();
 ok(S.libv>=15&&S.plays.filter(p=>SCR.includes(p.name)).every(p=>p.scr===1)&&S.plays.filter(p=>p.scr).length===S.plays.filter(p=>SCR.includes(p.name)).length,'libv 15: a v4.79 book gets scr:1 on its screens, edited ones too, and nowhere else')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);

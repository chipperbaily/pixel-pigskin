/* Gameplay #162 (automatic RB check-release) + #161 (SMASH / STICK cards, EMPTY SPACING hitch-and-go, libv 14). usage: node v462rb.js [engine.js]
   (1) vs a blitz with an LB/DB rushing (0 BLITZ), a pass snap keeps the RB in (route 'block', counted by protBl); vs a 4-man zone (COVER 3) he runs his route; a draw / screen / run never changes;
   (2) the cards: SMASH / SPREAD SPOT / TRIPS SNAG words, EMPTY SPACING's outside hitches are stgo; (3) libv 14: a book with the v4.61 library copies gets the new ones, an edited copy stays;
   (4) a seeded game runs to a final, inv.js rules hold on 6 games. */
const fs=require('fs'),path=require('path');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8').replace(/const PX_OUT=new Map\(Object\.entries\(\{[^}]*\}\)\)/,'const PX_OUT=new Map()').replace('root.PPENGINE={','root.__y={fixPlays,G:()=>G,S:()=>S,OLD14,NFLC};root.PPENGINE={');
function load(seed){const M=Object.create(Math);let s=seed||3;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);return g}
function snapVs(def,play,kind,seed){const g=load(seed||5),E=g.PPENGINE,H=E.hooks;E.newGame({});const G=E.G(),S=E.S();H.setDef(def);let k=0;while(!(G.mode==='presnap'&&G.poss==='me')&&k++<20000){E.bot(()=>.5);E.step(.033)}
 S.call=S.plays.findIndex(p=>p.name===play);H.applyCall();const r0=G.recs[3].route;E.INP.snap(kind||'pass');return{G,r0,rb:G.recs[3]}}
{const a=snapVs('c0','SLANTS');ok(a.rb.route==='block'&&a.rb.crel===1&&a.G.rush.some(d=>!a.G.dl.includes(d)),'0 BLITZ, SLANTS: an LB/DB rushes, the RB stays in to block (his route was '+a.r0+')')}
{const a=snapVs('c3','SLANTS');ok(a.rb.route===a.r0&&!a.rb.crel,'COVER 3 (four rushers, all linemen): the RB runs his '+a.r0)}
{const a=snapVs('c0','SLANTS','run');ok(!a.rb.crel,'0 BLITZ, a handoff: no check-release')}
{const g=load(5),E=g.PPENGINE;E.newGame({});const S=E.S(),scr=S.plays.find(p=>p.p&&p.p[3]&&p.p[3].t==='screen');if(scr){const a=snapVs('c0',scr.name);ok(a.rb.route==='screen'&&!a.rb.crel,'0 BLITZ, '+scr.name+': the RB screen is never kept in')}else ok(true,'(no RB screen play in the starting book)')}
{const g=load(3),Y=g.__y,L=Y.NFLC,f=n=>L.find(p=>p.name===n);
 ok(f('SMASH').ds==='Corner + hitch: beats man coverage.'&&f('SPREAD SPOT').ds==='Corners + hitches: beats man and the blitz.'&&f('TRIPS SNAG').ds==='Quick snag triangle: beats Cover 3.','the SMASH / SPREAD SPOT / TRIPS SNAG cards say what they beat');
 const es=f('EMPTY SPACING').p;ok(es[0].t==='stgo'&&es[1].t==='stgo'&&es[2].t==='curl'&&es[3].t==='opt'&&es[4].t==='curl','EMPTY SPACING: the two outside hitches are hitch-and-go; the rest unchanged')}
{const g=load(3),E=g.PPENGINE,Y=g.__y;E.newGame({});const S=Y.S();const old=JSON.parse(JSON.stringify(Y.OLD14));const ed=JSON.parse(JSON.stringify(old.find(p=>p.name==='EMPTY SPACING')));ed.p[0].d=7;
 S.plays=S.plays.filter(p=>!Y.OLD14.some(o=>o.name===p.name));S.plays.push(...old.filter(p=>p.name!=='EMPTY SPACING'),ed);S.libv=13;
 try{Y.fixPlays()}catch(e){}const f=n=>S.plays.find(p=>p.name===n);
 ok(S.libv>=14&&f('SMASH').ds.includes('man')&&f('TRIPS SNAG').ds.includes('Cover 3')&&f('SPREAD SPOT').ds.includes('blitz'),'libv 14: a book with the v4.61 SMASH / SPREAD SPOT / TRIPS SNAG gets the new cards (libv '+S.libv+')');
 ok(f('EMPTY SPACING').p[0].t==='hitch'&&f('EMPTY SPACING').p[0].d===7,'libv 14: an edited EMPTY SPACING stays as the player made it')}
{const g=load(3),E=g.PPENGINE;E.newGame({});E.G().rs=8;let n=0;while(E.G().mode!=='over'&&n++<40000){E.bot(()=>.4);E.step(.033)}ok(E.G().mode==='over','a seeded game runs to a final ('+E.G().me+'-'+E.G().op+')')}
{const P=[path.join(__dirname,'inv.js'),'/home/claude/pp/tests2/inv.js'].find(p=>fs.existsSync(p));if(P){const INV=require(P);let bad=0;for(let s=1;s<=6;s++){const A=INV.load(NEW,s*31);const r=INV.play(A.E,A.X,A.ENG,A.M,{mash:s%2===0,label:'g'+s});if(r.bad.length)bad++}ok(bad===0,'inv.js: every rule held on 6 games')}}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)

/* Gameplay #50 DEFENSIVE PERSONALITIES. usage: node v412ds.js <new engine.js> <v4.09 engine.js>
   checks: (1) with PERSONALITY off (and #49 / #52 off) a seeded game repeats exactly (the v4.09 pin was retired in v4.33); (2) league teams get all six styles in about even shares, stable per team;
   (3) each style's calls on a neutral down are near 70% its weights + 30% the normal pick; disguise and cheats scale; (4) the scouting line names plays from the book;
   (5) the coach-note line on attacking the style; (6) not in DEFENSE ONLY. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/home/claude/w/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(txt){const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',txt)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE;E.g=g;return E}
function game(E,seed,dfo){E.newGame({dfo:!!dfo});E.G().rs=seed;let n=0,rnd=(()=>{let s=seed;return()=>{s=(s*48271)%2147483647;return s/2147483647}})();
 while(E.G().mode!=='over'&&n++<40000){E.bot(rnd);E.step(.033)}const G=E.G();return [G.me,G.op,n,G.st.comp,G.st.att,G.st.pyd].join(',')}
const T0=fs.readFileSync(NEW,'utf8').replace('const o={on:1,','const o={on:0,')/* #984: this suite tells of the brain before; PIQ.on=0 */;   /* v4.33: no old engine needed any more */
const T=T0.replace("let PERSONALITY=true;","let PERSONALITY=true;globalThis.__ds=()=>({dsStyleOf,dsGame,dsScout,dsBeats,coachNote,pickDef,dDisg,DS_STY,DS_KEYS,setP:v=>{PERSONALITY=v},G,S,chPick,CHEAT_P});");
const off=T0.replace("let PERSONALITY=true;","let PERSONALITY=false;").replace("let TELL_ON=true,HT_ON=true;","let TELL_ON=false,HT_ON=false;").replace("let ROB_ON=['lurk','c3','2mrat'],ROT_TRIPS=5;","let ROB_ON=[],ROT_TRIPS=0;");
for(const sd of [20261211,777]){const a=game(load(off),sd),b=game(load(off),sd);ok(a===b,'all off: seed '+sd+' : the same seed twice gives the same game ('+a+') (v4.33: the pin to v4.09 is retired; v4.29 moved the line)')}
{const a=game(load(off),4242,true),b=game(load(off),4242,true);ok(a===b,'all off: DEFENSE ONLY : the same seed twice gives the same game ('+a+') (v4.33: the pin to v4.09 is retired; v4.29 moved the line)')}
const E=load(T);E.newGame({});let g=0;const G=E.G();while(G.mode!=='presnap'&&g++<3000){E.bot(()=>.5);E.step(.033)}const X=E.g.__ds();
/* (2) league shares */
{const c={};const names=['RAVENS','BEARS','LIONS','HAWKS','EAGLES','WOLVES','STORM','KNIGHTS','TITANS','PIRATES','COLTS','BULLS','JETS','SHARKS','COUGARS','RAMS','OWLS','FOXES','BISON','VIPERS','RAIDERS','CHARGERS','MUSTANGS','PANTHERS'];
 for(let i=0;i<240;i++){const k=X.dsStyleOf({id:'t'+i,name:names[i%names.length]});c[k]=(c[k]||0)+1}const v=X.DS_KEYS.map(k=>c[k]||0);
 ok(v.every(n=>n>=25&&n<=55),'240 league teams: '+X.DS_KEYS.map((k,i)=>k+' '+v[i]).join(', ')+' (40 each)');
 ok(X.dsStyleOf({id:'t7'})===X.dsStyleOf({id:'t7',name:'X'})&&X.dsStyleOf({dsty:'man'})==='man','stable per team id; a saved style wins')}
/* (3) the mix on 1st & 10 at midfield, no read */
const card=d=>d.card||d.id,N=4000;
function mix(key,on){X.setP(on);G.dsty=key;G.tnO={};G.down=1;G.los=50;G.fd=60;G.clock=G.qLen*3;G.me=G.op=7;const c={};for(let i=0;i<N;i++){const d=X.pickDef();c[card(d)]=(c[card(d)]||0)+1}for(const k in c)c[k]/=N;return c}
const base=mix('bal',false);
for(const key of X.DS_KEYS){const st=X.DS_STY[key],m=mix(key,true);let t=0;for(const id in st.w)t+=st.w[id];let worst=0,wid='';
 for(const id of new Set([...Object.keys(st.w),...Object.keys(base)])){const exp=.7*((st.w[id]||0)/t)+.3*(base[id]||0),d=Math.abs((m[id]||0)-exp);if(d>worst){worst=d;wid=id}}
 ok(worst<.04,key+': calls within '+(worst*100).toFixed(1)+' points of 70/30 (worst '+wid+'), top: '+Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,3).map(([k,v])=>k+' '+Math.round(v*100)+'%').join(' '))}
X.setP(true);G.dsty='disg';const dg=X.dDisg();G.dsty='man';const dm=X.dDisg();G.dsty='bal';const db=X.dDisg();ok(dg>db&&dm<db,'disguise: DISGUISE-HEAVY '+Math.round(dg*100)+'%, BALANCED '+Math.round(db*100)+'%, MAN PRESS '+Math.round(dm*100)+'%');
/* cheats: count over many snap set-ups */
function cheats(key){G.dsty=key;G.look=G.def;let n=0,L=0;for(let i=0;i<3000;i++){G.def=X.pickDef();G.look=G.def;X.chPick();if(G.chk){n++;if(G.chk==='L')L++}}return[n,L]}
{const b=cheats('blitz'),d=cheats('disg'),r=cheats('run'),m=cheats('bal');ok(b[0]>m[0]&&d[0]<m[0],'cheats a snap: BLITZ-HAPPY '+b[0]+', BALANCED '+m[0]+', DISGUISE-HEAVY '+d[0]);ok(r[1]/r[0]>m[1]/Math.max(1,m[0])+.15,'LB CROWD share: RUN-STOPPER '+Math.round(100*r[1]/r[0])+'%, BALANCED '+Math.round(100*m[1]/Math.max(1,m[0]))+'%')}
/* (4) scouting */
{const book=E.hooks.pbList();const s=X.dsScout('blitz',book,'Ravens');ok(s&&/^SCOUTING: RAVENS · BLITZ-HAPPY\. /.test(s.text)&&s.plays.length>=2,s&&s.text);
 const s2=X.dsScout('man',[],'Ravens');ok(s2&&/hurt them\.$/.test(s2.text),'no plays in the book: '+(s2&&s2.text));
 for(const k of X.DS_KEYS){const q=X.dsScout(k,book,'X');if(q.text.length>170)ok(false,'line too long: '+q.text)}}
/* (5) the coach note */
{G.dsty='blitz';const L=[];for(let i=0;i<30;i++)L.push({s:'o',t:'SHORT',f:i<10?'BLITZ':'ZONE',sits:['1'],los:50,pn:i<3?'COMEBACKS':'MESH',y:i<3?15:4,k:''});G.cnL=L;const n=X.coachNote(G,true);
 ok(n&&n.f.some(f=>f.key==='DS'),'coach note: '+(n&&n.f.map(f=>f.text).join(' | ')))}
/* (6) DEFENSE ONLY: no style */
{const E2=load(T);E2.newGame({dfo:true});const X2=E2.g.__ds();ok(X2.dsGame()===null,'DEFENSE ONLY: no style')}
/* a played exhibition keeps one style all game */
{const E3=load(T);let seen=new Set();E3.newGame({});E3.G().rs=9;let n=0;const r=()=>.4;while(E3.G().mode!=='over'&&n++<40000){E3.bot(r);E3.step(.033);if(E3.G().dsty)seen.add(E3.G().dsty)}ok(seen.size===1,'an exhibition plays one style all game: '+[...seen])}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)

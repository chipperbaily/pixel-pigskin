/* Gameplay #73 (balance check v4.24): tell walk-up pile-ups and FIRE X drops. usage: node v425fix.js <new engine.js> [<v4.24 engine.js>]
   checks: (1) lurk / 2mrat / c6hash with tells: nobody within 1.5 yd of the walked-up defender (or the clue safety) at the snap set-up, over many line-ups and hashes;
   (2) FIRE X drop zones: the drop end d6 dy-7 w7, the Sam d7 dy+3 w7, the nickel d6 dy+12 w7; (3) with TELL_ON=false a seeded game repeats exactly (the v4.24 pin was retired in v4.35). */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/tmp/eng424.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(txt){const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',txt)(M,{log(){},warn(){},error(){}},g);return g.PPENGINE}
function piles(txt){const E=load(txt.replace("let PERSONALITY=true;","let PERSONALITY=false;")),H=E.hooks;E.newGame({});const G=E.G(),S=E.S();S.dfx='advanced';S.diff=1;let k=0;while(G.mode!=='presnap'&&k++<3000){E.bot(()=>.5);E.step(.033)}
 const L=H.pbList();let n=0,tl=0,bad=0;
 for(let rep=0;rep<12;rep++)for(const id of ['lurk','2mrat','c6hash'])for(let oi=0;oi<L.length;oi+=3)for(const bd of[-6,0,6]){if(L[oi].run)continue;H.setDef(id);S.call=oi;G.bd=bd;G.rs=(rep*7919+oi*31+bd+1000)|0;H.formation();n++;
  const D=[...G.dl,...G.lb,...G.db];if(G.tlD){tl++;for(const e of D)if(e!==G.tlD&&Math.hypot(e.x-G.tlD.x,e.y-G.tlD.y)<1.5)bad++}}
 return{n,tl,bad}}
const T=fs.readFileSync(NEW,'utf8');
const a=piles(T);ok(a.tl>30&&a.bad===0,'lurk / 2mrat / c6hash at L1: '+a.tl+' walk-ups in '+a.n+' line-ups, '+a.bad+' teammates within 1.5 yd');
if(fs.existsSync(OLD)){const b=piles(fs.readFileSync(OLD,'utf8'));console.log('     (v4.24: '+b.bad+' within 1.5 yd in '+b.tl+' walk-ups)')}
{const want=['DL x1.3 dy-7.2 : zone d6 dy-7 w7','LB x4.5 dy+6 : zone d7 dy+3 w7','DB x6 dy+12 : zone d6 dy+12 w7'];const i=T.indexOf('### firex'),blk=JSON.parse('"'+T.slice(i,T.indexOf('###',i+5))+'"');ok(want.every(w=>blk.includes(w)),'FIRE X: the drop end d6 dy-7 w7, the Sam d7 dy+3 w7, the nickel d6 dy+12 w7')}
if(fs.existsSync(OLD)){const off=t=>t.replace("let TELL_ON=true,HT_ON=true;","let TELL_ON=false,HT_ON=true;");
 const g=(txt,sd)=>{const E=load(txt);E.newGame({});E.G().rs=sd;let n=0,r=(()=>{let s=sd;return()=>{s=(s*48271)%2147483647;return s/2147483647}})();while(E.G().mode!=='over'&&n++<40000){E.bot(r);E.step(.033)}const G=E.G();return [G.me,G.op,n,G.st.comp,G.st.att].join(',')};
 const x=g(off(T),20261213),y=g(off(T),20261213);ok(x===y,'TELL_ON off: the same seed twice gives the same game ('+x+') (v4.35: the pin to v4.24 is retired; the line moved in v4.29)')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)

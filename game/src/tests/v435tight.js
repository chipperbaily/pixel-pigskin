/* Gameplay #88 + #89 (Bots): the tight line's rush clock and inside runs. usage: node v435tight.js <new engine.js>
   checks: RSH.trav .60, RBK.inR 0.93, DL_K .70; the COVER 3 front at 0.70 of its old spots; the run gaps (tap-the-gap rings) unchanged at +-0.875 / +-2.625; a seeded game runs to a final. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const T=fs.readFileSync(NEW,'utf8').replace("let PERSONALITY=true;","let PERSONALITY=false;globalThis.__x=()=>({RSH,RBK,DL_K,OL_K,runGaps});");
function load(){const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',T)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE;E.g=g;return E}
const E=load(),X=E.g.__x();ok(X.RSH.trav===.6&&X.RBK.inR===.93&&X.DL_K===.7,'RSH.trav '+X.RSH.trav+', RBK.inR '+X.RBK.inR+', DL_K '+X.DL_K+' (OL_K '+X.OL_K.toFixed(3)+')');
E.newGame({});const G=E.G(),S=E.S(),H=E.hooks;let k=0;while(G.mode!=='presnap'&&k++<3000){E.bot(()=>.5);E.step(.033)}
G.bd=0;H.setDef('c3');H.formation();const dl=G.dl.map(d=>+(d.y-20).toFixed(2)).sort((a,b)=>a-b);ok(dl.join()==='-5.6,-1.4,1.4,5.6','COVER 3 front: '+dl.join(', ')+' (old -8 / -2 / 2 / 8 x 0.70)');
{const i=H.pbList().findIndex(q=>q.name==='DIVE');S.call=i;H.applyCall();const gs=X.runGaps().map(g=>+(g.y-20).toFixed(3));ok(gs.join()==='-2.625,-0.875,0.875,2.625','the run gaps are unchanged: '+gs.join(', '))}
{const E2=load();E2.newGame({});E2.G().rs=5;let n=0;while(E2.G().mode!=='over'&&n++<40000){E2.bot(()=>.4);E2.step(.033)}ok(E2.G().mode==='over','a seeded game runs to a final ('+E2.G().me+'-'+E2.G().op+')')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)

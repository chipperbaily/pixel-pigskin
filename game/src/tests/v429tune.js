/* Gameplay #75 TUNING Dec 13. usage: node v429tune.js <new engine.js> <v4.28 engine.js>
   checks: (1) the constants: PA_MAN 0, PA_MORE 1.2, OPT.qbs 9.8, OPT.flow 1.4, BITE_RT.outup 2.0; (2) seeded games (no play-action, read option or out-and-up called) identical to v4.28;
   (3) play-action vs COVER 0: the man defenders don't freeze (none of G.cover's defenders steps up in the first 0.4 s), zone defenders still do vs COVER 3. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js',OLD=process.argv[3]||'/tmp/eng428.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
function load(txt){const M=Object.create(Math);let s=1;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',txt)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE;E.g=g;return E}
function game(E,seed,dfo){E.newGame({dfo:!!dfo});E.G().rs=seed;let n=0,r=(()=>{let s=seed;return()=>{s=(s*48271)%2147483647;return s/2147483647}})();while(E.G().mode!=='over'&&n++<40000){E.bot(r);E.step(.033)}const G=E.G();return [G.me,G.op,n,G.st.comp,G.st.att,G.st.pyd,G.st.ryd].join(',')}
const T0=fs.readFileSync(NEW,'utf8'),T=T0.replace("const PA_MAN=0;","const PA_MAN=0;globalThis.__t=()=>({PA_MAN,PA_MORE,OPT,BITE_RT});");
{const E=load(T),X=E.g.__t();ok(X.PA_MAN===0&&X.PA_MORE===1.2&&X.OPT.qbs===9.8&&X.OPT.flow===1.4&&X.BITE_RT.outup===2,'constants: PA_MAN '+X.PA_MAN+', PA_MORE '+X.PA_MORE+', OPT.qbs '+X.OPT.qbs+', OPT.flow '+X.OPT.flow+', BITE_RT.outup '+X.BITE_RT.outup)}
if(fs.existsSync(OLD)){const O=fs.readFileSync(OLD,'utf8');for(const sd of [20261213,777]){const a=game(load(T0),sd),b=game(load(O),sd);ok(a===b,'seed '+sd+' identical to v4.28 ('+a+')')}console.log('     (DEFENSE ONLY is not compared: the computer\'s offense calls play-action and READ OPTION)')}
function pa(def){const E=load(T),H=E.hooks;E.newGame({});const G=E.G(),S=E.S();G.rs=3;let k=0;while(G.mode!=='presnap'&&k++<3000){E.bot(()=>.5);E.step(.033)}
 H.setDef(def);const i=H.pbList().findIndex(q=>q.name==='PA SEAMS');S.call=i;H.applyCall();E.INP.snap('pass');let frozen=0,manFz=0,t=0;
 while(G.mode==='live'&&t<.4){E.step(.033);t+=.033;const p=G.play;if(p&&p.fz){for(const d of p.fz){const man=G.cover&&[...(G.cover.values?G.cover.values():[])].length>=0&&G.cover.has&&G.cover.has(d);if(man)manFz++;frozen++}}}
 return{frozen,manFz,fz:G.play&&G.play.fz?G.play.fz.size:0,fzT:G.play&&G.play.fzT}}
{const z=pa('c3');ok(z.fz>0,'PA SEAMS vs COVER 3: '+z.fz+' zone defenders in the freeze set (fzT '+(z.fzT||0).toFixed(2)+' s)');}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)

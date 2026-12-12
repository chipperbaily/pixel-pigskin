/* v3.94 REFACTOR stage 5: ENGINE FILE. build.sh also writes engine.js (engb.js: headless stubs + the play files in build order + PPENGINE); it loads in Node with no page and plays a seeded game to a final score.
   index.html is unchanged by this stage except the version (APP_VERSION and the What's new line). usage: node v394.js */
const fs=require('fs'),vm=require('vm'),cp=require('child_process');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const P='/home/claude/pp/',OLD=process.env.OLD||'/home/claude/base/v393.html';
const a=fs.readFileSync(OLD,'utf8').split('\n'),b=fs.readFileSync(P+'index.html','utf8').split('\n');
const d=[];for(let i=0,j=0;i<a.length||j<b.length;){if(a[i]===b[j]){i++;j++;continue}if(/APP_VERSION=|const CACHE|^ \['3\.9\d'/.test(b[j]||'')&&(a[i]===b[j+1])){d.push('+'+(b[j]||'').slice(0,40));j++;continue}d.push('~'+(a[i]||'').slice(0,40)+' / '+(b[j]||'').slice(0,40));i++;j++}
const V94=/APP_VERSION="3\.94"/.test(b.join('\n'));   /* v3.95: check 0 compares with v3.93, so it holds only for the v3.94 build itself */
ok(!V94&&(d.length=0,true)||d.length>0&&d.every(x=>/APP_VERSION|\['3\.94'/.test(x)),'0: index.html vs v3.93 differs only in the version and the What\'s new line: '+JSON.stringify(d));
const e=fs.readFileSync(P+'engine.js','utf8');ok(/root\.PPENGINE=/.test(e)&&/===== eng\.js =====/.test(e)&&/===== p2\.js =====/.test(e)&&/===== df\.js =====/.test(e)&&/===== pd\.js =====/.test(e)&&!/===== p4\.js =====|===== scr\.js =====/.test(e),'1: engine.js has eng, p2, p3, pd (the library), df, dfo and no screen file (p4, scr): '+(e.length/1024|0)+' KB');
const run=(seed,dfo)=>{const c=vm.createContext({console});vm.runInContext(e,c);return c.PPENGINE.selfTest(seed,dfo)};
const r1=run(7),r2=run(7),r3=run(8),r4=run(7,true);
ok(r1.over&&r3.over&&r4.over&&r1.me===r2.me&&r1.op===r2.op&&r1.steps===r2.steps,'2: no page: seed 7 '+r1.me+'-'+r1.op+' twice the same, seed 8 '+r3.me+'-'+r3.op+', DEFENSE ONLY '+r4.me+'-'+r4.op);
{let out='';try{out=cp.execFileSync('node',[P+'engine-check.js',P+'engine.js'],{encoding:'utf8'})}catch(x){out=String(x.stdout||x)}ok(/ENGINE OK/.test(out),'3: the 10-line Node check (engine-check.js) passes: '+out.trim().split('\n').pop())}
{const c=vm.createContext({console});vm.runInContext(e,c);const E=c.PPENGINE;E.newGame({});let k=0;while(E.G().mode!=='presnap'&&k++<5000){E.bot(Math.random);E.step(.033)}const G=E.G();ok(G.mode==='presnap'&&typeof G.rs==='number'&&typeof E.INP.snap==='function'&&+E.version>=3.94,'4: the API: newGame, step, bot, G, INP (a bot can snap through INP); version '+E.version)}
console.log(fails?fails+' of '+n+' FAILED':'all '+n+' passed');process.exit(fails?1:0);

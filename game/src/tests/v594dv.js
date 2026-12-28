/* v5.93 (#588, Gameplay) THE DEFENSE CHANGES ITS STYLE BY DRIVE AND WHEN IT IS BEATEN; THE FIRST SUGGESTIONS DIFFER FROM GAME TO GAME. Node only, about 1 min. node v594dv.js <built engine.js> <pack engine.js>
   1 the first drive is the team's own style; later drives about half; every other style comes; 2 two first downs in one drive change it at once, one doesn't; 3 the same game gives the same styles again (also from a copy
   of the saved fields); 4 RANKED and the DAILY keep one style; DS_VARY=false too; G.dsty never changes; 5 one opponent's most used call falls; 6 the first suggestion is spread, the DAILY's isn't, and a game asks for the
   same plays when the sheet is drawn twice; 7 whole games run on both engines and the styles change in them. */
const fs=require('fs'),path=require('path');const PHONE=process.argv[2]||path.join(__dirname,'..','engine.js'),PACK=process.argv[3]||(()=>{const d=path.join(__dirname,'..','play3d');return path.join(d,(fs.readFileSync(path.join(d,'current.js'),'utf8').match(/pack:(\d+)/)||[])[1],'engine.js')})();let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const src=fs.readFileSync(PHONE,'utf8').replace('root.PPENGINE={','root.__ev=c=>eval(c);root.PPENGINE={');if(PACK)globalThis.PPNEW=require(path.resolve(PACK));
const boot=(seed,eng)=>{const M=Object.create(Math);let s=seed*7919+5;M.random=()=>{s=(s*48271)%2147483647;return(s-1)/2147483646};const g={};new Function('Math','console','globalThis',src)(M,{log(){},warn(){},error(){}},g);g.PPENGINE.newGame({eng:eng||null});g.M=M;return g};
const N=120,own=[0,0],all={};let moved=0,stay=0,same=0,copy=0,rk=0,dl=0,off=0,keep=0;
for(let i=0;i<N;i++){const g=boot(i+1),ev=g.__ev,k=ev('dsGame()'),run=()=>{const o=[];for(let d=0;d<7;d++){ev(`G.ost.dr=${d}`);o.push(ev('dsNow()'))}return o};
 ev('G.dsv=undefined;G.st.fdn=0');const a=run();if(a[0]===k)own[0]++;for(const x of a.slice(1)){if(x===k)own[1]++;all[x]=1}
 ev('G.dsv=undefined');if(run().join()===a.join())same++;
 const sv=ev('JSON.stringify([G.dsv,G.gsd])');ev(`{const z=${JSON.stringify(sv)},q=JSON.parse(z);G.dsv=q[0];G.gsd=q[1]}`);if(ev('dsNow()')===a[6])copy++;
 ev('G.st.fdn+=1');if(ev('dsNow()')===a[6])stay++;ev('G.st.fdn+=1');if(ev('dsNow()')!==a[6])moved++;if(ev('G.dsty')===k)keep++;
 ev('G.rk={r:500};G.dsv=undefined');if(run().every(x=>x===k))rk++;ev('G.rk=null;G.daily={c:{}}');if(run().every(x=>x===k))dl++;ev('G.daily=null;DS_VARY=false');if(run().every(x=>x===k))off++}
ok(own[0]===N,'1 the first drive is always their own style ('+own[0]+' of '+N+')');const sh=own[1]/N/6;ok(sh>.42&&sh<.58&&Object.keys(all).length===6,'1 later drives: their own '+Math.round(sh*100)+'%, all six styles come');
ok(stay===N&&moved===N,'2 one first down changes nothing ('+stay+'), two in a drive change the style ('+moved+' of '+N+')');ok(same===N&&copy===N,'3 the same game, the same styles; also from its saved fields');
ok(rk===N&&dl===N&&off===N&&keep===N,'4 RANKED, the DAILY and DS_VARY=false: one style all game; the team\'s own style stays on file');
{const gs=fs.readFileSync(path.join(__dirname,'..','gs.js'),'utf8');ok(/GS_PLAIN=\[[^\]]*'dsv'[^\]]*'gsd'|GS_PLAIN=\[[^\]]*'gsd'[^\]]*'dsv'/.test(gs),'3 both fields are saved with a game')}
{const m=v=>{let t=0,n=0;for(let i=0;i<60;i++){const g=boot(i+300),ev=g.__ev;ev(`S.diff=5;DS_VARY=${v}`);if(['bal','disg'].includes(ev('dsGame()')))continue;const c={};for(let q=0;q<36;q++){ev(`G.ost.dr=${q/6|0};G.los=${20+(q*13)%60};G.down=${1+q%3};G.fd=G.los+${[10,7,5][q%3]};formation()`);const d=ev('dfBasicId(G.def.id)');c[d]=(c[d]||0)+1}t+=Math.max(...Object.values(c))/36;n++}return t/n};
 const a=m(false),b=m(true);ok(b<a-.03,'5 one opponent\'s most used call: '+Math.round(a*100)+'% of snaps with one style, '+Math.round(b*100)+'% now')}
{const c={},d={};let tw=0;for(let i=0;i<N;i++){const g=boot(i+900),ev=g.__ev;ev('G.los=25;G.fd=35;G.down=1;G.poss="me";G.mode="presnap";G.clock=600');const f=()=>ev('sugTop3().map(c=>c.p.name).join("|")'),x=f();if(x===f())tw++;c[x.split('|')[0]]=(c[x.split('|')[0]]||0)+1;ev('G.daily={c:{}}');d[f()]=1}
 const k=Object.values(c);ok(k.length>=8&&Math.max(...k)<N*.3,'6 the first suggestion over '+N+' games: '+k.length+' plays, the most common '+Math.max(...k));ok(tw===N,'6 the sheet drawn twice shows the same three');ok(Object.keys(d).length===1,'6 the DAILY offers everybody the same')}
for(const eng of PACK?[null,'new']:[null]){let ch=0,games=0,err='';for(let i=0;i<4;i++){try{const g=boot(i+50,eng),E=g.PPENGINE,ev=g.__ev,seen=new Set();let n=0;while(E.G().mode!=='over'&&n++<60000){E.bot(g.M.random);E.step(.033);const v=E.G().dsv;if(v)seen.add(v.d+'.'+v.n+v.k)}if(E.G().mode==='over')games++;if(new Set([...seen].map(x=>x.replace(/^[\d.]+/,''))).size>1)ch++}catch(e){err=String(e).slice(0,120)}}
 ok(games===4&&ch>=3&&!err,'7 '+(eng?'GRIDIRON':'PIXEL')+': '+games+' whole games, more than one style in '+ch+(err?' '+err:''))}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);

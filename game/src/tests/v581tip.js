/* v5.81 (#498, Gameplay) GRIDIRON'S COACH TIP: "They're sending extra rushers!" Node only, about 1 min.
   node v581tip.js <built engine.js> <pack engine.js>
   CASUAL's first-time tips on (styShows('firstTips')), 8 games each, the once-a-phone key cleared after each tip so every chance is seen:
   1 GRIDIRON shows the tip at the line-up on every real extra-rusher read (G.tl 'T', real) with a quick throw or a screen called (#892), on none of the others, and never on a bluff or a plain call;
   2 left alone, GRIDIRON shows it once (its own key holds within a game; Node gives each game a fresh engine, so across games it is the phone's storage);
   3 PIXEL still shows its walk-up tip (unchanged; pe-same checks the rest). */
const fs=require('fs');const[,,PHONE,PACK]=process.argv;const P0=require(require('path').resolve(PACK));
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const mem={};globalThis.localStorage={getItem:k=>k in mem?mem[k]:null,setItem:(k,v)=>{mem[k]=String(v)},removeItem:k=>{delete mem[k]},key:()=>null,length:0};
const SRC=fs.readFileSync(PHONE,'utf8').replace('styShows=f=>{','styShows=f=>{if(f==="firstTips")return true;')
 .replace('root.PPENGINE={','root.__t={G:()=>G,kind:()=>{const p=callPlay()||G.cpt;return p?p.run?"RUN":playType(p):""},clr:()=>{lsDel("pixelPigskin.telltip");lsDel("pixelPigskin.telltipS")}};root.PPENGINE={');
function run(eng,clear,games){const r={tips:0,real:0,tipReal:0,tipOther:0,maxGame:0,wait:0,bad:0};for(const k in mem)delete mem[k];
 for(let sd=1;sd<=games;sd++){if(clear)for(const k in mem)delete mem[k];globalThis.PPNEW=P0;const M=Object.create(Math);let s=sd*4441;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};
  new Function('Math','console','globalThis',SRC)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE,X=g.__t;E.newGame({eng:eng==='new'?'new':null});let n=0,pm=null,tg=0;
  while(E.G().mode!=='over'&&n++<60000){const G=E.G();if(G.mode==='presnap'&&pm!=='presnap'&&G.poss==='me'){const T=G.tl,real=!!(T&&T.k==='T'&&T.real);if(real&&['QUICK','SCREEN'].includes(X.kind()))r.real++;else if(real)r.wait++;
     if(G.hotMsg&&typeof G.tipTxt==='string'&&/extra rushers/i.test(G.tipTxt)){r.tips++;tg++;if(!['QUICK','SCREEN'].includes(X.kind()))r.bad++;r.maxGame=Math.max(r.maxGame,tg);if(real)r.tipReal++;else r.tipOther++;G.hotMsg=0;G.tipTxt=null;if(clear)X.clr()}}
   pm=G.mode;E.bot(M.random);E.step(.033)}}return r}
const a=run('new',true,24);ok(a.real>5&&a.tipReal===a.real&&a.tipOther===0&&!a.bad&&a.wait>5,'1 GRIDIRON: the tip on '+a.tipReal+' of '+a.real+' real extra-rusher reads with a quick throw or a screen called, it waits at '+a.wait+' others, '+a.tipOther+' at other line-ups');
const b=run('new',false,24);ok(b.maxGame===1,'2 GRIDIRON, left alone: at most once (the key holds; '+b.tips+' games of 24 showed it, each a fresh engine here)');
const c=run('classic',true,16);ok(c.tips>0&&!c.bad,'3 PIXEL still shows its walk-up tip ('+c.tips+' times with the key cleared, '+c.bad+' over a run or a deeper throw)');
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);

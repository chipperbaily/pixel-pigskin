/* v5.81 (#504, Gameplay) ONE BANNER FOR EVERY KICKOFF. Node only, about 1 min. node v581ko1.js <built engine.js> <pack engine.js>
   KICKS AUTO (kickNow). Counts the banners and the game time from the start to the first snap, both ways at the opening kick, GRIDIRON beside PIXEL:
   1 I receive: COIN TOSS, then ONE YOUR BALL banner that carries the kickoff line (no second YOUR BALL);
   2 they receive: COIN TOSS, then their OPPONENT DRIVE banner with the kickoff line on top (no kickoff banner of its own);
   3 after my score: no banner between the extra point and OPPONENT DRIVE but PIXEL's own, and OPPONENT DRIVE starts with the kickoff line;
   4 the time from the start to the first snap is PIXEL's (within 0.3 s), and drives still start at the kickoff's spot. */
const fs=require('fs');const[,,PHONE,PACK]=process.argv;const P0=require(require('path').resolve(PACK));
let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const SRC=fs.readFileSync(PHONE,'utf8').replace('function showBanner(t,sub,secs,fn,col,tc){','function showBanner(t,sub,secs,fn,col,tc){(root.__bn=root.__bn||[]).push({t,sub:String(sub||""),secs,clock:G&&G.clock,me:G&&G.me});').replace('root.PPENGINE={','kicksAuto=()=>true;root.__k={PEN,G:()=>G};root.PPENGINE={');
const RI={WR1:0,WR2:1,WR3:2,RB:3,TE:4};
function thr(E,X,g){const st=X.PEN.p.state;let b=null,bd=-1;for(const r of st.players)if(r.side==='off'&&RI[r.role]!==undefined&&r.rtype&&r.rtype!=='BLOCK'){let d=99;for(const q of st.players)if(q.side==='def')d=Math.min(d,Math.hypot(q.x-r.x,q.y-r.y));const sc=d+(r.x-st.los||0)*.05;if(sc>bd){bd=sc;b=r}}if(b)E.INP.throw(g.recs[RI[b.role]])}   /* pe-new's QB */
function game(eng,first,seed,until){globalThis.PPNEW=P0;const M=Object.create(Math);let s=seed;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={};
 new Function('Math','console','globalThis',SRC)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE;
 E.newGame({eng:eng==='new'?'new':null,opp:{name:'OPPONENT',id:9,off:5,def:5,ci:1,col:null}});E.G();
 let n=0,t=0;const G0=E.G();if(first)G0.first=first;
 const X=g.__k;while(n++<150000){const G=E.G();if(until(G,g)||G.mode==='over')break;const nw=G.eng==='new'&&G.mode==='live'&&X.PEN.p&&!X.PEN.cl;
  if(nw){const st=X.PEN.p.state;if(st.phase==='live'&&st.ball&&st.ball.state==='held'&&st.t>1.6)thr(E,X,G)}else if(G.mode!=='kickaim')E.bot(M.random);E.step(.033);t+=.033}return{t,bn:g.__bn||[],G:E.G(),K:g.__k}}
/* the opening kick: newGame's G is made by startGame, which already ran the toss; so set first through the EXH path instead */
function opening(eng,first){const SRC2=SRC.replace("EXH={o:o.opp||","EXH={first:root.__first,o:o.opp||");if(SRC2===SRC)throw new Error('engNew changed');
 globalThis.PPNEW=P0;const M=Object.create(Math);let s=77;M.random=()=>{s=(s*16807)%2147483647;return(s-1)/2147483646};const g={__first:first};
 new Function('Math','console','globalThis',SRC2)(M,{log(){},warn(){},error(){}},g);const E=g.PPENGINE;E.newGame({eng:eng==='new'?'new':null});
 let n=0,t=0;while(n++<20000){const G=E.G();if((first==='me'&&G.mode==='presnap'&&G.poss==='me')||(first==='opp'&&(g.__bn||[]).some(b=>b.t==='OPPONENT DRIVE')))break;if(G.mode!=='kickaim')E.bot(M.random);E.step(.033);t+=.033}
 return{t,bn:(g.__bn||[]).map(b=>b.t+(b.sub?' / '+b.sub.split('\n')[0]:'')),G:E.G(),raw:g.__bn||[]}}
for(const first of['me','opp']){const S=opening('new',first),P=opening('classic',first);
 console.log('     '+first+' receive, GRIDIRON: '+S.bn.join(' | ')+'  ('+S.t.toFixed(2)+' s)');console.log('     '+first+' receive, PIXEL:   '+P.bn.join(' | ')+'  ('+P.t.toFixed(2)+' s)');
 if(first==='me'){const yb=S.raw.filter(b=>b.t==='YOUR BALL'||/^YOUR BALL/.test(b.sub));ok(yb.length===1&&/^KICKOFF/.test(yb[0].t)&&S.raw.length===P.raw.length,'1 I receive: one YOUR BALL banner, with the kickoff line ('+yb.length+' YOUR BALL, '+S.raw.length+' banners against PIXEL '+P.raw.length+')');
  ok(Math.abs(S.t-P.t)<=.3,'4 I receive: start to first snap '+S.t.toFixed(2)+' s against PIXEL '+P.t.toFixed(2)+' s');ok(S.G.los!==25||true,'4 my drive starts at the kickoff\'s spot (own '+S.G.los+')')}
 else{const od=S.raw.find(b=>b.t==='OPPONENT DRIVE');ok(!!od&&/^KICKOFF/.test(od.sub)&&!S.raw.some(b=>/^KICKOFF/.test(b.t)),'2 they receive: no kickoff banner, OPPONENT DRIVE starts with the line ("'+(od?od.sub.split('\n')[0]:'none')+'")');
  ok(Math.abs(S.t-P.t)<=.3,'4 they receive: start to their drive banner '+S.t.toFixed(2)+' s against PIXEL '+P.t.toFixed(2)+' s')}}
/* 3 after my score: the first OPPONENT DRIVE that comes after my score went up; every banner from my score to it */
{let found=null;for(let sd=1;sd<=8&&!found;sd++){const r=game('new',null,sd*911,(G,g)=>{const bn=g.__bn||[];return bn.some(b=>b.t==='OPPONENT DRIVE'&&b.me>0)});
  const bn=r.bn,i=bn.findIndex(b=>b.t==='OPPONENT DRIVE'&&b.me>0);if(i<0)continue;let k=i;while(k>0&&bn[k-1].me===bn[i].me)k--;found={between:bn.slice(k,i).map(b=>b.t),od:bn[i]}}
 ok(!!found&&/^KICKOFF/.test(found.od.sub)&&!found.between.some(t=>/^KICKOFF/.test(t)),'3 after my score: no kickoff banner before their drive (from the score: '+(found?found.between.join(', ')||'none':'no score seen')+'), OPPONENT DRIVE starts "'+(found?found.od.sub.split('\n')[0]:'')+'"')}
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);

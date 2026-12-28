/* ----- mid-game resume (v1.77). A device-only snapshot of the game is written each time a play is about to be called (pre-snap) and
   removed when the game ends, the league is deleted, a different game starts or the player abandons it. Not part of backup codes. ----- */
const GSK='pixelPigskin.g.',GS_PLAIN=['opp','oc','label','exh','home','qLen','clock','me','op','los','down','fd','ot','t','poss','st','qs','pl','ost','half','first','pat','hold','rev','bullet','bp','dcStyles','dcLast','dseed','dsim','dsty','dsv','gsd','to','drv','psty','sn','mem','r2','nrun','wind','fakes','rs','eng','dd'];   /* v3.93: rs = the game's random stream (eng.js grn), so a resumed game goes on with the same rolls */   /* v3.20: nrun = my run snaps this game (the play-action freeze scales with it) */   /* v4.12: dsty = the opponent's defensive style this game (ds.js) */
const gsRound=()=>S.lg?((S.lg.po&&S.lg.po.round)||0):(S.round||0);
const gsGames=()=>(+S.w||0)+(+S.l||0)+(+S.t||0);
const gsNum=v=>typeof v==='number'&&isFinite(v);
function gsClear(id){try{id=id||(S&&S.id);if(id)lsDel(GSK+id)}catch(e){/*fine: storage*/}}
/* v2.46: gsWrite(pend) also writes between plays. pend = what happens next when the game is resumed: {k:'opp',x} the opponent gets the ball at x, {k:'me',x} you get it at x, {k:'pat'} the extra point choice. Written once at the coin toss, right after a score, after a kick result and after the opponent's drive is decided, so quitting never undoes a finished play. A snapshot with no pend is the pre-snap one, as before. */
function gsWrite(pend){try{
 if(!G||!S||!S.id||(G.mode!=='presnap'&&!pend)||OL.on||G.online)return;
 const g={};for(const k of GS_PLAIN)if(G[k]!==undefined)g[k]=G[k];
 if(pend&&typeof pend==='object')g.pend={k:pend.k,x:pend.x};
 const o={gv:1,sv:SAVE_VERSION,app:APP_VERSION,id:S.id,season:S.season,week:S.week,phase:S.phase,round:gsRound(),games:gsGames(),exh:!!G.exh,g};
 if(G.exh)o.ex={o:G.opp,home:G.home};
 const k=GSK+S.id,txt=JSON.stringify(o);
 if(!lsSet(k,txt)||lsGet(k)!==txt)lsDel(k)
}catch(e){quiet('gs:gsWrite',e)}}
function gsShape(o){const g=o&&o.g;
 return!!g&&typeof g==='object'&&o.gv===1&&['me','op','clock','los','down','fd','qLen'].every(k=>gsNum(g[k]))&&g.down>=1&&g.down<=4&&(g.first==='me'||g.first==='opp')
  &&['st','qs','pl','ost','opp','oc'].every(k=>g[k]&&typeof g[k]==='object')&&typeof g.opp.name==='string'&&Array.isArray(g.qs.me)&&Array.isArray(g.qs.op)}
function gsPeek(id){try{id=id||(S&&S.id);if(!id)return null;const t=lsGet(GSK+id);if(!t)return null;const o=JSON.parse(t);
 return o&&o.sv>=1&&o.sv<=SAVE_VERSION&&o.id===id&&gsShape(o)?o:false}catch(e){return false}} /* null = none, false = unusable */
function gsMatch(o){try{
 if(!o||o.season!==S.season)return false;if(o.exh)return true;
 const n=nextOpp(),p=o.g.opp;
 return o.week===S.week&&o.phase===S.phase&&o.round===gsRound()&&o.games===gsGames()&&n&&n.name===p.name&&(n.id==null||p.id==null||n.id===p.id)
}catch(e){return false}}
function gsRead(){const o=gsPeek();if(o===null)return null;if(o===false||!gsMatch(o)){gsClear();return null}return o}
const gsQn=g=>clamp(Math.ceil((g.qLen*4-g.clock)/g.qLen+.0001),1,4),gsQ=g=>g.ot?'OT':'Q'+gsQn(g);   /* the quarter it stopped in (HOME's Resume, Q3) */
function gsLine(o){const pd=o.g.pend;const g=o.g,qn=gsQn(g),c=g.ot?Math.ceil(g.clock):Math.ceil(Math.max(0,g.clock-(4-qn)*g.qLen)),q=gsQ(g); /* v2.46: the QUARTER clock, like the banner */
 return(o.exh?'SCRIMMAGE IN PROGRESS: ':'GAME IN PROGRESS: ')+(g.home===false?'AT ':'VS ')+g.opp.name+' · '+q+' '+Math.floor(c/60)+':'+String(c%60).padStart(2,'0')+' · '+g.me+'-'+g.op+' · '+(pd?pd.k==='opp'?'THEIR BALL':pd.k==='me'?'YOUR BALL':pd.k==='ko'?'KICKOFF':'EXTRA POINT':!g.sn?'KICKOFF':ORD[Math.min(g.down,4)-1]+' & '+(g.fd>=100?'GOAL':Math.max(1,Math.round(g.fd-g.los))))}
function gsLine2(){try{const o=gsRead();if(!o)return'';return`<div class="sm" style="color:var(--c-acc)">${sc(`${hmEsc(gsLine(o))}`)}</div>`}catch(e){return''}}   /* v2.46: the hub shows the saved game's line; its RESUME GAME button is in the bottom bar */
function gsRow(){try{const o=gsRead();if(!o)return'';
 return`<div class="sm" style="color:var(--c-acc)">${sc(`${hmEsc(gsLine(o))}`)}</div><div class="row"><button class="btn" data-gs="resume">RESUME GAME</button></div>`}catch(e){return''}}
function gsResume(){
 try{
  const o=gsRead();if(!o){if(S.lg)renderHub();else renderHub();return}
  const g=JSON.parse(JSON.stringify(o.g));
  EXH=null;BN_PRE=0;fx=[];
  G=Object.assign({play:null,bn:null,kick:null,ka:null,rev:null,bullet:false},g,{mode:'banner'});
  if(!G.to||!gsNum(G.to.me)||!gsNum(G.to.op))G.to={me:3,op:3};else G.to={me:clamp(Math.round(G.to.me),0,3),op:clamp(Math.round(G.to.op),0,3)};G.ro=0; /* v2.40: an old snapshot (no timeout count) resumes with 3 each */
  if(!G.wind||!gsNum(G.wind.c)||!gsNum(G.wind.a))G.wind=OL.on?{c:0,a:0}:windNew(); /* v3.27: an old snapshot gets its game wind at resume */
  if(G.drv!==0&&G.drv!==1)G.drv=(G.dseed!==undefined||G.dsim)?1:0; /* v2.41: a snapshot from before 2.41 resumes in the mode it was started in: a game seed means NEW drives, none means CLASSIC */
  if(G.psty!==undefined){const n=styNorm(G.psty);if(n)G.psty=n;else delete G.psty}
  if(S.lg){const _t=S.lg.teams[S.lg.me];S.uni=lgUni(_t)||defaultUni(_t.col)}else if(!S.uni)S.uni=defaultUni(myC());G.opp.uni=G.opp.uni||defaultUni(G.oc,true);unisSet();
  FLIP=driveL();show(null);formation();cam.x=camTarget();
  const pd=G.pend;delete G.pend; /* v2.46 */
  if(pd&&pd.k==='opp'&&gsNum(pd.x))oppPossession(pd.x);else if(pd&&pd.k==='me'&&gsNum(pd.x))startMyDrive(pd.x);else if(pd&&pd.k==='pat')showPatChoice();else if(pd&&pd.k==='ko')showKickoffChoice();else setPresnap() /* no banners, no coin toss */
 }catch(e){gsClear();try{renderHub()}catch(x){quiet('gs:gsResume',x)}}}
/* "ABANDON THE SAVED GAME?" before anything that would start or replace a game */
function gsAsk(next){
 let o=null;try{o=gsRead()}catch(e){quiet('gs:gsAsk',e)}
 if(!o)return next();
 const e=scrOvMake('gsq');   /* v4.89 (#205) */
 e.innerHTML=`<h1 class="mh">ABANDON THE SAVED GAME?</h1><div class="sm">${sc(`${hmEsc(gsLine(o))}`)}</div><div class="row"><button class="btn" data-gs="no">NO</button><button class="btn alt" data-gs="yes">YES</button></div>`;
 gsAsk.next=next;scrOvShow('gsq')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-gs]');if(!b)return;const a=b.dataset.gs,q=$('gsq');
 if(a==='resume')n3Resume();   /* v5.80 (#439): the pack first */
 else if(a==='no'){scrOvHide('gsq');gsAsk.next=null}
 else if(a==='yes'){scrOvHide('gsq');const f=gsAsk.next;gsAsk.next=null;gsClear();if(f)f()}
 }catch(x){quiet('gs:on click',x)}});
/* v1.81: does this league have a usable saved game? Reads the slot without making it the current league and removes a stale snapshot, like gsRead does. */
function gsHas(id){try{
 if(!lsGet(GSK+id))return false;
 const prev=S;let ok=false;
 try{const s=loadSlot(id);if(!s)return false;S=s;if(S.lg)lgSync();
  const o=gsPeek(id);if(o===null)return false;
  if(o===false||!gsMatch(o)){gsClear(id);return false}
  ok=true}finally{S=prev}
 return ok}catch(e){return false}}
function snapInfo(id){try{id=id||(S&&S.id);const t=id?lsGet(GSK+id):null,o=t?gsPeek(id):null;
 if(!t)return{exists:false,key:GSK+id};
 if(!o)return{exists:true,usable:false,key:GSK+id,bytes:t.length};
 return{exists:true,usable:true,key:GSK+id,bytes:t.length,matches:gsMatch(o),line:gsLine(o),exh:o.exh,sv:o.sv,app:o.app,season:o.season,week:o.week,phase:o.phase,round:o.round,games:o.games,g:o.g}}catch(e){return{exists:false,error:String(e)}}}

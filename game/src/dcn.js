/* ---------- THE DEFENSE CALL (v5.92, #578; v5.98, #608: Art's approved picture, ready\\clean-4) ----------
   The cards of cards.js: TOP PICKS (TRY IT = the game's suggestion, LAST CALL, then one of each kind), ZONE, MAN, BLITZ, RUN. ONE tap calls it (dc.js dcGo); the (i) opens its info page. AUTO: the rest of this
   drive, or always. PLAYBOOK: BASIC or ADVANCED (S.dfx). A wide screen shows fifteen at once. With DC.D (their drive one down at a time: Gameplay's oppDrive passes it to dcAsk) the line tells the last play and
   this drive; without it (DEFENSE ONLY, PLAY A FRIEND, one call a drive) those parts are left out.
   PLAY A FRIEND (#581): BASIC only; the 30-second clock is big and turns red for the last 10; AUTO, THE REST OF THIS DRIVE answers every down at once until the friend's drive ends, with a button to take the
   calls back; the last play and the drive come from the state both phones have. Nothing about my call or AUTO is sent before the pick itself. */
const DCN=(()=>{
const FAM=[['ZONE','Z'],['MAN','M'],['BLITZ','P'],['RUN','BV']],T={tab:'TOP',pg:0,pan:'',rest:false,o:null};
const online=()=>OL.on&&!!G&&!G.dfo;
const wide=()=>innerWidth>=1000&&innerHeight>=600&&innerWidth>innerHeight,per=()=>wide()?15:KC.PER;
const famOf=id=>{const f=DC_FAM[id]||'Z';return FAM.findIndex(g=>g[1].includes(f))};
/* the calls that are most alike stand side by side */
const ORDER=['c2','c4','c6','c3','under','drop8','c1','c2m','2mrat','fz','b1','c0','bear','gl62','pv'],rank=id=>{const i=ORDER.indexOf(id);return i<0?99:i},sorted=()=>IQS.list(DFA()).slice().sort((a,b)=>famOf(a.id)-famOf(b.id)||rank(a.id)-rank(b.id));
/* the kinds that have a defense (v7.02: PIXEL's seven have none of the RUN kind) */
const kinds=()=>{const L=sorted();return FAM.map((g,k)=>[k,g[0]]).filter(x=>L.some(d=>famOf(d.id)===x[0]))};
const PICKS={basic:['c1','fz','c4','bear','c6','b1','c2'],adv:['lurk','creep','c4solo','bear2','c6','mug','c2']};
const last=()=>{const p=DC.D&&DC.D.prev||G.dcLast||T.o&&T.o.call;return p?IQS.fold(defId(p)):''};
/* the ids a tab holds */
function list(k){if(k!=='TOP')return sorted().filter(d=>famOf(d.id)===+k).map(d=>d.id);const all=new Set(sorted().map(d=>d.id)),L=[...new Set([dcSug,last(),...PICKS[dfxAdv()?'adv':'basic'].map(i=>IQS.fold(defId(i))),...sorted().map(d=>d.id)])].filter(i=>all.has(i));return L.slice(0,per())}
const card=id=>{const d=DEFD.find(x=>x.id===id),sug=dcSug===id,lc=!sug&&id===last();return KC.card({at:`data-dc="${id}"`,n:d.name,w:dcCard(d),pic:KC.def(d),tag:sug?'TRY IT':lc?'LAST CALL':T.tab==='TOP'?FAM[famOf(id)][0]:'',tc:sug?'y':'',ring:sug,info:`data-dci="${id}"`,aria:'Call '+d.name+'. '+dcCard(d)+(sug?' The game suggests it.':lc?' Your last call.':'')})};
/* the quarter and its clock at this down (G.clock stands still until their drive is over) */
function when(c){const g=Object.create(G);g.clock=c;const q=qLbl(g),n=/^Q[1-4]$/.test(q)?+q[1]:0,s=n?Math.ceil(Math.max(0,c-(4-n)*G.qLen)):Math.ceil(c);return q+' '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
/* the bar: down and distance, the spot and the score */
function where(){const D=DC.D,on=online(),d=G.me-G.op,dd=D?(ORD[clamp(D.down||1,1,4)-1]+' & '+(typeof D.tg==='string'?D.tg:Math.max(1,Math.round(D.tg)))):G.dfo?dfoDD():dcDD(),st=Math.round(D?D.sp:on?G.los:DC.start);
 return`<div class="kdn${on&&!G.pat&&G.down>=4?' hot':''}">${hmEsc(dd)}<small>${G.pat&&on?'':(st<=50?'Their '+st:'Your '+(100-st))+', '}${d>0?'up '+d:d<0?'down '+(-d):'tied'}</small></div>`}
/* the line under it: the last play and your call, this drive and the clock (online the 30 seconds) */
function under(){const D=DC.D,on=online(),dr=D&&D.drv,np=n=>n+' play'+(n===1?'':'s');
 const l=G.trn?'PRACTICE':G.dfo?`Possession ${G.dfo.n} of ${G.dfo.N}`:D?(D.last?`Last play: <b>${hmEsc(D.last.txt)}</b>${D.last.call?' against your '+hmEsc(dcName(D.last.call)):''}`:'Their drive starts here'):on?olLast():'You call it once; their whole drive plays out';
 const q=dr&&(dr.p||dr.r)?`This drive: ${np((dr.p|0)+(dr.r|0))}, ${Math.round(dr.yd||0)} yards`:on&&T.o&&T.o.n?`This drive: ${np(T.o.n)}, ${Math.round(G.los-T.o.l0)} yards`:'',cl=D&&D.clock!=null?when(D.clock):xpQ(G);
 return`<span>${l}${OL.on?'<br>'+(q?q+' · ':'')+cl:''}</span>${dcSlChip()}${OL.on?'<strong id="olcd" class="dncd">Pick in '+OL_PICK+'</strong>':`<span class="kq">${q?q+' · ':''}${cl}</span>`}`}
/* online: what the last play was (the result line both phones show) */
function olLast(){try{const d=OL.room,rc=d&&d.rc;if(T.o&&T.o.n&&rc&&d.st&&rc.s===d.st.s&&rc.k!=='toss'&&rc.bt)return`Last play: <b>${hmEsc(String(rc.bt).slice(0,40))}</b>${T.o.call?' against your '+hmEsc(dcName(T.o.call)):''}`}catch(e){quiet('dcn:olLast',e)}return'No pick in time calls AUTO'}
/* online: a new question. The same drive goes on until I have the ball */
function ask(){if(!online()){T.rest=false;T.o=null;return false}if(T.o&&!T.o.gone){T.o.n++}else{T.o={n:0,l0:G.los,call:null};T.rest=false}return T.rest}
function picked(id){if(T.o)T.o.call=id}
function mine(){try{const st=OL.on&&OL.room&&OL.room.st;if(!OL.on||OL.fin||st&&(st.po===OL.seat||OL.room.phase==='half')){T.rest=false;if(T.o)T.o.gone=1}}catch(e){quiet('dcn:mine',e)}}
/* AUTO answers for me: one small button takes the calls back */
function take(){let e=document.getElementById('dntk');const on=T.rest&&OL.on&&!!GMD||T.rest&&UI.scr==='ol';if(!e){if(!on)return;e=document.createElement('button');e.id='dntk';e.type='button';e.className='btn alt';e.textContent='AUTO CALLS YOUR DEFENSE. TAKE IT BACK';e.onclick=()=>{T.rest=false;take()};$('app').appendChild(e)}if(e.hidden===on)e.hidden=!on}
/* MENU online: the clock doesn't wait */
const note=()=>online()&&DC.on?'<p class="dnpz" role="status">The clock keeps running: <b data-dncd>'+(($('olcd')||{}).textContent||'')+'</b></p>':'';
function clock(){try{const c=$('olcd');if(!c)return;const n=+(/\d+/.exec(c.textContent)||[99])[0];c.classList.toggle('hot',n<=10);const m=document.querySelector('[data-dncd]');if(m){m.textContent=c.textContent;if(!DC.on)m.parentNode.remove()}}catch(e){quiet('dcn:clock',e)}}
const KEYS=[['D-PAD','Move',''],['A','Call it','a'],['Y','Info','y'],['X','Auto','x'],['START','Menu','']];
const row=(at,n,w)=>[at,n,w,''];
function paint(e){dcSug=IQS.fold(defId(dcAutoPick()));if(DC.sel!=='auto'&&!DFA().some(d=>d.id===DC.sel))DC.sel='auto';if(T.g!==DC.n){T.g=DC.n;T.tab='TOP';T.pg=0;T.pan=''}
 const L=list(T.tab),n=Math.max(1,Math.ceil(L.length/per())),rest=!!DC.D||online(),alw=!OL.on&&!G.dfo;T.pg=(T.pg%n+n)%n;
 const head=`${n3Touch()?`<button type="button" class="kx kmn" data-dcmn aria-label="Menu">${KC.MENU}</button>`:''}${where()}${KC.tabs([['TOP','TOP PICKS'],...kinds()],T.tab,'data-dct','Kinds of defense')}${KC.pager(T.pg,n)}<i class="ksp"></i>${rest||alw?KC.btn('data-dcpan="auto" aria-haspopup="dialog"','AUTO','',1):''}${OL.on||!styShows('bookOptions')?'':KC.btn('data-dcpan="book" aria-haspopup="dialog"','PLAYBOOK',dfxAdv()?'ADVANCED':'BASIC')}`;
 e.innerHTML=KC.page(head,under(),L.slice(T.pg*per(),(T.pg+1)*per()).map(card).join(''),wide()?'w':'')+`<footer class="dnf" aria-hidden="true">${KEYS.map(k=>`<span><kbd class="dnk ${k[2]}">${k[0]}</kbd>${k[1]}</span>`).join('')}</footer>`+
  (T.pan==='auto'?KC.panel('LET THE GAME CALL IT',[...(rest?[row('data-dcr="rest"','THE REST OF THIS DRIVE','It asks you again on their next drive.')]:[]),...(alw?[row('data-dcr="always"','ALWAYS','It stops asking. Turn it back on in SETTINGS.')]:[])]):T.pan==='book'?levels(''):'');
 KC.after(e);pad();try{if(OL.on)olBarSync()}catch(x){quiet('dcn:paint',x)}}
const levels=foot=>{const a=dfxAdv();return KC.panel('PLAYBOOK',[['data-dfx="basic"','BASIC','The main defenses',IQS.list(DEF_BASIC,0).length,!a],['data-dfx="advanced"','ADVANCED','Every defense',IQS.list(dfAll(),1).length,a]],foot)};
/* the game's own call for this down (X on the keyboard and the controller) */
function auto(){if(!DC.on)return;DC.sel='auto';dcGo()}
/* the button line and the X show only while a controller is in use */
function pad(){try{const d=$('dcs');d.classList.toggle('pad',!!GP.last&&!!gpPad())}catch(e){quiet('dcn:pad',e)}}
setInterval(()=>{if(DC.on){pad();clock()}if(T.rest||T.o)mine();take()},400);
/* the ring starts on the suggested card */
function first(e){return e.querySelector(`.kcb[data-dc="${DC.sel==='auto'?dcSug:DC.sel}"]`)||e.querySelector('.ring .kcb')||e.querySelector('.kcb')}
function dnFoc(q){const f=$('dcs').querySelector(q);if(f)f.focus({preventScroll:true})}
/* Escape: an open panel first, then MENU */
function dnEsc(){if(!T.pan)return false;const k=T.pan;T.pan='';dcPaint();dnFoc(`[data-dcpan="${k}"]`);return true}
let rz=0,wd=null;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{try{if(DC.on&&UI.scr==='dcs'&&wd!==wide()){wd=wide();T.pg=0;dcPaint()}}catch(e){quiet('dcn:resize',e)}},120)});
document.addEventListener('click',e=>{try{if(!DC.on||!e.target.closest||!e.target.closest('#dcs'))return;const b=e.target.closest('button');if(!b){if(e.target.classList.contains('kpn'))dnEsc();return}const d=b.dataset;
 if(d.dct!=null){T.tab=d.dct;T.pg=0;dcPaint();dnFoc(`[data-dct="${T.tab}"]`)}
 else if(d.kpg){T.pg+=+d.kpg;dcPaint();dnFoc('[data-kpg]')}
 else if(d.dcpan){T.pan=d.dcpan;dcPaint();dnFoc('.kpr')}
 else if(d.kpx!=null)dnEsc();else if(d.dfx){T.pan='';T.tab='TOP';T.pg=0;if((d.dfx==='advanced')===dfxAdv())dcPaint()}   /* hp.js changes the setting and dc.js dfxApply draws the cards */
 else if(d.dci){e.stopImmediatePropagation();dciOpen(d.dci,b,{L:list(T.tab),call:id=>{DC.sel=id;dcGo()}})}
 else if(d.dcr){if(d.dcr==='always'){dcSet(false);moment('TOAST','AUTO calls the defense from now on. Turn it back on in SETTINGS, PLAY.')}if(online())T.rest=true;DC.sel='auto';dcGo(true)}}catch(x){quiet('dcn:click',x)}},true);
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{DCN})}catch(e){quiet('dcn:start',e)}});
engOn('DEF_CALL',D=>dcAsk(D.start,D));   /* their drive, before each down (p3.js ddStep) */
/* the drive was called down by down: its report opens at the end, you have seen the plays */
const seen=()=>!!(G&&G.dd&&G.dd.calls&&G.dd.calls.length);
return{paint,first,ask,picked,note,seen,auto,esc:dnEsc,levels,sorted,famOf,kinds,FAM,_t:T}})();

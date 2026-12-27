/* ---------- v5.92 (#578): THE DEFENSE SCREEN ----------
   Picture: claude.ai/artifact/DQArkPVYnazt8XDfuqbMVX (owner: 'approve', Dec 27). One thin bar on top, the game's suggestion with the AUTO buttons on the left, every call as a card.
   ONE press on a card calls it (dc.js dcGo); there is no CALL IT button. A wide screen shows all 15 BASIC cards at once in five rows; a phone has four tabs.
   With DC.D (their drive one down at a time: Gameplay's oppDrive passes it to dcAsk) the bar tells the last play and this drive, and AUTO, REST OF DRIVE is there. Without it (DEFENSE ONLY,
   PLAY A FRIEND, one call a drive) those parts are left out.
   PLAY A FRIEND (#581): the 30-second clock is big and turns red for the last 10; AUTO, REST OF DRIVE answers every down at once until the friend's drive ends, with a button to take the calls back;
   the last play and the drive come from the state both phones have. Nothing about my call or AUTO is sent before the pick itself. */
const DCN=(()=>{
const FAM=[['ZONE','Z'],['MAN','M'],['BLITZ','P'],['RUN, LATE','BV']],T={tab:'',rest:false,o:null};
const online=()=>OL.on&&!!G&&!G.dfo;
const wide=()=>innerWidth>=1000&&innerHeight>=600&&innerWidth>innerHeight;
const famOf=id=>{const f=DC_FAM[id]||'Z';return FAM.findIndex(g=>g[1].includes(f))};
/* BASIC's order in the picture: the calls that are most alike stand side by side */
const ORDER=['c2','c4','c6','c3','under','drop8','c1','c2m','2mrat','fz','b1','c0','bear','gl62','pv'],rank=id=>{const i=ORDER.indexOf(id);return i<0?99:i};
const list=k=>DFA().filter(d=>famOf(d.id)===k).sort((a,b)=>rank(a.id)-rank(b.id));
const card=d=>{const on=DC.sel===d.id,sug=dcSug===d.id;
 return`<div class="dcx dnx${sug?' sug':''}${on?' on':''}"><button type="button" class="dcc dnc${on?' on':''}" data-dc="${d.id}" aria-label="Call ${hmEsc(d.name)}${sug?', suggested':''}${on?', your last call':''}"><i class="dnp" aria-hidden="true">${dcSvg(d)}</i><span class="dnw"><b>${hmEsc(d.name)}</b><span>${hmEsc(dcBest(d))}</span></span></button><button type="button" class="dci" data-dci="${d.id}" aria-label="${hmEsc(d.name)}: what it does"><i aria-hidden="true">i</i></button>${sug?'<em class="dns">SUGGESTED</em>':''}<em class="dng">CALL IT</em></div>`};
/* the quarter and its clock at this down (G.clock stands still until their drive is over) */
function when(c){const g=Object.create(G);g.clock=c;const q=qLbl(g),n=/^Q[1-4]$/.test(q)?+q[1]:0,s=n?Math.ceil(Math.max(0,c-(4-n)*G.qLen)):Math.ceil(c);return q+' '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')}
/* the bar: down and distance, the spot, the score and the clock; the last play and this drive */
function bar(){const D=DC.D,on=OL.on&&!G.dfo,d=G.me-G.op,dd=D?(ORD[clamp(D.down||1,1,4)-1]+' & '+(typeof D.tg==='string'?D.tg:Math.max(1,Math.round(D.tg)))):dcDD(),st=D?D.sp:on?G.los:DC.start;
 const score=(d>0?'up':d<0?'down':'tied')+' '+G.me+'-'+G.op+' · '+(D&&D.clock!=null?when(D.clock):xpQ(G)),spot=G.pat&&on?'':'Their ball at '+dcWhere(st),n=(k,w)=>k+' '+w+(k===1?'':w==='pass'?'es':'s');
 const last=G.dfo?dfoLine():D?(D.last?`Last play: <b>${hmEsc(D.last.txt)}</b>${D.last.call?' against your '+hmEsc(dcName(D.last.call)):''}`:'Their drive starts here'):on?olLast():'You call it once; their whole drive plays out',dr=D&&D.drv;
 return`<header class="dnh">${n3Touch()?'<button type="button" class="btn alt xs dnmn" data-dcmn>MENU</button>':''}<h1 class="dcdd${on&&!G.pat&&G.down>=4?' hot':''}">${hmEsc(dd)}</h1><div class="dn1"><b>${hmEsc(spot)}</b><span class="dcsit">${hmEsc(score)}</span></div><div class="dn2"><span>${last}</span>${dr&&(dr.p||dr.r)?`<span class="dnd">This drive: ${n(dr.p|0,'pass')}, ${n(dr.r|0,'run')}, ${Math.round(dr.yd||0)} yards</span>`:on&&T.o&&T.o.n?`<span class="dnd">This drive: ${n(T.o.n,'play')}, ${Math.round(G.los-T.o.l0)} yards</span>`:''}</div>${OL.on?'<strong id="olcd" class="dncd">Pick in '+OL_PICK+'</strong>':''}<button type="button" class="btn alt xs" data-dcopt aria-expanded="${!!DC.opt}">OPTIONS</button></header>${DC.opt?`<div class="dckw dcopt">${dfxSwitch()}<button type="button" class="btn alt xs" data-dckey aria-expanded="false">KEY</button></div><div class="dckey" hidden>${dcKeyHtml()}</div>`:''}`}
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
function auto(){const d=DEFD.find(x=>x.id===defId(dcSug)),b=(k,t)=>`<button type="button" class="dna" data-dcr="${k}">${t}</button>`,off=!OL.on&&!G.dfo;
 return`<section class="dnl dcbar" aria-label="Auto"><div class="dnt">THE GAME SUGGESTS</div><div class="dnq"><i class="dnp" aria-hidden="true">${d?dcSvg(d):''}</i><div><b>${hmEsc(dcName(dcSug))}</b><span>${d?hmEsc(dcBest(d)):''}</span></div></div>${dcSlChip()}<button type="button" class="btn dcgo dngo" data-dc="go"><kbd class="dnk x" aria-hidden="true">X</kbd>${DC.D||OL.on||G.dfo?'AUTO, THIS DOWN':'AUTO, THIS DRIVE'}</button>${DC.D||online()?b('rest','AUTO, REST OF DRIVE'):''}${off?b('always','ALWAYS AUTO')+'<p>Always auto stops asking. Turn it back on in SETTINGS.</p>':''}</section>`}
const KEYS=[['D-PAD','Move',''],['A','Call it','a'],['Y','Info','y'],['X','Auto','x'],['START','Menu','']];
function paint(e){dcSug=defId(dcAutoPick());const w=wide(),adv=DFA().length>15;
 if(DC.sel!=='auto'&&!DFA().some(d=>d.id===DC.sel))DC.sel='auto';
 if(T.tab===''||T.g!==DC.n){T.g=DC.n;T.tab=famOf(DC.sel==='auto'?dcSug:DC.sel)}
 let cards='';if(w){const R=[];FAM.forEach((g,k)=>{const L=list(k);for(let i=0;i<L.length;i+=3)R.push([k===3?'RUN AND LATE':g[0],L.slice(i,i+3)])});cards=R.map(([n,L])=>`<section class="dnr" aria-label="${n}"><h2>${n}</h2>${L.map(card).join('')}${'<div class="dne"></div>'.repeat(3-L.length)}</section>`).join('')}
 else cards=`<nav class="dntabs" aria-label="Kinds of defense" role="tablist">${FAM.map((g,k)=>`<button type="button" role="tab" data-dct="${k}" class="${k===T.tab?'on':''}" aria-selected="${k===T.tab}">${g[0]}</button>`).join('')}</nav><div class="dngrid">${list(T.tab).map(card).join('')}</div>`;
 e.innerHTML=`<div class="dn${w?' w':''}${adv?' adv':''}">${bar()}<div class="dnm">${auto()}<div class="dnc0">${cards}</div></div>${OL.on?'<div class="dclv">'+olLeaveBtn+'</div>':''}<footer class="dnf" aria-hidden="true">${KEYS.map(k=>`<span><kbd class="dnk ${k[2]}">${k[0]}</kbd>${k[1]}</span>`).join('')}</footer></div>`;
 pad();try{if(OL.on)olBarSync()}catch(x){quiet('dcn:paint',x)}}
/* the button line and the X show only while a controller is in use */
function pad(){try{const d=document.querySelector('#dcs .dn');if(d)d.classList.toggle('pad',!!GP.last&&!!gpPad())}catch(e){quiet('dcn:pad',e)}}
setInterval(()=>{if(DC.on){pad();clock()}if(T.rest||T.o)mine();take()},400);
/* the ring starts on the last call; with none yet on the suggested card */
function first(e){return e.querySelector('.dnc.on')||e.querySelector(`.dnc[data-dc="${dcSug}"]`)||e.querySelector('.dcgo')}
let rz=0;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>{try{const d=document.querySelector('#dcs .dn');if(DC.on&&d&&UI.scr==='dcs'&&d.classList.contains('w')!==wide())dcPaint()}catch(e){quiet('dcn:resize',e)}},120)});
document.addEventListener('click',e=>{try{if(!DC.on)return;const t=e.target.closest&&e.target.closest('#dcs [data-dct]');if(t){T.tab=+t.dataset.dct;dcPaint();const f=document.querySelector(`#dcs [data-dct="${T.tab}"]`);if(f)f.focus({preventScroll:true});return}
 const r=e.target.closest&&e.target.closest('#dcs [data-dcr]');if(!r)return;if(r.dataset.dcr==='always'){dcSet(false);moment('TOAST','AUTO calls the defense from now on. Turn it back on in SETTINGS, PLAY.')}if(online())T.rest=true;DC.sel='auto';dcGo(true)}catch(x){quiet('dcn:click',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{DCN})}catch(e){quiet('dcn:start',e)}});
engOn('DEF_CALL',D=>dcAsk(D.start,D));   /* their drive, before each down (p3.js ddStep) */
/* the drive was called down by down: its report opens at the end, you have seen the plays */
const seen=()=>!!(G&&G.dd&&G.dd.calls&&G.dd.calls.length);
return{paint,first,ask,picked,note,seen}})();

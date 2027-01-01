/* ---------- THE PLAYBOOK (v2.03; v5.98, #608: Art's approved picture, ready\\clean-4) ----------
   HOME > PLAYBOOK and the league's BOOK tab: one bar that stays (OFFENSE / DEFENSE, the kinds, PLAYBOOK for the level and the designer, HOME), the open kind in big letters with one plain line, six cards of cards.js.
   A tap on a card opens its info page (pdw.js, dc.js dciOpen). The offense lists are plc.js's, the defense's are dcn.js's. ---------- */
const BOK={sub:'bo',tab:{bo:'SHORT',bd:'0'},pg:0,grp:[],pan:false};
const BO_W={SHORT:'Quick throws, gone before the rush.',DEEP:'Bigger gains, but they take time.',RUNS:'Hand it off or keep it.',MORE:'Your favorites and everything else.',ZONE:'Each man guards a part of the field.',MAN:'Each man follows one receiver.',BLITZ:'Extra men rush the quarterback.',RUN:'Everyone up close to stop the run. PREVENT is for a late lead.'};
function openBook(){if(!S)return;pbUse();callPlay();BOK.sc={};BOK.jmp=null;BOK.pg=0;BOK.grp=[];BOK.pan=false;show('book');boDraw()}
function boSide(k){if(k!=='bo'&&k!=='bd'||BOK.sub===k)return;BOK.sub=k;BOK.pg=0;BOK.grp=[];boDraw()}
/* v6.13 (#624): BOK.pick = 'bo' | 'bd': the TRAINING ROOM picks a play or a defense here (trn.js trnPicked); the page is drawn into #trnp and a tap on a card is the answer */
const boRoot=()=>BOK.pick?document.getElementById('trnp'):$('book');
function boDraw(){const e=boRoot();if(!e||!S)return;const off=BOK.sub==='bo',adv=off&&ofxLv()==='ADVANCED',TB=off?['SHORT','DEEP','RUNS'].concat(adv?['MORE']:[]).map(k=>[k,k]):DCN.kinds().map(([k,n])=>[String(k),n]);
 let t=BOK.tab[BOK.sub];if(!TB.some(x=>x[0]===t)){t=BOK.tab[BOK.sub]=TB[0][0];BOK.grp=[]}const nm=TB.find(x=>x[0]===t)[1];
 const L=off?PLC.items(t,false,BOK.grp):DCN.sorted().filter(d=>DCN.famOf(d.id)===+t),n=Math.max(1,Math.ceil(L.length/KC.PER)),pg=BOK.pg=(BOK.pg%n+n)%n,P=L.slice(pg*KC.PER,(pg+1)*KC.PER),g=off&&BOK.grp.length?PLC.grpOf(t,false,BOK.grp):null;
 const cards=off?PLC.cards(P,-1,0):P.map(d=>KC.card({at:`data-dci="${d.id}"`,n:d.name,w:dcCard(d),pic:KC.def(d)})).join(''),home=BOK.pick?`<button type="button" class="kbt" data-bopk="any">${off?'PICKED FOR YOU':'RANDOM DEFENSE'}</button><button type="button" class="kbt y" data-bopk="">BACK</button>`:'<button type="button" class="kbt y" data-shh="home">HOME</button>';
 const side=BOK.pick?'':`<div class="ksd" role="group" aria-label="Side">${[['bo','OFFENSE'],['bd','DEFENSE']].map(([k,x])=>`<button type="button" data-bos="${k}" class="${BOK.sub===k?'on':''}" aria-pressed="${BOK.sub===k}">${x}</button>`).join('')}</div>`;
 const lv=!BOK.pick&&styShows('bookLevels')?KC.btn('data-bopan aria-haspopup="dialog"','PLAYBOOK',off?ofxLv():S.dfx==='advanced'?'ADVANCED':'BASIC'):'';
 const head=g?PLC.gHead(g,pg,n)+home:`${side}${KC.tabs(TB,t,'data-bot','Kinds')}${KC.pager(pg,n)}<i class="ksp"></i>${lv}${home}`,kind=g?'':`<h1>${nm}</h1><span class="kw">${BO_W[nm]}</span> <span class="kq">${L.length} ${L.some(x=>x.g!=null)?'groups':off?L.length===1?'play':'plays':L.length===1?'defense':'defenses'}</span>`;
 const own=styShows('designer')?'<button type="button" class="kpr o" data-bods>DRAW YOUR OWN PLAY</button>':'';
 const up=!BOK.pick&&matchMedia(BO_TALL).matches,one=up&&!g,all=up&&!!g,was=e.querySelector('.kp1 .kg,.kp2 .kg');if(BOK.top){BOK.sc={};BOK.top=0}else if(was)BOK.sc[was.dataset.side]=was.scrollTop;
 e.innerHTML=pbLostHtml()+(one?boOne(off,TB,side,lv):all?KC.page(PLC.gHead(g,0,1)+home,'',PLC.cards(L,-1,0)||`<p class="kno">${hmEsc(g.no||'No plays here.')}</p>`,'bk kp2'):KC.page(head,kind,cards||`<p class="kno">${hmEsc(g&&g.no||'No plays here.')}</p>`,'bk'))+(BOK.pan?off?PLC.levels(own):DCN.levels(''):'');if(one)boFit(e);else if(all){const kg=e.querySelector('.kg');kg.dataset.side=BOK.sub+':'+BOK.grp.join('/');PLC.done(e);kg.scrollTop=BOK.sc[kg.dataset.side]||0}else(off?PLC.done:KC.after)(e)}
function boFoc(q){const f=boRoot().querySelector(q);if(f)f.focus({preventScroll:true})}
/* upright phone: every kind on one page that scrolls, the kinds are words that jump to their heading */
const BO_TALL='(orientation:portrait) and (max-width:600px)';BOK.sc={};
function boOne(off,TB,side,lv){const home='<button type="button" class="kbt y" data-shh="home">HOME</button>';
 const sec=TB.map(([k,n])=>{const L=off?PLC.items(k,false,[]):DCN.sorted().filter(d=>DCN.famOf(d.id)===+k),c=off?PLC.cards(L,-1,0):L.map(d=>KC.card({at:`data-dci="${d.id}"`,n:d.name,w:dcCard(d),pic:KC.def(d)})).join('');return`<section class="ks" data-ksec="${k}"><h2>${n}</h2>${c||'<p class="kno">No plays here.</p>'}</section>`}).join('');
 const words=`<nav class="kwds" aria-label="Kinds">${TB.map(([k,n])=>`<button type="button" data-kjmp="${k}">${n}</button>`).join('')}</nav>`;
 return KC.page(`${side}<i class="ksp"></i>${lv}${home}${words}`,'',sec,'bk kp1')}
function boMark(kg){const S1=[...kg.querySelectorAll('.ks')];if(!S1.length)return;let k=BOK.jmp;
 if(k==null){k=S1[0].dataset.ksec;for(const s of S1)if(s.offsetTop-kg.scrollTop<=48)k=s.dataset.ksec;if(kg.scrollTop>0&&kg.scrollTop>=kg.scrollHeight-kg.clientHeight-2)k=S1[S1.length-1].dataset.ksec}
 BOK.tab[BOK.sub]=k;for(const b of kg.parentElement.querySelectorAll('[data-kjmp]')){const on=b.dataset.kjmp===k;b.classList.toggle('on',on);b.setAttribute('aria-current',on?'true':'false')}}
function boJump(k){const kg=boRoot().querySelector('.kp1 .kg'),s=kg&&kg.querySelector(`[data-ksec="${k}"]`);if(!s)return;BOK.jmp=k;kg.scrollTop=s.offsetTop;boMark(kg)}
function boFit(e){const kg=e.querySelector('.kg');kg.dataset.side=BOK.sub;(BOK.sub==='bo'?PLC.done:KC.after)(e);kg.scrollTop=BOK.sc[BOK.sub]||0;BOK.jmp=null;boMark(kg);
 kg.onscroll=()=>boMark(kg);kg.onpointerdown=kg.onwheel=()=>{BOK.jmp=null}}
matchMedia(BO_TALL).addEventListener('change',()=>{try{if(UI.scr==='book'&&S&&!BOK.pick)boDraw()}catch(e){quiet('bo:turn',e)}});
/* one step back: the panel, then an open group */
function boEsc(){if(BOK.pan){BOK.pan=false;boDraw();boFoc('[data-bopan]');return true}if(BOK.grp.length){BOK.grp.pop();BOK.pg=0;boDraw();boFoc('.kcb');return true}return false}
const boTap=e=>{const b=e.target.closest('button');if(!b){if(e.target.classList.contains('kpn'))boEsc();return}const d=b.dataset;
 if(d.kir){if(BOK.pick){e.stopPropagation();const t=PLC.runs().find(t=>t.id===d.kir);trnPicked(t?t.name:'')}else pdwRun(d.kir,b);return}
 if(BOK.pick&&(d.bopk!=null||d.kin!=null||d.dci)){e.stopPropagation();trnPicked(d.bopk!=null?d.bopk:d.dci||(S.plays[+d.kin]||{}).name);return}
 if(d.shh)shHd(d.shh);
 else if(d.bos){boSide(d.bos);boFoc(`[data-bos="${d.bos}"]`)}
 else if(d.kjmp!=null)boJump(d.kjmp);
 else if(d.bot!=null){BOK.tab[BOK.sub]=d.bot;BOK.pg=0;BOK.grp=[];boDraw();boFoc(`[data-bot="${d.bot}"]`)}
 else if(d.kpg){BOK.pg+=+d.kpg;boDraw();boFoc(`[data-kpg="${d.kpg}"]`)}
 else if(d.grp!=null){const ks=b.closest('[data-ksec]');if(ks)BOK.tab[BOK.sub]=ks.dataset.ksec;BOK.grp.push(d.grp);delete BOK.sc[BOK.sub+':'+BOK.grp.join('/')];BOK.pg=0;boDraw();boFoc('.kcb')}
 else if(d.kbk!=null||d.kpx!=null)boEsc();else if(d.bopan!=null){BOK.pan=true;boDraw();boFoc('.kpr.on')}
 else if(d.plv){BOK.top=1;BOK.pan=false;BOK.pg=0;BOK.grp=[];ofxSet(d.plv);boFoc('[data-bopan]')}
 else if(d.dfx){BOK.top=1;BOK.pan=false;BOK.pg=0}   /* hp.js changes the setting; dc.js dfxApply draws the page */
 else if(d.bods!=null){BOK.pan=false;DS.i=Math.max(0,S.call|0);DS.bk=true;openDesigner()}
 else if(d.kin!=null)pdwOpen(+d.kin,d.k||'',b,{d:d.kd,L:PLC.items(BOK.tab.bo,false,BOK.grp).filter(x=>x.i>=0&&x.g==null)});
 else if(d.dci)dciOpen(d.dci,b,{L:DCN.sorted().filter(x=>DCN.famOf(x.id)===+BOK.tab.bd).map(x=>x.id)})};
$('book').addEventListener('click',boTap);

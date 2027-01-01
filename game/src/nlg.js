/* ---------- v5.98 (#608, group 3) NEW LEAGUE ----------
   By Art's approved picture (ready\clean-3): QUICK LEAGUE or FULL SEASON, the teams as a wall of helmets, the picked one as a big player in his uniform with its stars, START LEAGUE. OPTIONS holds the league's
   name, the engine and the size; MORE OPTIONS everything else (hm.js makes those rows and keeps the draft). All have defaults, so nobody has to open them. One name: NLG.
     NLG.html(o)  the page, for hmNew: o = {L the draft or null, msg why there is none, size, more: the rows}   NLG.wall()  the helmets and the player again (after COPY TEAMS)   NLG.esc()  Escape
     NLG.first(L)  a player without a league gets an easier team picked for him (v6.75 #914), until he picks one himself */
const NLG=(()=>{
const D={pan:0,pg:0,for:''},PER=32,WD=['','Hardest','Harder','Even','Easier','Easiest'];
const team=L=>L.teams[HOME.pick]||L.teams[0],vals=L=>L.teams.map((_,i)=>hmTeamOv(L,i)).filter(v=>v!=null).map(Number);
const short=(L,t)=>{const w=String(t.name).split(' ').pop();return L.teams.filter(x=>String(x.name).split(' ').pop()===w).length===1?w:t.name};
function helmets(L){const n=L.teams.length,big=n<=8,cols=big?4:n<=12?4:n<=20?5:8,from=D.pg*PER;return`<div class="nlt${big?' big':''}" style="--c:${cols}">${L.teams.slice(from,from+PER).map((t,k)=>{const i=from+k,on=i===HOME.pick;return`<button type="button" class="nlb${on?' on':''}" data-pick="${i}" aria-pressed="${on}" aria-label="${hmEsc(t.name)}">${MTE.hat(t,big?96:60)}${big?`<b>${hmEsc(short(L,t))}</b>`:''}</button>`}).join('')}</div>`}
function man(L){const t=team(L),k=MTE.rec(t),V=vals(L),n=rtStarN(hmTeamOv(L,HOME.pick),V);return`${MTE.stand(k.c)}<div class="nlm1" aria-hidden="true">${MTE.man(k,'b',220).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}</div><div class="nln" role="status"><b>${hmEsc(t.name)}</b>${V.length?`<span>${rtStarsHtml(n)} ${WD[n]}</span>`:''}</div>`}
const pages=L=>L?Math.max(1,Math.ceil(L.teams.length/PER)):1;
const title=L=>`<h3>${HOME.cpy?'COPY OF '+hmEsc(String(HOME.cpy.name||'').toUpperCase())+': PICK YOUR TEAM':'PICK YOUR TEAM'}</h3>${pages(L)>1?`<div class="kpp"><button type="button" data-nlp="-1" aria-label="Page before">${KC.L}</button><span>${D.pg+1} of ${pages(L)}</span><button type="button" data-nlp="1" aria-label="Next page">${KC.R}</button></div>`:''}`;
function nlgHtml(o){const L=o.L,qk=!!HOME.qk,key=HOME.fmt+'|'+HOME.pick;if(D.for!==key){D.for=key;D.pg=Math.floor((HOME.pick|0)/PER)}D.pg=(D.pg%pages(L)+pages(L))%pages(L);
 const cf=L?lgCfg(L):null,nm=L?L.name:HOME.nm||'PIXEL LEAGUE',eng=n3CanOffer()?hmEng()==='new'?N3.label:N3.old:'',cap=s=>String(s).toLowerCase().replace(/(^|\s)\S/g,c=>c.toUpperCase());
 const mode=(v,t,w)=>`<button type="button" class="${qk===!!v?'on':''}" data-act2="qk" data-iv="${v}" aria-pressed="${qk===!!v}">${t}<small>${w}</small></button>`;
 return`<div class="nl" id="nlroot"><div class="nll"><div class="nls" role="group" aria-label="League type">${mode(1,'QUICK LEAGUE','8 teams, 7 games')}${mode(0,'FULL SEASON',!qk&&cf?L.teams.length+' teams, '+cf.games+' games':'32 teams, 17 games')}</div>
 <div class="nlh1" id="nltt">${title(L)}</div><div class="nlw" id="nlwl">${L?helmets(L):`<p class="kno" role="alert">${hmEsc(o.msg||'This shape does not work.')}</p>`}</div>
 <button type="button" class="nlo" data-nlo="1" aria-haspopup="dialog"><span>${hmEsc(cap(nm))}${eng?', '+eng:''}</span><b>OPTIONS</b></button>${MLG.none()?`<div class="nlj"><button type="button" data-ln="join">JOIN A FRIEND'S LEAGUE</button><button type="button" data-hm="bks">SAVES</button></div>`:''}</div>
 <div class="nlr"><div id="nlmn">${L?man(L):''}</div><button type="button" class="kbt y nlhm" data-shh="home">HOME</button><button type="button" class="kgo" ${L?'data-act2="start"':''}${!L||HOME.saving?' disabled':''}>${HOME.saving?'SAVING...':'START LEAGUE'}</button></div>
 <div class="nlp${D.pan===2?' mo':''}" role="dialog" aria-label="${D.pan===2?'More options':'Options'}"${D.pan?'':' hidden'}><div class="kpt"><b>${D.pan===2?'MORE OPTIONS':'OPTIONS'}</b><button type="button" class="kx" data-nlo="0" aria-label="${D.pan===2?'Back':'Close'}">${KC.X}</button></div>
 <div class="nlg n1"><label class="nli"><span>NAME</span><input id="lgn" aria-label="League name" maxlength="16" value="${hmEsc(nm)}" autocomplete="off" spellcheck="false"></label>${hmEngRow()}${qk?'':o.size+'<button type="button" class="btn alt" data-nlo="2">MORE OPTIONS</button>'}</div><div class="nlg n2">${qk?'':o.more}</div></div></div>`}
function wall(){const L=hmDraft(),w=$('nlwl');if(!L||!w)return;w.innerHTML=helmets(L);$('nltt').innerHTML=title(L);$('nlmn').innerHTML=man(L)}
/* the wall and the player change without drawing the page again, so the ring and the place stay */
/* v6.75 (#914, owner: yes): the first league. Four stars, 'Easier'; none: the nearest easier one. His own pick stays, also after a look at the other kind of league */
const OWN=new WeakMap(),easy=L=>{const V=vals(L);if(!V.length)return 0;const st=L.teams.map((_,i)=>{const v=hmTeamOv(L,i);return v==null?0:rtStarN(v,V)});for(const n of[4,5,3,2]){const i=st.indexOf(n);if(i>=0)return i}return 0};
function nlFirst(L){try{if(rdVis().length||HOME.cpy)return;const o=OWN.get(L);HOME.pick=o&&L.teams[o.i]&&L.teams[o.i].name===o.n?o.i:easy(L)}catch(e){quiet('nlg:first',e)}}
function pickT(i){HOME.pick=i;{const L=hmDraft();if(L&&L.teams[i])OWN.set(L,{i,n:L.teams[i].name})}D.for=HOME.fmt+'|'+i;const w=$('nlwl');w.querySelectorAll('[data-pick]').forEach(b=>{const on=+b.dataset.pick===i;b.classList.toggle('on',on);b.setAttribute('aria-pressed',on)});$('nlmn').innerHTML=man(hmDraft())}
function pan(n){D.pan=n;const e=document.querySelector('#nlroot .nlp');if(!e)return;hmName();e.hidden=!n;e.classList.toggle('mo',n===2);e.querySelector('.kpt b').textContent=n===2?'MORE OPTIONS':'OPTIONS';if(!n)renderHome();const f=document.querySelector(n===2?'#nlroot .n2 button':n?'#nlroot .n1 button':'#nlroot [data-nlo]');if(f)f.focus({preventScroll:true})}
function nlgEsc(){if(!D.pan||!$('nlroot'))return false;pan(D.pan===2?1:0);return true}
$('menu').addEventListener('click',e=>{const b=e.target.closest('button');if(!b||!b.closest('#nlroot'))return;const d=b.dataset;
 if(d.nlo){const n=+d.nlo;if(!n)nlgEsc();else pan(n)}else if(d.nlp){D.pg+=+d.nlp;D.pg=(D.pg+pages(hmDraft()))%pages(hmDraft());wall();const f=document.querySelector(`[data-nlp="${d.nlp}"]`);if(f)f.focus({preventScroll:true})}else if(d.shh)shHd(d.shh)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&UI.scr==='menu'&&HOME.tab==='new'&&nlgEsc())e.preventDefault(),e.stopPropagation()},true);
return{html:nlgHtml,wall,pick:pickT,first:nlFirst,esc:nlgEsc,_d:D}})();

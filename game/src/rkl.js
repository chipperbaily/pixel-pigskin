/* v5.20 (#271 2): THE RANKED SCREEN in the stadium look (the canvas: RANKED iPad, phone sideways, phone upright, before placement, game in progress).
   Top bar: RANKED, FRIENDS, HOME at the top right. The hero (big badge, rank, rating, the bar to the next rank), the next game (helmets, the settings,
   PLAY RANKED and the stakes from rkDelta), the last games, HOW RANKED WORKS. Not built yet, so no slot: the daily challenge (#264), the career tiles,
   RANK PROTECTED and the named rival (#263). Layouts by CSS only (css-kit.css .rks): one column upright, three columns sideways, two on an iPad. */
const rkNum=n=>(n>0?'+':n<0?'−':'')+Math.abs(n);
const rkLv=v=>(Math.floor(v*10)/10).toFixed(1),rkLvN=v=>RK_RANKS[clamp(Math.floor(+v||1)-1,0,RK_RANKS.length-1)][0],rkBotT=v=>rkLvN(v)+' bot · '+rkLv(v);   /* v5.83 (#513): the rank this bot belongs to, then its level: "BRONZE bot · 2.0" */
/* a helmet facing right (flip: facing left); c = {sh: shell, st: stripe, fm: facemask, lg: logo colour} */
/* THE helmet (v5.68, #413: one drawing for my team, friends, rivals and DAILY; it was drawn twice): h = {shell, stripe, mask, line}, inner = what sits on the shell (a logo, the rank badge) */
function rkHelmet(h,px,o){o=o||{};return`<svg class="rkhelm${o.cls?' '+o.cls:''}" width="${px}" height="${Math.round(px*.83)}" viewBox="0 0 96 80"${o.flip?' style="transform:scaleX(-1)"':''} ${o.lab?`role="img" aria-label="${hmEsc(o.lab)}"`:'aria-hidden="true"'}><path d="M10 52 C6 24 28 6 52 8 C74 10 88 26 86 46 L70 46 L66 58 L30 60 L22 54 Z" fill="${h.shell}" stroke="#0b0b12" stroke-width="3"/>${h.stripe&&h.stripe!==h.shell?`<path d="M34 10 C44 16 48 34 44 58" fill="none" stroke="${h.stripe}" stroke-width="7"/>`:''}<path d="M70 40 H92 M70 50 H92 M84 36 V56" fill="none" stroke="${h.mask}" stroke-width="5"/>${o.inner||''}</svg>`}
/* a team that has no logo art (a rival, DAILY's team): a dot in its logo colour */
function rkHelm(c,px,flip,lab){c=c||{};const sh=c.sh||'#59606e',st=c.st||'#30353f';return rkHelmet({shell:sh,stripe:st,mask:c.fm||'#ffffff'},px,{flip,lab,inner:`<circle cx="60" cy="30" r="7" fill="${c.lg||st}"/>`})}
/* the bot's helmet in its rank's colours (#263 will give it a name and a team) */
const rkBotHelm=(r,px)=>{const c=rkCol(r==null?200:r);return rkHelm((typeof rkuRivalHelm==='function'&&rkuRivalHelm(rkRival(r==null?200:r)))||{sh:c[1],st:c[3],fm:'#ffffff',lg:c[2]},px,true,(typeof rkRival==='function'?rkRival(r).n:'Level '+rkLv(r==null?2:rkLevel(r))+' bot')+' helmet')};
const rkStakes=r=>[['Win by 20+',20,0],['Win by 1',1,0],['Lose by 1',0,1],['Lose by 20+',0,20]].map(([l,a,b])=>[l,Math.max(100,r+rkDelta(r,a,b))-r]);   /* v5.22 (#277 1): a rating never goes below 100, as HOW RANKED WORKS says */
function rkLastHtml(st,n){const h=st.hist.slice(0,n);if(!h.length)return'';
 return h.map(g=>{const w=!g.ff&&g.me>g.op,note=[g.ot?'OT':'',g.up?'RANK UP':''].filter(Boolean).join(' · ');   /* v5.25 (#289 2): a placement row leaves the level out (always the level 2 bot) so 'placed N' fits; v5.22 (#277 2): FORFEIT in place of the score; a placement shows 'placed N' in a neutral colour */
  return`<li class="rkgm"><span class="rkwl ${w?'w':'l'}">${w?'W':'L'}</span><b class="rksc">${g.ff?'FORFEIT':g.me+'-'+g.op}</b><span class="rkop">${[g.pl?'':`${rkLvN(g.lv)} · ${rkLv(g.lv)}`,note].filter(Boolean).map(x=>`<i>${x}</i>`).join(' <i>·</i> ')}</span><b class="rkd ${g.pl?'rkneu':g.d>=0?'rkpos':'rkneg'}">${g.pl?'placed '+g.r:rkNum(g.d)}</b></li>`}).join('')}
/* the saved game in progress: score, quarter and clock (what gsPeek can read) */
function rkProg(){try{const o=rkSaved();if(!o)return null;const p0=S;S=o.S;let g=null;try{g=gsPeek(RK_ID)}finally{S=p0}const G0=g&&g.g;if(!G0)return null;
 const ql=G0.qLen||90,q=G0.ot?'OT':'Q'+clamp(Math.ceil((ql*4-G0.clock)/ql+.0001),1,4),cl=G0.ot?Math.max(0,G0.clock|0):Math.max(0,Math.round(G0.clock-ql*(4-clamp(Math.ceil((ql*4-G0.clock)/ql+.0001),1,4))));
 return{me:G0.me|0,op:G0.op|0,q,clk:Math.floor(cl/60)+':'+String(cl%60).padStart(2,'0'),opn:(G0.opp&&G0.opp.name)||(o.S&&o.S.oppName)||'BOT'}}catch(e){return null}}
rkHtml=function(msg){const st=rkLoad(),r=st.r,pl=r==null,ix=rkRankIx(r),sv=rkSaved(),k=rkKey(r),col=RKBD.R[k],nx=ix>=0&&ix<9?RK_RANKS[ix+1][0]:'',lo=pl?0:(ix+1)*100;
 const pct=pl?0:ix>=9?100:Math.round(r%100),lv=pl?2:rkLevel(r),spd=pl?rkSpeed(200):rkSpeed(r);
 const top0=n3OnOld(),top=`<div class="rktop"><h1 class="mh">RANKED</h1><span class="rkfill"></span>${typeof rtBtn==='function'?rtBtn():''}<button class="btn alt rktb" data-rk="fd">FRIENDS${fdDot()}</button><button class="btn alt rktb rkhome" data-rk="home">HOME</button></div>${top0}`;
 const m=msg?`<div class="rkmsg" role="status">${hmEsc(msg)}</div>`:'';
 const ink=`style="--rkh:${col[2]};--rkd:${col[3]}"`;
 const hero=pl?`<section class="rkc rkhero" ${ink}>${rkBadgeK(0,110,{big:1})}<div class="rknm">NOT PLACED YET</div><div class="rksub">Your first game decides where you start.</div></section>`
  :`<section class="rkc rkhero" ${ink}>${rkBadgeK(k,110,{big:1,shine:1,ribbon:1})}<div class="rknm">${hmEsc(col[0])}</div><div class="rkrat"><b>${r}</b><span>RATING</span></div>
   ${sv?'<div class="rksub">Rating changes when this game ends.</div>':`<div class="rkbarw"><span class="rklo">${lo}</span><div class="rkbar" role="img" aria-label="${ix>=9?'Top rank':pct+' of 100 to '+nx}"><i style="width:${pct}%"></i></div>${ix<9?rkBadgeK(k+1,30):''}</div>
   <div class="rksub">${ix>=9?'The top rank. Every 100 points makes the bot team stronger.':`<b>${100-pct}</b> to ${hmEsc(nx)}`}</div>`}</section>`;
 const chips=`<div class="rkchips"><span>${rkBotT(lv)}</span><span>Speed ${spd.toFixed(1)}</span><span>90-second quarters</span><span>No ties</span></div>`;
 const me=typeof rtHelm==='function'?`<button type="button" class="rkedit" data-rt="open" aria-label="Edit my ranked team">${rtHelm(64)}<span>EDIT</span></button>`:'';
 const vs=`<div class="rkvs">${me}${me?'<span class="rkvst">VS</span>':''}${rkBotHelm(pl?200:r,64)}<div class="rkvsi"><div class="rklab">${pl?'PLACEMENT GAME':'NEXT GAME'}</div><div class="rkopn">${typeof rkRival==='function'?hmEsc(rkRival(pl?200:r).n):''}</div>${typeof rtLine==='function'?rtLine():''}${chips}</div></div>`;
 let next;
 if(sv){const p=rkProg(),ff=pl?'counts as a loss by 20 (placed at '+rkPlace(0,20)+')':'counts as a loss by 20 ('+rkNum(Math.max(100,r+rkDelta(r,0,20))-r)+')';
  next=`<section class="rkc rknext rkprog"><div class="rklab"><i class="rklive"></i>GAME IN PROGRESS</div>
   ${p?`<div class="rkscore"><div><small>${hmEsc(String(p.opn).toUpperCase())}</small><b>${p.op}</b></div><div class="rkclk"><small>${p.q}</small><b>${p.clk}</b></div><div><small>YOU</small><b>${p.me}</b></div></div>`:''}
   <button class="btn rkgo" data-rk="resume">RESUME</button>
   <div class="rkffw">${RKD.ffAsk?`<button class="btn xs dax" data-rk="ff2">YES, FORFEIT</button><button class="btn xs alt" data-rk="ff0">KEEP PLAYING</button>`:`<button class="btn xs alt" data-rk="ff1">FORFEIT</button>`}<span>${RKD.ffAsk?'Forfeit '+ff+'?':'Forfeit '+ff+'. Asks once more before it ends the game.'}</span></div></section>`}
 else next=`<section class="rkc rknext">${vs}<div class="rkplay"><button class="btn rkgo" data-rk="play">${pl?'PLACEMENT GAME':'PLAY RANKED'}</button>
   ${pl?'':`<div class="rkstk">${rkStakes(r).map(s=>`<span>${s[0]} <b class="${s[1]>=0?'rkpos':'rkneg'}">${rkNum(s[1])}</b></span>`).join('')}</div>`}</div></section>`;
 const where=pl?`<section class="rkc rkwhere"><div class="rklab">WHERE YOU COULD START</div><div class="rkw3">${[1,2,3].map(i=>rkBadgeK(i,40,{label:true})).join('')}</div><div class="rksub">Lose big: COPPER. Close game: BRONZE. Win big: SILVER.</div></section>`:'';
 const last=rkLastHtml(st,5);
 const side=`<section class="rkc rklast">${sv?'<div class="rksub">A new ranked game can\'t start until this one is finished or forfeited.</div>':''}<div class="rklab">LAST GAMES</div>
  ${last?`<ul class="rkgms">${last}</ul>`:'<div class="rksub">Your last games show here after your first game.</div>'}<button type="button" class="rklink" data-rk="how">HOW RANKED WORKS</button></section>`;
 return`<div class="rks${pl?' rkpl':''}${sv?' rkip':''}">${top}${m}<div class="rkg">${hero}${next}${where}${side}</div></div>`};
/* forfeit from the RANKED screen asks once more (the in-game leave panel already asks) */
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rk]');if(!b)return;const a=b.dataset.rk;
 if(a==='ff1'){RKD.ffAsk=1;RKD.ffKeep=1;rkOpen()}else if(a==='ff0'){RKD.ffAsk=0;rkOpen()}else if(a==='ff2'){RKD.ffAsk=0;rkForfeit()}}catch(x){quiet('rkl:on click',x)}});
{const o0=rkOpen;rkOpen=function(){if(!RKD.ffKeep)RKD.ffAsk=0;RKD.ffKeep=0;return o0.apply(this,arguments)}}
/* the history row remembers overtime and a rank-up (the LAST GAMES notes) */
{const a0=rkApply;rkApply=function(me,op,how){const a=a0.apply(this,arguments);try{const st=rkLoad(),h=st.hist[0];if(h){if(G&&G.ot&&how==='game')h.ot=1;if(a.up)h.up=1}
 st.pk=Math.max(st.pk|0,a.r0|0,a.r1|0);rkSave()}catch(e){quiet('rkl:rkApply',e)}return a}}   /* pk: the peak rating (MY RANKED TEAM unlocks go by it) */
const rkPeak=()=>{const st=rkLoad();return st.r==null?null:Math.max(st.pk|0,st.r|0)};

/* ---- v5.20 (#271 1): the rank-up on the post screen: the old badge flips into the new one with a flash and a few sparks, about 1.5 s, tap to skip.
   A rank down swaps quietly. The fanfare only with sound on. ---- */
function rkUpAnim(k0,k1){const w=$('post')&&$('post').querySelector('.rkpost .rkbw');if(!w)return;
 w.innerHTML=`<span class="rkflip"><span class="rkf0">${rkBadgeK(k0,96)}</span><span class="rkf1">${rkBadgeK(k1,96,{big:1,shine:1,ribbon:1})}</span></span><i class="rkflash"></i>${'<i class="rkspk"></i>'.repeat(8)}`;
 w.classList.add('rkanim');const done=()=>{w.classList.remove('rkanim');w.classList.add('rkdone')};const t=setTimeout(done,1500);
 w.addEventListener('click',()=>{clearTimeout(t);done()},{once:true});try{sfx('td')}catch(e){quiet('rkl:rkUpAnim',e)}}
{const p0=endGameShow;endGameShow=function(d){const out=p0.apply(this,arguments);try{if(G&&G.rk&&G.rkDone){const a=G.rkDone,b=$('post')&&$('post').querySelector('.rkpost .rkbdg');
 if(b){const w=document.createElement('span');w.className='rkbw';b.replaceWith(w);
  if(a.up)rkUpAnim(rkKey(a.r0),rkKey(a.r1));else w.innerHTML=rkBadgeK(rkKey(a.r1),96,{big:1,shine:1,ribbon:1})}}}catch(e){quiet('rkl:endGameShow',e)}return out}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RKBD,rkHomeBtn,rkBadgeK,rkKey,rkHelm,rkProg,rkPeak,rkUpAnim,rkStakes})}catch(e){quiet('rkl:start',e)}})}catch(e){quiet('rkl:start',e)}

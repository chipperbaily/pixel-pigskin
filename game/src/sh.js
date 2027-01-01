/* ---------- v2.01 UI step 2: the nav shell. One function (shDraw) draws the nav, the header and the sub-tab strip for every DESTINATION screen (SHD in p1.js); the CSS is the "nav shell" block at the end of head.html.
   Which tab is lit is a pure function of UI.scr (and HOME.tab on the home screen), so a tile, the nav and a test all go through the same openers (renderHub, lgOpenStand, openCoach, openLook, openHelp, glOpen, openDesigner, openSet, openExh, openMenu) and nothing has to be kept in sync. ---------- */
const SHL={tm:'coach'}; /* the last TEAM screen, for the tab (v2.53: TEAM = coach | ros; LOOK, EXHIB and SETTINGS are menu items of their own and MORE is gone) */
const SH_SV={ball:'<path d="M2 12C5 5 19 5 22 12 19 19 5 19 2 12Z"/><g fill="var(--nbg)"><rect x="7" y="11" width="2" height="2"/><rect x="11" y="11" width="2" height="2"/><rect x="15" y="11" width="2" height="2"/></g>',trophy:'<path d="M7 3h10v2h4v3c0 3-2 5-5 5-1 1-2 2-3 2v3h4v3H7v-3h4v-3c-1 0-2-1-3-2-3 0-5-2-5-5V5h4zM7 7H5c0 2 1 3 2 4zm10 0v4c1-1 2-2 2-4z"/>',team:'<circle cx="12" cy="6.500" r="3.500"/><circle cx="4.500" cy="9" r="2.500"/><circle cx="19.500" cy="9" r="2.500"/><path d="M6 21v-5c0-3 2.500-5 6-5s6 2 6 5v5zM0 20v-4c0-2 1.500-3.500 4-3.500l1 .2c-.6 1-1 2.100-1 3.300v4zM24 20v-4c0-2-1.500-3.500-4-3.500l-1 .2c.6 1 1 2.100 1 3.300v4z"/>',shirt:'<path d="M8 3 2 7l2 5 3-1v10h10V11l3 1 2-5-6-4c-1 2-2 3-4 3S9 5 8 3Z"/><path d="M23 6.500 13.500 16l-1 3.500 3.500-1L24 10z" fill="var(--c-y0)" stroke="var(--nbg)" stroke-width="1"/>',gear:'<path fill-rule="evenodd" d="M10 2h4l.6 2.700 1.900.8 2.400-1.500 2.800 2.800-1.500 2.400.8 1.900L24 12v2l-3 .8-.8 1.900 1.500 2.400-2.800 2.800-2.400-1.500-1.900.8L14 24h-4l-.6-2.800-1.900-.8-2.400 1.500-2.800-2.800 1.500-2.400-.8-1.900L0 14v-4l3-.7.8-1.900L2.300 5l2.800-2.800 2.400 1.500 1.900-.8zM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z"/>'};
const shIc=n=>`<svg class="ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">${SH_SV[n]}</svg>`;
/* v5.96 (#608, group 2) THE LEAGUE MENU: GAME, LEAGUE, TEAM, DESIGN (v6.06; BOOK is gone, owner). QUICK and SETTINGS are on HOME. Short names for the rail and the bottom bar, long names for the iPad sidebar. HOME context (UI.hm: a screen opened from HOME) has no menu, only a plain header with a HOME button.
   In a league there is no header: #sub holds the page's tabs, the league's name (a tap: another league, this league's settings) and HOME; the NEXT GAME page has its own HOME. */
const SH_LG=[['game','GAME','NEXT GAME','ball'],['league','LEAGUE','LEAGUE','trophy'],['team','TEAM','TEAM','team'],['design','DESIGN','DESIGN','shirt'],['setup','SETUP','SETUP','gear']];
const SH_ON={hub:'game',stand:'league',coach:'team',ros:'team',look:'team',xex:'exh',exh:'exh',gset:'set'};
const SH_TT={hub:'NEXT GAME',stand:'LEAGUE',book:'PLAYBOOK',coach:'UPGRADES',ros:'ROSTER',look:'LOOK',gset:'SETTINGS',exh:'SCRIMMAGE',xex:'SCRIMMAGE',help:'TRAINING ROOM'};
const SH_HT={lg:'MY LEAGUES',new:'NEW LEAGUE',ex:'SCRIMMAGE',cz:'CUSTOMIZE',help:'TRAINING ROOM'};   /* the title of a screen opened from HOME that is drawn in #menu */
const shTeamSubs=()=>[['coach','UPGRADES'+(n=>n?`<i class="shn">${n>9?'9+':n}</i>`:'')(shBuy())],['ros','ROSTER'],['stats','STATS']];
const shDress=()=>!!(S&&S.lg&&(!S.lnk||S.lnk.l2));   /* DESIGN = the league team's MY TEAM screen; a linked league can dress only my team, and only from layout 2 (v2.98) */
/* v2.03: LEAGUE has sub-tabs of its own (lgSubs in lg.js) whose lit tab is the screen's own state (ST.tab, BK.sub); v2.53: SETTINGS has its four tabs */
const shSubs=on=>on==='league'?lgSubs():on==='team'?shTeamSubs():null;   /* v4.38 (bulletin #93): BOOK has its own OFFENSE / DEFENSE top bar and SETTINGS its own category rail, so neither has sub-tabs here */
const shSubOn=(on,k)=>on==='league'?ST.tab===k:on==='set'?HS.set===k:k==='stats'||k==='ros'?TMS.on(k):k===UI.scr;
function shDraw(){
 const nv=$('nav');if(!nv||!UI.sh||UI.bare)return; /* the nav and header exist only for destination screens (and not for standings opened from SEASON END) */
 const hm=!!UI.hm||!S;$('app').classList.toggle('lgn',!hm);$('app').classList.toggle('nohd',hm&&(UI.scr==='book'||UI.scr==='help'||UI.scr==='menu'&&/^(new|help|lg)$/.test(HOME.tab)));   /* the PLAYBOOK, NEW LEAGUE and HOW TO PLAY have their own HOME (v5.98) */
 try{const k=UI.scr+'/'+(UI.scr==='menu'?HOME.tab:'');if(UI.shk!==undefined&&UI.shk!==k){const a=$('app');a.classList.add('swp');clearTimeout(UI.shT);UI.shT=setTimeout(()=>a.classList.remove('swp'),170)}UI.shk=k}catch(e){quiet('sh:shDraw',e)} /* v2.49: a quick 120 ms slide-fade on a screen or tab change (CSS, off under reduced motion) */
 if(UI.scr==='coach'||UI.scr==='ros')SHL.tm=UI.scr;
 const on=UI.scr==='gset'?HS.set==='lg'?'setup':'set':SH_ON[UI.scr],lr=!hm&&S.lnk?MLG.ready():false;
 const items=hm?[]:SH_LG.filter(x=>x[0]==='design'?shDress():x[0]==='setup'?hsHasLg():x[0]!=='league'||S&&S.lg),nb=hm?0:shBuy(); /* a classic game has no standings */
 nv.innerHTML=items.map(([k,s,l,i])=>`<button type="button" class="${k===on?'on':''}" data-shn="${k}" aria-label="${l}${k==='team'&&nb?', '+nb+' upgrade'+(nb>1?'s':'')+' you can buy':''}"${k===on?' aria-current="page"':''}>${shIc(i)}${k==='team'&&nb?`<i class="shn">${nb>9?'9+':nb}</i>`:k==='league'&&lr?'<i class="shn">!</i>':''}<span class="s">${s}</span><span class="l">${l}</span></button>`).join('');
 const t=UI.scr==='menu'?(SH_HT[HOME.tab]||'PIXEL PIGSKIN'):(SH_TT[UI.scr]||''),tp=$('top');
 if(hm){
  tp.className='';tp.style.removeProperty('--tcp');tp.removeAttribute('style');tp.style.setProperty('--acc','#ffd400');
  try{tmSync();if(TM.col){tp.className='tc';tp.setAttribute('style',hsVars(TM.col))}}catch(e){quiet('sh:shDraw',e)}   /* v5.10 (#225 B): TEAM COLORS on HOME's header too */
  tp.innerHTML=`<div class="ttl"><b>${hmEsc(t)}</b><small>PIXEL PIGSKIN</small></div><button type="button" class="hcb" data-shh="home">HOME</button>`}
 else{tp.className='';tp.removeAttribute('style');tp.innerHTML=''}
 shNavFit();
 const sub=hm&&on!=='set'?null:shSubs(on);
 const tb=sub?sub.map(([k,l])=>`<button type="button" role="tab" class="${shSubOn(on,k)?'on':''}" aria-selected="${shSubOn(on,k)}" data-shs="${k}">${l}</button>`).join(''):'';
 $('sub').classList.toggle('sub1',on==='team'&&!hm);$('sub').innerHTML=hm?tb:on==='game'||on==='book'?'':`${tb?`<div class="shtb" role="tablist">${tb}</div>`:`<b class="shtt">${on==='set'?'<button type="button" class="hcb" data-shh="lg">BACK</button>':''}${hmEsc(t)}</b>`}${on==='team'?TMS.head():''}<div class="shrt">${on==='league'&&S.lg&&LGX.bar()!=='lg'?LGX.bar()||'':on==='league'&&S.lg?`<button type="button" class="hcb shlg" data-shh="lgm" aria-expanded="${!!SHM_O}" aria-haspopup="true"><span>${hmEsc(LG().name)}</span><svg width="14" height="10" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 1l6 7 6-7" fill="none" stroke="var(--c-ttn)" stroke-width="3"/></svg></button>`:''}<button type="button" class="hcb" data-shh="home">HOME</button></div>${SHM_O&&on==='league'?shLgMenu():''}`}
/* how many upgrades he can buy now; none while the coach spends (AUTO) */
let SHM_O=false;
function shBuy(){try{return!S||upAuto()&&!S.lnk||S.over&&S.lnk?0:hbBuy()}catch(e){quiet('sh:shBuy',e);return 0}}
/* behind the league's name: another league, this league's settings (rename, back up, delete, a linked league's code), and the offer to keep it safe online */
function shLgMenu(){const safe=(()=>{try{return S.lnk||S.sbx||bkSafe(S.id)}catch(e){return true}})();return`<div class="shmn" role="menu"><button type="button" role="menuitem" data-shh="sw">SWITCH LEAGUE</button>${safe?'':'<button type="button" role="menuitem" data-shh="safe">KEEP IT SAFE</button>'}</div>`}
/* v2.71 B13: every nav tab has its label; when the seven labels do not fit in a phone's bottom bar, only the selected tab keeps its label */
function shNavFit(){try{const nv=$('nav');if(!nv)return;nv.classList.remove('nl1');if(!nv.getClientRects().length)return;
 if([...nv.querySelectorAll('button')].some(b=>{const s=b.querySelector('.s');return s&&getComputedStyle(s).display!=='none'&&s.scrollWidth>b.clientWidth-2}))nv.classList.add('nl1')}catch(e){quiet('sh:shNavFit',e)}}
window.addEventListener('resize',()=>{try{shNavFit()}catch(e){quiet('sh:on resize',e)}});try{if(window.ResizeObserver&&$('nav'))new ResizeObserver(()=>shNavFit()).observe($('nav'))}catch(e){quiet('sh:start',e)}
/* after a tab change the page is redrawn, so the focus goes back to the tab that was used (a keyboard user stays where they were) */
function shFocus(sel){if(!UI.sh||UI.bare)return;const b=document.querySelector(sel+' button.on');if(b)try{b.focus({preventScroll:true})}catch(e){quiet('sh:shFocus',e)}}
function shGo(k){const c=UI.scr;UI.hm=false;HS.home=false; /* the league menu: each item opens an existing screen; nothing is rebuilt */
 if(k==='game'){if(c!=='hub')renderHub()}
 else if(k==='league'){if(c!=='stand'){lgOpenStand();shFocus('#sub');return true}} /* v2.03: a new screen with sub-tabs puts the focus on its first sub-tab */
 else if(k==='team'){if(c!=='coach'&&c!=='ros')(SHL.tm==='ros'&&S?openRoster:openCoach)()}
 else if(k==='design'){openLook();return true}   /* v6.06 (#617): MY TEAM on the league's team; the PLAYBOOK is in HOW TO PLAY and behind PLAY CALL */
 else if(k==='setup'){MLG.setup();shFocus('#nav');return true}
 shFocus('#nav')}
/* v2.71 A4: a tab change (nav tab, sub-tab) opens the new view at the top. A button that redraws the same screen in place keeps the place (v2.70 KEEP THE PLACE below); a tab is not that, so the place is dropped here. The scroller is set again one frame later in case the screen finishes drawing then. */
function shTop(){try{KP.k=null;const f=()=>document.querySelectorAll('#app .screen,#menu,#mbody,#view').forEach(e=>{if(e.scrollTop)e.scrollTop=0});f();requestAnimationFrame(f)}catch(e){quiet('sh:shTop',e)}}
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.shn==null)return;if(!shGo(b.dataset.shn))shFocus('#nav');shTop()};
/* v2.53: HOME (the home screen) and SWITCH (MY LEAGUES) on the header */
const shHd=k=>{const o=SHM_O;SHM_O=false;if(k==='cf-'||k==='cf+'){LGX.act(k);shDraw();const f=$('sub').querySelector(`[data-shh="${k}"]`);if(f)f.focus({preventScroll:true});return}if(k==='home')openHome();else if(k==='lgm'){SHM_O=!o;shDraw();const f=$('sub').querySelector(SHM_O?'.shmn button':'.shlg');if(f)f.focus({preventScroll:true})}else if(k==='lg'){lgOpenStand();shFocus('#sub')}else if(k==='safe'){UI.hm=false;renderHub();if(acEmail()&&acCanMove(S))acMoveAsk();else cgShow('offer',S.id)}else openMenu()};
$('top').onclick=e=>{const b=e.target.closest('button');if(b&&b.dataset.shh)shHd(b.dataset.shh)};
document.addEventListener('pointerdown',e=>{if(SHM_O&&!e.target.closest('.shmn,.shlg')){SHM_O=false;shDraw()}});
document.addEventListener('keydown',e=>{if(SHM_O&&e.key==='Escape'){shHd('lgm');e.stopPropagation()}},true);
$('sub').onclick=e=>{const b=e.target.closest('button'),k=b&&b.dataset.shs;if(b&&b.dataset.shh){shHd(b.dataset.shh);return}if(!k)return;if(UI.scr==='stand'){KP.k=null;lgTab(k);shFocus('#sub');return}shTop();   /* the league pages set their own place (a long ranking opens at his team) */
 if(UI.scr==='gset'){hsSetTab(k);shFocus('#sub');shTop();return}
 if(k==='coach'){if(UI.scr!=='coach')openCoach()}else if(k==='ros')openRoster();else if(k==='stats'){TMS.stats();return}
 shFocus('#sub');shTop()};
/* v2.71 B12: the focus ring is for the keyboard. html.kb is on after a key press and off after the next tap or click. */
document.addEventListener('keydown',e=>{if(e.key==='Tab'||e.key==='Enter'||e.key===' '||/^Arrow/.test(e.key))document.documentElement.classList.add('kb')},true);
document.addEventListener('pointerdown',()=>document.documentElement.classList.remove('kb'),true);
document.addEventListener('mousedown',()=>document.documentElement.classList.remove('kb'),true);

/* ----- v2.70 KEEP THE PLACE. A button tapped on a scrolled screen that is then drawn again in place (NEW LEAGUE, SETTINGS, the team sheets, a tab's own buttons ...) used to snap the screen back to the top. One listener serves every screen: before the screen's own handler it notes the button and its scroller's place; after the handler, when the button was replaced by a new copy of itself and the same screen is showing, it puts the scroller back where it was if the redraw dropped it. A button that is gone (a different screen opened) or still the same node (nothing was drawn again) is left alone. ----- */
const KP={k:null};
const kpKey=()=>[UI.scr,typeof HOME!=='undefined'?HOME.tab:'',typeof HOME!=='undefined'&&HOME.cz?HOME.cz.step:''].join('|');
function kpScroller(e){for(;e&&e!==document.body&&e.nodeType===1;e=e.parentElement){if(e.scrollHeight>e.clientHeight+2){const o=getComputedStyle(e).overflowY;if(o==='auto'||o==='scroll')return e}}return null}
function kpSig(b){if(b.id)return'#'+b.id.replace(/[^\w-]/g,'\\$&');const a=[...b.attributes].filter(x=>x.name.slice(0,5)==='data-');if(!a.length)return null;return b.tagName.toLowerCase()+a.map(x=>'['+x.name+'="'+String(x.value).replace(/["\\]/g,'\\$&')+'"]').join('')}
const kpAll=s=>{try{return[...document.querySelectorAll(s)].filter(x=>x.getClientRects().length)}catch(e){return[]}};
function kpNote(e){KP.k=null;try{const b=e.target&&e.target.closest?e.target.closest('button'):null;if(!b)return;const sc=kpScroller(b);if(!sc||sc.scrollTop<=0||sc.id==='ofs')return;   /* the offseason screens (full.js, lf.js) decide for themselves when a step starts at the top */
 const sig=kpSig(b);if(!sig)return;
 KP.k={b,sig,idx:Math.max(0,kpAll(sig).indexOf(b)),st:sc.scrollTop,key:kpKey()}}catch(x){KP.k=null}}
function kpPost(){const k=KP.k;KP.k=null;if(!k)return false;
 try{if(k.b.isConnected||k.key!==kpKey())return false;
  const l=kpAll(k.sig);if(!l.length)return false;const nb=l[Math.min(k.idx,l.length-1)],sc=kpScroller(nb);if(!sc)return false;
  const want=k.st;if(sc.scrollTop<want-2)sc.scrollTop=want;
  requestAnimationFrame(()=>{try{if(sc.isConnected&&sc.scrollTop<want-2&&sc.scrollTop<=1)sc.scrollTop=want}catch(x){quiet('sh:kpPost',x)}});return true}catch(x){return false}}
document.addEventListener('click',kpNote,true);
window.addEventListener('click',kpPost);
document.addEventListener('click',()=>{if(KP.k)setTimeout(kpPost,0)},true);

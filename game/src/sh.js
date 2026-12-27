/* ---------- v2.01 UI step 2: the nav shell. One function (shDraw) draws the nav, the header and the sub-tab strip for every DESTINATION screen (SHD in p1.js); the CSS is the "nav shell" block at the end of head.html.
   Which tab is lit is a pure function of UI.scr (and HOME.tab on the home screen), so a tile, the nav and a test all go through the same openers (renderHub, lgOpenStand, openCoach, openLook, openHelp, glOpen, openDesigner, openSet, openExh, openMenu) and nothing has to be kept in sync. ---------- */
const SHL={tm:'coach'}; /* the last TEAM screen, for the tab (v2.53: TEAM = coach | ros; LOOK, EXHIB and SETTINGS are menu items of their own and MORE is gone) */
const SH_IC={team:['.##..##.','.##..##.','........','###..###','###..###','###..###','.#....#.','........'],ball:['..####..','.#.##.#.','#.####.#','#..##..#','#.####.#','.#.##.#.','..####..','........'],trophy:['########','#.####.#','#.####.#','.######.','..####..','...##...','...##...','.######.'],
helmet:['..####..','.######.','########','###..###','###..###','#######.','.#####..','..###...'],book:['########','#......#','#.####.#','#......#','#.####.#','#......#','########','........'],
gear:['..#..#..','.######.','########','###..###','###..###','########','.######.','..#..#..'],list:['########','........','########','........','########','........','########','........'],
plus:['...##...','...##...','...##...','########','########','...##...','...##...','...##...'],vs:['#.....#.','##...##.','.##.##..','..###...','..###...','.##.##..','##...##.','#.....#.'],
shirt:['##....##','########','.######.','.######.','.######.','.######.','.######.','........'],q:['.#####..','##...##.','.....##.','...###..','..##....','........','..##....','..##....']};
const shIc=n=>`<svg class="ic" viewBox="0 0 8 8" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${SH_IC[n].map((r,y)=>[...r].map((c,x)=>c==='#'?`<rect x="${x}" y="${y}" width="1" height="1"/>`:'').join('')).join('')}</svg>`;
/* v2.53 THE LEAGUE MENU: seven items. Short names for the rail and the bottom bar, long names for the iPad sidebar. HOME context (UI.hm: a screen opened from HOME) has no menu at all, only a plain header with a HOME button. */
const SH_LG=[['game','GAME','NEXT GAME','ball'],['league','LEAGUE','LEAGUE','trophy'],['team','TEAM','MY TEAM','team'],['book','BOOK','PLAYBOOK','book'],['look','LOOK','CUSTOMIZE','shirt'],['exh','QUICK','QUICK PLAY','vs'],['set','SETTINGS','SETTINGS','gear']];
const SH_ON={hub:'game',stand:'league',book:'book',coach:'team',ros:'team',look:'look',xex:'exh',exh:'exh',gset:'set'};
const SH_TT={hub:'NEXT GAME',stand:'LEAGUE',book:'PLAYBOOK',coach:'UPGRADES',ros:'ROSTER',look:'LOOK',gset:'SETTINGS',exh:'QUICK PLAY',xex:'QUICK PLAY',help:'HOW TO PLAY'};
const SH_HT={lg:'MY LEAGUES',new:'NEW LEAGUE',ex:'QUICK PLAY',cz:'CUSTOMIZE',help:'HOW TO PLAY'};   /* the title of a screen opened from HOME that is drawn in #menu */
const shTeamSubs=()=>[['coach','UPGRADES'],...(S&&S.std?[['ros','ROSTER']]:[]),['stats','STATS']]; /* v2.53: LOOK is a menu item now */
/* v2.03: LEAGUE and BOOK have sub-tabs of their own (lgSubs in lg.js, boSubs in bo.js) whose lit tab is the screen's own state (ST.tab, BK.sub); v2.53: SETTINGS has its four tabs */
const shSubs=on=>on==='league'?lgSubs():on==='team'?shTeamSubs():null;   /* v4.38 (bulletin #93): BOOK has its own OFFENSE / DEFENSE top bar and SETTINGS its own category rail, so neither has sub-tabs here */
const shSubOn=(on,k)=>on==='league'?lgTabTop(ST.tab)===k:on==='book'?BOK.sub===k:on==='set'?HS.set===k:k===UI.scr;
function shDraw(){
 const nv=$('nav');if(!nv||!UI.sh||UI.bare)return; /* the nav and header exist only for destination screens (and not for standings opened from SEASON END) */
 const hm=!!UI.hm||!S;
 try{const k=UI.scr+'/'+(UI.scr==='menu'?HOME.tab:'');if(UI.shk!==undefined&&UI.shk!==k){const a=$('app');a.classList.add('swp');clearTimeout(UI.shT);UI.shT=setTimeout(()=>a.classList.remove('swp'),170)}UI.shk=k}catch(e){quiet('sh:shDraw',e)} /* v2.49: a quick 120 ms slide-fade on a screen or tab change (CSS, off under reduced motion) */
 if(UI.scr==='coach'||UI.scr==='ros')SHL.tm=UI.scr;
 const on=SH_ON[UI.scr];
 const items=hm?[]:SH_LG.filter(x=>(x[0]!=='book'||!!styShows('book'))&&(x[0]!=='league'&&x[0]!=='look'||(S&&S.lg))&&(x[0]!=='look'||!S.lnk||S.lnk.l2)); /* a classic game has no standings and nothing to dress; a linked league can dress only my team, and only from layout 2 (v2.98) */
 nv.innerHTML=items.map(([k,s,l,i])=>`<button type="button" class="${k===on?'on':''}" data-shn="${k}" aria-label="${l}"${k===on?' aria-current="page"':''}>${shIc(i)}<span class="s">${s}</span><span class="l">${l}</span></button>`).join('');
 const t=UI.scr==='menu'?(SH_HT[HOME.tab]||'PIXEL PIGSKIN'):(SH_TT[UI.scr]||''),tp=$('top');
 if(hm){
  tp.className='';tp.style.removeProperty('--tcp');tp.removeAttribute('style');tp.style.setProperty('--acc','#ffd400');
  try{tmSync();if(TM.col){tp.className='tc';tp.setAttribute('style',hsVars(TM.col))}}catch(e){quiet('sh:shDraw',e)}   /* v5.10 (#225 B): TEAM COLORS on HOME's header too */
  tp.innerHTML=`<div class="ttl"><b>${hmEsc(t)}</b><small>PIXEL PIGSKIN</small></div><button type="button" class="hcb" data-shh="home">HOME</button>`}
 else{
  let col=null,ln='',tn1='';
  try{const L=S.lg?LG():null;col=myC();tn1=S.name;ln=(L?[lgLabel(),hbRecP(L,L.me,L.rec[L.me],poMine())]:['CLASSIC SEASON '+S.season,hbRec(S)]).map(x=>`<span class="nb">${hmEsc(x)}</span>`).join(' · ')   /* v3.57: no league name here, so it fits one line upright */}catch(e){tn1=S.name||''}   /* v2.71: each part stays whole when the line wraps */
  const cr=S.credits==null?'':S.credits;
  tp.className='tc';tp.setAttribute('style',hsVars(col));try{tmSync()}catch(e){quiet('sh:shDraw',e)}
  tp.innerHTML=`<div class="ttl"><b>${hmEsc(tn1)}</b><small>${sc(ln)}</small></div><div class="tcr">${cr!==''&&!!styShows('credits')?`<span class="cr" aria-label="${cr} credits">CREDITS ${cr}</span>`:''}<button type="button" class="hcb" data-shh="sw">SWITCH</button><button type="button" class="hcb" data-shh="home">HOME</button></div>`}   /* v2.71 A2: HOME is always the far right button (same spot on every HOME screen); SWITCH sits to its left, or under it at 360 (column-reverse) */
 shNavFit();shHdrFit();
 const sub=hm&&on!=='set'&&on!=='book'?null:shSubs(on);   /* v3.22: the HOME playbook shows OFFENSE and DEFENSE too */
 $('sub').innerHTML=sub?sub.map(([k,l])=>`<button type="button" role="tab" class="${shSubOn(on,k)?'on':''}" aria-selected="${shSubOn(on,k)}" data-shs="${k}">${l}</button>`).join(''):''}
/* v2.71 B13: every nav tab has its label; when the seven labels do not fit in a phone's bottom bar, only the selected tab keeps its label */
function shNavFit(){try{const nv=$('nav');if(!nv)return;nv.classList.remove('nl1');if(!nv.getClientRects().length)return;
 if([...nv.querySelectorAll('button')].some(b=>{const s=b.querySelector('.s');return s&&getComputedStyle(s).display!=='none'&&s.scrollWidth>b.clientWidth-2}))nv.classList.add('nl1')}catch(e){quiet('sh:shNavFit',e)}}
/* v2.71 A2: the league header is one row in a phone held upright. When the team name does not fit beside HOME and SWITCH, SWITCH goes under HOME (right-aligned); when it still does not fit, the name takes two lines. */
function shHdrFit(){try{const tp=$('top');if(!tp||!tp.classList.contains('tc'))return;tp.classList.remove('sw2','nw');if(!tp.getClientRects().length)return;const b=tp.querySelector('.ttl b');if(!b)return;const cut=()=>b.scrollWidth>b.clientWidth+1;
 if(cut())tp.classList.add('sw2');if(cut())tp.classList.add('nw')}catch(e){quiet('sh:shHdrFit',e)}}
window.addEventListener('resize',()=>{try{shNavFit();shHdrFit()}catch(e){quiet('sh:on resize',e)}});try{if(window.ResizeObserver){if($('nav'))new ResizeObserver(()=>shNavFit()).observe($('nav'));if($('top'))new ResizeObserver(()=>{if(shHdrFit.w!==$('top').clientWidth){shHdrFit.w=$('top').clientWidth;shHdrFit()}}).observe($('top'))}}catch(e){quiet('sh:start',e)}
/* after a tab change the page is redrawn, so the focus goes back to the tab that was used (a keyboard user stays where they were) */
function shFocus(sel){if(!UI.sh||UI.bare)return;const b=document.querySelector(sel+' button.on');if(b)try{b.focus({preventScroll:true})}catch(e){quiet('sh:shFocus',e)}}
function shGo(k){const c=UI.scr;UI.hm=false;HS.home=false; /* the league menu: each item opens an existing screen; nothing is rebuilt */
 if(k==='game'){if(c!=='hub')renderHub()}
 else if(k==='league'){if(c!=='stand'){lgOpenStand();shFocus('#sub');return true}} /* v2.03: a new screen with sub-tabs puts the focus on its first sub-tab */
 else if(k==='team'){if(c!=='coach'&&c!=='ros')(SHL.tm==='ros'&&S&&S.std?openRoster:openCoach)()}
 else if(k==='book'){if(c!=='book'){BOK.sub='bo';openBook();shFocus('#sub');return true}} /* v2.03: BOOK is a screen; the designer is one tap away from it */
 else if(k==='look'){if(c!=='look')openLook()}
 else if(k==='exh'){if(c!=='xex')xexOpen()}
 else if(k==='set'){if(c!=='gset'){HS.set='play';openSet();shFocus('#sub');return true}}
 shFocus('#nav')}
/* v2.71 A4: a tab change (nav tab, sub-tab) opens the new view at the top. A button that redraws the same screen in place keeps the place (v2.70 KEEP THE PLACE below); a tab is not that, so the place is dropped here. The scroller is set again one frame later in case the screen finishes drawing then. */
function shTop(){try{KP.k=null;const f=()=>document.querySelectorAll('#app .screen,#menu,#mbody,#view').forEach(e=>{if(e.scrollTop)e.scrollTop=0});f();requestAnimationFrame(f)}catch(e){quiet('sh:shTop',e)}}
$('nav').onclick=e=>{const b=e.target.closest('button');if(!b||b.dataset.shn==null)return;if(!shGo(b.dataset.shn))shFocus('#nav');shTop()};
/* v2.53: HOME (the home screen) and SWITCH (MY LEAGUES) on the header */
$('top').onclick=e=>{const b=e.target.closest('button');if(!b||!b.dataset.shh)return;if(b.dataset.shh==='home')openHome();else openMenu()};
$('sub').onclick=e=>{const b=e.target.closest('button'),k=b&&b.dataset.shs;if(!k)return;shTop();
 if(UI.scr==='gset'){hsSetTab(k);shFocus('#sub');shTop();return}
 if(UI.scr==='stand'){lgTab(k);shFocus('#sub');shTop();return}if(UI.scr==='book'){boTab(k);shFocus('#sub');shTop();return}
 if(k==='coach'){if(UI.scr!=='coach')openCoach()}else if(k==='ros'){if(UI.scr!=='ros')openRoster()}else if(k==='stats'){glOpen();return}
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

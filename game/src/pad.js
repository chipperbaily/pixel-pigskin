/* ---------- v5.92 (#575): THE CONTROLLER AND THE KEYBOARD IN EVERY MENU ----------
   One way to move, pick and go back on every screen outside the field, for a controller (gp.js sends its presses here) and the arrow keys:
   up / down / left / right go to the nearest button that way, as it lies on the screen; A or Enter picks; B or Escape goes one screen back;
   LB / RB change the tabs of the screen, LT / RT the tabs above those; Y (or I) opens what the ⓘ button beside the picked one opens.
   There is no list of screens here: a button counts when it is really on top (elementFromPoint), so a new screen works by itself.
   On the field nothing changes: pnMenu() is false there, and the game keys and the pack's own pad stay as they were. */
const PNAV=(()=>{
const PN={sig:null,nav:0,dir:'',scr:'',prev:''};
const PN_Q='button,[role=button],a[href],input:not([type=hidden]),select,textarea,summary,[data-p]';
const PN_SKIP='.dci,.stI';   /* the ⓘ buttons: Y opens them (Tab still reaches them) */
/* true while a menu, a sheet or a panel has the screen (false on the field); #trno = PRACTICE's PICK A PLAY and PICK A DEFENSE (v6.56, #808: Escape there is BACK) */
function pnMenu(){try{return !DS.on&&(ctlOverlays().length>0||scrOvOn('ctrp')||scrOvOn('padw')||!!document.getElementById('n3card')||!!document.getElementById('trno')||!!PRC.panel()||!!QPX.panel()||!!document.querySelector('#tut .tur'))}catch(e){return false}}
function pnScr(e){for(e=e.parentElement;e&&e!==document.body;e=e.parentElement){const y=e.scrollHeight>e.clientHeight+2,x=e.scrollWidth>e.clientWidth+2;if(x||y){const o=getComputedStyle(e);if(y&&/auto|scroll/.test(o.overflowY)||x&&/auto|scroll/.test(o.overflowX))return e}}return null}
const pnHit=(e,x,y)=>{const h=document.elementFromPoint(x,y);return !!h&&(e===h||e.contains(h)||!!h.closest('label')&&h.closest('label').contains(e))};
function pnSees(e,r){r=r||e.getBoundingClientRect();if(r.right<=0||r.bottom<=0||r.left>=innerWidth||r.top>=innerHeight)return false;
 const cx=r.left+r.width/2,cy=r.top+r.height/2;return pnHit(e,cx,cy)||pnHit(e,r.left+Math.min(10,r.width/3),r.top+Math.min(10,r.height/3))||pnHit(e,r.right-Math.min(10,r.width/3),r.bottom-Math.min(10,r.height/3))}
/* every button the player can get to now: the ones on top, and the ones scrolled out of a list that is on top */
function pnAll(){const on=[],off=[],sc=new Set();
 for(const e of document.querySelectorAll(PN_Q)){if(e.disabled||e.tabIndex<0&&!e.hasAttribute('data-p')||e.matches(PN_SKIP)||e.closest('[inert],[aria-hidden=true]'))continue;
  const r=e.getBoundingClientRect();if(r.width<4||r.height<4||e.checkVisibility&&!e.checkVisibility({checkVisibilityCSS:true}))continue;
  const s=pnScr(e),o={e,r,s};if(pnSees(e,r)){on.push(o);if(s)sc.add(s)}else if(s)off.push(o)}
 if(off.length)for(const o of off)if(!sc.has(o.s)){const r=o.s.getBoundingClientRect(),h=document.elementFromPoint(r.left+r.width/2,Math.min(innerHeight-2,Math.max(1,r.top+r.height/2)));if(h&&(h===o.s||o.s.contains(h)))sc.add(o.s)}
 return on.concat(off.filter(o=>sc.has(o.s)&&!pnHid(o)))}
/* covered by a panel although its place in the list is in sight: not reachable */
const pnHid=o=>{const s=o.s.getBoundingClientRect(),x=o.r.left+o.r.width/2,y=o.r.top+o.r.height/2;if(x<=s.left||x>=s.right||y<=s.top||y>=s.bottom||x<0||y<0||x>=innerWidth||y>=innerHeight)return false;const h=document.elementFromPoint(x,y);return !!h&&!o.s.contains(h)};
const pnSig=e=>{try{return kpSig(e)||e.tagName+'|'+(e.getAttribute('aria-label')||e.textContent||'').trim().slice(0,40)}catch(x){return null}};
const pnMark=e=>{PN.sig=pnSig(e)};
function pnPut(e){if(!e)return false;document.documentElement.classList.add('kb');try{e.focus({preventScroll:true});e.scrollIntoView({block:'nearest',inline:'nearest'})}catch(x){quiet('pad:pnPut',x)}pnMark(e);return true}
/* where to start on a screen: the call or the tab that is on, else the yellow button, else the first one */
function pnFirst(L){L=L||pnAll();if(!L.length)return null;const f=q=>{const o=L.find(o=>o.e.matches(q));return o&&o.e};
 return f('#hlov [data-hl=skip]')||f('.sgs .sgrl [data-setc][aria-current=page]')||f('#qpqz .qpe3 .btn:not(.alt)')||f('#qpqz [data-qpz=nm]')||f('#qpqz [data-qpz=th]')||f('.kpr.on')||f('.kpr')||f('.kgo')||f('.stpc.sug')||f('.stgo')||f('.screen.on .kcb.on')||f('#dcs .ring .kcb')||f('.screen.on .kcb')||f('[data-pz=resume]')||f('.btn:not(.alt):not(.xs)')||f('.bt.p')||(L.find(o=>!o.e.closest('#top,#nav,#sub'))||L[0]).e}
const pnCur=()=>{const a=document.activeElement;return a&&a!==document.body&&a.matches&&a.matches(PN_Q)?a:null};
function pnMove(d){const L=pnAll(),c=pnCur(),me=c&&L.find(o=>o.e===c);
 if(!me){if(!L.length)return pnRoll(null,d);const old=PN.sig&&L.find(o=>pnSig(o.e)===PN.sig);return pnPut(old?old.e:pnFirst(L))}
 const a=me.r,v=d==='u'||d==='d',f=d==='d'||d==='r'?1:-1;let best=null,bs=1e9,bestIn=null,bi=1e9,inSide=0,side0=0;
 for(const o of L){if(o===me||o.e.contains(c)||c.contains(o.e))continue;const b=o.r;
  const gap=v?(f>0?b.top-a.bottom:a.top-b.bottom):(f>0?b.left-a.right:a.left-b.right);if(gap<-6)continue;
  const side=v?Math.max(0,b.left-a.right,a.left-b.right):Math.max(0,b.top-a.bottom,a.top-b.bottom);
  const mid=v?Math.abs(b.left+b.width/2-a.left-a.width/2):Math.abs(b.top+b.height/2-a.top-a.height/2);
  const s=Math.max(0,gap)+side*(v?2:5)+mid*(v?.25:.4);if(s<bs){bs=s;best=o;side0=side}if(o.s&&o.s===me.s&&s<bi){bi=s;bestIn=o;inSide=side}}
 if(inSide&&best!==bestIn&&!side0)bestIn=null;   /* straight up or down in the header beats a button to the side in the list */
 if(v&&me.s){   /* a list first goes through its own rows, and shows the text between them, before the focus leaves it */
  if(bestIn){const g=f>0?bestIn.r.top-innerHeight:-bestIn.r.bottom;if(g>me.s.clientHeight*.5&&pnRoll(me.s,d))return true;best=bestIn}
  else if(pnRoll(me.s,d))return true}
 if(!best&&d==='u'){const b=pnBackBtn();if(b&&b!==c)return pnPut(b)}   /* v6.98 (#926 part 31): nothing above: BACK, which can stand off to the side (MY TEAM after a pick) */
 return best?pnPut(best.e):false}
/* scroll the list a good step; false at its end */
function pnRoll(s,d){if(d!=='u'&&d!=='d')return false;if(!s){const h=document.elementFromPoint(innerWidth/2,innerHeight/2);s=h&&(h.scrollHeight>h.clientHeight+2&&/auto|scroll/.test(getComputedStyle(h).overflowY)?h:pnScr(h))}if(!s)return false;
 const y=s.scrollTop;s.scrollTop=y+(d==='d'?1:-1)*s.clientHeight*.6;return Math.abs(s.scrollTop-y)>1}
/* A: pick it */
function pnPick(e){e=e||pnCur();if(!e||!pnSees(e)&&!pnScr(e)){const L=pnAll();if(L.length!==1)return pnPut(pnFirst(L));e=L[0].e}   /* nothing picked yet: the first press shows where you are; a card with one button takes it */pnMark(e);
 if(e.matches('select')){pnStep(e,1);return true}
 if(e.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button])'))return true;
 e.click();return true}
/* left / right on a slider or a list of choices changes it */
function pnStep(e,f){try{if(e.matches('input[type=range]')){const v=e.value;f>0?e.stepUp():e.stepDown();if(e.value===v)return}else if(e.matches('select')){const n=e.options.length,i=(e.selectedIndex+f+n)%n;if(i===e.selectedIndex)return;e.selectedIndex=i}
 e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))}catch(x){quiet('pad:pnStep',x)}}
/* Y: what the info button beside it opens */
function pnInfo(){if(!pnCur())pnPut(pnFirst());const c=pnCur();
 for(let q=c&&c.parentElement,n=0;q&&n<4;q=q.parentElement,n++){const l=q.querySelectorAll(PN_SKIP);if(l.length===1){l[0].click();return true}if(l.length>1)return false}return false}
/* the tab rows on top, the lowest one last (LB / RB); LT / RT take the one above it. In SETTINGS the pages at the left are LB / RB, CONTROLS' own tabs LT / RT */
function pnTabs(){const by=new Map();for(const o of pnAll()){const e=o.e,t=e.matches('[role=tab],[data-setc],#nav button,#sub>button,.shtb button,.hpt button,.rttb button')&&e.parentElement;if(t){if(!by.has(t))by.set(t,[]);by.get(t).push(e)}}
 return[...by.values()].filter(l=>l.length>1).sort((a,b)=>pnTw(a[0])-pnTw(b[0])||a[0].getBoundingClientRect().top-b[0].getBoundingClientRect().top)}
const pnTw=e=>e.closest('#nav')?0:e.dataset.setc?2:1;
const pnTabOn=e=>e.getAttribute('aria-selected')==='true'||/^(page|true)$/.test(e.getAttribute('aria-current')||'')||/\b(on|sel)\b/.test(e.className);
function pnTab(f,up){const T=pnTabs(),l=T[T.length-1-(up&&T.length>1?1:0)];if(!l)return false;const i=l.findIndex(pnTabOn),e=l[((i<0?0:i+f)+l.length)%l.length];pnPut(e);e.click();return true}
/* one screen back: the sheet's or the panel's own Escape first; a page without one: its CLOSE, BACK or HOME button */
const PN_BACK=[/^(✕|×)|^(x|close)(?![\w.])/i,/^(‹|←|◀)?\s*(back|cancel|keep playing|not now|done)\b/i,/^(my leagues|home)$/i];
function pnBackBtn(){const L=pnAll().filter(o=>!o.e.matches('input,select,textarea')),n=e=>(e.getAttribute('aria-label')||e.textContent||'').replace(/\s+/g,' ').trim();
 for(const re of PN_BACK){const o=L.find(o=>re.test(n(o.e))||re.test((o.e.textContent||'').trim()));if(o)return o.e}return null}
function pnBack(){if(QBOX.back())return true;if(UI.scr==='ros'&&!scrOpenOv().length&&TMS.back())return true;
 const nv=pnAll().filter(o=>o.e.closest('#nav')&&o.e.dataset.shn),e=pnBackBtn();
 if(e&&e.closest('#top,#sub .shrt,.nxhm')&&nv.length>1&&S&&!UI.hm&&!nv[0].e.hasAttribute('aria-current')){nv[0].e.click();return true}   /* a page of a league: its first page (NEXT GAME), then HOME */
 if(!e)return false;if(e.dataset.shh==='home'&&HTP.back())return true;e.click();return true}
function pnKey(k){const a=document.activeElement;try{(a&&a!==document.body?a:document.body).dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}))}catch(e){quiet('pad:pnKey',e)}}
const pnEsc=()=>pnKey('Escape');
/* START: MENU opens everywhere in a game (the field, PLAY CALL, CALL YOUR DEFENSE, their drive), and closes again; in the menus it does nothing */
function pnStart(){try{if(!G)return;if(GPZ.on){if(XP.on||HP.on||scrOvOn('ctrp'))pnEsc();else pzClose();return}if(HP.on||XP.on||CTL.win){pnEsc();return}if(document.getElementById('pcs').classList.contains('on')||DC.on||GMD)pzOpen()}catch(e){quiet('pad:pnStart',e)}}
/* a press of the controller in a menu */
function pnPad(b){document.documentElement.classList.add('kb');   /* v6.39 (#697): a first press of A turned no ring on, so the next page had none */
 const D={12:'u',13:'d',14:'l',15:'r'}[b];if(D)return pnDir(D);
 if(QPX.panel()&&(b===1||b===5)){if(b===5)motGo();return}if(b===0)pnPick();else if(b===1)pnEsc();else if(b===2&&DC.on&&UI.scr==='dcs')DCN.auto();else if(b===3||b===2)pnInfo();else if(b===4||b===5)pnTab(b===5?1:-1);else if(b===6||b===7)pnTab(b===7?1:-1,true)}
function pnDir(d){const c=pnCur();if(c&&(d==='l'||d==='r')&&c.matches('input[type=range],select')){pnStep(c,d==='r'?1:-1);return}pnMove(d)}
/* held down: the D-pad or the left stick goes on by itself */
function pnHold(d){const t=performance.now();if(!d){PN.dir='';return}if(d!==PN.dir){PN.dir=d;PN.nav=t+380;return true}if(t>PN.nav){PN.nav=t+110;return true}return false}
/* a screen that was drawn again or opened on top: the ring goes to the same button, or to where that screen starts */
function pnKeep(){try{const k=[UI.scr].concat(ctlOverlays(),scrOpenOv()).join(' '),nw=k!==PN.scr;if(nw){PN.prev=PN.scr;PN.scr=k}
  if(!document.documentElement.classList.contains('kb')||!pnMenu())return;const c=pnCur();
  if(nw&&c&&c.closest('#top,#sub .shrt')){const f=pnFirst();if(f){pnPut(f);return}}   /* a new screen starts at its own buttons, not at HOME in the header */
  if(c){const r=c.getBoundingClientRect();if(r.width>3){if(pnSees(c,r)||pnScr(c)&&!pnHid({r,s:pnScr(c)})){PN.sig&&pnMark(c);return}}
   if(!c.isConnected)return}
  const L=pnAll();if(!L.length)return;const o=PN.sig&&L.find(o=>pnSig(o.e)===PN.sig);
  if(o&&!c){pnPut(o.e);return}pnPut(pnFirst(L))}catch(e){quiet('pad:pnKeep',e)}}
setInterval(pnKeep,120);
/* the keyboard: before any screen's own keys, only in a menu */
/* RT held before the snap zooms STADIUM's camera out (the view's own call, from pack 49 on); after the snap RT is the lob, and the view eases back by itself */
function pnZoom(on){try{on=!!on&&n3Game()&&!!G&&G.mode==='presnap'&&!!N3.v&&typeof N3.v.zoomOut==='function';if(on===!!PN.zoom)return;PN.zoom=on;if(N3.v&&typeof N3.v.zoomOut==='function')N3.v.zoomOut(on)}catch(e){quiet('pad:pnZoom',e)}}
/* the camera's name for a second, when a button or a key changed it (MENU shows its own) */
queueMicrotask(()=>{try{const c0=n3Cam;n3Cam=function(){const r=c0.apply(this,arguments);if(!GPZ.on&&GMD)moment('TOAST','CAMERA: '+n3RplCamN(),{secs:1.2});return r}}catch(e){quiet('pad:cam',e)}});
addEventListener('keydown',e=>{try{if(e.ctrlKey||e.altKey||e.metaKey||!pnMenu())return;const t=e.target,ty=!!(t&&t.matches&&t.matches('textarea,input:not([type=checkbox]):not([type=radio]):not([type=range]):not([type=button])'));
  const D={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r'}[e.key];
  if(D){if(ty&&(D==='l'||D==='r'||t.matches('textarea')))return;e.preventDefault();e.stopImmediatePropagation();document.documentElement.classList.add('kb');pnDir(D);return}
  if(ty)return;
  if(e.key==='Enter'){const c=pnCur();if(c&&!c.matches('button,a,summary,input,select')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)pnPick(c)}return}
  if((e.key==='i'||e.key==='I')&&!e.repeat&&pnInfo()){e.preventDefault();e.stopImmediatePropagation()}}catch(x){quiet('pad:keydown',x)}},true);
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{PN,pnMenu,pnAll,pnMove,pnPick,pnBack,pnBackBtn,pnTab,pnTabs,pnInfo,pnFirst,pnCur})}catch(e){quiet('pad:start',e)}});
return{menu:pnMenu,pad:pnPad,dir:pnDir,hold:pnHold,key:pnKey,start:pnStart,zoom:pnZoom,back:pnBack,now:()=>PN.dir}})();

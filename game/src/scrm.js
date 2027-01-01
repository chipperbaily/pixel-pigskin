/* ---------- v4.86 (#197): ONE SCREEN MANAGER ----------
   Base screens (SCR_BASE) are switched by show(id): exactly one is on. Overlays (SCR_OV) sit over a base screen; each has its own close.
   Rules, all here:
   1. Going to another base screen (show) closes the overlays that belong to the old one (SCR_NAV_CLOSE): HOME, the share card, the play window,
      HOW TO PLAY. (Before: show closed only HOME and the share card itself, so SETTINGS opened under a play's info screen and BACK revealed it.)
   2. A base screen under a covering (opaque) overlay drops out of layout (data-under, display:none), so nothing hidden behind HOME or a
      full-screen panel can be tapped or found (before: the QUICK setup's KICK OFF and MORE sat behind HOME at 375x812). Under a see-through
      overlay (MENU, the leave confirm, the timeouts question) it stays drawn but inert.
   3. scrSync() applies rule 2 every frame (p4-loop.js) and at once after show; it reads the screens' own on state only. */
const SCR_BASE=['menu','hub','post','season','stand','book','half','exh','pd','pcs','dcs','coach','ros','gset','ol','ofs'];
const SCR_OV={   /* overlay id -> close it; cover: opaque (the screen under it leaves layout); cls / bg / tab: how scrOvMake builds it (v4.89, #205) */
 ttl:{cover:1,close:()=>ttlHide()},
 tue:{cover:1,cls:'screen ovp',bg:'var(--c-hmbg)'},
 hp:{cover:1,close:()=>hpClose(),cls:'screen top ovp',bg:'var(--c-ovp)'},bk:{cover:1,cls:'screen top ovp',bg:'var(--c-ovp)'},cg:{cover:1,cls:'screen top ovp',bg:'var(--c-ovp)'},
 rp:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)',close:()=>rpClose()},
 dcip:{cover:0,close:()=>dciClose()},xp:{cover:0,cls:'screen ovp',bg:'var(--c-ovp3)'},pzs:{cover:0,cls:'screen ovp',bg:'var(--c-ovp3)',tab:1},gpz:{cover:0},
 toask:{cover:0,cls:'screen ovp'},styp:{cover:1,cls:'screen ovp',bg:'var(--rk-bg)'},rk:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)'},rkst:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)'},aws:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)',close:()=>SOV.close()},gst:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)'},jn:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)'},rkup:{cover:1,cls:'screen ovp',bg:'var(--c-dark)'},qbox:{cover:0,cls:'screen ovp',bg:'var(--kc-veil)'},fd:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)'},rt:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)'},prf:{cover:1,cls:'screen ovp',bg:'var(--rk-bg)',close:()=>PRF.back()},tro:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)',close:()=>TRO.back()},rkall:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)'},sean:{cover:1,cls:'screen top ovp',bg:'var(--rk-bg)',close:()=>seaNewOk()},dl:{cover:1,cls:'screen ovp',bg:'var(--c-hmbg)'},fdi:{cover:0,cls:'screen ovp',bg:'rgba(0,0,0,.55)'},hlov:{cover:0},
 padw:{cover:1,cls:'screen top ovp',bg:'var(--c-ovp)',close:()=>PADS.close()},xpl:{cover:1,cls:'screen top ovp',bg:'var(--c-ovp)',close:()=>XPL.close()},ctrp:{cover:1,cls:'screen top ovp',bg:'var(--c-ovp)',close:()=>CTRP.back()}};
/* v4.89 (#205): THE ONE OPEN / CLOSE FOR THE OVERLAY PANELS. scrOvMake(id) builds the panel once (class, background, focusable from SCR_OV) and
   returns it; scrOvShow(id) puts it on; scrOvHide(id,clear) takes it off, lets go of the focus inside it and (clear) empties it. Each module keeps
   only its own content and its own key / input listeners (added once, right after scrOvMake). */
function scrOvMake(id){let e=document.getElementById(id);if(e)return e;const o=SCR_OV[id]||{};e=document.createElement('div');e.id=id;e.className=o.cls||'screen ovp';if(o.bg)e.style.background=o.bg;if(o.tab)e.tabIndex=-1;
 (document.getElementById('app')||document.body).appendChild(e);return e}
function scrOvShow(id){const e=scrOvMake(id);e.classList.add('on');e.scrollTop=0;scrSync();return e}
function scrOvHide(id,clear){const e=document.getElementById(id);if(!e)return;e.classList.remove('on');try{if(e.contains(document.activeElement))document.activeElement.blur()}catch(x){quiet('scrm:scrOvHide',x)}if(clear)e.innerHTML='';scrSync()}
const SCR_NAV_CLOSE=['ttl','dcip','hp'];
function scrOvOn(id){try{const e=document.getElementById(id);return !!e&&(id==='dcip'?CTL.win:e.classList.contains('on'))}catch(e){return false}}
function scrOpenOv(){return Object.keys(SCR_OV).filter(scrOvOn)}
function scrCovered(){return scrOpenOv().some(k=>SCR_OV[k].cover)}
function scrSync(){try{const ov=scrOpenOv(),cover=ov.some(k=>SCR_OV[k].cover),any=ov.length>0;
 for(const id of SCR_BASE){const e=document.getElementById(id);if(!e)continue;const on=e.classList.contains('on'),u=on&&cover,i=on&&any&&!cover;
  if(e.hasAttribute('data-under')!==u)e.toggleAttribute('data-under',u);if(e.inert!==i)e.inert=i}
 if(UI.scr==='menu')hmShown(cover)}catch(e){quiet('scrm:scrSync',e)}}
{const s0=show;show=function(id){for(const k of SCR_NAV_CLOSE){if(scrOvOn(k)){try{SCR_OV[k].close()}catch(e){quiet('scrm:show',e)}}}try{if(typeof shgClose==='function')shgClose()}catch(e){quiet('scrm:show',e)}const r=s0.apply(this,arguments);scrSync();return r}}
{const t0=ttlShow;ttlShow=function(){const r=t0.apply(this,arguments);scrSync();return r}}
{const t1=ttlHide;ttlHide=function(){const r=t1.apply(this,arguments);scrSync();return r}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{scrSync,scrOpenOv,SCR_BASE,SCR_OV})}catch(e){quiet('scrm:start',e)}})}catch(e){quiet('scrm:start',e)}   /* for tests (scr-journeys) */

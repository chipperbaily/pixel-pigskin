/* v5.11 (#231 2, safety net): no input outlives its play. At every snap the steering and aim left from before (ctrl.dir from a scramble's move finger or a key with no keyup, ctrl.sv / ptr, an aim, a kick aim) are cleared; at every play's end the finger-down flag too. A finger that snaps a play keeps ctrl.down (it is really down); a held arrow key starts again on its next keydown. */
function ctrlClear(all){try{ctrl.dir=0;ctrl.sv=0;ctrl.ptr=false;ctrl.aim=null;ctrl.kaim=null;if(all)ctrl.down=false}catch(e){quiet('ctl:ctrlClear',e)}}
{const s0=snap;snap=function(){if(G&&G.mode==='presnap')ctrlClear(false);return s0.apply(this,arguments)}}
{const e0=endPlay;endPlay=function(){const p=G&&G.play,was=p&&p.phase!=='done';const r=e0.apply(this,arguments);if(was)ctrlClear(true);return r}}
/* ---------- v4.84 (#196): ONE SWITCH FOR THE GAME CONTROLS ----------
   Before: PLAY CALL, CHECK, MOTION, TIMEOUT, FEEDBACK ... were hidden by 7 separate CSS rules (#app:not(.gm), body.pzon, body.hpon, body.rplon,
   body:has(<sheets>), body:has(#hlov.on), each control's own .hide) plus about 9 JS spots, each with its own list. The lists disagreed, and one rule
   tested a class other elements also carried (#190).
   Now: two layers, one decision.
   1. WANT: each control's own drawer says whether it applies right now (ctlWant(id,on)): PLAY CALL at the snap, TIMEOUT in the last 2 minutes,
      CHECK in STANDARD and up, REPLAY when there is a last play, ... (the play style lives here: CASUAL's drawers say no).
   2. CTL_TABLE: for each open overlay (out of the game, a call sheet or the play window, MENU, MENU > SETTINGS, HOW TO PLAY, REPLAY, HIGHLIGHTS)
      which controls may show. A new overlay or control is one row or one name.
   ctlApply() is the only thing that shows or hides them: data-ctl-off on the element, one CSS rule (css-kit.css). It runs every frame (p4-loop.js)
   and at once when an overlay opens or closes (the wrappers below). It reads state (GMD, GPZ, HP, PC, GPL, UI.scr, CTL.win, the overlays' own
   on state), never whether some element exists. */
const CTL_IDS=['gh','ghdd','bMenu','bPlay','bRun','bChk','ckm','bMot','hstrip','bTo','bFlag','cc','trnt','prcb','n3pad','n3stk','n3pre','n3kh','tutx','n3bn','n3ln','n3tc','n3tv','fngo','mqtip','saveNote','bHl'];   /* v5.49 (#364): n3pad (the BUTTONS throws) is in no overlay row either: MENU, SETTINGS, sheets, HOW TO PLAY and REPLAY hide them */   /* v5.46 (#343): prcb = PRACTICE's row (prc.js, v6.21) (in no overlay row: sheets, MENU, HOW TO PLAY and REPLAY hide it) */
const CTL_TABLE={
 out:['saveNote','bHl'],                               /* not on the game screen (menus, post, halftime, the designer): only the bottom note and the post screen's HIGHLIGHTS */
 sheet:['gh','ghdd','bMenu','saveNote','bHl'],         /* CALL A PLAY (gpl / pcs), CALL YOUR DEFENSE (dcs), the play window (#dcip) */
 why:[],                                              /* v6.59: WHY? (xpl.js): the whole screen */
 pause:['gh','ghdd','bHl'],                            /* the MENU sheet: RESUME is the way back, so MENU goes */
 pauseSet:['gh','ghdd','bHl'],                         /* MENU > SETTINGS: the page has its own BACK (stp.js) */
 help:['ghdd','bMenu','hstrip','trnt','bHl'],          /* HOW TO PLAY over the game */
 rpl:['gh','ghdd','hstrip','trnt'],                    /* REPLAY: CLOSE is in its own row (rpl.js) */
 hl:['gh','bMenu','saveNote','bHl']                    /* HIGHLIGHTS: no down / possession label either (#187) */
};
const CTL_SET={};for(const k in CTL_TABLE)CTL_SET[k]=new Set(CTL_TABLE[k]);
const CTL={want:{},win:false,last:''};
function ctlWant(id,on){CTL.want[id]=!!on}
/* v5.85: the quiz has none of a play's buttons (#523), and a GRIDIRON pass has BULLET with a pull only: with buttons a tap is a bullet, a hold a lob (#551) */
const CTL_QZ=new Set(['bPlay','bChk','bRun','prcb','hstrip','bMot']);
const CTL_OSC=new Set(['bPlay','bRun','bChk']);   /* v6.22 (#648): the buttons on the screen have their jobs (osc.js) */
const ctlNo=id=>{try{return CTL_QZ.has(id)&&QPX.quizOn()||CTL_OSC.has(id)&&OSC.has()||id==='bPlay'&&!THR.bul()&&(document.getElementById('app').classList.contains('n3ps')||n3Game()&&document.getElementById('bPlay').dataset.m==='bullet')}catch(e){return false}};   /* v5.90 (#569 3): nor in the moment between the catch and JUKE */
const ctlWants=id=>CTL.want[id]!==false&&!ctlNo(id);
const ctlOnOf=id=>{try{const e=document.getElementById(id);return !!e&&e.classList.contains('on')}catch(e){return false}};   /* an overlay's own open state */
function ctlOverlays(){const o=[];
 try{if(typeof GMD==='undefined'||!GMD)o.push('out')}catch(e){o.push('out')}
 try{if(GPL.on||(typeof PC!=='undefined'&&PC.on)||UI.scr==='dcs'||UI.scr==='pcs'||CTL.win)o.push('sheet')}catch(e){quiet('ctl:ctlOverlays',e)}
 try{if(GPZ.on)o.push(GPZ.v==='set'?'pauseSet':'pause')}catch(e){quiet('ctl:ctlOverlays',e)}
 if(ctlOnOf('shwov'))o.push('rpl');   /* v6.62 (#819): SHOW ME is a replay */
 if(ctlOnOf('xpl'))o.push('why');   /* v6.59 (#838, 1): WHY?, opened from PRACTICE's row */
 try{if(HP.on)o.push('help')}catch(e){quiet('ctl:ctlOverlays',e)}
 try{if(RPL.el&&RPL.el.classList.contains('on'))o.push('rpl')}catch(e){quiet('ctl:ctlOverlays',e)}
 if(ctlOnOf('hlov'))o.push('hl');
 return o}
function ctlState(){const ov=ctlOverlays(),on={};for(const id of CTL_IDS)on[id]=ctlWants(id)&&ov.every(k=>CTL_SET[k].has(id));return{ov,on}}
const CTL_KEEP=new Set(['bMenu']);   /* MENU keeps its place in the scoreboard while a play runs (hidden, not removed); an overlay still removes it */
function ctlApply(){try{const{ov,on}=ctlState();for(const id of CTL_IDS){const e=document.getElementById(id);if(!e)continue;
 const v=on[id]?null:(CTL_KEEP.has(id)&&ov.every(k=>CTL_SET[k].has(id))?'k':'1');if(e.getAttribute('data-ctl-off')!==v){if(v)e.setAttribute('data-ctl-off',v);else e.removeAttribute('data-ctl-off')}}}catch(e){quiet('ctl:ctlApply',e)}}
const ctlOn=id=>{try{return ctlState().on[id]}catch(e){return false}};
/* the overlays call the switch when they open and close (every frame would also catch it, one frame later) */
{const w=f=>function(){const r=f.apply(this,arguments);ctlApply();return r};
 pzOpen=w(pzOpen);pzClose=w(pzClose);pzSet=w(pzSet);pzSetClose=w(pzSetClose);hpOpen=w(hpOpen);hpClose=w(hpClose);
 rplOpen=w(rplOpen);rplClose=w(rplClose);hlGo=w(hlGo);hlClose=w(hlClose);gpOpen=w(gpOpen);gpClose=w(gpClose);
 openCalls=w(openCalls);closeCalls=w(closeCalls);dcAsk=w(dcAsk);openDesigner=w(openDesigner);closeDesigner=w(closeDesigner);show=w(show);
 {const o=dciOpen;dciOpen=function(){const r=o.apply(this,arguments);CTL.win=true;ctlApply();return r}}
 {const s=pdwShell;pdwShell=function(){const r=s.apply(this,arguments);CTL.win=true;ctlApply();return r}}
 {const c=dciClose;dciClose=function(){const r=c.apply(this,arguments);CTL.win=false;ctlApply();return r}}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{ctlState,ctlApply,ctlOn,CTL_TABLE,CTL_IDS})}catch(e){quiet('ctl:start',e)}})}catch(e){quiet('ctl:start',e)}   /* for tests (ctl-journeys) */

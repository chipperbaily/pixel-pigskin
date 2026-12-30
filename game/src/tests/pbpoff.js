/* v2.15 test preload: every playwright page starts with window.__PBPOFF=true, so full-game tests never wait for the 2 s play-by-play screen
   (it takes wall-clock time). v4.60: and window.__TAPHOLDOFF=true (the v4.53 0.5 s field-tap hold after a banner or screen; v453 turns it back on). pbp tests set window.__PBPOFF=false themselves (their own init script runs later and wins). Loaded by run.sh through NODE_OPTIONS. */
try{
 const pw=require('playwright');const BT=Object.getPrototypeOf(pw.chromium);const L=BT.launch;
 const S="window.__PBPOFF=true;window.__N3HOLDOFF=true;window.__TAPHOLDOFF=true;window.__SQOFF=true;window.__PARKOFF=true;window.__DRV=0;try{if(!localStorage.getItem('pixelPigskin.style')){localStorage.setItem('pixelPigskin.style','coach');localStorage.setItem('pixelPigskin.pullNew','0');localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')}}catch(e){}addEventListener('load',()=>{try{if(window.__pp&&localStorage.getItem('pixelPigskin.style')==='coach'&&!window.__QKOFF&&window.__pp.HOME.qk!==false){window.__pp.hmQuickApply(false);window.__pp.HOME.qk=false}}catch(e){}})";   /* v3.41: older suites play as an existing player (COACH: nothing hidden, kicks aimed; v3.43b: tutorial and first game done, NEW LEAGUE on FULL SEASON); v340b/v341b reset these for a fresh phone */
 BT.launch=async function(...a){const b=await L.apply(this,a);
  const nc=b.newContext.bind(b),np=b.newPage.bind(b);
  b.newContext=async(...x)=>{const c=await nc(...x);await c.addInitScript(S);return c};
  b.newPage=async(...x)=>{const p=await np(...x);await p.context().addInitScript(S);await p.addInitScript(S);return p};
  return b}}catch(e){}

/* ----- headless stubs: the page the play code reaches for, as harmless no-ops (every element is a no-op object that absorbs any call) ----- */
const STUB=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?(()=>0):k==="length"?0:k==="then"?undefined:STUB,apply:()=>undefined,construct:()=>({}),set:()=>true});   /* a screen name the play code calls: calls do nothing and return nothing */
const setTimeout=()=>0,clearTimeout=()=>{},setInterval=()=>0,clearInterval=()=>{};   /* no timers: the engine runs only when step() is called (the page's timers are for its screens) */
const NOOP=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?(()=>0):k==='length'?0:k==='then'?undefined:NOOP,apply:()=>NOOP,construct:()=>NOOP,set:()=>true});
const MEM={};const localStorage={getItem:k=>k in MEM?MEM[k]:null,setItem:(k,v)=>{MEM[k]=String(v)},removeItem:k=>{delete MEM[k]},key:i=>Object.keys(MEM)[i]||null,get length(){return Object.keys(MEM).length},clear:()=>{for(const k in MEM)delete MEM[k]}};
const document={getElementById:()=>NOOP,querySelector:()=>null,querySelectorAll:()=>[],createElement:()=>NOOP,addEventListener:()=>{},removeEventListener:()=>{},body:NOOP,documentElement:NOOP,head:NOOP,hidden:false,visibilityState:'visible',fonts:NOOP};
const window={__ENGINE:1,__PBPOFF:true,__PARKOFF:true,__SQOFF:true,addEventListener:()=>{},removeEventListener:()=>{},matchMedia:()=>({matches:false,addEventListener:()=>{}}),localStorage,document,navigator:{onLine:false,userAgent:'engine'},location:{href:'',search:'',hash:'',hostname:'engine'},innerWidth:844,innerHeight:390,devicePixelRatio:1,requestAnimationFrame:()=>0,performance:{now:()=>Date.now()}};
const navigator=window.navigator,location=window.location,performance=window.performance,requestAnimationFrame=()=>0,addEventListener=()=>{},innerWidth=844,innerHeight=390,matchMedia=window.matchMedia;
const queueMicrotask=f=>{try{Promise.resolve().then(f)}catch(e){}},getComputedStyle=()=>NOOP,screen={width:844,height:390},CSS={supports:()=>false},Image=function(){return NOOP},HTMLCanvasElement=function(){},OffscreenCanvas=undefined,crypto={getRandomValues:a=>{for(let i=0;i<a.length;i++)a[i]=(Math.random()*256)|0;return a},randomUUID:()=>'e'+Math.random().toString(36).slice(2)};
/* the screen's own state and calls the play code checks or makes (online, park view, recorder, highlights, play data, tutorial, sound, banners' drawing): off, or no-ops */
const OL={on:false,quiet:true,room:null},LV={on:false},PS={on:false},HL={rp:null},TURN={on:false},GPZ={on:false},GPL={on:false},XP={on:false};
/* names from the screen files (hm, lk, lg, ...) the play code reaches: STUB */
const czShClose=()=>{},lnShown=()=>{},shDraw=()=>{},ezDrop=()=>0,camTarget=()=>0,parkRun=then=>then();   /* menus' closers; no tutorial easing; no camera; the park view's shot just goes on */
let xpClose=STUB;
let gpClose=STUB;
let GMD=false;   /* the game screen flag: assigned by the play code */
let REC_CP=null;
let hitGo=STUB;
let rcpNote=STUB;
let qLbl=STUB;
let pbpWant=STUB;
let kicksAuto=STUB;
let rcpScore=STUB;
const hmEsc=s=>String(s);   /* text escaping for screens (hm.js): plain here */
let recPost=STUB;
let pdaPost=STUB;
const quiet=()=>{};   /* v5.90 (#528): the counted catches (crumb.js): nothing to count without the page */
const DCN={ask:()=>false,paint:()=>{},first:()=>null,picked:()=>{}};   /* v5.92 (#578): the CALL YOUR DEFENSE screen (dcn.js) */
/* #983 (Coach IQ Loop, Dec 31): the team styles live in lg.js (the leagues): no style without the page. They, and lg-engine.js, were missing, drvCtx threw, and every drive of the computer was the OLD simOpp */
const styOpp=()=>null,styMine=()=>null;

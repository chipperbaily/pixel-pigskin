/* JSDOM environment + simple hand-play bot for the v1.84 game log tests (old-bot decisions: throw at 1.2 s to the most open receiver, random run share). */
const {JSDOM}=require('jsdom');const fs=require('fs');
module.exports=function make(opts){opts=opts||{};
 let raw=fs.readFileSync(opts.index||process.env.PP_INDEX||'/home/claude/pp/index.html','utf8');if(process.env.PX_ALL)raw=raw.replace(/const PX_OUT=new Map\(Object\.entries\(\{[^}]*\}\)\)/,'const PX_OUT=new Map()');
 const dom=new JSDOM(raw.replace(/<link[^>]*>/g,'').replace(/<script>\/\* font:[\s\S]*?<\/script>/,''),{runScripts:'outside-only',pretendToBeVisual:true,url:opts.url||'https://x.test/',beforeParse(w){w.__PBPOFF=true;w.__DRV=0;w.__PARKOFF=true;try{if(!opts.fresh){w.localStorage.setItem('pixelPigskin.style','coach');w.localStorage.setItem('pixelPigskin.tut','1');w.localStorage.setItem('pixelPigskin.fg','1')}}catch(e){}try{w.localStorage.setItem('pixelPigskin.timeouts','{"v":1,"on":0}')}catch(e){}/* v2.40: the opponent's late-drive timeouts are ON by default and change a trailing team's clock cost; these older suites compare exact drive times, so they start with TIMEOUTS OFF (v240.js covers ON) */if(opts.pre)opts.pre(w)}});
 const w=dom.window;const ctxStub=new Proxy({},{get:(t,k)=>k==='measureText'?(()=>({width:0})):(k in t?t[k]:(()=>{})),set:(t,k,v)=>{t[k]=v;return true}});
 w.HTMLCanvasElement.prototype.getContext=()=>ctxStub;const errs=[];w.console.error=e=>errs.push(String(e));
 if(opts.pre)opts.pre(w);
 w.eval(raw.split('<script>').pop().split('</script>')[0]);const pp=w.__pp,$=id=>w.document.getElementById(id);try{if(!opts.fresh&&pp.HOME.qk!==false){pp.hmQuickApply(false);pp.HOME.qk=false}}catch(e){}   /* v3.43b: an existing player's NEW LEAGUE opens on FULL SEASON */
 /* plays the current game to the end (G.mode==='over'); the caller has already called pp.startGame() (or resume). returns nothing */
 function finish(runShare){let guard=0;runShare=runShare==null?.4:runShare;
  while(pp.G().mode!=='over'&&guard++<200000){const G=pp.G();
   if(G.mode==='half'){$('bHalf').click();continue}if(G.mode==='toask'){const q=$('toask');const nb=q&&q.querySelector('[data-toq="0"]');if(nb){nb.click();continue}}   /* v3.66 test fix: the v3.60 defense-timeout question is answered NO */
   if(G.mode==='kickoff'){pp.kickDeep()}
   else if(G.mode==='patchoice'){(Math.random()<.5?pp.goForTwo():pp.startKickAim('xp'))}
   else if(G.mode==='kickaim'){const a=G.ka;const pw=Math.min(1,a.dist/a.maxR*1.04);const ao=-a.wind*a.dist*.014;pp.kickFire(-ao*10,140*pw)}
   else if(G.mode==='presnap'){if(G.down===4){if(G.los>=55)pp.doKick('fg');else pp.doKick('punt')}else pp.snap(Math.random()<runShare?'run':'pass')}
   else if(G.mode==='live'&&G.play&&G.play.phase==='back'&&G.play.type==='pass'&&G.play.t>1.2){
    let best=null,bd=-1;for(const r of G.recs){let dd=99;for(const d of G.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-G.los)*.08;if(sc>bd){bd=sc;best=r}}pp.throwTo(best)}
   pp.update(.033)}
  return guard<200000}
 /* hand-plays one full game from the hub: locker room is skipped, startGame() directly */
 function play(runShare){pp.startGame();return finish(runShare)}
 return{w,pp,$,errs,finish,play}}

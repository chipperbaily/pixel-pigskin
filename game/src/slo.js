/* ---------- v6.23 (#634) A SLOW PHONE AND GRIDIRON 3D ----------
   The view times its own drawing before the first snap (PC 3D's v.perf(): check good / middle / slow, ms). Here: the result is remembered on this device with the play pack's number (a new pack checks again), a slow phone is
   asked ONCE before the snap, and the saved answer goes to the view the next time. Never a question in an online game. The step-down in play stays the view's; its last resort, plain GRIDIRON at the next line-up, is here too.
     SLO.opts()  for n3Begin's view: perf (no new check), keep3d (never switch by itself), saver (BATTERY SAVER: a phone held at 30 a second isn't slow) hitFx (HIT EFFECTS) and hitStop (the short freeze on a hit: off with CUTSCENES off, as in PIXEL; #663)      SLO.tick()  every frame (n3Bits)      SLO.line()  for SEND REPORT
   pixelPigskin.slow = {v: 1, pack, g3: [result, ms], gr: [result, ms], a: 'keep' | 'gr'} */
const SLO=(()=>{
const K='pixelPigskin.slow';let M=null,busy=0,asked=0;const had={},SEND={saver:()=>batOn(),hitFx:()=>v24On('hx'),hitStop:()=>!presQuick()};   /* v6.25 (#659): the switches the view knows: sent when it is made, and at once when one changes in a game; a pack that has no such call is left alone */
const get=()=>{if(M)return M;let o=null;try{o=JSON.parse(lsGet(K)||'null')}catch(e){/*fine: storage*/}return M=o&&o.v===1?o:{v:1}},now=()=>{const o=get();if(N3.pack&&o.pack!==N3.pack)M={v:1,pack:N3.pack};return M},put=()=>lsSet(K,JSON.stringify(M));
const kind=()=>N3.look==='spr'?'gr':'g3';
/* he was told once and picked 3D again: that is KEEP 3D */
function opts(){const o=now(),r=o[kind()],q={};for(const k in SEND)q[k]=had[k]=SEND[k]();if(r)q.perf=r[0];if(kind()==='g3'){if(o.a==='gr'){o.a='keep';put()}if(o.a==='keep')q.keep3d=true}return q}
function toGr(say){busy=1;setSet('n3look','spr');if(say)notice(say);n3Load(()=>{busy=0;if(n3Game())n3Begin()})}
function sloAsk(){asked=1;QBOX.ask({t:`3D runs slowly on this ${/iPad|computer/.test(pfPhone())?'device':'phone'}.`,p:'The small players run smoother.',b:[['SMALL PLAYERS',()=>{now().a='gr';put();toGr()}],['KEEP 3D',()=>{now().a='keep';put();try{if(N3.v&&N3.v.keep3d)N3.v.keep3d(true)}catch(e){quiet('slo:keep',e)}}]]})}
function sloTick(){if(N3.v)for(const k in SEND){const x=SEND[k]();if(had[k]!==x&&typeof N3.v[k]==='function'){had[k]=x;try{N3.v[k](x)}catch(e){quiet('slo:send',e)}}}
 if(busy||!N3.v||typeof N3.v.perf!=='function'||n3RplOn())return;const p=N3.v.perf();if(!p)return;const o=now(),k=kind();
 if(p.check&&!p.checking&&!o[k]){o[k]=[p.check,Math.round(p.ms||0)];put()}
 if(k!=='g3'||!n3Pre())return;const on=OL.on||G.online;
 if(o.g3&&o.g3[0]==='slow'&&!o.a&&!asked&&!on&&!TUT.on&&!gpLayer()&&!QBOX.on()&&!document.getElementById('n3card')){sloAsk();return}
 if(p.tooSlow&&o.a!=='keep'&&!QBOX.on()){try{pfOf('STADIUM 3D')[5]++}catch(e){quiet('slo:tick',e)}toGr('Small players now, to keep the game smooth. SETTINGS, 3D PLAYERS brings 3D back.')}}
const line=()=>{const o=get(),L=[];for(const[k,n]of[['g3','3D'],['gr','GRIDIRON']])if(o[k])L.push(n+' '+o[k][0]+' '+o[k][1]+' MS');if(o.a)L.push(o.a==='keep'?'KEEPS 3D':'TOOK GRIDIRON');return L.length?' SPEED CHECK (PACK '+(o.pack|0)+'): '+L.join(', '):''};
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{SLO})}catch(e){quiet('slo:start',e)}});
return{opts,tick:sloTick,line,get,again:()=>{M=null;asked=0}}})();

/* ----- new-version notice (v1.75). Only on chipperbaily.github.io. Reads APP_VERSION from the live ./index.html as TEXT (never parsed or run) ----- */
const NV_ON=location.hostname==='chipperbaily.github.io',NV_GAP=30*60*1000,NV={latest:null,dismissed:null,last:0,busy:false};
const nvRe=/const APP_VERSION\s*=\s*["']([0-9A-Za-z.\-]{1,16})["']/;
async function nvFetch(){
 const res=await fetch('./index.html',{cache:'no-store'});
 if(!res||!res.ok)return null;
 if(res.body&&res.body.getReader&&typeof TextDecoder!=='undefined'){ /* the constant sits near the top, so stop reading once it is found */
  const rd=res.body.getReader(),dec=new TextDecoder();let acc='';
  for(;;){const{done,value}=await rd.read();if(done)break;acc+=dec.decode(value,{stream:true});
   const m=nvRe.exec(acc);if(m){try{rd.cancel()}catch(e){}return m[1]}
   if(acc.length>400000){try{rd.cancel()}catch(e){}break}}
  return null}
 const m=nvRe.exec(await res.text());return m?m[1]:null}
async function nvCheck(){
 try{
  if(!NV_ON||NV.busy||document.visibilityState!=='visible'||navigator.onLine===false)return;
  if(NV.last&&Date.now()-NV.last<NV_GAP)return;
  NV.busy=true;let v=null;
  try{v=await nvFetch()}finally{NV.busy=false}
  if(!v)return; /* every failure is silent and changes nothing */
  NV.last=Date.now();NV.latest=v===APP_VERSION?null:v;nvBar()
 }catch(e){NV.busy=false}}
function nvBar(){
 try{
  document.querySelectorAll('#nvbar').forEach(e=>e.remove());
  if(!NV.latest||NV.latest===APP_VERSION||NV.latest===NV.dismissed)return;
  if(G&&(G.mode==='live'||G.mode==='kickaim')||PC.on||DS.on)return; /* never during a play, a kick, the call sheet or the designer */
  const host=$('menu').classList.contains('on')?$('menu'):$('hub').classList.contains('on')?$('hub'):null;if(!host)return;
  const d=document.createElement('div');d.id='nvbar';
  d.innerHTML=`<button class="btn xs" data-nv="go">NEW VERSION V${hmEsc(NV.latest.toUpperCase())} - TAP TO RELOAD</button><button class="btn xs alt" data-nv="x">X</button>`;
  if(host.id==='menu'){const h=host.querySelector('h1');host.insertBefore(d,h?h.nextSibling:host.firstChild)}else host.insertBefore(d,host.firstChild)
 }catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nv]');if(!b)return;
 if(b.dataset.nv==='x'){NV.dismissed=NV.latest;nvBar()}
 else{try{saveNow()}catch(x){}try{location.reload()}catch(x){}}});
{const mv=$('mver');if(mv)mv.textContent='V'+APP_VERSION}
if(NV_ON){setTimeout(nvCheck,10000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')nvCheck()})}

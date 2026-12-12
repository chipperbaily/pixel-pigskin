/* ----- new-version notice (v1.75). Only on chipperbaily.github.io. Reads APP_VERSION from the live ./index.html as TEXT (never parsed or run). Beta (/beta/) reads its own folder's index.html, so each channel checks its own version. -----
   v3.83 (owner, Dec 11: "every 20 is probably okay"): it checks 10 s after start, when the app comes back on screen (at most once every 20 minutes), and every 20 minutes while a menu
   screen is up (never in a live game or an online room). Once a newer version is known it is kept in memory and the bar shows on EVERY menu screen (HOME, MY LEAGUES, the hub, the
   LEAGUE / TEAM / BOOK / LOOK / EXHIB tabs, SETTINGS, SAVES AND CODES) until it is tapped or hidden; never in a game, the call sheet, the designer, an online room, the Full offseason or while
   saving (it shows at the next menu screen). x hides it until a newer version (device key pixelPigskin.nvx). After any update, HOME says "Updated to V..." once and opens What's new. */
const NV_ON=location.hostname==='chipperbaily.github.io'||!!window.__nvOn,NV_GAP=20*60*1000,NV={latest:null,dismissed:null,last:0,busy:false};
const NV_X='pixelPigskin.nvx',NV_SEEN='pixelPigskin.lastv';
try{NV.dismissed=localStorage.getItem(NV_X)||null}catch(e){}
const nvRe=/const APP_VERSION\s*=\s*["']([0-9A-Za-z.\-]{1,16})["']/;
const nvCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d<0?-1:1}return 0};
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
const nvBusyScreen=()=>{try{return!!((typeof GMD!=='undefined'&&GMD)||(G&&(G.mode==='live'||G.mode==='kickaim'))||PC.on||DS.on||(typeof OL!=='undefined'&&OL.on)||UI.scr==='ofs'||UI.scr==='ol'||UI.scr==='pcs'||UI.scr==='dcs'||UI.scr==='pd'||HOME.saving)}catch(e){return false}};
async function nvCheck(force){
 try{
  if(!NV_ON||NV.busy||document.visibilityState!=='visible'||navigator.onLine===false)return;
  if(!force&&NV.last&&Date.now()-NV.last<NV_GAP)return;
  NV.busy=true;let v=null;
  try{v=await (window.__nvFetch||nvFetch)()}finally{NV.busy=false}
  if(!v)return; /* every failure is silent and changes nothing */
  NV.last=Date.now();NV.latest=v===APP_VERSION?null:v;nvBar()   /* a different live version (newer, or a rolled-back one) */
 }catch(e){NV.busy=false}}
/* the screen the bar goes on: the screen that is showing, when it is a menu screen */
function nvHost(){
 try{if(nvBusyScreen())return null;
  const cg=$('cg');if(cg&&cg.classList.contains('on'))return cg;
  if(!UIM.has(UI.scr)&&UI.scr!=='')return null;
  const el=$(SHM[UI.scr]||UI.scr||'menu');return el&&el.classList.contains('on')?el:null}catch(e){return null}}
function nvBar(){
 try{
  document.querySelectorAll('#nvbar').forEach(e=>e.remove());
  if(!NV.latest||NV.latest===APP_VERSION||NV.latest===NV.dismissed)return;
  const host=nvHost();if(!host)return;
  const d=document.createElement('div');d.id='nvbar';d.setAttribute('role','status');
  d.innerHTML=`<button class="btn xs nvgo" data-nv="go">NEW VERSION V${hmEsc(NV.latest.toUpperCase())} · TAP TO UPDATE</button><button class="btn xs alt nvx" data-nv="x" aria-label="Hide until the next version">×</button>`;
  if(host.id==='menu'){const h=host.querySelector('h1');host.insertBefore(d,h?h.nextSibling:host.firstChild)}else host.insertBefore(d,host.firstChild)
 }catch(e){}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nv]');if(!b)return;
 if(b.dataset.nv==='x'){NV.dismissed=NV.latest;try{localStorage.setItem(NV_X,NV.latest)}catch(x){}nvBar()}
 else if(b.dataset.nv==='new'){nvWhatsNew()}
 else if(b.dataset.nv==='newx'){const w=$('nvnew');if(w)w.remove()}
 else{if(NV.reloading)return;NV.reloading=1;try{saveNow()}catch(x){}try{(window.__nvReload||(()=>location.reload()))()}catch(x){}}});
/* ----- after an update: "Updated to V..." once, and What's new (the player notes of the versions since the last one seen) ----- */
const NV_NOTES=[
 ['4.02',"Defenders sometimes cheat before the snap: a safety creeps up, or a corner lines up inside. Spot it and attack the space he left."],
 ['4.01',"Fixed: calling QB SNEAK no longer freezes the game at the snap."],
 ['4.00',"The computer now learns your favorite plays and calls the defense that stops them; the coach's note names the play and what beats that defense. Interceptions now come mostly from defenders who jump the throw; a defender chasing from behind usually just breaks it up."],
 ['3.99',"The computer now answers your habits with the defenses that really stop them, and the coach's note says so."],
 ['3.98','SHARE THE GAME on HOME and in SETTINGS > DEVICE sends a friend the link.'],
 ['3.97','Online: if you and your friend are on different versions, the lobby says so and helps the older phone update before you start.'],
 ['3.96',"After each game, a coach's note tells you what beat you and what to try next."],
 ['3.95','AI-written recaps are on: online, after a game or a season, AI writes the recap (up to 20 a day). Turn it off in SETTINGS > GAME.'],
 ['3.94','Behind the scenes: the game engine can now run on its own, without the screen, for testing tools.'],
 ['3.93','Behind the scenes: every roll in a game now comes from one seeded stream, so a game can be replayed exactly. The odds are the same.'],
 ['3.92','Behind the scenes: taps, keys and controllers now go through one input object. Nothing should play differently.'],
 ['3.91','Behind the scenes: the end-of-game, halftime and drive screens now listen to the game engine. Nothing should look or play differently.'],
 ['3.90','Behind the scenes: the game engine is being separated from the screens. Nothing should play differently.'],
 ['3.89','Game, playoff and season recaps. Online, AI can write them (a setting in GAME); offline you still get one.'],
 ['3.88','The computer now learns your habits during a game. If it keeps guessing right, change it up.'],
 ['3.87','Playoffs by rank: the national playoff is the top teams of the ranking. Conference champions get no automatic spot.'],
 ['3.86','READ OPTION: a crashing end now gets to the back faster, so reading him matters more.'],
 ['3.85','SETTINGS cards are the same width on every tab on an iPad.'],
 ['3.84','Privacy is now in SETTINGS > DEVICE, with a big button back to the game.'],
 ['3.83','A bar says when a new version is out, on every menu screen. After an update, the game tells you what changed.'],
 ['3.82','A league you have played can move to your account at any week (SETTINGS > LEAGUE > MOVE TO MY ACCOUNT).'],
 ['3.81',"New run: READ OPTION. Watch the end on the far side: if he crashes at your back, tap the QB to keep it. If he stays home, let the back have it."],
 ['3.80','Fixes: the Full offseason works upright, clearer draft and roster texts, readable play filters, a better light theme, and COLOR HELP in SETTINGS > DISPLAY.'],
 ['3.79','Tips before runs: how many defenders are in the box, and whether they have seen your runs go one way.'],
 ['3.77','New runs: POWER (a guard pulls and leads) and QB SNEAK (1 yard to go).'],
 ['3.76','The defensive line can slant: a run into the slant meets a wall, a run away from it finds room.']];
let NV_UPD=null;
function nvSeen(){try{const last=localStorage.getItem(NV_SEEN);localStorage.setItem(NV_SEEN,APP_VERSION);if(last&&nvCmp(APP_VERSION,last)>0)NV_UPD={from:last,to:APP_VERSION,t:Date.now()}}catch(e){}}
function nvNotesSince(v){return NV_NOTES.filter(n=>nvCmp(n[0],v)>0&&nvCmp(n[0],APP_VERSION)<=0&&!/^Behind the scenes/i.test(n[1]))}   /* v3.97: lines that start 'Behind the scenes' stay in the notes, not in What's new */
function nvUpdNote(){
 try{document.querySelectorAll('#nvupd').forEach(e=>e.remove());if(!NV_UPD||Date.now()-NV_UPD.t>12000||UI.scr!=='menu')return;
  const m=$('menu');if(!m||!m.classList.contains('on'))return;
  if(!nvNotesSince(NV_UPD.from).length)return;   /* v3.97: nothing a player would notice: no What's new */
  const d=document.createElement('div');d.id='nvupd';d.setAttribute('role','status');
  d.innerHTML=`<button class="btn xs alt" data-nv="new">UPDATED TO V${hmEsc(APP_VERSION)} · WHAT'S NEW</button>`;
  const h=m.querySelector('h1');m.insertBefore(d,h?h.nextSibling:m.firstChild);
  clearTimeout(NV.ut);NV.ut=setTimeout(()=>{const e=$('nvupd');if(e)e.remove()},Math.max(0,12000-(Date.now()-NV_UPD.t)))}catch(e){}}
function nvWhatsNew(){try{const L=nvNotesSince(NV_UPD?NV_UPD.from:'0');const old=$('nvnew');if(old)old.remove();
 const d=document.createElement('div');d.id='nvnew';d.className='card';d.setAttribute('role','dialog');d.setAttribute('aria-label',"What's new");
 d.innerHTML=`<h3>WHAT'S NEW</h3>${L.length?L.map(n=>`<p class="sm"><b>V${hmEsc(n[0])}</b> ${hmEsc(n[1])}</p>`).join(''):'<p class="sm">Small fixes.</p>'}<button class="btn alt" data-nv="newx">CLOSE</button>`;
 const host=nvHost()||$('menu');host.insertBefore(d,host.firstChild);const u=$('nvupd');if(u)u.remove();NV_UPD=null}catch(e){}}
nvSeen();
{const mv=$('mver');if(mv)mv.textContent='V'+APP_VERSION}
if(NV_ON){setTimeout(nvCheck,10000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')nvCheck()});
 setInterval(()=>{if(!nvBusyScreen())nvCheck()},60000)}   /* every 20 minutes while a menu screen is up (nvCheck's own gap); none in a game or an online room */

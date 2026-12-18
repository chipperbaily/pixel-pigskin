/* v5.24 (#257 items 4-5, Build's page side of rpf.js): with the developer switch on, every game (not online) is recorded in the replay format (rpf.js, Gameplay's),
   and the final screen gets SEND THIS GAME (gameRecs, the same document and rules as SEND PLAY DATA: {z,t,v,from,mode,snaps,flags,kb}, z = the gzipped replay;
   snaps = the number of plays; the admin page tells it apart by z's fmt 'pp-replay') and SAVE REPLAY (a .json file for tools/replay.html).
   RECORD NEXT GAME and SAVE / SEND PLAY DATA (rec.js, the old format that automatic play data uses) are unchanged. */
const RPU={g:null,last:null,sending:false,sent:null};
{const g0=startGame;startGame=function(){const out=g0.apply(this,arguments);try{RPU.last=null;RPU.sent=null;
 if(devOn()&&G&&!recOnline()&&typeof rpfStart==='function'){rpfStart({src:'phone'});RPU.g=G}else RPU.g=null}catch(e){}return out}}
const rpuStop=()=>{try{if(RPU.g&&RPU.g===G&&typeof rpfStop==='function'){const r=rpfStop();RPU.g=null;return r}}catch(e){}return null};
{const e0=recGameEnd;recGameEnd=function(){const out=e0.apply(this,arguments);const r=rpuStop();if(r)RPU.last=r;return out}}
{const l0=recLeave;recLeave=function(){const out=l0.apply(this,arguments);rpuStop();RPU.last=null;return out}}
const rpuName=()=>recName().replace('pigskin-rec-','pigskin-replay-');
async function rpuSave(btn){const R=RPU.last;if(!R)return;const txt=JSON.stringify(R),blob=new Blob([txt],{type:'application/json'}),name=rpuName();let ok=false;
 try{const f=typeof File==='function'?new File([blob],name,{type:'application/json'}):null;if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});ok=true}}catch(e){if(e&&e.name==='AbortError'){if(btn)btn.textContent='NOT SAVED';return}}
 if(!ok){try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{try{document.body.removeChild(a);URL.revokeObjectURL(u)}catch(e){}},1500);ok=true}catch(e){}}
 if(btn)btn.textContent=ok?'SAVED '+recKB(blob.size):'COULD NOT SAVE'}
async function rpuSend(btn){const R=RPU.last;if(!R||RPU.sending)return;const say=t=>{if(btn){btn.textContent=t;btn.style.whiteSpace='normal'}};
 if(RPU.sent&&RPU.sent.r===R){say(RPU.sent.txt);return}
 RPU.sending=true;
 try{say('SENDING...');let c;try{c=await lnConn()}catch(e){let k='';try{k=lnKind(e)}catch(x){}say(k==='net'?'No connection. Use SAVE REPLAY.':'Could not send. Use SAVE REPLAY.');return}
  if(!c||!c.google||!c.email){say('SIGN IN WITH GOOGLE to send. SAVE REPLAY still works.');return}
  if(typeof CompressionStream!=='function'){say('This browser cannot compress. Use SAVE REPLAY.');return}
  const txt=JSON.stringify(R),z=await recGz(txt);if(z.length>REC_ZMAX){say('Too big to send. Use SAVE REPLAY.');return}
  const doc=rpuDoc(R,z,c.email,txt.length);
  try{await ttlSet(x=>c.ad.set('gameRecs/'+recDocId(),x),doc,TTL_DAYS.rec)}catch(e){let k='';try{k=lnKind(e)}catch(x){}say(k==='denied'?'The cloud refused this. Use SAVE REPLAY.':k==='net'?'No connection. Use SAVE REPLAY.':'Could not send. Use SAVE REPLAY.');return}
  RPU.sent={r:R,txt:'GAME SENT ('+Math.max(1,Math.round(z.length/1024))+' KB)'};say(RPU.sent.txt);return{doc}}
 catch(e){say('Could not send. Use SAVE REPLAY.')}finally{RPU.sending=false}}
/* the gameRecs document: the same eight keys SEND PLAY DATA writes (firestore.rules unchanged) */
const rpuDoc=(R,z,email,len)=>({z,t:Date.now(),v:chV(),from:String(email).slice(0,120),mode:G&&G.dfo?'dfo':G&&G.exh?'quick':'league',snaps:Math.min(1000,(R.plays||[]).length),flags:0,kb:Math.max(1,Math.min(20000,Math.round(len/1024)))});
{const p0=recPost;recPost=function(){const out=p0.apply(this,arguments);try{if(!devOn()||!RPU.last)return out;const post=$('post');if(!post||post.querySelector('#bRpuSend'))return out;
 const row=document.createElement('div');row.className='row rpurow';
 const s=document.createElement('button');s.className='btn alt';s.id='bRpuSend';s.textContent='SEND THIS GAME';s.addEventListener('click',()=>rpuSend(s));
 const v=document.createElement('button');v.className='btn alt';v.id='bRpuSave';v.textContent='SAVE REPLAY';v.addEventListener('click',()=>rpuSave(v));
 row.appendChild(s);row.appendChild(v);const rows=post.querySelectorAll('.row'),last=rows[rows.length-1];if(last&&last.parentNode)last.parentNode.insertBefore(row,last.nextSibling);else post.appendChild(row)}catch(e){}return out}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RPU,rpuSend,rpuSave,rpuDoc})}catch(e){}})}catch(e){}

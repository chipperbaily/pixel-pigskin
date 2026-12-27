/* v5.24 (#257 items 4-5) SEND THIS GAME / SAVE REPLAY, developer switch only. v5.33 (#304): the recording itself is rec.js's (every game; online with the developer switch, v5.38);
   this file only adds the two developer buttons: on the final screen (the finished game) and in LEAVE THIS GAME? (the plays so far).
   SEND THIS GAME writes the same gameRecs document as PLAY DATA (pda.js); SAVE REPLAY writes a .json file for tools/replay.html. */
const RPU={last:null,sending:false,sent:null};
async function rpuSave(btn){const R=RPU.last;if(!R)return;const txt=JSON.stringify(R),blob=new Blob([txt],{type:'application/json'}),name=recName();let ok=false;
 try{const f=typeof File==='function'?new File([blob],name,{type:'application/json'}):null;if(f&&navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});ok=true}}catch(e){if(e&&e.name==='AbortError'){if(btn)btn.textContent='NOT SAVED';return}}
 if(!ok){try{const u=URL.createObjectURL(blob),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{try{document.body.removeChild(a);URL.revokeObjectURL(u)}catch(e){quiet('rpu:rpuSave',e)}},1500);ok=true}catch(e){quiet('rpu:rpuSave',e)}}
 if(btn)btn.textContent=ok?'SAVED '+recKB(blob.size):'COULD NOT SAVE'}
async function rpuSend(btn){const R=RPU.last;if(!R||RPU.sending)return;const say=t=>{if(btn){btn.textContent=t;btn.style.whiteSpace='normal'}};
 if(RPU.sent&&RPU.sent.r===R){say(RPU.sent.txt);return}
 RPU.sending=true;
 try{say('SENDING...');let c;try{c=await lnConn()}catch(e){let k='';try{k=lnKind(e)}catch(x){quiet('rpu:rpuSend',x)}say(k==='net'?'No connection. Use SAVE REPLAY.':'Could not send. Use SAVE REPLAY.');return}
  if(!c||!c.google||!c.email){say('SIGN IN WITH GOOGLE to send. SAVE REPLAY still works.');return}
  if(typeof CompressionStream!=='function'){say('This browser cannot compress. Use SAVE REPLAY.');return}
  const txt=JSON.stringify(R),z=await recGz(txt);if(z.length>REC_ZMAX){say('Too big to send. Use SAVE REPLAY.');return}
  const doc=rpuDoc(R,z,c.email,txt.length);
  try{await ttlSet(x=>c.ad.set('gameRecs/'+recDocId(),x),doc,TTL_DAYS.rec)}catch(e){let k='';try{k=lnKind(e)}catch(x){quiet('rpu:rpuSend',x)}say(k==='denied'?'The cloud refused this. Use SAVE REPLAY.':k==='net'?'No connection. Use SAVE REPLAY.':'Could not send. Use SAVE REPLAY.');return}
  RPU.sent={r:R,txt:'GAME SENT ('+Math.max(1,Math.round(z.length/1024))+' KB)'};say(RPU.sent.txt);return{doc}}
 catch(e){say('Could not send. Use SAVE REPLAY.')}finally{RPU.sending=false}}
/* the gameRecs document: the same eight keys SEND PLAY DATA writes (firestore.rules unchanged) */
const rpuDoc=(R,z,email,len)=>({z,t:Date.now(),v:chV(),from:String(email).slice(0,120),mode:recDocMode(R),snaps:Math.min(1000,(R.plays||[]).length),flags:Math.min(1000,(R.flags||[]).length),kb:Math.max(1,Math.min(20000,Math.round(len/1024)))});
{const p0=recPost;recPost=function(){const out=p0.apply(this,arguments);try{RPU.last=RPR.last;if(!devOn()||!RPU.last)return out;const post=$('post');if(!post||post.querySelector('#bRpuSend'))return out;
 const row=document.createElement('div');row.className='row rpurow';
 const s=document.createElement('button');s.className='btn alt';s.id='bRpuSend';s.textContent='SEND THIS GAME';s.addEventListener('click',()=>rpuSend(s));
 const v=document.createElement('button');v.className='btn alt';v.id='bRpuSave';v.textContent='SAVE REPLAY';v.addEventListener('click',()=>rpuSave(v));
 row.appendChild(s);row.appendChild(v);const rows=post.querySelectorAll('.row'),last=rows[rows.length-1];if(last&&last.parentNode)last.parentNode.insertBefore(row,last.nextSibling);else post.appendChild(row)}catch(e){quiet('rpu:recPost',e)}return out}}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RPU,rpuSend,rpuSave,rpuDoc})}catch(e){quiet('rpu:start',e)}})}catch(e){quiet('rpu:start',e)}
/* v5.25: LEAVE THIS GAME? (developer switch, a game being recorded) also has SAVE REPLAY and SEND THIS GAME for the plays so far (rec.js recSoFar; LEAVE still drops it) */
{const d0=xpDraw;xpDraw=function(){const out=d0.apply(this,arguments);try{if(!devOn()||XP.v!=='main'||!recOn())return out;const e=$('xp'),box=e&&(e.querySelector('.xpc')||e);if(!box||box.querySelector('#bRpuSendX'))return out;
 const row=document.createElement('div');row.className='row rpurow';
 const s=document.createElement('button');s.className='btn alt';s.id='bRpuSendX';s.textContent='SEND THIS GAME';s.addEventListener('click',()=>{const r=recSoFar();if(!r)return;RPU.last=r;rpuSend(s)});
 const v=document.createElement('button');v.className='btn alt';v.id='bRpuSaveX';v.textContent='SAVE REPLAY';v.addEventListener('click',()=>{const r=recSoFar();if(!r)return;RPU.last=r;rpuSave(v)});
 row.appendChild(s);row.appendChild(v);box.appendChild(row)}catch(e){quiet('rpu:xpDraw',e)}return out}}
/* v5.38 (#300 stage 3): the online final screen (olFin's frame in #ol) gets the same two developer buttons for the online game's recording (rec.js) */
{const f0=olFin;olFin=function(){const out=f0.apply(this,arguments);try{RPU.last=RPR.last;if(!devOn()||!RPU.last)return out;const e=$('ol');if(!e||e.querySelector('#bRpuSendO'))return out;
 const row=document.createElement('div');row.className='row rpurow';
 const s=document.createElement('button');s.className='btn alt';s.id='bRpuSendO';s.textContent='SEND THIS GAME';s.addEventListener('click',()=>rpuSend(s));
 const v=document.createElement('button');v.className='btn alt';v.id='bRpuSaveO';v.textContent='SAVE REPLAY';v.addEventListener('click',()=>rpuSave(v));
 row.appendChild(s);row.appendChild(v);const rows=e.querySelectorAll('.row'),last=rows[rows.length-1];if(last&&last.parentNode)last.parentNode.insertBefore(row,last);else e.appendChild(row)}catch(x){quiet('rpu:olFin',x)}return out}}

/* v5.16: an in-memory cloud for the FRIENDS tests, with a JavaScript copy of the friends rules (firestore.rules).
   The adapter has the shape of lk.js's (get, list, listWhere, set, update, del, batch). It is NOT the rules engine: rules.test.mjs with the emulator is the check that counts. */
const DENY=()=>Object.assign(new Error('Missing or insufficient permissions.'),{code:'permission-denied'});
const NICK=n=>typeof n==='string'&&/^[A-Z0-9 ]{3,12}$/.test(n),CODE=c=>typeof c==='string'&&(/^[1-9][0-9]{5}$/.test(c)||/^[ABCDEFGHJKMNPQRSTUVWXYZ2-9]{6}$/.test(c));
const INT=x=>Number.isInteger(x),UID=u=>typeof u==='string'&&u.length>=1&&u.length<=128&&!/[\/_]/.test(u);
const keys=(d,ks,all)=>d&&typeof d==='object'&&Object.keys(d).every(k=>ks.includes(k))&&(!all||ks.every(k=>k in d));
const msOf=x=>x&&typeof x.getTime==='function'?x.getTime():x&&typeof x.toMillis==='function'?x.toMillis():NaN;
function createStore(){return{docs:new Map(),on:true,writes:0,reads:0}}
const NOW=()=>Date.now(),fdNow=t=>INT(t)&&t>NOW()-600000&&t<=NOW()+300000;
const HEX=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/.test(c),SM=(v,hi)=>Number.isInteger(v)&&v>=0&&v<=hi;   /* v5.21 (#271 4): MY RANKED TEAM (tm) and the peak (pk), as in the rules candidate */
function teamOK(t){return!!t&&typeof t==='object'&&Object.keys(t).every(k=>['n','c','d','u','lg','st','gt','fm','fl','mid','ez','bd'].includes(k))&&['n','c','d'].every(k=>k in t)&&typeof t.n==='string'&&/^[A-Z0-9 ']{3,16}$/.test(t.n)&&HEX(t.c)&&HEX(t.d)
 &&(!('u' in t)||SM(t.u,2))&&(!('lg' in t)||SM(t.lg,11))&&['st','gt','fm'].every(k=>!(k in t)||typeof t[k]==='boolean')&&(!('fl' in t)||SM(t.fl,1))&&(!('mid' in t)||SM(t.mid,4))&&(!('ez' in t)||SM(t.ez,5))&&(!('bd' in t)||SM(t.bd,3))}
function crOK(m){const I=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi,T=v=>I(v,0,Date.now()+864e5);return!!m&&typeof m==='object'&&!Array.isArray(m)&&Object.keys(m).every(k=>['w','l','ws','bs','bm','ru','rut','pkt'].includes(k))&&(!('w' in m)||I(m.w,0,1e5))&&(!('l' in m)||I(m.l,0,1e5))&&(!('ws' in m)||I(m.ws,-1e5,1e5))&&(!('bs' in m)||I(m.bs,0,1e5))&&(!('bm' in m)||I(m.bm,0,200))&&(!('ru' in m)||I(m.ru,0,9))&&(!('rut' in m)||T(m.rut))&&(!('pkt' in m)||T(m.pkt))}   /* v5.23 (#263): the rules' fdCrOK */
function profOK(d){const e=Object.assign({},d);if('wl' in e){if(typeof e.wl!=='boolean')return false;delete e.wl}if('s0' in e){if(!/^\d{1,3}:\d{1,6}$/.test(e.s0))return false;delete e.s0}if('se' in e){if(!/^\d{1,3};(\d{1,3}:\d,?){0,60}$/.test(e.se))return false;delete e.se}   /* v5.77 (#456), and se (v5.69) */if('tm' in e){if(!teamOK(e.tm))return false;delete e.tm}if('cr' in e){if(!crOK(e.cr))return false;delete e.cr}if('dy' in e){const m=e.dy,I=(v,lo,hi)=>Number.isInteger(v)&&v>=lo&&v<=hi;if(!(m&&typeof m==='object'&&Object.keys(m).every(k=>['d','s','st','bs'].includes(k))&&I(m.d,20260101,21001231)&&I(m.s,0,3)&&(!('st' in m)||I(m.st,0,1e5))&&(!('bs' in m)||I(m.bs,0,1e5))))return false;delete e.dy}   /* v5.23 (#264): the rules' fdDyOK */if('pk' in e){if(!SM(e.pk,5000))return false;delete e.pk}return keys(e,['nick','r','g','code','t'],1)&&NICK(d.nick)&&CODE(d.code)&&INT(d.r)&&INT(d.g)&&fdNow(d.t)&&((d.g===0&&d.r===0)||(d.g>=1&&d.g<=100000&&d.r>=100&&d.r<=5000))}
/* may uid do op on path, with data (the new document) and old (the document before), in the store st (the state before the batch)? */
function allow(st,uid,op,path,data,old){const p=path.split('/'),ex=q=>st.docs.has(q);
 if(!uid)return false;
 if(p[0]==='profiles'&&p.length===2){const u=p[1];
  if(op==='get')return uid===u||ex('friends/'+u+'/list/'+uid);
  if(op==='list')return false;
  if(op==='delete')return uid===u;
  if(uid!==u||!profOK(data))return false;
  if(!old)return data.g!==1||data.r<=300;
  if(data.r===old.r&&data.g===old.g)return true;
  return data.g===old.g+1&&(old.g===0?data.r>=100&&data.r<=300:Math.abs(data.r-old.r)<=40)}
 /* v5.77 (#456): the world board and REPORT NAME, as in firestore.rules */
 if(p[0]==='leaderboard'&&p.length===4&&p[2]==='e'||p[0]==='leaderboardAll'&&p.length===2){const u=p[p.length-1],sea=p.length===4;if(op==='get'||op==='list')return true;if(uid!==u)return false;if(op==='delete')return true;const q=st.docs.get('profiles/'+u);
  if(!q||q.wl!==true||!keys(data,['n','r','g','t'],1)||!fdNow(data.t)||data.n!==q.nick||!INT(data.r)||!INT(data.g)||data.g<10||data.g>q.g||data.r<100||data.r>5000||data.r>260+40*q.g)return false;
  if(sea?!(String(q.se||'').startsWith(p[1]+';')&&String(q.s0||'').startsWith(p[1]+':')&&data.g===q.g-+q.s0.split(':')[1]&&data.r===q.r):!(data.g===q.g&&data.r===q.pk))return false;
  return !old||data.g>=old.g&&(data.r<=old.r||data.r-old.r<=40*(data.g-old.g))}
 if(p[0]==='nameReports'&&p.length===2){if(op!=='create')return op!=='update'&&!!old&&old.from===uid;const q=st.docs.get('profiles/'+data.to);return keys(data,['from','to','n','t'],1)&&data.from===uid&&data.to!==uid&&p[1]===uid+'_'+data.to&&fdNow(data.t)&&!!q&&q.wl===true&&q.nick===data.n}
 if(p[0]==='friendCodes'&&p.length===2){if(op==='get')return true;if(op==='list')return false;
  if(op==='delete')return !!old&&old.u===uid;
  if(old&&old.u!==uid)return false;return CODE(p[1])&&keys(data,['u','n'],1)&&data.u===uid&&NICK(data.n)}
 if(p[0]==='friendReqs'&&p.length===2){if(op==='get'||op==='list'||op==='delete')return !!old&&(old.from===uid||old.to===uid);
  if(old)return false;return keys(data,['from','to','n','tn','t'],1)&&data.from===uid&&UID(data.to)&&data.to!==uid&&p[1]===uid+'_'+data.to&&NICK(data.n)&&NICK(data.tn)&&fdNow(data.t)}
 if(p[0]==='friends'&&p.length===4&&p[2]==='list'){const o=p[1],f=p[3];
  if(op==='get'||op==='list')return uid===o;if(op==='delete')return uid===o||uid===f;if(old)return false;
  return o!==f&&keys(data,['t'],1)&&fdNow(data.t)&&((uid===o&&ex('friendReqs/'+f+'_'+o))||(uid===f&&ex('friendReqs/'+o+'_'+f)))}
 if(p[0]==='invites'&&p.length===2){if(op==='get'||op==='list'||op==='delete')return !!old&&(old.from===uid||old.to===uid);
  if(old&&old.to===uid&&op==='update'){const ks=new Set([...Object.keys(old),...Object.keys(data||{})].filter(k=>JSON.stringify(old[k])!==JSON.stringify(data[k])));return [...ks].every(k=>k==='no')&&data.no===true}   /* v5.18: NO */
  const x=msOf(data&&data.expires);
  return keys(data,['from','to','n','room','expires','t'],1)&&data.from===uid&&UID(data.to)&&p[1]===uid+'_'+data.to&&NICK(data.n)&&typeof data.room==='string'&&/^[1-9][0-9]{4}$/.test(data.room)
   &&x>NOW()&&x<=NOW()+15*60000&&fdNow(data.t)&&ex('friends/'+data.to+'/list/'+uid)}
 return false}
const clone=x=>x===undefined?undefined:JSON.parse(JSON.stringify(x,(k,v)=>v));
function keep(d){const o={};for(const k of Object.keys(d)){const v=d[k];o[k]=v&&typeof v.getTime==='function'?{__ms:v.getTime(),toMillis(){return this.__ms}}:clone(v)}return o}
function adapter(st,uid){const net=()=>{if(!st.on)throw{cgKind:'net'}};
 const coll=p=>[...st.docs.keys()].filter(k=>k.startsWith(p+'/')&&k.split('/').length===p.split('/').length+1);
 const out=k=>({id:k.split('/').pop(),data:Object.assign({},st.docs.get(k))});
 const ad={
  async get(p){net();st.reads++;const old=st.docs.get(p);if(!allow(st,uid,'get',p,null,old||null)){if(old||!(p.startsWith('profiles/')||p.startsWith('friendCodes/')))throw DENY()}return{id:p.split('/').pop(),exists:!!old,data:old?Object.assign({},old):null}},
  async list(p){net();const ks=coll(p);for(const k of ks)if(!allow(st,uid,'list',k,null,st.docs.get(k)))throw DENY();if(p.startsWith('friends/')&&!allow(st,uid,'list',p+'/x',null,null))throw DENY();return ks.map(out)},
  async top(p,f,n){net();if(n>100||!/^leaderboard(All$|\/\d+\/e$)/.test(p)||st.noWl)throw DENY();const l=coll(p).map(out).sort((a,b)=>b.data[f]-a.data[f]).slice(0,n);st.reads+=l.length;return l},
  async listWhere(p,f,v){net();if(p==='profiles'||p==='friendCodes')throw DENY();const ks=coll(p).filter(k=>st.docs.get(k)[f]===v);for(const k of ks)if(!allow(st,uid,'list',k,null,st.docs.get(k)))throw DENY();
   if(!(f==='from'||f==='to')||v!==uid)throw DENY();return ks.map(out)},
  async set(p,d){net();const old=st.docs.get(p)||null;if(!allow(st,uid,old?'update':'create',p,d,old))throw DENY();st.docs.set(p,keep(d));st.writes++},
  async update(p,d){net();const old=st.docs.get(p);if(!old)throw Object.assign(new Error('no doc'),{code:'not-found'});const n=Object.assign({},old,d);if(!allow(st,uid,'update',p,n,old))throw DENY();st.docs.set(p,keep(n));st.writes++},
  async del(p){net();const old=st.docs.get(p)||null;if(!old){if(p.startsWith('profiles/')&&p==='profiles/'+uid)return;throw DENY()}if(!allow(st,uid,'delete',p,null,old))throw DENY();st.docs.delete(p);st.writes++},
  async batch(ops){net();for(const o of ops){const old=st.docs.get(o.path)||null;const nd=o.op==='update'?Object.assign({},old,o.data):o.data;
    if(o.op==='delete'?!old||!allow(st,uid,'delete',o.path,null,old):!allow(st,uid,old?'update':'create',o.path,nd,old))throw DENY()}
   for(const o of ops){if(o.op==='delete')st.docs.delete(o.path);else st.docs.set(o.path,keep(o.op==='update'?Object.assign({},st.docs.get(o.path),o.data):o.data))}st.writes+=ops.length}};
 return ad}
module.exports={createStore,adapter,allow};

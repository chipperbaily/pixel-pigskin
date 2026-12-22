/* olstub.js (v3.58 rewrite): a stand-in for Firebase for the online tests. NOT the real Firestore and NOT the real rules.
   startStub(port) -> {srv,S}: a tiny document store over HTTP (get / set / update / compare-and-set / long-poll watch). S.rtw counts rtclink writes; S.docs is the store.
   installFake(context,port): every page of the context loads fake firebase-app / -auth / -firestore modules (routed from gstatic) that talk to the store.
   The anonymous uid is kept in the page's localStorage, so a reload keeps the same player (as the real SDK does). */
const http=require('http');
function startStub(port){
 const S={docs:new Map(),rtw:0,rtlog:[],waits:[],log:[]};   /* v5.40: rtlog = each rtclink write {uid, answer, bytes} (olt.js live: offer then answer) */
 const notify=p=>{const w=S.waits;S.waits=[];for(const x of w){if(x.p===p)x.done();else S.waits.push(x)}};
 const get=p=>S.docs.get(p)||{v:0,data:null};
 const setPath=(o,k,v)=>{const ks=k.split('.');let c=o;for(let i=0;i<ks.length-1;i++){if(!c[ks[i]]||typeof c[ks[i]]!=='object')c[ks[i]]={};c=c[ks[i]]}c[ks[ks.length-1]]=v};
 const apply=(p,op,data)=>{const cur=get(p);let nd;
  if(op==='set')nd=JSON.parse(JSON.stringify(data));
  else{if(!cur.data)return{err:'not-found'};nd=JSON.parse(JSON.stringify(cur.data));for(const k in data)setPath(nd,k,data[k])}
  if(op==='del')nd=null;
  S.docs.set(p,{v:cur.v+1,data:nd});if(p.startsWith('rtclink/')){S.rtw++;try{S.rtlog.push({uid:nd&&(nd.answer?nd.guest:nd.host),answer:!!(nd&&nd.answer),bytes:JSON.stringify(data||{}).length})}catch(e){}}S.log.push([Date.now(),op,p]);notify(p);return{ok:1}};
 const srv=http.createServer((q,r)=>{
  const u=new URL(q.url,'http://x'),send=(c,o)=>{r.writeHead(c,{'content-type':'application/json','access-control-allow-origin':'*','access-control-allow-headers':'*'});r.end(JSON.stringify(o))};
  if(q.method==='OPTIONS')return send(200,{});
  let b='';q.on('data',c=>b+=c);q.on('end',()=>{let j={};try{j=b?JSON.parse(b):{}}catch(e){}
   const P=u.pathname;
   if(P==='/get'){const c=get(j.p);return send(200,{v:c.v,data:c.data})}
   if(P==='/w'){if(S.block&&S.block(j))return send(200,{err:'unavailable'});const x=apply(j.p,j.op,j.data);return send(200,x)}
   if(P==='/cas'){for(const w of j.ws){if(get(w.p).v!==w.v)return send(200,{err:'aborted'})}for(const w of j.ws){const x=apply(w.p,w.op,w.data);if(x.err)return send(200,x)}return send(200,{ok:1})}
   if(P==='/watch'){const p=u.searchParams.get('p'),v=+u.searchParams.get('v');const c=get(p);if(c.v!==v)return send(200,{v:c.v,data:c.data});
    let done=false;const fin=()=>{if(done)return;done=true;const c2=get(p);send(200,{v:c2.v,data:c2.data})};S.waits.push({p,done:fin});setTimeout(fin,15000);return}
   send(404,{err:'no'})})});
 return new Promise(res=>srv.listen(port,()=>res({srv,S})))}
const APP=`export function initializeApp(c){return{c}}`;
const AUTH=`export function getAuth(){let u=null;try{u=localStorage.getItem('__fakeuid')}catch(e){}return{currentUser:u?{uid:u}:null,authStateReady:async()=>{}}}
export async function signInAnonymously(a){let u='u'+Math.random().toString(36).slice(2,10);try{localStorage.setItem('__fakeuid',u)}catch(e){}a.currentUser={uid:u};return{user:a.currentUser}}
export function connectAuthEmulator(){}`;
const FS=port=>`const B='http://localhost:${port}';
const enc=o=>JSON.parse(JSON.stringify(o,(k,v)=>v&&typeof v==='object'&&typeof v.toMillis==='function'?{__ts:v.toMillis()}:v));
const rev=o=>o==null?o:JSON.parse(JSON.stringify(o),(k,v)=>v&&typeof v==='object'&&typeof v.__ts==='number'?Timestamp.fromMillis(v.__ts):v);
async function call(path,body){const r=await fetch(B+path,{method:'POST',body:JSON.stringify(body)});return r.json()}
export class Timestamp{constructor(ms){this._ms=ms}toMillis(){return this._ms}static fromMillis(ms){return new Timestamp(ms)}static now(){return new Timestamp(Date.now())}}
const snap=(p,d)=>({id:p.split('/').pop(),exists:()=>d!=null,data:()=>rev(d)});
export function getFirestore(){return{}}export function connectFirestoreEmulator(){}export function setLogLevel(){}
export function doc(db,c,id){return{p:c+'/'+id}}
export async function getDoc(ref){const r=await call('/get',{p:ref.p});return snap(ref.p,r.data)}
export const getDocFromServer=getDoc;
export async function setDoc(ref,data){const r=await call('/w',{p:ref.p,op:'set',data:enc(data)});if(r.err)throw{code:r.err};}
export async function updateDoc(ref,data){const r=await call('/w',{p:ref.p,op:'update',data:enc(data)});if(r.err)throw{code:r.err};}
export async function deleteDoc(ref){await call('/w',{p:ref.p,op:'del'})}
export function deleteField(){return null}export function serverTimestamp(){return Timestamp.now()}
export function onSnapshot(ref,next,err){let stop=false,v=-1;(async()=>{while(!stop){try{const r=await (await fetch(B+'/watch?p='+encodeURIComponent(ref.p)+'&v='+v)).json();if(stop)break;if(r.v!==v){v=r.v;try{next(snap(ref.p,r.data))}catch(e){}}}catch(e){if(stop)break;await new Promise(r=>setTimeout(r,500))}}})();return()=>{stop=true}}
export async function runTransaction(db,fn){for(let i=0;i<6;i++){const seen=new Map(),ws=[];
  const tx={get:async ref=>{const r=await call('/get',{p:ref.p});seen.set(ref.p,r.v);return snap(ref.p,r.data)},set:(ref,d)=>{ws.push({p:ref.p,op:'set',data:enc(d)});return tx},update:(ref,d)=>{ws.push({p:ref.p,op:'update',data:enc(d)});return tx}};
  const out=await fn(tx);if(!ws.length)return out;const r=await call('/cas',{ws:ws.map(w=>Object.assign({v:seen.has(w.p)?seen.get(w.p):0},w))});if(r.ok)return out;if(r.err!=='aborted')throw{code:r.err};await new Promise(r=>setTimeout(r,50+Math.random()*100))}throw{code:'aborted'}}`;
async function installFake(ctx,port){
 const mods={'firebase-app.js':APP,'firebase-auth.js':AUTH,'firebase-firestore.js':FS(port)};
 await ctx.route('https://www.gstatic.com/firebasejs/**',route=>{const f=route.request().url().split('/').pop();route.fulfill({status:200,contentType:'text/javascript',headers:{'access-control-allow-origin':'*'},body:mods[f]||''})})}
module.exports={startStub,installFake};

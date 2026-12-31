/* ---------- v6.61 (#818, the owner's list, Dec 30) CAMERA STYLES, A LIST FOR EACH CAMERA ----------
   GRIDIRON's view (pack 75+) says which styles each camera has and where: every screen, big screens only, PRACTICE only; the first is where a camera opens. Each camera remembers its own style; one that isn't offered here plays as
   the first. The list is kept on the device, so SETTINGS has it before a game loads the pack; a device that never had such a pack keeps the old short list (pk.js), and has no QB camera.
   pixelPigskin.camSt.<camera> = the style, pixelPigskin.camList = the list. One name: CSTY.
     CSTY.learn(v)  a view is ready      CSTY.qb()  the QB camera can be picked      CSTY.list(cam)  [[id, NAME]...] or null      CSTY.get()  the style of the camera that is on, or null      CSTY.put(id)  pick it      CSTY.tell()  the camera changed ---------- */
const CSTY=(()=>{
const K='pixelPigskin.camSt.',LK='pixelPigskin.camList',CAMS=['behind','qb','side','classic'];let M;
const all=()=>{if(M!==undefined)return M;M=null;try{const o=JSON.parse(lsGet(LK)||'null');if(o&&CAMS.every(c=>Array.isArray(o[c])&&o[c].length))M=o}catch(e){/*fine: storage*/}return M};
function learn(v){try{if(typeof v.cameraStyles!=='function'){if(all()){M=null;lsDel(LK)}return}const o={};for(const c of CAMS)o[c]=v.cameraStyles(c).map(q=>[String(q.id),String(q.label).slice(0,20),q.where||'all']);if(JSON.stringify(o)!==JSON.stringify(all())){M=o;lsSet(LK,JSON.stringify(o))}if(N3.cam!==n3SetCam()&&!HL.rp)n3CamTo(n3SetCam());else tell()}catch(e){quiet('cst:learn',e)}}
const big=()=>innerWidth>=900&&innerHeight>=600,trn=()=>{try{return!!(TRN.on&&G&&G.trn)}catch(e){return false}};
function cstList(cam){const o=all(),L=o&&o[cam||n3CamNow()];return L?L.filter(q=>q[2]==='all'||q[2]==='big'&&big()||q[2]==='practice'&&trn()).map(q=>[q[0],q[1]]):null}
/* PRACTICE's TUNE first (SET_OV), then this camera's own, then the one style he had for all of them until v6.60 */
function get(){const c=n3CamNow(),L=cstList(c);if(!L||!L.length)return null;const ok=v=>v!=null&&L.some(q=>q[0]===v),t=SET_OV['pk.cam_preset'],s=lsGet(K+c),old=c==='qb'?null:lsGet(PK_K+'cam_preset');return ok(t)?t:ok(s)?s:s==null&&ok(old)?old:L[0][0]}
function cstPut(id){const c=n3CamNow(),L=cstList(c);if(!L||!L.some(q=>q[0]===id))return false;lsSet(K+c,id);return true}
function tell(){try{if(all()&&N3.v&&typeof N3.v.options==='function'){const o=pkoOpts();if(o)N3.v.options(o)}}catch(e){quiet('cst:tell',e)}}
return{learn,list:cstList,get,put:cstPut,tell,qb:()=>!!all(),reset(){for(const c of CAMS)lsDel(K+c)}}})();
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{CSTY})}catch(e){quiet('cst:start',e)}});

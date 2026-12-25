/* ---------- v5.71 (#350): PARTS OF THE PAGE THAT LOAD LATER ----------
   Big DATA that most visits never need sits in its own file in the release copy (rel.js cuts it out and names it in window.PART_FILES), so the first download is smaller: the season emblems (sea-art.js) and
   the older What's new notes (vr.js). Data only: the code stays in the page. The full page (index.html, tests) holds everything and never fetches.
   partGet(name) resolves true when the data is in. Files are named by their content (part-<name>-<hash>.json), so sw.js keeps them across releases; the page also puts them in that cache, because on a first visit
   sw.js may not control the page yet. No connection and nothing kept: false, and the caller goes on without it. */
const PART={p:{},into:{}};
function partIn(name,fn){PART.into[name]=fn}
const partFile=name=>{try{return(typeof window!=='undefined'&&window.PART_FILES||{})[name]||null}catch(e){return null}};
function partGet(name){const F=partFile(name);if(!F)return Promise.resolve(true);if(PART.p[name])return PART.p[name];
 return PART.p[name]=fetch(F).then(r=>{if(!r.ok)throw new Error(String(r.status));try{if(window.caches){const cp=r.clone(),pre='/part-'+name+'-';window.caches.open(typeof IS_BETA!=='undefined'&&IS_BETA?'pixel-pigskin-sndb':'pixel-pigskin-snd').then(c=>c.match(F).then(hit=>hit?0:c.keys().then(ks=>Promise.all(ks.filter(k=>k.url.includes(pre)).map(k=>c.delete(k)))).then(()=>c.put(F,cp)))).catch(()=>{})}}catch(e){}return r.json()})
  .then(d=>{PART.into[name](d);delete window.PART_FILES[name];return true}).catch(()=>{delete PART.p[name];return false})}
/* after start-up, so a phone that visited once can do all of it offline */
function partIdle(){try{setTimeout(()=>{partGet('notes');try{if(seaIx()>=0||seaIx()<0&&seaT0()!=null&&seaT0()-seaT()<7*864e5)partGet('sea')}catch(e){}},8000)}catch(e){}}

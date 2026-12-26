/* v5.25 recording label (Gameplay chat, Dec 18): a ranked game's recording says mode 'ranked' and carries its rating.
   run: node src/t/v525reclabel.js  (from D:\Pigskin, after the drop-in) */
const fs=require('fs'),path=require('path');const t=fs.readFileSync(path.join(__dirname,'..','rec.js'),'utf8');
const ok=/mode=recOnline\(\)\?'online':G\.dfo\?'dfo':G\.rk\?'ranked':G\.exh\?'quick':'league'/.test(t)&&/rating=G\.rk&&G\.rk\.r!=null\?G\.rk\.r:null/.test(t)   /* v5.80: rec.js recMode, online since v5.38 */;
const mk=(rk,exh,dfo)=>{const G={rk,exh,dfo};return G.dfo?'dfo':G.rk?'ranked':G.exh?'quick':'league'};
const ok2=mk({r:742},1,0)==='ranked'&&mk(null,1,0)==='quick'&&mk(null,0,0)==='league'&&mk(null,1,1)==='dfo';
console.log(ok&&ok2?'v525reclabel: ALL OK':'v525reclabel: FAIL');process.exit(ok&&ok2?0:1);

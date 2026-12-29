/* ---------- v6.24 (#658, the owner's rule of Dec 28) LEAVING EARLY DOESN'T COUNT ----------
   RANKED and KNOCKOUT: while less than 60 seconds of game clock have run in quarter 1 and it is 0-0. DAILY: until the first snap (dl.js). The leave box then says "Leave, it doesn't count": one tap, no rating, record, stats or play data.
   THE SAME GAME WAITS: who gets the opening kick and the wind are kept until a game counts, so leaving can't fish for a better start.
     LVE.free(g)  g = G or a saved game's g      LVE.start(kind, id, pick) -> 'me' | 'opp', from onGameStart before      LVE.started()  after      LVE.counted(kind)  a game counted: forget them      LVE.LINK  the words
   pixelPigskin.early = {v: 1, rk: {id, f, w}, ko: {id, f, w}}, id = the rating, or KNOCKOUT's day and round */
const LVE=(()=>{
const K='pixelPigskin.early',LINK="Leave, it doesn't count",SAY="That game doesn't count.";let cur=null;
const get=()=>{try{const o=JSON.parse(lsGet(K)||'null');if(o&&o.v===1)return o}catch(e){/*fine: storage*/}return{v:1}},put=o=>lsSet(K,JSON.stringify(o));
const free=g=>!!g&&!g.ot&&g.me===0&&g.op===0&&g.qLen*4-g.clock<Math.min(60,g.qLen)-1e-6;
function lveStart(kind,id,pick){const o=get();if(!o[kind]||o[kind].id!==id||!/^(me|opp)$/.test(o[kind].f)){o[kind]={id,f:pick(),w:null};put(o)}cur=kind;return o[kind].f}
{const w0=windNew;windNew=function(){const w=w0();if(!cur)return w;const o=get(),q=o[cur];if(!q)return w;if(q.w)return q.w;q.w=w;put(o);return w}}
const counted=kind=>{const o=get();if(o[kind]){delete o[kind];put(o)}};
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{LVE})}catch(e){quiet('lve:start',e)}});
return{free,start:lveStart,started(){cur=null},counted,LINK,SAY}})();

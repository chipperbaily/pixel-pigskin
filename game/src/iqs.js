/* ---------- v7.02 (#984) PIXEL'S NEW BRAIN IN THE SCREENS (iq.js is the brain itself) ----------
   1. BLITZ WARNING (SETTINGS > PLAY): OFF / FLASH / SHOW ME = PIQ.warn 0 / 1 / 2, drawing only (p4-play.js iqWarn). A new player starts with FLASH (the owner, Dec 31: 'start with flash').
   2. SEVEN DEFENSES on PIXEL in place of fifteen (the owner, Dec 31: 'yes for defense fold') wherever a player picks or reads one: the call, the PLAYBOOK, PRACTICE. fold(id) = the card an old one belongs to.
      The ADVANCED list only loses the two that play just like another card. DEFENSE ONLY and the quiz keep their own lists (the old brain plays there); GRIDIRON is not touched. */
const IQS=(()=>{
const W=['OFF','FLASH','SHOW'],TWIN=new Set(['under','2mrat']);
const on=()=>{try{return!!PIQ.on&&!!PIQ.fold&&!pxNew()&&!dfQuiz()&&!(G&&G.dfo)}catch(e){return false}};
function fold(id,all){if(!on()||(all||dfxAdv())&&!TWIN.has(id))return id;const d=DEFD.find(x=>x.id===id);if(!d)return id;const n=PIQ.cardOf(d.name);return n===d.name?id:(DEFD.find(x=>x.name===n)||d).id}
/* a list of defenses with the folded ones gone; all = the long list */
const list=(L,all)=>{if(!on())return L;const has=new Set(L.map(d=>d.id));return L.filter(d=>{const f=fold(d.id,all);return f===d.id||!has.has(f)})};
const apply=()=>{const k=W.indexOf(setGet('blitzw'));PIQ.warn=k<0?1:k};
const row=()=>stRow('bzww','BLITZ WARNING',styBtns('data-bzw',setGet('blitzw'),[['OFF','OFF'],['FLASH','FLASH'],['SHOW','SHOW ME']]),'Flash: a ! and a red blink. Show me: who comes, and who to throw to.');
setOn(e=>{if(e.id==='blitzw')apply()});
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-bzw]');if(b&&setSet('blitzw',b.dataset.bzw))styRedraw()}catch(x){quiet('iqs:on click',x)}});
try{apply()}catch(e){quiet('iqs:start',e)}
return{fold,list,row,apply,on}})();

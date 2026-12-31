/* ---------- v6.61 (#803, #843; owner, Dec 30: 'could the keep button be a. it's the easiest to hit') READ OPTION ON GRIDIRON ----------
   The pack (PPNEW.keep, pack 75+, SIM only) hands the ball to the back by itself; KEEP before that and the QB runs. From the snap until the choice is over the juke button means KEEP: A, SPACE, the big A on the screen, and a tap on the QB.
   Not in the first .2 s, so a double tap on the snap keeps nothing. What the end will do (state.read.crash) is never shown. ARCADE and older packs: PIXEL plays it, as before.
     RDO.ok()  the pack runs it      RDO.open(st)  he can still choose      RDO.act(st, a)  the player's action, or null      RDO.key(st)  the button's name on the field before the snap and until the choice ---------- */
const RDO=(()=>{
const WAIT=.2;
const ok=()=>{try{const P=penPack();if(!P||!P.keep||!penOn())return false;const o=pkoOpts();return!!o&&o.style==='sim'}catch(e){return false}};
const open=st=>!!(st&&st.phase==='live'&&st.read&&st.read.kept===null&&!st.read.want);
const act=(st,a)=>!open(st)||a.t!=='JUKE'?a:st.t<WAIT?null:{t:'KEEP'};
function rdKey(st){if(!st||!st.read||st.read.kept!==null||st.phase!=='live'&&st.phase!=='pre')return'';const ph=OSC.phase();if(ph)return'A';if(N3.inp&&N3.inp.mode&&N3.inp.mode()==='pad')return'A';return n3Touch()?'':'SPACE'}
/* a tap on the QB */
addEventListener('pointerdown',e=>{try{const st=N3.st;if(e.target!==N3.cv&&e.target!==N3.ov||!n3Live()||!open(st)||st.t<WAIT)return;const q=n3Qb(st),r=N3.ov.getBoundingClientRect();if(!q)return;
 for(const z of[.8,2]){const s=N3.v.project(q.x,q.y,z);if(s&&!s.hide&&Math.hypot(r.left+s.x*r.width/N3.ov.width-e.clientX,r.top+s.y*r.height/N3.ov.height-e.clientY)<44){N3.q.push({t:'KEEP'});return}}}catch(x){quiet('rdo:tap',x)}},true);
return{ok,open,act,key:rdKey}})();
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{RDO})}catch(e){quiet('rdo:start',e)}});

/* ---------- v6.29 (#677) BULLET, THE SAME IN EVERY STYLE AND ON BOTH ENGINES. src/bul.js, one name: BLT.
   While he can throw with a pull, the corner button says BULLET. A tap on it, or a short tap of the other thumb anywhere on the field, turns it on; the next one turns it off; it ends with the play.
   On = yellow with a check mark, and the aiming ring says BULLET. The button stands on the side away from the pulling hand: by the QB's place on the screen until a finger pulls, then by that finger.
     BLT.on()   it is on now      BLT.cls()   the button's classes (p4.js)      BLT.tag(draw,x,y,w)   the word at PIXEL's ring (p4-play.js, bq.js; GRIDIRON's ring: n3.js) */
const BLT=(()=>{
const F=new Map();let g=null,left=null,by=null;   /* the fingers that are down: where each began and is now; the side for this play */
const on=()=>n3Game()?THR.isBul():!!(G&&G.mode==='live'&&G.bullet);
{const at=e=>{const r=mvRaw(e),c=cv.getBoundingClientRect();return{x:r.x/((ROT?c.height:c.width)||1),px:e.clientX,py:e.clientY}};
 addEventListener('pointerdown',e=>{try{if(e.target&&e.target.closest&&e.target.closest('button'))return;const p=at(e);F.set(e.pointerId,{x0:p.x,a:p,b:p})}catch(x){quiet('bul:down',x)}},true);
 addEventListener('pointermove',e=>{const f=F.get(e.pointerId);if(f)f.b={px:e.clientX,py:e.clientY}},true);
 for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{F.delete(e.pointerId)},true)}
/* the finger that pulls: PIXEL knows its number, the pack only how far it was dragged */
function puller(){if(!n3Game()){const a=ctrl.aim;return a&&a.id!=null?F.get(a.id):null}
 const d=N3.tp&&N3.tp.marks&&N3.tp.marks.drag;if(!d)return null;let b=null,m=24;for(const f of F.values()){const k=Math.hypot(f.b.px-f.a.px-d.dx,f.b.py-f.a.py-d.dy);if(k<m){m=k;b=f}}return b}
function qbX(){try{if(n3Game()){const b=N3.st&&N3.st.ball,p=b&&N3.v.project(b.x,b.y,1);return p?p.x/N3.cv.width:.6}return bqOn()?.5:sx(G.qb.x)/W}catch(e){return .6}}
function cls(){try{if(g!==G.play){g=G.play;left=null;by=null}const f=puller();if(f&&by!==f){by=f;left=f.x0>=.42}if(left===null)left=qbX()>=.42;return(left?' bll':'')+(on()?' blo':'')}catch(e){quiet('bul:cls',e);return''}}
function tag(draw,x,y,w){if(on())draw('BULLET',Math.max(34,Math.min(w-34,x)),y,6,11,'#fff','center')}
return{on,cls,tag}})();

// SCRAMBLE STICK (#305, v5.30): holding a move finger during the drop-back draws a ring where it went down and a dot at the finger (clamped to the ring); gone when it lifts. Side view, FLIP and BEHIND QB.
const cv=document.getElementById('c'),ctx=cv.getContext('2d');
const pe=(type,id,x,y)=>{const e=new PointerEvent(type,{bubbles:true,cancelable:true,pointerId:id,clientX:x,clientY:y,pointerType:'touch',isPrimary:false});(type==='pointerup'?window:cv).dispatchEvent(e)};
const lum=(x,y)=>{const d=ctx.getImageData(Math.round(x)-1,Math.round(y)-1,3,3).data;let m=0;for(let i=0;i<d.length;i+=4)m=Math.max(m,(d[i]+d[i+1]+d[i+2])/3);return m};
const toSnap=async()=>{for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss!=='op'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(50)}return false};
const one=async(name,setup)=>{pp.ttlShow(true);pp.xhQuick();await W(200);setup();await W(150);
 ok(await toSnap(),name+': my ball before the snap');
 const S=pp.S(),i=S.plays.findIndex(q=>q.name==='FOUR VERTS');if(i>=0)pp.callPlay(i);pp.INP.snap('pass');await W(150);
 const r=cv.getBoundingClientRect(),ax=r.left+r.width*.12,ay=r.top+r.height*.55;
 pe('pointerdown',21,ax,ay);await W(60);pe('pointermove',21,ax+120,ay);await W(300);   /* 120 px: past the 40 px ring, so the dot is clamped */
 const d=pp.MV.drawn,n1=d&&d.n;await W(120);const d2=pp.MV.drawn;
 const on=!!d&&pp.mvStickOn(),grew=!!d2&&d2.n>n1;
 const clamp=!!d2&&Math.abs(Math.hypot(d2.dx-d2.x,d2.dy-d2.y)-d2.R)<1.5;
 const ring=d2?lum(d2.x-d2.R,d2.y):0,bg=d2?lum(d2.x-d2.R/2,d2.y+d2.R/2):0,dot=d2?lum(d2.dx,d2.dy):0;
 ok(on&&grew,name+': held, the stick is drawn every frame ('+(d2&&d2.n)+' frames)');
 ok(clamp,name+': the dot is clamped to the ring\'s edge (ring '+(d2?d2.R.toFixed(0):'-')+' px)');
 ok(ring>bg+40&&dot>bg+60,name+': the ring and the dot show on the field (brightness ring '+ring.toFixed(0)+', dot '+dot.toFixed(0)+', field '+bg.toFixed(0)+')');
 pe('pointerup',21,ax+120,ay);await W(120);const nUp=pp.MV.drawn.n;await W(150);
 ok(!pp.mvStickOn()&&pp.MV.drawn.n===nUp,name+': lifted, it is gone');
 try{pp.xhLeave()}catch(e){}await W(200)};
await one('side view',()=>{pp.bqSet(false)});
await one('FLIP',()=>{pp.bqSet(false);pp.FLIPset(true)});
await one('BEHIND QB',()=>{pp.FLIPset(false);pp.bqSet(true)});
pp.bqSet(false);

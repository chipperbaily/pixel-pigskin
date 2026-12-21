// SIDELINE THROW CIRCLE (#295, v5.38; the v5.11 #229 ring): an aimed throw near a sideline lands where its ring is drawn (within the catch ring, about 1.5 yd); past the
// sideline the ring says THROW AWAY and the ball lands out of bounds. Side view and FLIP, both sidelines. Uses the game's own release (pointerup with ctrl.aim set).
const toSnap=async()=>{for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss!=='op'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(50)}return false};
const one=async(name,flip,dx,dy)=>{pp.FLIPset(flip);pp.ttlShow(true);pp.xhQuick();await W(200);
 if(!await toSnap()){ok(false,name+': my ball before the snap');return}
 pp.INP.snap('pass');for(let i=0;i<60&&!(pp.G().play&&pp.G().play.phase==='back');i++)await W(25);
 pp.setCtrl({aim:{id:null,px:0,py:0,cx:dx,cy:dy}});const L=pp.aimNow();window.dispatchEvent(new PointerEvent('pointerup',{pointerId:1}));await W(30);
 const P=pp.G().play,land=P&&P.land;
 if(!L||!land){ok(false,name+': the throw left ('+JSON.stringify([!!L,!!land])+')');try{pp.xhLeave()}catch(e){}return}
 const d=Math.hypot(land.x-L.x,land.y-L.y),out=land.y<0||land.y>40;
 if(L.away)ok(out||d<=1.5,name+': past the sideline the ring says THROW AWAY and the ball goes out ('+land.y.toFixed(1)+' yd across)');
 else ok(d<=1.5&&!out,name+': the ball lands inside its ring ('+d.toFixed(2)+' yd from the ring, at '+land.y.toFixed(1)+' yd across)');
 try{pp.xhLeave()}catch(e){}await W(150)};
for(const flip of[false,true]){const f=flip?'FLIP':'side view';
 await one(f+', far sideline',flip,-60,-80);await one(f+', near sideline',flip,-60,80);
 await one(f+', past the far sideline',flip,-40,-95);await one(f+', past the near sideline',flip,-40,95)}
pp.FLIPset(false);

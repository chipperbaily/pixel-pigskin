// BEHIND QB: on a pass play the QB can scramble (steer left), and the behind-QB camera keeps him on screen the whole time. (Main, #297; v5.28 uses the game's own bqLat)
pp.bqSet(true,'rk');pp.rkGo();for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss!=='op')break;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;await W(50)}
let G=pp.G();ok(G&&G.mode==='presnap'&&pp.bqOn(),'my ball, behind QB, before the snap (mode '+(G&&G.mode)+', poss '+(G&&G.poss)+')');
const lat=pp.bqLat||(y=>(y-20)*(pp.FLFW||53.3)/40);  /* field rows (0-40) to yards across */
const key=(t,k)=>window.dispatchEvent(new KeyboardEvent(t,{key:k,code:k,bubbles:true}));
key('keydown','p');key('keyup','p');await W(700);
const y0=pp.G().qb.y;key('keydown','ArrowLeft');let out=0,n=0,minx=1e9,maxx=-1e9;
for(let i=0;i<14;i++){await W(100);const g=pp.G();if(!g||g.mode!=='live')break;const q=g.qb,s=pp.bqP(q.x,lat(q.y),0);n++;if(!s||s.x<0||s.x>pp.BQ.cw||s.y<0||s.y>pp.BQ.ch)out++;else{minx=Math.min(minx,s.x);maxx=Math.max(maxx,s.x)}}
key('keyup','ArrowLeft');const y1=pp.G().qb.y;
ok(Math.abs(lat(y1)-lat(y0))>=2,'steering: the QB moved across the field ('+(lat(y1)-lat(y0)).toFixed(1)+' yd)');
ok(n>=5&&out===0,'the QB stays on screen in '+(n-out)+' of '+n+' frames (x '+Math.round(minx)+'-'+Math.round(maxx)+' of '+pp.BQ.cw+')');

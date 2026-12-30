/* ---------- v6.42 (#734) AUTO KICKS: NO KICK SCENE (owner: 'why still see cutscene of the kick when have auto kicks on') ----------
   With KICKS on AUTO (PIXEL's setting or GRIDIRON's own, kicksAuto()) a field goal, an extra point, a punt and their punt are worked out before the next picture, and
   the result comes up in its box (PIXEL: over the last play, GRIDIRON: over the men as they lined up). The kick itself is the same one as before (the same steps, the same dice, the clock and the stats).
   Kickoffs were one line already (penew.js). Not in the guided drive (it teaches the kick) and not online (both phones show the same kick). */
const AKK=(()=>{let busy=false;
 const on=()=>{try{return!!G&&!(G.tut&&TUT.on)&&!G.online&&!OL.on&&kicksAuto()}catch(e){return false}};
 function settle(){if(busy||!on())return;busy=true;try{const p=PEN.p;let n=0;
   if(p&&G.ka&&G.ka.pen){while(PEN.p===p&&G.mode==='kickaim'&&n++<900)penKickStep(.05);N3.evs=[];N3.B=null}   /* v6.47 (#765): N3.st stays, so the men stand where they were while the result shows; N3.ks = that line-up, without its routes (n3Marks) */
   if(G.mode==='kick'&&G.kick){updateKick(G.kick.dur);n++}if(n)N3.ks=N3.st}catch(e){quiet('akk:settle',e)}finally{busy=false}}
 const after=f=>function(){const r=f.apply(this,arguments);settle();return r};
 /* a field goal lines up its own men: the men and the ball of the last play come back under the result */
 const MEN=['ol','qb','recs','dl','lb','db','defs','rush','bp'];
 {const s0=startKickAim;startKickAim=function(){const g=G,was=on()?MEN.map(k=>g[k]):null,r=s0.apply(this,arguments);settle();if(was&&G===g&&!/^kick/.test(g.mode))MEN.forEach((k,i)=>{g[k]=was[i]});return r}}
 doKick=after(doKick);startMyDrive=after(startMyDrive);
 {const e0=n3Ev;n3Ev=function(){if(!busy)return e0.apply(this,arguments)}}   /* the 3D field never hears of a kick nobody watches */
 return{on,settle}})();

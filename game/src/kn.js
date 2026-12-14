/* ---------- v4.55 KNEEL (Gameplay, Build #128 / #127 idea; gate per Bots, Dec 14). Logic only: no drawing, no page.
   The QB takes the snap and goes down at the line - 1 yd: no fumble, no injury, no random draw; it ends as an in-bounds run (endPlay 'tackle'), so the clock runs
   as after any in-bounds run (the 5 s run-off, which ticks in the pre-snap late in a half) and it counts as a QB rush of -1.
   kneelOK()  = the PLAYS sheet may show KNEEL: my offense, pre-snap, leading, not online / DEFENSE ONLY / a try / a fake / overtime,
                and late in the half (time left <= qLen/3) or kneelSug().
   kneelSug() = mark it SUGGESTED: the half ends on kneels. Each kneel on downs before 4th takes KNEEL_T (5 s: the run-off; the live kneel itself runs no clock),
                each of their timeouts stops one run-off, and a 4th-down kneel gives the ball back (turnover on downs comes before the run-off), so:
                time left (after any run-off still ticking) <= KNEEL_T x (4 - down) - KNEEL_T x their timeouts.
   kneelSnap() (INP.call('kneel')) snaps it; kneelStep() is the live frame (eng.js). Event: SNAP {type:'run', kneel:true}. */
const KNEEL_ON=true,KNEEL_T=5,KNEEL_DUR=.8,KNEEL_YD=1;
function kneelHalfLeft(){const h=G.qLen*2,line=G.ot?0:(G.half||G.clock<=h?0:h);return G.clock-line-(G.roP>0?G.roP:0)}
function kneelBase(){try{return !!(KNEEL_ON&&G&&G.mode==='presnap'&&G.poss==='me'&&!G.dfo&&!G.online&&!OL.on&&!G.pat&&!G.fake&&!G.ot&&!G.trn&&G.me>G.op&&G.clock>0)}catch(e){return false}}
function kneelSug(){if(!kneelBase())return false;const to=(G.to&&G.to.op)|0,need=KNEEL_T*Math.max(0,4-G.down-to);return kneelHalfLeft()<=need}
function kneelOK(){return kneelBase()&&(kneelHalfLeft()<=G.qLen/3||kneelSug())}
function kneelSnap(){if(!kneelOK())return false;
 G.sn=1;G.rn=null;G.mot=null;REC_CP=null;
 if(G.roP>0){G.clock=Math.max(0,G.clock-G.roP);G.roP=0}   /* the rest of the run-off at the snap, as snap() does */
 const q=G.qb;q.nm=S.names.qb;
 G.play={type:'run',t:0,phase:'run',thrown:false,tgt:null,ball:null,runner:q,T:0,kneel:1};G.ro=0;G.rev=null;G.recap=null;RC_SHOW=false;OL.rcPend=null;G.bullet=false;
 engEmit('SNAP',{type:'run',kneel:true});G.mode='live';updCtl();
 if(REC.arm){try{recSnap('run',null,false)}catch(e){}}try{pcsSnap('run')}catch(e){}try{hlSnap()}catch(e){}try{usgSnapOwn()}catch(e){}
 return true}
/* the live frame: nobody else moves; the QB is down at the line - 1 after KNEEL_DUR */
function kneelStep(dt){const p=G.play;p.t+=dt;const q=G.qb,tx=G.los-KNEEL_YD;q.x+=(tx-q.x)*Math.min(1,dt*6);
 if(p.t>=KNEEL_DUR){q.x=tx;endPlay('tackle',tx)}}

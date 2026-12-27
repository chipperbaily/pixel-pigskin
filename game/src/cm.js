/* ---------- v4.16 CAMERA MOMENTS (bulletin #63, prompt claude/pixel-pigskin-prompt-camera-moments.md). src/cm.js. Drawing only, no random draws.
   1 HIT SHAKE: the old 2 px shake (p4.js hitShake) now scales with the hit: SHAKE_MAX px for a sack or a hard hit (the runner's speed), about 1 px for an arm tackle,
     over SHAKE_MS. PLAY CAM OFF keeps the old 2 px / 120 ms.
   2 TOUCHDOWN PUSH-IN: a live play that ends in a touchdown holds the banner TD_MS (p3.js endPlay: BN_PRE) while pcTarget eases to TD_ZOOM on the scorer. A tap skips it.
   3 LEAD INTO OPEN SPACE: while zoomed on a carrier, the zoom's focus leans toward the side with more room (defenders within LEAD_RANGE yd ahead), at most LEAD_MAX yd,
     eased at half the PLAY CAM rate (pcam.js pcTarget / pcEase).
   4 KICK FLOAT: SKIPPED. The kick's flight is drawn on the field, but the zoom is a CSS scale of the field canvases: zooming OUT below 1 would shrink the canvases and
     show the empty frame around them, and the drawing has no field beyond the canvas to show. The camera already follows the ball, and the returner gets the PLAY CAM zoom.
   5 FINAL WHISTLE PULL-OUT: a hand-played game's end runs the PARK shot (parkRun) with the final score big in the middle, then the final screen. Follows PARK VIEW;
     not online, not the Training Room (DEFENSE ONLY and exhibitions get it). A tap cuts it short (the park shot's own skip). Reduced motion: the park's still.
   1-3 follow PLAY CAM (pcOn: OFF or reduced motion = none). ---------- */
const SHAKE_MAX=4,SHAKE_MS=.2,TD_ZOOM=1.6,TD_MS=.8,LEAD_MAX=4,LEAD_RANGE=10;
/* 1: the size of a hit, 0..1 (a sack is a full hit; a tackle by the runner's speed) */
function cmHitSize(e,sack){if(sack)return 1;const sp=Math.abs(e&&e.vx||0)+Math.abs(e&&e.vy||0);return clamp((sp-2)/5,0,1)}
function cmHit(e,sack){if(!pcOn()){HIT.amp=2;HIT.sh=.12;return}const k=cmHitSize(e,sack);HIT.amp=Math.max(.6,k*SHAKE_MAX);HIT.sh=SHAKE_MS*(.5+.5*k);HIT.t0=HIT.sh}
/* 2: endPlay asks how long to hold the banner for a touchdown; it notes the scorer */
function cmTdHold(c){try{if(!pcOn()||(typeof presQuick==='function'&&presQuick())||!G||G.online||OL.on||G.trn)return 0;if(!c)return 0;   /* v5.41 (#331): c = the scorer's spot at the whistle (the PLAY RESULT's td: the returner, else the runner), no longer the live play */
 G.tdP={x:c.x,y:c.y};return TD_MS}catch(e){return 0}}
const cmTdOn=g=>!!(g&&g.tdP&&g.mode==='banner'&&g.bn&&g.bn.pre>0);
/* 3: the lean, in yd across the field (+ = toward larger y) */
function cmLead(g,c,dir){const opp=(g.defs||[]).includes(c)?[g.qb,...(g.recs||[]),...(g.ol||[])]:(g.defs||[]);let s=0,w=0;
 for(const d of opp){if(!d||d===c||d.fall!=null)continue;const ax=(d.x-c.x)*dir;if(ax<-1||ax>LEAD_RANGE)continue;const wt=1/(1+Math.max(0,ax));s+=(d.y-c.y)*wt;w+=wt}
 if(!w)return 0;return clamp(-s/w*.6,-LEAD_MAX,LEAD_MAX)}
/* 5: the final pull-out, then the final screen (scr.js FINAL listener) */
function cmFinal(d){let go=false;try{go=!!(G&&!G.trn&&!G.online&&!OL.on&&parkWant())}catch(e){go=false}
 if(!go){endGameShow(d);return}
 const e=document.createElement('div');e.id='cmfin';e.setAttribute('role','status');
 const ab=abPair(S.name,G.opp.name),me=hmEsc(ab[0]),op=hmEsc(ab[1]);e.innerHTML=`<span class="cmf">FINAL${G.ot?' (OT)':''}</span><span><b class="cmy">${me} ${d.gm}</b>  <b>${op} ${d.go}</b></span>`;
 (document.getElementById('app')||document.body).appendChild(e);
 let done=false;const fin=()=>{if(done)return;done=true;try{e.remove()}catch(x){quiet('cm:fin',x)}endGameShow(d)};
 parkRun(fin);if(!PS.on)fin()}

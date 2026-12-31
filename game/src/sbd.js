/* ---------- v6.61 (#841, Art; owner, Dec 30: 'league games can show stuff for the home team ... if there is something for the trophy room at stake, show that somewhere on the field') THE STADIUM'S SCOREBOARD ----------
   GRIDIRON: the view (pack 75+, v.board) paints the board, the wall, the clock and the prize; here it gets what the scoreboard at the top says, read from that scoreboard itself, so the two can't differ. The view paints only what changed.
   At stake: the cup in a league's final, the ring of his rank in KNOCKOUT's final. (RANKED's emblem waits: RANKED plays on PIXEL.)
   HALFTIME: the camera goes up to the board, then the halftime page comes; any tap or key goes on at once. Not with CUTSCENES QUICK or REDUCE MOTION.
     SBD.tick()  every frame (n3.js)      SBD.half(go)  true: it shows the board and calls go() after it      SBD.final(d,go)  the same after the final whistle ---------- */
const SBD=(()=>{
let v0=null,at=0,H=null,P={};
const has=()=>{try{return n3Game()&&!!N3.v&&N3.ready&&typeof N3.v.board==='function'}catch(e){return false}},tx=i=>{const e=$(i);return e?e.textContent.trim():''};
/* a drawing as a picture: null until it is there */
function sbPic(k,svg){if(P[k])return P[k].ok?P[k].im:null;const o=P[k]={im:new Image(),ok:false};o.im.onload=()=>{o.ok=true};o.im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);return null}
const cup=()=>sbPic('cup',SOV.cup.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="300" height="332" '));
function ko(){const w=KO.view(),k=clamp(w&&w.k|0,0,9);return{k,im:sbPic('ring'+k,PPRINGS.ring(k,1,300))}}
function sbData(){const b=BGF.big(),k=b&&b.k,o={me:tx('ghs1'),opp:tx('ghs2'),an:tx('gha1').replace(/^#?\d+ /,''),bn:tx('gha2').replace(/^#?\d+ /,''),t:tx('ght'),q:tx('ghq'),dd:tx('ghdd').toUpperCase(),ta:G.to?G.to.me|0:0,tb:G.to?G.to.op|0:0,poss:G.poss==='opp'?'opp':'me',icon:null,stake:null,half:H};
 if(k==='po'||k==='fn'){o.icon=cup();if(k==='fn')o.stake={art:'cup',img:o.icon,text:'LEAGUE|TITLE'}}else if(k==='ko'){const r=ko();o.icon=r.im;if((G.ko.rd|0)>=4)o.stake={art:'ring',img:r.im,text:PPRINGS.NAMES[r.k]+'|RING'}}return o}
function sbTick(){try{if(!has()){v0=null;return}const n=performance.now();if(N3.v===v0&&n-at<200)return;at=n;if(N3.v!==v0){v0=N3.v;H=null}
 if(G.trn||G.tut)return;v0.board(sbData())}catch(e){quiet('sbd:tick',e)}}
/* the numbers of the first half */
function nums(){const s=G.st||{},o=G.ost||{};return{rows:[['YARDS',String((s.pyd|0)+(s.ryd|0)),String(o.yd|0)],['TURNOVERS',String(s.to|0),String(o.to|0)]],best:''}}
function sbHalf(go){try{if(!has()||presQuick()||G.dfo||n3RplOn())return false;H=nums();v0=N3.v;v0.board(sbData());N3.idh=null;n3Idle('half');const ms=v0.halftime(true);if(!(ms>0)){H=null;v0.halftime(false);return false}
  /* the view's camera needs a man to start from: it is aimed with one, then he is far behind it; both in this one frame, so he is never seen */
  N3.idh=N3.id1;n3Idle('half');N3.id1.players[0].x=-60;n3Idle('half');N3.id0=null;
  const g=G;let done=0;const fin=e=>{if(done)return;if(e){if(e.type==='keydown'&&/^(Shift|Control|Alt|Meta)$/.test(e.key))return;e.preventDefault();e.stopImmediatePropagation()}done=1;clearTimeout(t);removeEventListener('pointerdown',fin,true);removeEventListener('keydown',fin,true);H=null;N3.idh=null;if(N3.v)try{N3.v.halftime(false)}catch(x){quiet('sbd:down',x)}if(G===g&&G.mode==='half')go()};
  const t=setTimeout(fin,ms);addEventListener('pointerdown',fin,true);addEventListener('keydown',fin,true);return true}catch(e){quiet('sbd:half',e);H=null;N3.idh=null;return false}}
/* v6.72 (#811, 9) THE FINAL WHISTLE: the view's camera goes up and back until the whole field is in the picture, FINAL and the score over it (v.final, pack 75+), then the result page. The game is saved before it (endGame). A tap or a key goes on at once; not with
   CUTSCENES QUICK or REDUCE MOTION. The scoreboard at the top steps aside meanwhile (class n3fw) */
function sbFinal(d,go){try{if(!has()||typeof N3.v.final!=='function'||presQuick()||G.dfo||G.trn||n3RplOn())return false;const v=N3.v,g=G,app=$('app');v0=v;
  N3.idh=null;n3Idle('over');const ms=v.final({me:d.gm,opp:d.go,win:d.tie?null:!!d.win,meName:tx('gha1').replace(/^#?\d+ /,''),oppName:tx('gha2').replace(/^#?\d+ /,'')});if(!(ms>0)){v.final(null);return false}
  N3.idh=N3.id1;n3Idle('over');N3.id1.players[0].x=-60;n3Idle('over');N3.id0=null;   /* aimed with a man, then without him, as at halftime */
  app.classList.add('n3fw');let done=0;const fin=e=>{if(done)return;if(e){if(e.type==='keydown'&&/^(Shift|Control|Alt|Meta)$/.test(e.key))return;e.preventDefault();e.stopImmediatePropagation()}done=1;clearTimeout(t);removeEventListener('pointerdown',fin,true);removeEventListener('keydown',fin,true);app.classList.remove('n3fw');N3.idh=null;try{v.final(null)}catch(x){quiet('sbd:final',x)}if(G===g&&G.mode==='over')go()};
  const t=setTimeout(fin,ms+700);addEventListener('pointerdown',fin,true);addEventListener('keydown',fin,true);return true}catch(e){quiet('sbd:final',e);$('app').classList.remove('n3fw');return false}}
return{tick:sbTick,half:sbHalf,final:sbFinal,data:sbData}})();
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{SBD})}catch(e){quiet('sbd:start',e)}});

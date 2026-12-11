/* ---------- HQ 0.11: PLAYBOOK, DEFENSE. The game's own defense cards, ported: the scheme table DEFD (14 schemes), the families and the BEST VS / WEAK VS text (dcTags), and the card
   drawing (ddLayout, drawDefCard, the pixel shapes), all copied from the game (index.html, v2.52) without changes and compared with it in tests/hq-v011-defense.test.mjs.
   Square = lineman, circle = linebacker, triangle = back; ring = zone; dashed line and box = man; arrow = extra rusher; red with a gold outline = defense,
   white square = offense, yellow = QB. A linebacker may still pick up the RB or the TE at the snap, and before the snap the game may show another look (disguise). ---------- */
var DF = (function(){
  var clamp = function(v, a, b){ return Math.max(a, Math.min(b, v)); };
const FM={ol:[14,17,20,23,26],olx:-1,qb:[-5,20],dl:[12,18,22,28],dlx:1.3,rc:[[-1,5],[-1,35],[-1.2,28],[-5,15.5],[-1,11]]};
const PAL={dark:'#0b0f1a',light:'#f4f4f8',red:'#ff6b6b',redHi:'#ffa3a3',redLo:'#c23b3b',gold:'#ffe14d',man:'#ffd400',rush:'#c79bff',turf0:'#2a6034',turf1:'#2f6b3a',los:'#8cbcff'};
const DC_FAM={c3:'Z',c2:'Z',t2:'Z',c4:'Z',c6:'Z',c1:'M',c2m:'M',c0:'P',b1:'P',fz:'P',six:'P',sb:'P',bear:'B',pv:'V'};
const DC_GRP=[['ZONE','Z'],['MAN','M'],['PRESSURE','P'],['SPECIAL','BV']];
/* factors on [pTD, pFG, pTO] by family and drive style */
const DC_F={
 Z:{PASS:[.95,1,1],RUN:[1.12,1,1]},
 M:{PASS:[.90,1,1.15],RUN:[1.10,1,.95]},
 P:{PASS:[1.10,.90,1.45],RUN:[.88,1,1.15]},
 B:{PASS:[1.07,1,1],RUN:[.85,1,1.20]}};
const DC_C4RUN=[1.18,1,1]; /* COVER 4 has a light box */
const DC_PV_LATE=[.60,1.40,.90],DC_PV_EARLY=[1.30,1.10,.80];
const DC_T={
 c3:{PASS:[.76,1.46,1],RUN:[1.22,1.3,1.01]},
 c2:{PASS:[.8,1.52,1.03],RUN:[1.16,1.34,1]},
 t2:{PASS:[.68,1.5,1.02],RUN:[1.3,1.3,1]},
 c4:{PASS:[.64,1.5,.98],RUN:[1.35,1.28,.97]},
 c6:{PASS:[.72,1.48,.99],RUN:[1.26,1.32,1]},
 c1:{PASS:[.94,.97,1.19],RUN:[1.07,1,.97]},
 c2m:{PASS:[.86,1.03,1.11],RUN:[1.13,1,.93]},
 c0:{PASS:[1.17,.84,1.62],RUN:[.83,.97,1.21]},
 b1:{PASS:[1.04,.91,1.42],RUN:[.94,1,1.15]},
 fz:{PASS:[1.09,.95,1.34],RUN:[.88,1.01,1.11]},
 six:{PASS:[1.13,.88,1.52],RUN:[.85,1,1.17]},
 sb:{PASS:[1.07,.92,1.35],RUN:[.9,1.02,1.11]},
 bear:{PASS:[1.07,1,1],RUN:[.85,1,1.2]}};
let DC_TILT_V2=true; /* false = the v2.33 family table, exactly (the proof switch; tests flip it through __pp.tiltV2) */
function dcFactors(id,style,lateLead){
 const f=DC_FAM[id];if(!f)return[1,1,1];
 if(f==='V')return lateLead?DC_PV_LATE:DC_PV_EARLY;
 if(DC_TILT_V2){const s=DC_T[id];if(s)return s[style]||s.PASS}
 if(id==='c4'&&style==='RUN')return DC_C4RUN;
 return(DC_F[f][style]||DC_F[f].PASS)}
function dcTags(id){
 const f=DC_FAM[id];if(f==='V')return['ANY CALL, WHEN YOU LEAD LATE','ANY CALL, EARLY IN THE GAME'];
 const a=dcFactors(id,'PASS')[0],b=dcFactors(id,'RUN')[0];
 return a<=b?['PASS','RUN']:['RUN','PASS']}
const DD_W=120,DD_H=128,DD_MIN=10;
const ddX=x=>Math.round(124-(x+7)*3),ddY=y=>Math.round(y*3);
function ddR(c,x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function ddLine(c,x0,y0,x1,y1,col,t,dash){const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);c.fillStyle=col;for(let i=0;i<=n;i++){if(dash&&(i%(dash[0]+dash[1]))>=dash[0])continue;c.fillRect(Math.round(x0+(x1-x0)*i/n)-(t>>1),Math.round(y0+(y1-y0)*i/n)-(t>>1),t,t)}}
function ddBase(c){c.imageSmoothingEnabled=false;ddR(c,0,0,DD_W,DD_H,PAL.turf0);
 for(let k=0;k<8;k++){if(k&1)ddR(c,0,ddX(5*k)-15,DD_W,15,PAL.turf1)}
 for(let x=5;x<=30;x+=5)ddR(c,0,ddX(x),DD_W,1,'rgba(255,255,255,.5)');
 ddR(c,0,ddX(0),DD_W,2,PAL.los)}
function ddZone(c,cx,cy,r){ /* v2.48: a zone is a soft filled area (about 18% white), no ring; where two zones overlap the area is a little lighter */
 c.fillStyle='rgba(255,255,255,.18)';
 for(let y=Math.max(0,cy-r);y<=Math.min(DD_H-1,cy+r);y++){const w=Math.floor(Math.sqrt(Math.max(0,r*r-(y-cy)*(y-cy))));const x0=Math.max(0,cx-w),x1=Math.min(DD_W-1,cx+w);if(x1>=x0)c.fillRect(x0,y,x1-x0+1,1)}}
const DD_SH={sq:['#####','#####','#####','#####','#####'],ci:['.###.','#####','#####','#####','.###.'],tr:['..#..','.###.','.###.','#####','#####']};
function ddDef(c,x,y,kind){const bm=DD_SH[kind],px=x-2,py=y-2,on=(i,j)=>j>=0&&j<5&&i>=0&&i<5&&bm[j][i]==='#';
 for(let j=-1;j<=5;j++)for(let i=-1;i<=5;i++){let near=false;for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++)if(on(i+di,j+dj))near=true;if(near&&!on(i,j)){c.fillStyle=PAL.gold;c.fillRect(px+i,py+j,1,1)}}
 for(let j=0;j<5;j++)for(let i=0;i<5;i++)if(on(i,j)){c.fillStyle=(i+j<=1)?PAL.redHi:(i+j>=7?PAL.redLo:PAL.red);c.fillRect(px+i,py+j,1,1)}}
/* nudge the movable defenders apart so no two shapes overlap (the four linemen and the zone rings stay put) */
function ddSpread(items){for(let it=0;it<200;it++){let moved=false;
  for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){const p=items[i],q=items[j];if(p.fix&&q.fix)continue;let dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);if(d>=DD_MIN)continue;moved=true;
   if(d<.01){dx=(j%2?1:-1);dy=.3;d=Math.hypot(dx,dy)}const k=(DD_MIN-d)/d,w=p.fix||q.fix?1:.5;if(!p.fix){p.x-=dx*k*w;p.y-=dy*k*w}if(!q.fix){q.x+=dx*k*w;q.y+=dy*k*w}}
  items.forEach(p=>{p.x=Math.min(DD_W-6,Math.max(6,p.x));p.y=Math.min(DD_H-6,Math.max(6,p.y))});if(!moved)break}
 items.forEach(p=>{p.x=Math.round(p.x);p.y=Math.round(p.y)})}
function ddOff(c,x,y,col){ddR(c,x-3,y-3,7,7,PAL.dark);ddR(c,x-2,y-2,5,5,col||'#fff')}
function ddArrow(c,x0,y0,x1,y1,t){{const L0=Math.hypot(x1-x0,y1-y0)||1;x0=Math.round(x0+(x1-x0)/L0*6);y0=Math.round(y0+(y1-y0)/L0*6)}
 ddLine(c,x0,y0,x1,y1,PAL.dark,t+2);ddLine(c,x0,y0,x1,y1,PAL.rush,t);
 const a=Math.atan2(y1-y0,x1-x0),L=9,p=[[x1,y1],[x1-L*Math.cos(a-.55),y1-L*Math.sin(a-.55)],[x1-L*Math.cos(a+.55),y1-L*Math.sin(a+.55)]].map(q=>[Math.round(q[0]),Math.round(q[1])]);
 ddLine(c,p[1][0],p[1][1],p[0][0],p[0][1],PAL.dark,5);ddLine(c,p[2][0],p[2][1],p[0][0],p[0][1],PAL.dark,5);
 ddLine(c,p[1][0],p[1][1],p[0][0],p[0][1],PAL.rush,3);ddLine(c,p[2][0],p[2][1],p[0][0],p[0][1],PAL.rush,3)}
/* the layout of one card: every defender's pixel spot and what is drawn for it. Pure (no drawing, no randomness), so the tests can check it. */
function ddLayout(def){
 const R=FM.rc.map(q=>({x:q[0],y:q[1]})),line=[],zones=[],men=[],arrows=[];
 const dl=FM.dl.map(y=>({x:ddY(y),y:ddX(FM.dlx),fix:1,k:'sq'}));
 const mv=[...def.lb.map(q=>({q,k:'ci'})),...def.db.map(q=>({q,k:'tr'}))].map(o=>{const a=o.q.al(0,R);return{x:ddY(a.y),y:ddX(a.x),k:o.k,as:o.q.as}});
 ddSpread([...dl,...mv]);
 mv.forEach(o=>{const a=o.as;if(a&&a.z)zones.push({cx:ddY(a.z[1]),cy:ddX(a.z[0]),r:Math.round(a.z[2]*3),o});else if(a&&a.m!=null){const t=R[a.m]||R[0];men.push({o,tx:ddY(t.y),ty:ddX(t.x)})}else if(!a)arrows.push(o)});
 return{R,dl,mv,zones,men,arrows,all:[...dl,...mv]}}
function drawDefCard(c,def){const L=ddLayout(def);ddBase(c);
 L.zones.forEach(z=>ddZone(c,z.cx,z.cy,z.r));
 L.zones.forEach(z=>{const o=z.o;if(Math.hypot(z.cx-o.x,z.cy-o.y)>8)ddLine(c,o.x,o.y,z.cx,z.cy,PAL.redHi,1,[2,3])});
 FM.ol.forEach(y=>ddOff(c,ddY(y),ddX(FM.olx)));L.R.forEach(q=>ddOff(c,ddY(q.y),ddX(q.x)));ddOff(c,ddY(FM.qb[1]),ddX(FM.qb[0]),PAL.man);
 L.men.forEach(m=>{const o=m.o;ddLine(c,o.x,o.y,m.tx,m.ty,PAL.man,2,[4,3]);
  ddR(c,m.tx-5,m.ty-5,11,1,PAL.man);ddR(c,m.tx-5,m.ty+5,11,1,PAL.man);ddR(c,m.tx-5,m.ty-5,1,11,PAL.man);ddR(c,m.tx+5,m.ty-5,1,11,PAL.man)});
 L.all.forEach(o=>ddDef(c,o.x,o.y,o.k));
 L.arrows.forEach(o=>ddArrow(c,o.x,o.y,ddY(FM.qb[1]),ddX(FM.qb[0]+1.5),3));
 return L}
const AT=(x,y)=>(l,R)=>({x:l+x,y}),ACROSS=(i,x)=>(l,R)=>({x:l+x,y:R[i].y});
const DEFD=[
 {id:'c1',name:'COVER 1 MAN',hi:1,dbw:.9,lbw:.4,
  lb:[{al:AT(4.5,11),as:{m:3}},{al:AT(4.5,20),as:{z:[9,15,6]}},{al:AT(4.5,26),as:{z:[9,26,6]}}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:ACROSS(2,7),as:{m:2}},{al:AT(14,20),as:{z:[20,20,10]}}]},
 {id:'c3',name:'COVER 3',hi:1,dbw:1.1,lbw:.4,
  lb:[{al:AT(4.5,9),as:{z:[7,9,7]}},{al:AT(4.5,17),as:{z:[9,17,5.5]}},{al:AT(4.5,23),as:{z:[9,23,5.5]}}],
  db:[{al:ACROSS(0,8),as:{z:[19,7,9]}},{al:ACROSS(1,8),as:{z:[19,33,9]}},{al:ACROSS(2,5),as:{z:[7,31,7]}},{al:AT(14,20),as:{z:[20,20,9]}}]},
 {id:'t2',name:'TAMPA 2',hi:2,dbw:1,lbw:.4,
  lb:[{al:AT(4.5,13),as:{z:[8,13,6]}},{al:AT(4.5,20),as:{z:[18,20,6]}},{al:AT(4.5,27),as:{z:[8,27,6]}}],
  db:[{al:ACROSS(0,5),as:{z:[5,6,6]}},{al:ACROSS(1,5),as:{z:[5,34,6]}},{al:AT(12,11),as:{z:[19,10,10]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'c4',name:'COVER 4',hi:2,dbw:.6,lbw:.4,
  lb:[{al:AT(4.5,10),as:{z:[8,10,7]}},{al:AT(4.5,20),as:{z:[8,20,7]}},{al:AT(4.5,30),as:{z:[8,30,7]}}],
  db:[{al:ACROSS(0,8),as:{z:[18,5,6]}},{al:ACROSS(1,8),as:{z:[18,35,6]}},{al:AT(9,15),as:{z:[18,15,6]}},{al:AT(9,25),as:{z:[18,25,6]}}]},
 {id:'c0',name:'0 BLITZ',hi:0,dbw:1.2,lbw:.2,
  lb:[{al:AT(2.5,14),as:null},{al:AT(2.5,20),as:null},{al:AT(2.5,26),as:null}],
  db:[{al:ACROSS(0,4),as:{m:0}},{al:ACROSS(1,4),as:{m:1}},{al:ACROSS(2,4),as:{m:2}},{al:AT(5,15.5),as:{m:3}}]},
 /* ---- more coverages (v1.30) ---- */
 {id:'c2',name:'COVER 2',hi:2,dbw:1,lbw:.4,
  lb:[{al:AT(4.5,12),as:{z:[7,12,5.5]}},{al:AT(4.5,20),as:{z:[12,20,5]}},{al:AT(4.5,28),as:{z:[7,28,5.5]}}],
  db:[{al:ACROSS(0,5),as:{z:[5,6,6]}},{al:ACROSS(1,5),as:{z:[5,34,6]}},{al:AT(12,11),as:{z:[19,10,10]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'c2m',name:'COVER 2 MAN',hi:2,dbw:1,lbw:.5,
  lb:[{al:AT(4.5,13),as:{z:[8,13,6]}},{al:AT(4.5,20),as:{z:[11,20,6]}},{al:AT(4.5,27),as:{z:[8,27,6]}}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:AT(12,11),as:{z:[19,10,10]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'c6',name:'COVER 6',hi:2,dbw:.8,lbw:.4,
  lb:[{al:AT(4.5,10),as:{z:[8,10,7]}},{al:AT(4.5,20),as:{z:[8,20,7]}},{al:AT(4.5,29),as:{z:[8,29,6]}}],
  db:[{al:ACROSS(0,8),as:{z:[18,5,6]}},{al:ACROSS(1,5),as:{z:[5,34,6]}},{al:AT(9,15),as:{z:[18,14,6]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'pv',name:'PREVENT',hi:2,w:.35,dbw:1.8,lbw:1,
  lb:[{al:AT(5,10),as:{z:[13,10,7]}},{al:AT(5,20),as:{z:[13,20,7]}},{al:AT(5,30),as:{z:[13,30,7]}}],
  db:[{al:ACROSS(0,10),as:{z:[26,6,7]}},{al:ACROSS(1,10),as:{z:[26,34,7]}},{al:AT(15,14),as:{z:[24,14,7]}},{al:AT(15,26),as:{z:[24,26,7]}}]},
 /* ---- blitzes (v1.30): who rushes is in the as:null entries ---- */
 {id:'b1',name:'COVER 1 BLITZ',hi:1,dbw:.9,lbw:.3,
  lb:[{al:AT(4.5,11),as:{m:3}},{al:AT(2.5,20),as:null},{al:AT(4.5,26),as:{z:[8,22,7]}}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:ACROSS(2,7),as:{m:2}},{al:AT(14,20),as:{z:[20,20,10]}}]},
 {id:'fz',name:'FIRE ZONE',hi:1,dbw:1.1,lbw:.3,
  lb:[{al:AT(2.5,14),as:null},{al:AT(4.5,17),as:{z:[8,13,7]}},{al:AT(4.5,24),as:{z:[8,26,7]}}],
  db:[{al:ACROSS(0,8),as:{z:[19,7,9]}},{al:ACROSS(1,8),as:{z:[19,33,9]}},{al:ACROSS(2,5),as:{z:[7,31,7]}},{al:AT(14,20),as:{z:[20,20,9]}}]},
 {id:'six',name:'6-MAN PRESSURE',hi:1,dbw:1,lbw:.25,
  lb:[{al:AT(2.5,14),as:null},{al:AT(4.5,20),as:{m:3}},{al:AT(2.5,26),as:null}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:ACROSS(2,7),as:{m:2}},{al:AT(14,20),as:{z:[20,20,10]}}]},
 /* v1.57: CORNER BLITZ was removed: a corner or deep safety no longer blitzes straight from the secondary. A back that does blitz (SAFETY BLITZ, 46 BEAR) lines up at linebacker depth and never disguises. */
 {id:'sb',name:'SAFETY BLITZ',hi:1,dbw:1,lbw:.3,
  lb:[{al:AT(4.5,9),as:{z:[7,9,7]}},{al:AT(4.5,20),as:{z:[9,20,6]}},{al:AT(4.5,31),as:{z:[7,31,7]}}],
  db:[{al:ACROSS(0,8),as:{z:[19,7,9]}},{al:ACROSS(1,8),as:{z:[19,33,9]}},{al:AT(5,24),as:null},{al:AT(14,20),as:{z:[20,20,9]}}]},
 {id:'bear',name:'46 BEAR',hi:0,dbw:1.2,lbw:.1,
  lb:[{al:AT(4,12),as:{m:3}},{al:AT(2.5,18),as:null},{al:AT(4.5,26),as:{z:[10,22,8]}}],
  db:[{al:ACROSS(0,6.5),as:{m:0}},{al:ACROSS(1,6.5),as:{m:1}},{al:AT(2.5,23),as:null},{al:ACROSS(2,6.5),as:{m:2}}]}];
  return {DEFD:DEFD, FM:FM, PAL:PAL, DC_FAM:DC_FAM, DC_GRP:DC_GRP, dcTags:dcTags, dcFactors:dcFactors, ddLayout:ddLayout, drawDefCard:drawDefCard, DD_W:DD_W, DD_H:DD_H};
})();

/* the card pictures are drawn once per scheme on an off-screen canvas and copied onto the page's canvases (as the game does) */
var DFCACHE = {};
function dfCardCanvas(id){
  if (DFCACHE[id]) return DFCACHE[id];
  var d = DF.DEFD.filter(function(x){ return x.id === id; })[0]; if (!d) return null;
  var cv = document.createElement('canvas'); cv.width = DF.DD_W; cv.height = DF.DD_H;
  var cx = cv.getContext && cv.getContext('2d'); if (cx) DF.drawDefCard(cx, d);
  return DFCACHE[id] = cv;
}
function dfPaint(cv, id){
  var src = dfCardCanvas(id), c = cv.getContext && cv.getContext('2d');
  if (!src || !c) return;
  c.imageSmoothingEnabled = false; c.clearRect(0, 0, DF.DD_W, DF.DD_H); c.drawImage(src, 0, 0);
}
function dfCanvas(id, label, cls){ var cv = el('canvas', {width:DF.DD_W, height:DF.DD_H, class:'dfcv' + (cls ? ' ' + cls : ''), role:'img', 'aria-label':label, 'data-dcv':id}); dfPaint(cv, id); return cv; }
var DF_FAMNAME = {Z:'ZONE', M:'MAN', P:'PRESSURE', B:'SPECIAL', V:'SPECIAL'};
var DF_SHELL = ['NO DEEP SAFETY', 'ONE DEEP SAFETY', 'TWO DEEP SAFETIES'];
function dfSide(y){ return y < 14 ? 'LEFT' : (y > 26 ? 'RIGHT' : 'MIDDLE'); }
function dfJob(as){
  if (!as) return 'RUSHES THE QUARTERBACK';
  if (as.m != null) return 'MAN ON ' + PB.PL[as.m] + (as.m === 4 ? ' (ONLY WHEN NO ZONE COVERS HIM)' : '');
  return 'ZONE ' + as.z[0] + ' YD DEEP, ' + dfSide(as.z[1]) + ', ' + (as.z[2] * 2) + ' YD WIDE';
}
function dfRushers(d){ return 4 + d.lb.concat(d.db).filter(function(s){ return !s.as; }).length; }
function dfKey(){
  return el('ul', {class:'dfkey'}, ['SQUARE = LINEMAN, CIRCLE = LINEBACKER, TRIANGLE = BACK', 'RING = ZONE', 'DASHED LINE AND BOX = MAN', 'ARROW = EXTRA RUSHER',
    'RED WITH GOLD OUTLINE = DEFENSE, WHITE SQUARE = OFFENSE, YELLOW = QB', 'A LINEBACKER MAY PICK UP THE RB OR TE'].map(function(t){ return el('li', null, t); }));
}
function vDefenseBook(main, pb){
  var list = DF.DEFD, cur = pb.dsel ? list.filter(function(d){ return d.id === pb.dsel; })[0] : null;
  if (cur){
    var at = list.indexOf(cur), t = DF.dcTags(cur.id), lay = DF.ddLayout(cur), det = el('div', {class:'pbdet', id:'dfDetail'});
    add(det, el('h2', null, cur.name + ' '));
    det.firstChild.appendChild(tag(DF_FAMNAME[DF.DC_FAM[cur.id]] || ''));
    det.firstChild.appendChild(document.createTextNode(' '));
    det.firstChild.appendChild(tag(DF_SHELL[cur.hi] || ''));
    add(det, el('div', {class:'row'}, [
      el('button', {type:'button', class:'btn', id:'dfBack', onclick:function(){ pb.dsel = ''; render(); }}, 'BACK TO ALL DEFENSES'),
      el('button', {type:'button', class:'btn', id:'dfPrev', disabled:at <= 0, onclick:function(){ pb.dsel = list[at - 1].id; render(); }}, 'PREVIOUS'),
      el('button', {type:'button', class:'btn', id:'dfNext', disabled:at >= list.length - 1, onclick:function(){ pb.dsel = list[at + 1].id; render(); }}, 'NEXT')]));
    var big = el('div', {class:'dfbig'}, dfCanvas(cur.id, cur.name, 'big'));
    var ov = sv_('svg', {viewBox:'0 0 ' + DF.DD_W + ' ' + DF.DD_H, class:'dfov', 'aria-hidden':'true'});
    lay.mv.forEach(function(o, i){
      var tx = sv_('text', {x:o.x, y:o.y - 5, 'text-anchor':'middle', 'font-size':6, 'font-weight':700, fill:'#fff', stroke:'#0b0f1a', 'stroke-width':1.2, 'paint-order':'stroke'});
      tx.textContent = i < 3 ? 'L' + (i + 1) : 'D' + (i - 2); ov.appendChild(tx);
    });
    big.appendChild(ov); add(det, big);
    var rows = [{w:'DL 1-4', p:'ON THE LINE', j:'RUSH THE QUARTERBACK (ALWAYS)'}];
    cur.lb.forEach(function(s, i){ var a = s.al(0, lay.R); rows.push({w:'L' + (i + 1) + '  LINEBACKER', p:Math.round(a.x * 10) / 10 + ' YD OFF, ' + dfSide(a.y), j:dfJob(s.as)}); });
    cur.db.forEach(function(s, i){ var a = s.al(0, lay.R); rows.push({w:'D' + (i + 1) + '  BACK', p:Math.round(a.x * 10) / 10 + ' YD OFF, ' + dfSide(a.y), j:dfJob(s.as)}); });
    add(det, table([{h:'DEFENDER', v:function(r){ return r.w; }}, {h:'LINES UP', v:function(r){ return r.p; }}, {h:'JOB', v:function(r){ return r.j; }}], rows));
    var nr = dfRushers(cur);
    add(det, kv([['RUSHERS', nr + (nr === 4 ? ' (THE FOUR LINEMEN)' : ' (THE FOUR LINEMEN AND ' + (nr - 4) + ' MORE)')],
      ['BEST VS', t[0]], ['WEAK VS', t[1]]]));
    add(det, el('h3', null, 'KEY')); add(det, dfKey());
    add(det, el('p', {class:'note'}, 'Before the snap the game may show a different look and rotate into this one at the snap. Which defense is called is up to the game (it picks at random, smarter on higher difficulty) or, with CALL YOUR DEFENSE on, up to you.'));
    add(main, det); return;
  }
  add(main, el('p', {class:'note'}, 'The defenses the phone game plays, drawn the way its own cards draw them (these are the game\'s 14 schemes). Tap one to see who rushes, who covers whom and where each zone sits. Viewing only.'));
  add(main, el('details', {id:'dfKeyBox'}, [el('summary', null, 'KEY'), dfKey()]));
  DF.DC_GRP.forEach(function(g){
    var L = list.filter(function(d){ return g[1].indexOf(DF.DC_FAM[d.id] || '?') >= 0; }); if (!L.length) return;
    add(main, el('h3', null, g[0]));
    var grid = el('div', {class:'pbgrid dfgrid', 'data-grp':g[0]});
    L.forEach(function(d){ var t = DF.dcTags(d.id);
      grid.appendChild(el('button', {type:'button', class:'pbcard dfcard', 'data-def':d.id, 'aria-label':'Open ' + d.name, onclick:function(){ pb.dsel = d.id; render(); window.scrollTo(0, 0); }},
        [dfCanvas(d.id, d.name), el('span', {class:'pbname'}, d.name), el('span', {class:'pbkind'}, 'BEST VS: ' + t[0]), el('span', {class:'pbkind'}, 'WEAK VS: ' + t[1])])); });
    add(main, grid);
  });
}
function sv_(tag, attrs){ var n = document.createElementNS('http://www.w3.org/2000/svg', tag); Object.keys(attrs).forEach(function(k){ n.setAttribute(k, attrs[k]); }); return n; }

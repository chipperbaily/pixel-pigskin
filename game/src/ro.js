/* ----- v4.04 READ ORDER (bulletin #38; claude/pixel-pigskin-prompt-read-order.md, rules from claude/pixel-pigskin-qb-reads.md). Screen only: nothing here changes a play.
   readOrder(play) computes the QB's progression from the routes, so designed plays get it too:
   TIMING: quick = hitch, slant, flat, an in or out of 6 yd or less; deep = go, post, corner, wheel or 16+ yd; else intermediate.
   CK (check-down): the RB on a short route (flat, hitch, curl or 6 yd or less), else the TE on 8 yd or less (not a go), else the shortest route when 3+ others are left.
   FRONTSIDE: the side of the route the play is named for (RO_W); with several, the one on the side with more route depth; no match: the side with more route depth.
   ORDER: the named route, the rest of the frontside by timing (quicker first, ties deeper first), the backside by timing, then CK.
   QUICK GAME (every route quick, the RB aside): by timing only. SCREEN: the screen receiver first (RB SCREEN: the RB; else the shortest flat of 3 yd or less), then by timing, no CK.
   HOT: the quickest route on the frontside, else the quickest anywhere, else the CK. Receivers: p[0..2] WRs, p[3] the RB, p[4] the TE. Setting SHOW READ ORDER (V240 'ro'). ----- */
const RO_W={CORNER:'corner',POST:'post',POSTS:'post',CURL:'curl',COMEBACK:'comeback',COMEBACKS:'comeback',SLANT:'slant',SLANTS:'slant',OUT:'out',OUTS:'out',HITCH:'hitch',HITCHES:'hitch',
 SEAM:'seam',SEAMS:'seam',CROSS:'in',CROSSERS:'in',DIG:'in',DRIVE:'in',SHALLOW:'in',MESH:'in',FLAT:'flat',FLARE:'flat',FLOOD:'out',SAIL:'out',SMASH:'corner',FADE:'go',VERTS:'go',GO:'go',
 WHEEL:'wheel',STICK:'hitch',SPACING:'hitch',OPTION:'opt',SLUGGO:'sluggo',STUTTER:'stgo',UP:'outup'};   /* v4.18: the double moves */   /* v4.09: STICK and SPACING also match an OPTION route (below) */
const roTier=s=>{const t=s.t,d=s.d||0;if(t==='go'||t==='sluggo'||t==='stgo'||t==='outup'||t==='post'||t==='corner'||t==='wheel'||d>=16)return 2;if(t==='hitch'||t==='slant'||t==='flat'||((t==='in'||t==='out'||t==='opt')&&d<=6))return 0;return 1};
const roOn=()=>{try{return styShows('readOrder')&&v24On('ro')}catch(e){return true}};   /* v4.57 (#135): read-order badges are COACH only */
function readOrder(pl){try{
 if(!pl||!Array.isArray(pl.p)||pl.run)return null;
 const R=pl.p.map((s,i)=>({s,i})).filter(o=>o.s&&o.s.t&&o.s.t!=='block'&&o.s.t!=='run');if(!R.length)return null;
 const name=String(pl.name||'').toUpperCase(),words=name.split(/[^A-Z0-9]+/).filter(Boolean),cmp=(a,b)=>roTier(a.s)-roTier(b.s)||(b.s.d||0)-(a.s.d||0)||a.i-b.i;
 const side=o=>o.s.y<20?-1:1,dep=(L,sd)=>L.filter(o=>side(o)===sd).reduce((a,o)=>a+(o.s.d||0),0);
 let order,ck=null,fs=null;
 if(/SCREEN/.test(name)){let f=/RB SCREEN/.test(name)?R.find(o=>o.i===3):R.filter(o=>o.s.t==='flat'&&(o.s.d||0)<=3).sort((a,b)=>(a.s.d||0)-(b.s.d||0))[0];
  if(!f)f=R.slice().sort(cmp)[0];order=[f,...R.filter(o=>o!==f).sort(cmp)];fs=side(f)}
 else{const rb=R.find(o=>o.i===3),te=R.find(o=>o.i===4);
  if(rb&&(['flat','hitch','curl'].includes(rb.s.t)||(rb.s.d||0)<=6))ck=rb;else if(te&&(te.s.d||0)<=8&&te.s.t!=='go')ck=te;
  else if(R.length>=4)ck=R.slice().sort((a,b)=>(a.s.d||0)-(b.s.d||0)||a.i-b.i)[0];
  const rest=R.filter(o=>o!==ck);
  if(rest.filter(o=>o.i!==3).every(o=>roTier(o.s)===0)){order=rest.sort(cmp);fs=order.length?side(order[0]):-1}
  else{let pr=null;
   for(const w of words){const m=RO_W[w];if(!m)continue;const c=rest.filter(o=>m==='seam'?o.s.t==='go'&&(o.i===4||o.i===2):m==='wheel'?o.i===3&&o.s.t==='go':o.s.t===m||(m==='hitch'&&o.s.t==='opt'));
    if(c.length){pr=c.slice().sort((a,b)=>dep(rest,side(b))-dep(rest,side(a))||a.i-b.i)[0];break}}
   fs=pr?side(pr):(dep(rest,1)>dep(rest,-1)?1:-1);
   order=[...(pr?[pr]:[]),...rest.filter(o=>o!==pr&&side(o)===fs).sort(cmp),...rest.filter(o=>o!==pr&&side(o)!==fs).sort(cmp)]}}
 const qk=a=>a.filter(o=>roTier(o.s)===0).sort((a,b)=>(a.s.d||0)-(b.s.d||0)||a.i-b.i)[0];
 const hot=qk(order.filter(o=>side(o)===fs))||qk(order)||ck||null;
 const lab=o=>(o.i===3?'RB ':o.i===4?'TE ':'')+o.s.t;
 const list=order.map((o,k)=>({i:o.i,n:k+1,lab:lab(o)}));
 const line=[...list.map(e=>e.n+' '+e.lab),...(ck?['CK '+lab(ck)]:[])].join(' · ');
 return{list,ck:ck?ck.i:null,hot:hot?hot.i:null,line,blitz:hot?'Blitz: throw the '+lab(hot)+' now':''}}catch(e){return null}}
/* the numbers on a play card's canvas: x = its 2d context, X / Y its coordinate maps (pc.js thumb) */
function roThumb(x,play,X,Y){try{if(!roOn())return;const r=readOrder(play);if(!r)return;
 const tip=i=>{const s=play.p[i],q=routePath(s,s.x,s.y,play.run);const e=q.pts.length?q.pts[q.pts.length-1]:{x:s.x,y:s.y};return[X(e.x),Y(e.y)]};
 x.save();x.font='bold 8px sans-serif';x.textAlign='center';x.textBaseline='middle';
 const done=[];const dot=(i,t,bg)=>{let[px,py]=tip(i);px=clamp(px+5,5,x.canvas.width-5);py=clamp(py-5,5,x.canvas.height-5);for(let k=0;k<4&&done.some(q=>Math.hypot(q[0]-px,q[1]-py)<11);k++)py=py+11>x.canvas.height-5?py-22:py+11;done.push([px,py]);   /* two route ends close together: the second one steps aside */
 x.fillStyle=bg;x.beginPath();x.arc(px,py,t.length>1?6.5:5,0,6.283);x.fill();x.fillStyle=bg==='#ffd400'?'#101820':'#fff';x.fillText(t,px,py+.5)};
 for(const e of r.list)dot(e.i,String(e.n),e.i===r.hot?'#ff8a3d':'#1b2a44');
 if(r.ck!=null)dot(r.ck,'CK',r.ck===r.hot?'#ff8a3d':'#2e9e4f');
 x.restore()}catch(e){quiet('ro:roThumb',e)}}
/* the line under the call sheet's selected play */
function roLineHtml(p){if(!roOn())return'';const r=readOrder(p);if(!r)return'';return`<div class="roln">${hmEsc(r.line)}${r.blitz?` · <i class="rohot">${hmEsc(r.blitz)}</i>`:''}</div>`}
/* CASUAL: the numbers over the receivers for the first second after a play is called, then they fade (drawOverlay, pre-snap). ROF.k = the play shown, ROF.t = when */
const ROF={k:'',t:0};
function roField(){try{if(!G||G.dfo||G.mode!=='presnap'||!roOn()||!styShows('firstTips'))return;const p=typeof callPlay==='function'?callPlay():null;if(!p||p.run)return;
 const k=p.name+'|'+(G.flip?1:0),now=performance.now();if(k!==ROF.k){ROF.k=k;ROF.t=now}const a=1-Math.max(0,(now-ROF.t)/1000-1)/.6;if(a<=0)return;
 const r=readOrder(G.flip?flipPlay(p):p);if(!r)return;cx.save();cx.globalAlpha=Math.max(0,Math.min(1,a));
 const mk=(i,t,bg)=>{const c=G.recs[i];if(!c)return;const X=sx(c.x),Y=sy(c.y)-20;cx.fillStyle=bg;cx.beginPath();cx.arc(X,Y,7,0,6.283);cx.fill();txt(t,X,Y+3,7,'#fff','center')};
 for(const e of r.list)mk(e.i,String(e.n),e.i===r.hot?'#ff8a3d':'#1b2a44');if(r.ck!=null)mk(r.ck,'CK',r.ck===r.hot?'#ff8a3d':'#2e9e4f');cx.restore()}catch(e){quiet('ro:roField',e)}}
/* the playbook designer: the same numbers at the route ends as the routes are drawn (pd.js drawDesigner) */
function roDesigner(pl,DX){try{if(!roOn())return;const r=readOrder(pl);if(!r)return;
 const tip=i=>{const s=pl.p[i],q=routePath(s,s.x,s.y,pl.run);const e=q.pts.length?q.pts[q.pts.length-1]:{x:s.x,y:s.y};return[DX(e.x),sy(e.y)-5]};
 let R=DX(26);try{const pn=document.getElementById('pdp'),cr=cv.getBoundingClientRect();if(pn&&cr.width){const pl0=pn.getBoundingClientRect().left;if(pl0>cr.left)R=Math.min(R,(pl0-cr.left)*cv.width/cr.width)}}catch(e){quiet('ro:roDesigner',e)}   /* the side panel covers the canvas's right part */
 const mk=(i,t,bg)=>{let[X,Y]=tip(i);X=clamp(X+9,10,R-10)-9;Y=clamp(Y-9,FT+10,FB-10)+9;cx.fillStyle=bg;cx.beginPath();cx.arc(X+9,Y-9,7,0,6.283);cx.fill();txt(t,X+9,Y-6,7,'#fff','center')};
 for(const e of r.list)mk(e.i,String(e.n),e.i===r.hot?'#ff8a3d':'#1b2a44');if(r.ck!=null)mk(r.ck,'CK',r.ck===r.hot?'#ff8a3d':'#2e9e4f')}catch(e){quiet('ro:roDesigner',e)}}

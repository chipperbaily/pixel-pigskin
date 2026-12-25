const PPV=require('./ver.js');
/* v2.38 suite (real Chrome): the natural body, sleeves, uniforms built from two colors, your own uniforms, the locker room row, the auto-fix WHITE, save/backup round trips, an old save, draw time.
   usage: node v238.js   (PP_NEW=file:///.../index.html, PP_OLD=file:///.../index.html of v2.37 for the bounding box and speed comparison; about 1 min) */
const {chromium}=require('playwright');
const NEW=process.env.PP_NEW||'file:///home/claude/pp/index.html',OLD=process.env.PP_OLD||'file:///mnt/user-data/uploads/Pigskin/index.html';
let fails=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const open=async(b,url,w,h)=>{const ctx=await b.newContext({viewport:{width:w||844,height:h||390},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));
 await p.addInitScript(()=>{window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});
 await p.goto(url);await p.waitForTimeout(250);return p};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const p=await open(b,NEW);
 ok(await p.evaluate(()=>window.__pp.version)===PPV.cur(),'APP_VERSION is 2.55 (this suite now runs on v2.55)');
 /* ===== 1. the body ===== */
 const body=await p.evaluate(()=>{const pp=window.__pp,u=pp.defaultUni({c:'#2b66ff',d:'#1c3877'}),R=3,k=R*1.15,out={err:null,poses:0,bad:[],box:{}};
  const alphaBox=c=>{const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return{x0,y0,x1,y1,w:c.width,h:c.height}};
  try{const list=[['stand',0],['ready',0],['p3',0]];for(let i=0;i<8;i++)list.push(['run',i/8]);
   for(const [pose,ph] of list)for(const face of[1,-1]){const m=pp.figMake(u,'#d9a066',pose,ph,face,R),bx=alphaBox(m.c);out.poses++;
    if(bx.x1<0||bx.x0<=0||bx.y0<=0||bx.x1>=bx.w-1||bx.y1>=bx.h-1)out.bad.push(pose+ph+'/'+face+' '+JSON.stringify(bx));
    if(face===1)out.box[pose+ph]=[bx.x0/k,bx.y0/k,bx.x1/k,bx.y1/k]}}
  catch(e){out.err=String(e&&e.stack||e)}return out});
 ok(!body.err,'the body draws every pose with no error '+(body.err||''));
 ok(body.poses===22,'stand, ready, p3 and 8 run frames, both facings: 22 figures drawn ('+body.poses+')');
 ok(body.bad.length===0,'every figure is inside today\'s bitmap box (22 x 24 units), none touching an edge '+body.bad.slice(0,2).join(' ; '));
 /* against the v2.37 figures: the new bounding box is inside the old one (1.5 units of room for the hem and shoulder line) */
 const po=await open(b,OLD);
 const oldBox=await po.evaluate(()=>{const pp=window.__pp,u=pp.defaultUni({c:'#2b66ff',d:'#1c3877'}),R=3,k=R*1.15,out={};
  const alphaBox=c=>{const g=c.getContext('2d'),d=g.getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return{x0,y0,x1,y1}};
  for(const pose of['stand','ready','p3','run']){const m=pp.figPv(u,0,pose,1,R),bx=alphaBox(m.c);out[pose+'0']=[bx.x0/k,bx.y0/k,bx.x1/k,bx.y1/k]}return out});
 let worst=0,wk='';for(const kx in body.box){const a=body.box[kx],o=oldBox[kx];if(!o)continue;const ex=Math.max(o[0]-a[0],o[1]-a[1],a[2]-o[2],a[3]-o[3]);if(ex>worst){worst=ex;wk=kx}}
 ok(worst<=1.5,'new bounding box is within the v2.37 one plus 1.5 units in the 4 poses the old build can draw by itself (stand, ready, 3-point, run frame 0) (worst '+worst.toFixed(2)+' at '+wk+')');
 /* ===== 2. sleeves ===== */
 const sl=await p.evaluate(()=>{const pp=window.__pp,mk=()=>pp.defaultUni({c:'#2b66ff',d:'#1c3877'}),px=u=>{const m=pp.figMake(u,'#d9a066','ready',0,1,3),d=m.c.getContext('2d').getImageData(0,0,m.c.width,m.c.height).data;let h=0;for(let i=0;i<d.length;i+=7)h=(h*31+d[i]+d[i+1]*3+d[i+3])|0;return h+':'+d.length};
  const a=mk(),b2=mk();b2.jersey.sleeve=b2.jersey.main;const c=mk();c.jersey.sleeve=null;const d=mk();d.jersey.sleeve='red';const e=mk();e.jersey.sleeve='#ffd400';
  const full=(u1,u2)=>{const m1=pp.figMake(u1,'#d9a066','run',.25,1,3),m2=pp.figMake(u2,'#d9a066','run',.25,1,3),A=m1.c.getContext('2d').getImageData(0,0,m1.c.width,m1.c.height).data,B=m2.c.getContext('2d').getImageData(0,0,m2.c.width,m2.c.height).data;let df=0;for(let i=0;i<A.length;i++)if(A[i]!==B[i])df++;return df};
  return{same:full(a,b2),nul:full(a,c),bad:full(a,d),diff:full(a,e),k1:Object.values(pp.fgPal(a,'#d9a066')).join(),k2:Object.values(pp.fgPal(e,'#d9a066')).join()}});
 ok(sl.same===0,'sleeve absent equals sleeve = the jersey main color, pixel for pixel (differing values: '+sl.same+')');
 ok(sl.nul===0&&sl.bad===0,'sleeve null and a bad sleeve value draw as SAME AS JERSEY, no error');
 ok(sl.diff>200,'a different sleeve color changes the picture ('+sl.diff+' values)');
 ok(sl.k1!==sl.k2,'the preview cache key (fgPal) changes with the sleeve');
 const dead=await p.evaluate(()=>{const pp=window.__pp,mk=()=>pp.defaultUni({c:'#2b66ff',d:'#1c3877'}),dif1=(u1,u2,pose,ph)=>{const m1=pp.figMake(u1,'#d9a066',pose,ph,1,3),m2=pp.figMake(u2,'#d9a066',pose,ph,1,3),A=m1.c.getContext('2d').getImageData(0,0,m1.c.width,m1.c.height).data,B=m2.c.getContext('2d').getImageData(0,0,m2.c.width,m2.c.height).data;let d=0;for(let i=0;i<A.length;i++)if(A[i]!==B[i])d++;return d},dif=(u1,u2)=>dif1(u1,u2,'stand',0)+dif1(u1,u2,'ready',0)+dif1(u1,u2,'p3',0)+dif1(u1,u2,'run',.25);
  const r={};let a=mk(),c=mk();c.helmet.logo='#ff00ff';r.logo=dif(a,c);c=mk();c.jersey.trim='#ff00ff';r.trim=dif(a,c);c=mk();c.jersey.number='#ff00ff';r.num=dif(a,c);return r});
 ok(dead.logo>10&&dead.trim>10&&dead.num>10,'the helmet logo, jersey trim and jersey number are drawn now ('+JSON.stringify(dead)+')');
 /* ===== 3. HOME / AWAY / WHITE from six color pairs (the rules written out again here, independent of the game's code) ===== */
 const lum=h=>{const n=parseInt(h.slice(1),16),f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f((n>>16)&255)+.7152*f((n>>8)&255)+.0722*f(n&255)};
 const cr=(a,c)=>{const x=lum(a),y=lum(c);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
 const isW=h=>lum(h)>=.75,numC=(bs,al)=>cr(bs,al)>=3?al:(lum(bs)>.4?'#111827':'#ffffff');
 const pairs=[['blue/white','#2b66ff','#ffffff'],['maroon/gold','#7f1d1d','#ffd400'],['black/gold','#111827','#ffd400'],['green/white','#16a34a','#ffffff'],['near-equal blues','#2b66ff','#2f6bf5'],['white/red','#ffffff','#e23b4a']];
 for(const [nm,P,S] of pairs){
  const r=await p.evaluate(([P,S])=>{const pp=window.__pp;return pp.czSet({c:P,d:S}).map(([n,u])=>({n,u}))},[P,S]);
  const aw=S,needW=!(isW(P)||isW(S)),names=r.map(x=>x.n).join();
  ok(names===(needW?'HOME,AWAY,WHITE':'HOME,AWAY'),nm+': styles are '+names+(needW?' (WHITE needed)':' (no WHITE needed)'));
  const H=r[0].u,A=r[1].u;
  ok(H.helmet.shell===P&&H.helmet.stripe===S&&H.helmet.logo===S&&H.jersey.main===P&&H.jersey.trim===S&&H.pants.main===P&&H.pants.stripe===S&&H.socks.main===P&&H.socks.stripe===S,nm+': HOME is the primary with the secondary stripes everywhere');
  ok(A.helmet.shell===aw&&A.helmet.stripe===P&&A.jersey.main===aw&&A.jersey.trim===P&&A.pants.main===aw&&A.pants.stripe===P&&A.socks.main===aw&&A.socks.stripe===P,nm+': AWAY is the mirror (v2.52: never the white fallback)');
  ok(H.jersey.number===numC(P,S)&&A.jersey.number===numC(aw,P),nm+': numbers are the stripe color at 3:1, else white or #111827');
  if(needW){const W=r[2].u;ok(W.helmet.shell==='#ffffff'&&W.jersey.main==='#ffffff'&&W.jersey.trim===P&&W.pants.main==='#ffffff'&&W.pants.stripe===P&&W.socks.stripe===P&&W.jersey.number===numC('#ffffff',P),nm+': WHITE is white with the primary trim')}
  ok(r.every(x=>x.u.helmet.a===1&&x.u.jersey.a===1&&x.u.pants.a===1&&x.u.socks.a===1),nm+': every built style is marked a:1')}
 /* ===== 4. a wardrobe in a league: own uniforms, a color change keeps them, DELETE, the most, sleeves, the locker room row ===== */
 const lg=await p.evaluate(async()=>{const pp=window.__pp,r={};
  pp.lgNew(pp.lgMake('V238','NFL'),1);const S=pp.S(),L=S.lg,t=L.teams[L.me];t.wd=null;t.uni=null;t.col={c:'#7f1d1d',d:'#ffd400'};t.two=false;
  const wd=pp.czWd(t);r.names=wd.jersey.map(x=>x.n).join();r.lens=['helmet','jersey','pants','socks'].map(k=>wd[k].length).join();
  pp.HOME.cz={src:S.id,team:L.me,cat:'jersey',step:'ward'};pp.HOME.tab='cz';pp.renderHome();
  const click=s=>{const e=document.querySelector(s);if(!e)throw new Error('no '+s);e.click()};
  click('[data-wuni="1"]');r.selAway=Object.values(t.wd.sel).join();
  click('[data-wnew]');r.after1=t.wd.jersey.length+':'+t.wd.jersey[3].n+':'+t.wd.jersey[3].o+':'+t.wd.jersey[3].a+':sel '+Object.values(t.wd.sel).join();
  r.copyAway=JSON.stringify(Object.assign({},t.wd.jersey[3],{n:0,o:0,a:0}))===JSON.stringify(Object.assign({},t.wd.jersey[1],{n:0,o:0,a:0,a2:0}))||JSON.stringify([t.wd.jersey[3].main,t.wd.jersey[3].trim])===JSON.stringify([t.wd.jersey[1].main,t.wd.jersey[1].trim]);
  t.wd.jersey[3].sleeve='#2b66ff';t.wd.jersey[0].sleeve='#00ff00';
  const prim=t.col.c;pp.HOME.cz.ui=0;pp.czSetColor('c','#16a34a');pp.czSetColor('d','#ffffff');
  r.cc=t.wd.jersey.map(x=>x.n+(x.o?'*':'')).join()+' | '+t.wd.helmet.length+t.wd.pants.length+t.wd.socks.length+' | home '+t.wd.jersey[0].main+' sl '+t.wd.jersey[0].sleeve+' | own sl '+t.wd.jersey[t.wd.jersey.length-1].sleeve+' | sel '+Object.values(t.wd.sel).join();
  pp.czSetColor('d','#ffffff');r.cc2=t.wd.jersey.map(x=>x.n).join();
  pp.czSetColor('c','#7f1d1d');pp.czSetColor('d','#ffd400');r.cc3=t.wd.jersey.map(x=>x.n).join();
  /* the most: 6 uniforms */
  pp.renderHome();for(let i=0;i<6;i++){const e=document.querySelector('[data-wnew]');if(e&&!e.disabled)e.click()}r.most=pp.czUnis(t.wd).length;r.mostBtn=document.querySelector('[data-wnew]').disabled;
  /* delete */
  click('[data-wuni="5"]');click('[data-wdelu]');r.afterDel=pp.czUnis(t.wd).length;r.sel=Object.values(t.wd.sel).join();
  click('[data-wuni="0"]');r.noDelHome=!document.querySelector('[data-wdelu]');
  /* RESET UNIFORM and RANDOM COLORS keep own */
  const own0=pp.czUnis(t.wd).filter(u=>u.own).length;pp.HOME.cz.step='team';pp.renderHome();click('[data-cz="runi"]');r.resetKeeps=pp.czUnis(t.wd).filter(u=>u.own).length===own0&&own0>0;
  click('[data-cz="rcol"]');r.randKeeps=pp.czUnis(t.wd).filter(u=>u.own).length===own0;
  return r});
 ok(lg.names==='HOME,AWAY,WHITE'&&lg.lens==='3,3,3,3','a maroon/gold team gets HOME, AWAY, WHITE on all four pieces ('+lg.names+' '+lg.lens+')');
 ok(lg.selAway==='1111'||lg.selAway==='1,1,1,1'||lg.selAway.replace(/,/g,'')==='1111','EDIT AWAY wears AWAY on all four pieces ('+lg.selAway+')');
 ok(/^4:CUSTOM 1:1:undefined:sel 3,3,3,3$/.test(lg.after1),'+ NEW UNIFORM adds CUSTOM 1 on all four pieces, marked own, and wears it ('+lg.after1+')');
 ok(lg.copyAway===true,'the new uniform is a copy of the one that was being edited (AWAY)');
 ok(/^HOME,AWAY,CUSTOM 1\*? \|/.test(lg.cc.replace(',WHITE',''))||/CUSTOM 1\*/.test(lg.cc),'after a color change the own uniform is still there ('+lg.cc+')');
 ok(/home #16a34a sl undefined/.test(lg.cc),'the rebuilt HOME has the new primary and loses its hand-set sleeve ('+lg.cc+')');
 ok(/own sl #2b66ff/.test(lg.cc),'your own uniform keeps its sleeve color across the color change');
 ok(/HOME,AWAY,CUSTOM 1/.test(lg.cc2)&&/HOME,AWAY,WHITE,CUSTOM 1/.test(lg.cc3),'WHITE is left out when a team color is white-ish (v2.52: no longer for near-equal colors) and added back with the colors; the own uniform follows ('+lg.cc2+' / '+lg.cc3+')');
 ok(lg.most===6&&lg.mostBtn===true,'at most 6 uniforms; + NEW UNIFORM is disabled at 6 ('+lg.most+')');
 ok(lg.afterDel===5&&lg.noDelHome===true,'DELETE removes your own uniform; HOME has no DELETE ('+lg.afterDel+')');
 ok(lg.resetKeeps&&lg.randKeeps,'RESET UNIFORM and RANDOM COLORS keep your own uniforms');
 /* v2.53 part B: the locker room row is the team sheet on NEXT GAME */
 const lk=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),L=S.lg,t=L.teams[L.me],r={};pp.renderHub();document.querySelector('[data-fot="next:0"]').click();
  const sh=()=>[...document.querySelectorAll('#fosh [data-fox^="u:"]')];r.rows=document.querySelectorAll('#fosh .seg').length;r.btns=sh().length;
  const w=sh().find(e=>e.textContent==='AWAY');w.click();r.sel=Object.values(t.wd.sel).join();
  sh().pop().click();r.sel2=Object.values(t.wd.sel).join();
  document.querySelector('#fosh [data-fox="parts"]').click();
  document.querySelector('#fosh [data-fox="p:jersey:-1"]').click();r.arrow=t.wd.sel.jersey+'/'+t.wd.sel.helmet;return r});
 ok(lk.rows===1&&lk.btns>=4,'the team sheet has one uniform row with HOME, AWAY, WHITE and your own ('+lk.rows+' rows, '+lk.btns+' buttons)');
 ok(lk.sel.replace(/,/g,'')==='1111','tapping AWAY there wears AWAY on all four pieces ('+lk.sel+')');
 ok(lk.sel2.replace(/,/g,'').length===4&&new Set(lk.sel2.split(',')).size===1&&lk.sel2[0]!=='1','tapping one of your own wears it on all four pieces ('+lk.sel2+')');
  ok(/\/\d/.test(lk.arrow)&&lk.arrow.split('/')[0]!==lk.arrow.split('/')[1],'the per-piece arrows still work (one piece moves alone: '+lk.arrow+')');
 /* ===== 5. save, backup code, a bad value, an old save ===== */
 const rt=await p.evaluate(async()=>{const pp=window.__pp,S=pp.S(),L=S.lg,t=L.teams[L.me],r={};
  pp.czWd(t);const own=pp.czUnis(t.wd).filter(u=>u.own);r.ownN=own.length;t.wd.jersey[t.wd.jersey.length-1].sleeve='#2b66ff';t.wd.jersey[0].sleeve='#ffffff';
  const snap=JSON.stringify(t.wd);pp.saveNow();const back=pp.loadSlot(S.id);const t2=back.lg.teams[back.lg.me];r.slot=JSON.stringify(t2.wd)===snap;
  const code=await pp.exportCode(S.id);r.codeOk=code&&code.ok!==false;const txt=typeof code==='string'?code:(code.text||code.code||'');
  const un=await pp.bkUnpack(txt);r.unOk=un.ok;const t3=un.ok?un.items[0].obj.lg.teams[un.items[0].obj.lg.me]:null;r.code=t3?JSON.stringify(t3.wd)===snap:null;
  /* the cloud copy and the migrate step: the same JSON text, read through migrate */
  const cp=pp.migrate(JSON.parse(JSON.stringify(back)));r.mig=JSON.stringify(cp.lg.teams[cp.lg.me].wd)===snap;
  /* bad values are dropped, never a crash */
  const bad=JSON.parse(JSON.stringify(back));const wb=bad.lg.teams[bad.lg.me].wd;wb.jersey[0].sleeve='javascript:1';wb.jersey[1].sleeve=7;wb.jersey[2].a=5;wb.helmet[0].o='x';
  const m2=pp.migrate(bad),w2=m2.lg.teams[m2.lg.me].wd;r.badDrop=!('sleeve' in w2.jersey[0])&&!('sleeve' in w2.jersey[1])&&!('a' in w2.jersey[2])&&!('o' in w2.helmet[0]);
  let thrown=null;try{pp.figMake(pp.lgUni(Object.assign({},t,{wd:wb})),'#d9a066','ready',0,1,2)}catch(e){thrown=String(e)}r.drawBad=thrown;
  /* an old save: a wardrobe made by v2.37 (two styles, no marks, no sleeve) is not rebuilt when it is read */
  const old=JSON.parse(JSON.stringify(back)),tt=old.lg.teams[old.lg.me];tt.col={c:'#3b6fd8',d:'#1c3877'};tt.wd={helmet:[{shell:'#1c3877',stripe:'#f4f4f8',mask:'#cfd3dc',logo:'#3b6fd8',n:'HOME'},{shell:'#1c3877',stripe:'#3b6fd8',mask:'#cfd3dc',logo:'#3b6fd8',n:'AWAY'}],jersey:[{main:'#3b6fd8',trim:'#f4f4f8',number:'#f4f4f8',n:'HOME'},{main:'#1c3877',trim:'#3b6fd8',number:'#f4f4f8',n:'AWAY'}],pants:[{main:'#e9ebf2',stripe:'#3b6fd8',n:'HOME'},{main:'#1c3877',stripe:'#3b6fd8',n:'AWAY'}],socks:[{main:'#3b6fd8',stripe:'#f4f4f8',n:'HOME'},{main:'#1c3877',stripe:'#3b6fd8',n:'AWAY'}],sel:{helmet:0,jersey:1,pants:1,socks:0},gloves:'#f4f4f8',shoes:'#16161c'};
  const before=JSON.stringify(tt.wd);const m3=pp.migrate(old),t4=m3.lg.teams[m3.lg.me];const wd4=pp.czWd(t4);r.oldSame=JSON.stringify(wd4)===before;r.oldUni=JSON.stringify(pp.lgUni(t4)).indexOf('"sleeve"')<0;
  const F=pp.figMake(pp.lgUni(t4),'#d9a066','ready',0,1,2);r.oldDraw=!!F&&F.c.width>0;
  return r});
 ok(rt.ownN>=1,'the league has your own uniforms before the round trips ('+rt.ownN+')');
 ok(rt.slot===true,'a save and load keep the sleeves and your own uniforms');
 ok(rt.unOk&&rt.code===true,'a backup code round trip keeps the sleeves and your own uniforms');
 ok(rt.mig===true,'a copy read back through the save checks (what a cloud copy goes through) keeps them');
 ok(rt.badDrop===true&&rt.drawBad===null,'a bad sleeve value or style mark is dropped, and drawing it never crashes ('+rt.drawBad+')');
 ok(rt.oldSame===true&&rt.oldUni===true,'an old (v2.37) wardrobe is not rebuilt when read: same two styles, no sleeve');
 ok(rt.oldDraw===true,'the old wardrobe draws with the new body');
 /* ===== 6. the auto-fix may use the WHITE uniform when it is the farthest ===== */
 const af=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),L=S.lg,r={};const ot=L.teams[(L.me+1)%L.teams.length];ot.wd=null;ot.uni=null;ot.col={c:'#7f1d1d',d:'#ffd400'};const wd=pp.czWd(ot);
  const o={id:ot.id},u=pp.lgUni(ot),jc=pp.jClose||null;
  const alt=(me)=>pp.oppAlt(o,u,ot.col,{jersey:{main:me}});
  r.names=wd.jersey.map(x=>x.n).join();
  wd.sel={helmet:0,jersey:0,pants:0,socks:0};
  r.vsWhite=alt('#ffffff').jersey.main;      /* me white: HOME maroon is worn; gold AWAY or WHITE? gold is farther from white than white is */
  r.vsGold=alt('#ffd400').jersey.main;       /* me gold: AWAY (gold) is the same; WHITE is farther */
  r.vsMaroon=alt('#7f1d1d').jersey.main;r.farMaroon=pp.jClose('#7f1d1d','#ffd400')>=pp.jClose('#7f1d1d','#ffffff')?'#ffd400':'#ffffff';
  wd.sel={helmet:1,jersey:1,pants:1,socks:1};r.worn1=alt('#ffffff').jersey.main;
  const w2=JSON.parse(JSON.stringify(wd));ot.wd={helmet:wd.helmet.slice(0,2),jersey:wd.jersey.slice(0,2),pants:wd.pants.slice(0,2),socks:wd.socks.slice(0,2),sel:{helmet:0,jersey:0,pants:0,socks:0},gloves:wd.gloves,shoes:wd.shoes};
  r.twoOnly=alt('#ffffff').jersey.main;
  return r});
 ok(af.names==='HOME,AWAY,WHITE','the test team has HOME, AWAY and WHITE ('+af.names+')');
 ok(af.vsWhite==='#ffd400','the user in white: the opponent (in HOME) picks AWAY gold, not its WHITE ('+af.vsWhite+')');
 ok(af.vsGold==='#ffffff','the user in gold: the opponent picks its WHITE, the farthest ('+af.vsGold+')');
 ok(af.vsMaroon===af.farMaroon,'the user in maroon: the opponent picks whichever of AWAY and WHITE is farther ('+af.vsMaroon+')');
 ok(af.worn1==='#ffffff'||af.worn1==='#7f1d1d','wearing AWAY, the alternate is HOME or WHITE, never AWAY itself ('+af.worn1+')');
 ok(af.twoOnly==='#ffd400','with only HOME and AWAY the other one is chosen as before ('+af.twoOnly+')');
 /* ===== 6b. online play: what travels is cut to the keys firestore.rules allows (jersey: main, trim, number only), so a sleeve or a style mark stays at home ===== */
 const onl=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),L=S.lg,t=L.teams[L.me];pp.czWd(t);const u=pp.lgUni(t);u.jersey=Object.assign({},u.jersey,{sleeve:'#2b66ff',a:1,o:1});const o=pp.olUni(u,t.col);
  return{jk:Object.keys(o.jersey).sort().join(),hk:Object.keys(o.helmet).sort().join(),pk:Object.keys(o.pants).sort().join(),top:Object.keys(o).sort().join(),hex:JSON.stringify(o).match(/#[0-9a-f]{6}/gi).length}});
 ok(onl.jk==='main,number,trim','the online copy of a uniform keeps only jersey main, trim and number (no sleeve, no marks): '+onl.jk);
 ok(onl.hk==='logo,mask,shell,stripe'&&onl.pk==='main,stripe'&&onl.top==='gloves,helmet,jersey,outline,pants,shoes,socks','helmet, pants and the top level keep the same keys the rules list ('+onl.top+')');
 /* ===== 7. frame draw time, 22 players, 844 x 390, against v2.37 ===== */
 const bench=async(pg)=>pg.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('SPD','NFL'),1);pp.startGame();for(let i=0;i<400&&pp.G().mode!=='presnap';i++)pp.update(.5);
  const G=pp.G();let cold=0,warm=0;const N=40;for(let i=0;i<N;i++){pp.resetSprites();const t0=performance.now();pp.render();cold+=performance.now()-t0}
  pp.render();for(let i=0;i<N;i++){const t0=performance.now();pp.render();warm+=performance.now()-t0}return{cold:cold/N,warm:warm/N,n:G.ol.length+G.defs.length+G.recs.length+1}});
 let bn=await bench(p),bo=await bench(po);for(let i=0;i<2;i++){const a=await bench(p),c=await bench(po);bn={cold:Math.min(bn.cold,a.cold),warm:Math.min(bn.warm,a.warm),n:a.n};bo={cold:Math.min(bo.cold,c.cold),warm:Math.min(bo.warm,c.warm)}}
 console.log('     players '+bn.n+'; new cold '+bn.cold.toFixed(2)+' ms warm '+bn.warm.toFixed(2)+' ms; v2.37 cold '+bo.cold.toFixed(2)+' ms warm '+bo.warm.toFixed(2)+' ms');
 ok(bn.cold<=bo.cold*2.4+.2,/* v5.78 (#463): the new art takes about twice as long to MAKE a bitmap, once, then it is kept; the normal frame below keeps its 1.5 */'a frame that remakes every figure bitmap is not worse than 2.4 times v2.37 ('+bn.cold.toFixed(2)+' vs '+bo.cold.toFixed(2)+' ms)');
 ok(bn.warm<=bo.warm*1.5+.2,'a normal frame (bitmaps cached) is not worse than 1.5 times v2.37 ('+bn.warm.toFixed(2)+' vs '+bo.warm.toFixed(2)+' ms)');
 ok(p.errs.length===0,'no page errors '+p.errs.slice(0,2).join('|'));
 await b.close();console.log(fails?fails+' FAILED of '+n:'v238: all '+n+' checks passed');process.exit(fails?1:0)})();

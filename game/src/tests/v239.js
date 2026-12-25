const PPV=require('./ver.js');
/* v2.39 suite (real Chrome): front-view figures (the kick screen), the new side figure in the play designer.
   usage: node v239.js   (PP_NEW=file:///.../index.html; SHOTS=1 also writes the two 844x390 screenshots shot239_kick.png and shot239_designer.png; about 20 s) */
const {chromium}=require('playwright');
const NEW=process.env.PP_NEW||'file:///home/claude/pp/index.html';
let fails=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));
 await p.addInitScript(()=>{window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});
 await p.goto(NEW);await p.waitForTimeout(300);
 ok(await p.evaluate(()=>window.__pp.version)===PPV.cur(),'APP_VERSION is 2.55');
 /* 1. every front pose draws, for both teams, front and back, inside the bitmap box */
 const fr=await p.evaluate(()=>{const pp=window.__pp,mine=pp.defaultUni({c:'#2b66ff',d:'#1c3877'}),opp=pp.defaultUni({c:'#e23b4a',d:'#7a1020'}),out={err:null,n:0,bad:[]};
  const box=c=>{const d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let x0=1e9,y0=1e9,x1=-1,y1=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(d[(y*c.width+x)*4+3]>20){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}return{x0,y0,x1,y1,w:c.width,h:c.height}};
  try{const list=[['stand',0],['ready',0],['p3',0]];for(let i=0;i<8;i++)list.push(['run',i/8]);
   for(const [name,u] of [['me',mine],['opp',opp]])for(const [pose,ph] of list)for(const back of[false,true]){const m=pp.figFMake(u,'#d9a066',pose,ph,back,8),bx=box(m.c);out.n++;
    if(bx.x1<0||bx.x0<=0||bx.y0<=0||bx.x1>=bx.w-1||bx.y1>=bx.h-1)out.bad.push(name+pose+ph+(back?'B':'F')+' '+JSON.stringify(bx))}}
  catch(e){out.err=String(e&&e.stack||e)}return out});
 ok(!fr.err,'every front pose draws with no error '+(fr.err||''));
 ok(fr.n===44,'stand, ready, p3, 8 run frames x front and back x two teams = 44 figures ('+fr.n+')');
 ok(fr.bad.length===0,'every figure is inside the bitmap box and touches no edge '+fr.bad.slice(0,2).join(' ; '));
 /* 2. the run: the forearm keeps its length in all 8 frames, for both arms */
 const arm=await p.evaluate(()=>{const pp=window.__pp,L=[[],[]],hy=[[],[]];for(let i=0;i<8;i++){const F=pp.fgFrontSolve('run',i/8);for(let a=0;a<2;a++){L[a].push(Math.hypot(F.hand[a].x-F.elb[a].x,F.hand[a].y-F.elb[a].y));hy[a].push(F.hand[a].y-F.elb[a].y)}}return{L,hy}});
 const spread=a=>Math.max(...a)/Math.min(...a);
 ok(spread(arm.L[0])<=1.05&&spread(arm.L[1])<=1.05,'run: the forearm length is the same in all 8 frames, within 5% (spread '+spread(arm.L[0]).toFixed(3)+' and '+spread(arm.L[1]).toFixed(3)+')');
 ok(Math.min(...arm.hy[0])<0&&Math.max(...arm.hy[0])>1.5,'run: the forward hand rises above the elbow and the back hand drops to the hip (hand minus elbow, y: '+Math.min(...arm.hy[0]).toFixed(2)+' to '+Math.max(...arm.hy[0]).toFixed(2)+')');
 /* 3. the number 0 shows on the chest in the number color (and follows it); on the back view it is on the back */
 const num=await p.evaluate(()=>{const pp=window.__pp,ppu=14,res={};
  const count=(u,back,col)=>{const m=pp.figFMake(u,'#d9a066','stand',0,back,ppu),g=m.c.getContext('2d'),X0=Math.round(m.ax-1.4*ppu),Y0=Math.round(m.ay-11.0*ppu),w=Math.round(2.8*ppu),h=Math.round(2.6*ppu),d=g.getImageData(X0,Y0,w,h).data,t=[parseInt(col.slice(1,3),16),parseInt(col.slice(3,5),16),parseInt(col.slice(5,7),16)];let k=0;
   for(let i=0;i<d.length;i+=4)if(d[i+3]>200&&Math.abs(d[i]-t[0])+Math.abs(d[i+1]-t[1])+Math.abs(d[i+2]-t[2])<60)k++;return k};
  const mk=num=>{const u=pp.defaultUni({c:'#2b66ff',d:'#1c3877'});u.jersey=Object.assign({},u.jersey,{main:'#1d3fa8',trim:'#ffffff',number:num});return u};
  res.yellow=count(mk('#ffd400'),false,'#ffd400');res.red=count(mk('#ff2a2a'),false,'#ff2a2a');res.noneYellowWhenRed=count(mk('#ff2a2a'),false,'#ffd400');res.back=count(mk('#ffd400'),true,'#ffd400');return res});
 ok(num.yellow>=25,'the number 0 is on the chest in the number color (yellow pixels in the chest box: '+num.yellow+')');
 ok(num.red>=25&&num.noneYellowWhenRed===0,'it follows the number color: a red number gives red pixels ('+num.red+') and no yellow ('+num.noneYellowWhenRed+')');
 ok(num.back>=25,'seen from behind the 0 is on the back ('+num.back+')');
 /* 4. a sleeve color shows on the arms (front view), and the helmet has its center stripe */
 const slv=await p.evaluate(()=>{const pp=window.__pp,u=pp.defaultUni({c:'#2b66ff',d:'#1c3877'});u.jersey=Object.assign({},u.jersey,{main:'#1d3fa8',sleeve:'#00ff66'});u.helmet=Object.assign({},u.helmet,{shell:'#1d3fa8',stripe:'#ff00cc'});
  const m=pp.figFMake(u,'#d9a066','stand',0,false,14),g=m.c.getContext('2d'),W=m.c.width,H=m.c.height,d=g.getImageData(0,0,W,H).data;let s=0,h=0,hx=[];
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4;if(d[i+3]<200)continue;if(d[i]<40&&d[i+1]>200&&d[i+2]>80&&d[i+2]<130)s++;if(d[i]>220&&d[i+1]<40&&d[i+2]>170&&d[i+2]<230){h++;hx.push(x)}}
  const cxm=hx.length?hx.reduce((a,v)=>a+v,0)/hx.length:-1;return{s,h,off:Math.abs(cxm-m.ax)/14}});
 ok(slv.s>40,'the sleeve color is on the arms ('+slv.s+' px)');
 ok(slv.h>10&&slv.off<.4,'the helmet has its center stripe, in the middle ('+slv.h+' px, '+slv.off.toFixed(2)+' units off center)');
 /* 5. the kick screen: both lines on the figure layer, size and place as before; the dots are on the top layer */
 const kick=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PH','NFL'),1);pp.startGame();for(let i=0;i<400&&pp.G().mode!=='presnap';i++)pp.update(.5);const G=pp.G();G.down=4;G.los=70;pp.formation();for(let i=0;i<60;i++)pp.update(.1);pp.startKickAim('fg');pp.render();
  const f=document.getElementById('cfg'),cv=document.getElementById('c'),kk=cv.height/310,R=f.width/cv.width,d=f.getContext('2d').getImageData(0,0,f.width,f.height).data;
  const band=(y0,y1)=>{let n=0,top=1e9,bot=-1,l=1e9,r=-1;for(let y=Math.max(0,Math.floor((y0-50)*kk*R));y<Math.min(f.height,Math.ceil((y1-50)*kk*R));y++)for(let x=0;x<f.width;x++)if(d[(y*f.width+x)*4+3]>40){n++;if(y<top)top=y;if(y>bot)bot=y;if(x<l)l=x;if(x>r)r=x}return{n,top:top/(kk*R)+50,bot:bot/(kk*R)+50,l:l/(kk*R),r:r/(kk*R)}};
  return{mode:pp.G().mode,opp:band(180,229.5),me:band(230,282),R,kk}});
 ok(kick.mode==='kickaim','the kick screen is up');
 ok(kick.opp.n>2000&&kick.me.n>2000,'both lines are on the figure layer (paint: their rush '+kick.opp.n+', our line '+kick.me.n+')');
 ok(Math.abs(kick.opp.bot-228)<4&&Math.abs((kick.opp.bot-kick.opp.top)-(13*2.4))<7,'their rush: feet at y 226 and about 13 x 2.4 high as before (top '+kick.opp.top.toFixed(1)+', bottom '+kick.opp.bot.toFixed(1)+')');
 ok(Math.abs(kick.me.bot-274)<4&&Math.abs((kick.me.bot-kick.me.top)-(13*2.9))<8,'our line: feet at y 272 and about 13 x 2.9 high as before (top '+kick.me.top.toFixed(1)+', bottom '+kick.me.bot.toFixed(1)+')');
 /* the kick keeps its controls: pull back to aim, fire */
 const kc=await p.evaluate(()=>{const pp=window.__pp;pp.render();return{fire:typeof pp.kickFire}});
 ok(await p.evaluate(()=>!!window.__pp.G().ka),'the kick screen still has its kick set up');
 if(process.env.SHOTS){await p.evaluate(()=>{const c=document.getElementById('c');window.__pp.render()});await p.waitForTimeout(300);await p.screenshot({path:'shot239_kick.png'})}
 /* 6. the play designer: the new side figure, on the figure layer, sharp */
 await p.evaluate(()=>{window.__pp.openDesigner()});await p.waitForTimeout(500);
 const ds=await p.evaluate(()=>{const pp=window.__pp,f=document.getElementById('cfg'),cv=document.getElementById('c');pp.render();const d=f.getContext('2d').getImageData(0,0,f.width,f.height).data;let n=0;for(let i=3;i<d.length;i+=4)if(d[i]>40)n++;
  const cs=getComputedStyle(f),r=f.getBoundingClientRect(),rc=cv.getBoundingClientRect();return{disp:cs.display,n,fw:f.width,fh:f.height,R:f.width/640,same:Math.abs(r.left-rc.left)<1&&Math.abs(r.top-rc.top)<1&&Math.abs(r.width-rc.width)<1&&Math.abs(r.height-rc.height)<1}});
 ok(ds.disp==='block'&&ds.same,'the figure layer is on over the designer, the same box as the drawing (display '+ds.disp+')');
 ok(ds.n>3000&&ds.fw===Math.round(640*ds.R)&&ds.fh===Math.round(360*ds.R),'the designer players are drawn there at '+ds.R.toFixed(2)+' device pixels per unit (paint '+ds.n+')');
 const sz=await p.evaluate(()=>{const pp=window.__pp,R=4,u=pp.defaultUni({c:'#2b66ff',d:'#1c3877'}),m=pp.figSide(u,0,'stand',0,1,R,pp.DS_SC),d=m.c.getContext('2d').getImageData(0,0,m.c.width,m.c.height).data;let top=1e9,bot=-1;for(let y=0;y<m.c.height;y++)for(let x=0;x<m.c.width;x++)if(d[(y*m.c.width+x)*4+3]>20){if(y<top)top=y;if(y>bot)bot=y}return{h:(bot-top+1)/R,feet:(m.ay-bot)/R}});
 ok(sz.h>=17&&sz.h<=21,/* 21: the v5.78 player art's bolder outline (#463) */'a designer player is about as tall as the old 12x18 pixel player ('+sz.h.toFixed(1)+' units; the old one was 18 plus its border)');
 if(process.env.SHOTS){await p.waitForTimeout(300);await p.screenshot({path:'shot239_designer.png'})}
 await p.evaluate(()=>{window.__pp.closeDesigner&&window.__pp.closeDesigner()});await p.waitForTimeout(200);
 /* 7. the caches: reset clears them; they stay bounded */
 const cc=await p.evaluate(()=>{const pp=window.__pp,u=pp.defaultUni({c:'#2b66ff',d:'#1c3877'});pp.figFront(u,0,'stand',0,false,3);const a=pp.FIGX.n;pp.resetSprites();const z=pp.FIGX.n;for(let i=0;i<400;i++)pp.figFront(u,0,'run',(i%97)/97,i%2===0,3+(i%5)/16);return{a,z,max:pp.FIGX.n}});
 ok(cc.a>=1&&cc.z===0&&cc.max<=160,'resetSprites clears the front-figure cache and it stays bounded ('+cc.a+' -> '+cc.z+', after 400 more: '+cc.max+')');
 ok(errs.length===0,'no page errors '+errs.join('|'));
 await b.close();console.log(fails?fails+' FAILED of '+n:'ALL PASSED ('+n+')');process.exit(fails?1:0)})();

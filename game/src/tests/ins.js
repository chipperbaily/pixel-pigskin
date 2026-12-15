const {chromium}=require('playwright');
let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
const INS={t:44,r:34,b:21,l:34}; // a typical landscape-iPhone style set, phone space
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const cfgs=[['desktop',{width:1100,height:700},false,0],['landscape',{width:844,height:390},true,0]];   /* v4.69 (#153): the rotated (UPRIGHT PLAY) cases are retired with the mode */
 for(const [name,vp,touch,rot] of cfgs){
  const c=await b.newContext({viewport:vp,hasTouch:touch,isMobile:touch,deviceScaleFactor:1});const p=await c.newPage();if(touch)await p.addInitScript(()=>{try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  await p.goto('file:///home/claude/pp/index.html');await p.waitForTimeout(300);
  if(rot===-1)await p.evaluate(()=>window.__pp.setRotPref(-1));
  const I=name==='landscape'?{t:0,r:47,b:21,l:47}:name==='desktop'?{t:0,r:0,b:0,l:0}:{t:47,r:0,b:34,l:0}; // portrait phone: notch top, home bar bottom
  await p.evaluate(i=>window.__pp.setInsets(i),I);await p.waitForTimeout(100);
  /* v2.11: rot() is 0 on a menu screen (since v2.00, the rotation applies on the game screen only): it is checked once the game is up, below */
  // geometry check helper: all visible buttons + text elements inside the safe rectangle (phone coords)
  const chk=async(label)=>{const r=await p.evaluate(({I})=>{
    const W=innerWidth,H=innerHeight,bad=[];const L=I.l,R=W-I.r,T=I.t,B=H-I.b;
    const app=document.getElementById('app').getBoundingClientRect();
    if(!document.getElementById('app').classList.contains('sh')&&(app.left<L-.5||app.right>R+.5||app.top<T-.5||app.bottom>B+.5))bad.push('APP '+[app.left,app.top,app.right,app.bottom].map(Math.round));
    const sels='button,.sm,p,h1,h3,.up,label,input,textarea,select,td';
    let n=0;document.querySelectorAll('#app '+sels.split(',').join(',#app ')).forEach(e=>{const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')return;let a=e;let vis=true;while(a&&a.id!=='app'){if(getComputedStyle(a).display==='none'||a.classList.contains('hide')){vis=false;break}a=a.parentElement}if(!vis)return;let q=e.getBoundingClientRect();if(!q.width||!q.height)return;{let o=e.parentElement,l=q.left,t=q.top,r=q.right,b=q.bottom;while(o&&o.id!=='app'){const y=getComputedStyle(o);if(/(auto|scroll|hidden)/.test(y.overflowY+y.overflowX)){const c=o.getBoundingClientRect();l=Math.max(l,c.left);t=Math.max(t,c.top);r=Math.min(r,c.right);b=Math.min(b,c.bottom)}o=o.parentElement}if(r<=l||b<=t)return;q={left:l,top:t,right:r,bottom:b}}n++;
     if(q.left<L-.5||q.right>R+.5||q.top<T-.5||q.bottom>B+.5)bad.push((e.id||e.className||e.tagName)+' '+(e.textContent||'').slice(0,12)+' '+[q.left,q.top,q.right,q.bottom].map(Math.round))});
    return{bad:bad.slice(0,5),n}},{I});ok(r.bad.length===0&&r.n>0,name+' '+label+': '+r.n+' items inside safe area '+JSON.stringify(r.bad))};
  await chk('home');
  // hub (league)
  await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('PH','NFL'),1);pp.renderHub()});await p.waitForTimeout(150);await chk('hub');
  await p.click('[data-fot="next:0"]');await p.waitForTimeout(250);await chk('team sheet');await p.click('[data-fox=x]');
  await p.evaluate(()=>window.__pp.renderHub());
  // field, then call sheet and designer
  await p.evaluate(()=>{const pp=window.__pp;pp.startGame()});await p.waitForTimeout(400);
  const g=await p.evaluate(()=>window.__pp.G().mode);
  const appBox=await p.evaluate(()=>{const a=document.getElementById('app').getBoundingClientRect();return[a.left,a.top,a.right,a.bottom]});
  ok(await p.evaluate(()=>window.__pp.rot())===rot,name+' rot='+rot+' on the game screen');
  /* v2.11: since v2.06 the game screen is the whole window (the field runs under the notch, the sides and the home bar; the banner and the corner button keep to the insets: g6b checks that) */
  ok(Math.abs(appBox[0])<.5&&Math.abs(appBox[1])<.5&&Math.abs(appBox[2]-vp.width)<.5&&Math.abs(appBox[3]-vp.height)<.5,name+' game screen fills the window '+appBox.map(Math.round)+' mode '+g);
  await p.screenshot({path:`ins_${name}_field.png`});
  // taps land where drawn: pt() of the canvas centre equals canvas centre
  const t=await p.evaluate(()=>{const c=document.getElementById('c'),r=c.getBoundingClientRect();const e={clientX:r.left+r.width*.25,clientY:r.top+r.height*.75};const q=window.__pp.pt(e);return[q.x,q.y,c.width,c.height]});
  /* v2.11: the canvas is (screen width / scale) x (258 + headroom) and the drawing is shifted by FT-HR (FT=58), so the tap lands at the same fraction of the canvas, plus the shift */
  const HRn=t[3]-258,ex=rot===1?[.75*t[2],.75*t[3]+58-HRn]:rot===-1?[.25*t[2],.25*t[3]+58-HRn]:[.25*t[2],.75*t[3]+58-HRn]; // a tap at 25% across / 75% down the canvas, undone by the rotation
  ok(Math.abs(t[0]-ex[0])<1.5&&Math.abs(t[1]-ex[1])<1.5,name+' pt() maps the tap to game coords '+ex.map(v=>v.toFixed(1))+': '+t.slice(0,2).map(v=>v.toFixed(1)));
  await p.evaluate(()=>{const pp=window.__pp;let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);if(pp.G().mode==='presnap')pp.openCalls()}); /* v2.11: the game starts in 'banner' mode, so the call sheet needs the pre-snap first (the old check ran with no sheet open) */await p.waitForTimeout(250);
  await p.screenshot({path:`ins_${name}_calls.png`});
  await chk('call sheet'); /* v2.11: the app box is the whole window now; the sheet's own controls and text must sit inside the safe rectangle */
  await p.evaluate(()=>{window.__pp.openDesigner&&window.__pp.openDesigner()});await p.waitForTimeout(250);await chk('designer');
  await p.screenshot({path:`ins_${name}_designer.png`});
  // asymmetric insets: the box must sit exactly centred in the phone-space safe rectangle (proves the side mapping)
  {const A=rot?{t:120,r:30,b:60,l:90}:{t:30,r:60,b:20,l:90};await p.evaluate(i=>window.__pp.setInsets(i),A);await p.waitForTimeout(100);
   const r=await p.evaluate(()=>{const a=document.getElementById('app').getBoundingClientRect();return{l:a.left,t:a.top,r:a.right,b:a.bottom,W:innerWidth,H:innerHeight}});
   const cx=(r.l+r.r)/2,cy=(r.t+r.b)/2,sx=(A.l+4+r.W-A.r-4)/2,sy=(A.t+4+r.H-A.b-4)/2;
   ok(Math.abs(cx-sx)<2.5&&Math.abs(cy-sy)<2.5   /* v3.66 test fix: within 2 px (the v3.59 64 px MENU button shifts the box by up to 2 px) */&&r.l>=A.l+3.5&&r.r<=r.W-A.r-3.5&&r.t>=A.t+3.5&&r.b<=r.H-A.b-3.5,name+' asymmetric insets '+JSON.stringify(A)+': box centred in the safe rect ('+cx.toFixed(0)+','+cy.toFixed(0)+' vs '+sx.toFixed(0)+','+sy.toFixed(0)+')')}
  await p.evaluate(()=>window.__pp.setInsets(null));await p.waitForTimeout(80);
  ok(await p.evaluate(()=>{const i=window.__pp.insets();return i.t===0&&i.r===0&&i.b===0&&i.l===0}),name+' setInsets(null) clears override');
  ok(errs.length===0,name+' no page errors '+errs.slice(0,2));await c.close()}
 await b.close();console.log(fails?'FAILURES '+fails:'ALL PASS');process.exit(fails?1:0)})();

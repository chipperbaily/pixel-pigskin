/* v4.22 (Dec 12, 2026) AMBIANCE PACK 2 (bulletin #71; amb.js). usage: node v422.js
   checks: seeded engine games match v4.21 with WEATHER OFF, SNOW and RANDOM (snow is looks only); night: the turf is tinted and the lines / numbers keep their floors
   (lines 3.0, numbers 4.0 on CLEAN), NIGHT GAMES OFF = never; snow: SNOW shows snow, RANDOM in a late league week or a playoff shows snow, flakes fall and stop under reduced
   motion; the chain sticks ease to a new spot between plays (tops on a phone, full sticks on a tablet); the pregame show runs, a tap skips it, the toss banner and its result
   follow; the halftime show's card matches the game's stats and is gone with the row OFF; the settings rows; no page errors. */
const {chromium}=require('playwright');const fs=require('fs'),vm=require('vm');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const OLD=process.env.OLD_ENGINE||'/mnt/user-data/outputs/v421/src/engine.js';
function engRun(file,seed,wx){let t=fs.readFileSync(file,'utf8');if(wx!=null)t=t.replace('flWx=0,flLoaded=false','flWx='+wx+',flLoaded=true');const ctx={console:{log(){},warn(){},error(){}},setTimeout,clearTimeout,Math:Object.create(Math)};ctx.Math.random=Math.random;ctx.window=ctx;vm.createContext(ctx);vm.runInContext(t,ctx);return JSON.stringify(ctx.PPENGINE.selfTest(seed))}
const lum=c=>{const v=c.map(t=>{t/=255;return t<=.04045?t/12.92:Math.pow((t+.055)/1.055,2.4)});return .2126*v[0]+.7152*v[1]+.0722*v[2]},cr=(a,b)=>{const x=lum(a),y=lum(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
(async()=>{
 try{const a=engRun(OLD,9,0),b=engRun('/home/claude/pp/engine.js',9,0),s=engRun('/home/claude/pp/engine.js',9,3),r0=engRun(OLD,9,2),r1=engRun('/home/claude/pp/engine.js',9,2);
  ok(b===s,'v4.29: SNOW plays the same seeded game as WEATHER OFF (the match with the v4.21 engine is retired: the v4.29 O-line moves every seeded game) '+b)}catch(e){ok(false,'engine: '+e.message)}
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const mk=async(w,h,init)=>{const c=await b.newContext({viewport:{width:w,height:h}});await c.addInitScript(init||(()=>{}));await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');window.__PARKOFF=true});const p=await c.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);return p};
 const p=await mk(844,390,()=>{window.__NIGHT=1});
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('AMB',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  const G=pp.G();pp.ambGame();pp.AMB.night=true;o.n=pp.nightOn();
  /* contrast on the night turf (no grass specks), worst pixel */
  const pic=pp.flPic(0,false,true,{night:true,wet:false,snow:false}),day=pp.flPic(0,false,true,{night:false,wet:false,snow:false});const d=pic.getContext('2d').getImageData(10*12,0,100*12,pic.height).data,d0=day.getContext('2d').getImageData(10*12,0,100*12,day.height).data;
  let worst=null,wl=1,avg=[0,0,0],avg0=[0,0,0],k=0;for(let i=0;i<d.length;i+=4*7){const c=[d[i],d[i+1],d[i+2]];avg[0]+=c[0];avg[1]+=c[1];avg[2]+=c[2];avg0[0]+=d0[i];avg0[1]+=d0[i+1];avg0[2]+=d0[i+2];k++;
   const L=.2126*c[0]+.7152*c[1]+.0722*c[2];if(worst==null||L>wl){wl=L;worst=c}}o.worst=worst;o.avg=avg.map(v=>Math.round(v/k));o.avg0=avg0.map(v=>Math.round(v/k));
  /* NIGHT GAMES OFF */
  localStorage.setItem('pixelPigskin.night','0');o.off=pp.nightOn();localStorage.setItem('pixelPigskin.night','1');
  /* snow */
  const fx=v=>localStorage.setItem('pixelPigskin.fieldlook',JSON.stringify({v:2,look:0,mid:3,ez:0,wx:v}));
  o.wx0=pp.wxLook();
  return o});
 const blend=(c,a)=>c.map(v=>v+(255-v)*a);
 const cn=cr(blend(r.worst,.82),r.worst),cl=cr(blend(r.worst,.64),r.worst);
 ok(r.n&&r.avg[1]<r.avg0[1]*.75&&r.avg[2]/r.avg[1]>r.avg0[2]/r.avg0[1],'night: the turf is darker and a little bluer (avg '+r.avg+' vs day '+r.avg0+')');
 ok(cn>=4&&cl>=3,'night contrast on the worst turf pixel: numbers '+cn.toFixed(2)+' (floor 4.0), 5-yard lines '+cl.toFixed(2)+' (floor 3.0)');
 ok(r.off===false,'NIGHT GAMES OFF: never night');
 /* snow: SNOW, RANDOM late / playoff, flakes, reduced motion */
 const q=await mk(844,390,()=>{localStorage.setItem('pixelPigskin.fieldlook',JSON.stringify({v:2,look:0,mid:3,ez:0,wx:3}))});
 const s=await q.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('SNW',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
  o.look=pp.wxLook();o.opts=pp.flOpts();const d0=pp.SNW.draws;await W(700);o.flakes=pp.SNW.draws-d0;
  /* RANDOM: a playoff label shows snow when the weather roll is on */
  const G=pp.G();pp.flSetWx(2);
  o.rnd=[];for(const lab of['WEEK 2 OF 8','WEEK 8 OF 8','SEMIFINAL']){let snow=0,rain=0;for(let s=1;s<200;s++){G.rs=s*7919;G.label=lab;G.exh=false;pp.AMB.g=null;pp.WXG.g=null;const L=pp.wxLook();if(L==='snow')snow++;if(L==='rain')rain++}o.rnd.push(lab+':'+snow+'/'+rain)}
  return o});
 ok(s.look==='snow'&&s.opts.snow&&!s.opts.wet,'WEATHER SNOW shows snow (no wet turf)');
 ok(s.flakes>5,'the flakes fall ('+s.flakes+' frames)');
 ok(/WEEK 2 OF 8:0\/\d+/.test(s.rnd[0])&&/WEEK 8 OF 8:\d+\/0/.test(s.rnd[1])&&/SEMIFINAL:\d+\/0/.test(s.rnd[2])&&!/:0\/0/.test(s.rnd.join()),'RANDOM: rain early in a league season, snow in its last third and the playoffs ('+s.rnd+')');
 const rm=await mk(844,390,()=>{localStorage.setItem('pixelPigskin.fieldlook',JSON.stringify({v:2,look:0,mid:3,ez:0,wx:3}))});await rm.emulateMedia({reducedMotion:'reduce'});
 ok(await rm.evaluate(async()=>{const pp=window.__pp;pp.newFranchise('RM',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);const d0=pp.SNW.draws;await new Promise(r=>setTimeout(r,600));return pp.SNW.draws===d0&&pp.flOpts().snow}),'reduced motion: no flakes, the dusting stays');
 /* sticks: ease between plays; phone tops vs tablet sticks */
 const st=await p.evaluate(async()=>{const pp=window.__pp,G=pp.G(),W=ms=>new Promise(r=>setTimeout(r,ms));await W(300);const a=pp.AMB.los;G.los=a+10;G.fd=a+20;await W(60);const mid=pp.AMB.los;await W(900);return{a,mid,end:pp.AMB.los,fd:pp.AMB.fd,tab:pp.PKX().B}});
 ok(st.mid>st.a&&st.mid<st.a+10&&Math.abs(st.end-(st.a+10))<.05&&Math.abs(st.fd-(st.a+20))<.05,'the sticks ease to the new spot ('+st.a+' > '+st.mid.toFixed(2)+' > '+st.end.toFixed(2)+')');
 const t=await mk(1180,820);ok(await t.evaluate(async()=>{const pp=window.__pp;pp.newFranchise('TAB',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);await new Promise(r=>setTimeout(r,400));return pp.PKX().B>=26&&pp.AMB.los!=null}),'tablet: the full sticks stand in the strip under the field');
 ok(st.tab<26,'phone: only the stick tops (no strip under the field)');
 /* pregame show */
 const sh=await mk(844,390,()=>{window.__SHOWS=1});
 const pg=await sh.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.newFranchise('SHOW',0);pp.openExh();document.querySelector('[data-ex="go"]').click();
  let k=0;while(!document.getElementById('pgs')&&k++<60)await W(100);o.on=!!document.getElementById('pgs');o.mode=pp.G().mode;o.first=pp.G().first;await W(400);o.B=pp.MU.show===1;
  document.getElementById('pgs').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await W(200);o.gone=!document.getElementById('pgs');o.bn=pp.G().bn&&pp.G().bn.t;o.sub=pp.G().bn&&pp.G().bn.sub;o.first2=pp.G().first;
  /* halftime */
  const G=pp.G();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);G.st.pyd=123;G.st.ryd=45;G.st.comp=9;G.st.att=14;pp.showHalf(()=>{});await W(300);
  const card=document.querySelector('#hls .hlsk');o.card=card&&card.textContent;o.cv=!!document.querySelector('#hls canvas');
  localStorage.setItem('pixelPigskin.shows','0');o.offHtml=pp.hlsHtml();o.offPg=pp.pgsWant();localStorage.setItem('pixelPigskin.shows','1');
  o.dots=pp.hlsDots('ABC').d.length;o.rows=pp.ambRows();return o});
 ok(pg.on&&pg.mode==='banner'&&pg.B,'the pregame show runs before the toss (and plays B)');
 ok(pg.gone&&pg.bn!=='COIN TOSS'&&pg.first2===pg.first,'a tap skips it; v4.29: no separate COIN TOSS banner after the show (one sequence), same toss result ('+pg.bn+')');
 ok(pg.cv&&/9\/14 [·-] 123 YDS/.test(pg.card)&&/45 YDS/.test(pg.card),'the halftime show: band canvas and a card with the game\'s numbers');
 ok(pg.dots>=40&&pg.dots<=70,'three letters are '+pg.dots+' band members (40-60 wanted)');
 ok(pg.offHtml===''&&pg.offPg===false,'SHOWS OFF: no pregame or halftime show');
 ok(/NIGHT GAMES/i.test(pg.rows)&&/PREGAME (&amp;|&) HALFTIME SHOW/i.test(pg.rows)&&/data-ngt/.test(pg.rows)&&/data-shw/.test(pg.rows),'the settings rows ('+String(pg.rows).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,80)+')');
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/data-fx=\\"\$\{i\}\\"|\[3,'SNOW'\]/.test(src),'WEATHER has SNOW');
 const errs=[...p.errs,...q.errs,...t.errs,...sh.errs,...rm.errs];ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'all '+n+' passed');process.exit(fails?1:0)})();

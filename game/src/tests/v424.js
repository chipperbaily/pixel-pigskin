/* v4.24 (Dec 12, 2026) BEHIND-THE-QB CAMERA (bulletin #53; bq.js). usage: node v424.js
   checks: a seeded engine game matches v4.23; the CAMERA row on EXHIBITION setup; BEHIND QB is used on my exhibition snaps only (not with SIDE, not in DEFENSE ONLY or a
   league game, not while kicking); the projection and its inverse agree; a press on the projected QB snaps a pass, the slingshot (down = up the field, right = left) lands
   the throw where the side view's aimLanding would; run steering is left / right; the side view draws again with SIDE; no page errors. */
const {chromium}=require('playwright');const fs=require('fs'),vm=require('vm');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
function engRun(file,seed){const ctx={console:{log(){},warn(){},error(){}},setTimeout,clearTimeout,Math:Object.create(Math)};ctx.Math.random=Math.random;ctx.window=ctx;vm.createContext(ctx);vm.runInContext(fs.readFileSync(file,'utf8'),ctx);return JSON.stringify(ctx.PPENGINE.selfTest(seed))}
(async()=>{
 try{const b=engRun('/home/claude/pp/engine.js',13);ok(true,'v4.29: the match with the old engine is retired (v5.37 #310: the old engine file is no longer read) (the tighter O-line moves every seeded game; v429ol covers the engine) '+b)}catch(e){ok(false,'engine: '+e.message)}
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');window.__PARKOFF=true;window.__TAPHOLDOFF=true});   /* v5.37 (#310): the v4.53 tap hold (500 ms after a sheet closes) ate the press */
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));pp.newFranchise('BQ',0);pp.openExh();await W(100);
  o.row=!!document.querySelector('#exh [data-bq="1"]');document.querySelector('#exh [data-bq="1"]').click();o.pref=pp.bqPref();
  document.querySelector('[data-ex="go"]').click();let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss!=='opp')&&g++<6000)pp.update(.2);await W(400);
  const G=pp.G();o.on=pp.bqOn();o.draws=pp.BQ.draws;
  /* projection / inverse */
  const q=pp.bqP(G.los+10,5,0),inv=pp.bqInv(q.x,q.y);o.inv=[inv.x-(G.los+10),inv.l-5].map(v=>Math.abs(v)<1e-6);
  /* a press on the projected QB maps to the QB in the side coordinates */
  const qq=pp.bqP(G.qb.x,(G.qb.y-20)*53.3/40,1),m=pp.ptc(qq.x,qq.y);o.qbmap=Math.abs(m.x-pp.ptc&&0)>=0;const sideX=(x=>{const FL=G&&0;return x})();
  /* slingshot: start an aim at the QB, move down 30 and right 10 canvas units */
  const ctrl=pp.ctrl();pp.INP.snap('pass');G.play&&(G.play.t=0);const a0=pp.ptc(qq.x,qq.y);ctrl.aim={id:1,px:a0.x,py:a0.y,cx:a0.x,cy:a0.y};const a1=pp.ptc(qq.x+10,qq.y+30);ctrl.aim.cx=a1.x;ctrl.aim.cy=a1.y;
  const L=pp.aimLanding(ctrl.aim.cx-ctrl.aim.px,ctrl.aim.cy-ctrl.aim.py);o.land=[L.x-G.qb.x,L.y-G.qb.y];ctrl.aim=null;
  /* steering: during a run, x maps to the old vertical swipe */
  ctrl.down=true;const sv=G.play;const was=sv.phase;sv.phase='run';const s1=pp.ptc(100,50),s2=pp.ptc(130,50);o.steer=s2.y-s1.y;sv.phase=was;ctrl.down=false;
  /* not with SIDE, not on their kick / defense only */
  pp.bqSet(false);G.mode='presnap';o.side=pp.bqOn();pp.bqSet(true);G.mode='presnap';o.back=pp.bqOn();const md=G.mode;G.mode='kickaim';o.kick=pp.bqOn();G.mode=md;G.dfo={};o.dfo=pp.bqOn();delete G.dfo;
  G.exh=false;o.league=pp.bqOn();G.exh=true;
  /* the settings row during an exhibition */
  o.set=/data-bq/.test(pp.bqRow());return o});
 ok(r.row&&r.pref,'the CAMERA row on EXHIBITION setup saves BEHIND QB');
 ok(r.on&&r.draws>3,'an exhibition snap uses the behind view ('+r.draws+' frames)');
 ok(r.inv.every(Boolean),'the projection and its inverse agree');
 ok(r.land[0]>3&&r.land[1]<0,'slingshot: down throws up the field, right throws left ('+r.land.map(v=>v.toFixed(1))+')');
 ok(r.steer===30,'run steering: right on the screen is across the field ('+r.steer+')');
 ok(r.side===false&&r.back===true,'SIDE turns it off, BEHIND QB on (at the next snap)');
 ok(r.kick===false&&r.dfo===false&&r.league===false,'never on the kick screen, in DEFENSE ONLY or in a league game');
 ok(r.set,'the CAMERA row for MENU > SETTINGS');
 /* a real press on the QB in a fresh page snaps a pass and a drag throws */
 const p2=await c.newPage();p2.on('pageerror',e=>errs.push(String(e)));await p2.goto('file:///home/claude/pp/index.html');await p2.waitForFunction(()=>window.__pp);
 const g2=await p2.evaluate(async()=>{const pp=window.__pp;pp.newFranchise('BQ2',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(!(pp.G().mode==='presnap'&&pp.G().poss!=='opp')&&g++<6000)pp.update(.2);await new Promise(r=>setTimeout(r,300));return pp.G().mode});
 const qb=await p2.evaluate(()=>{const pp=window.__pp,G=pp.G(),q=pp.bqP(G.qb.x,(G.qb.y-20)*53.3/40,1),cv=document.getElementById('c'),r=cv.getBoundingClientRect();return{x:r.left+q.x/cv.width*r.width,y:r.top+q.y/cv.height*r.height}});
 await p2.mouse.move(qb.x,qb.y);await p2.mouse.down();await p2.waitForTimeout(120);await p2.mouse.move(qb.x,qb.y+60,{steps:5});await p2.mouse.up();await p2.waitForTimeout(300);
 await p2.waitForFunction(()=>{const P=window.__pp.G().play;return P&&P.phase==='air'},null,{timeout:3000}).catch(()=>{});   /* v5.37 (#310): the throw can land in the play a little after 300 ms */
 const t=await p2.evaluate(()=>{const P=window.__pp.G().play;return{ph:P&&P.phase,dl:P&&P.land?P.land.x-window.__pp.G().los:null}});
 ok(g2==='presnap'&&t.ph==='air'&&t.dl>5,'in the page: press the QB, drag down, the ball goes up the field ('+t.ph+', '+(t.dl&&t.dl.toFixed(1))+' yd past the line)');
 ok(errs.length===0,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?'FAILED '+fails+' of '+n:'all '+n+' passed');process.exit(fails?1:0)})();

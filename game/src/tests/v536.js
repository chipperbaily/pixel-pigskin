/* v5.36 (#300 stage 2, Gameplay's review #313; #314): online on the engine's between-plays state. engState / engLoad (eng.js) are the one export and import;
   ol.js maps them to the room's seats (olSt / olApply) and keeps no game-flow copies (olOT, olRcPack and olHand's time-up / halftime checks are gone).
   The recap goes to the room through the engine's RECAP event, with the rules' key list. Overtime: startOT(first), offline 'me', online the game's own toss. usage: node v536.js */
const {chromium}=require('playwright');const fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const code=fs.readFileSync('/home/claude/pp/index.html','utf8').replace(/\/\*[\s\S]*?\*\//g,'');
 ok(!/function olOT\b|function olRcPack\b|olOT\(|olRcPack\(/.test(code),'0: ol.js\'s own overtime toss and recap packer are gone (olOT, olRcPack)');
 {const P3=fs.readFileSync('/home/claude/pp/p3.js','utf8'),m=P3.slice(P3.indexOf('function oppPossession('),P3.indexOf('function toAskDef(')),a=m.indexOf('timeUp()'),b=m.indexOf('halfDue()'),c=m.indexOf('olHand(');
  const OJ=fs.readFileSync('/home/claude/pp/ol.js','utf8'),h=OJ.slice(OJ.indexOf('function olHand$('),OJ.indexOf('function olPat('));
  ok(a>0&&b>a&&c>b&&!/timeUp|halfDue/.test(h.replace(/\/\*[\s\S]*?\*\//g,''))&&/newSeries\(/.test(h),'1: oppPossession checks time-up and halftime before the online hand-off; olHand has no copies and uses newSeries')}
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390}});await ctx.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await ctx.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);
 const r=await p.evaluate(async()=>{const W=t=>new Promise(r=>setTimeout(r,t)),pp=window.__pp,J=JSON.stringify;
  const pre=async()=>{for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(40)}};
  pp.ttlShow(true);pp.xhQuick();await pre();for(let k=0;k<3;k++){pp.INP.snap(k%2?'run':'pass');await pre()}
  const o={},G=pp.G();G.bd=-2.5;
  /* round trip, no side effects */
  const e=pp.engState(),mode=G.mode,bn=G.bn,ev=[];const E0=['BANNER','TOUCHDOWN','HALF','FINAL'];
  o.load=pp.engLoad(JSON.parse(J(e)));o.same=J(pp.engState())===J(e);o.mode=G.mode===mode&&G.bn===bn;o.e=e;
  o.keys=Object.keys(e).sort().join(',');
  /* an old copy: no bd, no otf; clamped */
  pp.engLoad(Object.assign({},e,{bd:undefined,otf:undefined,clock:9999,down:9,los:-50,me:'x'}));o.old=[G.bd,G.otf,G.clock,G.down,G.los,G.me];pp.engLoad(e);
  /* offline overtime: you get the ball first (v3.60, unchanged) */
  G.me=G.op=7;G.clock=0;pp.timeUp();o.ot1=[G.ot,G.otf,G.los,G.fd,G.down,G.bd,G.bn&&G.bn.sub];o.st1=pp.engState().otf;
  /* the other side first (online's toss can give this): their banner, then their series */
  pp.startOT('opp');o.ot2=G.bn&&G.bn.sub;o.opp=pp.G().opp.name;G.bn.left=0;await W(600);o.after=[G.poss,G.mode,(typeof pp.DC==='function'?pp.DC():pp.DC).on,G.los,G.ot];
  /* the room state = engState with the seats mapped; olApply puts it back */
  const OL=pp.OL,sv={seat:OL.seat,fp:OL.fp,s:OL.s,on:OL.on};
  for(const seat of['h','g']){OL.seat=seat;OL.fp=seat;OL.s=4;pp.engLoad(Object.assign({},e,{bd:1.5}));const before=J(pp.engState()),st=pp.olSt(seat);
   o['k'+seat]=Object.keys(st).sort().join(',');o['b'+seat]=st.b;o['po'+seat]=st.po;G.me=99;G.clock=1;G.bd=0;pp.olApply(st);o['rt'+seat]=J(pp.engState())===before;if(!o['rt'+seat])o.dbg9=(o.dbg9||'')+seat+' '+before+' VS '+J(pp.engState())}
  /* the recap through the RECAP event: only the rules' keys; nothing offline */
  o.off=pp.engEmit('RECAP',{rc:{kind:'pass',gain:7},t:'T',sub:'S',col:'#ffd400'});
  OL.on=true;OL.rcPend=null;let got;try{got=pp.engEmit('RECAP',{rc:{kind:'pass',gain:7,opt:'KC',zz:'x',play:'x'.repeat(80),u:undefined},t:'FIRST DOWN',sub:'S',col:'#ffd400'});o.pk=J(OL.rcPend)}finally{OL.on=sv.on;OL.rcPend=null}o.on=got;
  Object.assign(OL,{seat:sv.seat,fp:sv.fp,s:sv.s});
  return o});
 ok(r.load===true&&r.same&&r.mode,'2: engLoad(engState()) gives the same state back and changes nothing else (mode, banner)');
 ok(r.keys==='bd,clock,down,fd,first,half,los,me,op,ot,otf,pat,poss,qme,qop','3: the field list: '+r.keys);
 ok(r.e.bd===-2.5&&r.e.poss==='me'&&r.e.qme.length===5&&Number.isInteger(r.e.los)&&Math.round(r.e.clock*10)===r.e.clock*10,'4: the hash rides along; spots whole yards, clock to 0.1 s ('+JSON.stringify(r.e)+')');
 ok(JSON.stringify(r.old)==='[0,null,600,4,-5,0]','5: an old copy loads: missing hash = middle, no OT owner, values clamped '+JSON.stringify(r.old));
 ok(r.ot1[0]===true&&r.ot1[1]==='me'&&r.ot1[2]===25&&r.ot1[3]===35&&r.ot1[4]===1&&r.ot1[5]===0&&/YOU GET THE BALL FIRST/.test(r.ot1[6])&&r.st1==='me','6: offline overtime: you get the ball first at your 25, one new series ('+r.ot1.slice(0,6)+')');
 ok(new RegExp(r.opp+' GET THE BALL FIRST').test(r.ot2)&&(r.after[0]==='opp'||r.after[2]===true||r.after[1]==='toask')&&r.after[4]===true,'7: startOT(\'opp\') (an online toss): their banner, then their ball '+JSON.stringify([r.ot2,r.after,r.opp]));
 ok(r.kh==='b,d,f,fp,g,h,hf,l,ot,po,pt,q,qg,qh,s'&&r.kg===r.kh&&r.bh===1.5&&r.bg===1.5&&r.poh==='h'&&r.pog==='g','8: the room state is the rules\' list plus b (the hash): '+r.kh);
 ok(r.rth&&r.rtg,'9: olApply(olSt()) gives the engine state back on both seats '+r.dbg9);
 ok(r.off!==true&&r.on===true&&/"kind":"pass"/.test(r.pk)&&/"bt":"FIRST DOWN"/.test(r.pk)&&!/opt|zz|"u"/.test(r.pk)&&/"play":"x{48}"/.test(r.pk),'10: RECAP: offline nobody takes it; online only the rules\' keys go to the room ('+r.pk+')');
 ok(!errs.length,'11: no page errors '+errs.slice(0,2));
 await b.close();console.log(fails?fails+' of '+n+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('ERROR',e);process.exit(1)});

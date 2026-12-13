/* v4.02 (Dec 12, 2026) DEFENDERS WHO CHEAT (bulletin #35; df.js chPick / alignDef / assignDef, p2.js man step, cn.js lines, p4.js CASUAL marker). usage: node v402.js
   checks: the level table; the rate by level and the half-and-half kinds; SAFETY UP 5 yd shallower pre-snap and in his zone; CORNER INSIDE 6 yd toward the ball, his zone moves in
   or he plays inside his man; never on goal-line, prevent, inside the 15, disguised looks or DEFENSE ONLY; coach-note lines; CASUAL '!' and the tip;
   with CHEAT_K = 0 a seeded pair is identical to v4.01. */
const fs=require('fs'),{chromium}=require('playwright'),one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/mnt/user-data/outputs/v402/bk/index.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('CHEAT',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),o={};let s0=11;G.rs=777;G.dsty='bal';   /* v4.12: a BALANCED opponent (ds.js), so the cheat rates are the level's own */
  const D=id=>pp.DEFD.find(d=>d.id===id),set=(id,look)=>{G.def=D(id);G.look=look?D(look):G.def;G.down=1;G.los=40;G.fd=50;G.clock=900};
  const run=(id,lv,N)=>{S.diff=lv;let k=0,ks={S:0,C:0};for(let i=0;i<N;i++){set(id);pp.chPick();pp.alignDef();if(G.chD){k++;ks[G.chk]++}}return{r:k/N,ks}};
  o.tab=pp.CHEAT_P.join(',');
  o.l1=run('c2',1,800);o.l5=run('c2',5,800);o.l10=run('c2',10,1500);o.man=run('c1',5,800);
  /* spots: the same scheme with and without the cheat */
  S.diff=1;const base=id=>{pp.setCheatK(0);set(id);pp.chPick();pp.alignDef();const a=G.defs.map(d=>[d.x,d.y]);pp.setCheatK(1);return a};
  const find=(id,k)=>{for(let i=0;i<400;i++){set(id);pp.chPick();pp.alignDef();if(G.chD&&G.chk===k)return true}return false};
  {const b0=base('c2');find('c2','S');const i=G.defs.indexOf(G.chD);o.sDx=+(b0[i][0]-G.chD.x).toFixed(2);o.sDy=+(b0[i][1]-G.chD.y).toFixed(2);
   pp.assignDef();const z=G.zone.find(q=>q[0]===G.chD);o.sZone=z&&[z[1].dep,z[1].ch];o.others=G.defs.every((d,j)=>j===i||(Math.abs(d.x-b0[j][0])<1e-6&&Math.abs(d.y-b0[j][1])<1e-6))}
  {const b0=base('c2');find('c2','C');const i=G.defs.indexOf(G.chD),by=20+(G.bd||0);o.cDy=+(G.chD.y-b0[i][1]).toFixed(2);o.cIn=Math.abs(G.chD.y-by)<Math.abs(b0[i][1]-by);
   const b1=b0[i][1];pp.assignDef();const z=G.zone.find(q=>q[0]===G.chD);o.cZone=!!z;o.cChIn=G.chD.chIn||0}
  {find('c1','C');pp.assignDef();o.mChIn=G.chD.chIn;o.mCover=G.cover.some(q=>q[0]===G.chD)}
  /* never: bear, prevent, inside the 15, a disguised look, DEFENSE ONLY */
  S.diff=1;const never=f=>{for(let i=0;i<300;i++){f();pp.chPick();pp.alignDef();if(G.chD)return false}return true};
  o.nB=never(()=>set('bear'));o.nV=never(()=>set('pv'));o.n15=never(()=>{set('c2');G.los=86});o.nL=never(()=>set('c2','c3'));
  {const d0=G.dfo;G.dfo={};o.nD=never(()=>set('c2'));G.dfo=d0}
  o.k0=(()=>{pp.setCheatK(0);const r0=G.rs;set('c2');pp.chPick();const same=G.rs===r0&&!G.chD;pp.setCheatK(1);return same})();
  /* the coach note */
  const sn=(ch,y,cho,chi)=>({s:'o',t:'LONG',f:'TWO',y,sits:['1'],sc:['Z',2,0,0],los:30,k:chi?'to':'',ch,cho:cho?1:0,chi:chi?1:0});
  const L=[];for(let i=0;i<26;i++)L.push(sn(null,5));L.push(sn('S',30,1));o.w=pp.coachNote({cnL:L},true);
  const L2=L.slice(0,26);L2.push(sn('C',0,0,1));o.h=pp.coachNote({cnL:L2},false);
  /* CASUAL: the ! and the one-time tip draw with no error and mark the key */
  localStorage.setItem('pixelPigskin.style','casual');localStorage.removeItem('pixelPigskin.chtip');S.diff=1;find('c2','S');G.mode='presnap';let e=null;try{for(let k=0;k<5;k++)pp.render()}catch(x){e=String(x)}o.cas=[e,localStorage.getItem('pixelPigskin.chtip'),G.chTp];
  return o});
 ok(r.tab==='0.35,0.3,0.25,0.22,0.18,0.15,0.12,0.09,0.07,0.05','0: the level table L1..L10: '+r.tab);
 ok(Math.abs(r.l1.r-.35)<.05&&Math.abs(r.l5.r-.18)<.04&&Math.abs(r.l10.r-.05)<.02,`1: the rate by level on COVER 2: L1 ${r.l1.r}, L5 ${r.l5.r}, L10 ${r.l10.r.toFixed(3)}`);
 ok(r.l1.ks.S>.35*(r.l1.ks.S+r.l1.ks.C)&&r.l1.ks.C>.35*(r.l1.ks.S+r.l1.ks.C)&&r.man.ks.S===0&&r.man.ks.C>0,`2: about half each kind in zone (${JSON.stringify(r.l1.ks)}); COVER 1 man gets only CORNER INSIDE (${JSON.stringify(r.man.ks)})`);
 ok(r.sDx===5&&r.sDy===0&&r.others,'3: SAFETY UP lines up 5 yd shallower, nobody else moves (dx '+r.sDx+')');
 ok(r.sZone&&r.sZone[1]===5,'4: his zone plays 5 yd shallower (dep '+(r.sZone&&r.sZone[0])+', ch '+(r.sZone&&r.sZone[1])+'), still a deep defender');
 ok((Math.abs(r.cDy)===6||Math.abs(r.cDy)===4)&&r.cIn&&(r.cZone||r.cChIn),'5: CORNER INSIDE lines up 6 yd (4 if a teammate is there) toward the ball (dy '+r.cDy+'), his job moves in');
 ok(Math.abs(r.mChIn)===6&&r.mCover,'6: in man (COVER 1) he plays 6 yd inside his receiver (chIn '+r.mChIn+')');
 ok(r.nB&&r.nV&&r.n15&&r.nL&&r.nD,'7: never on a bear front, prevent, inside the 15, a disguised look or DEFENSE ONLY');
 ok(r.k0,'8: CHEAT_K = 0 draws nothing from G.rs');
 ok(r.w&&r.w.f.some(x=>x.text==='You made them pay for a safety cheating up.'),'9: what worked: '+(r.w&&r.w.f.map(x=>x.text).join(' / ')));
 ok(r.h&&r.h.f.some(x=>/pick near a corner cheating inside/.test(x.text)),'10: what hurt: '+(r.h&&r.h.f.map(x=>x.text).join(' / ')));
 ok(!r.cas[0]&&r.cas[1]==='1'&&r.cas[2]===1,'11: CASUAL draws the ! and the one-time tip (key set) with no error '+(r.cas[0]||''));
 ok(!errs.length,'12: no page errors '+errs.slice(0,2).join(' | '));
 await b.close();
 if(fs.existsSync(OLD)&&(process.env.OLD||process.env.PAIRS)){   /* v4.05 changed BASIC on purpose: this pair holds only for its own build; give OLD= (or PAIRS=1) to pair two builds */const h=fs.readFileSync(NEW,'utf8').replace('let CHEAT_K=1;','let CHEAT_K=0;');const T='/tmp/v402off.html';fs.writeFileSync(T,h);
  let same=true,why='';for(const k of['league','exh','dfo']){const a=one(OLD,4242,k),bb=one(T,4242,k);for(const f of['me','op','log','draws','st'])if(a[f]!==bb[f]){same=false;why+=k+'.'+f+' '}}ok(same,'13: with CHEAT_K = 0 a seeded pair vs v4.01 (league, exhibition, DEFENSE ONLY) is identical '+why);
  /* and on: the game changes */
  const a=one(OLD,4242,'exh'),bb=one(NEW,4242,'exh');ok(a.log!==bb.log,'14: with the cheats on, the seeded exhibition differs')}
 console.log(`\nv402: ${n-fails}/${n} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});

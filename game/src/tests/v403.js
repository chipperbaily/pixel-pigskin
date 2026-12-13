/* v4.03 (Dec 12, 2026) LB CROWD, a third cheat (bulletin #39; df.js). usage: node v403.js
   checks: the split 40 / 40 / 20; the off-ball LBs line up 4 yd closer (min 1.5, never on a teammate) and their zones are 4 yd shallower; it shows before a run snap and
   the run plays from there; coach-note lines (play-action 15+ worked, a stuffed run hurt); CASUAL '!' and tip; CHEAT_K = 0 is identical to v4.02. */
const fs=require('fs'),{chromium}=require('playwright'),one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/mnt/user-data/outputs/v403/bk/index.html';
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.newFranchise('CROWD',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2)});
 const r=await p.evaluate(()=>{const pp=window.__pp,G=pp.G(),S=pp.S(),o={};G.rs=991;G.dsty='off';   /* v4.18: no defensive style (ds.js), so the LB CROWD split is the game's own */
  const D=id=>pp.DEFD.find(d=>d.id===id),set=id=>{G.def=D(id);G.look=G.def;G.down=1;G.los=40;G.fd=50;G.clock=900};
  S.diff=1;const ks={S:0,C:0,L:0};for(let i=0;i<3000;i++){set('c2');pp.chPick();pp.alignDef();if(G.chD)ks[G.chk]++}o.ks=ks;o.split=pp.CHEAT_SPLIT.join(',');
  const base=id=>{pp.setCheatK(0);set(id);pp.chPick();pp.alignDef();const a=G.defs.map(d=>[d.x,d.y]);pp.setCheatK(1);return a};
  const find=id=>{for(let i=0;i<600;i++){set(id);pp.chPick();pp.alignDef();if(G.chk==='L'&&G.chLB)return true}return false};
  {const b0=base('c3');o.found=find('c3');const l=G.los;o.lb=G.chLB.map(d=>{const i=G.defs.indexOf(d);return[+(b0[i][0]-d.x).toFixed(2),+(d.x-l).toFixed(2)]});
   o.all=G.lb.filter(d=>pp.G().defs.indexOf(d)>=0).length;o.minGap=Math.min(...G.defs.flatMap((a,i)=>G.defs.slice(i+1).map(e=>Math.hypot(a.x-e.x,a.y-e.y))));
   o.moved=G.defs.filter((d,i)=>Math.abs(d.x-b0[i][0])>1e-6||Math.abs(d.y-b0[i][1])>1e-6).every(d=>G.chLB.includes(d));
   const deps=G.chLB.map(d=>d.x);pp.assignDef();o.zones=G.chLB.map(d=>{const z=G.zone.find(q=>q[0]===d);return z?[z[1].dep,z[1].ch]:null})}
  /* a run snap with the LBs crowding: they stand closer and the run plays out */
  {const i=S.plays.findIndex(q=>q.name==='DIVE');G.mode='presnap';G.play=null;pp.formation();pp.cdSet(i);pp.applyCall();const b1=base('c3');find('c3');o.runStill=!!G.chLB&&G.chLB.every(d=>d.x<b1[G.defs.indexOf(d)][0]-1);pp.snap('run');let g=0;while(G.mode==='live'&&g++<600)pp.update(.03);o.runEnd=G.mode}
  const sn=(ch,y,cho,chi)=>({s:'o',t:'RUN',f:'ZONE',y,sits:['1'],sc:['Z',1,0,0],los:30,k:'',ch,cho:cho?1:0,chi:chi?1:0});
  const L=[];for(let i=0;i<26;i++)L.push(sn(null,5));L.push(sn('L',22,1));o.w=pp.coachNote({cnL:L},true);
  const L2=L.slice(0,26);L2.push(sn('L',1,0,1));o.h=pp.coachNote({cnL:L2},false);
  localStorage.setItem('pixelPigskin.style','casual');localStorage.removeItem('pixelPigskin.chtipl');find('c3');G.mode='presnap';G.play=null;let e=null;try{for(let k=0;k<4;k++)pp.render()}catch(x){e=String(x)}o.cas=[e,localStorage.getItem('pixelPigskin.chtipl')];
  return o});
 const t=r.ks.S+r.ks.C+r.ks.L;
 ok(r.split==='0.4,0.8'&&Math.abs(r.ks.L/t-.2)<.05&&Math.abs(r.ks.S/t-.4)<.06,`1: the split on COVER 2 at L1: ${JSON.stringify(r.ks)} (LB CROWD ${(r.ks.L/t*100).toFixed(0)}%)`);
 ok(r.found&&r.lb.length>=2&&r.lb.every(([dx,off])=>off>=1.5-1e-6&&dx>=2-1e-6&&dx<=4+1e-6),'2: the off-ball LBs line up 2-4 yd closer, never inside 1.5 yd (moved, yd off the line): '+JSON.stringify(r.lb));
 ok(r.moved&&r.minGap>=1,'3: nobody else moves, nobody stands on a teammate (closest '+r.minGap.toFixed(2)+')');
 ok(r.zones.every(z=>!z||z[0]>=1.5)&&r.zones.some(z=>z&&z[1]>0),'4: their zones are shallower (dep, ch): '+JSON.stringify(r.zones));
 ok(r.runStill&&r.runEnd!=='live','5: on a run call the LBs stay crowded and the run plays out ('+r.runEnd+')');
 ok(r.w&&r.w.f.some(x=>x.text==='You made them pay for linebackers crowding the line.'),'6: what worked: '+(r.w&&r.w.f.map(x=>x.text).join(' / ')));
 ok(r.h&&r.h.f.some(x=>/runs went nowhere\. When they crowd, try play-action/.test(x.text)),'7: what hurt: '+(r.h&&r.h.f.map(x=>x.text).join(' / ')));
 ok(!r.cas[0]&&r.cas[1]==='1','8: CASUAL draws the ! marks and the one-time tip (key set) '+(r.cas[0]||''));
 ok(!errs.length,'9: no page errors '+errs.slice(0,2).join(' | '));
 await b.close();
 if(fs.existsSync(OLD)&&(process.env.OLD||process.env.PAIRS)){   /* v4.05 changed BASIC on purpose: this pair holds only for its own build; give OLD= (or PAIRS=1) to pair two builds */const h=fs.readFileSync(NEW,'utf8').replace('let CHEAT_K=1;','let CHEAT_K=0;'),ho=fs.readFileSync(OLD,'utf8').replace('let CHEAT_K=1;','let CHEAT_K=0;');fs.writeFileSync('/tmp/v403n.html',h);fs.writeFileSync('/tmp/v403o.html',ho);
  let same=true,why='';for(const k of['league','exh','dfo']){const a=one('/tmp/v403o.html',4242,k),bb=one('/tmp/v403n.html',4242,k);for(const f of['me','op','log','draws','st'])if(a[f]!==bb[f]){same=false;why+=k+'.'+f+' '}}ok(same,'10: with the cheats off, a seeded pair vs v4.02 (league, exhibition, DEFENSE ONLY) is identical '+why)}
 console.log(`\nv403: ${n-fails}/${n} passed`);process.exit(fails?1:0)})().catch(e=>{console.log('ERR',e);process.exit(1)});

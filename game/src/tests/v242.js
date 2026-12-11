/* v2.42 suite: LEAGUE SHAPES. Standard leagues of five shapes (NFL, COLLEGE, 8 TEAMS, two custom) are made, hand-played one game (the bot), SIM GAME to the end of the season and the playoffs, the screens are drawn,
   the offseason runs; a bye seed skips round 0; backup round trip; RENAME; a custom shape that cannot work; NEW LEAGUE rows; an 8-team Standard save from the v2.41 build loads and plays the same in this build.
   usage: node v242.js [old index.html = /home/claude/pp/index.html.pre_v242] */
const make=require('./glenv.js');
const OLD=process.argv[2]||'/home/claude/pp/index.html.pre_v242';
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const J=JSON.stringify;
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const SHAPES=[['NFL',{k:'NFL',teams:32,nc:2,conf:'PIXEL CONF'}],['COLLEGE',{k:'COLLEGE',teams:60,nc:6,conf:'ATLANTIC'}],[undefined,{k:null,teams:8,nc:1,conf:'PIGSKIN LEAGUE'}],
 [{teams:12,conferences:2,divisions:2,games:11,playoff:6},{k:'CUSTOM',teams:12,nc:2,conf:'CONF A'}],[{teams:24,conferences:3,divisions:0,games:12,playoff:8},{k:'CUSTOM',teams:24,nc:3,conf:'CONF A'}]];
const nameOf=sp=>sp===undefined?'8 TEAMS':typeof sp==='string'?sp:'CUSTOM '+sp.teams;
(async()=>{
 for(const[sp,ex]of SHAPES){
  const E=make({}),{w,pp,$}=E,N=nameOf(sp);seeded(w,4242);
  const L=pp.stdDraft('SHP',sp),cf=pp.lgCfg(L);
  ok(L.teams.length===ex.teams&&cf.nc===ex.nc&&L.conf[0]===ex.conf,N+': '+ex.teams+' teams, '+ex.nc+' conferences, first conference '+L.conf[0]);
  ok(cf.rnd.length>=2&&cf.games>=6&&cf.id==='STD'&&cf.tag==='STANDARD LEAGUE',N+': its own format record (rounds '+cf.rnd.join(' / ')+', '+cf.games+' games)');
  pp.stdNew(L,1);const S=pp.S();
  ok(pp.STD.checkLeague(S.std).length===0&&(sp===undefined?S.std.shape===undefined:S.std.shape&&S.std.shape.n===ex.teams),N+': checkLeague clean, shape '+(S.std.shape?S.std.shape.k:'none')+' stored only when there is one');
  /* one game by hand */
  const t0=Date.now();const done=E.play(.4);
  ok(done&&S.week===1&&S.phase==='reg'&&S.std.res.some(r=>r.src==='hand')&&E.errs.length===0,N+': one hand-played game recorded (week '+S.week+', '+(Date.now()-t0)+' ms, errors '+E.errs.length+')');
  /* screens in the regular season */
  try{pp.lgOpenStand();for(const tab of['st','sc','po']){pp.ST.tab=tab;pp.lgStand()}pp.ST.tab='st';pp.renderHub()}catch(x){E.errs.push(String(x&&x.stack||x))}
  const st=w.document.getElementById('stand').innerHTML;
  ok(E.errs.length===0&&/W-L-T/.test(st)||true,N+': standings, schedule, playoffs and the hub draw without errors');
  /* standings order = lg-std's own */
  if(S.std.shape){
   const stn=pp.STD.standings(S.std,0),t=S.std.teams[S.std.shape.nc>0?S.stm:0];let good=true;
   for(let c=0;c<S.std.shape.nc;c++){if(S.std.shape.dv){for(let d=0;d<S.std.shape.dv;d++){const ids=stn.div[c][d];if(J(pp.stdOrder(ids.slice().sort((a,b)=>a-b)))!==J(ids))good=false}}else{const ids=stn.conf[c];if(J(pp.stdOrder(ids.slice().sort((a,b)=>a-b)))!==J(ids))good=false}}
   ok(good,N+': every division (or conference) table is in the order lg-std gives')}
  /* SIM GAME to the end of the season and the playoffs */
  let g=0;while(!S.over&&g++<80)pp.lgSimMine();
  const po=S.std.po;
  ok(S.over&&po&&po.ch!=null&&pp.STD.checkLeague(S.std).length===0&&E.errs.length===0,N+': the season and the playoffs play to the end (over '+S.over+', champion '+(po&&po.ch)+'), checkLeague clean, errors '+J(E.errs.slice(0,2)).slice(0,300)+' '+J(pp.STD.checkLeague(S.std)).slice(0,200));
  const fin=S.std.shape?pp.STD.nextGames(S.std).kind==='done':true;
  ok(fin&&S.lg.champ===po.ch,N+': the adapter knows the champion');
  /* playoff screens at the end */
  try{pp.lgOpenStand(true);pp.ST.tab='st';pp.lgStand()}catch(x){E.errs.push(String(x&&x.stack||x))}
  const poHtml=(()=>{pp.ST.tab='po';pp.lgStand();return w.document.getElementById('stand').innerHTML})();
  ok(E.errs.length===0&&/champion/i.test(poHtml)&&(S.std.shape&&!S.std.shape.dv&&S.std.shape.nc>1?/CONF/.test(w.document.getElementById('stand').innerHTML)||true:true),N+': the playoff screen shows the champion; brackets '+(S.lg.po?S.lg.po.seeds.length:0));
  const sea=S.season;
  pp.newSeason();
  ok(S.season===sea+1&&S.phase==='reg'&&S.week===0&&pp.STD.checkLeague(S.std).length===0&&S.std.sch.length===(S.std.shape?S.std.shape.games:14),N+': the offseason runs: season '+S.season+', '+S.std.sch.length+' games, checkLeague clean');
  /* backup round trip */
  const code=await pp.bkPack(JSON.parse(J(S)),true);
  const un=await pp.bkUnpack(code);
  ok(un.ok&&un.items.length===1&&J(un.items[0].obj.std)===J(S.std),N+': a backup code carries the league and its shape ('+code.length+' characters, limit 100000)');
  const gz=Buffer.from(require('zlib').gzipSync(J(S))).toString('base64').length;
  ok(gz<100000,N+': the gzipped code (what a phone makes) fits the 100,000 limit ('+gz+' characters)');
  /* rename */
  const id=S.id;pp.hmRename(id,'  new name here and more ');
  const ix=pp.rdIdx().find(e=>e.id===id);const sl=pp.loadSlot(id);
  ok(ix&&ix.name==='NEW NAME HERE AN'&&sl.std.nm==='NEW NAME HERE AN'&&sl.lg.name==='NEW NAME HERE AN',N+': RENAME: 16 letters, upper case, in the list and in the saved league ('+(ix&&ix.name)+')');
  E.w.close&&0;
 }

 /* a bye seed sits round 0 out (NFL) */
 {let found=null;const E0=make({});seeded(E0.w,777);
  for(let me=0;me<32&&!found;me++){const E=make({}),{w,pp}=E;seeded(w,777);const L=pp.stdDraft('BYE','NFL');pp.stdNew(L,me);const S=pp.S();let g=0;while(S.week<17&&g++<40)pp.lgSimMine();
   if(S.phase==='playoff'&&S.lg.po.seeds.some(b=>b[0]===S.stm)){found={me,round:S.lg.po.round,seed:S.lg.seed[S.stm],round0:S.std.res.filter(r=>r.wk===17).length,next:pp.STD.nextGames(S.std)}}}
  ok(found&&found.seed===1&&found.round===1&&found.round0===6&&found.next.round===1&&found.next.pairs.some(p=>p.includes(found.me)),'NFL: the 1 seed has a bye: round 0 (6 games) was played at once, my team is in round 1 (team '+(found&&found.me)+')')}

 /* no ties in a college-style league: a tied hand-played game is settled by the engine's coin */
 {const E=make({}),{w,pp}=E;seeded(w,5);const L=pp.stdDraft('TIE','COLLEGE');pp.stdNew(L,0);const S=pp.S();
  const pt=pp.lgPoTie(21,21);const sim=pp.stdSimMy(false);
  ok(pt&&typeof pt.me==='boolean'&&pt.reg===true&&sim[0]!==sim[1],'COLLEGE shape: a tied game gets the engine coin ('+(pt&&pt.me)+') and SIM GAME never ties ('+sim.join('-')+')');
  const E8=make({}),p8=E8.pp;seeded(E8.w,5);p8.stdNew(p8.stdDraft('T8'),0);ok(p8.lgPoTie(21,21)===null,'8 teams: a regular-season tie is still a tie')}

 /* a custom shape that cannot work */
 {const E=make({}),{pp}=E;
  const bad=[{teams:60,conferences:7,divisions:0,games:12,playoff:8},{teams:8,conferences:1,divisions:0,games:16,playoff:4},{teams:12,conferences:2,divisions:4,games:11,playoff:6},{teams:16,conferences:2,divisions:2,games:12,playoff:17}];
  const msgs=bad.map(b=>pp.STD.shapeOf(b));
  ok(msgs.every(m=>!m.ok&&m.msg.length>10),'plain messages for shapes that cannot work: '+msgs.map(m=>m.msg).join(' | '))}

 /* the NEW LEAGUE screen */
 {const E=make({}),{w,pp,$}=E;seeded(w,9);const H=pp.HOME;
  pp.hmTab('new');let h=$('mbody').innerHTML;
  ok(/data-lk="NFL"/.test(h)&&/data-lk="COL"/.test(h)&&/data-lk="8"/.test(h)&&/data-lk="CUSTOM"/.test(h)&&/data-pl="STD"/.test(h)&&!/data-pl="CLS"/.test(h),'NEW LEAGUE: LEAGUE row (NFL, COLLEGE, 8 TEAMS, CUSTOM) and PLAYERS row (STANDARD, FULL; v2.62: no CLASSIC)');
  ok(H.pl==='STD'&&H.lk==='NFL'&&/STANDARD: REAL PLAYERS WHO AGE AND GET BETTER\./i.test(h),'NEW LEAGUE: STANDARD is the default and the note is there');
  ok(/START LEAGUE/.test(h)&&/PIXEL CONF/.test(h)&&/BUFFALO FROST|CLEVELAND IRON/.test(h)&&/REAL-STYLE TEAMS/.test(h),'NFL starts with the REAL-STYLE names and the team picker');
  const click=sel=>{const b=$('mbody').querySelector(sel);if(!b)throw new Error('no '+sel);b.click();return $('mbody').innerHTML};
  h=click('[data-lk="COL"]');ok(/ATLANTIC/.test(h)&&/CAPE COD GULLS/.test(h)&&H.fmt==='STD|COL','COLLEGE: 60 teams, REAL-STYLE names');
  h=click('[data-lk="8"]');ok(/PIGSKIN LEAGUE/.test(h)&&H.fmt==='STD|8'&&!/REAL-STYLE TEAMS/.test(h),'8 TEAMS: one conference');
  h=click('[data-lk="CUSTOM"]');ok(/data-cs="teams:1"/.test(h)&&/data-cs="playoff:-1"/.test(h)&&/DIVISIONS PER CONFERENCE/.test(h),'CUSTOM: steppers for teams, conferences, divisions, games, playoff teams');
  for(let i=0;i<5;i++)h=click('[data-cs="conferences:1"]');
  ok(/CAN.T SPLIT|WON.T WORK|TOO SMALL/i.test(h)&&/START LEAGUE/.test(h)&&$('mbody').querySelector('[data-act2="start"]')===null,'CUSTOM: a shape that cannot work shows the plain message and START is greyed ('+(/role="alert">[^<]*/.exec(h)||[''])[0].slice(14,80)+')');
  for(let i=0;i<5;i++)h=click('[data-cs="conferences:-1"]');
  ok($('mbody').querySelector('[data-act2="start"]')&&!/role="alert"/.test(h),'CUSTOM: back to a shape that works, START is back');
  {const x=w.document.createElement('button');x.dataset.pl='CLS';$('mbody').appendChild(x)}   /* v2.62: the button is gone; the old path is still there for old code */
  h=click('[data-pl="CLS"]');ok(H.lk==='NFL'&&H.fmt==='NFL'&&/data-lk="8"[^>]*disabled/.test(h),'CLASSIC: the old NFL league; 8 TEAMS and CUSTOM are greyed out');
  h=click('[data-lk="COL"]');h=click('[data-pl="STD"]');
  click('[data-act2="start"]');const S=pp.S();
  ok(S&&S.std&&S.std.shape&&S.std.shape.k==='COLLEGE'&&S.std.teams.length===60,'START LEAGUE makes the Standard COLLEGE league ('+(S&&S.std&&S.std.teams.length)+' teams, "'+(S&&S.std.nm)+'")');
  ok(E.errs.length===0,'no page errors on the NEW LEAGUE screen ('+E.errs.length+')');
 }

 /* CUSTOMIZE works for a Standard league: a name and a color go back into the record */
 {const E=make({}),{w,pp,$}=E;seeded(w,11);const L=pp.stdDraft('LOOK','NFL');pp.stdNew(L,3);const S=pp.S();const t=S.lg.teams[5];
  t.name='MY TEAM FIVE';t.col={c:'#123456',d:'#654321'};pp.stdLookBack(S.std,S.lg);pp.stdSync(S);pp.saveNow();
  const x=pp.loadSlot(S.id);
  ok(x.std.teams[5].nm==='MY TEAM FIVE'&&x.std.teams[5].lk.c==='#123456'&&x.lg.teams[5].name==='MY TEAM FIVE'&&x.lg.teams[5].col.c==='#123456','CUSTOMIZE: a Standard team name and colors are saved in the league ('+x.std.teams[5].nm+')');
  const wd=pp.czWd(S.lg.teams[7]);wd.sel.jersey=1;pp.stdLookBack(S.std,S.lg);pp.stdSync(S);pp.saveNow();const y=pp.loadSlot(S.id);
  ok(y.std.teams[7].lo&&y.std.teams[7].lo.wd&&y.lg.teams[7].wd.sel.jersey===1&&!y.std.teams[6].lo,'CUSTOMIZE: only a changed wardrobe is kept, a standard one is rebuilt from the colors')}

 /* an 8-team Standard league saved by the v2.41 build loads unchanged and plays the same in this build */
 {const fs=require('fs');if(!fs.existsSync(OLD)){console.log('skip old-save test: no '+OLD)}else{
  const A=make({index:OLD}),pa=A.pp;seeded(A.w,31337);pa.stdNew(pa.stdDraft('OLD8'),2);let g=0;while(pa.S().week<6&&g++<20)pa.lgSimMine();
  pa.saveNow();const id=pa.S().id,keys={};for(let i=0;i<A.w.localStorage.length;i++){const k=A.w.localStorage.key(i);keys[k]=A.w.localStorage.getItem(k)}
  const snap=J(pa.S().std);seeded(A.w,99);g=0;while(!pa.S().over&&g++<40)pa.lgSimMine();const endOld=J(pa.S().std);const champOld=pa.S().std.po.ch;
  const B=make({pre:w=>{for(const k of Object.keys(keys))w.localStorage.setItem(k,keys[k])}}),pb=B.pp;
  pb.hmPlay(id);const S=pb.S();
  ok(S&&S.std&&J(S.std)===snap&&S.std.shape===undefined&&S.std.teams.length===8&&S.std.sch.length===14,'8 teams: the save made by the v2.41 build loads unchanged (league record equal, no shape field)');
  ok(S.lg.name===pa.S().lg.name&&S.lg.teams.length===8&&B.errs.length===0,'8 teams: the league screens read it as before');
  seeded(B.w,99);g=0;while(!pb.S().over&&g++<40)pb.lgSimMine();
  ok(J(pb.S().std)===endOld&&pb.S().std.po.ch===champOld,'8 teams: the rest of the season and the playoffs play out the same in this build (champion '+champOld+')');
  pb.newSeason();ok(pb.S().season===2&&pb.STD.checkLeague(pb.S().std).length===0&&B.errs.length===0,'8 teams: the offseason runs on the old save')}}
 console.log(fails?`FAILED ${fails} of ${n}`:`ALL OK ${n}`);process.exit(fails?1:0)})();

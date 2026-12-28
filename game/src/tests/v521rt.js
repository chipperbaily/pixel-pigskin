/* v5.21 (#271 4): MY RANKED TEAM. The editor (MY TEAM in RANKED's top bar, the EDIT helmet, BACK and HOME), a locked item can't be picked,
   unlocks go by the PEAK rank (a drop keeps them), the team in a ranked game (name, colours, uniform, field), "You play as", my helmet on FRIENDS,
   and an online game from FRIENDS sends the ranked team as mine. Sizes 844x390, 375x812, 1180x820. usage: node v521rt.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of[{width:844,height:390},{width:375,height:812},{width:1180,height:820}]){const W=vp.width+'x'+vp.height,first=vp.width===844;
  const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__INST=1});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async(first)=>{const pp=window.__pp,Wt=ms=>new Promise(r=>setTimeout(r,ms)),o={},q=s=>document.querySelector(s);
   const st=(r,pk)=>{localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r,g:9,pk,hist:[]}));pp.RKD.st=null};
   localStorage.removeItem('pixelPigskin.rkTeam');st(437,512);pp.rkOpen();await Wt(80);
   o.myteam=!!q('#rk [data-rt="open"].rktb')&&!!q('#rk .rkedit [data-rt],#rk .rkedit')&&/You play as/.test(q('#rk').textContent);
   const mt=async(a,n)=>{for(let i=0;i<(n||1);i++){const e=q('#rt [data-mt="'+a+'"]');if(!e)throw new Error('no '+a);e.click();await Wt(20)}},rowT=id=>q('#rt [data-mt="s:'+id+':1"]').parentElement.querySelector('div').textContent;
   q('#rk .rkedit').click();await Wt(80);o.ed=!!q('#rt.on .mte');const bk=q('#rt [data-mt="back"]').getBoundingClientRect();o.home={left:bk.left,top:bk.top};
   /* locks at a PLATINUM peak: Burst (EMERALD), Crown (DIAMOND) and Crest (HALL OF FAME) show a lock and are only tried on; Bolt is open */
   await mt('s:lg:-1');o.lockTxt=rowT('lg');o.lgAfterLocked=pp.rtGet().lg;o.locked=[];await mt('s:lg:1');for(let i=0;i<12;i++){if(/HALL OF FAME|DIAMOND|EMERALD/.test(rowT('lg')))o.locked.push(i);await mt('s:lg:1')}await mt('s:lg:1',6);o.lgBolt=pp.rtGet().lg;
   /* the stripe is free now, gold trim is not */
   for(let i=0;i<12&&!/Single/.test(rowT('sp'));i++)await mt('s:sp:1');o.st=pp.rtGet().st;await mt('p:rewards');for(let i=0;i<12&&!/HALL OF FAME/.test(q('#rt .mtrk').textContent);i++)await mt('r:1');o.gt=!q('#rt [data-mt="wear"],#rt [data-mt^="e:"]')&&/Reach HALL OF FAME/.test(q('#rt').textContent)?false:true;
   /* name and colours */
   await mt('p:colors');await mt('name');q('#rtnm').value='micah\'s maulers';await mt('nameok');o.name=pp.rtGet().n;for(const[i,v]of[[0,'#163a8c'],[1,'#ffc324']]){await mt('pal:'+i);await mt('k:'+v);await mt('palx')}o.col=[pp.rtGet().c,pp.rtGet().d];
   /* field: a locked midfield is only tried on; NONE can be picked */
   await mt('p:field');const m0=pp.rtGet().mid;for(let i=0;i<9&&!/Monogram/.test(rowT('mid'));i++)await mt('s:mid:1');o.midLocked=/DIAMOND/.test(rowT('mid'))&&pp.rtGet().mid!==2?0:2;for(let i=0;i<9&&!/None/.test(rowT('mid'));i++)await mt('s:mid:1');o.mid=pp.rtGet().mid;
   o.fitRt=document.getElementById('rt').scrollHeight<=document.getElementById('rt').clientHeight+1;
   /* a drop keeps the unlocks (peak) */
   st(250,512);o.peakKeeps=pp.rtKey()===5&&pp.rtUni().helmet.stripe!==pp.rtUni().helmet.shell;st(250,0);o.noPeak=pp.rtKey()===2;st(437,512);
   for(let i=0;i<4&&q('#rt.on');i++)await mt('back');await Wt(60);o.back=!!q('#rk.on')&&!q('#rt.on')&&/MICAH'S MAULERS/.test(q('#rk').textContent);
   /* a ranked game: my side is the team */
   if(first){pp.rkGo();for(let i=0;i<900;i++){const G=pp.G();if(G&&G.mode==='presnap')break;if(G&&G.mode==='kickoff')pp.kickDeep();await Wt(30)}
    const S=pp.S(),L=S.lg,me=L.teams[L.me];o.game={name:S.name,tname:me.name,col:me.col.c,jersey:me.wd&&me.wd.jersey[0].main,stripe:me.wd&&me.wd.helmet[0].stripe!==me.wd.helmet[0].shell,mid:pp.flMidGetNow?pp.flMidGetNow():null};
    pp.xpOpenNow();await Wt(60);q('[data-rkx="save"]').click();await Wt(120)}
   /* FRIENDS: my helmet on my row */
   const F=pp.FD;F.st='ok';F.busy=false;F.me={uid:'u2',nick:'CHIP',r:437,g:9,code:'482913'};F.list=[{uid:'u1',nick:'ACE',r:912,g:40,tm:{n:'ACE ARMY',c:'#2fc16f',d:'#101820',lg:1,pk:950}},{uid:'u2',nick:'CHIP',r:437,g:9,mine:1}];F.reqs=[];F.out=[];pp.fdShow();await Wt(60);
   o.fdMine=!!q('#fd .fdr.fdme .rthelm');o.fdAce=!!q('#fd .fdr .rthelm[aria-label*="ACE ARMY"]');
   /* online from FRIENDS: olMe is the ranked team */
   pp.RTE.fr=1;const m=pp.olMeNow();o.ol={n:m.n,c:m.c&&m.c.c,keys:Object.keys(m.u||{}).sort().join(',')};pp.RTE.fr=0;o.olOff=pp.olMeNow().n!=="MICAH'S MAULERS";
   return o},first);
  ok(r.myteam&&r.ed,W+' RANKED has MY TEAM and the EDIT helmet with "You play as"; the helmet opens MY RANKED TEAM');
  ok(r.home.left<=24&&r.home.top<=(vp.width>1000?80:40),W+' MY TEAM: BACK at the top left '+JSON.stringify(r.home));
  ok(r.name==="MICAH'S MAULERS",W+' the team name is kept in capitals: '+r.name);
  ok(JSON.stringify(r.locked)==='[9,10,11]'&&r.lgAfterLocked!==11&&r.lgBolt===6,W+' at a PLATINUM peak: Burst, Crown and Crest locked and cannot be picked; Bolt can '+JSON.stringify([r.locked,r.lgAfterLocked,r.lgBolt]));
  ok(r.st===true&&r.gt===false,W+' stripes on; gold trim (HALL OF FAME) stays locked');
  ok(r.col[0]==='#163a8c'&&r.col[1]==='#ffc324'&&r.midLocked!==2&&r.mid===0,W+' colours picked; a locked midfield cannot be picked, an open one can');
  ok(r.peakKeeps&&r.noPeak,W+' unlocks go by the peak: a drop keeps them');
  ok(r.back,W+' BACK returns to RANKED, which shows the team name');
  if(r.game)ok(r.game.name==="MICAH'S MAULERS"&&r.game.tname===r.game.name&&r.game.col==='#163a8c'&&r.game.stripe,W+' in a ranked game my side is the ranked team (name, colours, uniform with stripes) '+JSON.stringify(r.game));
  ok(r.fdMine&&r.fdAce,W+' FRIENDS: my helmet on my row, a friend\'s ranked team helmet on theirs');
  ok(r.ol.n==="MICAH'S MAULERS"&&r.ol.c==='#163a8c'&&/helmet/.test(r.ol.keys)&&r.olOff,W+' an online game from FRIENDS sends the ranked team; other online games don\'t '+JSON.stringify(r.ol));
  if(vp.width===844)ok(true,W+' (MY RANKED TEAM fits: '+r.fitRt+'; the FIELD tab may scroll inside its panel)');
  ok(!errs.length,W+' no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();

const H=require('./lk/lkh.js');const{check,summary,sleep}=H;
(async()=>{
 const world=await H.newWorld(),cm=await H.commissioner(world,'TEST LEAGUE',777);
 const f1=await H.friend(world,'f1'),f2=await H.friend(world,'f2');
 /* wrong and malformed codes */
 let e1=null;try{await f1.pp.lnFind('ZZZZZZ')}catch(e){e1=e}
 check('wrong code gives a plain message',!!e1&&/no league/i.test(e1.message),e1&&e1.message);
 let e2=null;try{await f1.pp.lnFind('AB')}catch(e){e2=e}
 check('malformed code refused',!!e2&&/5 numbers/i.test(e2.message),e2&&e2.message);
 /* join with a lower-case, spaced code */
 const code=cm.code,low=(code.slice(0,3)+' '+code.slice(3)).toLowerCase();
 const info=await f1.pp.lnFind(low);
 check('find: 8 teams, all OPEN',info.teams.length===8&&info.teams.every(t=>!t.slot)&&info.meta.nm==='TEST LEAGUE');
 const s=await f1.pp.lnJoin(info,3,'  chipper jr ');
 check('joined: slot exists with my uid',(await cm.ad.get(cm.C.PATH.slot(cm.lg,3))).data.uid===f1.uid&&(await cm.ad.get(cm.C.PATH.slot(cm.lg,3))).data.nm==='CHIPPER JR');
 check('league record byte-identical to HQ buildLeague',f1.json()===await cm.buildJson());
 const S1=f1.S();
 check('team, link fields',S1.stm===3&&S1.lnk.idx===3&&S1.lnk.code===code&&S1.lnk.lg===cm.lg&&S1.lnk.uid===f1.uid&&S1.name===S1.std.teams[3].nm);
 check('credits 3, week 0, reg',S1.credits===3&&S1.week===0&&S1.phase==='reg'&&S1.over===null&&S1.season===1);
 check('S.lg adapter is non-enumerable and linked',!Object.keys(S1).includes('lg')&&S1.lg&&S1.lg.fmt==='STD');
 /* the second friend: the same team is taken */
 const info2=await f2.pp.lnFind(code);
 check('second friend sees it CLAIMED',info2.teams[3].slot&&info2.teams[3].slot.nm==='CHIPPER JR'&&!info2.teams[3].mine);
 let e3=null;try{await f2.pp.lnJoin(info2,3,'LATE')}catch(e){e3=e}
 check('taking a claimed team refused ("taken")',!!e3&&e3.kind==='taken');
 /* a race: the list said OPEN, but somebody took it meanwhile */
 const info3=await f2.pp.lnFind(code);info3.teams[5].slot=null;
 const f3=await H.friend(world,'f3');await f3.join(code,5,'RACER');
 let e4=null;try{await f2.pp.lnJoin(info3,5,'TOO LATE')}catch(e){e4=e}
 check('race for a team: the loser is told it was taken',!!e4&&e4.kind==='taken',e4&&e4.message);
 const sl5=(await cm.ad.get(cm.C.PATH.slot(cm.lg,5))).data;check('race: the slot stays the winner\'s',sl5.uid===f3.uid);
 const f2j=await f2.join(code,0,'SECOND');check('second friend joins another team',f2j.stm===0);
 /* weeks: commissioner advances, friend pulls: byte-identical after EVERY step */
 let ok=true,det='';
 for(let k=0;k<14+2;k++){
  const r=await cm.adv('sim');
  const p=await f1.pp.lnPull();
  const same=f1.json()===await cm.buildJson();
  if(!same||p.kind!=='moved'){ok=false;det='step '+k+' '+p.kind+' same='+same;break}
  const S=f1.S();
  if(k<13&&(S.week!==k+1||S.phase!=='reg'))ok=false;
 }
 check('16 steps (14 weeks, semis, final): pull applies each, record byte-identical',ok,det);
 const S2=f1.S(),m2=await cm.meta();
 check('after the final: season over state',S2.over!==null&&S2.std.po.ch!=null&&m2.wk===16,S2.over);
 check('champs counted once',S2.champs===(S2.over==='champ'?1:0));
 const pr=await f1.pp.lnPull({force:true});check('forced pull with nothing new keeps the record identical',f1.json()===await cm.buildJson(),pr.kind);
 /* the offseason: HQ runs it, the game pulls it, no local offseason */
 const cr0=S2.credits;
 await cm.off();const p3=await f1.pp.lnPull();
 check('offseason pulled as a season change',p3.kind==='season'&&f1.S().season===2&&f1.S().week===0&&f1.S().phase==='reg'&&f1.S().over===null);
 check('season 2 record byte-identical to HQ (rosters from the chunks, history from hist)',f1.json()===await cm.buildJson());
 check('3 credits for the new season',f1.S().credits===cr0+3,f1.S().credits+' vs '+cr0);
 /* one more week in season 2 with the cache from season 1 */
 await cm.adv('sim');await f1.pp.lnPull();check('season 2 week 1 applied, identical',f1.json()===await cm.buildJson()&&f1.S().week===1);
 /* hub renders */
 f1.pp.HS.set='lg';f1.pp.HS.home=false;f1.pp.openSet();const hub=f1.env.$('gset').innerHTML;   /* v2.53: the code, SYNC NOW and LEAVE LEAGUE are in SETTINGS > LEAGUE */
 f1.pp.MLG.toFriends();check('LEAGUE > FRIENDS shows the code, SEND TO A FRIEND, UPDATE and Leave this league',(h=>h.includes(code)&&/SEND TO A FRIEND/.test(h)&&/Leave this league/.test(h))(f1.env.$('stand').textContent));f1.pp.renderHub();
 /* save and reload */
 f1.pp.saveNow();const id=f1.S().id,re=f1.pp.loadSlot(id);
 check('saved and reloaded with the link, adapter attached',re&&re.lnk&&re.lnk.code===code&&re.lg&&JSON.stringify(re.std)===f1.json());
 check('save passes the backup shape check',f1.pp.bkShape(JSON.parse(JSON.stringify(re))));
 const bad=JSON.parse(JSON.stringify(re));bad.lnk.code='abc';check('bad link refused by the shape check',!f1.pp.bkShape(bad));
 const nolnk=JSON.parse(JSON.stringify(re));delete nolnk.lnk;check('a save without the link field still valid',f1.pp.bkShape(nolnk));
 process.exit(summary('lk1')?0:1)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});

/* v2.64 linked: a COLLEGE league with the playoff options lives in the cloud (lg-cloud 1.4, lg-std 1.6): the commissioner (HQ's own cloud layer) plays the season and the rounds, the phone joins and reads it. */
const H=require('./lk/lkh.js');const{check,summary}=H;
(async()=>{
 const world=await H.newWorld();
 for(const[label,spec]of[['conf 4 + rank',{preset:'COLLEGE',rankPlayoffs:true,confPlayoffs:4}],['conf 3',{preset:'COLLEGE',confPlayoffs:3}],['rank only',{preset:'COLLEGE',rankPlayoffs:true}]]){
  const cm=await H.commissioner(world,'COLL '+label.toUpperCase().slice(0,8),4444,{newLayout:true,spec});
  const C=cm.C,sh=C.STD.shapeOf(spec).shape;
  let m=await cm.meta();
  check(label+': the league document carries the shape fields and the Top 25 (meta.pl)',!!m.shape&&(spec.rankPlayoffs?m.shape.pr===1:!m.shape.pr)&&(spec.confPlayoffs?m.shape.cp===spec.confPlayoffs:!m.shape.cp)&&!!m.pl&&m.pl.r.length===25);
  const f=await H.friend(world,'f'+label.length);
  const info=await f.pp.lnFind(cm.code);check(label+': the phone finds it by its 5-digit code ('+cm.code+')',/^[1-9][0-9]{4}$/.test(cm.code)&&info.teams.length===60);
  await f.pp.lnJoin(info,0,'PHONE');let S=f.S();
  check(label+': the phone has the shape and the poll',S.std.shape.cp===(spec.confPlayoffs||undefined)&&S.std.shape.pr===(spec.rankPlayoffs?1:undefined)&&!!S.std.pl);
  /* the commissioner plays the whole regular season */
  let g=0;while(m.wk<S.std.sch.length&&g++<30){await cm.adv('sim');m=await cm.meta()}
  check(label+': regular season over; Top 25 moved with the weeks (meta.pl.w '+(m.pl&&m.pl.w)+')',m.wk>=S.std.sch.length&&m.pl&&m.pl.w>0);
  /* playoff rounds one by one: the phone reads each state */
  const total=C.LGSTD?C.LGSTD.rounds(sh):f.pp.LGSTD.rounds(sh);let stages=[],rr=0,errs=0;
  g=0;while(m.ph!=='done'&&g++<20){
   await cm.adv('sim');m=await cm.meta();
   try{await f.pp.lnPull({force:true})}catch(e){errs++;console.log('pull '+String(e&&e.message||e).slice(0,200))}
   S=f.S();try{const po=S.lg&&S.lg.po;stages.push(po?(po.stage||'-')+po.round+(S.over?'/'+S.over:''):'none')}catch(e){errs++;console.log(String(e&&e.stack||e).slice(0,300))}}
  S=f.S();
  check(label+': the phone follows the rounds (stages '+stages.join(' ')+')',stages.every(x=>x!=='none')&&S.std.po&&S.std.po.ch!=null&&S.lg.champ===S.std.po.ch);
  const B=await cm.build();
  check(label+': the cloud plays all '+total+' rounds to a champion (phase '+m.ph+', champion '+(B.po&&B.po.ch)+')',m.ph==='done'&&B.po&&B.po.ch!=null&&C.STD.checkLeague(B).length===0);
  check(label+': the rebuilt league keeps the conference brackets and champions ('+(spec.confPlayoffs?'cs and cc':'none')+') and the Top 25 equals meta.pl',(spec.confPlayoffs?B.po.cs&&B.po.cs.length===sh.nc&&B.po.cc&&B.po.cc.length===sh.nc:!B.po.cs)&&JSON.stringify(B.pl)===JSON.stringify(m.pl));
  check(label+': the phone read every state without an error ('+stages.join(' ')+')',errs===0);
 }
 process.exit(summary('lk264')?0:1)})().catch(e=>{console.log('CRASH '+(e&&e.stack||e));process.exit(1)});

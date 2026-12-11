/* v2.54 CLOUD PARITY (P2): the round trip made by the PHONE's own code. Standard leagues with everything on (NFL and COLLEGE; personalities, injuries NORMAL, renamed teams, conference and division,
   wardrobes with sleeves and an own uniform, a custom playbook, relief off, credits spent) are created in an account league by the phone (acCreate), played to the end of a season and through the offseason by the
   commissioner's phone (lnAdv), and a SECOND device (another jsdom game, same Google account) enters and pulls: its league record equals the first one's, field for field.
   HQ's lg-cloud 1.1 and HQ's own fake Firestore with the hq09 rules (they refuse what the rules refuse) are the cloud. Run: sh lkrun.sh v254.js */
const H=require('./lk/lkh.js'),{check,summary,sleep,GOOGLE_A}=H;
const sortKeys=x=>Array.isArray(x)?x.map(sortKeys):(x&&typeof x==='object'?Object.fromEntries(Object.keys(x).sort().map(k=>[k,sortKeys(x[k])])):x);
const jj=x=>JSON.stringify(sortKeys(JSON.parse(JSON.stringify(x===undefined?null:x))));
function firstDiff(a,b,p=''){if(jj(a)===jj(b))return null;if(a&&b&&typeof a==='object'&&typeof b==='object'){for(const k of new Set([...Object.keys(a),...Object.keys(b)])){const d=firstDiff(a[k],b[k],p+'/'+k);if(d)return d}}return p+': '+jj(a).slice(0,70)+' vs '+jj(b).slice(0,70)}
async function device(world,label){
 const env=H.make({index:process.env.PP_INDEX||undefined}),pp=env.pp,sdk=world.F.makeSdk(world.store,{google:GOOGLE_A});sdk.setGoogleUser(GOOGLE_A);await sdk.F.signInWithPopup();
 const app=sdk.A.initializeApp({},label),db=sdk.X.getFirestore(app),ad=pp.LNC.makeSdkAdapter(sdk.X,db),uid=sdk.currentUser().uid;
 pp.LN.test={ad:ad,uid:uid,email:GOOGLE_A.email};return{env,pp,ad,uid,label}}
const OWN=(n,c)=>({helmet:{shell:c,stripe:'#ffffff',mask:'#cfd3dc',logo:'#ffffff',n,o:1},jersey:{main:c,trim:'#ffd400',number:'#ffffff',sleeve:'#ffd400',n,o:1},pants:{main:c,stripe:'#ffd400',n,o:1},socks:{main:c,stripe:'#ffffff',n,o:1}});
(async()=>{
 for(const[name,spec]of[['NFL LEAGUE','NFL'],['COLLEGE LEAGUE','COLLEGE']]){
  console.log('\n== '+name);
  const world=await H.newWorld();world.store.rules='hq09';
  const A=await device(world,'A'),pp=A.pp,me=2;
  /* the league as a person makes it on the phone */
  const L=pp.stdDraft(name,spec),std=L._std;
  L.teams.forEach((t,i)=>{if(i%3===1)t.name=('REN '+i+' '+t.name).slice(0,15)});
  L.conf[0]='EAST STARS';if(L.div.length)L.div[0]='UPPER';
  for(const k of[me,5]){const t=L.teams[k],wd=pp.czWd(t);wd.jersey[0].sleeve='#ffd400';wd.sel.jersey=1;
   if(k===me){const o=OWN('THROWBACK','#223a5e');for(const part of['helmet','jersey','pants','socks'])wd[part].push(o[part]);wd.sel.jersey=wd.jersey.length-1;wd.sel.helmet=wd.helmet.length-1}}
  pp.styGive(std.teams);pp.STD.setInjuries(std,'NORMAL');
  const s0=await pp.acCreate(L,me);
  const S=()=>pp.S(),lg=S().lnk.lg,code=S().lnk.code,P=pp.LNC.PATH;
  const meta0=(await A.ad.get(P.meta(lg))).data;
  check(name+': the league document carries the injury setting, the renamed conference and every team\'s personality and wardrobe',meta0.inj==='NORMAL'&&Object.keys(meta0.ts||{}).length>=std.teams.length-1&&Object.values(meta0.ts).filter(t=>t.sty).length>=std.teams.length-2&&!!meta0.ts['5'].lo&&meta0.ts['5'].lo.wd.jersey.some(j=>j.sleeve)&&Object.values(meta0.ts).some(t=>/^REN /.test(t.nm)),Object.keys(meta0.ts||{}).length);
  check(name+': a second look at the stored shape: renamed conference and division are in the cloud',jj(meta0.shape&&meta0.shape.cn?meta0.shape.cn:meta0.cx&&meta0.cx.cn).includes('EAST STARS'));
  /* the playbook, options, upgrades (credits spent) */
  const pl=pp.pbList();pl[0].name='MY DEEP ONE';S().plays=pl;
  pp.stdSetRelief(false);
  const bought=[pp.stdBuy('up','rb',1),pp.stdBuy('up','ol',1),pp.stdBuy('up','def',1)];
  await pp.lnFlush({force:true});
  const td0=(await A.ad.get(P.team(lg,me))).data;
  check(name+': MY team document holds the extras: wardrobe with sleeves and my own uniform, options (v2.87: NO playbook), and the upgrades with their credits ('+bought.join()+')',!!td0.lo&&td0.lo.wd.jersey.some(j=>j.o)&&td0.lo.wd.jersey.some(j=>j.sleeve)&&td0.pb===undefined&&td0.stx&&td0.stx.relief===0&&Array.isArray(td0.up)&&td0.up.length>0&&bought.every(Boolean),JSON.stringify(td0.stx));
  check(name+': nothing else went up from this phone (no yp, pv before an offseason; no sound/camera/speed/slot/credit-counter fields)',!('yp' in td0)&&!('pv' in td0)&&Object.keys(td0).every(k=>['ro','cr','up','nm','lk','lo','pb','stx','bl','id','cf','dv','ow','ed','rc','sty','rtd'].includes(k)),Object.keys(td0).join());
  /* a second device, the same account */
  const B=await device(world,'B');const sB=await B.pp.lnEnter(lg,code,me,'CHIPPER',B.uid,B.ad);
  const SB=()=>B.pp.S();
  let d=firstDiff(S().std,SB().std);
  check(name+': WEEK 0: the second device\'s league equals the first one\'s, field for field'+(d?' ['+d+']':''),!d);
  check(name+': it also has my options (relief OFF) and the same wardrobe, and (v2.81) my playbook does NOT come with the league (it goes with the account)',SB().stx&&SB().stx.relief===0&&!B.pp.pbList().some(p=>p.name==='MY DEEP ONE')&&jj(SB().std.teams[me].lo)===jj(S().std.teams[me].lo)&&SB().std.teams.every((t,i)=>jj(t.sty)===jj(S().std.teams[i].sty)));
  /* the commissioner's phone advances; injuries are written on every advance */
  const nx=()=>pp.STD.nextGames(S().std);
  let n=0;while(S().std.wk<6&&nx().kind==='reg'&&n++<8)await pp.lnAdv('advsim');
  const mid=(await A.ad.get(P.meta(lg))).data;
  const hurtA=S().std.teams.reduce((a,t)=>a+t.ro.filter(q=>q.ou>0).length,0);
  check(name+': AFTER 6 WEEKS: week '+S().std.wk+', '+hurtA+' players out, and the stored list of who is out is in the league document ('+Object.keys(mid.hurt||{}).length+' teams)',S().std.wk===6&&hurtA>0&&mid.hurt&&Object.keys(mid.hurt).length>0,pp.LNA.msg);
  await B.pp.lnPull({force:true});d=firstDiff(S().std,SB().std);
  check(name+': the second device pulls week 6: equal, injuries included'+(d?' ['+d+']':''),!d&&SB().std.wk===6);
  /* a score the commissioner chose in HQ is used by the phone's advance (picks) and the phone's own week check */
  const mm=(await A.ad.get(P.meta(lg))).data,plan=pp.STD.nextGames(S().std),wkNo=pp.LNC.planWeekNo(plan);
  await pp.LNC.setPick(A.ad,lg,{uid:A.uid,expect:{season:mm.season,wk:mm.wk,ph:mm.ph,updatedAt:mm.updatedAt},wkNo:wkNo,gi:0,team:plan.pairs?plan.pairs[0][0]:S().std.sch[S().std.wk][0][0]});
  const m2=(await A.ad.get(P.meta(lg))).data;
  check(name+': a chosen score (USE THIS ONE) is kept in the league document and read by the phone\'s week check',Object.keys(m2.picks||{}).length===1&&Object.keys(pp.LNC.picksFromMeta(m2,m2.season,wkNo)).length===1);
  /* the season ends (playoffs included) */
  const nBefore=S().std.ssn;n=0;while(nx().kind!=='done'&&n++<40)await pp.lnAdv('advsim');
  check(name+': SEASON OVER: the champion is decided and the stored picks are dropped',nx().kind==='done'&&S().std.po&&S().std.po.ch!=null&&!(await A.ad.get(P.meta(lg))).data.picks,pp.LNA.msg);
  await B.pp.lnPull({force:true});d=firstDiff(S().std,SB().std);
  check(name+': the second device pulls the season: equal'+(d?' ['+d+']':''),!d);
  /* the offseason: the commissioner's phone writes YOUR PLAYERS into my team document */
  const pre=JSON.parse(JSON.stringify(S().std.teams[me])),snap=pp.stdSnap(pre);
  await pp.lnAdv('adv');
  check(name+': the offseason ran: season '+S().std.ssn,S().std.ssn===nBefore+1&&S().lnk.lastMeta.season===nBefore+1,pp.LNA.msg);
  const td1=(await A.ad.get(P.team(lg,me))).data;
  const fake={std:S().std,stm:me};pp.stdYourSet(fake,snap,nBefore);
  check(name+': YOUR PLAYERS is in my team document, equals what the phone itself works out (better, worse, retired, rookies, last overalls), and my playbook and options stayed',!!td1.yp&&jj(pp.LNC.decYp(td1.yp))===jj(fake.yp)&&jj(td1.pv)===jj(fake.pv)&&td1.pb===undefined&&td1.stx&&td1.stx.relief===0,firstDiff(fake.yp,pp.LNC.decYp(td1.yp||{})));
  check(name+': the phone shows what the document holds',jj(S().yp)===jj(fake.yp)&&jj(S().pv)===jj(fake.pv)&&fake.yp.up.length+fake.yp.dn.length+fake.yp.rk.length>0);
  await B.pp.lnPull({force:true});d=firstDiff(S().std,SB().std);
  check(name+': the second device pulls season 2: equal'+(d?' ['+d+']':''),!d&&jj(SB().yp)===jj(S().yp)&&jj(SB().pv)===jj(S().pv));
  /* a third device that never saw the league: one tap on it in MY LEAGUES */
  const C=await device(world,'C');await C.pp.lnEnter(lg,code,me,'CHIPPER',C.uid,C.ad);const SC=()=>C.pp.S();
  d=firstDiff(S().std,SC().std);
  check(name+': a THIRD device that enters now gets the same league, field for field'+(d?' ['+d+']':''),!d&&jj(SC().yp)===jj(S().yp)&&SC().stx&&SC().stx.relief===0&&!C.pp.pbList().some(p=>p.name==='MY DEEP ONE'));
  const sz=JSON.stringify((await A.ad.get(P.meta(lg))).data).length;
  check(name+': the league document is '+Math.round(sz/1024)+' KB (limit 1 MiB)',sz<900000);
  check(name+': no page error on any device',A.env.errs.length===0&&B.env.errs.length===0&&C.env.errs.length===0,[...A.env.errs,...B.env.errs,...C.env.errs].slice(0,2).join(' | ').slice(0,200));
 }
 process.exit(summary('v2.54 cloud round trip (phone code, lg-cloud 1.1)')?0:1)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});

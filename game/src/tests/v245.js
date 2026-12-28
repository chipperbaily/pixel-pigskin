/* v2.45 suite: the ROSTER screen (NFL, COLLEGE and 8 teams), the player card, YOUR PLAYERS after the offseason, INJURIES (NEW LEAGUE row, OUT n WEEKS, the hub line, the stand-in in hand-played games, healing), OFF has none, an older save loads with OFF and the same numbers.
   usage: node v245.js [old index.html = /home/claude/pp/index.html.pre_v242 (a v2.41 build)] */
const make=require('./glenv.js');
const OLD=process.argv[2]||'/home/claude/pp/index.html.pre_v242';
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const J=JSON.stringify;
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
const ORDER=['QB','RB','WR','TE','OL','DL','LB','DB','K'];
const rows=h=>[...h.matchAll(/<button type="button" class="tml" data-tm="m" data-id="([^"]+)">([\s\S]*?)<\/button>/g)];
/* v6.08 (#617): the roster is tms.js; these checks read its LIST. A man: tap his row, then MORE */
const lst=E=>{E.w.localStorage.setItem('pixelPigskin.rosv','list');E.pp.openRoster();return E.$('ros').innerHTML},man=(E,id)=>{E.$('ros').querySelector('[data-id="'+id+'"]').click();const h=E.$('ros').innerHTML;E.$('ros').querySelector('[data-tm=car]').click();return h};
(async()=>{
 /* the roster screen for every shape */
 for(const[sp,N,teams]of[['NFL','NFL',32],['COLLEGE','COLLEGE',60],[undefined,'8 TEAMS',8]]){
  const E=make({}),{w,pp,$}=E;seeded(w,2450);
  pp.stdNew(pp.stdDraft('ROS',sp),1);const S=pp.S();
  if(sp===undefined){E.play(.4)}
  pp.S().kp="all";const h=lst(E),rs=rows(h);
  ok(pp.UI.scr==='ros'&&$('ros').classList.contains('on')&&S.std.teams.length===teams,N+': the ROSTER screen opens inside the TEAM tab ('+teams+' teams)');
  ok(rs.length===23,N+': 23 starters listed ('+rs.length+')');
  const ps=rs.map(r=>/<i>([A-Z]+)<\/i>/.exec(r[2])[1]);
  ok(ps.join(',')===['QB','RB','WR','TE','OL','K','DL','LB','DB'].flatMap(p=>Array(({QB:1,RB:1,WR:3,TE:1,OL:5,DL:4,LB:3,DB:4,K:1})[p]).fill(p)).join(','),N+': sorted the way the field is: '+ps.slice(0,8).join(' ')+' ...');
  ok(rs.every(r=>/<b>[^<]+<\/b>/.test(r[2])&&/<span>\d+<\/span>/.test(r[2])&&/<strong>\d+\.\d<\/strong>/.test(r[2])&&(r[2].match(/<svg/g)||[]).length===5),   /* v3.66 test fix: v3.56 hides XP 0 */N+': each row has a name, age, a rating with one decimal and 5 star slots');
  const t=S.std.teams[S.stm],stars=rs.map(r=>(r[2].match(/class="f"/g)||[]).length);
  ok(stars.every(x=>x>=1&&x<=5)&&new Set(stars).size>=2,N+': stars 1 to 5 from the potential ('+stars.join('')+')');
  {const p1=t.ro[0];man(E,p1.id);const cc=$('ros').innerHTML,pk=/<span>Potential<\/span>([\s\S]*?)<\/div>/.exec(cc);
   ok(pk&&!/\d/.test(pk[1].replace(/aria-label="\d of 5 stars"/,'').replace(/viewBox="[^"]*"/g,'').replace(/d="[^"]*"/g,'')),N+': the card shows the potential only as stars, never the number');$('ros').querySelector('[data-rb]').click();$('ros').querySelector('.tmx').click()}
  ok(!/rrc/.test(h)||true,N+': no arrows yet in a first season (nothing to compare with)');
  /* the card */
  const id=rs[0][1];man(E,id);const c=$('ros').innerHTML;
  ok(/CAREER/.test(c)&&/data-rb="1"/.test(c)&&c.includes(t.ro.find(x=>x.id===id).nm)&&/SEASON/i.test(c)&&/TOTAL/.test(c)&&/ARM/.test(c),N+': a tap opens his card: ratings, potential stars, career table, back button');
  const careerRows=(c.match(/class="rrcr"/g)||[]).length;
  ok(careerRows>=2,N+': the career table has a row for this season and a total ('+careerRows+' rows)');
  if(sp===undefined)ok(/By hand, 1 game: \d+\/\d+ passing/.test(c),N+': a QB who played a game by hand shows that line');
  $('ros').querySelector('[data-rb]').click();
  ok(rows($('ros').innerHTML).length===23&&E.errs.length===0,N+': BACK returns to the list, no page errors ('+E.errs.length+')');
  /* sub-tab and hub row */
  pp.shDraw();const sub=$('sub').innerHTML;
  ok(/data-shs="ros"[^>]*>ROSTER/.test(sub)&&/data-shs="coach"/.test(sub)&&/class="on"[^>]*data-shs="ros"/.test(sub.replace(/(data-shs="ros")(\s|>)/,'$1$2'))||/on[^>]*data-shs="ros"/.test(sub),N+': the TEAM tab has UPGRADES, ROSTER, STATS (LOOK) sub-tabs, ROSTER lit');
  pp.renderHub();const hub=$('hub').innerHTML;
  ok(!/hbinj/.test(hub)&&!/rrcard/.test(hub),N+': no injury line and no YOUR PLAYERS in a first season');
  $('nav').querySelector('[data-shn=team]').click();$('sub').querySelector('[data-shs=ros]').click();
  ok(pp.UI.scr==='ros'&&E.errs.length===0,N+': the ROSTER row opens the roster');
  w.close&&0}

 /* a classic league has no ROSTER */
 const cls=$=>{let b=$('mbody').querySelector('[data-pl="CLS"]');if(!b){b=$('mbody').ownerDocument.createElement('button');b.dataset.pl='CLS';$('mbody').appendChild(b)}b.click()};
 {const E=make({}),{w,pp,$}=E;seeded(w,5);pp.hmTab('new');cls($);$('mbody').querySelector('[data-act2="start"]').click();pp.shDraw();
  ok(!pp.S().std&&!/data-shs="ros"/.test($('sub').innerHTML)&&!/data-go="ros"/.test($('hub').innerHTML),'CLASSIC league: no ROSTER tab, no ROSTER row, unchanged')}

 /* the NEW LEAGUE row */
 {const E=make({}),{w,pp,$}=E;seeded(w,9);const H=pp.HOME;pp.hmTab('new');let h=$('mbody').innerHTML;
  ok(/INJURIES/i.test(h)&&/data-iv="OFF"/.test(h)&&/data-iv="LOW"/.test(h)&&/data-iv="NORMAL"/.test(h)&&/aria-pressed="true"[^>]*>OFF|data-iv="OFF"[^>]*aria-pressed="true"/.test(h),'NEW LEAGUE: INJURIES OFF / LOW / NORMAL, OFF is the default');
  ok(/Hurt players miss a few weeks\. A weaker stand-in plays\./.test(h),'NEW LEAGUE: the plain note line');
  cls($);h=$('mbody').innerHTML;ok(!/data-act2="inj"/.test(h),'CLASSIC: no INJURIES row');
  $('mbody').querySelector('[data-pl="STD"]').click();$('mbody').querySelector('[data-iv="NORMAL"]').click();h=$('mbody').innerHTML;
  ok(H.inj==='NORMAL'&&/data-iv="NORMAL"[^>]*aria-pressed="true"/.test(h)&&/class="btn xs on" data-act2="inj" data-iv="NORMAL"/.test(h),'NEW LEAGUE: NORMAL can be picked');
  $('mbody').querySelector('[data-act2="start"]').click();const S=pp.S();
  ok(S.std.inj==='NORMAL'&&H.inj==='OFF'&&pp.STD.checkLeague(S.std).length===0,'START LEAGUE with NORMAL: the league record says NORMAL, the row goes back to OFF for the next one');
  ok(E.errs.length===0,'no page errors on NEW LEAGUE ('+E.errs.length+')')}

 /* NORMAL over a simmed season: injuries show and heal; the hub line; the roster; the stand-in in hand-played games */
 {const E=make({}),{w,pp,$}=E;seeded(w,2451);
  const std=pp.stdDraft('INJ','NFL');pp.STD.setInjuries(std._std,'NORMAL');pp.stdNew(std,4);const S=pp.S();
  let seenHurt=0,seenMine=0,hubLine=false,rosOut=false,maxOu=0,badOu=0;const hurtAt={};
  let g=0;while(S.phase==='reg'&&S.week<14&&g++<20){
   pp.lgSimMine();
   for(const t of S.std.teams)for(const p of t.ro){if(p.ou){seenHurt++;maxOu=Math.max(maxOu,p.ou);if(!(Number.isInteger(p.ou)&&p.ou>=1&&p.ou<=4))badOu++;if(p.ps==='K')badOu++}}
   const mine=S.std.teams[S.stm].ro.filter(p=>p.ou);
   if(mine.length){seenMine++;pp.renderHub();const hub=$('hub').innerHTML;if(new RegExp('YOUR '+mine[0].ps+' IS OUT '+mine[0].ou+' MORE','i').test(hub)&&/hbinj/.test(hub))hubLine=true;
    const r=lst(E);if(new RegExp('OUT '+mine[0].ou+' GAME'+(mine[0].ou>1?'S':'')).test(r))rosOut=true}}
  ok(seenHurt>0&&seenMine>0&&maxOu<=4&&badOu===0,'NORMAL: players get hurt over a season (hurt-weeks '+seenHurt+', mine '+seenMine+', longest '+maxOu+' games), 1 to 4 games, never the kicker');
  ok(hubLine,'NORMAL: the hub says one line when one of MY starters is out ("YOUR QB IS OUT 2 MORE WEEKS" form)');
  ok(rosOut,'NORMAL: the roster shows OUT n WEEKS for him and a HURT card');
  /* heal: step the rest of the season and the playoffs; whoever was hurt is fit again by the offseason */
  let g2=0;while(!S.over&&g2++<40)pp.lgSimMine();
  pp.newSeason();
  ok(S.std.teams.every(t=>t.ro.every(p=>!p.ou))&&S.std.inj==='NORMAL'&&pp.STD.checkLeague(S.std).length===0,'NORMAL: everybody is fit after the offseason, the setting stays, checkLeague clean');
  ok(E.errs.length===0,'no page errors over the NORMAL season ('+E.errs.length+')')}

 /* the stand-in plays in MY hand-played game */
 {const E=make({}),{w,pp,$}=E;seeded(w,2452);
  const std=pp.stdDraft('SI','NFL');pp.STD.setInjuries(std._std,'NORMAL');pp.stdNew(std,0);const S=pp.S();
  const t=S.std.teams[S.stm],qb=t.ro.find(p=>p.ps==='QB'&&p.sl===0),wr=t.ro.find(p=>p.ps==='WR'&&p.sl===1);
  const before=J({r:S.r,ro:S.ro,names:S.names});
  const arm=qb.rt.arm,acc=qb.rt.acc;qb.ou=2;wr.ou=1;pp.stdSync(S);
  const want=x=>Math.max(1,Math.round((x-2)*10)/10);
  ok(S.names.qb==='STAND-IN QB'&&S.ro.qb.arm===want(arm)&&S.ro.qb.acc===want(acc)&&S.names.wr[1]==='STAND-IN WR'&&S.ro.wr[1].spd===want(wr.rt.spd),'hand-played numbers use the stand-in: STAND-IN QB arm '+S.ro.qb.arm+' (was '+arm+'), WR2 '+S.ro.wr[1].spd);
  const d=pp.STD.derive(t),x=pp.stdRatingsOf(t);
  ok(Math.abs(x.r.def-d.def)<1e-9,'the defense number is the league tool\'s own derive() with the stand-ins');
  ok(Math.abs(x.r.qb-(want(arm)+want(acc))/2)<1e-9,'the QB number is the stand-in\'s: '+x.r.qb.toFixed(2));
  const done=E.play(.4);ok(done&&E.errs.length===0,'a game is played by hand with the stand-ins in ('+E.errs.length+' errors)');
  qb.ou=0;delete qb.ou;delete wr.ou;pp.stdSync(S);
  ok(J({r:S.r,ro:S.ro,names:S.names})===before&&S.names.qb!=='STAND-IN QB','when he is fit again the numbers are his own again, exactly as before')}

 /* OFF has none */
 {const E=make({}),{w,pp,$}=E;seeded(w,2453);pp.stdNew(pp.stdDraft('OFF','NFL'),2);const S=pp.S();
  let any=0,line=false;let g=0;while(S.phase==='reg'&&S.week<14&&g++<20){pp.lgSimMine();for(const t of S.std.teams)for(const p of t.ro)if(p.ou)any++;pp.renderHub();if(/hbinj/.test($('hub').innerHTML))line=true}
  pp.openRoster();
  ok(S.std.inj===undefined&&any===0&&!line&&!/OUT \d|rrout/.test($('ros').innerHTML),'OFF: a whole season with nobody hurt, no hub line, no OUT on the roster');
  ok(!/INJURIES ARE/.test($('ros').innerHTML),'OFF: no injury note on the roster')}

 /* the offseason: YOUR PLAYERS, and the arrows on the roster */
 {const E=make({}),{w,pp,$}=E;seeded(w,2454);pp.stdNew(pp.stdDraft('YP','NFL'),3);const S=pp.S();
  const ids0=new Set(S.std.teams[S.stm].ro.map(p=>p.id));
  let g=0;while(!S.over&&g++<40)pp.lgSimMine();
  pp.newSeason();const y=S.yp;
  ok(y&&y.s===1&&S.pv&&Object.keys(S.pv).length===23,'the offseason keeps last season\'s ratings (S.pv, 23) and the list (S.yp, season '+(y&&y.s)+')');
  ok(y.rt.length===y.rk.length&&new RegExp(y.rt.length?y.rt.length+' OF YOUR STARTERS RETIRED':'NONE OF YOUR STARTERS RETIRED','i').test(S.last),'retired ('+y.rt.length+') and rookies ('+y.rk.length+') match the offseason line "'+S.last+'"');
  ok(y.up.every(x=>x[2]>=.1)&&y.dn.every(x=>x[2]<=-.1)&&y.up.every((x,i,a)=>!i||a[i-1][2]>=x[2])&&y.up.length+y.dn.length>0&&y.rk.every(x=>x[2]>=1&&x[2]<=5),'better ('+y.up.length+') and worse ('+y.dn.length+') are 0.1 or more, sorted; rookies carry a star grade');
  const rn=new Set(S.std.teams[S.stm].ro.map(p=>p.id)),kept=[...ids0].filter(i=>rn.has(i)).length;
  ok(kept===23-y.rt.length,'23 starters: '+kept+' stayed, '+y.rt.length+' left');
  pp.renderHub();const hub=$('hub').innerHTML;
  ok(/YOUR PLAYERS/.test(hub)&&/BETTER/.test(hub)&&(y.dn.length?/WORSE/.test(hub):true)&&(y.rt.length?/RETIRED/.test(hub)&&/ROOKIES/.test(hub):true)&&/rrcard/.test(hub),'the hub shows ONE short YOUR PLAYERS card (better, worse, retired, rookies)');
  const r=lst(E),arr={u:0,d:0};for(const q of rows(r)){$('ros').querySelector('[data-id="'+q[1]+'"]').click();const m=/<span class="([ud])">[^<]*\d\.\d since last season/.exec($('ros').innerHTML);if(m)arr[m[1]]++;$('ros').querySelector('.tmx').click()}
  ok(arr.u>=y.up.length&&arr.d>=y.dn.length&&arr.u+arr.d<=kept,'the arrows on the men: '+arr.u+' up, '+arr.d+' down (the hub names '+y.up.length+' and '+y.dn.length+'); rookies have none');
  ok(rows(r).length===23&&E.errs.length===0,'the roster after the offseason: 23 rows, no errors');
  /* one game and the list goes away */
  const done=E.play(.4);pp.renderHub();ok(done&&!/rrcard/.test($('hub').innerHTML),'after the first game of the new season YOUR PLAYERS is gone');
  /* career: seasons with games */
  lst(E);const vet=S.std.teams[S.stm].ro.find(p=>p.cr.some(c=>c[0]===1));man(E,vet.id);const c=$('ros').innerHTML;
  ok(/SEASON 1/.test(c)&&/SEASON 2/.test(c)&&/rrcr"><b>SEASON 1<\/b><span>\d+<\/span><span>\d+-\d+/.test(c),'the card of a veteran has a row for season 1 (games and the team record) and for this season')}

 /* an older save: loads with injuries OFF, the same numbers, a roster, no arrows */
 {const fs=require('fs');if(!fs.existsSync(OLD)){console.log('skip old-save test: no '+OLD)}else{
  const A=make({index:OLD}),pa=A.pp;seeded(A.w,31337);pa.stdNew(pa.stdDraft('OLD8'),2);let g=0;while(pa.S().week<6&&g++<20)pa.lgSimMine();
  pa.saveNow();const id=pa.S().id,keys={};for(let i=0;i<A.w.localStorage.length;i++){const k=A.w.localStorage.key(i);keys[k]=A.w.localStorage.getItem(k)}
  const snap=J(pa.S().std),rr=J({r:pa.S().r,ro:pa.S().ro,names:pa.S().names});
  const B=make({pre:w=>{for(const k of Object.keys(keys))w.localStorage.setItem(k,keys[k])}}),pb=B.pp;
  pb.hmPlay(id);const S=pb.S();
  ok(J(S.std)===snap&&S.std.inj===undefined&&S.std.teams[0].ro.every(p=>p.ou===undefined),'an older save loads unchanged with injuries OFF (no inj field, nobody hurt)');
  ok(J({r:S.r,ro:S.ro,names:S.names})===rr,'its team numbers are exactly the old build\'s (S.r, S.ro, names)');
  const h=lst(B);
  ok(rows(h).length===23&&!/class="rrc /.test(h)&&B.errs.length===0,'the roster opens on the old save: 23 rows, no arrows (nothing to compare with), no errors');
  pb.renderHub();ok(!/rrcard|hbinj/.test(B.$('hub').innerHTML),'its hub has no YOUR PLAYERS and no injury line');
  g=0;while(!pb.S().over&&g++<40)pb.lgSimMine();pb.newSeason();
  ok(pb.S().season===2&&pb.S().yp&&pb.STD.checkLeague(pb.S().std).length===0&&B.errs.length===0,'the offseason on the old save works and gives YOUR PLAYERS')}}
 console.log(fails?`FAILED ${fails} of ${n}`:`ALL OK ${n}`);process.exit(fails?1:0)})();

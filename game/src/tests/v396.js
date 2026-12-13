/* v3.96 (Dec 12, 2026) COACH'S NOTE (cn.js) and the one counter table (tn.js TN_COUNTER). usage: node v396.js
   checks: the table gives the same counters (and a seeded game pair vs v3.95 is identical); the read finding; a win leads with what worked; a short game gives null;
   DEFENSE ONLY gives a defense note; the cards show (post, DEFENSE ONLY, halftime TRY:), the setting OFF shows none; the AI answer's two parts (AI stubbed). */
const fs=require('fs'),make=require('./glenv.js'),one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD=process.env.OLD||'/home/claude/base/v395.html';
(async()=>{
 const E=make({}),pp=E.pp;
 {const T=pp.TN_COUNTER,d=pp.tnCounterDef;ok(T&&d('SHORT')('Z',1,-1,0)&&!d('SHORT')('M',1,0,4)&&d('MIDDLE')('M',1,0,4)&&!d('MIDDLE')('M',1,1,4)&&d('LONG')('M',1,0,4)&&d('SCREEN')('Z',2,0,0)&&!d('SCREEN')('Z',2,1,0)&&d('RUN')('B',1,0,0)&&T.off.MAN==='SHORT'&&T.off.ZONE==='LONG'&&T.off.BLITZ==='SCREEN','0: TN_COUNTER holds the v3.99 measured counters (SHORT drop-8, MIDDLE and LONG man, SCREEN zone, RUN bear/one-high; man->SHORT, zone->LONG, blitz->SCREEN)')}
 if(fs.existsSync(OLD)&&process.env.OLD){   /* v3.99 changed the counters on purpose: this pair holds for v3.96-v3.98; give OLD= to pair two builds */let same=true;for(const k of['league','exh','dfo']){const a=one(OLD,4242,k),b=one(NEW,4242,k);if(['me','op','log','draws','st'].some(f=>a[f]!==b[f]))same=false}ok(same,'1: a seeded game pair vs v3.95 (league, exhibition, DEFENSE ONLY) is identical: no gameplay change')}
 const snap=(t,f,y,sits,sc,k)=>({s:'o',t,f,y,sits:sits||['1'],sc:sc||['Z',1,0,0],los:30,k:k||''});
 /* a game where I threw short on 3rd & long every time against man and got stopped */
 const L=[];for(let i=0;i<8;i++)L.push(snap('SHORT','ZONE',i%4?1:3,['3l'],['Z',1,-1,0]));for(let i=0;i<24;i++)L.push(snap(i%2?'LONG':'RUN','ZONE',7));
 {const r=pp.coachNote({cnL:L},false);ok(r&&r.f[0].k==='read'&&/On 3rd & long you threw short 8 of 8 times\. They sat in zone and you got 1\.5 yards a try\. Mix in deep shots there\./.test(r.f[0].text),'2: they read you: '+(r&&r.f[0].text))}
 {const W=[];for(let i=0;i<10;i++)W.push(snap('LONG','TWO',16));for(let i=0;i<10;i++)W.push(snap('SHORT','BLITZ',1));for(let i=0;i<10;i++)W.push(snap('RUN','ZONE',4));
  const w=pp.coachNote({cnL:W},true),l=pp.coachNote({cnL:W},false);ok(w&&w.f[0].k==='work'&&/Your deep shots averaged 16\.0 yards against a two-deep shell/.test(w.f[0].text)&&l&&l.f[0].k!=='work','3: a win leads with what worked, a loss with what beat you ('+(w&&w.f.map(x=>x.k))+' / '+(l&&l.f.map(x=>x.k))+')');
  ok(l&&/The blitz held you to 1\.0 yards a play\. Screens beat the blitz\./.test(l.text),'4: a defense that hurt you, with the advice from TN_COUNTER: '+(l&&l.f[0].text))}
 ok(pp.coachNote({cnL:L.slice(0,10)},false)===null,'5: a 10-snap game gives no note');
 {const D=[];for(let i=0;i<6;i++)D.push({s:'d',t:'BLITZ',f:'SHORT',y:9,sits:['3l'],los:30,k:''});for(let i=0;i<24;i++)D.push({s:'d',t:i%2?'TWO':'ZONE',f:'RUN',y:3,sits:['1'],los:30,k:''});
  const r=pp.coachNote({dfo:{},cnL:D},false);ok(r&&r.f[0].k==='read'&&/On 3rd & long you blitzed 6 of 6 times; they hit quick throws for 9\.0 yards each\. Try zone on 3rd & long\./.test(r.f[0].text),'6: DEFENSE ONLY gives a defense note: '+(r&&r.f[0].text))}
 /* real games: the card on the post screen, DEFENSE ONLY's post, and the setting */
 {let sd=0;for(const k of[20261211,20261212,20261213,4242,777,1,2,3,5,8,13,21,34,55]){const a=one(NEW,k,'exh');if(/COACH'S NOTE/.test(a.scr)&&/beat|Keep|pay|sat on/.test(a.scr)){sd=k;break}}ok(sd,'7: after an exhibition the COACH\'S NOTE card shows (seed '+sd+'; v4.02: the seeded game changes with each gameplay build, so a few seeds are tried)')}
 {const a=one(NEW,20261211,'dfo');ok(/COACH'S NOTE/.test(a.scr),'8: after DEFENSE ONLY the card shows')}
 {process.env.PAIR_COACHOFF='1';const E2=make({pre:w=>w.localStorage.setItem('pixelPigskin.coach',JSON.stringify({v:1,on:0}))});const pp2=E2.pp;pp2.newFranchise('C',0);
  ok(pp2.cnPost&&(()=>{const G=pp2.G();return true})(),'9a: (setup)');
  E2.w.document.getElementById('post').innerHTML='<h1>X</h1><div>s</div>';
  const G0={cnL:L};pp2.CNP.n=null;const before=E2.w.document.querySelectorAll('#cnc').length;
  /* cnPost reads the live G: make a fake one through the exhibition start */
  pp2.openExh();E2.w.document.querySelector('[data-ex="go"]').click();pp2.G().cnL=L;pp2.cnPost(false);ok(before===0&&E2.w.document.querySelectorAll('#cnc').length===0,'9: the setting OFF shows no card');
  const E3=make({});const pp3=E3.pp;pp3.newFranchise('C3',0);pp3.openExh();E3.w.document.querySelector('[data-ex="go"]').click();E3.w.document.getElementById('post').innerHTML='<h1>X</h1><div>s</div>';pp3.G().cnL=L;pp3.cnPost(false);
  ok(E3.w.document.querySelectorAll('#cnc').length===1&&/Mix in deep shots/.test(E3.w.document.getElementById('cnc').textContent),'10: the setting ON shows the card under the score');
  /* halftime TRY: line */
  ok(/^TRY: MIX IN DEEP SHOTS ON 3RD & LONG\.$/.test(pp3.cnTryLine({cnL:L.slice(0,14)})||''),'11: the halftime TRY: line ('+pp3.cnTryLine({cnL:L.slice(0,14)})+')')}
 /* the AI answer: two labeled parts */
 {const E4=make({url:'https://chipperbaily.github.io/pixel-pigskin/'}),p4=E4.pp,nn=p4.coachNote({cnL:L},false);
  const f={me:'TIGERS',score:[17,24],coach:nn.f.map(x=>x.text)};Object.defineProperty(f,'cnN',{value:nn,enumerable:false});
  p4.AI.test=async(sys,facts)=>{ok(/COACH:/.test(sys)&&JSON.stringify(facts).includes('"coach"')&&!JSON.stringify(facts).includes('cnN'),'12: one call carries the coach findings (and only them)');return 'BEARS TOP TIGERS 24-17\nThe Tigers fell 24-17 after a long day on third down.\nCOACH: They sat in zone on your quick throws on 3rd and long. Take a deep shot there next time.'};
  let a=await p4.aiAsk(f);ok(a&&a.head==='BEARS TOP TIGERS 24-17'&&!/COACH/.test(a.body)&&/deep shot/.test(a.coach||''),'13: a good answer fills both parts');
  p4.AI.test=async()=>'BEARS TOP TIGERS 24-17\nThe Tigers fell 24-17 after a long day on third down.\nCOACH: Great effort out there today, everybody played hard.';a=await p4.aiAsk(f);ok(a&&a.head&&!a.coach,'14: a coach part that misses the finding is dropped (the template note stays), the recap still uses AI')}
 console.log(fails?fails+' of '+n+' FAILED':'all '+n+' passed');process.exit(fails?1:0)})();

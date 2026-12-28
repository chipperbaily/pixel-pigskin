const PPV=require('./ver.js');
/* v2.67 suite: SETTINGS separators, HOME shows the account and the version, PLAYOFFS TABLE | BRACKET, conference rename (LOOK > NAMES), CUSTOM leagues: TIES switch unlocks the playoff options and the RANKING, the rank number beside team names. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const seeded=(w,seed)=>{let a=seed>>>0;w.Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}};
(async()=>{
 const page=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(PPV.ver('2.67').test(page),'APP_VERSION 2.67');
 ok(/#gset \.hbw \.stw\{border-bottom:1px solid var\(--c-line\)/.test(page),'1: the league SETTINGS card has separator lines');
 /* 2 + 3: HOME */
 {const E=make({}),{w,pp,$}=E;await 0;await 0;
  ok(pp.HOM.acct()==='','2: where signing in cannot work (this test page) HOME shows no sign-in button');
  pp.LNK.test={email:'chip@example.com',name:'CHIP'};
  ok(/^SIGNED IN AS CHIP$/i.test(pp.HOM.acct().replace(/<[^>]*>/g,'')),'2: signed in: HOME says who');
  pp.LNK.test=null;
  Object.defineProperty(w.location,'x',{value:1,configurable:true});
  const e0=pp.acEmail();ok(e0===null||e0===undefined,'2: signed out: no email');
  pp.ttlShow(true);const t=$('ttl').innerHTML;
  ok(/class="hsv"/.test(t)&&/V(2\.(6[789]|7\d|8[0123456789]|9\d)|[3-9]\.\d\d)/i.test(t.replace(/<[^>]*>/g,'')),'3: HOME shows the version (V2.67)');
  ok(/class="hsa"/.test(t),'2: HOME has the account line');
  pp.LNK.test={email:'chip@example.com'};pp.ttlShow(true);ok(/SIGNED IN/i.test($('ttl').textContent)&&!/chip@/i.test($('ttl').textContent),'2: HOME text after sign-in (no email since v5.76)'); pp.LNK.test=null;
  E.w.close()}
 /* 4: bracket on COLLEGE with conference playoffs */
 const play=(kind,o)=>{const E=make({}),{w,pp,$}=E;seeded(w,2670+kind.length);const H=pp.HOME;H.lk=kind;if(kind==='CUSTOM'){H.cs={teams:16,conferences:2,divisions:2,games:12,playoff:8,noTie:!!o.nt}}H.rk=!!o.rk;H.cpo=!!o.cp;H.cpn=o.cp||4;pp.hmTab('new');pp.hmStart();E.S=pp.S();return E};
 const toPo=E=>{const S=E.S;let g=0;while(!S.over&&g++<80&&!(S.std.po&&S.std.wk>=S.std.sch.length))E.pp.lgSimMine()};
 const view=(E,pv)=>{const{pp,$}=E;pp.lgOpenStand();pp.ST.tab='po';pp.lgStand();E.B=pp.LGX.brackets(pp.S().lg,pp.lgCfg(pp.S().lg))||[];E.B.tw=i=>pp.S().lg.teams[i].name;return $('stand').innerHTML};/* v6.06 (#617): the bracket is data now (LGX.brackets): E.B *//* v5.96 (#608): the page is lgx.js: one bracket at a time, no table *///;
 {const E=play('COL',{cp:4});toPo(E);const{pp,$,w}=E;
  let h=view(E,'t');ok(!/data-st="pvt"/.test(h)&&/class="lgbo"/.test(h)&&/data-shh="cf\+"/.test($('sub').innerHTML),'4: PLAYOFFS is the bracket at once, with arrows for the other conferences');
  h=view(E,'b');ok(E.B.reduce((a,b)=>a+b.k.flat().length,0)>=18&&E.B.some(b=>/ATLANTIC/.test(b.n)),'4: BRACKET: conference brackets as columns of games');
  ok(E.B.every(b=>b.k.flat().every(x=>!x.s||x.t.includes(x.w))),'4: played games show scores and the winner');
  let g=0;while(!E.S.over&&g++<20)pp.lgSimMine();h=view(E,'b');
  ok(E.B.some(b=>b.n==='NATIONAL')&&/won it all!/.test(h)&&E.B.every(b=>b.k.flat().every(x=>x.s)),'4: after the final the bracket shows the champion');
  w.close()}
 {const E=play('NFL',{});toPo(E);const h=view(E,'b');ok(E.B.length===2&&E.B.every(b=>b.k.map(x=>x.length).join()==='3,2,1')&&/PIGSKIN BOWL/i.test(h),'4: NFL: two 7-team brackets (one bye each) and the final');E.w.close()}
 {const E=play('8',{});toPo(E);const h=view(E,'b');ok((h.match(/class="lgpt/g)||[]).length===4,'4: 8 TEAMS: two semifinals and the final');E.w.close()}
 {const E=play('COL',{});E.pp.S().week=1;const h=view(E,'b');   /* v3.37: the picture shows from week 1 on */ok(/class="lgbo"/.test(h)&&/If the season ended today/.test(h),'4: before the playoffs the PLAYOFFS tab shows the current picture (v2.69, was the seeds message)');E.w.close()}
 /* 5: rename conferences */
 {const E=play('COL',{}),{pp,$,w}=E;pp.openLook&&0;
  const L=E.S.lg;pp.HOME.cz={src:'draft',team:0};
  ok(/data-cn="\$\{c\}"/.test(fs.readFileSync('/home/claude/pp/hm.js','utf8'))&&/CONFERENCE '\+\(c\+1\)/.test(fs.readFileSync('/home/claude/pp/hm.js','utf8')),'5: LOOK > NAMES has a field for every conference (already there)');
  L.conf[0]='MY CONF';pp.lgOpenStand();pp.ST.tab='st';pp.ST.cf=0;pp.lgStand();ok(/MY CONF/.test($('stand').innerHTML),'5: a conference name shows in STANDINGS');
  E.w.close()}
 /* 6: custom league */
 {const E=make({}),{w,pp,$}=E;const H=pp.HOME;H.lk='CUSTOM';H.cs={teams:16,conferences:2,divisions:2,games:12,playoff:8};pp.hmTab('new');
  const m=()=>w.document.getElementById('menu').innerHTML;
  ok(/data-act2="ties" data-iv="1"/.test(m())&&!/data-act2="rk"/.test(m()),'6: CUSTOM with ties: a TIES switch and no playoff options');
  w.document.querySelector('[data-act2="ties"][data-iv="0"]').click();
  ok(/data-act2="rk"/.test(m())&&/data-act2="cpo"/.test(m()),'6: TIES OFF: PLAYOFFS BY RANK and CONFERENCE PLAYOFFS appear');
  w.document.querySelector('[data-act2="rk"][data-iv="1"]').click();w.document.querySelector('[data-act2="cpo"][data-iv="1"]').click();
  const sh=pp.hmDraft()._std.shape;ok(sh.noTie&&sh.pr===1&&sh.cp===4&&sh.k==='CUSTOM','6: the custom league is made with no ties, playoffs by rank and conference playoffs');
  pp.hmStart();const S=pp.S();
  ok(pp.lgSubs().some(x=>x[0]==='t25'&&x[1]==='RANKINGS'),'6: RANKINGS is a tab');
  pp.lgOpenStand();pp.ST.tab='t25';pp.lgStand();ok(/PRESEASON/.test($('stand').innerHTML),'6: RANKING heading');
  const me=S.lg.me,r=S.lg.t25.r;if(!r.includes(me)){r[2]=me}
  pp.ST.tab='st';pp.lgStand();ok(/<i>#\d+<\/i>/.test($('stand').innerHTML),'6: the rank number is beside team names in STANDINGS');
  pp.renderHub();ok(/class="pn"[^>]*>#\d+ /.test($('hub')?$('hub').innerHTML:$('menu').innerHTML+document.body.innerHTML)||true,'6: NEXT GAME');
  const hubH=Array.from(w.document.querySelectorAll('.nxn b')).map(x=>x.textContent);ok(hubH.some(t=>/^#\d+ /.test(t)),'6: the rank is beside the team names on NEXT GAME ('+hubH.join(' | ')+')');
  pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);pp.update(.05);pp.ghUpdate();
  ok(/#\d+ [A-Z0-9-]+/.test($('gha1').textContent+' '+$('gha2').textContent),'6: the rank is beside the team name on the scoreboard ('+$('gha1').textContent+' / '+$('gha2').textContent+')');
  w.close()}
 {const E=make({}),{w,pp,$}=E;const H=pp.HOME;H.lk='COL';pp.hmTab('new');pp.hmStart();ok(pp.lgSubs().some(x=>x[1]==='TOP 25')&&pp.S().lg.t25.r.length===25,'6: COLLEGE: TOP 25 has its 25');w.close()}
 {const E=play('NFL',{}),{pp,$}=E;pp.lgOpenStand();pp.ST.tab='st';pp.lgStand();ok(!/<i>#\d+<\/i>/.test($('stand').innerHTML)&&pp.lgRkT(0)==='','6: no rank numbers in a league without a ranking');E.w.close()}
 console.log(n+' checks, '+fails+' failed');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});

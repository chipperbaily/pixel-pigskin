/* v6.76, LEAGUE LOOP round 5: "The biggest win" at the season's end is the biggest one of the season, also when that game was skipped. The page itself in jsdom: node v676lgp.js. covers 'ai.js' */
const path=require('path'),make=require('./glenv.js');let n=0,bad=0;const ok=(t,c,d)=>{n++;if(!c)bad++;console.log((c?'  ok   ':'  FAIL ')+t+(c?'':'  '+d))};
(async()=>{const E=make({index:path.join(__dirname,'..','index.html')}),{w,pp,errs}=E;let a=7;w.Math.random=Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};await new Promise(r=>setTimeout(r,50));
 const H=pp.HOME,S=()=>pp.S();H.lk='8';H.pl='STD';pp.hmTab('new');pp.hmDraft();H.pick=2;pp.hmStart();let hand=0,other=0,wrong=0,none=0;
 for(let y=1;y<=4;y++){let g=0;while(!S().over&&g++<40){if(g===1&&y<4){S().qLen=60;pp.renderHub();E.play()}else pp.lgSimMine()}
  const me=S().stm;let b=0;for(const r of S().std.res)if(r.h===me||r.a===me)b=Math.max(b,r.h===me?r.sc[0]-r.sc[1]:r.sc[1]-r.sc[0]);
  const gl=(S().gl||[]).filter(r=>r[0]===S().season&&r[4]>r[5]);if(gl.length){hand++;if(Math.max(...gl.map(r=>r[4]-r[5]))<b)other++}
  pp.lgSeasonEnd();const m=/biggest win: (\d+)-(\d+)/.exec(S().rcs.x.body);if(!m){if(b>0)none++}else if(m[1]-m[2]!==b)wrong++;pp.newSeason()}
 console.log('seasons with a win by hand '+hand+', in '+other+' of them a skipped win was bigger');
 ok('the test has such a season',other>0,'');ok('the biggest win is named in every season with a win',!none,none+' without');ok('it is the biggest one',!wrong,wrong+' of 4 name a smaller one');ok('no errors',!errs.length,errs[0]);
 console.log('v676lgp: '+(n-bad)+' passed, '+bad+' failed');process.exit(bad?1:0)})();

/* v6.76, LEAGUE LOOP round 7: the game log never keeps a part of a season. Two games really played, the seasons between are copies of the first one. node v676lgg.js. covers 'gl.js' */
const path=require('path'),make=require('./glenv.js');let n=0,bad=0;const ok=(t,c,d)=>{n++;if(!c)bad++;console.log((c?'  ok   ':'  FAIL ')+t+(c?'':'  '+d))};
(async()=>{const E=make({index:path.join(__dirname,'..','index.html')}),{w,pp,errs}=E;let a=9;w.Math.random=Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};await new Promise(r=>setTimeout(r,50));
 const H=pp.HOME,S=()=>pp.S();H.lk='NFL';H.pl='STD';pp.hmTab('new');pp.hmDraft();H.pick=2;pp.hmStart();S().qLen=60;pp.renderHub();E.play();const one=S().gl[0].slice();ok('a real game is in the log',!!one,'');
 const per=s=>S().gl.filter(r=>r[0]===s).length,now=S().season;
 const fill=(seasons)=>{const L=[];for(let s=now-seasons;s<now;s++)for(let k=1;k<=17;k++){const r=one.slice();r[0]=s;r[1]=k;L.push(r)}S().gl=L};
 /* 4 full seasons (68 games) and the new one's first game */
 fill(3);const c3=S().gl.slice();S().gl=c3.concat(c3.slice(0,17).map(r=>{const q=r.slice();q[0]=now-4;return q})).sort((x,y)=>x[0]-y[0]||x[1]-y[1]);pp.renderHub();E.play();
 const left=[4,3,2,1].map(k=>per(now-k));ok('four full seasons and a new game: each season whole or gone',left.every(x=>x===0||x===17),left.join());ok('the new game is in it',per(now)>=1,'');
 ok('three seasons back is still there',left[1]===17,left.join());
 /* far over the limit */
 fill(12);pp.renderHub();E.play();const all=[...Array(12)].map((_,k)=>per(now-12+k));ok('twelve seasons: the oldest go whole',all.every(x=>x===0||x===17),all.join());ok('the log stays small',S().gl.length<=120&&per(now)>=1,S().gl.length);ok('no errors',!errs.length,errs[0]);
 console.log('v676lgg: '+(n-bad)+' passed, '+bad+' failed');process.exit(bad?1:0)})().catch(e=>{console.log(e.stack.slice(0,400));process.exit(1)});

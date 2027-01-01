/* LEAGUE LOOP, bundle 3: after a game played by hand the recap, GAME STATS and the player of the game name the men who played, also when somebody was hurt in it or is back for the next one. node v684nm.js. covers 'gl.js cg.js ai.js gst.js hl.js' */
const path=require('path'),make=require('./glenv.js');let n=0,bad=0;const ok=(t,c,d)=>{n++;if(!c)bad++;console.log((c?'  ok   ':'  FAIL ')+t+(c?'':'  '+d))};
(async()=>{const E=make({index:path.join(__dirname,'..','index.html')}),{w,pp,$,errs}=E;let a=5;w.Math.random=Math.random=()=>{a=(a+0x6D2B79F5)>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296};await new Promise(r=>setTimeout(r,50));
 const H=pp.HOME,S=()=>pp.S();let games=0,moved=0;const rec=[],gst=[],pog=[];
 for(let q=0;q<8&&moved<2;q++){H.lk='8';H.pl='FULL';H.inj='NORMAL';pp.hmTab('new');pp.hmDraft();H.pick=q%7;pp.hmStart();S().qLen=60;
 for(let k=0;k<14&&!S().over;k++){pp.renderHub();const N={qb:S().names.qb,all:[S().names.qb,S().names.rb,...S().names.wr,S().names.te,S().names.k]};if(!E.play())break;games++;if(S().names.qb!==N.qb)moved++;
  const c=($('rcpg')||{}).textContent||'';for(const m of c.matchAll(/\b([A-Z]\.(?:[A-Z]\.)? [A-Z][A-Za-z]+) (?:went|threw|ran|caught)/g))if(!N.all.includes(m[1].toUpperCase()))rec.push(m[1]+', the quarterback was '+N.qb);
  const m=$('post').textContent.match(/Player of the game: ([A-Z]\.(?:[A-Z]\.)? [A-Z]+)/);if(m&&!N.all.includes(m[1]))pog.push(m[1]);
  const r=pp.GST.now().rows.find(x=>x[0]==='Passing');if(r&&String(r[1]).toUpperCase()!==N.qb)gst.push(r[1]+', he was '+N.qb)}}
 console.log(games+' games, '+moved+' times another quarterback for the next one');ok('it happened',moved>0,'');ok('the recap names the men who played',!rec.length,rec.length+': '+rec[0]);ok('GAME STATS names the quarterback who played',!gst.length,gst.length+': '+gst[0]);ok('so does the player of the game',!pog.length,pog.join());ok('no errors',!errs.length,errs[0]);
 console.log('v684nm: '+(n-bad)+' passed, '+bad+' failed');process.exit(bad?1:0)})().catch(e=>{console.log(e.stack.slice(0,400));process.exit(1)});

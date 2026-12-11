/* ----- v3.72 CLARITY (logic only: no drawing, no page, no storage). The rating words, the credits table and the play descriptions' lookup. ----- */
/* RATING WORDS: a rating against the league's own teams (not fixed numbers). vals = every team's value (mine included). The best gets LEAGUE BEST; otherwise the distance from the league average picks one of 5 words. */
const RT_WORDS=['WEAK','BELOW AVERAGE','AVERAGE','ABOVE AVERAGE','TOP'];
function rtWord(v,vals){v=+v;const a=(vals||[]).map(Number).filter(x=>isFinite(x));if(!isFinite(v)||a.length<2)return'';
 const mx=Math.max(...a);if(v>=mx-1e-9)return'LEAGUE BEST';
 const avg=a.reduce((s,x)=>s+x,0)/a.length,d=v-avg;
 return d<=-0.6?RT_WORDS[0]:d<=-0.2?RT_WORDS[1]:d<0.2?RT_WORDS[2]:d<0.6?RT_WORDS[3]:RT_WORDS[4]}
/* CREDITS: the one table every credit award reads (the values are the ones the game has always paid). play = a game you play; sim = a SIM GAME. */
const CR_EARN={play:{win:4,big:1,bigBy:14,tie:3,loss:2},sim:{win:3,tie:2,loss:1},poWin:2,title:4,season:3,rival:2};
/* the credits of one game before the title, rivalry and milestone extras: {cr, parts:[[label,n],...]} */
function crGame(win,tie,po,how,margin){const t=how==='sim'?CR_EARN.sim:CR_EARN.play,parts=[];
 if(win){parts.push(['WIN',t.win]);if(t.big&&(margin|0)>=t.bigBy)parts.push(['WON BY '+t.bigBy+'+',t.big])}else if(tie)parts.push(['TIE',t.tie]);else parts.push(['LOSS',t.loss]);
 if(po&&win)parts.push(['PLAYOFF WIN',CR_EARN.poWin]);
 return{cr:parts.reduce((s,p)=>s+p[1],0),parts}}
/* the earn line on the UPGRADES screen, from the table */
function crEarnLine(){const p=CR_EARN.play,s=CR_EARN.sim;
 return`Win +${p.win} (+${p.big} more by ${p.bigBy}+) · tie +${p.tie} · loss +${p.loss} · playoff win +${CR_EARN.poWin} · title +${CR_EARN.title} · new season +${CR_EARN.season} · rivalry win +${CR_EARN.rival}. Sim games: win +${s.win} · tie +${s.tie} · loss +${s.loss}.`}
/* "+6 credits (win +4, won by 14+ +1, rivalry win +2)": the parts of the base plus whatever the result added (title, rivalry, milestones) */
function crWhy(total,base,extra){const parts=base.parts.slice();let rest=total-base.cr;
 for(const[l,n]of extra||[])if(n>0&&rest>=n){parts.push([l,n]);rest-=n}
 if(rest>0)parts.push(['MILESTONE',rest]);
 return parts.length>1?' ('+parts.map(([l,n])=>l.toLowerCase()+' +'+n).join(', ')+')':''}
/* PLAY DESCRIPTIONS: a library play (not edited) shows the library's line (pd.js NFLC ds); a play of my own shows only the line the player typed (ud) */
function playDs(p,lib,mine){if(!p)return'';if(!mine){const q=(lib||[]).find(x=>x.name===p.name);if(q&&q.ds)return q.ds}return typeof p.ud==='string'?p.ud.slice(0,40):''}

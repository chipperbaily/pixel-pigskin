/* ----- v3.89 GAME, PLAYOFF AND SEASON RECAPS: the facts and the template recap (owner, Dec 11; claude/pixel-pigskin-prompt-recaps.md). Logic only: no drawing, no page, no storage.
   gameFacts(x) and seasonFacts(x) take plain objects the screen code builds (rcpGameIn / rcpSeasonIn in ai.js) and return plain fact sheets (a few hundred words of data at most).
   templateRecap(f, r) and seasonRecap(f, r) write a headline and 2 to 4 sentences from a small set of patterns, about 3 wordings each; r() is a random 0..1 (the caller's draw).
   The same fact sheet is what the AI writer gets (ai.js), so it can only use these facts. ----- */
const RCP_MAX=800;
const rcpTitle=s=>String(s||'').toLowerCase().replace(/\b[a-z]/g,c=>c.toUpperCase());
/* x = {me:{name,w,l,t}, op:{name,w,l,t}, score:[me,op], qs:{me:[q1..],op:[q1..]}, ot, slog:[[q,clock,side,pts,me,op]], st:{comp,att,pyd,ptd,ints,ryd,rtd,sacks,to}, ost:{to,td},
       pl:{name:{rec,recy,att,ruy,td,rtd}}, qb, big:[{k,g,who,q}], playoff, title, round} */
function gameFacts(x){
 const me=x.me||{},op=x.op||{},sc=x.score||[0,0],slog=x.slog||[];
 const f={me:me.name||'YOU',op:op.name||'THEM',meRec:rcpRec(me),opRec:rcpRec(op),score:[sc[0]|0,sc[1]|0],ot:!!x.ot,playoff:!!x.playoff,title:!!x.title,round:x.round||null};
 f.win=f.score[0]>f.score[1]?'me':f.score[0]<f.score[1]?'op':null;f.margin=Math.abs(f.score[0]-f.score[1]);f.total=f.score[0]+f.score[1];
 f.quarters={me:(x.qs&&x.qs.me||[]).map(v=>v|0),op:(x.qs&&x.qs.op||[]).map(v=>v|0)};
 /* who led when: the biggest lead each way, the lead changes, the winner's biggest deficit (a comeback) */
 let bigMe=0,bigOp=0,changes=0,last=0,defW=0,defWq=0;
 for(const e of slog){const d=(e[4]|0)-(e[5]|0);if(d>bigMe)bigMe=d;if(-d>bigOp)bigOp=-d;const ld=Math.sign(d);if(ld&&last&&ld!==last)changes++;if(ld)last=ld;
  if(f.win==='me'&&-d>defW){defW=-d;defWq=e[0]}if(f.win==='op'&&d>defW){defW=d;defWq=e[0]}}
 f.bigLead={me:bigMe,op:bigOp};f.leadChanges=changes;f.comeback=defW>=10?{by:f.win,down:defW,q:defWq}:null;
 const lastScore=slog.length?slog[slog.length-1]:null;f.lastScore=lastScore?{side:lastScore[2],pts:lastScore[3],q:lastScore[0],clock:lastScore[1]|0}:null;
 /* the player's leaders (my team only: the opponent's drives are simulated, so only its points, yards and turnovers are known) */
 const st=x.st||{},pl=Object.entries(x.pl||{});
 f.pass={name:x.qb||'',comp:st.comp|0,att:st.att|0,yds:st.pyd|0,td:st.ptd|0,ints:st.ints|0};
 const ru=pl.filter(([,v])=>(v.att|0)>0).sort((a,b)=>(b[1].ruy|0)-(a[1].ruy|0))[0],rc=pl.filter(([,v])=>(v.rec|0)>0).sort((a,b)=>(b[1].recy|0)-(a[1].recy|0))[0];
 f.rush=ru?{name:rcpNm(ru[0]),att:ru[1].att|0,yds:ru[1].ruy|0,td:ru[1].rtd|0}:null;
 f.recv=rc?{name:rcpNm(rc[0]),rec:rc[1].rec|0,yds:rc[1].recy|0,td:rc[1].td|0}:null;
 f.turnovers={me:st.to|0,op:(x.ost&&x.ost.to)|0};f.sacks=st.sacks|0;
 /* the 3 biggest plays: touchdowns and turnovers first, then the longest gains */
 const big=(x.big||[]).slice().sort((a,b)=>rcpBig(b)-rcpBig(a)).slice(0,3);f.big=big.map(b=>({k:b.k,g:b.g|0,who:b.who||'',q:b.q|0}));
 f.half=typeof x.half==='string'&&x.half?x.half.slice(0,160):null;   /* v4.12: "The defense adjusted at halftime: ..." or null */
 return f}
const rcpNm=n=>String(n||'').replace(/#\d+$/,'');
const rcpRec=t=>t&&(t.w!=null)?(t.w|0)+'-'+(t.l|0)+((t.t|0)?'-'+(t.t|0):''):'';
const rcpBig=b=>(b.k==='td'?100:0)+(b.k==='pick6'||b.k==='int'||b.k==='stop'?80:0)+Math.abs(b.g|0);
/* the shape of a game: overtime, comeback, blowout, shootout, defensive battle, close, upset, tie or plain */
function rcpShape(f){
 if(!f.win)return f.total===0?'zero':'tie';
 if(f.ot)return'ot';if(f.comeback)return'comeback';if(f.margin>=21)return'blowout';if(f.total>=56)return'shootout';if(f.total<=20)return'defense';
 if(f.upset)return'upset';if(f.margin<=7)return'close';return'plain'}
const rcpPick=(a,r)=>a[Math.min(a.length-1,Math.floor((r?r():Math.random())*a.length))];
/* the template recap: {head, body} (body = 2 to 4 sentences, at most RCP_MAX characters) */
function templateRecap(f,r){
 const W=f.win==='me'?f.me:f.op,L=f.win==='me'?f.op:f.me,ws=f.win==='me'?f.score[0]:f.score[1],ls=f.win==='me'?f.score[1]:f.score[0],s=ws+'-'+ls;
 f.upset=f.win&&rcpUpset(f);const sh=rcpShape(f),stage=f.title?'the title game':f.playoff?'the playoffs':'';
 const H={
  ot:[`${W} WIN IT IN OVERTIME, ${s}`,`${W} OUTLAST ${L} IN OT`,`OVERTIME THRILLER GOES TO ${W}`],
  comeback:[`${W} RALLY PAST ${L} ${s}`,`${W} COME BACK TO BEAT ${L}`,`DOWN ${f.comeback&&f.comeback.down}, ${W} STORM BACK`],
  blowout:[`${W} ROLL OVER ${L} ${s}`,`${W} ROUT ${L}`,`NO CONTEST: ${W} ${s}`],
  shootout:[`${W} WIN A SHOOTOUT, ${s}`,`POINTS GALORE AS ${W} TOP ${L}`,`${W} OUTSCORE ${L} ${s}`],
  defense:[`${W} GRIND OUT A ${s} WIN`,`DEFENSE RULES AS ${W} EDGE ${L}`,`${W} WIN A LOW-SCORING BATTLE`],
  upset:[`UPSET! ${W} STUN ${L} ${s}`,`${W} SHOCK ${L}`,`UNDERDOG ${W} TOP ${L}`],
  close:[`${W} HOLD OFF ${L} ${s}`,`${W} EDGE ${L} IN A CLOSE ONE`,`${W} SURVIVE ${L}, ${s}`],
  plain:[`${W} BEAT ${L} ${s}`,`${W} TAKE DOWN ${L}`,`${W} DOWN ${L} ${s}`],
  tie:[`${f.me} AND ${f.op} TIE ${f.score[0]}-${f.score[1]}`,`NO WINNER: ${f.score[0]}-${f.score[1]}`,`${f.me} AND ${f.op} SETTLE FOR A TIE`],
  zero:[`SCORELESS: ${f.me} AND ${f.op} TIE 0-0`,`NOBODY SCORES IN A 0-0 TIE`,`DEFENSES WIN THE DAY: 0-0`]};
 let head=rcpPick(H[sh],r);if(stage&&f.win&&sh!=='tie')head=head.replace(/^/,f.title?'TITLE GAME: ':'PLAYOFFS: ');
 const T=rcpTitle,w=T(W),l=T(L),o=[];
 const lead={ot:[`Neither side could pull away in regulation, and ${w} finished it in overtime.`,`It took an extra period, but ${w} came out on top.`,`${w} and ${l} were level after four quarters before ${w} won it in overtime.`],
  comeback:[`Down ${f.comeback?f.comeback.down:''} in the ${rcpQ(f.comeback&&f.comeback.q)}, ${w} kept coming and took the lead late.`,`${w} trailed by ${f.comeback?f.comeback.down:''} but never stopped, and the comeback held.`,`From ${f.comeback?f.comeback.down:''} down, ${w} fought all the way back.`],
  blowout:[`${w} controlled this one from start to finish and won by ${f.margin}.`,`It was never close: ${w} won by ${f.margin}.`,`${w} built a big lead and never looked back.`],
  shootout:[`The two offenses combined for ${f.total} points.`,`Nobody could stop anybody: ${f.total} points in all.`,`It was a track meet, ${f.total} points between them.`],
  defense:[`Points were hard to come by, just ${f.total} in all.`,`Both defenses held firm in a game with only ${f.total} points.`,`It was a game of field position and tough defense.`],
  upset:[`${w} came in with the worse record and left with the win.`,`Few expected it, but ${w} beat the better team.`,`${w} played above their record today.`],
  close:[`It came down to the end, a ${f.margin}-point game.`,`Only ${f.margin} points separated the teams at the finish.`,`${w} made the late plays in a close game.`],
  plain:[`${w} won by ${f.margin}.`,`${w} were the better team on this day.`,`${w} took care of business.`],
  tie:[`Neither team could find the winning score.`,`After all of it, nobody could break the tie.`,`Both teams leave with a tie.`],
  zero:[`Neither offense found the end zone.`,`The scoreboard never changed.`,`It was all defense.`]};
 o.push(rcpPick(lead[sh],r));
 const P=f.pass;if(P&&P.att>0)o.push(`${P.name?T(P.name):'The quarterback'} went ${P.comp} of ${P.att} for ${P.yds} yards${P.td?' and '+P.td+' touchdown'+(P.td>1?'s':''):''}${P.ints?', with '+P.ints+' interception'+(P.ints>1?'s':''):''}.`);
 const lead2=[f.rush&&f.rush.yds>=40?`${T(f.rush.name)} ran for ${f.rush.yds} yards${f.rush.td?' and '+f.rush.td+' score'+(f.rush.td>1?'s':''):''}.`:'',f.recv&&f.recv.yds>=40?`${T(f.recv.name)} caught ${f.recv.rec} for ${f.recv.yds} yards.`:''].filter(Boolean);
 if(lead2.length)o.push(lead2[0]);
 const b=f.big[0];if(b&&o.length<4){if(b.k==='td'&&b.g>=20)o.push(`The big play: a ${b.g}-yard touchdown${b.who?' by '+T(b.who):''}.`);else if(b.k==='pick6')o.push('A pick-six changed the game.');}
 if(f.turnovers.me+f.turnovers.op>=3&&o.length<4)o.push(`There were ${f.turnovers.me+f.turnovers.op} turnovers in all.`);
 let body=o.slice(0,4).join(' ');if(body.length>RCP_MAX-head.length-2)body=body.slice(0,RCP_MAX-head.length-5)+'...';
 return{head,body,shape:sh}}
const rcpQ=q=>q>=5?'overtime':['','first quarter','second quarter','third quarter','fourth quarter'][q|0]||'game';
function rcpUpset(f){const p=s=>{const m=/^(\d+)-(\d+)/.exec(s||'');return m?(+m[1])-(+m[2]):null},a=p(f.meRec),b=p(f.opRec);if(a==null||b==null)return false;return f.win==='me'?b-a>=3:a-b>=3}
/* the season: x = {team, w, l, t, rank, of, conf, over ('champ' | 'lost' | 'missed'), round, champ, best:{name,score}, leaders:{pass,rush,recv} (optional), season} */
function seasonFacts(x){const o={team:x.team||'YOU',season:x.season|0,rec:(x.w|0)+'-'+(x.l|0)+((x.t|0)?'-'+(x.t|0):''),w:x.w|0,l:x.l|0,rank:x.rank|0,of:x.of|0,over:x.over||'',round:x.round||'',champ:x.champ||'',best:x.best||null,leaders:x.leaders||null};return o}
function seasonRecap(f,r){const T=rcpTitle,t=T(f.team);
 const H=f.over==='champ'?[`CHAMPIONS! ${f.team} WIN IT ALL`,`${f.team} ARE THE CHAMPIONS`,`A TITLE FOR ${f.team}`]:f.over==='conf'?[`${f.team} WIN THEIR CONFERENCE`,`CONFERENCE CHAMPIONS: ${f.team}`,`A CONFERENCE TITLE FOR ${f.team}`]:f.over==='lost'?[`${f.team}' RUN ENDS IN THE PLAYOFFS`,`${f.team} FALL SHORT IN THE PLAYOFFS`,`A PLAYOFF SEASON FOR ${f.team}`]:[`${f.team} FINISH ${f.rec}`,`SEASON OVER FOR ${f.team}`,`${f.team} WRAP UP AT ${f.rec}`];
 const o=[];o.push(rcpPick([`${t} finished the season ${f.rec}${f.rank?', '+rcpOrd(f.rank)+(f.of?' of '+f.of:''):''}.`,`The final record: ${f.rec}${f.rank?', good for '+rcpOrd(f.rank):''}.`,`${t} went ${f.rec} this season${f.rank?' and finished '+rcpOrd(f.rank):''}.`],r));
 if(f.over==='champ')o.push(rcpPick([`They won the title${f.round?' in the '+f.round.toLowerCase():''}.`,`They finished the job and took the championship.`,`Nobody could stop them in the playoffs.`],r));
 else if(f.over==='conf')o.push(`They won their conference, but the ranking left them out of the national playoff${f.champ?'; '+T(f.champ)+' won the title':''}.`);
 else if(f.over==='lost')o.push(`Their playoff run ended${f.round?' in the '+f.round.toLowerCase():''}${f.champ?'; '+T(f.champ)+' won the title':''}.`);
 else o.push(`They missed the playoffs${f.champ?', and '+T(f.champ)+' won the title':''}.`);
 if(f.best)o.push(`The biggest win: ${f.best.score} over ${T(f.best.name)}.`);
 const L=f.leaders;if(L&&L.pass)o.push(`${T(L.pass.name)} threw for ${L.pass.yds} yards${L.pass.td?' and '+L.pass.td+' touchdowns':''}.`);
 if(L&&L.rush&&o.length<6)o.push(`${T(L.rush.name)} ran for ${L.rush.yds} yards.`);
 const head=rcpPick(H,r);let body=o.slice(0,6).join(' ');if(body.length>RCP_MAX-head.length-2)body=body.slice(0,RCP_MAX-head.length-5)+'...';return{head,body}}
const rcpOrd=n=>{n=n|0;const s=['th','st','nd','rd'],v=n%100;return n+(s[(v-20)%10]||s[v]||s[0])};
/* one stored recap: "HEADLINE\nbody", at most RCP_MAX characters */
const rcpText=x=>x?(String(x.head||'')+'\n'+String(x.body||'')).slice(0,RCP_MAX):'';

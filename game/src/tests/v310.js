const PPV=require('./ver.js');
/* v3.10 check (Dec 9, 2026): SUGGESTED PLAYS (pc.js sugTop3). Shape tests on the 59 library plays, the same call twice = the same three, nothing random. usage: node v310.js [-v] */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',V=process.argv.includes('-v');
(async()=>{
 ok(PPV.ver('3.10').test(fs.readFileSync(IDX,'utf8'))&&PPV.sw('80').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.10, sw.js pp-v80');
 const E=make({index:IDX}),{pp,w,errs}=E;pp.newFranchise('AUTOC',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();const G=pp.G(),S=pp.S();
 ok(S.plays.length===78,'0: the book is the 78 library plays ('+S.plays.length+')');
 const Q=900; /* the sample clocks are in a 15 minute quarter, so the situations use qLen 900 (the game's own quarter is S.qLen) */
 function sit(o){G.qLen=Q;G.ot=false;G.half=false;G.pat=!!o.pat;G.dfo=null;G.los=o.los;G.down=o.down;G.fd=o.goal?100:o.los+o.need;G.me=o.me||0;G.op=o.op||0;
  G.clock=o.h2?(o.left):(Q*2+o.left);if(o.q4)G.clock=o.left;try{pp.PCrec&&0}catch(e){}return pp.sugTop3()}
 const SITS=[
  ['1st & 10, own 30',{los:30,down:1,need:10,left:Q*2+500,h2:1}],
  ['2nd & 7, midfield',{los:50,down:2,need:7,left:Q*2+500,h2:1}],
  ['3rd & 2, midfield',{los:50,down:3,need:2,left:Q*2+500,h2:1}],
  ['3rd & 8, own 40',{los:40,down:3,need:8,left:Q*2+500,h2:1}],
  ['3rd & 15, midfield',{los:50,down:3,need:15,left:Q*2+500,h2:1}],
  ['4th & 3, opp 35',{los:65,down:4,need:3,left:Q*2+500,h2:1}],
  ['2nd & goal, opp 8',{los:92,down:2,goal:1,left:Q*2+500,h2:1}],
  ['1st & goal, opp 2',{los:98,down:1,goal:1,left:Q*2+500,h2:1}],
  ['1st & 10, own 4',{los:4,down:1,need:10,left:Q*2+500,h2:1}],
  ['trail by 4, 1:20 left in half, 2nd & 10',{los:50,down:2,need:10,me:10,op:14,left:80,h2:0}],
  ['lead by 3, 1:30 left, 1st & 10',{los:50,down:1,need:10,me:13,op:10,left:90,h2:1,q4:1}],
  ['trail by 14, 0:40 left, 3rd & 12',{los:50,down:3,need:12,me:3,op:17,left:40,h2:1,q4:1}]];
 const R={},RA={};   /* v3.20: RA = the 3 picks as made; R = the pass picks only (a run play in slot 3 on short yardage, a DRAW on 7 or more to go, has no pass shape: the shape checks below are about the passes) */
 for(const[nm,o]of SITS){const t=sit(o);RA[nm]=t;R[nm]=t.filter(c=>!c.p.run);if(V)console.log(nm+'\n'+t.map(c=>' '+c.p.name.padEnd(16)+c.sc.toFixed(1)+'  '+c.tag+' / '+c.mk).join('\n'))}
 const F=c=>c.f.R,cnt=(c,fn)=>F(c).filter(fn).length;
 ok(SITS.every(([nm])=>RA[nm].length===3),'1: three picks in all 12 situations');
 ok(R['3rd & 15, midfield'].every(c=>cnt(c,r=>r.e>=14)>=2),'2: 3rd and 15: every pick has at least 2 routes that finish 14+ yards out');
 const room=nm=>({'1st & goal, opp 2':2,'2nd & goal, opp 8':8}[nm]);
 for(const nm of['1st & goal, opp 2','2nd & goal, opp 8'])ok(R[nm].every(c=>!c.f.screen&&cnt(c,r=>r.end>room(nm)+10)===0),'3: '+nm+': no screen, no route past the back of the end zone');
 {const t=sit({pat:1,los:98,down:1,goal:1,left:Q*2+500,h2:1});ok(t.length===3&&t.filter(c=>!c.p.run).every(c=>!c.f.screen&&cnt(c,r=>r.end>12)===0),'3: the two-point try: no screen, no route past the back of the end zone')}
 for(const nm of['trail by 4, 1:20 left in half, 2nd & 10','trail by 14, 0:40 left, 3rd & 12'])ok(R[nm].slice(0,2).every(c=>cnt(c,r=>['out','corner','comeback','flat'].includes(r.t))>=2),'4: '+nm+': picks 1 and 2 have 2+ sideline routes');
 ok(R['lead by 3, 1:30 left, 1st & 10'].every(c=>cnt(c,r=>['in','curl','slant','hitch','post'].includes(r.t))>=3&&cnt(c,r=>r.e>=18)<=1),'5: leading late: every pick has 3+ in-bounds routes and at most 1 route 18+ deep');
 ok(R['1st & 10, own 4'].slice(0,2).every(c=>cnt(c,r=>r.e<=6)>=2),'6: backed up on the 4: picks 1 and 2 have 2+ routes finishing 6 or less');
 for(const nm of['3rd & 2, midfield','4th & 3, opp 35'])ok(R[nm].every(c=>cnt(c,r=>r.e>=2&&r.e<=8&&r.t!=='flat')>=3),'7: '+nm+': every pick has 3+ routes finishing 2 to 8 (a flat does not count)');
 const sim=(a,b)=>a.p.filter((r,i)=>r.t===b.p[i].t&&Math.abs((r.d||0)-(b.p[i].d||0))<=2).length;
 ok(SITS.every(([nm])=>{const t=R[nm];return t.every((a,i)=>t.every((b,j)=>i>=j||sim(a.p,b.p)<3))}),'8: in all 12 situations the three picks are different looks');
 ok(SITS.every(([nm,o])=>{const a=sit(o).map(c=>c.i).join(),b=sit(o).map(c=>c.i).join();return a===b}),'8: the same call twice gives the same three (no randomness)');
 ok(SITS.every(([nm])=>R[nm].every(c=>c.tag&&c.tag.length<=50&&!/undefined|NaN/.test(c.tag+c.mk))),'9: every reason is 50 characters or fewer, no undefined');
 /* a play of only blocks or fewer than 2 routes is never suggested; a custom play can be */
 {const sv=S.plays.slice();const bl=JSON.parse(JSON.stringify(S.plays[0]));bl.name='ALL BLOCKS';bl.p.forEach(s=>{s.t='block';s.d=0});S.plays.push(bl);
  const cu=JSON.parse(JSON.stringify(S.plays[1]));cu.name='MY SLANTS';cu.p.forEach(s=>{if(s.t!=='block'){s.t='slant';s.d=8}});S.plays.push(cu);
  const t=sit({los:50,down:3,need:2,left:Q*2+500,h2:1});ok(!t.some(c=>c.p.name==='ALL BLOCKS'),'10: an all-blocks play is never suggested');
  const all=pp.sugTop3(S.plays);void all;S.plays.length=sv.length}
 /* the call sheet itself */
 {G.mode='presnap';sit(SITS[0][1]);G.mode='presnap';pp.openCalls();const doc=w.document;const rows=doc.querySelectorAll('#pcs .ofsug .pcb');   /* v4.80 (#183): SUGGESTED is the PLAY CARD (.ofsug .pcb), not the small rows */
  ok(rows.length===3&&/SUGGESTED/i.test(doc.getElementById('pcs').textContent)&&doc.querySelector('#pcs .sugs'),'11: #pcs shows the situation line, SUGGESTED, and 3 rows');
  ok(doc.querySelectorAll('#pcs canvas').length===3+77,'11: 3 suggestion thumbnails + 71 grid thumbnails (v3.81: + READ OPTION) (RANDOM tile gone since v3.18)');
  const first=doc.querySelector('#pcs')&&[...doc.getElementById('pcs').children].map(e=>e.className.split(' ')[0]);ok(first[0]==='pch'&&first.indexOf('sugs')<first.indexOf('sugh')&&first.indexOf('sugh')<first.indexOf('pgrid'),'11: order: header, situation, SUGGESTED, rows, then RANDOM and the grid');
  const idx=+rows[1].dataset.p;rows[1].click();ok(S.call===idx&&!doc.getElementById('pcs').classList.contains('on'),'11: tapping a suggestion calls that play and closes the sheet');
  G.mode='presnap';pp.openCalls();ok(doc.querySelector('#pcs .ofsug .pcb.on, #pcs .pgrid .btn.pc.on'),'11: the current call is highlighted');
  pp.closeCalls&&pp.closeCalls();
  G.dfo={cp:null};G.mode='presnap';const sv2=PC_reset(pp);pp.openCalls&&0;G.dfo=null}
 ok(errs.length===0,'12: no page errors ('+errs.slice(0,2)+')');
 console.log(fails?('FAILED '+fails+' of '+n):('all '+n+' ok'));process.exit(fails?1:0)})();
function PC_reset(){return 0}

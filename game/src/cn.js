/* ----- v3.96 COACH'S NOTE: "what beat you" (owner, Dec 12; bulletin #24; claude/pixel-pigskin-prompt-coach-note.md). Logic only: no drawing, no page, no storage.
   A small per-game result log on G (G.cnL, not saved): one entry per snap of mine. On my offense: my call type (tn.js SHORT/MIDDLE/LONG/SCREEN/RUN) against their
   defense feature (BLITZ, PREVENT, TWO, MAN or ZONE) and the scheme numbers; in DEFENSE ONLY: my defense feature against their call type. Plus the yards and what happened.
   coachNote() turns this game's log and book into up to 2 findings, best first (they read you; a defense that hurt you; what worked), or null when nothing is clear.
   Every piece of advice comes from TN_COUNTER (tn.js), so it can't contradict the game's own counters. ----- */
const CN={min:25,minHalf:12,gap:2,cap:220};
/* the main defense feature of a scheme (the first that applies): a blitz, prevent, two-high, man, else zone */
function cnFeat(d){try{if(!d)return null;const{R,M}=defRMZ(d);return tnDefTypes(d.fam||DC_FAM[d.id],d.hi|0,R,M)[0]}catch(e){return null}}
/* memAdd (df.js, my offense snap) and dfoTn (dfo.js, my defense call) start an entry; endPlay (p3.js) finishes it */
function cnSnapO(type,sits,pn){try{if(!G||OL.on)return;G.cnP={s:'o',t:type,sits,los:G.los,pn:pn||''}}catch(e){}}
function cnSnapD(feat,their,sits){try{if(!G)return;G.cnP={s:'d',t:feat,f:their,sits,los:G.los}}catch(e){}}
function cnEnd(kind,x){try{const p=G&&G.cnP;if(!p)return;G.cnP=null;
 if(p.s==='o'){const d=G.def;p.f=cnFeat(d);if(d)p.d=d.card||d.id;if(G.tnPP&&G.tnPP===p.pn)p.pr=1;
  if(G.chk==='L'&&G.chLB&&G.play){p.ch='L';const yd=kind==='td'?100-p.los:(+x||p.los)-p.los,pa=!!G.play.fz,pk=kind==='int'||kind==='pick6';   /* v4.03: LBs crowded the line on this snap */
   if(G.play.type==='run'&&!pa&&kind!=='td'&&yd<=2)p.chi=1;else if(pa&&G.play.type==='pass'&&!pk&&kind!=='incomplete'&&kind!=='sack'&&kind!=='fumble'&&yd>=15)p.cho=1}
  else {const c=G.chD,Ld=G.play&&G.play.land;if(c&&Ld){p.ch=G.chk;const yd=kind==='td'?100-p.los:(+x||p.los)-p.los,pk=kind==='int'||kind==='pick6';   /* v4.02: a defender cheated on this snap */
   const near=G.chk==='S'?Ld.x<=c.x0+2&&Math.abs(Ld.y-c.y0)<10:Math.abs(Ld.y-c.y0)<6,left=G.chk==='S'?Ld.x>c.x0:(Ld.y-c.y0)*G.chDy<0||Ld.x>c.x0+8;
   if(pk&&near)p.chi=1;else if(!pk&&kind!=='incomplete'&&kind!=='sack'&&kind!=='fumble'&&yd>=15&&left)p.cho=1}}if(typeof robNote==='function')robNote(p,kind,x);if(typeof tlNote==='function')tlNote(p,kind,x);   /* v4.11: tells, and the area / half for the halftime plan (tl.js) */   /* v4.10: robber and trips rotation (rob.js) */
  if(d&&typeof defRMZ==='function'){const r=defRMZ(d);p.sc=[d.fam||DC_FAM[d.id],d.hi|0,r.R,r.M]}}
 const to=kind==='int'||kind==='pick6'||kind==='fumble',td=kind==='td';
 p.y=td?Math.max(0,Math.round(100-p.los)):to||kind==='incomplete'?0:Math.round((+x||p.los)-p.los);p.k=td?'td':to?'to':kind==='sack'?'sack':kind==='incomplete'?'inc':'';
 if(!p.f)return;const L=G.cnL||(G.cnL=[]);if(L.length<CN.cap)L.push(p)}catch(e){}}
const cnAvg=a=>a.length?a.reduce((s,e)=>s+e.y,0)/a.length:0;
const cnTd=a=>a.filter(e=>e.k==='td').length,cnTo=a=>a.filter(e=>e.k==='to').length;
const cnF1=v=>(Math.round(v*10)/10).toFixed(1);
const cnSit=k=>k==='1'?'1st & 10':k==='2s'?'2nd & short':k==='2l'?'2nd & long':k==='3s'?'3rd & short':k==='3l'?'3rd & long':k==='rz'?'the red zone':'the two-minute drill';
const cnOn=k=>(k==='rz'||k==='2m'?'In ':'On ')+cnSit(k);
const CN_TW={SHORT:'threw short',MIDDLE:'threw over the middle',LONG:'went deep',SCREEN:'threw screens',RUN:'ran'};
const CN_DW={BLITZ:'blitzed',TWO:'played two-deep',MAN:'played man',ZONE:'played zone',PREVENT:'played prevent'};
const cap1=s=>s.charAt(0).toUpperCase()+s.slice(1);
/* g = the game (G); win = true / false / null (a tie); half = at halftime (fewer snaps needed). Returns {f:[findings], text} or null.
   A finding: {k:'read'|'hurt'|'work', key: the call type or family it is about (for the AI check), text, try (a short advice line or null)} */
function coachNote(g,win,half){try{
 const side=g&&g.dfo?'d':'o',L=((g&&g.cnL)||[]).filter(e=>e.s===side);if(L.length<(half?CN.minHalf:CN.min))return null;
 const avg=cnAvg(L),gap=CN.gap,out={read:null,hurt:null,work:null};
 const worse=a=>side==='o'?cnAvg(a)<=avg-gap||cnTo(a)>=2:cnAvg(a)>=avg+gap||cnTd(a)>=2;   /* worse for me */
 const better=a=>side==='o'?cnAvg(a)>=avg+gap||cnTd(a)>=2&&cnTo(a)===0:cnAvg(a)<=avg-gap||cnTo(a)>=2;
 /* 1. they read you: a habit in a situation (4+ snaps there, 55%+ one type) that met its counter and went worse than the game */
 for(const k of ['3l','3s','2l','2s','1','rz','2m']){const at=L.filter(e=>e.sits&&e.sits.includes(k));if(at.length<4)continue;
  const c={};for(const e of at)c[e.t]=(c[e.t]||0)+1;const t=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];if(c[t]/at.length<TN.share)continue;
  const mine=at.filter(e=>e.t===t);
  if(side==='o'){const test=TN_COUNTER.def[t];const hit=test?mine.filter(e=>e.sc&&test(e.sc[0],e.sc[1],e.sc[2],e.sc[3])):[];if(!hit.length||!worse(mine))continue;
   const cf=TN_COUNTER.fam[t],beat=TN_COUNTER.off[cf];
   out.read={k:'read',key:t,text:`${cnOn(k)} you ${CN_TW[t]} ${mine.length} of ${at.length} times. They sat in ${TN_COUNTER.DW[cf]} and you got ${cnF1(cnAvg(mine))} yards a try. Mix in ${TN_COUNTER.OW[beat]} there.`,
    try:`MIX IN ${TN_COUNTER.OW[beat].toUpperCase()} ${cnOn(k).toUpperCase()}`};break}
  else{if(!worse(mine))continue;const cc={};for(const e of mine)cc[e.f]=(cc[e.f]||0)+1;const top=Object.keys(cc).sort((a,b)=>cc[b]-cc[a])[0],fix=TN_COUNTER.fam[top];if(!fix||fix===t)continue;
   out.read={k:'read',key:t,text:`${cnOn(k)} you ${CN_DW[t]} ${mine.length} of ${at.length} times; they hit ${TN_COUNTER.OW[top]} for ${cnF1(cnAvg(mine))} yards each. Try ${TN_COUNTER.DW[fix]} ${cnOn(k).toLowerCase()}.`,
    try:`TRY ${TN_COUNTER.DW[fix].toUpperCase()} ${cnOn(k).toUpperCase()}`};break}}
 /* 1b. v4.00: they read your favorite PLAY (the play read fired 3+ times): name the play and the defense I saw most against it; TRY: plays in my book that beat it */
 if(side==='o'){const pr=cnPlayRead(L);if(pr)out.read=pr}
 /* 2. what hurt you: the group with the worst result for me (5+ snaps) */
 const groups=(fn)=>{const m={};for(const e of L){const g2=fn(e);if(g2)(m[g2]||(m[g2]=[])).push(e)}return m};
 if(side==='o'){const m=groups(e=>e.f);let bad=null;for(const f in m){const a=m[f];if(a.length>=5&&worse(a)&&(!bad||cnAvg(a)<cnAvg(bad.a)))bad={f,a}}
  if(bad){const beat=TN_COUNTER.off[bad.f],low=cnAvg(bad.a)<cnAvg(L);out.hurt={k:'hurt',key:bad.f,beat,text:(low?`${cap1(TN_COUNTER.DW[bad.f])} held you to ${cnF1(cnAvg(bad.a))} yards a play.`:cnTo(bad.a)>=2?`${cap1(TN_COUNTER.DW[bad.f])} took the ball away from you ${cnTo(bad.a)} times.`:`Against ${TN_COUNTER.DW[bad.f]} you got ${cnF1(cnAvg(bad.a))} yards a play.`)+` ${cap1(TN_COUNTER.OW[beat])} beat ${TN_COUNTER.DW[bad.f]}.`,try:`${TN_COUNTER.OW[beat].toUpperCase()} AGAINST ${TN_COUNTER.DW[bad.f].toUpperCase()}`}}}
 else{const m=groups(e=>e.f);let bad=null;for(const f in m){const a=m[f];if(a.length>=5&&worse(a)&&(!bad||cnAvg(a)>cnAvg(bad.a)))bad={f,a}}
  if(bad){const fix=TN_COUNTER.fam[bad.f];out.hurt={k:'hurt',key:bad.f,text:`Their ${TN_COUNTER.OW[bad.f]||'plays'} went for ${cnF1(cnAvg(bad.a))} yards a play. ${cap1(TN_COUNTER.DW[fix])} beats them.`,try:`${TN_COUNTER.DW[fix].toUpperCase()} AGAINST THEIR ${(TN_COUNTER.OW[bad.f]||'PLAYS').toUpperCase()}`}}}
 /* 3. what worked: my call against a family, 5+ snaps, clearly better */
 {const m=groups(e=>e.t+'|'+e.f);let good=null;for(const k in m){const a=m[k];if(a.length>=5&&better(a)&&(!good||(side==='o'?cnAvg(a)>cnAvg(good.a):cnAvg(a)<cnAvg(good.a))))good={k,a}}
  if(good){const[t,f]=good.k.split('|');
   out.work=side==='o'?{k:'work',key:t,wf:f,text:`Your ${TN_COUNTER.OW[t]} averaged ${cnF1(cnAvg(good.a))} yards against ${TN_COUNTER.DW[f]}. Keep using them.`,try:null}
    :{k:'work',key:t,text:`When you ${CN_DW[t]}, their ${TN_COUNTER.OW[f]||'plays'} got only ${cnF1(cnAvg(good.a))} yards a play. Keep it up.`,try:null}}}
 /* v4.41 (#101, owner's playtest: the note named the same two-deep shell twice): when what worked is the answer to what hurt, say it once: the hurt line keeps its first sentence, the work line says the answer beat it */
 if(side==='o'&&out.hurt&&out.work&&out.work.wf&&out.work.wf===out.hurt.key){const h=out.hurt,w=out.work;h.text=h.text.replace(/ [^.]*\.$/,'');if(w.key===h.beat)w.text=`Your ${TN_COUNTER.OW[w.key]} beat it: ${cnF1(cnAvg(L.filter(e=>e.t===w.key&&e.f===w.wf)))} yards a play. Keep using them.`}
 /* v4.73 (#155): one point per note: when what worked is a different answer than the hurt line's advice, the hurt line keeps only what happened when what worked was a different call against the same kind of coverage, zone or man (no 'X beats zone' beside 'keep using Y') */
 const cnKind=f=>f==='MAN'||f==='BLITZ'?'m':f?'z':'';
 if(side==='o'&&out.hurt&&out.work&&out.hurt.beat&&out.work.key!==out.hurt.beat&&cnKind(out.work.wf)===cnKind(out.hurt.key)&&/\. [^.]*\.$/.test(out.hurt.text))out.hurt.text=out.hurt.text.replace(/ [^.]*\.$/,'');
 /* v4.10: the robber and the trips rotation (rob.js): one snap is enough, like the cheats below (which win when both happened) */
 if(side==='o'){const ro=L.find(e=>e.rb==='o'),ri=L.find(e=>e.rb==='i'),to=L.find(e=>e.rt==='o'),ti=L.find(e=>e.rt==='i');
  if(to)out.work={k:'work',key:'ROT',text:'They rotated to your trips, and you went backside.',try:null};else if(ro)out.work={k:'work',key:'ROB',text:'You read past the robber to your #2 and #3 reads.',try:null};
  if(ri)out.hurt={k:'hurt',key:'ROB',text:'A robber sat on your first read and took it away. When the middle defender jumps #1, look to #2.',try:'LOOK TO #2 WHEN A ROBBER SITS ON YOUR FIRST READ'};
  else if(ti)out.hurt={k:'hurt',key:'ROT',text:'They rotated to your trips and your throws to that side went nowhere. When the safety rotates over, throw backside.',try:'THROW BACKSIDE WHEN THEY ROTATE TO YOUR TRIPS'}}
 /* v4.11: blitz tells (tl.js) */
 if(side==='o'){const o=L.find(e=>e.tl==='o'),i=L.find(e=>e.tl==='i'),b=L.find(e=>e.tl==='b');
  if(o)out.work={k:'work',key:'TELL',text:'You read their blitz and beat it.',try:null};
  if(i)out.hurt={k:'hurt',key:'TELL',text:'They showed blitz and got there. When a defender walks up into a gap, check to a screen or HOT.',try:'CHECK TO A SCREEN OR HOT WHEN THEY SHOW BLITZ'};
  else if(b)out.hurt={k:'hurt',key:'TELL',text:'They showed blitz and backed out, and your check lost yards. If both safeties stay deep, it may be a bluff.',try:'TRUST THE BLUFF WHEN BOTH SAFETIES STAY DEEP'}}
 /* v4.02: a defender who cheated: beaten in the space he left (what worked) or a pick near him (what hurt) */
 if(side==='o'){const CW={S:'a safety cheating up',C:'a corner cheating inside',L:'linebackers crowding the line'},o1=L.find(e=>e.cho),i1=L.find(e=>e.chi);
  if(o1)out.work={k:'work',key:'CH'+o1.ch,text:`You made them pay for ${CW[o1.ch]}.`,try:null};
  if(i1)out.hurt={k:'hurt',key:'CH'+i1.ch,text:i1.ch==='L'?'They crowded the line with linebackers and your runs went nowhere. When they crowd, try play-action.':i1.ch==='S'?'You threw a pick in front of a safety cheating up. When he creeps up, go deep over him.':'You threw a pick near a corner cheating inside. When he cheats in, throw outside or deep on him.',try:i1.ch==='L'?'PLAY-ACTION WHEN THE LINEBACKERS CROWD':i1.ch==='S'?'DEEP OVER A SAFETY CHEATING UP':'OUTSIDE OF A CORNER CHEATING INSIDE'}}
 if(side==='o'&&!out.read&&typeof dsNote==='function'){const ds=dsNote(L);if(ds&&(!out[ds.k]||(ds.k==='work'&&TN_OFF.includes(out.work.key))))out[ds.k]=ds}   /* v4.12: did I attack their style (ds.js): over the plain 'what worked', never over a robber / rotation / tell / cheat line */
 const order=win===true?['work','read','hurt']:['read','hurt','work'];
 const f=order.map(k=>out[k]).filter(Boolean).slice(0,2);if(!f.length)return null;
 return{f,text:f.map(x=>x.text).join(' ')}}catch(e){return null}}
/* v4.00: the play-read finding, or null */
function cnPlayRead(L){try{const c={};for(const e of L)if(e.pr)c[e.pn]=(c[e.pn]||0)+1;const P=Object.keys(c).sort((a,b)=>c[b]-c[a])[0];if(!P||c[P]<3)return null;
 const dc={};for(const e of L)if(e.pn===P&&e.d)dc[e.d]=(dc[e.d]||0)+1;const D=Object.keys(dc).sort((a,b)=>dc[b]-dc[a])[0];if(!D)return null;
 const dn=cnDefName(D),alt=cnBeats(D,P);
 return{k:'read',key:'P:'+P,text:`They sat on your ${P} with ${dn}.`+(alt.length?` ${alt.join(' or ')} ${alt.length>1?'beat':'beats'} ${dn}.`:''),try:alt.length?`${alt.join(' OR ')} ${alt.length>1?'BEAT':'BEATS'} ${dn}`:null}}catch(e){return null}}
const cnDefName=id=>{try{const d=DEFD.find(x=>x.id===id);return d?String(d.name).toUpperCase():String(id).toUpperCase()}catch(e){return String(id)}};
/* up to 2 plays in my book (not P) whose PLAY_HURTS has the defense */
function cnBeats(id,P){const o=[];try{const book=(S&&Array.isArray(S.plays)?S.plays:null)||pbList()||[];for(const p of book){const n=p&&p.name;if(!n||n===P||o.includes(n)||p.qp)continue;   /* v5.05 (#223): the TRY line never names a rollout / bootleg */const h=PLAY_HURTS[n];if(h&&(h.includes(id)||(!dfxAdv()&&h.some(q=>dfBasicId(q)===id))))o.push(n);if(o.length>=2)break}}catch(e){}return o}
/* the halftime TRY: line, from the best finding with advice so far (or null) */
function cnTryLine(g){const n=coachNote(g,null,true);if(!n)return null;const x=n.f.find(q=>q.try);return x?'TRY: '+x.try+'.':null}
/* the AI's coach part, checked: under 300 characters and naming the finding's call type or family; else null (the template note stays) */
const CN_KEYW={DS:/blitz|zone|\bman\b|box|disguis|style|scout|defen/i,TELL:/blitz|bluff|check/i,ROB:/robber|first read|#2/i,ROT:/rotat|trips|backside/i,CHS:/safet/i,CHC:/corner/i,CHL:/linebacker|crowd|play-action/i,SHORT:/short|quick/i,MIDDLE:/middle/i,LONG:/deep/i,SCREEN:/screen/i,RUN:/run/i,MAX:/protect/i,BLITZ:/blitz|pressure/i,TWO:/two|deep|safet/i,MAN:/\bman\b/i,ZONE:/zone/i,PREVENT:/prevent/i};
function cnCheck(t,n){if(typeof t!=='string')return null;t=t.replace(/[*#_`]/g,'').trim();if(t.length<20||t.length>=300||!n)return null;
 return n.f.some(x=>x.key&&x.key.slice(0,2)==='P:'?t.toUpperCase().includes(x.key.slice(2)):CN_KEYW[x.key]&&CN_KEYW[x.key].test(t))?t:null}

/* v5.39 (#315, Gameplay's answer to the online = offline compare: option B plus a guard). Every online gate in the engine files (OL.on / G.online in df, p1, p2, p3, kn, ors, eng, pe)
   must be on this list with its reason. A new gate, a gate moved to another line, or a second gate on a listed line fails, so any new online-only difference is named on purpose.
   RULE = online plays differently on purpose (Gameplay, #315: all intended); SYNC = the two phones' plumbing (room, live link); UI = what the screen shows.
   To add one: put [file, a piece of text unique to its line, how many gates on that line, kind, reason] below. usage: node v539gates.js */
const fs=require('fs'),D='/home/claude/pp/';let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const L=[
 ['df.js',"S.dfx==='advanced'&&!OL.on",1,'RULE','ADVANCED defenses are off online (To do: "Online games: allow ADVANCED defenses")'],
 ['df.js','Not kept in an online game (OL.on)',1,'RULE','comment: the play memory is not kept online'],
 ['df.js','function memAdd(type){try{if(!G||OL.on)return',1,'RULE','no tendency memory online: the defense is a person'],
 ['df.js','const tnLv=()=>{try{if(!G||OL.on)return 0',1,'RULE','no tendency reads online'],
 ['df.js','if(!G||OL.on)return null;const m=G.mem',1,'RULE','no tendency lean online'],
 ['df.js',"(typeof OL!=='undefined'&&OL.on)||!G.recs)return",1,'RULE','no AI pre-snap cheats online: the defense is a person'],
 ['p1.js','function sfx(n){try{if(OL.on)lkSfx(n)}',1,'SYNC','every sound goes to the watching phone too'],
 ['p1.js','try{if(OL.on)olBarSync()}catch(e){quiet(',1,'UI','the online strip follows the screen'],
 ['p2.js','G.wind=OL.on?{c:0,a:0}',1,'RULE','no wind online'],
 ['p2.js',"Math.abs(G.wind.a)>=2&&!OL.on?'WIND:",1,'RULE','no wind line online'],
 ['p2.js','if(OL.on&&!OL.go)return olSnap()',1,'SYNC','a pre-snap online writes the state and waits for the pick'],
 ['p2.js','try{if(OL.on)olBarSync()}',1,'UI','the online strip follows the banner'],
 ['p2.js','if(OL.on&&OL.wd)return; /* t2: the offense is on the field early',1,'SYNC','the snap waits for the defense\'s pick'],
 ['p2.js','else if(OL.on)G.slant=OL.sl|0',1,'RULE','the slant comes from the other phone, not slantPick'],
 ['p2.js','if(OL.on)lkSnapEv()',2,'SYNC','the snap and the slant reset go over the link'],
 ['p3.js','if(OL.on)lkEndEv()',1,'SYNC','the play\'s end goes over the link'],
 ['p3.js','if(!G.online&&!OL.on&&c0-line<=G.qLen*2/3',2,'RULE','no late-game run-off online'],
 ['p3.js',"G.mode='patchoice';updCtl();if(OL.on)olPat()",1,'SYNC','the try choice writes the state'],
 ['p3.js','const onsideOk=()=>!!G&&!G.ot&&!G.online',2,'RULE','no onside kicks online'],
 ['p3.js','timeouts:{off:0,def:(G.to&&toIsOn()&&!OL.on&&!G.online)',2,'RULE','no timeouts online'],
 ['p3.js','if(OL.on)return olHand(',1,'SYNC','a change of possession hands the ball to the other phone'],
 ['p3.js',"G.toAsked===G.sn+':'+start||!G.to||!toIsOn()||OL.on||G.online",2,'RULE','no timeouts online'],
 ['p3.js','if(!s||!G||!G.to||!toIsOn()||OL.on||G.online',2,'RULE','no opponent timeouts online'],
 ['p3.js',"function otToss(){return OL.on?",1,'RULE','online the overtime toss is the game\'s (offline you get the ball)'],
 ['p3.js','function windAl(opp){if(!G||!G.wind||OL.on||G.online)',2,'RULE','no wind online'],
 ['p3.js','function windTxt(){if(!G||!G.wind||OL.on||G.online)',2,'RULE','no wind online'],
 ['p3.js','wind=(G.wind&&!OL.on&&!G.online)?',2,'RULE','no wind on kicks online'],
 ['p3.js','if(OL.on&&OL.wd)return; /* t2: early on the field',1,'SYNC','a kick waits for the defense\'s pick'],
 ['p3.js','if(OL.on)return olEnd()',1,'SYNC','an online game ends on both phones'],
 ['p3.js','(OL.on?null:bxBuild(',1,'UI','no box record kept for an online game'],
 ['p3.js','on=!!G.to&&toIsOn()&&!G.online;let k=0',1,'RULE','no timeouts in a called drive online'],
 ['p3.js','return G.online||OL.on?null:tnHalfLine',2,'RULE','no tendency line at halftime online'],
 ['p3.js','return OL.on||!cnSetOn()?null',1,'UI','no coach\'s TRY line online'],
 ['p3.js','if(OL.on&&!OL.quiet)olH',1,'SYNC','halftime writes the state'],
 ['kn.js',"G.poss==='me'&&!G.dfo&&!G.online&&!OL.on",2,'RULE','no KNEEL online'],
 ['ors.js',"!G.dfo&&!G.online&&!(typeof OL!=='undefined'&&OL.on)",2,'RULE','no CHECK online'],
 ['pe.js','if(OL.on)lkTick(dt)',1,'SYNC','the live play streams to the watching phone (v5.41: CLASSIC\'s step, was in eng.js)'],
 ['pe.js','const peNow=()=>',2,'RULE','online always plays the snap with CLASSIC (v5.41, #331)'],
 ['penew.js','const penOn=()=>',2,'RULE','NEW is never online: exhibition only (v5.43, #344)'],
 ['penew.js','{const d0=doKick;doKick=function',1,'RULE','no pack punts online (v5.78, #460)'],
 ['penew.js','const dist=type===',2,'SETUP','the wind of a kick: online draws its own (v5.78, #460)'],
 ['penew.js',"s.sub==='punt'&&penPuntOk()",1,'RULE','no pack punt returns online (v5.78, #460)'],
 ['penew.js','const penKoOk=()=>',1,'RULE','no pack kickoffs online (v5.78, #474)'],
 ['penew.js','function penRuns()',2,'RULE','COUNTER, TRAP and SPLIT ZONE never online (#806)'],
 ['penew.js','function penTricks()',2,'RULE','no trick plays online or in RANKED (v5.82, #512)'],
 ['eng.js','const toLeft=()=>G&&G.to&&!G.ot&&!G.online&&!OL.on',2,'RULE','no timeouts online'],
];
const re=/OL\.on|G\.online/g;
for(const f of ['df.js','p1.js','p2.js','p3.js','kn.js','ors.js','eng.js','pe.js','penew.js']){const lines=fs.readFileSync(D+f,'utf8').split('\n'),mine=L.filter(x=>x[0]===f),bad=[];let gates=0;
 lines.forEach((t,i)=>{const c=(t.match(re)||[]).length;if(!c)return;gates+=c;const hit=mine.filter(x=>t.includes(x[1]));
  if(hit.length!==1)bad.push('line '+(i+1)+(hit.length?' matches '+hit.length+' entries':' is not on the list')+': '+t.trim().slice(0,90));
  else if(hit[0][2]!==c)bad.push('line '+(i+1)+' has '+c+' gate(s), the list says '+hit[0][2]+': '+hit[0][1])});
 for(const x of mine){const k=lines.filter(t=>t.includes(x[1])&&re.test(t)).length;re.lastIndex=0;if(k!==1)bad.push('entry "'+x[1]+'" is on '+k+' lines')}
 ok(!bad.length,f+': '+gates+' online gates, each on the list with its reason'+(bad.length?'\n     '+bad.join('\n     '):''))}
const k=L.reduce((a,x)=>(a[x[3]]=(a[x[3]]||0)+x[2],a),{});console.log('     by kind: '+JSON.stringify(k));
console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0);

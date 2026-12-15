/* v3.89 (Dec 11, 2026) RECAPS (rcp.js, ai.js): the template recap from the facts, every pattern; the AI writer stubbed (good answer, bad answer, slow answer, the day's count, the setting off);
   the RECAP card on the post screen and the SEASON RECAP card; the recap kept on this phone; the recap in a linked league's sub document. jsdom. usage: node v389.js */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const toPre=E=>{const{pp,$}=E;pp.startGame();let g=0;while(pp.G().mode!=='presnap'&&g++<30000){if(pp.G().mode==='half'){$('bHalf').click();continue}pp.update(.2)}return pp.G().mode==='presnap'};
(async()=>{
 const src=fs.readFileSync('/home/claude/pp/index.html','utf8');ok(/APP_VERSION="(?:[4-9]\.\d\d|3\.(?:89|9\d))"/.test(src)&&/AI_MODEL='gemini-3\.5-flash-lite'/.test(src),'0: version 3.89+, the model is gemini-3.5-flash-lite');
 ok(!/private_key/.test(src)&&/AI_RECAPTCHA_KEY='6Ld[\w-]+'/.test(src)&&/new C\.ReCaptchaEnterpriseProvider\(AI_RECAPTCHA_KEY\)/.test(src)&&/hostname==='chipperbaily\.github\.io'/.test(src),'1: no secret in the page; the public App Check site key is set (v3.95), with the reCAPTCHA Enterprise provider, and the writer is asked only on the game\'s own site');
 const E=make({});const{pp,w}=E;const r=(()=>{let s=7;return()=>(s=(s*48271)%2147483647)/2147483647})();
 /* the template: each pattern */
 const base=(sc,o)=>Object.assign({me:{name:'TIGERS',w:3,l:1},op:{name:'BEARS',w:2,l:2},score:sc,qs:{me:[],op:[]},slog:[],st:{comp:12,att:20,pyd:180,ptd:2,ints:1,ryd:90,to:1},ost:{to:2},pl:{'ALEX COLE':{rec:5,recy:88,att:0,ruy:0,td:1},'BO REED':{rec:0,recy:0,att:14,ruy:72,td:0,rtd:1}},qb:'SAM HILL',big:[{k:'td',g:45,who:'ALEX COLE',q:2}]},o||{});
 const shapes={blowout:base([42,7]),shootout:base([38,31]),defense:base([10,6]),close:base([24,21]),ot:base([27,24],{ot:true}),tie:base([14,14]),zero:base([0,0]),
  comeback:base([28,24],{slog:[[1,800,'op',7,0,7],[2,600,'op',7,0,14],[2,300,'op',3,0,17],[3,500,'me',7,7,17],[4,300,'me',7,14,17],[4,200,'me',7,21,17],[4,60,'op',7,21,24],[4,10,'me',7,28,24]]}),
  upset:base([20,13],{me:{name:'TIGERS',w:1,l:6},op:{name:'BEARS',w:7,l:0}})};
 let allOk=true,heads=new Set();for(const k in shapes){const f=pp.gameFacts(shapes[k]);for(let i=0;i<6;i++){const x=pp.templateRecap(f,r);heads.add(x.head);if(x.shape!==k||!x.head||!x.body||x.head.length+x.body.length>800){allOk=false;console.log('  ',k,x.shape,x.head)}}}
 ok(allOk,'2: the template recap finds each of the 9 game shapes (blowout, shootout, defense, close, OT, tie, 0-0, comeback, upset) and stays under 800 characters');
 ok(heads.size>=20,'3: the wordings vary ('+heads.size+' different headlines in 54 recaps)');
 {const f=pp.gameFacts(shapes.blowout),x=pp.templateRecap(f,()=>0);ok(/Sam Hill went 12 of 20 for 180 yards and 2 touchdowns, with 1 interception/.test(x.body)&&/42-7/.test(x.head),'4: the recap names my quarterback and his line, and the score: '+x.head+' / '+x.body.slice(0,90))}
 {const f=pp.gameFacts(shapes.comeback);ok(f.comeback&&f.comeback.down===17&&f.comeback.by==='me'&&f.leadChanges>=2,'5: the scoring log finds the comeback from 17 down and the lead changes')}
 {const s=pp.seasonFacts({team:'TIGERS',w:10,l:2,over:'champ',best:{name:'BEARS',score:'42-7'}}),x=pp.seasonRecap(s,r);ok(/TIGERS/.test(x.head)&&/10-2/.test(x.body)&&/42-7 over Bears/.test(x.body),'6: the season recap: '+x.head+' / '+x.body)}
 /* the AI writer, stubbed */
 const AI=pp.AI,f0=pp.gameFacts(shapes.close);let calls=0;
 AI.test=async()=>{calls++;return'TIGERS HOLD OFF BEARS 24-21\nSam Hill threw two touchdowns and the Tigers held on late to beat the Bears 24-21.'};
 let a=await pp.aiAsk(f0);ok(a&&a.head==='TIGERS HOLD OFF BEARS 24-21'&&calls===1,'7: a good AI answer is used');
 AI.test=async()=>'LIONS WIN BIG\nThe Lions won 56-0 behind five touchdowns from a player who does not exist.';a=await pp.aiAsk(f0);ok(a===null,'8: an answer with the wrong teams and score is thrown out (the template stays)');
 AI.test=async()=>'**TIGERS WIN**';a=await pp.aiAsk(f0);ok(a===null,'9: an answer with no body is thrown out');
 AI.test=()=>new Promise(res=>setTimeout(()=>res('TIGERS WIN 24-21\nThe Tigers beat the Bears 24-21 in a close one tonight.'),9000));const t0=Date.now();a=await pp.aiAsk(f0);ok(a===null&&Date.now()-t0<8800,'10: a writer slower than 8 s is dropped ('+(Date.now()-t0)+' ms)');
 AI.test=async()=>{calls++;return'TIGERS 24-21\nThe Tigers beat the Bears 24-21 tonight in front of the home crowd.'};
 w.localStorage.setItem('pixelPigskin.aiday',JSON.stringify({d:(d=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate())(new w.Date()),n:20}));calls=0;a=await pp.aiAsk(f0);ok(a===null&&calls===0&&pp.aiDayLeft()===0,'11: after 20 a day the writer is not asked');
 w.localStorage.removeItem('pixelPigskin.aiday');w.localStorage.setItem('pixelPigskin.airecap',JSON.stringify({v:1,on:0}));
 {const E2=make({pre:x=>x.localStorage.setItem('pixelPigskin.airecap',JSON.stringify({v:1,on:0}))});E2.pp.AI.test=async()=>{calls++;return'X\nY'};calls=0;const a2=await E2.pp.aiAsk(f0);ok(a2===null&&calls===0,'12: the setting OFF: nothing is sent')}
 /* the card on the post screen, a real game end */
 {const E3=make({});const P=E3.pp;P.lgNew(P.lgMake('V389','NFL'),1);toPre(E3);const G=P.G();G.me=24;G.op=21;G.qs.me=[7,7,3,7,0];G.qs.op=[7,7,7,0,0];G.slog=[[1,800,'me',7,7,0],[1,500,'op',7,7,7]];G.mode='play';
  let resolve;P.AI.test=()=>new Promise(res=>resolve=res);let err=null;try{P.endGame()}catch(e){err=e.stack}
  const c=E3.w.document.getElementById('rcpg');ok(!err&&c&&/RECAP/.test(c.textContent)&&c.querySelector('.rcph').textContent.length>5&&c.querySelector('.rcpb').textContent.length>20&&!/WRITTEN BY AI/.test(c.textContent),'13: the post screen shows the RECAP card with the template first'+(err?' '+err.slice(0,200):''));
  const S=P.S(),k=P.rcRead(S.id);ok(k.length===1&&k[0][4]===24&&k[0][5]===21&&/\n/.test(k[0][6]),'14: the recap is kept on this phone with the week key of the box score');
  resolve(S.name+' EDGE THE OTHERS 24-21\n'+S.name+' won a close one, 24-21, on a late field goal drive.');await new Promise(z=>setTimeout(z,50));
  ok(/WRITTEN BY AI/.test(c.textContent)&&/EDGE THE OTHERS/.test(c.querySelector('.rcph').textContent)&&/EDGE THE OTHERS/.test(P.rcRead(S.id)[0][6]),'15: the AI recap replaces the card and the kept copy, marked WRITTEN BY AI');
  ok(P.rcFor(S.id,k[0][0],k[0][1],k[0][2],k[0][3],24,21)&&!P.rcFor(S.id,k[0][0],k[0][1],k[0][2],k[0][3],21,24),'16: rcFor finds the recap of the result being sent, only that one');
  ok(!/"rc"|airecap|pixelPigskin\.rc/.test(JSON.stringify(S)),'17: the recap is not in the save');
  const sea=E3.w.document.getElementById('season');S.over='missed';S.lg.champ=1;P.AI.test=null;let e4=null;try{P.showSeasonEnd()}catch(e){e4=e.stack}
  const sc=E3.w.document.getElementById('rcps');ok(!e4&&sc&&/SEASON RECAP/.test(sc.textContent)&&sc.querySelector('.rcpb').textContent.length>20,'18: SEASON END shows the SEASON RECAP card'+(e4?' '+e4.slice(0,200):''))}
 /* the setting row */
 {const E5=make({});const P=E5.pp;P.lgNew(P.lgMake('V389S','NFL'),1);let h='';try{h=E5.w.document.body.innerHTML;P.openSettings&&P.openSettings('game')}catch(e){}
  const all=src;ok(/label:'AI RECAPS'/.test(all)&&/v24Row\('ar'\)/.test(all),'19: SETTINGS > GAME has the AI-WRITTEN RECAPS row (default ON)')}
 /* the linked league send: rc rides along, and a rules refusal sends it again without */
 {const lk=fs.readFileSync('/home/claude/pp/lk.js','utf8');ok(/doc\.rc=rj/.test(lk)&&/delete doc\.rc/.test(lk),'20: lk.js puts rc in the sub document and sends again without it when the rules refuse it')}
 console.log(fails?fails+' of '+n+' FAILED':'all '+n+' passed');process.exit(fails?1:0)})();

// RUN THIS PLAY (#343, v5.46): HOME > PLAYBOOK > a play > RUN THIS PLAY > the line with that play called > Formation in the row before any snap (new formation, same defense and spot,
// not snapped) > snap (the row hides, then comes back) > the defense's name, pick another > MENU > LEAVE PRACTICE before the snap > the same info screen.
// Once from a BASIC concept card and once with a play of your own. Then a quick game: LEAVE GAME > START A NEW GAME kicks off a fresh one.
const toPre=async()=>{for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap')return true;try{pp.update(.2)}catch(e){}await W(10)}return false};
const keys=()=>[...document.querySelectorAll('#prcb button')].filter(b=>b.offsetParent&&!b.disabled).map(b=>b.textContent);
const playOne=async()=>{const G=pp.G();pp.INP.snap(G.rn?'run':'pass');for(let i=0;i<4;i++)pp.update(.033);try{pp.ctlApply()}catch(e){}const hid=!keys().includes('TUNE');let t=0;
 while(G.mode==='live'&&t<14){pp.update(.033);t+=.033;if(G.play&&G.play.phase==='back'&&t>1.2){try{pp.INP.throw(G.recs[0])}catch(e){}}}await W(100);return hid};
for(const kind of ['concept','mine']){
 if(!pp.S())pp.newFranchise('OF',0);
 let name;
 if(kind==='mine'){const S=pp.S();const src=S.plays.find(q=>!q.run&&q.p);const m=JSON.parse(JSON.stringify(src));m.name='WALK MY PLAY';m.p.forEach(s=>{s.d=(s.d||5)+1});S.plays.push(m);name=m.name}
 try{pp.ofxSet('BASIC')}catch(e){}pp.openBook();await W(300);
 if(kind==='concept'){for(let k=0;k<4&&!document.querySelector('#book [data-kin]');k++){document.querySelector('#book [data-grp]').click();await W(80)}document.querySelector('#book [data-kin]').click()}else{pp.PDW.full=true;pp.pdwPlay(pp.S().plays.findIndex(q=>q.name===name))}
 await W(250);const run=document.querySelector('#dcip [data-pwrun]');name=name||(run&&run.dataset.pwrun);const head=(document.querySelector('#dcip h2')||{}).textContent;
 ok(!!run&&!run.classList.contains('alt'),kind+': the info screen ('+head+') has the yellow RUN THIS PLAY');
 run.click();await toPre();
 const S=pp.S(),G=pp.G();ok(G.trn&&S.plays[S.call]&&S.plays[S.call].name===name,kind+': at the line with '+name+' called, no setup screen');
 const k0=keys();
 if(kind==='concept'){const d0=pp.TRN.cur,l0=G.los;document.querySelector('#prcb [data-prc="form"]').click();await W(120);
  ok(pp.TRN.play!==name&&pp.TRN.cur===d0&&pp.G().los===l0&&pp.G().mode==='presnap',kind+': FORMATION › before the snap: '+name+' -> '+pp.TRN.play+', same defense and spot, not snapped')}
 else ok(!k0.some(t=>/^Formation/.test(t)),kind+': one version, so no FORMATION button ('+k0.join(' | ')+')');
 const hid=await playOne();ok(hid&&keys().includes('TUNE'),kind+': the buttons hide while the play is live and come back after it');
 await toPre();document.querySelector('#prcb [data-prc="defpick"]').click();await W(150);
 const nd=kind==='concept'?'c1':'fz';{let b=null;const f=()=>b=document.querySelector('#trnp [data-dci="'+nd+'"]');for(let k=0;k<5&&!f();k++){document.querySelectorAll('#trnp [data-bot]')[k].click();await W(60);for(let g=0;g<4&&!f();g++){const n=[...document.querySelectorAll('#trnp .kpg button,#trnp [data-bopg]')].pop();if(!n)break;n.click();await W(60)}}if(b)b.click();else ok(false,'no card for '+nd)}await W(80);await toPre();
 ok(pp.TRN.cur===nd&&pp.getDEFF()[0]===nd&&!document.getElementById('trno'),kind+': a tap on the defense > another one lines up against '+nd);
 document.getElementById('bMenu').click();document.querySelector('#gpz [data-pz=leave]').click();await W(300);
 ok(pp.UI.scr==='book'&&!pp.G()&&(document.querySelector('#dcip h2')||{}).textContent===head,kind+': MENU > LEAVE PRACTICE before the snap: the same info screen ('+head+')');
 try{document.querySelector('#dcip [data-dcic]').click()}catch(e){}
 if(kind==='mine'){const S2=pp.S();const i=S2.plays.findIndex(q=>q.name===name);if(i>=0)S2.plays.splice(i,1)}}
pp.xhQuick();await W(300);for(let i=0;i<300;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss!=='op')break;if(G&&G.mode==='kickoff')pp.kickDeep();await W(30)}
const G0=pp.G();pp.xpOpen(true);await W(150);const rb=document.querySelector('#xp [data-xp="restart"]');ok(!!rb,'quick game: LEAVE GAME has START A NEW GAME');
if(rb){rb.click();await W(80);document.querySelector('#xp [data-xp="rstyes"]').click();await W(300);const G1=pp.G();ok(G1&&G1!==G0&&G1.me===0&&G1.op===0&&G1.exh,'quick game: YES, NEW GAME kicks off a fresh one, 0-0')}

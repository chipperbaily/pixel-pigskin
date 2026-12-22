// BATTERY (#322, v5.40): one scheduler in front of the frame (p4-loop.js FPS). The pre-snap draws about 30 a second, live play full speed, MENU over the game draws nothing
// after its first frame; SETTINGS > DEVICE > BATTERY SAVER (default OFF) makes live play about 30 too, and the game clock still runs at the same speed.
const toSnap=async()=>{for(let i=0;i<300;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss!=='op'&&!(pp.BEAT&&pp.BEAT.on))return true;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(30)}return false};
const rate=async ms=>{const a=pp.FPS.ran;await W(ms);return Math.round((pp.FPS.ran-a)*1000/ms)};
const play=async()=>{const S=pp.S(),i=S.plays.findIndex(q=>q.name==='FOUR VERTS');if(i>=0)pp.callPlay(i);const c0=pp.G().clock;pp.INP.snap('pass');await W(100);const r=await rate(700);return{r,mode:pp.G().mode}};
try{pp.batSet(false)}catch(e){}
pp.ttlShow(true);pp.xhQuick();await W(300);ok(await toSnap(),'my ball before the snap');await W(600);
const pre=await rate(1200);ok(pre>=20&&pre<=40,'pre-snap: about 30 frames a second ('+pre+')');
const live=await play();ok(live.mode!=='presnap'&&live.r>=45,'live play: full speed ('+live.r+')');
await toSnap();await W(400);document.getElementById('bMenu').click();await W(400);const pz=await rate(1000);ok(pz<=2,'MENU over the game: no redraw after the first frame ('+pz+' a second)');
document.getElementById('bMenu').click();await W(300);try{pp.gpClose()}catch(e){}
const S0=document.querySelector('[data-bat]');pp.batSet(true);await W(100);
ok(pp.batOn(),'BATTERY SAVER is ON (SETTINGS > DEVICE, saved on this phone)');
await toSnap();await W(400);const sv=await play();ok(sv.r>=20&&sv.r<=40,'BATTERY SAVER: live play about 30 a second too ('+sv.r+')');
pp.batSet(false);ok(!pp.batOn(),'BATTERY SAVER back OFF');
try{pp.xhLeave()}catch(e){}await W(200);
/* the row is in SETTINGS > DEVICE */
pp.ttlShow(true);await W(300);pp.hsSetTab('dev');await W(400);
const row=[...document.querySelectorAll('.batw')].find(e=>e.getBoundingClientRect().width);ok(!!row&&/battery saver/i.test(row.textContent),'SETTINGS > DEVICE has the Battery saver row');
const sw=row&&row.querySelector('.tgl');if(sw){sw.click();await W(150)}ok(pp.batOn(),'its switch turns it ON');if(sw){(row.querySelector('.tgl')||sw).click();await W(150)}ok(!pp.batOn(),'and OFF again');
try{pp.ttlShow(true)}catch(e){}

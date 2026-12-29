// GRIDIRON ON THE FIELD (#405, for v5.51-v5.58 and v5.65): CAMERA and DRIVE TO THE (was FLIP FIELD; v6.29, #666), the routes, the slim top bar with the DOWN BOX, the result that waits for a tap, the men walking to the next line-up, CHECK clear of the QB, CALL a snap at once. (Fingers-only phone checks: tests/v549.js, v560.js, v565.js, v565b.js.)
if(!pp.n3CanOffer()){ok(true,'GRIDIRON is not offered on this device: nothing to check');}else{
const vis=id=>{const e=document.getElementById(id);return!!(e&&!e.hidden&&e.offsetWidth)},tx=id=>((document.getElementById(id)||{}).textContent||'').replace(/\s+/g,' ').trim();
const mine=async()=>{for(let i=0;i<700;i++){const k=document.querySelector('[data-n3c="ok"]');if(k)k.click();const g=pp.G();if(g){try{if(g.mode==='kickoff')pp.kickDeep();if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='dcall')pp.dcAutoPick()}catch(e){}if(g.mode==='presnap'&&g.poss==='me'&&pp.N3.ready&&!g.bn)return true}await W(60)}return false};
pp.setSet('n3look','spr');pp.HOME.tab='ex';pp.renderHome();await W(400);pp.setSet('engine','new');await W(200);document.querySelector('[data-xh="go"]').click();ok(await mine(),'GRIDIRON: my first line-up');
const gl=document.getElementById('gh'),db=document.getElementById('dbox'),gr=gl.getBoundingClientRect(),dr=db?db.getBoundingClientRect():null,cv=pp.N3.cv.getBoundingClientRect();
ok(dr?dr.height>0&&dr.top>=gr.top-1&&dr.bottom<=gr.bottom+1:/1ST & 10/.test(tx('gh')),'the down is inside the top bar ('+(dr?tx('dbox'):tx('gh'))+'; bar '+Math.round(gr.height)+' px high)');
ok(cv.top>=gr.bottom-1,'the field starts under the top bar (bar ends at '+Math.round(gr.bottom)+', field starts at '+Math.round(cv.top)+')');
const m0=pp.n3Marks?pp.n3Marks(pp.N3.st):null;ok(!m0||m0.showRoutes===true,'before the snap the routes show');
for(let i=0;i<3&&pp.N3.cam!=='side';i++){pp.n3Cam();await W(250)}ok(pp.N3.cam==='side','CAMERA: SIDE');
/* which way the offense goes on the screen: LEFT = the QB stands right of the middle, where the view draws him */
const way=()=>{const q=(pp.N3.dr||pp.N3.st).players.find(x=>x.pos==='QB'&&x.side==='off');return Math.sign(cv.width/2-pp.N3.v.project(q.x,q.y,1).x/(pp.N3.ov.width/cv.width))},d0=pp.setGet('drive'),w0=way();
pp.EGO.drive(d0==='RIGHT'?'LEFT':'RIGHT');await W(600);const w1=way();pp.EGO.drive(d0);await W(600);ok(w0&&w1===-w0&&way()===w0&&w0===(d0==='RIGHT'?1:-1),'DRIVE TO THE turns the field round and back ('+d0+' first)');
for(let i=0;i<3&&pp.N3.cam!=='behind';i++){pp.n3Cam();await W(250)}
{const b=document.getElementById('bChk');if(vis('bChk')){b.click();await W(300);const R=e=>e.getBoundingClientRect(),st=pp.N3.dr||pp.N3.st,q=st.players.find(x=>x.pos==='QB'&&x.side==='off'),k=pp.N3.ov.width/cv.width,s=pp.N3.v.project(q.x,q.y,1.2),x=cv.left+s.x/k,y=cv.top+s.y/k;
 const bs=[...document.querySelectorAll('#ckm button')].map(R);ok(bs.length>=3&&!bs.some(r=>x>r.left-10&&x<r.right+10&&y>r.top-10&&y<r.bottom+10),'the open CHECK row ('+bs.length+' buttons) is clear of the QB');b.click();await W(200)}}
pp.setSet('n3btw','WATCH');   /* QUICK, the default, brings the next play by itself */window.__N3HOLDOFF=false;let held=false,moved=false;for(let n=0;n<4&&!held;n++){pp.snap('pass');for(let i=0;i<600;i++){const g=pp.G();if(g&&g.mode==='banner')break;await W(40)}const g=pp.G();
 if(g&&g.bn&&g.bn.n3h){held=true;await W(300);const a=pp.N3.B&&JSON.stringify(pp.N3.B.b.state.players.map(p=>[Math.round(p.x),Math.round(p.y)]));await W(2500);const g2=pp.G(),b=pp.N3.B&&JSON.stringify(pp.N3.B.b.state.players.map(p=>[Math.round(p.x),Math.round(p.y)]));moved=!!a&&!!b&&a!==b;
  ok(g2.mode==='banner'&&vis('n3bn')&&/TAP FOR THE NEXT PLAY/i.test(tx('n3bn')),'the result stays up until a tap: '+tx('n3bn').slice(0,60));ok(moved,'behind it the men get up and walk to the next line-up');
  document.getElementById('n3ov').dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,clientX:innerWidth/2,clientY:innerHeight*.6}));await W(1000);const g3=pp.G();ok(g3.mode==='presnap'&&!pp.N3.B,'one tap: the next play is lined up');
  pp.snap('pass');let live=false;for(let i=0;i<40;i++){if(pp.G().mode==='live'){live=true;break}await W(50)}ok(live,'and it snaps')}
 else{await mine()}}
ok(held,'a result that keeps the drive going came up');pp.setSet('n3look','3d');pp.setSet('n3cam','behind');await W(200)}

// GRIDIRON (#353, v5.45; #439, v5.73): SETTINGS > PLAY offers ENGINE: PIXEL / GRIDIRON (PIXEL by default); GRIDIRON loads its play pack (play3d/<pack>/), the 3D field takes the field's
// place, one drive plays on it with the keys (1 throws to the first receiver), and leaving frees the view. A window without 3D graphics or a mouse gets no choice.
pp.HOME.tab='ex';pp.renderHome();await W(400);
const can=pp.n3CanOffer();pp.hsSetTab('play');await W(300);const ch=!!document.querySelector('[data-n3e="new"]');
ok(ch===can,can?'SETTINGS > PLAY offers ENGINE: PIXEL / GRIDIRON':'no 3D graphics or no mouse here: no choice (as it should be)');
if(can){ok(pp.setGet('engine')==='classic','PIXEL is the default');
 document.querySelector('[data-n3e="new"]').click();await W(150);ok([...document.querySelectorAll('.setr button')].some(b=>b.textContent==='GRIDIRON'),'SETTINGS shows the GRIDIRON section');pp.HOME.tab='ex';pp.renderHome();await W(200);pp.XH.q=60;document.querySelector('[data-xh="go"]').click();
 for(let i=0;i<600&&!(pp.G()&&pp.N3.ready)&&!document.querySelector('#n3ld:not([hidden]) [data-n3="classic"]');i++)await W(100);
 ok(pp.G()&&pp.G().eng==='new'&&pp.N3.ready,'GRIDIRON: the pack loaded and the players are ready');
 const card=document.getElementById('n3card');if(card)card.remove();
 let shown=0,thr=0,snaps=0,live=0;
 for(let i=0;i<900&&snaps<4;i++){const G=pp.G();if(!G)break;const md=G.mode;
  if(md==='kickoff')pp.kickDeep();else if(md==='pbp'){try{pp.pbpSkip();pp.pbpGo()}catch(e){}}else if(md==='patchoice')pp.startKickAim('xp');else if(md==='kickaim')pp.kickFire(0,140);else if(md==='toask')pp.toAnswer(false,0);
  else if(md==='presnap'&&pp.PEN.p&&!G.bn){if(pp.N3.v.walking())pp.N3.v.hurry();else{pp.snap('pass');snaps++}}
  else if(md==='live'&&pp.PEN.p&&pp.PEN.p.state.phase==='live'){live++;const st=pp.PEN.p.state;if(st.t>1.4&&st.ball.state==='held'){document.dispatchEvent(new KeyboardEvent('keydown',{key:'1',bubbles:true}));document.dispatchEvent(new KeyboardEvent('keyup',{key:'1',bubbles:true}));thr++}}
  if(G.bn)G.bn.left=0;const gl=document.getElementById('n3gl');if(gl&&!gl.hidden)shown++;await W(40)}
 ok(snaps>=3&&live>20&&shown>20,'one drive on the 3D field: '+snaps+' snaps, '+live+' live frames, '+shown+' 3D frames, fallbacks '+pp.PEN.fb);
 ok(thr>0,'key 1 threw ('+thr+' presses)');
 pp.xhLeave();await W(300);ok(!document.getElementById('n3gl')&&!pp.N3.v,'leaving the game freed the 3D view');pp.setSet("engine",'classic')}

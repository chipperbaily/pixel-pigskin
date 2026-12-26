/* v5.20 (#271 1-3): the smooth badges (11 shapes, small sizes keep the tier shape), RANKED and FRIENDS in the stadium look: every state fits
   a sideways phone with no scrolling, HOME at the top right, the pixel font only on the title and the main button; the forfeit asks once more;
   the rank-up flips on the post screen; the peak rating is kept. Sizes 844x390, 375x812, 1180x820. usage: node v520rk.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of[{width:844,height:390},{width:375,height:812},{width:1180,height:820}]){const W=vp.width+'x'+vp.height,side=vp.width===844;
  const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');window.__INST=1});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,Wt=ms=>new Promise(r=>setTimeout(r,ms)),o={};
   const fit=id=>{const e=document.getElementById(id);return e.scrollHeight<=e.clientHeight+1};
   const home=(id,sel)=>{const h=document.querySelector('#'+id+' '+sel),q=h.getBoundingClientRect();return{right:innerWidth-q.right,top:q.top,h:q.height}};
   const px=x=>/Press Start/i.test(x),ff=e=>getComputedStyle(e).fontFamily;
   const st=(r,hist)=>{localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r,g:r==null?0:9,hist:hist||[]}));pp.RKD.st=null};
   if(!o.badges){const k=[...Array(11)].map((_,i)=>pp.rkBadgeK(i,120,{big:1,ribbon:1,shine:1})),sm=[...Array(11)].map((_,i)=>pp.rkBadgeK(i,26));
    const shape=s=>(s.match(/<clipPath[^>]*><path d="([^"]+)"/)||[])[1];
    o.badges={shapes:new Set(k.map(shape)).size-1,smaller:sm.every((s,i)=>s.length<k[i].length),wings:[8,9,10].every(i=>/translate\(14 30\)/.test(sm[i])),crown:/M30 2 L34 -14/.test(sm[10]),ribbon:k.slice(1).every(s=>/letter-spacing="1"/.test(s)),gleam:k.slice(1).every(s=>/rkgl/.test(s))&&!/rkgl/.test(sm[5]),home:/rkbdg/.test(pp.rkHomeBtn())}}
   /* RANKED: rated, placement, a game in progress */
   st(437,[{me:24,op:10,lv:4.1,d:29,r:437,pl:0,ot:1,up:1},{me:7,op:13,lv:4.3,d:-8,r:408,pl:0}]);pp.rkOpen();await Wt(120);
   {const e=document.getElementById('rk');o.rk={fit:fit('rk'),home:home('rk','.rkhome'),title:px(ff(e.querySelector('h1.mh'))),go:!px(ff(e.querySelector('.rkgo'))),body:!px(ff(e.querySelector('.rksub')))&&!px(ff(e.querySelector('.rkopn'))),
    stakes:e.querySelector('.rkstk').textContent.replace(/−/g,'-'),notes:e.querySelector('.rkgms').textContent,hero:!!e.querySelector('.rkhero .rkbdg.rkbig .rkgl')}}
   o.exp=[pp.rkDelta(437,20,0),pp.rkDelta(437,1,0),pp.rkDelta(437,0,1),pp.rkDelta(437,0,20)];
   st(null);pp.rkOpen();await Wt(120);{const e=document.getElementById('rk');o.pl={fit:fit('rk'),txt:e.textContent,where:e.querySelectorAll('.rkwhere .rkbdg').length,play:!!e.querySelector('[data-rk="play"]')}}
   st(437,[{me:24,op:10,lv:4.1,d:29,r:437,pl:0}]);window.__RKFIRST='me';pp.rkGo();for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap')break;if(G&&G.mode==='kickoff')pp.kickDeep();await Wt(30)}
   pp.xpOpenNow();await Wt(60);document.querySelector('[data-rkx="save"]').click();await Wt(150);
   {const e=document.getElementById('rk');o.ip={fit:fit('rk'),res:!!e.querySelector('[data-rk="resume"]'),noPlay:!e.querySelector('[data-rk="play"]'),score:!!e.querySelector('.rkscore'),ff1:!!e.querySelector('[data-rk="ff1"]')};
    e.querySelector('[data-rk="ff1"]').click();await Wt(60);o.ip.ask=!!document.querySelector('#rk [data-rk="ff2"]')&&!!pp.rkSaved();
    document.querySelector('#rk [data-rk="ff0"]').click();await Wt(60);o.ip.back=!!document.querySelector('#rk [data-rk="ff1"]')&&!!pp.rkSaved();
    document.querySelector('#rk [data-rk="ff1"]').click();await Wt(60);document.querySelector('#rk [data-rk="ff2"]').click();await Wt(100);const s=pp.rkLoad();o.ip.ff=!pp.rkSaved()&&s.r<437&&s.pk>=437}
   /* FRIENDS: a list, no friends yet, signed out */
   const F=pp.FD;F.st='ok';F.busy=false;F.me={uid:'u2',nick:'CHIP',r:437,g:9,code:'482913'};F.list=[{uid:'u1',nick:'ACE OF HEARTS',r:912,g:40},{uid:'u2',nick:'CHIP',r:437,g:9,mine:1},{uid:'u3',nick:'BOB',r:205,g:2},{uid:'u4',nick:'NEWBIE',r:0,g:0}];F.reqs=[{uid:'u5',n:'SAM'}];F.out=[];
   pp.scrOvHide&&pp.scrOvHide('rk');pp.fdShow();await Wt(120);{const e=document.getElementById('fd');o.fd={fit:fit('fd'),home:home('fd','.rkhome'),title:px(ff(e.querySelector('h1.mh'))),body:!px(ff(e.querySelector('.fdt b'))),code:e.querySelector('.fdcode').textContent,
    place:e.querySelector('.fdtt').textContent,p1:!!e.querySelector('.fdn.fdp1'),wait:/WAITING FOR YOU · 1/.test(e.textContent)&&!!e.querySelector('[data-fd="acc"]'),me:!!e.querySelector('.fdr.fdme')}}
   F.list=[{uid:'u2',nick:'CHIP',r:437,g:9,mine:1}];F.reqs=[];pp.fdShow();await Wt(80);o.fe={fit:fit('fd'),txt:document.getElementById('fd').textContent};
   F.st='out';F.list=null;pp.fdShow();await Wt(80);o.fo={fit:fit('fd'),txt:document.getElementById('fd').textContent};
   /* the rank-up on the post screen */
   const post=document.getElementById('post');post.innerHTML='<div class="rkpost"><span class="rkbw"></span></div>';pp.rkUpAnim(4,5);await Wt(60);
   o.up={flip:!!post.querySelector('.rkanim .rkflip .rkf1 .rkbdg[data-rk="5"]'),spk:post.querySelectorAll('.rkspk').length};await Wt(1600);o.up.done=!!post.querySelector('.rkdone');
   return o});
  if(vp.width===844){const B=r.badges;ok(B.shapes===10&&B.smaller&&B.wings&&B.crown&&B.ribbon&&B.gleam&&B.home,'badges: 10 shield shapes for the ranks, small ones lighter but keep wings and the crown, ribbon and gleam on big ones only '+JSON.stringify(B))}
  ok(r.rk.home.right<=(side||vp.width<500?24:60)&&r.rk.home.top<=(vp.width>1000?80:40)&&r.rk.home.h>=44,W+' RANKED: HOME at the top right, 44 px+ '+JSON.stringify(r.rk.home));
  ok(r.rk.title&&r.rk.go&&r.rk.body,W+' RANKED: the pixel font only on the title (v5.83: PLAY RANKED is in the regular font)');
  ok(r.rk.stakes.includes('+'+r.exp[0])&&r.rk.stakes.includes(String(r.exp[3])),W+' RANKED: the stakes come from rkDelta '+r.rk.stakes);
  ok(/OT/.test(r.rk.notes)&&/RANK UP/.test(r.rk.notes)&&r.rk.hero,W+' RANKED: last games note OT and RANK UP; the big badge has the gleam');
  ok(/NOT PLACED YET/.test(r.pl.txt)&&r.pl.where===3&&r.pl.play&&/WHERE YOU COULD START/.test(r.pl.txt),W+' RANKED before placement: NOT PLACED YET, where you could start (3 badges), PLACEMENT GAME');
  ok(r.ip.res&&r.ip.noPlay&&r.ip.score&&r.ip.ff1,W+' RANKED, a game in progress: score and clock, RESUME, FORFEIT, no PLAY RANKED');
  ok(r.ip.ask&&r.ip.back&&r.ip.ff,W+' RANKED: FORFEIT asks once more (KEEP PLAYING goes back); YES ends it as a loss; the peak stays '+JSON.stringify(r.ip));
  ok(r.fd.home.right<=(side||vp.width<500?24:60)&&r.fd.home.top<=(vp.width>1000?80:40)&&r.fd.title&&r.fd.body,W+' FRIENDS: HOME at the top right; pixel font only on the title');
  ok(r.fd.code==='482 913'&&/2nd of 4 friends/.test(r.fd.place)&&r.fd.p1&&r.fd.wait&&r.fd.me,W+' FRIENDS: code 482 913, 2nd of 4 friends, gold place 1, WAITING FOR YOU, my row highlighted');
  ok(/No friends yet/.test(r.fe.txt)&&/YOUR FRIEND CODE/.test(r.fe.txt),W+' FRIENDS: no friends yet');
  ok(/Play your friends/.test(r.fo.txt)&&/Google sign-in/.test(r.fo.txt),W+' FRIENDS: signed out');
  if(side)ok(r.rk.fit&&r.pl.fit&&r.ip.fit&&r.fd.fit&&r.fe.fit&&r.fo.fit,W+' nothing scrolls on RANKED or FRIENDS (every state) '+JSON.stringify([r.rk.fit,r.pl.fit,r.ip.fit,r.fd.fit,r.fe.fit,r.fo.fit]));
  ok(r.up.flip&&r.up.spk===8&&r.up.done,W+' rank-up: the old badge flips into the new one with sparks, done in about 1.5 s');
  ok(!errs.length,W+' no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();

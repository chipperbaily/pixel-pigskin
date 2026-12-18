/* v5.24 (#263, RANKED v3 JOB A): career line, rank protection, friend NEWS, a named rival team per rank. usage: node v524rk.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});let first=1;
 for(const vp of[{width:844,height:390},{width:375,height:812},{width:1180,height:820}]){const W=vp.width+'x'+vp.height;
  const c=await b.newContext({viewport:vp});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async(first)=>{const pp=window.__pp,Wt=ms=>new Promise(r=>setTimeout(r,ms)),o={},q=s=>document.querySelector(s);
   const set=(st)=>{localStorage.setItem('pixelPigskin.ranked',JSON.stringify(st));pp.RKD.st=null};
   /* an old save (no career): built from its history */
   set({v:1,r:390,g:5,hist:[{me:21,op:7,lv:3.8,d:12,r:390,pl:0},{me:14,op:10,lv:3.7,d:8,r:378,pl:0},{me:3,op:24,lv:3.8,d:-14,r:370,pl:0},{me:0,op:20,lv:3.9,d:-14,r:384,pl:0,ff:1},{me:28,op:3,lv:2,d:null,r:300,pl:1}]});
   const s0=pp.rkcInit(pp.RKD.st||(pp.rkOpen(),pp.RKD.st));o.init=[s0.cw,s0.cl,s0.ws,s0.bs,s0.bw&&s0.bw.m].join(',');
   /* a win to GOLD: rank up, a shield */
   const a1=pp.rkApplyNow(30,0,'game');const st=pp.RKD.st;o.up=a1.up&&st.sh===3&&st.ru&&st.ru.k===3&&st.cw===4&&st.ws===3&&st.bs===3&&st.bw.m===30&&!!st.pkt;o.r1=st.r;
   pp.rkOpen();await Wt(60);o.prot=/RANK PROTECTED: your next loss can't drop you below GOLD/.test(q('#rk').textContent);o.car=!!q('#rk .rkcar')&&/RECORD/.test(q('#rk .rkcar').textContent)&&/4-2/.test(q('#rk .rkcar').textContent)&&/\+30/.test(q('#rk .rkcar').textContent)&&/W3/.test(q('#rk .rkcar').textContent);
   o.rival=/GOLD GRIZZLIES/.test(q('#rk .rkopn').textContent);
   o.carFit=(()=>{const e=q('#rk .rkcar');return e&&e.scrollWidth<=e.clientWidth+1})();
   /* the first loss: held at 400, shield gone */
   st.r=405;const a2=pp.rkApplyNow(0,20,'game');o.held=a2.prot===1&&pp.RKD.st.r===400&&pp.RKD.st.sh===null&&pp.RKD.st.hist[0].r===400&&pp.RKD.st.hist[0].d===400-405&&pp.RKD.st.ws===-1;
   const a3=pp.rkApplyNow(0,20,'game');o.drop=!a3.prot&&pp.RKD.st.r<400&&a3.down;
   /* a win that keeps the rank uses no shield; a shield is used up by a loss that doesn't drop */
   pp.RKD.st.r=495;pp.rkApplyNow(20,0,'game');o.sh2=pp.RKD.st.sh===4;pp.rkApplyNow(10,3,'game');o.keep=pp.RKD.st.sh===4;const a4=pp.rkApplyNow(13,14,'game');o.used=pp.RKD.st.sh===null&&!a4.prot;
   /* placement: no shield */
   set({v:1,r:null,g:0,hist:[]});const a5=pp.rkApplyNow(28,0,'game');o.place=a5.pl&&pp.RKD.st.sh===null&&pp.RKD.st.cw===1;
   /* rivals */
   o.rivals=[100,250,437,512,999,1400].map(r=>pp.rkRival(r).n).join('|');o.rcol=pp.rkRival(437).col.c;o.len=pp.RK_RIVALS.every(n=>n.length<=16);
   o.cr=JSON.stringify(pp.rkcCloudOf());
   /* NEWS from two friends */
   const now=Date.now(),F=pp.FD;F.st='ok';F.busy=false;F.me={uid:'u2',nick:'CHIP',r:437,g:9,code:'482913'};
   F.list=[{uid:'u1',nick:'BOB',r:512,g:30,pk:540,t:now-3e5,cr:{w:20,l:10,ws:4,bs:6,bm:21,ru:4,rut:now-36e5,pkt:now-6e5}},{uid:'u3',nick:'ANN',r:640,g:50,pk:640,t:now-9e9,cr:{w:30,l:20,ws:5,bs:5,bm:14,ru:5,rut:now-9e9,pkt:now-2*864e5}},{uid:'u2',nick:'CHIP',r:437,g:9,mine:1,cr:{w:1,l:0,ws:9,bs:9,bm:3,ru:3,rut:now}}];F.reqs=[];F.out=[];
   const nw=pp.fdNews(F.list,now);o.news=nw.map(x=>x.h.replace(/<[^>]+>/g,'')).join(' | ');pp.fdShow();await Wt(60);o.newsShown=!!q('#fd .fdnews')&&q('#fd .fdnews').children.length===nw.length;
   /* a ranked game plays the rival */
   if(first){set({v:1,r:437,g:9,hist:[]});pp.rkGo();for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap')break;if(G&&G.mode==='kickoff')pp.kickDeep();await Wt(30)}
    const G=pp.G();o.game={n:G&&G.opp&&G.opp.name,c:G&&G.opp&&G.opp.col&&G.opp.col.c,rk:!!(G&&G.rk),mode:G&&G.mode,sv:!!localStorage.getItem("pixelPigskin.rkS")};try{pp.xpOpenNow();await Wt(60);const sb=q('[data-rkx="save"]');if(sb)sb.click();await Wt(120)}catch(e){}}
   return o},first);
  ok(r.init==='3,2,2,2,25',W+' an old save gets its career from the history (W-L 3-2, W2, best W2, best win +25): '+r.init);
  ok(r.up,W+' a win into GOLD: rank up, the shield, the record and streak update');
  ok(r.prot&&r.car,W+' RANKED shows RANK PROTECTED and the career tiles');ok(r.carFit,W+' the career tiles fit');ok(r.rival,W+' the next game names the rival (GOLD GRIZZLIES)');
  ok(r.held,W+' the first loss after the rank-up is held at 400 and the shield is gone');ok(r.drop,W+' the next loss drops below 400');
  ok(r.sh2&&r.keep&&r.used,W+' a win keeps the shield; a loss that would not drop still uses it');ok(r.place,W+' placement gives no shield');
  ok(r.rivals==='COPPER COYOTES|BRONZE BISON|GOLD GRIZZLIES|PLATINUM PUMAS|LEGEND KNIGHTS|HOF MONARCHS'&&r.rcol==='#f2c230'&&r.len,W+' rivals by rank, in the rank colours, 16 letters at most: '+r.rivals);
  ok(/"w":1,"l":0/.test(r.cr),W+' the cloud career: '+r.cr);
  ok(r.news==='BOB is on a 4-game win streak | BOB set a new peak: 540 | BOB reached PLATINUM | ANN set a new peak: 640'&&r.newsShown,W+' NEWS from friends only, newest first, last 7 days: '+r.news);
  if(first)ok(r.game&&r.game.n==='GOLD GRIZZLIES'&&r.game.c==='#f2c230',W+' the ranked game is played against the GOLD GRIZZLIES '+JSON.stringify(r.game));
  ok(!errs.length,W+' no page errors '+errs.slice(0,2).join(' | '));first=0;await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();

/* v4.68 (#149) SCREENSHOT CHECK: keeps the look from drifting. usage: node look.js [--approve [screen ...]] [index.html]
   Walks a fixed list of screens on fixed data (seeded random, a fixed clock, animations and transitions off) at 844x390, 375x812 and 1180x820, dark and
   light (v4.78, #174: every screen, sheets and menus included), and compares each picture with its approved one in tests/look-ok/. A screen that differs by more
   than LOOK_TOL (0.3% of its pixels) is listed, with a side-by-side (approved | now | difference) in tests/look-diff/. It never fails a run
   (exit 0): the release report lists the changes and the owner, or the job that changed them, approves the new pictures:
   node look.js --approve            approves every screen;   node look.js --approve hub-844 home-light-844   approves those.
   Needs pngjs and pixelmatch (npm install --no-save pngjs pixelmatch@5 in /tmp/nm). */
const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),{PNG}=require('pngjs'),pixelmatch=require('pixelmatch');
const args=process.argv.slice(2),APPROVE=args.includes('--approve'),IDX=args.find(a=>/\.html$/.test(a))||'/home/claude/pp/index.html';
const RT_ALL=['home','presnap','calls-simple','calls-basic','calls-advanced'];
const ONLY=APPROVE?args.filter(a=>a!=='--approve'&&!/\.html$/.test(a)):[];
const OK=path.join(__dirname,'look-ok'),DIFF=path.join(__dirname,'look-diff'),TOL=+(process.env.LOOK_TOL||0.003);
fs.mkdirSync(OK,{recursive:true});fs.rmSync(DIFF,{recursive:true,force:true});fs.mkdirSync(DIFF,{recursive:true});
/* the screens: [name, style, theme, steps in the page] */
const LG="const d=pp.stdDraft('LOOK LEAGUE',undefined,false);pp.stdNew(d,1);window.__id=pp.S().id;";
const GAME="pp.xhQuick();await W(300);for(let g=0;g<80&&pp.G().mode!=='presnap';g++){if(pp.G().mode==='kickoff')pp.kickDeep();await W(100)}";
const NEWG=`pp.setSet('n3look','spr');localStorage.setItem('pixelPigskin.n3Card','1');pp.newFranchise('OF',0);pp.HOME.tab='ex';pp.renderHome();await W(200);document.querySelector('[data-xh="engN"]').click();await W(100);document.querySelector('[data-xh="go"]').click();for(let i=0;i<300;i++){const g=pp.G();if(g){try{if(g.mode==='kickoff')pp.kickDeep();if(g.mode==='pbp'){pp.pbpSkip();pp.pbpGo()}if(g.mode==='dcall')pp.dcAutoPick()}catch(e){}if(g.mode==='presnap'&&g.poss==='me'&&!g.bn&&pp.N3.ready)break}await W(100)}await W(600);`;
const SCREENS=[
 ['home','casual','dark','pp.ttlShow(true)'],
 ['home-save','coach','dark',LG+'pp.saveNow();pp.ttlShow(true)'],
 ['hub','coach','dark',LG+'pp.hmPlay(window.__id)'],
 ['standings','coach','dark',LG+'pp.hmPlay(window.__id);document.querySelector(\'#hub [data-go="stand"]\').click()'],
 ['schedule','coach','dark',LG+'pp.hmPlay(window.__id);document.querySelector(\'#hub [data-go="stand"]\').click();await W(150);document.querySelector(\'[data-shs="sc"]\').click()'],
 ['playoffs','coach','dark',LG+'pp.hmPlay(window.__id);document.querySelector(\'#hub [data-go="stand"]\').click();await W(150);document.querySelector(\'[data-shs="po"]\').click()'],
 ['roster','coach','dark',LG+'pp.hmPlay(window.__id);document.querySelector(\'#hub [data-go="ros"]\').click()'],
 ['upgrades','coach','dark',LG+'pp.hmPlay(window.__id);document.querySelector(\'#hub [data-go="up"]\').click()'],
 ['book','coach','dark',LG+'pp.hmPlay(window.__id);document.querySelector(\'#hub [data-go="book"]\').click()'],
 ['settings-casual','casual','dark','pp.openSet()'],
 ['settings-coach','coach','dark',LG+'pp.hmPlay(window.__id);pp.openSet()'],
 ['howto','coach','dark','pp.openHelp()'],['training','coach','dark','pp.trnOpen()'],
 ['quickplay-setup','coach','dark',LG+'pp.hmPlay(window.__id);pp.openExh()'],
 ['presnap','coach','dark',GAME],
 ['calls-simple','standard','dark',GAME+"pp.ofxSet('SIMPLE');pp.openCalls()"],
 ['calls-basic','standard','dark',GAME+"pp.ofxSet('BASIC');pp.openCalls()"],
 ['calls-advanced','coach','dark',GAME+"pp.ofxSet('ADVANCED');pp.openCalls()"],
 ['defense-pick','coach','dark',GAME+'pp.dcAsk(null)'],
 ['stats-empty','coach','dark',LG+"pp.hmPlay(window.__id);pp.glOpen?pp.glOpen():0"],
 ['play-info','standard','dark',GAME+"pp.ofxSet('BASIC');pp.openCalls();await W(250);document.querySelector('#pcs [data-ofi]').click()"],
 ['check','standard','dark',GAME+"document.getElementById('bChk').click()"],
 ['halftime','coach','dark',GAME+'pp.showHalf()'],
 ['game-over','coach','dark',GAME+'pp.endGame()'],
 ['season-end','coach','dark',LG+'pp.hmPlay(window.__id);const S=pp.S();let g=0;while(!S.over&&g++<40)pp.lgSimMine();pp.showSeasonEnd()'],
 ['saves','coach','dark',LG+"pp.saveNow();pp.cgShow('list')"],
 ['look-tab','coach','dark',LG+'pp.hmPlay(window.__id);pp.openLook()'],
 ['designer','coach','dark',LG+'pp.hmPlay(window.__id);pp.openDesigner()'],
 ['tutorial','casual','dark','pp.tutGo()'],
 ['ranked','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,hist:[{me:24,op:10,lv:4.1,d:29,r:437,pl:0},{me:7,op:13,lv:4.3,d:-8,r:408,pl:0},{me:21,op:20,lv:2,d:null,r:205,pl:1}]}));pp.RKD.st=null;pp.rkOpen()`],   /* v5.14 (#245) */
 ['ranked-season','standard','dark',`window.__SEASTART='2020-01-06T05:00:00Z';window.__SEANOW=Date.parse('2020-01-08T05:00:00Z');localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,pk:512,hist:[],sn:0}));pp.RKD.st=null;pp.rkOpen();await W(400)`],   /* v5.69 (#430): the season emblem */
 ['ranked-new','standard','dark',`window.__SEASTART='2020-01-06T05:00:00Z';window.__SEANOW=Date.parse('2020-01-29T05:00:00Z');localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:900,g:9,pk:512,hist:[],sn:0,sb:{0:4}}));pp.RKD.st=null;pp.rkOpen();await W(400)`],
 ['ranked-how','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,hist:[]}));pp.RKD.st=null;pp.rkOpen();await W(100);pp.rkHowOpen()`],   /* v5.17 (#255) */
 ['friends','standard','dark',`const F=pp.FD;F.st='ok';F.busy=false;F.me={uid:'u2',nick:'CHIP',r:437,g:9,code:'482913'};F.list=[{uid:'u1',nick:'ACE OF HEARTS',r:912,g:40},{uid:'u2',nick:'CHIP',r:437,g:9,mine:1},{uid:'u3',nick:'BOB',r:205,g:2},{uid:'u4',nick:'NEWBIE',r:0,g:0}];F.reqs=[{uid:'u5',n:'SAM'}];F.out=[{uid:'u6',n:'DANA'}];pp.fdShow()`],   /* v5.16 (#248) */
 ['ranked-place','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:null,g:0,hist:[]}));pp.RKD.st=null;pp.rkOpen()`],   /* v5.20 (#271 2): before placement */
 ['ranked-prog','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,hist:[{me:24,op:10,lv:4.1,d:29,r:437,pl:0}]}));pp.RKD.st=null;pp.rkOpen();await W(50);pp.rkGo();for(let i=0;i<200;i++){const G=pp.G();if(G&&G.mode==='presnap')break;if(G&&G.mode==='kickoff')pp.kickDeep();await W(30)}pp.xpOpenNow();await W(50);document.querySelector('[data-rkx="save"]').click()`],   /* v5.20 (#271 2): a game in progress */
 ['friends-empty','standard','dark',`const F=pp.FD;F.st='ok';F.busy=false;F.me={uid:'u2',nick:'CHIP',r:0,g:0,code:'263451'};F.list=[{uid:'u2',nick:'CHIP',r:0,g:0,mine:1}];F.reqs=[];F.out=[];pp.fdShow()`],   /* v5.20 (#271 3): no friends yet */
 ['friends-out','standard','dark',`const F=pp.FD;F.st='out';F.busy=false;F.list=null;pp.fdShow()`],   /* v5.20 (#271 3): signed out */
 ['rk-team-unlocks','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,pk:512,hist:[]}));localStorage.setItem('pixelPigskin.rkTeam',JSON.stringify({v:1,n:"MICAH'S MAULERS",c:'#7a1522',d:'#ffc324',u:0,lg:1,st:true,gt:false,fm:false,fl:0,mid:3,ez:0,bd:0}));pp.RKD.st=null;pp.RTE.tab='xt';pp.rtOpenEd()`],   /* v5.21 (#271 4): MY RANKED TEAM, the col tab */
 ['ranked-page','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,pk:512,hist:[]}));localStorage.setItem('pixelPigskin.rkTeam',JSON.stringify({v:1,n:"MICAH'S MAULERS",c:'#7a1522',d:'#ffc324',u:0,lg:1,st:true,gt:false,fm:false,fl:0,mid:3,ez:0,bd:0}));pp.RKD.st=null;pp.rkuOpen()`],   /* v5.21 (#271 4): MY RANKED TEAM, the uni tab */
 ['rk-team-logo','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,pk:512,hist:[]}));localStorage.setItem('pixelPigskin.rkTeam',JSON.stringify({v:1,n:"MICAH'S MAULERS",c:'#7a1522',d:'#ffc324',u:0,lg:1,st:true,gt:false,fm:false,fl:0,mid:3,ez:0,bd:0}));pp.RKD.st=null;pp.RTE.tab='logo';pp.rtOpenEd()`],   /* v5.21 (#271 4): MY RANKED TEAM, the logo tab */
 ['rk-team-fld','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,pk:512,hist:[]}));localStorage.setItem('pixelPigskin.rkTeam',JSON.stringify({v:1,n:"MICAH'S MAULERS",c:'#7a1522',d:'#ffc324',u:0,lg:1,st:true,gt:false,fm:false,fl:0,mid:3,ez:0,bd:0}));pp.RKD.st=null;pp.RTE.tab='fld';pp.rtOpenEd()`],   /* v5.21 (#271 4): MY RANKED TEAM, the fld tab */
 ['rk-team-bd','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,pk:512,hist:[]}));localStorage.setItem('pixelPigskin.rkTeam',JSON.stringify({v:1,n:"MICAH'S MAULERS",c:'#7a1522',d:'#ffc324',u:0,lg:1,st:true,gt:false,fm:false,fl:0,mid:3,ez:0,bd:0}));pp.RKD.st=null;pp.RTE.tab='bd';pp.rtOpenEd()`],   /* v5.21 (#271 4): MY RANKED TEAM, the bd tab */
 ['ranked-team','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,pk:512,hist:[]}));localStorage.setItem('pixelPigskin.rkTeam',JSON.stringify({v:1,n:"MICAH'S MAULERS",c:'#7a1522',d:'#ffc324',u:0,lg:1,st:true,gt:false,fm:false,fl:0,mid:3,ez:0,bd:0}));pp.RKD.st=null;pp.rkOpen()`],   /* v5.21 (#271 4): RANKED with my team on the next-game card */
 ['ranked-stats','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:437,g:9,pk:512,cw:3,cl:1,ws:2,bs:2,bw:{m:21,me:35,op:14},hist:[{me:35,op:14,lv:4.1,d:29,r:437,pl:0}],cs:{v:'5.67',g:4,ff:1,w:3,l:1,pf:84,pa:60,cp:51,at:75,py:640,pt:9,in:3,sk:4,ra:30,ry:126,rt:2,oy:900,tk:5,bp:35,lp:62,lr:24},sl:[{w:1,pf:35,pa:14,cp:20,at:25,py:260,pt:4,in:0,sk:1,ra:9,ry:40,rt:1,oy:260,tk:2,lp:62,lr:24}]}));pp.RKD.st=null;pp.rkOpen();pp.rksOpen()`],   /* v5.67 (#411) */
 ['ranked-prot','standard','dark',`localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:405,g:22,pk:512,sh:3,cw:14,cl:8,ws:3,bs:6,bw:{m:24,me:31,op:7},ru:{k:3,t:Date.now()-36e5},hist:[{me:24,op:10,lv:3.9,d:29,r:405,pl:0,up:1},{me:17,op:13,lv:3.8,d:11,r:376,pl:0},{me:21,op:20,lv:3.7,d:9,r:365,pl:0},{me:3,op:27,lv:3.9,d:-21,r:356,pl:0}]}));pp.RKD.st=null;pp.rkOpen()`],   /* v5.24 (#263) */
 ['friends-news','standard','dark',`const F=pp.FD,n=Date.now();F.st='ok';F.busy=false;F.me={uid:'u2',nick:'CHIP',r:437,g:9,code:'482913'};F.list=[{uid:'u1',nick:'ACE OF HEARTS',r:912,g:40,pk:930,t:n-3e5,cr:{w:30,l:10,ws:5,bs:7,bm:28,ru:8,rut:n-7e6,pkt:n-6e5}},{uid:'u2',nick:'CHIP',r:437,g:9,mine:1},{uid:'u3',nick:'BOB',r:512,g:20,pk:512,t:n-9e7,cr:{w:12,l:8,ws:1,bs:3,bm:14,ru:4,rut:n-9e7,pkt:n-9e7}}];F.reqs=[];F.out=[];pp.fdShow()`],   /* v5.24 (#263) */
 ['daily','standard','dark',`window.__DLDAY=20261218;localStorage.removeItem('pixelPigskin.daily');pp.dlOpen()`],   /* v5.23 (#264) */
 ['daily-done','standard','dark',`window.__DLDAY=20261219;localStorage.setItem('pixelPigskin.daily',JSON.stringify({v:1,d:20261219,s:2,st:4,bs:6,pb:3}));pp.dlOpen('You got 2 stars today.')`],
 ['friends-today','standard','dark',`window.__DLDAY=20261218;const F=pp.FD,n=Date.now();F.st='ok';F.busy=false;F.me={uid:'u2',nick:'CHIP',r:437,g:9,code:'482913'};F.list=[{uid:'u1',nick:'ACE OF HEARTS',r:912,g:40,t:n-3e5,dy:{d:20261218,s:3,st:5,bs:9}},{uid:'u2',nick:'CHIP',r:437,g:9,mine:1},{uid:'u3',nick:'BOB',r:512,g:20,dy:{d:20261218,s:1,st:1,bs:2}},{uid:'u4',nick:'SAM',r:300,g:4}];F.reqs=[];F.out=[];pp.fdShow()`],
 ['lobby','standard','dark',`const OL=pp.OL;OL.seat='h';OL.on=true;OL.code='54321';OL.room={seats:{h:{u:'A',t:1},g:{}},teams:{h:{n:'RIVER KINGS',c:{c:'#1d4ed8',d:'#f2c230'}}},settings:{lv:5,q:90},phase:'lobby'};pp.olLobby()`],
 ['joingame','standard','dark',`const OL=pp.OL;OL.room=null;OL.pv={code:'54321',d:{teams:{h:{n:'BOB',c:{c:'#1d4ed8',d:'#f2c230'}}}}};pp.olJoinView()`],
 ['friends-invite','standard','dark',`pp.ttlShow(true);await W(100);pp.fdPopup({id:'u1_u2',n:'BOB',room:'54321',x:Date.now()+600000})`],
 ['home-invite','standard','dark',`pp.fdCacheSet({iv:[{id:'u1_u2',n:'BOB',room:'54321',x:Date.now()+600000}],rq:0});pp.ttlShow(true)`],
 /* v5.65 (#405): NEW's screens (a touch context, SPRITES: the same men on the same spots every time) */
 ['new-settings','coach','dark',LG+`pp.hmPlay(window.__id);pp.openSet();await W(200);{const b=[...document.querySelectorAll('button')].find(e=>e.offsetParent&&/^MORE SETTINGS|^ALL SETTINGS/i.test(e.textContent.trim()));if(b){b.click();await W(150)}}[...document.querySelectorAll('button,[role=tab]')].find(e=>e.offsetParent&&e.textContent.trim()==='NEW').click()`],
 ['new-more','coach','dark',`pp.newFranchise('OF',0);pp.HOME.tab='ex';pp.renderHome();await W(250);document.querySelector('[data-xh="engN"]').click();await W(150);{const m=document.querySelector('[data-xh="more"]');if(m.getAttribute('aria-expanded')!=='true')m.click()}await W(150);{const e=document.querySelector('[data-n3lk]');if(e)e.scrollIntoView({block:'center'})}`],
 ['new-presnap','coach','dark',NEWG],
 ['new-check','coach','dark',NEWG+`document.getElementById('bChk').click()`],
 ['new-result','coach','dark',NEWG+`pp.snap('pass');for(let i=0;i<400;i++){const e=document.getElementById('n3bn');if(e&&!e.hidden&&pp.G().mode==='banner')break;await W(50)}for(const i of['n3gl','n3ov'])document.getElementById(i).style.visibility='hidden'`],   /* the box and its buttons; the pile behind it moves, so it is left out */
 ...[['navy',{c:'#14213d',d:'#5a1010'}],['redgreen',{c:'#d00000',d:'#00a000'}]].flatMap(([n,tc])=>{const on=`localStorage.setItem('pixelPigskin.teamcol','{"v":1,"on":1}');pp.TM.over=${JSON.stringify(tc)};`;return[['tm-'+n+'-home','coach','dark',LG+on+'pp.saveNow();pp.ttlShow(true)'],['tm-'+n+'-hub','coach','dark',LG+on+'pp.hmPlay(window.__id)'],['tm-'+n+'-presnap','coach','dark',on+GAME]]}),   /* v5.10 (#225 B): TEAM COLORS with two sample teams, HOME, hub and game, 844 dark only */
];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--font-render-hinting=none','--disable-gpu']});const res=[],t0=Date.now();
 for(const vp of[{width:844,height:390},{width:375,height:812},{width:1180,height:820}])for(const th of['dark','light','retro'])for(const[nm,sty,,steps]of SCREENS){if(th==='retro'&&vp.width!==844&&!RT_ALL.includes(nm))continue;if(/^new-(presnap|check|result)$/.test(nm)&&(vp.width===375||th!=='dark'))continue;   /* the field looks the same in every theme; upright a game asks to turn the phone */if(nm.startsWith('tm-')&&(vp.width!==844||th!=='dark'))continue;if(process.env.LOOK_ONLY&&!process.env.LOOK_ONLY.split(',').includes(nm))continue;const id=nm+(th==='light'?'-light':th==='retro'?'-retro':'')+'-'+vp.width;   /* v5.07 (#225 A): RETRO at 844x390 for every screen, at 375 and 1180 for HOME, the game screen and CALL A PLAY */   /* v4.78 (#172 / #174): every screen at the 3 sizes, dark and light */
  const c=await b.newContext({viewport:vp,deviceScaleFactor:1,reducedMotion:'reduce',hasTouch:nm.startsWith('new-')});
  await c.addInitScript(o=>{window.__SEASONS=o},require('./seastub.js'));
  await c.addInitScript(([sty,th])=>{try{localStorage.clear()}catch(e){}localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',sty);localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t:th}));   /* v4.78: the head script reads {v:1,t}; a bare 'light' was read as dark, so the old light pictures were dark */localStorage.setItem('pixelPigskin.sound','0');
   let k=20261214;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};const T=Date.UTC(2026,11,14,23,0,0);let dn=0;const D=Date;
   window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(T+dn)}static now(){return T+dn}};window.__INST=1;
   document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';document.head.appendChild(s)})},[sty,th]);
  const p=await c.newPage();let err='';try{await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp,null,{timeout:30000});
   await p.evaluate(`(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));${steps};await W(450)})()`);await p.waitForTimeout(250)}catch(e){err=String(e.message||e).slice(0,100)}
  const buf=await p.screenshot();await c.close();const okf=path.join(OK,id+'.png');
  if(APPROVE&&(!ONLY.length||ONLY.includes(id)||ONLY.includes(nm))){fs.writeFileSync(okf,buf);res.push([id,'approved',0,err]);continue}
  if(!fs.existsSync(okf)){res.push([id,'new (no approved picture yet)',1,err]);fs.writeFileSync(path.join(DIFF,id+'-new.png'),buf);continue}
  const A=PNG.sync.read(fs.readFileSync(okf)),B=PNG.sync.read(buf);
  if(A.width!==B.width||A.height!==B.height){res.push([id,'size changed',1,err]);continue}
  const D=new PNG({width:A.width,height:A.height}),n=pixelmatch(A.data,B.data,D.data,A.width,A.height,{threshold:.1}),fr=n/(A.width*A.height);
  if(fr>TOL){const S=new PNG({width:A.width*3,height:A.height});for(let y=0;y<A.height;y++)for(const[img,ox]of[[A,0],[B,A.width],[D,A.width*2]])img.data.copy(S.data,(y*S.width+ox)*4,y*A.width*4,(y+1)*A.width*4);
   fs.writeFileSync(path.join(DIFF,id+'.png'),PNG.sync.write(S));res.push([id,'CHANGED '+(fr*100).toFixed(2)+'% of pixels',1,err])}
  else res.push([id,'same',0,err])}
 await b.close();
 for(const[id,st,ch,err]of res)console.log((ch?'LOOK ':'ok   ')+id+': '+st+(err?'  (step error: '+err+')':''));
 const nch=res.filter(r=>r[2]).length;console.log(APPROVE?'LOOK: approved '+res.filter(r=>r[1]==='approved').length+' pictures in '+Math.round((Date.now()-t0)/1000)+' s':'LOOK: '+res.length+' screens in '+Math.round((Date.now()-t0)/1000)+' s, '+(nch?nch+' changed (side-by-sides in tests/look-diff/; approve with node look.js --approve <screen>)':'none changed'));process.exit(0)})();

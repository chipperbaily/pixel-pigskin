/* v4.40 (Dec 14, 2026; bulletin #96, #97, #98): playbook cards mostly picture and a full info screen; OFFENSE / DEFENSE / OPTIONS; filters never clipped; SETTINGS fixes;
   THEIR LAST CALL in its own strip; music half by default and HOME's music note. usage: as v417.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const ctx=async(b,w,h,theme)=>{const c=await b.newContext({viewport:{width:w,height:h}});await c.addInitScript(t=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard');if(t)localStorage.setItem('pixelPigskin.theme',JSON.stringify({v:1,t}))},theme||'');const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);return{c,p,errs}};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});const E=[];
 /* 1: playbook at 375 and 844 */
 for(const [w,h] of [[375,812],[844,390]]){const {c,p,errs}=await ctx(b,w,h);
  const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),q=s=>document.querySelector(s),o={};pp.newFranchise('OF',0);pp.openBook();await W(200);
   const cs=[...document.querySelectorAll('#book .bkc')].slice(0,6);o.cols=new Set(cs.map(c=>Math.round(c.getBoundingClientRect().left))).size;o.pic=Math.min(...cs.map(c=>c.querySelector('canvas').getBoundingClientRect().height/c.getBoundingClientRect().height));
   o.fullw=cs.length?Math.abs(cs[0].querySelector('canvas').getBoundingClientRect().width-cs[0].getBoundingClientRect().width)<6:false;o.cut=cs.filter(c=>{const n=c.querySelector('.bkn1');return n.scrollWidth>n.clientWidth+1}).length;
   o.extra=document.querySelectorAll('#book .bkf,#book .bki,#book .bkdel,#book .dci').length;
   const tb=[...document.querySelectorAll('#book .bktop button')];o.top=tb.map(x=>x.textContent).join();o.one=new Set(tb.map(x=>Math.round(x.getBoundingClientRect().top))).size===1;
   q('#book [data-bkopt]').click();await W(80);o.lv=[...document.querySelectorAll('#book .bkfold button')].map(x=>x.textContent).join();
   q('#book [data-ofx="ADVANCED"]').click();await W(150);o.folded=!q('#book .bkfold');o.fclip=[...document.querySelectorAll('#book .pff button')].filter(x=>x.scrollWidth>x.clientWidth+1).length;
   q('#book [data-pf="cn"]').click();await W(80);o.cclip=[...document.querySelectorAll('#book .pfl button')].filter(x=>x.scrollWidth>x.clientWidth+1).length;o.bytype=[...document.querySelectorAll('#book .pfty button')].map(x=>x.textContent).join();o.hail=[...document.querySelectorAll('#book .pfcn button')].some(x=>x.textContent==='HAIL MARY');
   const s0=q('#book .bkscroll');s0.scrollTop=300;const y0=s0.scrollTop;q('#book .bkc').click();await W(150);o.full=!!q('.dcip.pdwfull')&&!!q('.dcip.pdwfull .pdwbk');o.favOn=!!q('.dcip [data-pw="fav"]');q('.dcip .pdwbk').click();await W(150);o.back=!q('.dcip')&&q('#book .bkscroll').scrollTop===y0;
   q('#book [data-bkside="bd"]').click();await W(150);o.dcards=document.querySelectorAll('#book .bkdb').length;q('#book .bkdb').click();await W(150);o.dfull=!!q('.dcip.pdwfull');q('.dcip .pdwbk').click();await W(100);
   o.sw=document.documentElement.scrollWidth;return o});
  E.push(...errs);
  if(w===375){ok(r.cols===1&&r.fullw,'1: phone portrait: one card per row, the diagram the card\'s width');}
  else ok(r.cols===3,'2: sideways phone: three cards across ('+r.cols+')');
  ok(r.pic>=0.75&&r.cut===0,`3 (${w}): the diagram is at least 75% of the card (${r.pic.toFixed(2)}), no name cut`);
  ok(r.extra===0,`4 (${w}): no star, x or i on the cards`);
  ok(r.top.replace(/ [+−]$/,'')==='OFFENSE,DEFENSE,OPTIONS'&&r.one&&/SIMPLE,BASIC,ADVANCED/.test(r.lv)&&r.folded,`5 (${w}): OFFENSE / DEFENSE / OPTIONS on one line; OPTIONS unfolds the levels, a pick folds (${r.lv})`);
  ok(r.fclip===0&&r.cclip===0&&!/SCREEN/.test(r.bytype)&&!r.hail,`6 (${w}): filter and CONCEPT labels whole; SCREEN not under By type; HAIL MARY under SITUATIONAL`);
  ok(r.full&&r.favOn&&r.back,`7 (${w}): a card opens the full info screen (with ADD TO FAVORITES); BACK returns to the same spot`);
  ok(r.dcards>0&&r.dfull,`8 (${w}): defense cards open the full info screen too`);
  ok(r.sw<=w,`9 (${w}): nothing wider than the screen`);
  await c.close()}
 /* 2: settings at 360, light */
 {const {c,p,errs}=await ctx(b,360,740,'light');const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={};pp.newFranchise('OF',0);pp.HS.set='dev';pp.openSet();await W(250);const g=document.getElementById('gset');
   o.sw=document.documentElement.scrollWidth;o.wide=[...g.querySelectorAll('*')].filter(e=>e.offsetParent&&e.getBoundingClientRect().right>innerWidth+1).length;
   o.railVis=[...g.querySelectorAll('.setr button')].every(b=>b.getBoundingClientRect().right<=innerWidth);const on=g.querySelector('.setr button.on');o.onCol=getComputedStyle(on).color;
   o.note=/You can turn these off\./.test(g.textContent);
   pp.hsSetTab('scr');await W(150);o.th=[...g.querySelectorAll('[data-th]')].filter(b=>b.classList.contains('sel')).length;document.querySelector('[data-th="dark"]').click();await W(50);o.th2=[...g.querySelectorAll('[data-th]')].filter(b=>b.classList.contains('sel')).map(b=>b.dataset.th).join();document.querySelector('[data-th="light"]').click();
   o.ifirst=[...g.querySelectorAll('.crow')].filter(r=>{const i=r.querySelector('.stI'),l=r.querySelector('.stl');return i&&l&&Math.abs(i.getBoundingClientRect().top-l.getBoundingClientRect().top)>14}).length;
   pp.hsSetTab('call');await W(150);o.call=['dfx','ofx','rdp','dcall'].every(k=>g.querySelector('[data-sk="'+k+'"]'));return o});E.push(...errs);
  ok(r.sw<=360&&r.wide===0,'10: SETTINGS > DEVICE never wider than the screen at 360 px');
  ok(r.railVis&&r.onCol==='rgb(27, 34, 54)','11: every category shows on the phone; the light theme\'s selected one is the kit look (ink text on paper, ink underline; v4.76: the kit light rules now apply)');
  ok(r.th===1&&r.th2==='dark','12: only one Theme choice is selected');
  ok(r.ifirst===0,'13: the (i) stays on the label\'s line');
  ok(r.note&&r.call,'14: "You can turn these off."; PLAY CALLING has both levels, DEFAULT CALL and DEFAULT PLAYBOOK');
  await c.close()}
 /* 3: the last-call strip and HOME's music note at 844x390 */
 {const {c,p,errs}=await ctx(b,844,390);const r=await p.evaluate(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms)),o={},R=s=>{const e=document.querySelector(s);return e?e.getBoundingClientRect():null},ov=(a,b)=>a&&b&&a.left<b.right&&b.left<a.right&&a.top<b.bottom&&b.top<a.bottom;
   o.vol=pp.volGet('music');try{pp.ttlShow&&(window.__TITLE=1,pp.ttlShow(true))}catch(e){}await W(100);const mu=document.querySelector('[data-hsmu]');o.mu=!!mu;if(mu){mu.click();await W(50);o.off=pp.volGet('music')===0&&document.querySelector('[data-hsmu]').classList.contains('off');document.querySelector('[data-hsmu]').click();o.on=pp.volGet('music')===18}
   pp.newFranchise('OF',0);pp.openExh();document.querySelector('[data-ex="go"]').click();let g=0;const G=()=>pp.G();while(G().mode!=='presnap'&&g++<3000)pp.update(.2);pp.snap('run');for(let i=0;i<600&&G().mode!=='presnap';i++)pp.update(.05);for(let i=0;i<5;i++)pp.update(.05);await W(100);
   const s=R('#hstrip');o.txt=document.getElementById('hstrip').textContent;o.str=!!s&&!document.getElementById('hstrip').hidden&&s.width>0;o.ovl=['#bMenu','#gh','.rplb','#bChk','#bPlay'].filter(k=>ov(s,R(k))&&k!=='#gh').join();o.belowGh=s&&s.top>=R('#gh').bottom-0.5;
   const sp=document.querySelector('#hstrip .hsr');o.clip=sp.scrollWidth>sp.clientWidth+1;
   G().rev={n:'COVER 3',l:null,d:1};pp.startMyDrive&&pp.startMyDrive(25);for(let i=0;i<3;i++)pp.update(.05);await W(50);o.cleared=!G().rev;return o});E.push(...errs);
  ok(r.vol===18,'15: MUSIC is 18 by default (half of 35)');
  ok(r.mu&&r.off&&r.on,'16: HOME\'s music note turns MUSIC off (struck through) and back on to its level');
  ok(r.str&&/^Their last call: /.test(r.txt)&&!r.ovl&&r.belowGh&&!r.clip,'17: the last call is in its own strip under the scoreboard, clear of MENU / REPLAY / CHECK / CALL PLAY, not cut ('+r.txt+' / '+r.ovl+')');
  ok(r.cleared,'18: a new drive of yours clears the last call');
  await c.close()}
 ok(!E.length,'19: no page errors '+E.join(' | '));
 console.log(fails?`${fails}/${n} FAILED`:`ALL ${n} PASSED`);await b.close();process.exit(fails?1:0)})();

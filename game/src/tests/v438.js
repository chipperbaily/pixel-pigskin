/* v4.38 (Dec 13, 2026; bulletin #93): SETTINGS category rail (home and in game), no Press Start in SETTINGS, PLAYBOOK top bar folds, one filter row with CONCEPT. usage: as v417.js */
const {chromium}=require('playwright');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file:///home/claude/pp/index.html');await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(300);
 const r=await p.evaluate(async()=>{const pp=window.__pp,o={},W=ms=>new Promise(r=>setTimeout(r,ms));
  pp.newFranchise('OF',0);
  o.cats=pp.hsSetTabs().map(x=>x[1]).join();o.gcats=pp.hsSetTabs(true).map(x=>x[1]).join();
  const nav=k=>{const b=document.querySelector('#nav [data-nav="'+k+'"],[data-nav="'+k+'"]');if(b)b.click()};
  pp.openSet&&pp.openSet();if(!document.querySelector('#gset .setr')){nav('set')}await W(150);const g=document.getElementById('gset');
  o.rail=[...g.querySelectorAll('.setr button')].map(x=>x.textContent).join();o.on=(g.querySelector('.setr button.on')||{}).textContent;
  o.sub=document.getElementById('sub').children.length;
  const fonts=new Set();g.querySelectorAll('*').forEach(e=>{if(e.offsetParent!==null||e===g)fonts.add(getComputedStyle(e).fontFamily)});o.press=[...fonts].some(f=>/Press Start/i.test(f));
  const small=[...g.querySelectorAll('.setb .btn, .setr button')].filter(e=>e.offsetParent!==null&&e.getBoundingClientRect().height<43.5).length;o.small=small;
  g.querySelector('.setr [data-setc="snd"]').click();await W(100);o.snd=(g.querySelector('.setr button.on')||{}).textContent+'|'+g.querySelectorAll('.setb .stw').length;
  g.querySelector('.setr [data-setc="dev"]').click();await W(100);o.devTxt=g.querySelector('.setb').textContent;o.dev=!!g.querySelector('[data-fbk]');
  g.querySelector('.setr [data-setc="call"]').click();await W(100);o.call=!!g.querySelector('.setb [data-ofx]')&&!!g.querySelector('.setb [data-dfx]');
  /* in game */
  pp.openExh();document.querySelector('[data-ex="go"]').click();let k=0;while(pp.G().mode!=='presnap'&&k++<5000)pp.update(.1);
  document.getElementById('bMenu').click();await W(100);const sb=document.querySelector('[data-pz="set"]');if(sb)sb.click();await W(150);const z=document.getElementById('pzs');
  o.pz=z?[...z.querySelectorAll('.setr button')].map(x=>x.textContent).join():'';
  if(z){const b2=z.querySelector('.setr [data-pzt="scr"]');if(b2){b2.click();await W(100)}o.pzScr=!!z.querySelector('[data-bq]')}
  /* playbook top bar */
  const BOK=pp.BOK;BOK.sub='bo';BOK.fold=null;o.top0=pp.boTop();
  BOK.fold='bo';o.topO=pp.boTop();BOK.sub='bd';BOK.fold='bd';o.topD=pp.boTop();BOK.fold=null;BOK.sub='bo';
  pp.PF.cn='ALL';pp.PF.ty='ALL';pp.PF.copen=false;o.pf0=pp.pfRows();pp.pfTap('cn');o.pf1=pp.pfRows();pp.pfTap('cn:SCREEN');o.pf2=pp.pfRows();pp.pfTap('ty:ALL');
  return o});
 ok(/^PLAY,PLAY CALLING,SCREEN,SOUND,ACCOUNT,DEVICE(,LEAGUE)?$/.test(r.cats),'1: SETTINGS categories in order (LEAGUE in a league) ('+r.cats+')');
 ok(!/ACCOUNT|LEAGUE/.test(r.gcats)&&/PLAY CALLING/.test(r.gcats),'2: in game no ACCOUNT / LEAGUE ('+r.gcats+')');
 ok(r.rail===r.cats&&r.on==='PLAY'&&r.sub===0,'3: the rail shows on the left, PLAY first, no #sub tabs ('+r.rail+' / '+r.on+' / sub '+r.sub+')');
 ok(!r.press,'4: no Press Start font in SETTINGS');
 ok(r.small===0,'5: every visible SETTINGS button is at least 44 px tall ('+r.small+' smaller)');
 ok(/^SOUND\|[4-9]/.test(r.snd),'6: SOUND category has the sound rows ('+r.snd+')');
 ok(r.dev&&/You can turn these off\./.test(r.devTxt)&&/Saved on this device\./.test(r.devTxt),'7: DEVICE has the FEEDBACK BUTTON and the help-improve heading line');
 ok(r.call,'8: PLAY CALLING has the offense and defense playbook levels');
 ok(/PLAY CALLING/.test(r.pz)&&!/ACCOUNT/.test(r.pz)&&r.pzScr,'9: MENU > SETTINGS uses the same rail; SCREEN has CAMERA ('+r.pz+')');
 ok(/>OFFENSE</.test(r.top0)&&/>DEFENSE</.test(r.top0)&&/>OPTIONS( [+−])?</.test(r.top0)&&!/bkfold/.test(r.top0),'10: PLAYBOOK top bar: OFFENSE, DEFENSE, OPTIONS (v4.40)');
 ok(/data-ofx="SIMPLE"/.test(r.topO)&&/data-ofx="ADVANCED"/.test(r.topO)&&/DESIGNER/.test(r.topO)&&!/data-dfx/.test(r.topO),'11: OFFENSE unfolds SIMPLE / BASIC / ADVANCED / DESIGNER');
 ok(/data-dfx="basic"/.test(r.topD)&&/data-dfx="advanced"/.test(r.topD)&&/KEY/.test(r.topD)&&!/data-ofx/.test(r.topD),'12: on DEFENSE, OPTIONS unfolds BASIC / ADVANCED / KEY');
 ok(/>FORMATION ▾</.test(r.pf0)&&/>CONCEPT ▾</.test(r.pf0)&&/FAVS/.test(r.pf0)&&/MINE/.test(r.pf0)&&!/data-pf="ty:SCREEN"/.test(r.pf0),'13: one filter row, no type row');
 ok(/By type/.test(r.pf1)&&/data-pf="ty:QUICK"/.test(r.pf1)&&!/data-pf="ty:SCREEN"/.test(r.pf1)&&/data-pf="cn:SCREEN/.test(r.pf1),'14: CONCEPT unfolds concepts and a By type part (SCREEN only as a concept, v4.40)');
 ok(/>SCREEN ▾</.test(r.pf2)&&!/By type/.test(r.pf2),'15: a pick folds the list and the label shows it');
 ok(!errs.length,'16: no page errors '+errs.join(' | '));
 console.log(fails?`${fails}/${n} FAILED`:`ALL ${n} PASSED`);await b.close();process.exit(fails?1:0)})();

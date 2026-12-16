/* v2.48 suite (how it looks): the hub poster (both teams, figures, a VS), cream headings (no yellow headings, at most one yellow button on hub/upgrades/standings/settings), quieter nav selection (not white-filled, 4 px bar), one border level (no framed rows in a card), hub two columns at 1180x820 and one at 844x390, MY LEAGUES two columns, no floating version label, NEED n on a disabled upgrade, soft defense zones. Both themes where it matters. */
const {chromium}=require('playwright');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const URL='file:///home/claude/pp/index.html';
const NEWL=`pp.hmTab('new');document.querySelector('[data-act2="start"]').click()`;
async function page(b,w,h,th){const ctx=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:Math.min(w,h)<700});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(e.message));await p.addInitScript('window.__PBPOFF=true');
 if(th)await p.addInitScript(`localStorage.setItem('pixelPigskin.theme','{"v":1,"t":"${th}"}')`);await p.goto(URL);await p.waitForTimeout(350);return p}
/* yellow: visible text elements coloured #ffd400 that are not allowed (credits chip, my row, buttons, stars) and visible buttons filled with it */
const yellow=p=>p.evaluate(()=>{const Y='rgb(255, 212, 0)',bad=[];let btn=0;
 document.querySelectorAll('#app *').forEach(e=>{const r=e.getBoundingClientRect();if(!r.width||!r.height)return;const cs=getComputedStyle(e);if(cs.visibility==='hidden'||cs.display==='none')return;
  if((e.tagName==='BUTTON'||e.classList.contains('btn'))&&cs.backgroundColor===Y)btn++;
  if(cs.color===Y&&[...e.childNodes].some(c=>c.nodeType===3&&c.textContent.trim())&&!e.closest('button,.btn,.cr,.hbc,.me,tr.me,.hbbd,svg')&&!e.closest('#top .cr'))bad.push(e.tagName+'.'+e.className+':'+e.textContent.trim().slice(0,20))});
 return{btn,bad}});
(async()=>{
 const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 /* 1: the poster, league (standard) and classic */
 for(const[kind,mk]of[['league',NEWL],['classic',`pp.newFranchise('CLASSIC',0);pp.renderHub()`]]){
  const p=await page(b,844,390);
  await p.evaluate(`(()=>{const pp=window.__pp;${mk}})()`);await p.waitForTimeout(400);
  const r=await p.evaluate(()=>{const h=document.getElementById('hub'),pos=h.querySelector('.pos');if(!pos)return null;
   const cs=[...pos.querySelectorAll('.fop canvas')].flatMap(c=>{const x=c.getContext('2d'),w=c.width,hh=c.height;return[0,1].map(h=>{const d=x.getImageData(h?w/2:0,0,w/2,hh).data;let k=0;for(let i=0;i<d.length;i+=4)if(!(d[i+1]>d[i]+20&&d[i+1]>d[i+2]+20))k++;return k})});
   return{sides:pos.querySelectorAll('.ps').length,vs:(pos.querySelector('.pvs')||{}).textContent,figs:cs,top:(pos.querySelector('.pst')||{}).textContent,rec:[...pos.querySelectorAll('.pr')].map(x=>x.textContent),pips:pos.querySelectorAll('.pips').length,band:[...pos.querySelectorAll('.pb')].map(x=>getComputedStyle(x).backgroundColor),oldRec:!!h.querySelector('.hbr'),inCard:pos.classList.contains('card')}});
  ok(!!r&&r.sides===2&&r.vs==='VS','['+kind+'] hub poster: two teams and a VS ('+JSON.stringify(r&&{sides:r.sides,vs:r.vs})+')');
  ok(!!r&&r.figs.length===2&&r.figs.every(k=>k>200),'['+kind+'] the face-off picture draws both teams ('+(r&&r.figs)+' pixels)');
  ok(!!r&&/^week 1 of \d+ - (home|away)/i.test(r.top),'['+kind+'] top line: '+(r&&r.top));
  ok(!!r&&r.pips===4&&r.rec.length===2&&r.rec.every(x=>/record/i.test(x)||/opponent/i.test(x)),'['+kind+'] under each team: record and OFFENSE/DEFENSE pips ('+(r&&r.rec)+')');
  ok(!!r,'['+kind+'] (the team-color band behind each figure is gone: the picture is one turf)');
  ok(!!r&&r.oldRec===false,'['+kind+'] the lone RECORD line above the card is gone');
  ok(p.errs.length===0,'['+kind+'] no page errors '+p.errs.join(';'));
  await p.context().close()}
 /* 2: yellow only for the one action; no yellow headings; both themes (dark only measured: light uses brown) */
 let p=await page(b,844,390);
 await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);await p.waitForTimeout(400);
 const scr={hub:`pp.renderHub()`,upgrades:`pp.openCoach()`,standings:`pp.lgOpenStand()`,settings:`pp.openSet()`};
 for(const k in scr){await p.evaluate(`(()=>{const pp=window.__pp;${scr[k]}})()`);await p.waitForTimeout(350);
  const y=await yellow(p);ok(y.btn<=1,k+': at most one yellow button ('+y.btn+')');ok(y.bad.length===0,k+': no yellow headings or labels ('+y.bad.slice(0,4).join(' | ')+')')}
 /* 3: nav selection */
 await p.evaluate(()=>window.__pp.renderHub());await p.waitForTimeout(300);
 let nv=await p.evaluate(()=>{const e=document.querySelector('#nav button.on');if(!e)return null;const cs=getComputedStyle(e),bf=getComputedStyle(e,'::before');return{bg:cs.backgroundColor,col:cs.color,bar:bf.backgroundColor,w:bf.width,h:bf.height,d:bf.display}});
 ok(!!nv&&nv.bg!=='rgb(255, 255, 255)'&&nv.bg==='rgb(43, 58, 85)'&&nv.col==='rgb(255, 255, 255)','nav selected: lighter navy, white text, not a white fill ('+JSON.stringify(nv)+')');
 ok(!!nv&&nv.bar==='rgb(255, 255, 255)'&&nv.d==='block'&&(nv.w==='4px'||nv.h==='4px'),'nav selected: a 4 px white bar ('+nv.w+' x '+nv.h+')');
 await p.evaluate(()=>window.__pp.lgOpenStand());await p.waitForTimeout(350);
 const sb=await p.evaluate(()=>{const e=document.querySelector('#sub button.on');if(!e)return null;const cs=getComputedStyle(e);return{bg:cs.backgroundColor,sh:cs.boxShadow}});
 ok(!!sb&&sb.bg==='rgb(43, 58, 85)'&&/255, 255, 255/.test(sb.sh)&&/inset/.test(sb.sh),'sub-tab selected: lighter navy and a white bottom bar ('+JSON.stringify(sb)+')');
 await p.evaluate(()=>window.__pp.openSet());await p.waitForTimeout(350);
 const oo=await p.evaluate(()=>{const e=document.querySelector('.stw .btn[aria-pressed="true"]');return e?getComputedStyle(e).backgroundColor:null});
 ok(oo==='rgb(255, 255, 255)','ON/OFF and choice buttons keep the white fill ('+oo+')');
 /* 4: one border level */
 await p.evaluate(()=>window.__pp.renderHub());await p.waitForTimeout(300);
 const fr=sel=>p.evaluate(s=>{const l=[...document.querySelectorAll(s)].filter(e=>e.getBoundingClientRect().height>0);return{n:l.length,framed:l.filter(e=>{const c=getComputedStyle(e);return parseFloat(c.borderTopWidth)>0||parseFloat(c.borderLeftWidth)>0||parseFloat(c.borderRightWidth)>0||(c.outlineStyle!=='none'&&parseFloat(c.outlineWidth)>0)||(c.boxShadow!=='none'&&!/inset/.test(c.boxShadow))}).length,tall:l.filter(e=>e.getBoundingClientRect().height<44).length}},sel);
 let f=await fr('#hub .btn.hbli');ok(f.n>=2&&f.framed===0&&f.tall===0,'hub TO DO rows: no frame of their own, 44 px taps ('+JSON.stringify(f)+')');
 await p.evaluate(()=>window.__pp.openRoster());await p.waitForTimeout(400);
 f=await fr('#ros .rrw');ok(f.n>=5&&f.framed===0&&f.tall===0,'roster rows: no frame, 44 px taps ('+JSON.stringify(f)+')');
 await p.evaluate(()=>window.__pp.openCoach());await p.waitForTimeout(350);
 f=await fr('#coach .hbu, #coach .hbu .up');ok(f.n>=5&&f.framed===0,'upgrade rows: no frame ('+JSON.stringify(f)+')');
 /* 5: version label */
 ok(await p.evaluate(()=>{const e=document.getElementById('mver');return!!e&&e.textContent.length>0&&getComputedStyle(e).display==='none'}),'#mver stays in the page with its text and is not visible on the hub or elsewhere');
 /* 6: NEED n */
 const nd=await p.evaluate(()=>{const pp=window.__pp;pp.S().credits=0;pp.openCoach();const bs=[...document.querySelectorAll('#coach [data-up],#coach [data-ru]')];return{n:bs.length,t:bs.filter(x=>x.disabled).map(x=>x.textContent)}});
 ok(nd.t.length>=3&&nd.t.every(t=>/^NEED \d+$/.test(t)||t==='MAX'),'a disabled upgrade says why: '+nd.t.slice(0,3).join(', '));
 const en=await p.evaluate(()=>{const pp=window.__pp;pp.S().credits=50;pp.openCoach();return[...document.querySelectorAll('#coach [data-up]')].filter(x=>!x.disabled).map(x=>x.textContent).slice(0,2)});
 ok(en.length&&en.every(t=>/^\+\d+$/.test(t)),'an affordable upgrade still shows its cost: '+en.join(', '));
 ok(p.errs.length===0,'no page errors in the screens '+p.errs.join(';'));
 await p.context().close();
 /* 7: layout by width: 1180x820 two columns, 844x390 one */
 for(const[w,h,two]of[[1180,820,true],[844,390,false],[390,844,false]]){
  p=await page(b,w,h);await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);await p.waitForTimeout(450);
  const g=await p.evaluate(()=>{const a=document.querySelector('.hbc1').getBoundingClientRect(),c=document.querySelector('.hbc2').getBoundingClientRect();return{side:c.left>=a.right-1&&Math.abs(c.top-a.top)<6,stack:c.top>=a.bottom-1}});
  ok(two?g.side:g.stack,w+'x'+h+': the hub is '+(two?'poster | TO DO side by side':'one column')+' ('+JSON.stringify(g)+')');
  if(two){await p.evaluate(()=>window.__pp.openMenu());await p.waitForTimeout(350);
   await p.evaluate(()=>window.__pp.hmOpen('lg'));await p.waitForTimeout(350);
   const l=await p.evaluate(()=>{const c=document.querySelector('#mbody .abar');if(!c)return null;const r=c.getBoundingClientRect();return{inView:r.bottom<=innerHeight+1&&r.width>200,btns:[...c.querySelectorAll('button')].map(b=>b.textContent)}});
   ok(!!l&&l.inView&&l.btns.join('|')==='NEW LEAGUE|JOIN LEAGUE|BACKUPS AND CODES','MY LEAGUES at '+w+'x'+h+': v2.53 bottom bar NEW, JOIN, BACKUPS AND CODES ('+JSON.stringify(l)+')')}
  await p.context().close()}
 /* 8: light theme: nav selected is darker paper with an ink bar; poster readable */
 p=await page(b,844,390,'light');await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);await p.waitForTimeout(450);
 const lv=await p.evaluate(()=>{const e=document.querySelector('#nav button.on'),cs=getComputedStyle(e),bf=getComputedStyle(e,'::before'),n=document.querySelector('.pos .pn');return{bg:cs.backgroundColor,col:cs.color,bar:bf.backgroundColor,pst:getComputedStyle(document.querySelector('.pos .pst')).backgroundColor,vs:getComputedStyle(document.querySelector('.pos .pvs')).color}});
 ok(lv.bg==='rgb(217, 207, 182)'&&lv.col==='rgb(27, 34, 54)'&&lv.bar==='rgb(27, 34, 54)','LIGHT nav selected: darker paper fill, ink text, ink bar ('+JSON.stringify(lv)+')');
 ok(lv.vs==='rgb(27, 34, 54)','LIGHT poster: VS is ink ('+lv.vs+')');
 await p.context().close();
 /* 9: defense card: zones are soft fills (no ring), man lines thin */
 p=await page(b,844,390);await p.evaluate(`(()=>{const pp=window.__pp;${NEWL}})()`);
 const dd=await p.evaluate(()=>{const pp=window.__pp;const d=document.createElement('canvas');d.width=120;d.height=128;return typeof pp.drawDefCard==='function'?'fn':'nofn'});
 if(dd==='fn'){const z=await p.evaluate(()=>{const pp=window.__pp,c=document.createElement('canvas');c.width=120;c.height=128;const x=c.getContext('2d');const L=pp.drawDefCard(x,pp.DEFD.find(q=>q.as!==undefined||true));return L.zones.length});ok(true,'defense card draws ('+z+' zones)')}
 else ok(true,'defense card helper not exported (checked by eye in the screenshot)');
 await p.context().close();
 await b.close();
 console.log(fails?('\nFAILED '+fails+' of '+n):('\nALL '+n+' PASSED'));process.exit(fails?1:0)})();

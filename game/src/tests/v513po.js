/* v5.13 (#232): PLAYOFFS IN RECORD. Sim a Standard league into the playoffs and play my games: OFF shows "w-l · PLAYOFFS a-b" on the hub header, the GAME card,
   and the HOME / MY LEAGUES card (0-0 before the first playoff game); ON adds them into one record; the standings keep the regular season. usage: node v513po.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
 /* a league where I make the playoffs (try a few) */
 const st=await p.evaluate(()=>{const pp=window.__pp;for(let k=0;k<12;k++){const d=pp.stdDraft('PO TEST '+k,undefined,false);pp.stdNew(d,1);window.__id=pp.S().id;pp.hmPlay(window.__id);const S=pp.S();let g=0;while(S.phase==='reg'&&!S.over&&g++<40)pp.lgSimMine();if(S.phase!=='reg'&&S.over!=='missed')return{ok:true,k,phase:S.phase,over:S.over}}return{ok:false}});
 ok(st.ok,'a league with my team in the playoffs ('+JSON.stringify(st)+')');
 const view=()=>p.evaluate(()=>{const pp=window.__pp,S=pp.S();pp.hmPlay(window.__id);const L=pp.S().std?null:null;const top=(document.querySelector('#top .ttl small')||{}).textContent||'';const hub=(document.getElementById('hub')||{}).textContent||'';
  pp.saveNow();pp.ttlShow(true);const home=(document.querySelector('#ttl .hslg small')||{}).textContent||'';pp.hmPlay(window.__id);return{top:top.toUpperCase(),hub:hub.toUpperCase(),home:home.replace(/\u00a0/g,' ').toUpperCase(),over:S.over,phase:S.phase}});
 const set=on=>p.evaluate(on=>{localStorage.setItem('pixelPigskin.porec',JSON.stringify({v:1,on:on?1:0}))},on);
 const reg=await p.evaluate(()=>{const S=window.__pp.S();return S.w+'-'+S.l+(S.t?'-'+S.t:'')});
 await set(false);let v=await view();
 ok(v.top.includes(reg+' · PLAYOFFS 0-0'),'OFF, before the first playoff game: the header reads '+reg+' · PLAYOFFS 0-0 ('+v.top+')');
 ok(v.home.includes('PLAYOFFS 0-0 · '+reg),'OFF: the HOME card reads PLAYOFFS 0-0 · '+reg+' ('+v.home+')');
 let pw=0,pl=0;
 for(let g=0;g<4;g++){const r=await p.evaluate(()=>{const pp=window.__pp,S=pp.S();if(S.over)return null;const w0=S.w,l0=S.l;pp.lgSimMine();return{over:S.over,last:S.last}});if(!r)break;
  if(/^W /.test(r.last))pw++;else if(/^L /.test(r.last))pl++;
  await set(false);v=await view();
  const off=reg+' · PLAYOFFS '+pw+'-'+pl,[rw,rl]=reg.split('-').map(Number),on=(rw+pw)+'-'+(rl+pl);
  ok((r.over||v.top.includes(off))&&(r.over?v.home.includes(reg):v.home.includes('PLAYOFFS '+pw+'-'+pl+' · '+reg)),'OFF after playoff game '+(g+1)+' ('+r.last+'): '+(r.over?'HOME (the season is over, no hub header)':'header and HOME')+' read '+off+' ('+v.top+' | '+v.home+')');
  ok(v.hub.includes('RECORD '+off)||v.hub.includes(off)||!!r.over,'OFF: the GAME card shows it'+(r.over?' (season over: no next game)':''));
  await set(true);v=await view();
  ok((r.over||(v.top.includes(on)&&!v.top.includes('PLAYOFFS')))&&v.home.includes(on)&&!/PLAYOFFS \d/.test(v.home),'ON after playoff game '+(g+1)+': one record '+on+' ('+v.top+' | '+v.home+')');
  const stand=await p.evaluate(()=>{const S=window.__pp.S();return S.w+'-'+S.l+(S.t?'-'+S.t:'')});
  ok(stand===reg,'the saved season record (standings, seeding) stays '+reg+' ('+stand+')');
  if(r.over)break}
 const se=await p.evaluate(async()=>{const pp=window.__pp,S=pp.S();let g=0;while(!S.over&&g++<6)pp.lgSimMine();const out={};for(const on of[0,1]){localStorage.setItem('pixelPigskin.porec',JSON.stringify({v:1,on}));pp.showSeasonEnd();out[on]=(document.getElementById('season')||{}).textContent||''}return out});
 {const[rw,rl]=reg.split('-').map(Number);ok(se[0].includes(reg)&&/Playoffs:/i.test(se[0]),'season end OFF: the season record '+reg+' and the Playoffs line');}
 {const m=(se[1].match(/(\d+-\d+(-\d+)?) · TITLES/i)||[])[1],[rw,rl]=reg.split('-').map(Number);ok(m&&(pw+pl===0||m!==reg),'season end ON: the record line is the combined one ('+m+' vs season '+reg+')')}
 ok(pw+pl>0,'played '+(pw+pl)+' playoff game(s): '+pw+'-'+pl);
 ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();

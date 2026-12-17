/* v5.10 (#225 B): TEAM COLORS trim. OFF changes nothing; ON gives the header, the primary button, the selected tab and the scoreboard stripe your team's colours at 4.5:1 (stripe 3:1) in dark, light and retro with four sample teams; it follows a team change with no reload; tkS (hbInk) is unchanged. usage: node v510tm.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const TEAMS=[['navy/maroon',{c:'#14213d',d:'#5a1010'}],['yellow/white',{c:'#ffe600',d:'#ffffff'}],['red/green',{c:'#d00000',d:'#00a000'}],['normal',{c:'#1f6feb',d:'#f0f0f0'}]];
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{window.__rgb=s=>{s=String(s).trim();if(/^#[0-9a-f]{6}$/i.test(s))return[1,3,5].map(i=>parseInt(s.substr(i,2),16));const m=s.match(/[\d.]+/g);return m?m.slice(0,3).map(Number):[0,0,0]};window.__lum=([r,g,b])=>{const f=v=>{v/=255;return v<=.03928?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(r)+.7152*f(g)+.0722*f(b)};window.__cr=(a,b)=>{const x=window.__lum(window.__rgb(a)),y=window.__lum(window.__rgb(b));return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  const pp=window.__pp,d=pp.stdDraft('TMTEST',undefined,false);pp.stdNew(d,1);window.__id=pp.S().id;pp.hmPlay(window.__id)});
 /* 1: tkS is the same as before (v5.05 hbInk) */
 const tk=await p.evaluate(()=>{const old=(c,lt)=>{const hx=s=>s.length===4?'#'+[...s.slice(1)].map(x=>x+x).join(''):s,rgb=s=>[1,3,5].map(i=>parseInt(hx(s).substr(i,2),16)),L=s=>window.__lum(rgb(s)),cr=(a,b)=>{const x=L(a),y=L(b);return(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};const bg=lt?'#efe9dc':'#1c2a4a';if(cr(c,bg)>=4.6)return c;const[r,g,b]=rgb(c);for(let t=.1;t<=1.01;t+=.1){const s='#'+[r,g,b].map(v=>Math.round(lt?v*(1-t)+27*t:v+(255-v)*t).toString(16).padStart(2,'0')).join('');if(cr(s,bg)>=4.6)return s}return lt?'#1b2236':'#ffffff'};
  const bad=[];for(const c of['#9f4928','#7f29ae','#1b2a6b','#5a1010','#ffe600','#ffffff','#d00000','#00a000','#1f6feb','#000000','#888888'])for(const lt of[false,true]){const a=window.__pp.hbInk(c,lt),o=old(c,lt);if(a.toLowerCase()!==o.toLowerCase())bad.push(c+(lt?' light ':' dark ')+a+' vs '+o)}return bad});
 ok(!tk.length,'tkS (hbInk) gives the same inks through the shared tcFit '+(tk.length?tk.join('; '):'(22 cases)'));
 /* 2: OFF changes nothing */
 const off=await p.evaluate(()=>{const pp=window.__pp;pp.TM.over={c:'#d00000',d:'#00a000'};pp.hmPlay(window.__id);const h=document.documentElement;return{tm:h.classList.contains('tm'),st:['--c-y','--kt-sel','--tm-sb'].map(v=>h.style.getPropertyValue(v)).join('')}});
 ok(!off.tm&&!off.st,'TEAM COLORS OFF (default): no trim, no colour set');
 await p.evaluate(()=>localStorage.setItem('pixelPigskin.teamcol','{"v":1,"on":1}'));
 for(const th of['dark','light','retro'])for(const[tn,tc]of TEAMS){
  const r=await p.evaluate(([th,tc])=>{const pp=window.__pp;window.ppTheme.set(th);pp.TM.over=tc;pp.hmPlay(window.__id);pp.openSet();const h=document.documentElement,cs=getComputedStyle(h),tp=document.getElementById('top');
   /* a primary button and a selected tab, drawn by the real CSS inside the app */
   let t=document.getElementById('tmprobe');if(!t){t=document.createElement('div');t.id='tmprobe';t.innerHTML='<button class="btn">GO</button><div class="seg"><button class="on">ON</button><button>OFF</button></div>';(document.querySelector('#app .screen.on,#app .screen')||document.getElementById('app')).appendChild(t)}
   const btn=t.querySelector('.btn'),sel=t.querySelector('.seg>button.on');
   const y=cs.getPropertyValue('--c-y').trim(),ks=cs.getPropertyValue('--kt-sel').trim(),sb=cs.getPropertyValue('--tm-sb').trim();
   return{tm:h.classList.contains('tm'),tc:tp&&tp.classList.contains('tc'),tbg:tp?getComputedStyle(tp).backgroundColor:'',y,ks,sb,
    bcr:btn?window.__cr(getComputedStyle(btn).color,getComputedStyle(btn).backgroundColor):null,bbg:btn?getComputedStyle(btn).backgroundColor:'',
    scr:sel?window.__cr(getComputedStyle(sel).color,getComputedStyle(sel).backgroundColor):null,sbg:sel?getComputedStyle(sel).backgroundColor:'',sbc:sb?window.__cr(sb,'#10131c'):0}},[th,tc]);
  const W=th+' / '+tn+': ';
  ok(r.tm&&r.tc,W+'trim on, header in team colours ('+r.tbg+')');
  ok(r.y&&r.bcr>=4.5,W+'primary button '+r.y+' ('+r.bbg+'), text '+(r.bcr||0).toFixed(1)+':1');
  ok(r.scr==null||r.scr>=4.5,W+'selected tab '+r.ks+' ('+r.sbg+'), text '+(r.scr==null?'(none on screen)':r.scr.toFixed(1)+':1'));
  ok(!r.sb||r.sbc>=3,W+'scoreboard stripe '+(r.sb||'(theme)')+' '+r.sbc.toFixed(1)+':1')}
 /* 3: follows a team change with no reload, and the scoreboard shows the stripe in a game */
 const live=await p.evaluate(()=>{const pp=window.__pp,cs=()=>getComputedStyle(document.documentElement).getPropertyValue('--c-y').trim();window.ppTheme.set('dark');pp.TM.over={c:'#1f6feb',d:'#f0f0f0'};pp.hmPlay(window.__id);const a=cs();pp.TM.over={c:'#d00000',d:'#00a000'};pp.hmPlay(window.__id);return[a,cs()]});
 ok(live[0]!==live[1],'a team change redraws the trim with no reload ('+live.join(' -> ')+')');
 const gm=await p.evaluate(async()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick();await new Promise(r=>setTimeout(r,800));const g=document.querySelector('#app.gm .gh');return g?getComputedStyle(g).boxShadow:'(no scoreboard)'});
 ok(/inset/.test(gm),'the game scoreboard has the team stripe ('+gm.slice(0,60)+')');
 await p.evaluate(()=>{localStorage.removeItem('pixelPigskin.teamcol');window.__pp.tmSync()});
 ok(!(await p.evaluate(()=>document.documentElement.classList.contains('tm'))),'turning it OFF takes the trim away at once');
 ok(!errs.length,'no page errors '+errs.slice(0,2).join(' | '));
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();

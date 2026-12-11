const PPV=require('./ver.js');
/* v3.02 check (Dec 6, 2026): a THIRD color on the LOOK screen (TEAM step). + ADD THIRD COLOR makes a THIRD uniform: the third color as the base, the primary as the highlights.
   Run with the playwright shim: NODE_OPTIONS="--require /home/claude/pwshim.js --require /home/claude/t/pbpoff.js" node v302.js */
const {chromium}=require('playwright');const fs=require('fs');
const NEW=process.env.PP_NEW||'file:///home/claude/pp/index.html';
let fails=0,n=0;const ok=(c,m)=>{n++;console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const ctx=await b.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,deviceScaleFactor:2});const p=await ctx.newPage();p.errs=[];p.on('pageerror',e=>p.errs.push(String(e)));
 await p.addInitScript(()=>{window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;try{localStorage.setItem('pixelPigskin.upright','{"v":1,"on":1}')}catch(e){}});
 await p.goto(NEW);await p.waitForTimeout(400);
 ok(await p.evaluate(()=>window.__pp.version)===PPV.cur(),'0: APP_VERSION 3.02');
 ok(PPV.sw('72').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: sw.js pp-v72');
 /* the LOOK screen of the draft league */
 await p.evaluate(()=>{const pp=window.__pp;pp.openMenu();pp.hmTab('cz')});await p.waitForTimeout(300);
 const info=()=>p.evaluate(()=>{const pp=window.__pp,L=pp.hmDraft(),t=L.teams[pp.HOME.cz.team],w=pp.czWd(t),un=pp.czUnis(w);return{third:w.third||null,names:un.map(u=>u.n).join(),col:t.col,
  th:un.findIndex(u=>u.n==='THIRD'),w:JSON.parse(JSON.stringify(w)),btnAdd:!!document.querySelector('#mbody [data-cz="addth"]'),btnRm:!!document.querySelector('#mbody [data-cz="rmth"]'),sw:!!document.querySelector('#mbody [data-csw="e"]'),rows:document.querySelectorAll('#czrows .czur').length}});
 let a=await info();
 ok(a.btnAdd&&!a.btnRm&&!a.sw&&!a.third&&!/THIRD/.test(a.names),'1: no third color: + ADD THIRD COLOR is offered, no THIRD swatch, no THIRD uniform ('+a.names+')');
 const before=a.names;
 await p.click('#mbody [data-cz="addth"]');await p.waitForTimeout(300);
 a=await info();
 ok(/^#[0-9a-f]{6}$/.test(a.third||''),'2: ADD gives a third color ('+a.third+')');
 ok(a.th>=0&&a.names.split(',').length===before.split(',').length+1,'2: one more uniform, named THIRD ('+a.names+')');
 const J=a.w.jersey[a.th],H=a.w.helmet[a.th],P=a.w.pants[a.th],K=a.w.socks[a.th];
 ok(J.main===a.third&&J.trim===a.col.c&&J.a===1&&J.n==='THIRD','3: THIRD jersey: third color base, primary trim');
 ok(H.shell===a.third&&H.stripe===a.col.c&&H.logo===a.col.c&&P.main===a.third&&P.stripe===a.col.c&&K.main===a.third&&K.stripe===a.col.c,'3: helmet, pants and socks: third color base, primary highlights');
 ok(a.col.c!==a.third&&a.col.d!==a.third,'3: the default third color is neither team color');
 ok(a.btnRm&&!a.btnAdd&&a.sw&&a.rows===a.names.split(',').length,'4: the TEAM step shows the THIRD swatch, REMOVE THIRD COLOR and a preview row for each uniform');
 ok(await p.evaluate(()=>!!document.querySelector('#czsh .czsheet')),'4: the color sheet opens on the new third color');
 await p.evaluate(()=>{const b=document.querySelector('#czsh [data-shx]');if(b)b.click()});
 /* pick the third color, then change a team color */
 await p.evaluate(()=>window.__pp.czSetColor('e','#ffc324'));a=await info();
 ok(a.third==='#ffc324'&&a.w.jersey[a.th].main==='#ffc324'&&a.w.helmet[a.th].shell==='#ffc324'&&a.w.jersey[a.th].trim===a.col.c,'5: a picked third color rebuilds THIRD');
 const pc='#2b66ff';await p.evaluate(c=>window.__pp.czSetColor('c',c),pc);a=await info();
 ok(a.third==='#ffc324'&&a.w.jersey[a.th].main==='#ffc324'&&a.w.jersey[a.th].trim===pc&&a.w.pants[a.th].stripe===pc,'6: a new primary color keeps the third color and becomes its highlights');
 /* my own uniforms: the limit is one higher with a third */
 const mx=await p.evaluate(()=>{const pp=window.__pp,L=pp.hmDraft(),t=L.teams[pp.HOME.cz.team];pp.hmTab('cz');pp.HOME.cz.step='ward';pp.renderHome();let k=0;for(let i=0;i<8;i++){const b=document.querySelector('#mbody [data-wnew]');if(!b||b.disabled)break;b.click();k++}return{k,n:pp.czUnis(pp.czWd(t)).length,own:pp.czUnis(pp.czWd(t)).filter(u=>u.own).length}});
 ok(mx.n===7||mx.n===6+1,'7: with a third color a team holds one more uniform than before ('+mx.n+'; own '+mx.own+')');
 const names=await info();ok(/THIRD/.test(names.names)&&names.third==='#ffc324','7: the third color is still there after making uniforms of my own');
 /* kept in the league record */
 const lo=await p.evaluate(()=>{const pp=window.__pp,L=pp.hmDraft(),i=pp.HOME.cz.team,x=L._std&&L._std.teams&&L._std.teams[i];return x&&x.lo&&x.lo.wd?x.lo.wd.third:null});
 ok(lo==='#ffc324','8: the draft league record keeps the third color ('+lo+')');
 /* remove */
 await p.evaluate(()=>{const pp=window.__pp;pp.HOME.cz.step='team';pp.renderHome()});await p.waitForTimeout(150);
 await p.click('#mbody [data-cz="rmth"]');await p.waitForTimeout(250);a=await info();
 ok(!a.third&&!/THIRD/.test(a.names)&&a.btnAdd&&!a.btnRm&&!a.sw,'9: REMOVE THIRD COLOR takes the color and its uniform away ('+a.names+')');
 /* reset keeps, random colors clears */
 await p.click('#mbody [data-cz="addth"]');await p.waitForTimeout(200);await p.evaluate(()=>{const b=document.querySelector('#czsh [data-shx]');if(b)b.click()});
 await p.click('#mbody [data-cz="runi"]');await p.waitForTimeout(200);a=await info();
 ok(!!a.third&&/THIRD/.test(a.names),'10: RESET UNIFORM keeps the third color');
 await p.click('#mbody [data-cz="rcol"]');await p.waitForTimeout(200);a=await info();
 ok(!a.third&&!/THIRD/.test(a.names),'10: RANDOM COLORS clears it (the colors it was made for are gone)');
 /* a started league: the third color goes into the league save */
 const sv=await p.evaluate(()=>{const pp=window.__pp;pp.lgNew(pp.lgMake('T302','NFL'),3);const S=pp.S();pp.openMenu();pp.hmTab('cz');pp.HOME.cz.src=S.id;pp.HOME.cz.team=S.lg.me;pp.renderHome();return S.id});await p.waitForTimeout(250);
 await p.click('#mbody [data-cz="addth"]');await p.waitForTimeout(300);
 const st=await p.evaluate(()=>{const pp=window.__pp,S=pp.S(),L=S.lg,t=L.teams[L.me],w=pp.czWd(t);const x=S.std&&S.std.teams[L.me];return{third:w.third,lo:x&&x.lo&&x.lo.wd?x.lo.wd.third:null,names:pp.czUnis(w).map(u=>u.n).join(),std:!!S.std}});
 ok(!!st.third&&/THIRD/.test(st.names),'11: a started league: the THIRD uniform is there ('+st.names+')');
 ok(!st.std||st.lo===st.third,'11: a started Standard league record keeps it ('+st.lo+')');
 /* the preview painted */
 const pt=await p.evaluate(()=>{const c=document.querySelector('#czrows canvas[data-czr]');return !!c&&c.width>0});ok(pt,'12: the uniform preview rows are drawn');
 ok(!p.errs.length,'no page errors '+p.errs.slice(0,2).join('|'));
 await b.close();console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)})();

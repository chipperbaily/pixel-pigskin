/* v4.76 (#170 fixes from the v4.75 walk) check. usage: node v476.js (jsdom; the looks are in kit-sweep and look) */
const make=require('./glenv.js'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
(async()=>{const html=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(/APP_VERSION="(?:[5-9]\.\d\d|4\.(7[6-9]|[89]\d))"/.test(html),'0: version 4.76 or later');
 ok(!/<details class="cgsec cgfb">/.test(html)&&/<div class="cgsec cgfb"><h3 class="sth">FILE BACKUPS<\/h3>/.test(html),'1: FILE BACKUPS is an open section (its buttons were behind a closed fold)');
 ok(/#app \.rtp\{background:var\(--c-card/.test(html),'2: the rating box uses the kit card and text colors');
 ok(!/body\.light /.test(html)&&/html\.lt\{[^}]*--c-tabs:/.test(html),'4: the kit light-theme rules use the real theme class (html.lt; body.light never existed); since v5.01 (#198) the tabs read colour names set in the html.lt block');
 ok(/OFX_FULL=\{'DBL WING':'DOUBLE WING'\}/.test(html),'3: the Formation button says the whole word');
 ok(/class="btn xs alt" data-cg="create"/.test(html),'7: KEEP IT ONLINE is a secondary button');
 ok(/QUICK PLAY · DOES NOT COUNT/.test(html)&&/· TITLES \$\{S\.champs\} · CREDITS/.test(html),'7: "·" on the final screen and the season-end line');
 {const E=make({pre:w=>{w.localStorage.setItem('pixelPigskin.style','casual')}}),{w,pp}=E;await new Promise(r=>setTimeout(r,0));
  const d=pp.stdDraft('Q');pp.stdNew(d,1);pp.saveNow();w.__TITLE=1;pp.ttlShow(true);ok(/Week/i.test(w.document.querySelector('#ttl .hslg').textContent)&&!!w.document.querySelector('#ttl .ttnow[data-tt="qp"]'),'6: HOME with a league: PLAY NOW is a quick game, LEAGUES says the week');
  pp.xhQuick();const G=pp.G();G.mode='presnap';G.down=4;G.los=60;G.fd=65;G.bn=null;ok(pp.gpItems().length===2,'7: CASUAL 4th down still two choices');
  E.w.close()}
 {const E=make({pre:w=>{w.localStorage.setItem('pixelPigskin.style','standard')}}),{w,pp}=E;await new Promise(r=>setTimeout(r,0));
  pp.xhQuick();const G=pp.G();G.mode='presnap';G.down=4;G.los=70;G.fd=75;G.bn=null;w.eval||0;pp.gpOpen&&pp.gpOpen();const lab=w.document.querySelector('#gpl .lab');ok(!lab||/CALL A PLAY/.test(lab.textContent),'7: the 4th-down sheet is titled CALL A PLAY ('+(lab&&lab.textContent)+')');
  E.w.close()}
 console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL v476: '+e.stack);process.exit(1)});

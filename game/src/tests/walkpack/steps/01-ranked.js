// RANKED (v5.14-v5.23): placement, the +18 win by 1 at 270 (#286, v5.25), the career line, a forfeit at placement, nothing outside ranked changes.
localStorage.removeItem('pixelPigskin.ranked');pp.RKD.st=null;
const keep=()=>Object.keys(localStorage).filter(k=>!/ranked|rkTeam|daily|rkq|fdCache/.test(k)).sort().map(k=>k+'='+localStorage.getItem(k)).join('|');
const before=keep();
const a=pp.rkApply(24,10);ok(a.pl&&pp.rkLoad().r===270,'placement 24-10 lands at '+pp.rkLoad().r+' (want 270)');
const b=pp.rkApply(14,13);ok(b.r1-b.r0===pp.rkDelta(270,14,13)&&b.r1-b.r0===18,'a win by 1 at 270: '+(b.r1-b.r0)+' (want +18, the #286 table)');
const st=pp.rkLoad();ok(st.cw===2&&st.cl===0&&st.ws===2,'career after two wins: '+st.cw+'-'+st.cl+', streak W'+st.ws);
ok(keep()===before,'nothing outside ranked changed (credits, leagues, settings)');
pp.rkOpen();await W(200);const t=document.querySelector('#rk')?document.querySelector('#rk').innerText:'';
ok(/RECORD/.test(t)&&/2-0/.test(t)&&/BEST WIN/.test(t),'RANKED shows the career tiles (RECORD 2-0, BEST WIN)');
ok(/NEXT GAME/.test(t)&&/(COYOTES|BISON|STALLIONS|GRIZZLIES|PUMAS|SERPENTS|DRAGONS|ACES|KNIGHTS|MONARCHS)/.test(t),'the next game names the rival team');
localStorage.removeItem('pixelPigskin.ranked');pp.RKD.st=null;const f=pp.rkApply(0,20,'ff');
ok(pp.rkLoad().r===100,'a forfeited placement lands at '+pp.rkLoad().r+' (want 100)');
pp.rkOpen();await W(200);const t2=document.querySelector('#rk').innerText;
ok(/FORFEIT/.test(t2)&&/placed 100/i.test(t2),'LAST GAMES reads FORFEIT and "placed 100"');
ok(/Lose by 1\s*[−-]?0\b/.test(t2.replace(/\n/g,' '))||/Lose by 1\s*0/.test(t2.replace(/\n/g,' ')),'stakes at 100 respect the floor (Lose by 1: 0)');

// STREAMLINE, part 1 (#513, #521, v5.83). By touch: tests/v583.js.
ok(/(ROOKIE|AMATEUR|PRO|ALL-PRO|LEGEND) · \d+/.test(pp.lvTxt(5))&&pp.lvTxt(5)==='PRO · 5','one level name: '+pp.lvTxt(5));
pp.setSet('engine','classic');pp.openMenu();pp.HOME.tab='ex';pp.XH.more=true;pp.renderHome();await W(200);
ok([...document.querySelectorAll('.xhrows .crow')].length===4&&!document.querySelector('.xhmo').open,'QUICK PLAY > MORE: four rows, the rest folded');pp.XH.more=false;
pp.HOME.tab='lg';pp.renderHome();await W(100);ok(!/OPEN A LEAGUE FROM A CODE/.test(document.getElementById('menu').innerText)&&/JOIN A FRIEND'S LEAGUE/.test(document.getElementById('menu').innerText),'LEAGUES: three buttons');
const cam=localStorage.getItem('pixelPigskin.n3Cam');localStorage.removeItem('pixelPigskin.n3Cam');ok(pp.setGet('n3cam')==='classic','GRIDIRON starts with PIXEL VIEW');if(cam)localStorage.setItem('pixelPigskin.n3Cam',cam);

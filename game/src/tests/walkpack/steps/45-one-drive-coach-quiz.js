// ONE DRIVE, COACH ONLY, the coverage quiz and the pack's rows on a new phone (#540, #532, v5.85). By touch: tests/v585.js and v585b.js.
pp.openHome();await W(200);{const t=document.querySelector('#ttl [data-tt="qp"]')||document.querySelector('#ttl [data-tt="now"]');ok(!!t,'HOME: PLAY NOW')}
pp.HOME.tab='ex';pp.renderHome();await W(300);{const m=document.querySelector('[data-xh="more"]');if(m){m.click();await W(400)}const r=[...document.querySelectorAll('.xhrows .stl')].map(e=>e.textContent.toUpperCase());ok(r.includes('GAME')&&r.includes('QB'),'QUICK PLAY > MORE has GAME and QB: '+r.join(', '))}
ok(pp.pkoList().some(e=>e.id==='style')&&pp.pkoList().some(e=>e.id==='cam_preset'),'the play pack\'s rows are known before a GRIDIRON game');
ok(!!pp.SWQ&&!!pp.QPX&&!!pp.OD,'ONE DRIVE, the quiz and the swipe are in the page');

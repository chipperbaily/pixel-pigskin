// ALL RANKS (#543) and the two cards for friends (#515), v5.86. By touch: tests/v586.js.
pp.openHome();await W(200);{const b=document.querySelector('#ttl [data-tt="rk"]');b.click();await W(400);const a=document.querySelector('#rk [data-rka="o"]');ok(!!a,'RANKED: ALL RANKS link');a.click();await W(600);ok(document.querySelectorAll('#rkall .rka').length===10,'ten ranks');document.querySelector('[data-rka="x"]').click();await W(200);ok(!document.getElementById('rkall').classList.contains('on'),'BACK')}
ok(!!pp.FRN,'the Home Screen card and the season line are in the page');
ok(!!pp.N3S,'GRIDIRON has its play sounds (#535)');

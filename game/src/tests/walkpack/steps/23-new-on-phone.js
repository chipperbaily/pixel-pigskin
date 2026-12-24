// NEW ON PHONES (#360, v5.48): the QUICK PLAY set-up shows CLASSIC / NEW (with its download size) exactly where NEW can run: a touch phone or tablet with 3D, or a computer with a mouse and a wide window. (The 3D game on a phone is checked by tests/v548.js.)
pp.HOME.tab='ex';pp.renderHome();await W(400);
const want=pp.n3CanOffer(),ch=!!document.querySelector('[data-xh="engN"]'),line=(document.querySelector('.n3chl')||{}).textContent||'';
const touch=matchMedia('(pointer: coarse)').matches;
ok(ch===want&&(!ch||/MB/.test(line)),'NEW choice '+(ch?'shown with its size ('+line.slice(0,60)+')':'not shown')+' on this device (touch '+touch+', width '+innerWidth+')');

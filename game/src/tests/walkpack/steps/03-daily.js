// DAILY CHALLENGE (v5.23 #264, v5.24 #278): the same day gives the same challenge; real football scores; the screen; HOME's DAILY button.
const A=JSON.stringify(pp.dlMake(20261218)),B=JSON.stringify(pp.dlMake(20261218));ok(A===B,'the same day gives the same challenge');
const real=new Set([0,3,6,7,9,10,13,14,16,17,20,21,23,24,27,28,30,31]);let bad=0,types=new Set();
for(let i=0;i<120;i++){const d=new Date(Date.UTC(2026,11,1)+i*864e5),n=d.getUTCFullYear()*10000+(d.getUTCMonth()+1)*100+d.getUTCDate(),c=pp.dlMake(n);types.add(c.k);if(!real.has(c.sit.me)||!real.has(c.sit.op))bad++}
ok(types.size===6&&!bad,'120 days: '+types.size+' types, '+bad+' days with a score football can\'t make');
localStorage.removeItem('pixelPigskin.daily');pp.dlOpen();await W(200);const t=document.querySelector('#dl').innerText;
ok(/TODAY'S CHALLENGE/.test(t)&&/PLAY TODAY'S CHALLENGE/.test(t)&&/STARS/.test(t),'DAILY shows the challenge, the star rules and PLAY');
const sit=document.querySelector('#dl .dlsit').textContent;ok(!/\b\d+-\d+\b/.test(sit)||/(DOWN|UP|TIED) /.test(sit),'the situation line: '+sit);
pp.ttlShow(true);await W(150);const hb=document.querySelector('#ttl [data-dly="open"]');ok(!!hb&&!!hb.querySelector('.fddot'),'HOME has DAILY with a dot (not played today)');

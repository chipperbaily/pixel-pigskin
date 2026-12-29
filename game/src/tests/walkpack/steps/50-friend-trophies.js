// A FRIEND'S TROPHIES (#636, v6.19): a friend's profile shows the rings and league titles he shares, his shelf opens his trophies, BACK comes home to the profile. Uniform styles survive the text a friend game sends.
const F0=pp.FD.list,q=s=>(document.querySelector(s)||{textContent:''}).textContent.replace(/\s+/g,' ').trim(),tap=async s=>{const e=document.querySelector(s);if(!e){ok(false,'no '+s);return}e.click();await W(150)};
pp.FD.list=[{uid:'w1',nick:'WALKER',r:640,g:30,pk:640,rg:'1:1:5,2:3:5,0:0:0,0:0:0,0:0:0,0:0:0,0:0:0,0:0:0,0:0:0,0:0:0',ti:'[["a","PIXEL LEAGUE","IRONMEN",[1,2]]]'}];
pp.PRF.open('w1');await W(200);ok(document.querySelectorAll('.prft .trosh>*').length===4,'two rings and two cups on the shelf: '+q('.prfl'));await tap('.prft');
ok(/WALKER'S TROPHIES/.test(q('#tro h1'))&&/3 titles/.test(q('.tro1.ri'))&&/2 in 1 league/.test(q('.tro1.lg')),q('.troom'));await tap('[data-tro="go:lg"]');ok(/Seasons 1 and 2/.test(q('.trol')),q('.trol'));await tap('[data-tro=back]');await tap('[data-tro=back]');ok(/WALKER/.test(q('.prfi')),'BACK: his profile');
pp.PRF.shut();pp.FD.list=F0;

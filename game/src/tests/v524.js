/* v5.24 (#278): the v5.23 walk nits. Career tile labels at least 11 px (844x390, 375x812); DAILY scores are real football totals and read
   'DOWN 10 (14-24)'; HOW TO PLAY on one line on HOME at 375x812. usage: node v524.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 for(const vp of[{width:844,height:390},{width:375,height:812}]){const W=vp.width+'x'+vp.height;const c=await b.newContext({viewport:vp});
  await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','standard')});
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto(URL);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(async()=>{const pp=window.__pp,Wt=ms=>new Promise(r=>setTimeout(r,ms)),o={};
   localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:405,g:22,pk:512,sh:3,cw:14,cl:8,ws:3,bs:6,bw:{m:24,me:31,op:7},hist:[{me:24,op:10,lv:3.9,d:29,r:405,pl:0}]}));pp.RKD.st=null;pp.rkOpen();await Wt(80);
   o.lab=Math.min(...[...document.querySelectorAll('#rk .rkct small')].map(e=>parseFloat(getComputedStyle(e).fontSize)));o.labN=document.querySelectorAll('#rk .rkct small').length;
   o.labWrap=[...document.querySelectorAll('#rk .rkct small')].every(e=>e.getClientRects().length===1);
   pp.ttlShow(true);await Wt(80);const h=document.querySelector('[data-tt="help"]'),lh=parseFloat(getComputedStyle(h).lineHeight)||16;
   o.help=h?{h:h.scrollHeight,fs:parseFloat(getComputedStyle(h).fontSize),fit:h.scrollWidth<=h.clientWidth+1,one:document.createRange&&(()=>{const rg=document.createRange();rg.selectNodeContents(h);return rg.getClientRects().length})()}:null;
   const real=new Set([0,3,6,7,9,10,13,14,16,17,20,21,23,24,27,28,30,31,34,35]);let bad=[],fmt=true,d=20261201;
   for(let i=0;i<400;i++){const ch=pp.dlMake(d),f=ch.sit;if(['2MIN','FGR','CB','KILL'].includes(ch.k)){if(!real.has(f.me)||!real.has(f.op))bad.push(d+':'+f.me+'-'+f.op);
     const line=document.createElement('div');}
    const[y,m,dd]=[Math.floor(d/10000),Math.floor(d/100)%100,d%100];const u=new Date(Date.UTC(y,m-1,dd)+864e5);d=u.getUTCFullYear()*10000+(u.getUTCMonth()+1)*100+u.getUTCDate()}
   o.bad=bad.slice(0,5);
   const find=k=>{let d=20261201;for(let i=0;i<400;i++){if(pp.dlMake(d).k===k)return d;const[y,m,dd]=[Math.floor(d/10000),Math.floor(d/100)%100,d%100];const u=new Date(Date.UTC(y,m-1,dd)+864e5);d=u.getUTCFullYear()*10000+(u.getUTCMonth()+1)*100+u.getUTCDate()}};
   window.__DLDAY=find('CB');pp.dlOpen();await Wt(60);o.cb=document.querySelector('#dl .dlsit').textContent;
   window.__DLDAY=find('KILL');pp.dlOpen();await Wt(60);o.kill=document.querySelector('#dl .dlsit').textContent;
   const d2=find('2MIN');o.mk2=[pp.dlMake(d2).sit.me,pp.dlMake(d2).sit.op];o.diff2=pp.dlMake(d2).sit.op-pp.dlMake(d2).sit.me;
   return o});
  ok(r.labN===4&&r.lab>=11&&r.labWrap,W+': career tile labels '+r.lab+' px (min 11), one line each');
  if(vp.width===375)ok(r.help&&r.help.one===1&&r.help.fit&&r.help.fs>=12,W+': HOW TO PLAY on one line '+JSON.stringify(r.help));
  ok(!r.bad.length,W+': DAILY scores are real football totals over 400 days '+r.bad.join(' '));
  ok(/DOWN 10 \(\d+-\d+\)/.test(r.cb)&&/UP 3 \(\d+-\d+\)/.test(r.kill),W+': "'+r.cb+'" / "'+r.kill+'"');
  ok(r.diff2>=3&&r.diff2<=6,W+': TWO-MINUTE trails by 3-6 ('+r.mk2.join('-')+')');
  ok(!errs.length,W+': no page errors '+errs.slice(0,2).join(' | '));await c.close()}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();

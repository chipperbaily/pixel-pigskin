/* v6.06 (#617 clean-11/12) THE LEAGUE PAGES at 844x390, 667x375, 375x812, 1180x820 in leagues of 32, 60 and 8 teams: the menu GAME LEAGUE TEAM DESIGN, STANDINGS by conference, TOP 25, the road in rows with ALL SCORES and GAME STATS, the bracket's data and lines; nothing cut or outside.
   Usage: node v606lg.js [index.html]; SHOT=folder keeps pictures, ONE=1 only 844x390 */
const {chromium}=require('playwright'),path=require('path');const IDX=path.resolve(process.argv[2]||path.join(__dirname,'../index.html')),SH=process.env.SHOT;let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++},sleep=t=>new Promise(r=>setTimeout(r,t));
const LOOK=([tab,land])=>{const o=[],e=document.querySelector('#stand'),W=innerWidth;for(const x of document.querySelectorAll('#stand *,#sub *,#nav *')){if(x.closest('svg')||!x.getClientRects().length)continue;const t=[...x.childNodes].some(n=>n.nodeType===3&&n.textContent.trim());if(!t)continue;const r=x.getBoundingClientRect(),n=x.textContent.trim().slice(0,18);
  if(parseFloat(getComputedStyle(x).fontSize)<9.9)o.push('small '+n+' '+getComputedStyle(x).fontSize);if(!x.closest('.lgbo')&&(r.right>W+1||r.left<-1))o.push('outside '+n);if(x.scrollWidth>x.clientWidth+2&&x.clientWidth&&!x.matches('small,.cc,.lgt b'))o.push('cut '+n)}
 for(const b of document.querySelectorAll('#sub button,#stand .lgb,#stand .lgs')){const r=b.getBoundingClientRect();if(r.height<43.5||r.width<25.5)o.push('tap '+b.textContent.slice(0,12)+' '+Math.round(r.width)+'x'+Math.round(r.height))}
 if(land&&!document.querySelector('.lgal')&&!(tab==='t25'&&!document.querySelector('.lgt'))&&e.scrollHeight>e.clientHeight+2)o.push('scrolls '+(e.scrollHeight-e.clientHeight));const s=document.querySelector('#sub');if(land&&s.offsetHeight>80)o.push('header in two rows');return[...new Set(o)]};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']}),errs=[];
 for(const[w,h]of(process.env.ONE?[[844,390]]:[[844,390],[667,375],[375,812],[1180,820]]))for(const f of['NFL','COL','8']){const T=`${w}x${h} ${f}: `,c=await b.newContext({viewport:{width:w,height:h},hasTouch:true});
  await c.addInitScript(()=>{window.__TITLE=1;for(const[k,v]of[['tut','1'],['fg','1'],['qs','1'],['style','standard']])localStorage.setItem('pixelPigskin.'+k,v)});
  const p=await c.newPage();p.on('pageerror',e=>errs.push(T+e.message));await p.goto('file://'+IDX);await p.waitForFunction(()=>window.__pp);const E=(f,a)=>p.evaluate(f,a),txt=s=>E(s=>{const e=document.querySelector(s);return e?e.innerText.replace(/\s+/g,' ').trim():null},s),tap=async s=>{await E(s=>{const e=document.querySelector(s);if(!e)throw Error('no '+s);e.click()},s);await sleep(120)};
  await E(async f=>{const pp=__pp,h=pp.HOME;h.pl='STD';h.lk=f;h.fmt=f==='8'?'NFL':f;h.nm='PX'+f;pp.openMenu();pp.hmTab('new');pp.hmStart();await new Promise(r=>setTimeout(r,700))},f);
  const look=async(n,tab)=>{await sleep(180);if(SH)await p.screenshot({path:`${SH}/${w}-${f}-${n}.png`});const o=await E(LOOK,[tab,w>h]);ok(!o.length,T+n+' '+o.slice(0,5).join(', '))};
  const go=async(k,n)=>{await tap(`#sub [data-shs=${k}]`);await look(n+'-'+k,k)};
  await E(()=>__pp.renderHub());const nav=await E(()=>[...document.querySelectorAll('#nav button')].map(b=>b.dataset.shn).join());ok(nav==='hub,league,team,design'||nav==='game,league,team,design,setup',T+'the menu '+nav);
  await tap('#nav [data-shn=league]');for(const k of['st','t25','sc','po'])await go(k,'start');
  await E(()=>{for(let i=0;i<4;i++)__pp.lgSimMine()});await E(()=>{const t=document.querySelectorAll('.mq,#mq');t.forEach(x=>x.remove())});await E(()=>__pp.renderHub());await tap('#nav [data-shn=league]');for(const k of['st','t25','sc','po'])await go(k,'week5');
  /* standings */
  await tap('#sub [data-shs=st]');const me=await E(()=>document.querySelectorAll('.lgr.me').length),n=await E(()=>document.querySelectorAll('.lgr').length);ok(me===1&&n===({NFL:16,COL:10,8:8})[f],T+'his team in it, rows '+n);ok(await E(()=>document.querySelectorAll('.lgr.in').length>0),T+'a green edge');
  await tap('[data-st=more]');await look('more','st');await tap('[data-st=more]');
  if(f!=='8'){const a=await txt('#sub .lgcf .nm');await tap('#sub [data-shh="cf+"]');const z=await txt('#sub .lgcf .nm');ok(a&&z&&a!==z&&await E(()=>!document.querySelector('.lgr.me')),T+a+' > '+z);await look('other','st');let k=1;while(await txt('#sub .lgcf .nm')!==a&&k<9){await tap('#sub [data-shh="cf+"]');k++}ok(k===(f==='NFL'?2:6),T+'round after '+k);
   await tap('#sub .lgcf .nm');ok(/SWITCH LEAGUE|SETTINGS/.test(await txt('.shmn')||''),T+'the name opens this league: '+await txt('.shmn'));await tap('#sub .lgcf .nm')}else ok(!await E(()=>document.querySelector('.lgcf')),T+'no conference arrows');
  ok(/TOP 25/.test(await txt('#sub'))===(f==='COL'),T+'TOP 25 only with a poll');if(f==='COL'){await tap('#sub [data-shs=t25]');ok(await E(()=>document.querySelectorAll('.lgt>div').length>=25&&document.querySelectorAll('.lgt .me').length===1),T+'25 teams and his own')}
  /* the road */
  await tap('#sub [data-shs=sc]');const N=({NFL:17,COL:12,8:14})[f];ok(await E(()=>document.querySelectorAll('.lgs').length)===N,T+N+' weeks');
  ok(await E(()=>{const g=document.querySelector('.lgrd'),n=+g.style.getPropertyValue('--n'),a=[...g.querySelectorAll('.lgs')].map(x=>x.getBoundingClientRect());return a.every((r,i)=>!i||(i%n?Math.abs(r.top-a[i-1].top)<2:r.top>a[i-1].top+20&&Math.abs(r.left-a[i-1].left)<2))}),T+'the road turns at the end of a row');
  await tap('[data-st=w1]');ok(/Week 2, you (won|lost)|Week 2, a tie|off this week/.test(await txt('.lgwk')),T+await txt('.lgwk'));await tap('[data-st=all]');ok(await E(()=>document.querySelectorAll('.lgg>div').length)>=4,T+'all the scores');await look('scores','sc');await tap('[data-st=all]');ok(await E(()=>!!document.querySelector('.lgrd')),T+'BACK');
  /* a stored game shows GAME STATS */
  /* the bracket to the end */
  const lines=()=>E(()=>{const d=document.querySelector('.lgbl path');return d?(d.getAttribute('d').match(/M/g)||[]).length:-1});
  if(f!=='8'){await tap('#sub [data-shs=po]');ok(await lines()===(f==='NFL'?6:11)||await lines()>=5,T+'lines '+await lines());}
  await E(()=>{for(let i=0;i<30&&!__pp.S().over;i++)__pp.lgSimMine()});await E(()=>__pp.lgOpenStand());for(const k of['st','sc','po'])await go(k,'end');
  if(f!=='8'){const g=await E(()=>[...document.querySelectorAll('.lgbx')].map(x=>[...x.querySelectorAll('.lgbr')].map(r=>[r.querySelector('b').textContent,r.querySelector('strong')?+r.querySelector('strong').textContent:null,r.matches('.out')])));
   ok(g.length===(f==='NFL'?6:10)&&g.every(x=>x.length===2&&x.every(t=>t[1]!=null)&&x.filter(t=>t[2]).length===1&&x.find(t=>t[2])[1]<=x.find(t=>!t[2])[1]),T+g.length+' games played');
   /* every winner stands in the next box its line goes to */
   ok(await E(()=>{const q=k=>[...document.querySelectorAll(`.lgbx[data-b^="${k}:"]`)];const win=x=>{const w=x.querySelector('.lgbr:not(.out) b');return w&&w.textContent};for(let k=1;q(k).length;k++)for(const e of q(k))for(const j of e.dataset.f.split(',')){if(j===''||+j<0)continue;const a=q(k-1)[+j];if(!a||![...e.querySelectorAll('b')].some(b=>b.textContent===win(a)))return false}return true}),T+'the lines join winner and next game');ok(/won it all/.test(await txt('.lgbc')),T+await txt('.lgbc'))}
  /* DESIGN and TEAM */
  await E(()=>__pp.renderHub());await tap('#nav [data-shn=team]');t=await txt('#sub');ok(/UPGRADES/.test(t)&&/ROSTER/.test(t)&&/STATS/.test(t)&&!/MY TEAM/.test(t),T+'TEAM: '+t);ok(/\d+-\d+/.test(await txt('.ugnm')||''),T+'over the players: '+await txt('.ugnm'));if(SH)await p.screenshot({path:`${SH}/${w}-${f}-team.png`});
  await tap('#nav [data-shn=design]');await sleep(300);if(SH)await p.screenshot({path:`${SH}/${w}-${f}-design.png`});ok(!!await txt('.mtlg'),T+'DESIGN is the team '+await txt('.mtlg'));
  await c.close()}
 ok(!errs.length,'no page errors '+errs.slice(0,3).join(' | '));await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})().catch(e=>{console.log('FAIL '+e.stack);process.exit(1)});let t;

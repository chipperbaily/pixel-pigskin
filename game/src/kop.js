/* ---------- v6.17 (#622, stage 3) KNOCKOUT ON THE SCREEN ----------
   The rules are Gameplay's (ko.js KO), the rings Art's (ring.js PPRINGS); the pages by Art's approved pictures (knockout-art, 80 to 86). It is the second tab of DAILY; the rings stand in the TROPHY ROOM (tro.js).
   A GAME is played as a RANKED one is (rk.js): a throwaway league, both teams level, the other team's strength from KO.game(), no ties, offense only. It carries G.ko, never G.rk, so the rating can't move.
   SAVED: ko.js keeps the tournament; the game itself is a snapshot under the id 'knockout' (gs.js) with its league in pixelPigskin.koS. SAVE AND LEAVE goes on later; giving up is a loss, and it asks first.
   One name: KOP.     KOP.html(msg)  the tab's page     KOP.go()  the button: a new game, the next round or RESUME     KOP.dot()  true while today's is not over     KOP.land(msg)  back to the tab     KOP.none()  a line of the ALL 32 TEAMS page ---------- */
const KOP=(()=>{
const ID='knockout',SK='pixelPigskin.koS',D={v:'',q:0,arm:null},up=s=>hmEsc(String(s||'').toUpperCase()),last=n=>up(String(n||'').split(' ').pop()),RD=KO.NAMES,NOW={2:'the final',4:'the semifinal',8:'the quarterfinal',16:'the round of 16'};
const LEFT=n=>32>>n,BEST=['no win yet','one win','two wins','a semifinal','a final','a title'];
/* a team's helmet */
const helm=(t,px)=>{if(t.me){const m=MTE.look('rk');return MTE.helm(m,px)||MTE.hat({id:0,name:m.n,col:{c:m.c,d:m.d||'#ffffff'}},px)}return MTE.hat({id:1,name:t.n,col:t.col},px)};
/* how long until the next one: midnight Eastern, as ko.js counts the day */
function until(){try{const p=new Intl.DateTimeFormat('en-US',{timeZone:'America/New_York',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(new Date()),g=k=>+p.find(x=>x.type===k).value,m=1440-(g('hour')*60+g('minute'));return m>=60?Math.round(m/60)+(Math.round(m/60)===1?' hour':' hours'):m+(m===1?' minute':' minutes')}catch(e){return'a few hours'}}
const saved=()=>{try{const o=JSON.parse(lsGet(SK)||'null');return o&&o.v===1&&o.S?o:null}catch(e){return null}},drop=()=>{try{lsDel(SK);lsDel(GSK+ID)}catch(e){/*fine: storage*/}};
function koSnap(){const o=saved();if(!o)return null;const p0=S;try{S=o.S;const g=gsPeek(ID);return g&&g.exh?g:null}catch(e){return null}finally{S=p0}}
/* ----- a game ----- */
function koStart(g){if(!g){land('');return}const lv=g.ko.lv,sv={q:XH.q,diff:XH.diff,site:XH.site,me:XH.me,opp:XH.opp};XH.q=g.q;XH.diff=lv;XH.site=true;XH.me=null;XH.opp=null;D.arm=g;
 try{scrOvHide('dl');ttlHide();xhGo(true)}finally{D.arm=null;Object.assign(XH,sv)}}
onGameStart('knockout',{before(c){const g=c.ko=D.arm;if(!(g&&S&&S.sbx&&EXH&&EXH.o))return;
  S.r={qb:5,wr:5,rb:5,ol:5,def:5,k:5};delete S.ro;S.id=ID;S.diff=g.ko.lv;S.qLen=g.q;S.mt=1;EXH.o.name=g.opp.n;EXH.o.col=g.opp.col;EXH.o.uni=null;EXH.o.off=g.opp.off;EXH.o.def=g.opp.def;EXH.psty=null;EXH.eng=g.eng&&n3PackOk()?'new':null;
  EXH.first=LVE.start('ko',g.day+'|'+g.rd,()=>window.__RKFIRST==='me'||window.__RKFIRST==='opp'?window.__RKFIRST:Math.random()<.5?'me':'opp')},
 after(c){const g=c.ko;LVE.started();if(g&&G&&S&&S.id===ID){G.ko=g.ko;G.label='KNOCKOUT';try{lsSet(SK,JSON.stringify({v:1,S}))}catch(e){/*fine: storage*/}}}});
/* v6.43 (#746): the first card of a game says the round, not SCRIMMAGE */
const round=t=>{const n=D.arm&&D.arm.name||G&&G.ko&&KO.game()&&KO.game().name;return n?String(t).replace(/^(SCRIMMAGE|KNOCKOUT) · /,n+' · '):t};
{const b0=showBanner;showBanner=function(t){if(t&&(D.arm||G&&G.ko))arguments[0]=round(t);return b0.apply(this,arguments)}}
{const p0=pgsRun;pgsRun=function(n,i){if(i&&i.cap&&(D.arm||G&&G.ko))i.cap=round(i.cap);return p0.apply(this,arguments)}}
function resume(){const g=koSnap(),k=KO.game(),o=saved();
 if(!g||!k){drop();const a=KO.again();if(!a){land('That game was lost twice, so it counts as a loss.');return}n3Start(()=>koStart(a),a.eng);return}
 const on=()=>{XH.prev=S;S=o.S;scrOvHide('dl');ttlHide();resetSprites();gsResume();if(G){G.ko=k.ko;G.label='KNOCKOUT'}};
 if(g.g.eng==='new'&&!n3PackOk())n3Load(c=>{if(c){try{const x=JSON.parse(lsGet(GSK+ID));delete x.g.eng;lsSet(GSK+ID,JSON.stringify(x))}catch(e){quiet('kop:resume',e)}}on()});else on()}
function koGo(){const s=KO.status();if(s==='place'){scrOvHide('dl');rkOpen();return}if(s==='resume'){resume();return}if(s!=='new'&&s!=='next')return;
 const k=s==='next'?KO.game():null,own=k?k.eng||'classic':null;n3Start(()=>koStart(KO.begin(rtGet().n,n3PackOk()&&(own||n3Pick())==='new'?'new':'')),own)}
/* back from a game: the real league comes back, DAILY opens on this tab */
function land(msg){try{gameReset()}catch(e){quiet('kop:land',e)}if(S&&S.sbx){S=XH.prev;XH.prev=null}XH.cache={};D.v='';show('menu');dlOpen(msg||'','k')}
XPK.push(()=>G&&G.ko?{b:['SAVE AND LEAVE','data-kox="save"'],link:LVE.free(G)?[LVE.LINK,'data-kox="free"']:['Give up, a loss','data-kox="ff"'],p:' It waits for you until midnight Eastern.'}:null);
/* ----- the end of a game ----- */
onEndShow('knockout',{before(c){const d=c.d;if(!(G&&G.ko&&d&&d.exh))return;c.ko=1;if(!G.koDone){const n=KO.view();G.koDone=KO.finish(d.gm,d.go)||{win:d.gm>d.go,rd:G.ko.rd,end:'',ring:null};G.koView=KO.view()||n;drop();TRC.soon()}},
 after(c){if(!c.ko)return;const e=G.koDone;$('post').innerHTML=e.ring?champ(e):koOver(e);const b=$('post').querySelector('.stgo');show('post');if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}if(e.ring&&G.koView)setTimeout(()=>{if(G&&G.koDone===e)champPic(e)},1800);if(e.ring)try{sfx('td')}catch(x){quiet('kop:sfx',x)}}});
const HOMEB='<button type="button" class="kbt y" data-ko="home">HOME</button>',bits=n=>[...Array(n)].map((_,i)=>`<u style="left:${(i*37)%96}%;top:${(i*53)%88}%;--r:${i*47}deg;background:${i%3?'var(--c-y0)':'var(--c-ttlbtn)'}"></u>`).join(''),man=v=>`<div aria-hidden="true">${MTE.man(MTE.look('rk'),v,300).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}</div>`;
function koOver(e){const w=e.win,n=e.rd+(w?1:0),t=w?e.end==='late'?['Midnight has passed','A new tournament waits for you.']:[LEFT(n)===2?"You're in the final":`You're in the last ${LEFT(n)}`,`${NOW[LEFT(n)]?NOW[LEFT(n)][0].toUpperCase()+NOW[LEFT(n)].slice(1):'The next round'} is next. It waits for you until midnight Eastern.`]:[e.rd?`You were one of the last ${LEFT(e.rd)}`:'You lost the first game',`${n?(n===1?'One win':['','','Two','Three','Four'][n]+' wins')+' today. ':''}A new tournament starts at midnight Eastern.`];
 return`<div class="mlw frf kopo${w?' win':' loss'}"><div class="mlwl">${MTE.stand(w?MTE.look('rk').c:'#26355e')}${man(w?'w':'l')}${w?bits(14):''}</div><div class="mlwr"><header><h1>${w?'YOU WIN!':"YOU'RE OUT"}</h1>${HOMEB}</header>
 <div class="frfs"><p class="${w?'':'o'}"><small>${up(S.name)}</small><strong>${G.me}</strong></p><p class="${w?'o':''}"><small>${up(G.opp.name)}</small><strong>${G.op}</strong></p></div><div class="frfb"><b>${t[0]}</b><small>${t[1]}</small></div>
 <footer><button type="button" class="stgo" data-ko="${w?'land':'who'}">${w?e.end==='late'?'KNOCKOUT':'NEXT ROUND':'SEE WHO WINS'}</button><button type="button" class="stb" data-ko="stats">GAME STATS</button></footer></div></div>`}
function champ(e){const v=G.koView,r=e.ring,L=v?v.rounds.map(row=>row.find(m=>m.a===v.me||m.b===v.me)).filter(m=>m&&m.s):[];
 return`<div class="mlw frf kopc win"><div class="mlwl">${RKP.rays(RKBD.R[r.k+1][1])}${man('w')}<div class="kopr" aria-hidden="true">${PPRINGS.ring(r.k,r.n,260)}</div>${bits(18)}</div><div class="mlwr"><header><h1>CHAMPION!</h1>${HOMEB}</header>
 <div class="frfb"><b>${r.n===1?'Your first '+RK_RANKS[r.k][0]+' ring':RK_RANKS[r.k][0]+' ring, title '+r.n}</b><ul class="kopl">${L.map(m=>{const a=m.a===v.me,o=v.teams[a?m.b:m.a];return`<li>${helm(o,30)}<span>${last(o.n)}</span><em>W ${m.s[a?0:1]}-${m.s[a?1:0]}</em></li>`}).join('')}</ul></div>
 <footer><button type="button" class="stgo" data-ko="rings">MY RINGS</button><button type="button" class="stb" data-ko="${v?'share">SHARE':'stats">GAME STATS'}</button></footer></div></div>`}
/* ----- SHARE from the champion page: a 1080 x 1080 picture made on the phone each time, never stored (its frame and link as aw.js awCard) ----- */
/* any picture of the menus as an image h high: the svg alone, with its own size written in (some phones draw nothing without it) */
const svgIm=(s,h)=>new Promise((ok,no)=>{s=/<svg[\s\S]*<\/svg>/.exec(s)[0];const v=/viewBox="([^"]+)"/.exec(s)[1].split(/[ ,]+/).map(Number),w=Math.round(h*v[2]/v[3]),i=new Image(),t=/^<svg[^>]*>/.exec(s)[0];i.onload=()=>ok([i,w]);i.onerror=no;
 i.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="${v.join(' ')}" width="${w}" height="${h}">`+s.slice(t.length))});
async function koCard(e,v){const r=e.ring,rank=RK_RANKS[r.k][0],col=RKBD.R[r.k+1][1],L=v.rounds.map(q=>q.find(m=>m.a===v.me||m.b===v.me)).filter(m=>m&&m.s),c=document.createElement('canvas');c.width=c.height=1080;const x=c.getContext('2d'),PS="'Press Start 2P',monospace",AK="'Atk',sans-serif";
 try{await Promise.all([document.fonts.load('60px '+PS),document.fonts.load('700 40px '+AK)])}catch(q){/*fine: fonts*/}
 const t=(s,X,y,n,fc,fam,al,max)=>{const w=fam===PS?'':'700 ';x.textAlign=al||'center';x.font=w+n+'px '+fam;while(x.measureText(s).width>max&&n>16){n-=2;x.font=w+n+'px '+fam}x.lineJoin='round';x.lineWidth=n*.22;x.strokeStyle='#0b0b12';x.strokeText(s,X,y);x.fillStyle=fc;x.fillText(s,X,y)};
 const A=PPTEAM.mix(col,'#0b0b12',.62),B=PPTEAM.mix(col,'#0b0b12',.76);x.fillStyle=B;x.fillRect(0,0,1080,1080);x.fillStyle=A;for(let i=0;i<36;i+=2){const a=i*Math.PI/18;x.beginPath();x.moveTo(540,470);x.lineTo(540+1100*Math.cos(a),470+1100*Math.sin(a));x.lineTo(540+1100*Math.cos(a+Math.PI/18),470+1100*Math.sin(a+Math.PI/18));x.fill()}
 let n=11;const R=()=>(n=n*16807%2147483647)/2147483647;for(let i=0;i<46;i++){const X=R()*1000+40,Y=R()*690+60;if(X>490&&Y>630||Y<165){R();continue}x.save();x.translate(X,Y);x.rotate(R()*3);x.fillStyle=['#ffd400','#ffffff',col][i%3];x.fillRect(-11,-8,22,16);x.restore()}
 const im=async(s,X,y,h)=>{const[q,w]=await svgIm(s,h);x.drawImage(q,X-w/2,y,w,h)};
 const T=MTE.look('rk');await im(MTE.man(T,'w',400),300,196,588);await im(PPRINGS.ring(r.k,r.n,460),760,200,430);
 t('CHAMPION!',540,140,88,'#ffd400',PS,'center',960);t(up(T.n).replace(/&amp;/g,'&'),760,700,46,'#ffffff',AK,'center',500);t(rank+' RING'+(r.n>1?', TITLE '+r.n:''),760,752,38,'#ffd400',AK,'center',500);
 x.fillStyle='#070a14';x.fillRect(48,794,984,166);const W=984/L.length;let i=0;for(const m of L){const a=m.a===v.me,o=v.teams[a?m.b:m.a],X=48+W*(i+++.5);await im(helm(o,104),X,804,74);t(last(o.n).replace(/&amp;/g,'&'),X,912,25,'#ffffff',AK,'center',W-16);t('W '+m.s[a?0:1]+'-'+m.s[a?1:0],X,946,27,'#5ce08f',AK,'center',W-16)}
 t('PIXEL PIGSKIN KNOCKOUT',540,1002,26,'#ffffff',AK,'center',960);t('chipperbaily.github.io/pixel-pigskin',540,1036,24,'#c9d4ea',AK,'center',960);
 x.strokeStyle='#ffd400';x.lineWidth=12;x.strokeRect(24,24,1032,1032);return c}
/* made ahead, a moment after the page opens: by then the season emblem on his helmet is there, and the tap still counts as his when the share sheet opens */
function champPic(e){return e.pic||(e.pic=koCard(e,G.koView).catch(x=>{e.pic=null;quiet('kop:card',x);return null}))}
/* ----- the tab ----- */
const tabs=k=>[['c','CHALLENGE',!dlToday().played],['k','KNOCKOUT',dot()]].map(([v,t,n])=>`<button type="button" class="frt${k===v?' on':''}" data-ko="tab:${v}" aria-pressed="${k===v}">${n&&k!==v?'<i class="homd" aria-hidden="true"></i>':''}${t}</button>`).join('');
function dot(){try{return/^(new|next|resume)$/.test(KO.status())}catch(e){return false}}
const head=()=>`<header class="rkh"><h1>DAILY</h1>${tabs('k')}<span></span><button type="button" class="kbt koprb" data-ko="rings">${PPRINGS.ring(Math.max(0,KO.rings().findIndex(r=>r.n>0)),1,26)}MY RINGS</button><button type="button" class="kbt y" data-dly="home">HOME</button></header>`;
function koHtml(msg){const st=KO.status();const pk=KO.peek(rtGet().n);if(D.v==='all'){const v=KO.view()||pk&&pk.view;if(v)return allPage(v);D.v=''}
 if(st==='place')return`<div class="rkpg kop">${head()}<section class="kopn">${rkBadgeK(0,96,{label:false})}<h2>Play your placement game first</h2><p>One RANKED game finds your rank. Then you meet 31 teams of the same rank here, every day.</p><button type="button" class="stgo" data-ko="go">GO TO RANKED</button></section></div>`;
 const v=KO.view()||pk&&pk.view,k=v?v.k:rkRankIx(rkLoad().r),n=v?v.done:0,g=KO.game()||pk&&pk.game,R=v?v.rounds:[],T=v?v.teams:[],out=st==='out',won=st==='won',rank=RK_RANKS[k][0];
 const road=RD.map((nm,i)=>{const m=v&&R[i].find(x=>x.a===v.me||x.b===v.me),o=m&&i<=(out||won?n-1:n)?T[m.a===v.me?m.b:m.a]:null,s=m&&m.s?m.a===v.me?m.s:[m.s[1],m.s[0]]:null,c=s?s[0]>s[1]?'w':'l':i===n&&!out&&!won?'n':'';return`<li class="${c}"><b>${nm}</b><i>${o?helm(o,40):'?'}</i><em>${s?(c==='w'?'W ':'L ')+s[0]+'-'+s[1]:c==='n'?st==='resume'?'NOW':'NEXT':'–'}</em></li>`}).join('');
 const sn=st==='resume'?koSnap():null,rd=RD[n]||'',lf=[4,3,2,1],best=KO.rings()[k].best;
 const line=msg?['',msg]:won?['You won it all','Nobody beat you today.']:out?['Out in '+(n<=2?'the '+RD[n-1].toLowerCase():'the '+RD[n-1].toLowerCase()),best>n-1?`Your best so far: ${BEST[best]}.`:'']:!n?[`32 teams, all ${rank} like you`,"Lose once and you're out until tomorrow. Your rank doesn't change."]:[`${LEFT(n)} teams left`,`Win ${['five','four','three','two','one'][n]} more for the ring. It waits for you until midnight Eastern.`];
 const opp=g?'Against the '+up(g.opp.n):'',btn=out||won?`<p class="kopw"><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--c-y)" stroke-width="3" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l4 2"/></svg>Next one in ${until()}</p>`:`<button type="button" class="stgo" data-ko="go">${st==='resume'?'RESUME':n?'PLAY THE '+rd:'PLAY'}<small>${st==='resume'&&sn?up(S&&0?'':rtGet().n)+' '+sn.g.me+', '+last(g.opp.n)+' '+sn.g.op+'. '+(gsQ(sn.g)==='OT'?'Overtime':'Quarter '+gsQ(sn.g)[1]):opp}</small></button>`;
 return`<div class="rkpg kop">${head()}<div class="kopf"><ol>${road}</ol><div class="kopg${out?' no':''}">${PPRINGS.ring(k,won?KO.rings()[k].n:1,104)}<b>${rank} RING</b></div></div>
 <p class="kops" role="status">${line[0]?`<b>${line[0]}</b> `:''}${hmEsc(line[1])}</p><footer>${btn}${v?`<button type="button" class="stb" data-ko="all">${out||won?'SEE WHO WON':'ALL 32 TEAMS'}</button>`:''}</footer></div>`}
/* ----- ALL 32 TEAMS: eight at a time, his part first ----- */
function allPage(v){const tall=matchMedia('(orientation:portrait) and (max-width:600px)').matches,q=D.q,mq=v.me>>3,cell=(t,s,w,h)=>{const T=t==null?null:v.teams[t];return`<div class="${t===v.me?'me':''}${T&&w!=null&&w!==t?' x':''}">${T?`${helm(T,24)}<b>${T.me?up(T.n):last(T.n)}</b><em>${s==null?'':s}</em>`:'<b>?</b>'}</div>`},row=(k,n)=>(tall?v.rounds[k]:v.rounds[k].slice(q*n,q*n+n)).map(m=>`<li>${cell(m.a,m.s&&m.s[0],m.w)}${cell(m.b,m.s&&m.s[1],m.w)}</li>`).join(''),f=v.rounds[4][0],c=f&&f.w!=null?v.teams[f.w]:null,sf=v.rounds[2][q],semi=sf&&sf.w!=null?v.teams[sf.w]:null;
 return`<div class="rkpg kop${tall?' kop1':''}"><header class="rkh"><button type="button" class="kbt rkbk" data-ko="back"><i aria-hidden="true"></i>BACK</button><h1>ALL 32 TEAMS</h1>${c?`<em>${c.me?'You won it':last(c.n)+' won it'}</em>`:''}${tall?'':`<span></span><button type="button" class="kbt troa" data-ko="q:-1" aria-label="The part before"><i></i></button><b class="tron">${q===mq?'YOUR PART':'PART '+(q+1)}</b><button type="button" class="kbt troa r" data-ko="q:1" aria-label="The next part"><i></i></button>`}<button type="button" class="kbt y" data-dly="home">HOME</button></header>
 <div class="kopb">${(tall?[[0],[1],[2],[3],[4]]:[[0,4],[1,2],[2,1]]).map(([k,n])=>`<section><h2>${RD[k]}</h2><ol>${row(k,n)}</ol></section>`).join('')}${tall?'':`<p>${semi?`<b>${last(semi.n)}</b> to the semis`:'To the semis'}</p>`}</div></div>`}
matchMedia('(orientation:portrait) and (max-width:600px)').addEventListener('change',()=>{try{if($('dl').querySelector('.kop'))koRedraw('[data-ko="back"]')}catch(e){quiet('kop:turn',e)}});
function koRedraw(sel){const e=$('dl');if(!e||!scrOvOn('dl'))return;e.innerHTML=dlHtml('');e.scrollTop=0;const bx=e.querySelector('.kop1 .kopb'),me=bx&&bx.querySelector('.me');if(me)bx.scrollTop+=me.getBoundingClientRect().top-bx.getBoundingClientRect().top-bx.clientHeight/2+30;const f=e.querySelector(sel||'.stgo');if(f)try{f.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-ko],[data-kox]');if(!b)return;
 if(b.dataset.kox){if(!G||!G.ko)return;if(b.dataset.kox==='save'){if(G.mode==='presnap')gsWrite();xpClose();land('Saved. RESUME it before midnight Eastern.')}
  else if(b.dataset.kox==='free'){if(LVE.free(G)){drop();KO.undo();xpClose();land(LVE.SAY)}}
  else QBOX.ask({t:'Give up this game?',p:"It counts as a loss, and you're out until tomorrow.",b:[['KEEP PLAYING'],['YES, GIVE UP',()=>{drop();KO.forfeit();TRC.soon();xpClose();land('')},'red']]});return}
 const[a,v]=b.dataset.ko.split(':');
 if(a==='go')koGo();else if(a==='tab'){D.v='';dlOpen('',v)}else if(a==='all'){const w=KO.view()||(KO.peek(rtGet().n)||{}).view;D.v='all';D.q=w?w.me>>3:0;koRedraw('.rkbk')}else if(a==='q'){D.q=(D.q+ +v+4)%4;koRedraw(`[data-ko="${b.dataset.ko}"]`)}else if(a==='back'){D.v='';koRedraw('[data-ko=all]')}
 else if(a==='rings')TRO.rings(()=>{if(G&&G.ko)land('');else koRedraw('[data-ko=rings]')});else if(a==='share'){const e=G&&G.koDone;if(e&&e.ring)champPic(e).then(c=>{if(c)awSend(c,'pixel-pigskin-knockout.png')})}else if(a==='stats')GST.open(GST.now());else if(a==='land')land('');else if(a==='who'){land('');const w=KO.view();if(w){D.v='all';D.q=w.me>>3;koRedraw('.rkbk')}}
 else if(a==='home'){land('');scrOvHide('dl');openHome()}}catch(x){quiet('kop:click',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{KO,KOP,PPRINGS})}catch(e){quiet('kop:start',e)}});
return{html:koHtml,tabs,go:koGo,dot,land,_d:D}})();

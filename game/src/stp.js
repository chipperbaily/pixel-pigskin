/* ---------- v5.99 (#608, group 4) SETTINGS, ONE LOOK; v6.26 (#660) PIXEL OR GRIDIRON FIRST ----------
   By Art's approved pictures (ready\settings-pages): PIXEL | GRIDIRON at the top left, the pages under it, tiles at the right, one line at the bottom that explains the tile you touched, nothing scrolls.
   Every page shows only what that engine uses; each engine keeps its own mode and difficulty (ego.js). One name: STP.
     STP.html(page, inGame)  the whole screen, for HOME, a league and the game's MENU (hs.js openSet, p4.js pzSetDraw)      STP.tabs(inGame)  the pages there are
     STP.open(page, sub)     SETTINGS on that page, from anywhere (in a game: over the MENU)      STP.R(id) / STP.tile(o, html) / STP.line(id)  a tile and its line for GAME SETTINGS (gsp.js)
     STP.say(id, text)       the bottom line says this next      STP.sync()  draw again, the focus stays
   A TILE is a registry row (set.js row()) or an option of the play pack (pk.js pkoRow) in new clothes: its own buttons stay in the page, so every value, key and handler is the row's. Two choices = two buttons,
   more = arrows, a number = bars, ON / OFF = a switch. A new pack option with no place here goes to PLAY > MORE, a camera one to DEVELOPER > MY OWN CAMERA, an ARCADE extra to FUN EXTRAS. ---------- */
const STP=(()=>{
const D={vals:{},sub:'',tip:'',txt:'',fc:null,key:'pre',ln:-1};
const AR=d=>`<svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><path d="${d<0?'M12 0V20L0 10Z':'M0 0V20L12 10Z'}" fill="currentColor"/></svg>`;
const ic=(p,w)=>`<svg width="38" height="38" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="${w||3.6}" aria-hidden="true">${p}</svg>`;
const IC={casual:ic('<path d="M5 35C1 18 14 3 35 5C38 24 24 39 5 35Z"/><path d="M14 26L26 14M17 16L24 23"/>'),standard:ic('<path d="M4 4L13 13M13 4L4 13"/><circle cx="29" cy="30" r="6"/><path d="M8 33C8 22 28 26 30 9M22 14L30 6L36 15"/>'),coach:ic('<path d="M6 7H34V37H6Z"/><path d="M14 3H26V10H14ZM13 18H27M13 24H27M13 30H22"/>')};
/* ----- the words: name of the tile, and its line where the row's own short line (hs.js STG_SHORT) doesn't fit ----- */
const N={speed:'Game speed',n3pocket:'Time to throw',n3gamble:'Defense gambles',defcall:'Call your defense',timeouts:'Timeouts',detail:'Play detail',readorder:'Read order',coach:'Coach\'s notes',n3qb:'Your QB',
 n3pass:'Throwing',pullsens:'Pull strength',n3way:'Bullet or lob',kicks:'Kicks',n3kick:'Kicks',n3btw:'Between plays',hand:'Play buttons',buzz:'Buzz',n3throw:'Hold a throw button',n3dead:'Stick sensitivity',
 battery:'Battery saver',n3qual:'3D quality',hitfx:'Hit effects',n3cam:'Camera',bqcam:'Camera',n3look:'3D players',drive:'Drive to the',hl:'Highlights',pres:'Cutscenes',playcam:'Zoom in on runs',parkview:'Park view',
 theme:'Menu colors',teamcol:'Your team\'s colors',textsize:'Text size',cbhelp:'Color help',sound:'All sound','vol.fx':'Effects','vol.crowd':'Crowd','vol.music':'Music',silent:'Play on silent',
 rateask:'Rate my games',pdshare:'Help improve the game',camx:'Extra camera style',fbk:'Feedback button',autoup:'Upgrades',porec:'Playoffs in record',
 fl:'Worn field',fx:'Weather',ngt:'Night games',
 'pk:style':'Game style','pk:speed':'Game speed','pk:fun':'Fun extras','pk:cam_reduce':'Reduce motion','pk:cam_preset':'Camera style','pk:cam_tryout':'Try cameras'};
const L={style:()=>styMix()||styKick(STYLES[styCur()].line),level:()=>(hsHasLg()?'For SCRIMMAGE. This league has its own, in GAME SETTINGS.':'1 is the easiest, 10 the hardest. It counts from your next game.'),eng:()=>gfxWhy()||lgLine()||(new_()?'GRIDIRON: true field size and real timing.':'PIXEL: the game as you know it.'),n3look:'The men in 3D, or drawn as in PIXEL.',
 drive:'Which way your offense goes on the screen.',pres:'The shows before a game, at halftime and after a touchdown.',fl:'Worn grass down the middle.',n3cam:v=>v==='behind'?'From behind your QB.':v==='side'?'From the sideline, as on TV.':'From above, as in PIXEL.',
 rateask:'After each game: too easy, right or too hard?',parkview:'A short look at the park before a game and when the ball changes hands.',camx:v=>v==='TV'?'BROADCAST goes before CAMERA STYLE.':v==='OWN'?'Your own sliders go before CAMERA STYLE.':'OFF: CAMERA STYLE counts.',
 dv_sit:'Any quarter, score and spot, with SCRIMMAGE\'s teams.',dv_send:'For the game\'s maker. You need to be signed in.',dv_save:'A file with every play.',dv_nums:'What the level changes in this game.',dv_own:'Set the camera yourself.',dv_votes:'How you voted on the cameras you tried.',dv_svu:()=>svuNow()[1],
 n3pass:v=>v==='PULL'?'Drag back from the QB and let go. The ball goes the other way.':v==='BUTTONS'?'Tap the button with your man\'s letter.':'PULL from the side, BUTTONS from behind the QB.',pullsens:'More: a short pull throws it far. Less: you pull farther.',
 n3way:()=>({PICK:'One tap. Short throws are bullets, deep ones are lobs.',HOLD:'A tap is a bullet, a hold is a lob.',SLIDE:'A tap is a bullet, slide up off the button for a lob.',HBUL:'A tap is a normal throw, a hold is a bullet.'})[THR.way()],
 n3throw:v=>v==='LOB'?'A quick tap is a bullet, a hold is a lob.':v==='POWER'?'The longer you hold, the harder it flies. RT held: a lob.':'He throws when you let go. Hold RT for a lob, LT to move the spot.',n3dead:'LOW needs a bigger push. Pick it if your man walks by himself.',
 n3kick:v=>v==='AUTO'?'No kicks to watch, just the result.':'You kick, and run the returns.',n3gamble:'How often the defense jumps a short throw. 1 is hardly ever.',n3qb:v=>({POCKET:'Throws best, slow.',HYBRID:'A bit of both.',SCRAMBLER:'Quick feet, throws all right.',DUAL:'Runs best, throws worst.'})[v]||'',
 battery:'Lasts longer: about 30 pictures a second, players a little softer.',hand:'LEFT puts SNAP and PLAY CALL in the lower left corner.',textsize:'LARGE makes the words about 15% bigger.',teamcol:'The menus wear your team\'s colors.',playcam:'The camera moves in on runs and big plays.',silent:'Plays even with the ring switch on silent.',
 ngt:'Big games and about 1 in 3 are under the lights.',
 porec:'ON adds playoff wins to the record you see.',wl:()=>WL.msg||'Signed-in players see your nickname, rank and games. Never your email.',share:'Send a friend the link to the game.',qr:'A friend scans it with the camera.',rep:'Tell the maker what went wrong.'};
/* ----- a row in new clothes ----- */
const tile=(o,c,w)=>`<div class="sgt${o.w?' sg'+o.w:''}${D.tip===o.id?' on':''}${o.off?' off':''}${w?' '+w:''}" data-tid="${o.id}" role="group" aria-label="${hmEsc(o.n)}"><span class="sgn">${hmEsc(o.n)}</span>${c}</div>`;
const grey=o=>tile(o,`<div class="sgc"><i class="sgx">${o.off}</i></div>`);
const arr=(d,n)=>`<button type="button" class="sga" data-sg="${d}" aria-label="${hmEsc(n)}: ${d<0?'back':'next'}">${AR(d)}</button>`;
const go=(o,at,t,y)=>tile(o,`<div class="sgc"><button type="button" class="sgg${y?' y':''}" ${at}>${t}</button></div>`);
const bars=(v,lo,hi)=>{const q=hi>10&&lo===0?Math.round(v/hi*10):lo===1&&hi<=10?v:Math.round((v-lo)/(hi-lo)*10);let s='';for(let i=1;i<=10;i++)s+=`<i class="${i<=q+.001?'y':''}" style="height:${20+i*8}%"></i>`;return`<span class="sgb" aria-hidden="true">${s}</span>`};
const isOn=x=>x.getAttribute('aria-pressed')==='true'||x.classList.contains('sel')&&!x.classList.contains('alt'),tx=x=>x.textContent.trim();
const rowsOf=h=>{const T=document.createElement('template');T.innerHTML=h;return[...T.content.querySelectorAll('.stw')]};
function conv(h,o){const W=typeof h==='string'?rowsOf(h):[h],w=o.k?W.find(x=>stgKey(x)===o.k):W[0];if(!w)return'';o=Object.assign({},o);
 const cc=w.querySelector('.cc')||w.querySelector('.row')||w,bs=[...cc.querySelectorAll('button:not(.vmu)')],rg=cc.querySelector('input[type=range]'),lab=w.querySelector('.row .sm'),cls=[...w.classList].filter(x=>x!=='stw'&&x!=='crh').join(' '),key=stgKey(w);
 if(!o.n)o.n=stgLabel(lab?lab.textContent:'');o.id=o.id||'k:'+(key||cls);if(o.off)return grey(o);
 const sel=bs.find(isOn),v=sel?String(Object.values(sel.dataset).pop()).replace(/^(to|sn|hx|cb|ar|cn|ro|hl)(?=[01]$)/,''):rg?rg.value:'';D.vals[o.id]={v,key,full:(w.querySelector('.spdn')||{}).textContent||''};
 const keep=x=>`<span class="tgo" hidden>${x}</span>`,html=a=>a.map(x=>x.outerHTML).join('');let c;
 if(rg){const lo=+rg.min,hi=+rg.max;c=`<div class="sgc">${arr(-1,o.n)}${o.num?`<b class="sgv">${rg.value}</b>`:bars(+rg.value,lo,hi)}${arr(1,o.n)}${keep(rg.outerHTML.replace(/ value="[^"]*"/,'')+'')}</div>`.replace('<input ',`<input value="${rg.value}" `)}
 else if(!bs.length){const v=tx(cc.querySelector('.rksp')||cc.querySelector('.sm:not(:first-child)')||cc);c=`<div class="sgc"><i class="sgx">${hmEsc((o.ren||{})[v]||v)}</i></div>`}
 else if(o.seg){bs.forEach(b=>{const on=isOn(b),n=(o.ren||{})[tx(b)];b.className='sg2'+(on?' sel':' alt');b.setAttribute('aria-pressed',String(on));if(n)b.textContent=n});c=`<div class="sgc">${html(bs)}</div>`}
 else if(bs.length===2&&bs.every(b=>/^(ON|OFF)$/.test(tx(b)))){const on=isOn(bs.find(b=>tx(b)==='ON'));c=`<div class="sgc"><button type="button" class="sgo${on?' y':''}" role="switch" aria-checked="${on}" data-sg="t" aria-label="${hmEsc(o.n)}"><span>${on?'ON':'OFF'}</span><i></i></button>${o.pick||''}${keep(html(bs))}</div>`}
 else if(bs.length===2&&/^[-+]$/.test(tx(bs[0]))){const m=cc.querySelector('b,.lvnm,.sm:not(:first-child)');bs[0].className=bs[1].className='sga';bs[0].innerHTML=AR(-1);bs[1].innerHTML=AR(1);c=`<div class="sgc">${bs[0].outerHTML}<b class="sgv">${hmEsc(m?tx(m):'')}</b>${bs[1].outerHTML}</div>`}
 else if(bs.length===1){bs[0].className='sgg';c=`<div class="sgc">${bs[0].outerHTML}</div>`}
 else if(bs.length===2&&!o.arr){bs.forEach(b=>{b.className='sg2'+(isOn(b)?' sel':' alt')});bs.forEach(b=>b.setAttribute('aria-pressed',String(b.className==='sg2 sel')));c=`<div class="sgc">${html(bs)}</div>`}
 else c=`<div class="sgc">${arr(-1,o.n)}<b class="sgv">${hmEsc(tx(sel||bs[0]))}</b>${arr(1,o.n)}${keep(html(bs))}</div>`;
 return tile(o,c.replace('class="sgv"',(m=>/>([^<]{9,})<\/b>/.test(m)?'class="sgv lg"':'class="sgv"')((/<b class="sgv">[^<]*<\/b>/.exec(c)||[''])[0])),cls)}
/* a registry setting; a pack option ('pk:id'). off = the grey words when it can't be used now ('' = no tile then) */
function R(id,o){o=Object.assign({id,n:N[id]},o);if(o.off)return grey(o);
 if(id.startsWith('pk:')){if(pkoFair())return'';const A=pkoList(),e=A.find(x=>x.id===id.slice(3));if(!e)return'';if(!pkoOn(e,A))return o.no?grey(Object.assign(o,{off:o.no})):'';return conv(pkoRow(e),Object.assign(o,{n:o.n||stgLabel(e.label)}))}
 const e=SET_BY[id];if(!e||!e.row||e.cas&&!styShows(e.cas))return'';if(e.if&&!e.if())return o.no?grey(Object.assign(o,{off:o.no})):'';return conv(e.row(),o)}
const F=(k,o)=>conv(SET_BY.field.row(),Object.assign({id:k,k,n:N[k]},o));
const KNOWN=new Set(['style','speed','fun','cam_reduce','cam_preset','cam_tryout']),rest=f=>{if(pkoFair())return'';const A=pkoList();return A.filter(e=>!KNOWN.has(e.id)&&e.where.includes('settings')&&pkoOn(e,A)&&f(e)).map(e=>R('pk:'+e.id)).join('')};
const isFun=e=>e.scope==='fun'||e.group==='FUN';
/* ----- PIXEL or GRIDIRON ----- */
function gfxWhy(){if(G&&GMN.why())return GMN.why();if(!n3CanOffer())return N3.label+' needs a phone, a tablet or a wider window.';return''}
/* the two buttons: in a game its engine, in a league only what the pages show, else the setting ENGINE (3D PLAYERS is a switch of its own) */
const lgLine=()=>EGO.lgOwn()?`This league is played on ${EGO.lgOwn()}. Change it in GAME SETTINGS.`:'';
const engT=()=>{if(!n3CanOffer())return'';const c=EGO.eng(),w=gfxWhy();return`<div class="egt" role="group" aria-label="The game you set up">${[['classic',N3.old],['new',N3.label]].map(([k,n])=>`<button type="button" class="eg${k===c?' y':w?' no':''}" data-eg="${k}" aria-pressed="${k===c}"${w&&k!==c?' aria-disabled="true"':''}>${n}</button>`).join('')}</div>`};
function engSet(k){D.tip='eng';D.txt='';if(k===EGO.eng()||gfxWhy())return;D.sub='';RSD.ask='';if(G)GMN.eng(k);else if(hsHasLg()&&!UI.hm)EGO.look(k);else setSet('engine',k)}
const styC=()=>Object.keys(STYLES).map(k=>{const on=k===(setRaw('style')?styCur():'');return`<button type="button" class="sgk${on?' on':''}" data-sty="${k}" aria-pressed="${on}">${IC[k]}<span><b>${k.toUpperCase()}</b><small>${k==='coach'?'You run it all':STYLES[k].t}</small></span></button>`}).join('');
const diff=()=>{const v=XH.diff,o={id:'level',n:'',w:'w'};return tile(o,`<span class="sgn">${hsHasLg()?'Scrimmage difficulty':'Difficulty'} <b>${hmEsc(lvTxt(v))}</b></span><div class="sgc sgd">${[1,2,3,4,5,6,7,8,9,10].map(i=>`<button type="button" class="${i<=v?'y':''}" data-lvn="${i}" aria-pressed="${i===v}" aria-label="Difficulty ${i} of 10">${i}</button>`).join('')}</div>`).replace('<span class="sgn"></span>','')};
/* ----- the pages: [title, tiles, more] ; more = {right: buttons, back: a page under a page, cls, foot, body} ----- */
const new_=()=>n3SetOn(),sb=(at,t,y)=>`<button type="button" class="kbt${y?' y':''}" ${at}>${t}</button>`,sub=(k,t)=>sb(`data-stp="s:${k}"`,t);
const kck=o=>R(new_()?'n3kick':'kicks',o),btw=o=>new_()?R('n3btw',o):'';
const ctlTab=()=>HS.ctl||(PADS.has()?'pad':n3Touch()||coarse()?'touch':'key');
const casual=()=>styShows('shortPlay');
/* what each mode starts with (the small word COMPARE); COACH's kicks are the engine's */
function cmpP(){const c=['casual','standard','coach'].indexOf(styCur()),A='Automatic',lv=k=>String(STYLES[k].set.lv),L=[['','CASUAL','STANDARD','COACH'],['Starts at level',lv('casual'),lv('standard'),lv('coach')],['Playbook','A short list','One of each kind','Every play'],['Before the snap','Just snap','CHECK','CHECK and MOTION'],['Kicks',A,A,new_()?A:'You aim'],
  ['Timeouts, upgrades',A,'You decide','You decide'],['Your defense',A,'You can call it','You can call it'],['Play cards','Routes','Routes','Routes and throw order'],['After a play','The result','The result','Who, where and how']];
 return['COMPARE',`<div class="cmp" role="table" aria-label="The three modes">${L.map((r,i)=>`<div role="row"${i?'':' class="h"'}>${r.map((x,j)=>`<span role="${i?j?'cell':'rowheader':'columnheader'}"${j===c+1?' class="me"':''}>${x}</span>`).join('')}</div>`).join('')}</div>`,{back:'',foot:'<p class="sgl">How each one starts. You can change most of it in SETTINGS.</p>'}]}
/* ----- DEVELOPER (#655): the test tools, twelve tiles ----- */
const pkCan=id=>{try{return!pkoFair()&&pkoList().some(e=>e.id===id)}catch(e){return false}};
function devT(g){const b=(id,n,at,t,off)=>off?grey({id,n,off}):go({id,n},at,t),x=setGet('camx'),sv=svuNow(),no=rpuCan()?'':'PLAY ONE FIRST';
 return b('dv_sit','Start a situation','data-stp="s:sit"','SET IT UP',g||G?'AFTER THE GAME':'')+b('dv_send','Send this game','data-dvp="send"','SEND',no)+b('dv_save','Save replay','data-dvp="save"','SAVE',no)+b('dv_nums','Difficulty numbers','data-stp="s:nums"','SEE',g?'':'IN A GAME')
  +R('rateask')+R('fbk')+R('parkview')+(R('pk:cam_tryout')||grey({id:'pk:cam_tryout',n:N['pk:cam_tryout'],off:G?'NOT IN THIS GAME':'NEEDS A NEWER PACK'}))
  +R('camx')+b('dv_own','My own camera','data-stp="s:own"','SET IT',x!=='OWN'?'PICK MY OWN':!new_()||!pkCan('cam_height')?'GRIDIRON ONLY':'')+b('dv_votes','Cameras you tried','data-stp="s:votes"','SEE',tcRows()?'':'NONE YET')+b('dv_svu','Update saves','data-hs="svup"','UPDATE',g?'AFTER THE GAME':SVU.busy?'UPDATING':sv[0]?'':'UP TO DATE')}
const PG={
 play(){const n=new_(),c=casual(),rk=rkInGame();
  if(D.sub==='more')return['MORE OPTIONS',(n?R('n3pocket')+R('n3gamble',{num:1}):'')+R('defcall')+R('timeouts')+R('detail')+R('readorder')+R('coach')+(n?R('n3qb')+R('pk:fun',{pick:pkoGet2('fun')?`<button type="button" class="sgg" data-stp="s:fun">PICK</button>`:''})+rest(e=>!isFun(e)&&!pkoCam(e)):''),{back:''}];
  if(D.sub==='fun')return['FUN EXTRAS',rest(isFun),{back:'more'}];if(D.sub==='cmp')return cmpP();
  const T=(rk?[R('bqcam'),R('speed')]:n?[R('n3cam'),R('n3look'),pkoGet2('style')!=='arcade'?'':R('pk:speed',{num:1}),c?'':R('pk:style')]:[R('bqcam'),R('speed'),c?R('coach'):'']).filter(Boolean);
  return['HOW YOU LIKE TO PLAY',(rk?'':`<div class="sg3" data-tid="style">${styC()}</div>`+diff())+`<div class="sg4 r4" style="--n:${T.length}">${T.join('')}</div>`,{right:rk||c&&!n?'':sb('data-stp="s:more"','MORE'+AR(1)).replace('class="kbt"','class="kbt mbx"')}]},
 ctl(g){const t=ctlTab();if(D.sub==='all')return CTRP.all(g?'':out(g));
  const T=[['touch','TOUCH'],['pad','CONTROLLER'],['key','KEYBOARD']].map(([k,n])=>`<button type="button" role="tab" class="${k===t?'on':''}" aria-selected="${k===t}" data-stp="c:${k}">${n}</button>`).join(''),o={tabs:`<nav class="ktabs" role="tablist" aria-label="Controls for">${T}</nav>`},n=new_();
  if(t==='touch'){o.right=sb('data-ctrp="open"','SHOW ME',1);return['CONTROLS',R('n3pass')+R('pullsens')+(n?R('n3way',{off:n3Touch()&&THR.has(56)&&n3Pass()!=='BUTTONS'?'BUTTONS ONLY':''}):'')+kck()+btw()+R('hand')+R('buzz'),o]}
  if(t==='pad'){if(!PADS.has())return['CONTROLS','<div class="sgno sgw"><b>No controller yet</b><span>Switch it on, then press any button on it. Its settings show up here.</span></div>'+kck()+btw(),o];
   return['CONTROLS',R('n3throw')+R('n3dead')+(n?`<div class="sgp2">${kck()}${btw()}</div>`:kck())+go({id:'pa',n:'What each one does'},'data-stp="s:all"','ALL BUTTONS')+go({id:'pb',n:'A button feels wrong?'},'data-pads="buttons"','CHANGE BUTTONS')+(PADS.many()?go({id:'pc',n:'Two controllers?'},'data-pads="which"','USE ANOTHER ONE'):''),o]}
  return['CONTROLS',CTRP.keys(D.key)+kck()+btw(),o]},
 cam(){const n=new_();return['CAMERA',(n?R('pk:cam_preset',{off:R('pk:cam_preset')&&n3CamNow()==='classic'?'NOT IN PIXEL VIEW':''}):'')+R('drive')+(n?'':R('playcam'))+R('hl')+R('pres')]},
 disp(){const n=new_();return['DISPLAY',R('theme')+R('teamcol')+R('textsize')+(n?'':F('ngt')+F('fx',{arr:1})+F('fl'))+R('cbhelp')+R('battery')+R('hitfx')+(n?R('pk:cam_reduce')+R('n3qual'):'')]},
 snd(){const m=muted?'SOUND IS OFF':'';return['SOUND',R('sound')+R('vol.fx',{off:m})+R('vol.crowd',{off:m})+R('vol.music',{off:m})+(silCan()?R('silent',{off:m}):'')]},
 acct(g){if(D.sub==='del')return['DELETE MY ACCOUNT',`<div class="sgw sgdl">${daRow()}</div>`,{back:''}];const on=!g||OL.on;
  return['ACCOUNT',`<div class="sgw">${acRow(g)}</div>`+go({id:'share',n:'Tell a friend'},'data-shr="go"','SHARE THE GAME')+go({id:'rep',n:'Something wrong?',off:on?'':'AFTER THE GAME'},'data-rp="open"','SEND REPORT')+R('pdshare')+(acEmail()&&acOk()?conv(wlRow(),{id:'wl',n:'On the world board'}):'')+(shgCan()?go({id:'qr',n:'Friend next to you?'},'data-shr="qr"','SHOW QR CODE'):''),
   {foot:`<p class="sgl" role="status">${D.tip?line():'You can play everything without signing in.'}</p><span class="sgfl"><button type="button" data-nv="new">Version ${APP_VERSION}, what's new</button><a href="privacy.html" data-pv="1">Privacy</a>${IS_BETA?'<a href="../">Regular game</a>':devOn()?'<a href="beta/">Beta</a>':''}${acEmail()&&acOk()?'<button type="button" data-stp="s:del">Delete my account</button>':''}</span>`}]},
 lg(){return setupPg()},
 dvp(g){const w=h=>`<div class="sgw">${h}</div>`,o={back:'',cls:'sgsc'};
  if(D.sub==='sit'&&!G)return['START A SITUATION',w(xhSitHtml(XH)),o];if(D.sub==='nums'&&g)return['DIFFICULTY NUMBERS',w(dfCard()),o];if(D.sub==='own')return['MY OWN CAMERA',rest(pkoCam),{back:''}];if(D.sub==='votes'&&tcRows())return['CAMERAS YOU TRIED',w(tcRows()),o];
  return['DEVELOPER',`<div class="sg4 dv4">${devT(g)}</div>`]}};
const pkoGet2=id=>{try{if(pkoFair())return null;const A=pkoList(),e=A.find(x=>x.id===id);return e&&pkoOn(e,A)?pkoGet(e):null}catch(e){return null}};
/* ----- v6.12 (#623, clean-15 no. 62) SETUP: one league's settings, the fifth button of the league menu. GAMES and THE LEAGUE; ALL SETTINGS = the game's own pages, BACK returns here ----- */
const why=t=>S.lnk?t+' Set when the league was made.':t,W_={
 su_kp:()=>S.kp==='all'?'You manage every player.':'You manage the 10 who count most. The game does the rest.',autoup:()=>(upAuto()?'The coach spends your credits after each game.':'You spend your credits yourself.')+' For all your leagues.',su_rl:()=>'Weaker than the others? They play a little softer, from the next drive.',su_ai:()=>why('How fast the other teams get better.'),
 su_ag:()=>why('Players grow, get better, and get old.')+(!S.lnk&&!(S.phase==='reg'&&(S.week|0)===0&&!S.over)?' You can change it between seasons.':''),su_nm:()=>'Tap the name to change it.',porec:()=>'ON adds your playoff wins to the record you see. For all your leagues.',su_full:()=>xoCanUp(S.std)?'A draft and free agents after every season.':'You can do it before game 1, or when the season is over.',
 su_cpy:()=>'The same teams in a new league. You pick your team again.',su_file:()=>'A file you can open on another phone.',su_del:()=>S.lnk&&lnIsCommish(S)?'Gone for good. Its code stops working too.':'Gone for good.',su_ac:()=>acMoveLine(S)};
Object.assign(L,W_,{gs_lv:()=>GSP.at('lg')?lvLab(dName())+(LV_LINE[dName()]?': '+LV_LINE[dName()]:'')+' For every game in this league.':'1 is the easiest, 10 the hardest.',gs_q:()=>'SHORT is 60 seconds a quarter, NORMAL 90, LONG 150.'+(GSP.at('lg')?' For every game in this league.':''),gs_game:()=>QPX.P.od?'The last 1:30, down 4, your ball at your own 25. Only a touchdown wins.':'FULL: four quarters.',gs_site:'Where the game is played.',
 gs_job:()=>GSP.eng()==='new'?'COACH ONLY: you call the plays, the computer\'s QB runs them.':'COACH ONLY needs GRIDIRON. PIXEL has no QB of its own.',gs_src:'The teams the arrows go through. MY TEAM is always there.',gs_neu:()=>xhLeague().id?'Only PRO TEAMS and COLLEGE TEAMS can be made new.':'New names, colors and strengths.',gs_def:'Up to 5 more or less on the rival\'s defense.',gs_sty:()=>PERS.ex==null?'AUTO: the usual, nothing special.':PERS_N[PERS.ex][1]});
function setupPg(){const s=S,W={};rowsOf(hsLgBody()).forEach(w=>W[w.classList.contains('kpw')?'kp':w.classList.contains('agw')?'ag':stgKey(w)||'ai']=w);const T=(k,n,o)=>W[k]?conv(W[k],Object.assign({id:'su_'+k,n},o)):'',on=D.sub==='lg',sg={seg:1};
 const b=!on?T('kp','You take care of',{seg:1,ren:{'KEY PLAYERS':'10 BEST MEN','EVERYONE':'EVERYBODY'}})+R('autoup',{n:'Upgrades',seg:1,ren:{MANUAL:'BY HAND'}})+T('rl','Help when you are weak',sg)+T('ai','Other teams get better',{seg:1,ren:{LOW:'SLOW',HIGH:'FAST'}})+T('ag','Players get older',sg)
 :(s.lnk?'':HS.ren?tile({id:'su_nm',n:"The league's name"},`<div class="sgc"><input id="rnn" maxlength="16" value="${hmEsc(lgNameOf(s))}" aria-label="League name" autocomplete="off" spellcheck="false"><button type="button" class="sgg y" data-hs="rensave">SAVE</button></div>`):go({id:'su_nm',n:"The league's name"},'data-hs="ren"',hmEsc(lgNameOf(s))))+R('porec',{n:'Playoff wins in your record',seg:1})
  +(s.std&&s.std.dp==='std'&&!s.lnk?(xoCanUp(s.std)?go({id:'su_full',n:'40 players a team'},'data-hs="upg"','MAKE IT A FULL LEAGUE'):grey({id:'su_full',n:'40 players a team',off:'NOT RIGHT NOW'})):'')+(s.lnk||!(s.lg&&s.lg.teams)?'':go({id:'su_cpy',n:'A second copy'},'data-hs="cpy"','COPY THIS LEAGUE'))+go({id:'su_file',n:'Keep a file'},'data-bk="hubfile"','SAVE TO A FILE')
  +go({id:'su_del',n:'Done with it?'},'data-hs="del"','DELETE THIS LEAGUE').replace('class="sgg"','class="sgg r"')+(acCanMove(s)?go({id:'su_ac',n:'On every phone'},'data-hs="acsv"','MOVE TO MY ACCOUNT'):'');
 const c=s.lg?LG().teams[LG().me].col:null,tb=(at,n,x)=>`<button type="button" class="kbt${x?' on':''}" data-stp="${at}" aria-pressed="${!!x}">${n}</button>`;
 return`<div class="sgs sgset"><header class="sgh">${tb('s:','RULES',!on)}${tb('s:lg','THE LEAGUE',on)}<button type="button" class="kbt" data-setc="play">ALL SETTINGS</button><b class="sgtm">${c?`<i style="background:linear-gradient(${c.c} 50%,${c.d} 50%)"></i>`:''}<span>${hmEsc(s.lg?LG().teams[LG().me].name:s.name)}</span></b><button type="button" class="kbt y" data-shh="home">HOME</button></header><div class="sggr">${b}</div><footer class="sgf"><p class="sgl" role="status">${HS.acMsg?hmEsc(HS.acMsg):D.tip||D.txt?line():'Tap one to see what it does.'}</p></footer></div>`}
const TAB=[['play','PLAY'],['ctl','CONTROLS'],['cam','CAMERA'],['disp','DISPLAY'],['snd','SOUND'],['acct','ACCOUNT'],['lg','LEAGUE'],['dvp','DEVELOPER']],OLD={game:'play',call:'play',new:'play',scr:'disp',gfx:'play',dev:'acct'},key=k=>OLD[k]||k;
const tabs=g=>TAB.filter(([k])=>(k!=='lg'||!g&&(hsHasLg()||!UI.hm&&!HS.home&&!!S&&!S.sbx))&&(k!=='dvp'||devOn()));
/* the line at the bottom */
function line(){return hmEsc(lineTxt(D.tip))}
function lineTxt(id){if(D.txt)return D.txt;const q=(D.vals||{})[id]||{v:'',key:'',full:''},f=L[id]!=null?L[id]:STG_SHORT[q.key];if(!id)return lgLine()||'Touch a setting and this line tells you what it does.';
 let t=typeof f==='function'?f(q.v):f;if(!t&&id.startsWith('pk:')&&id!=='pk:cam_preset'){const e=pkoList().find(x=>x.id===id.slice(3));t=e&&e.help}return t||q.full.replace(/\s*Takes effect at once\.?/gi,'').trim()||'Touch a setting and this line tells you what it does.'}
const out=g=>g?sb('data-pz="back"','DONE',1):!HS.home&&hsHasLg()?sb('data-stp="lg"','DONE',1):sb('data-shh="home"','HOME',1);
const head=(t,o,g)=>`<header class="sgh"><h1>${t}</h1>${o.tabs||''}<span class="ksp"></span>${o.right||''}${o.back!=null?`<button type="button" class="kbt mbx bk" data-stp="s:${o.back}">${AR(-1)}BACK</button>`:''}${out(g)}</header>`;   /* MORE and BACK: the same spot, the same size */
const foot=(t,h)=>`<footer class="sgf">${h||(RSD.ask===t?`<p class="sgl" role="status">${RSD.M[t].say()}</p><button type="button" class="kbt y" data-rsd="${t}" data-rsy="1">RESTORE</button><button type="button" class="kbt" data-rsd="">CANCEL</button>`:`<p class="sgl" role="status">${line()}</p>${t==='play'&&!D.sub&&!rkInGame()?'<button type="button" class="sgrs" data-stp="s:cmp" aria-label="Compare the three modes">Compare</button>':''}${RSD.M[t]&&!rkInGame()?`<button type="button" class="sgrs" data-rsd="${t}">Restore defaults</button>`:''}`)}</footer>`;
function stpHtml(t,g){D.vals={};t=key(t);const T=tabs(g);if(!T.some(x=>x[0]===t))t='play';EGO.sync();
 let p=PG[t](g);if(typeof p==='string')return t==='lg'?p:`<div class="sgs sgfull">${p}</div>`;if(D.sub&&(!p[2]||p[2].back==null)){D.sub='';p=PG[t](g)}const o=p[2]||{};
 return`<div class="sgs sg_${t}${o.cls?' '+o.cls:''}"><nav class="sgrl" aria-label="Settings pages">${engT()}${T.filter(x=>x[0]!=='lg').map(([k,n])=>`<button type="button" class="${k===t?'on':''}" data-setc="${k}" aria-current="${k===t?'page':'false'}">${n}</button>`).join('')}</nav><div class="sgm">${head(p[0],o,g)}<div class="sggr">${p[1]}${o.body||''}</div>${foot(t,o.foot)}</div></div>`}
/* ----- drawing again: the button that was pressed keeps the focus ----- */
const root=()=>['pzs','gset'].map($).find(e=>e&&e.classList.contains('on'));
const btns=t=>[...t.querySelectorAll('button')].filter(b=>!b.closest('[hidden]'));
function sync(){const r=root();if(!r)return;const g=r.id==='pzs';if(g)pzSetDraw();else r.innerHTML=stpHtml(HS.set,false);refocus(r)}
function refocus(r){const f=D.fc;if(!f||document.activeElement&&document.activeElement!==document.body&&document.activeElement.isConnected&&r.contains(document.activeElement)&&document.activeElement!==r)return;let b=null;if(f.tid){const t=r.querySelector(`[data-tid="${f.tid}"]`);if(t)b=btns(t)[f.i]||btns(t)[0]}if(!b&&f.sig)b=r.querySelector(f.sig);if(b)try{b.focus({preventScroll:true})}catch(e){/*fine: focus*/}}
let pend=0;const later=()=>{if(!pend)pend=setTimeout(()=>{pend=0;sync()},0)};
addEventListener('click',e=>{try{const r=root();if(!r||!r.contains(e.target)||e.target.closest('[hidden]'))return;const t=e.target.closest('[data-tid]'),b=e.target.closest('button');D.txt='';if(t)D.tip=t.dataset.tid;
 if(b){D.fc=t?{tid:t.dataset.tid,i:btns(t).indexOf(b)}:{sig:kpSig(b)};if(b.dataset.setc||b.dataset.stp){D.tip='';D.txt=''}}later()}catch(x){quiet('stp:click',x)}},true);
function set(a){const[k,v]=a.split(':');if(k==='s'){D.sub=v;D.tip='';RSD.ask=''}else if(k==='c'){HS.ctl=v;D.sub=''}else if(k==='lg'){EGO.look('');hsSetTab('lg')}}
function stpStep(b){const t=b.closest('.sgt'),d=b.dataset.sg,h=t&&t.querySelector('.tgo');if(!h)return;const i=h.querySelector('input');if(i){const lo=+i.min,hi=+i.max,st=hi>10&&lo===0?10:hi-lo>=5?1:(hi-lo)/10,v=+i.value,n=st===1&&v%1?(d>0?Math.ceil(v):Math.floor(v)):v+ +d*st;i.value=Math.max(lo,Math.min(hi,+n.toFixed(2)));i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return}
 const L1=[...h.querySelectorAll('button:not(:disabled)')],k=L1.findIndex(isOn);L1[(k+(d==='t'?1:+d)+L1.length)%L1.length].click()}
document.addEventListener('click',e=>{try{const c=e.target.closest;if(!c)return;let b;if(b=e.target.closest('[data-sg]'))stpStep(b);else if(b=e.target.closest('[data-eg]'))engSet(b.dataset.eg);else if(b=e.target.closest('[data-camx]')){setSet('camx',b.dataset.camx);pkoTell()}else if(b=e.target.closest('[data-dvp]'))devDo(b.dataset.dvp);else if(b=e.target.closest('[data-lvn]'))STY_IO.lv[1](+b.dataset.lvn);else if(b=e.target.closest('[data-stp]'))set(b.dataset.stp);else if(b=e.target.closest('[data-stk]')){D.key=b.dataset.stk;D.ln=-1}else if(b=e.target.closest('[data-stl]'))D.ln=+b.dataset.stl;else if((b=e.target.closest('[data-shh=home]'))&&b.closest('#gset'))openHome()}catch(x){quiet('stp:on click',x)}});
addEventListener('keydown',e=>{try{if(e.key==='Escape'&&D.sub&&root()&&!scrOvOn('ctrp')&&!scrOvOn('padw')){e.preventDefault();e.stopImmediatePropagation();back()}}catch(x){quiet('stp:on keydown',x)}},true);
/* SEND THIS GAME and SAVE REPLAY tell how it goes in the bottom line */
function devDo(a){const id='dv_'+a,say={style:{},set textContent(t){D.tip=id;D.txt=t;later()}};if(!rpuNow()){say.textContent='There is no game to '+a+' yet.';return}if(a==='send')rpuSend(say);else rpuSave(say)}
/* one step back inside SETTINGS; false = there is none (pad.js B, Escape) */
function back(){if(!D.sub||!root())return false;const b=root().querySelector('[data-stp^="s:"].bk');D.sub=b?b.dataset.stp.slice(2):'';sync();return true}
function open(t,s){D.sub=s||'';D.tip=D.txt='';RSD.ask='';if(GPZ&&GPZ.on||G&&GMD){if(!GPZ.on)pzOpen();GPZ.st=t;pzSet()}else{HS.set=t;openSet()}}
const pg=t=>{D.sub='';D.tip=D.txt='';RSD.ask=''};
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{STP})}catch(e){quiet('stp:start',e)}});
return{html:stpHtml,tabs,key,open,sync,R:(id,o)=>R(id,Object.assign({},o)),tile:(o,c)=>tile(Object.assign({},o,{off:o.off?' ':''}),c),line:id=>{D.tip=id;D.txt='';return lineTxt(id)},back,pg,AR,D,say:(id,t)=>{D.tip=id;D.txt=t;later()}}})();

/* ---------- v5.99 (#608, group 4) SETTINGS, ONE LOOK ----------
   By Art's approved pictures (ready\clean-5): the pages at the left, three tiles across, one line at the bottom that explains the tile you touched, nothing scrolls. One name: STP.
     STP.html(page, inGame)  the whole screen, for HOME, a league and the game's MENU (hs.js openSet, p4.js pzSetDraw)      STP.tabs(inGame)  the pages there are
     STP.open(page, sub)     SETTINGS on that page, from anywhere (in a game: over the MENU)      STP.gfx(v) / STP.gfxNow()  GRAPHICS: px, gr, g3 = the two old settings ENGINE and LOOK in one
     STP.say(id, text)       the bottom line says this next      STP.sync()  draw again, the focus stays
   A TILE is a registry row (set.js row()) or an option of the play pack (pk.js pkoRow) in new clothes: its own buttons stay in the page, so every value, key and handler is the row's. Two choices = two buttons,
   more = arrows, a number = bars, ON / OFF = a switch. A new pack option with no place here goes to PLAY > MORE, a camera one to CAMERA > MY OWN, an ARCADE extra to FUN EXTRAS. ---------- */
const STP=(()=>{
const D={sub:'',tip:'',txt:'',fc:null,key:'pre',ln:-1};
const AR=d=>`<svg width="12" height="20" viewBox="0 0 12 20" aria-hidden="true"><path d="${d<0?'M12 0V20L0 10Z':'M0 0V20L12 10Z'}" fill="currentColor"/></svg>`;
const ic=(p,w)=>`<svg width="38" height="38" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="${w||3.6}" aria-hidden="true">${p}</svg>`;
const IC={casual:ic('<path d="M5 35C1 18 14 3 35 5C38 24 24 39 5 35Z"/><path d="M14 26L26 14M17 16L24 23"/>'),standard:ic('<path d="M4 4L13 13M13 4L4 13"/><circle cx="29" cy="30" r="6"/><path d="M8 33C8 22 28 26 30 9M22 14L30 6L36 15"/>'),coach:ic('<path d="M6 7H34V37H6Z"/><path d="M14 3H26V10H14ZM13 18H27M13 24H27M13 30H22"/>'),
 px:ic('<path d="M5 5H16V16H5ZM24 5H35V16H24ZM5 24H16V35H5ZM24 24H35V35H24Z"/>',4),gr:ic('<path d="M9 9H31L38 33H2ZM20 9V33M5 21H35"/>'),g3:ic('<path d="M20 3L35 11V29L20 37L5 29V11ZM5 11L20 19L35 11M20 19V37"/>')};
/* ----- the words: name of the tile, and its line where the row's own short line (hs.js STG_SHORT) doesn't fit ----- */
const N={speed:'Game speed',n3pocket:'Time to throw',n3gamble:'Defense gambles',defcall:'Call your defense',timeouts:'Timeouts',detail:'Play detail',scouting:'Scouting note',readorder:'Read order',coach:'Coach\'s notes',airecap:'AI recaps',n3qb:'Your QB',
 n3pass:'Throwing',pullsens:'Pull strength',n3way:'Bullet or lob',kicks:'Kicks',n3kick:'Kicks',n3btw:'Between plays',hand:'Play buttons',buzz:'Buzz',zoomlock:'Lock zoom',n3throw:'Hold a throw button',n3dead:'Stick sensitivity',
 battery:'Battery saver',n3qual:'3D quality',hitfx:'Hit effects',n3cam:'Camera',bqcam:'Camera',n3flip:'Flip field',rkcam:'Ranked camera',hl:'Highlights',pres:'Shows and replays',playcam:'Play camera',parkview:'Park view',
 theme:'Menu colors',teamcol:'Your team\'s colors',textsize:'Text size',fieldsrc:'The field',cbhelp:'Color help',autofix:'Fix color clashes',sound:'All sound','vol.fx':'Effects','vol.crowd':'Crowd','vol.music':'Music',silent:'Play on silent',
 rateask:'Rate my games',statsq:'Share game stats',pdshare:'Send play data',fbk:'Feedback button',autoup:'Upgrades',porec:'Playoffs in record',dcall:'Default call',rdp:'Default playbook',
 fm:'Midfield',fe:'End zones',fl:'Grass',fx:'Weather',ngt:'Night games',shw:'Pregame show',
 'pk:style':'Game style','pk:speed':'Game speed','pk:fun':'Fun extras','pk:simpleCall':'Three big plays','pk:cam_reduce':'Reduce motion','pk:cam_preset':'Camera style','pk:cam_tryout':'Try cameras'};
const L={style:()=>styMix()||STYLES[styCur()].line,level:()=>(hsHasLg()?'For SCRIMMAGE. This league has its own, under LEAGUE.':'1 is the easiest, 10 the hardest. It counts from your next game.'),gfx:()=>gfxWhy()||({px:'PIXEL: the game as you know it.',gr:'GRIDIRON: true field size and real timing.',g3:'GRIDIRON 3D: the same game with 3D players.'})[gfxNow()],
 n3pass:v=>v==='PULL'?'Drag back from the QB and let go. The ball goes the other way.':v==='BUTTONS'?'Tap the button with your man\'s letter.':'PULL from the side, BUTTONS from behind the QB.',pullsens:'More: a short pull throws it far. Less: you pull farther.',
 n3way:()=>({PICK:'One tap. Short throws are bullets, deep ones are lobs.',HOLD:'A tap is a bullet, a hold is a lob.',SLIDE:'A tap is a bullet, slide up off the button for a lob.',HBUL:'A tap is a lob, a hold is a bullet.'})[THR.way()],
 n3throw:v=>v==='LOB'?'A quick tap is a bullet, a hold is a lob.':v==='POWER'?'The longer you hold, the harder it flies. RT held: a lob.':'He throws when you let go. Hold RT for a lob, LT to move the spot.',n3dead:'LOW needs a bigger push. Pick it if your man walks by himself.',
 n3kick:v=>v==='AUTO'?'Kicks and returns play by themselves.':'You kick, and run the returns.',n3gamble:'How often the defense jumps a short throw. 1 is hardly ever.',n3qb:v=>({POCKET:'Throws best, slow.',HYBRID:'A bit of both.',SCRAMBLER:'Quick feet, throws all right.',DUAL:'Runs best, throws worst.'})[v]||'',
 battery:'Lasts longer: about 30 pictures a second, players a little softer.',hand:'LEFT puts SNAP and PLAY CALL in the lower left corner.',textsize:'LARGE makes the words about 15% bigger.',teamcol:'The menus wear your team\'s colors.',playcam:'The camera moves in on big plays.',silent:'Plays even with the ring switch on silent.',
 fieldsrc:v=>v==='MINE'?'Your midfield and end zones, on every field.':'Midfield and end zones come from the home team\'s MY TEAM.',pdshare:'Some games send plays and results to balance the game. No audio or video.',ngt:'Big games and about 1 in 3 are under the lights.',shw:'A run-out and a coin toss.',
 rdp:()=>BORS.msg||'Puts every library play back as shipped. Yours stay.',porec:'ON adds playoff wins to the record you see.',wl:()=>WL.msg||'Signed-in players see your nickname, rank and games. Never your email.',share:'Send a friend the link to the game.',qr:'A friend scans it with the camera.',rep:'Tell the maker what went wrong.',
 dn:v=>'',own:'Set the camera yourself.',votes:'How you voted on the cameras you tried.',sset:'Pick each show.'};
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
 else if(!bs.length)c=`<div class="sgc"><i class="sgx">${hmEsc(tx(cc.querySelector('.rksp')||cc.querySelector('.sm:not(:first-child)')||cc))}</i></div>`;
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
const KNOWN=new Set(['style','speed','fun','simpleCall','cam_reduce','cam_preset','cam_tryout']),rest=f=>{if(pkoFair())return'';const A=pkoList();return A.filter(e=>!KNOWN.has(e.id)&&e.where.includes('settings')&&pkoOn(e,A)&&f(e)).map(e=>R('pk:'+e.id)).join('')};
const isFun=e=>e.scope==='fun'||e.group==='FUN';
/* ----- GRAPHICS: PIXEL, GRIDIRON, GRIDIRON 3D ----- */
const GFX=[['px','PIXEL','Runs on anything'],['gr','GRIDIRON','Real size and timing'],['g3','GRIDIRON 3D','The same, all in 3D']];
const gfxOk=v=>v==='px'||n3CanOffer()&&(v!=='g3'||!!N3.wgl),gfxNow=()=>(G?GMN.cur():n3Pick())!=='new'?'px':n3Look()==='3d'?'g3':'gr';
function gfxWhy(){if(G&&GMN.why())return GMN.why();if(!n3CanOffer())return N3.label+' needs a phone, a tablet or a wider window.';return''}
function gfx(v){if(!gfxOk(v)||gfxWhy()&&v!==gfxNow())return;if(v!=='px')setSet('n3look',v==='g3'?'3d':'spr');const e=v==='px'?'classic':'new';if(G)GMN.eng(e);else setSet('engine',e);try{if(UI.scr==='menu'||UI.scr==='xex')renderHome()}catch(x){quiet('stp:gfx',x)}}
const cards=(L0,at,cur,off)=>L0.map(([k,n,s])=>`<button type="button" class="sgk${k===cur?' on':''}" ${at}="${k}" aria-pressed="${k===cur}"${off&&off(k)?' disabled':''}>${IC[k]}<span><b>${n}</b><small>${s}</small></span></button>`).join('');
const styC=()=>cards(Object.keys(STYLES).map(k=>[k,k.toUpperCase(),k==='coach'?'You run it all':STYLES[k].t]),'data-sty',setRaw('style')?styCur():'');
const gfxC=()=>cards(GFX,'data-gfx',gfxNow(),k=>!gfxOk(k)||!!gfxWhy()&&k!==gfxNow());
const diff=()=>{const v=XH.diff,o={id:'level',n:'',w:'w'};return tile(o,`<span class="sgn">${hsHasLg()?'Scrimmage difficulty':'Difficulty'} <b>${hmEsc(lvTxt(v))}</b></span><div class="sgc sgd">${[1,2,3,4,5,6,7,8,9,10].map(i=>`<button type="button" class="${i<=v?'y':''}" data-lvn="${i}" aria-pressed="${i===v}" aria-label="Difficulty ${i} of 10">${i}</button>`).join('')}</div>`).replace('<span class="sgn"></span>','')};
/* ----- the pages: [title, tiles, more] ; more = {right: buttons, back: a page under a page, cls, foot, body} ----- */
const new_=()=>n3SetOn(),sb=(at,t,y)=>`<button type="button" class="kbt${y?' y':''}" ${at}>${t}</button>`,sub=(k,t)=>sb(`data-stp="s:${k}"`,t);
const three=()=>new_()?R('pk:simpleCall',{no:'ARCADE ONLY'}):'',kck=o=>R(new_()?'n3kick':'kicks',o),btw=o=>new_()?R('n3btw',o):'';
const ctlTab=()=>HS.ctl||(PADS.has()?'pad':n3Touch()||coarse()?'touch':'key');
const PG={
 play(g){if(D.sub==='more')return['MORE OPTIONS',R('defcall')+R('timeouts')+R('detail')+R('scouting')+R('readorder')+R('coach')+R('airecap')+R('n3qb')+R('pk:fun',{pick:pkoGet2('fun')?`<button type="button" class="sgg" data-stp="s:fun">PICK</button>`:''})+rest(e=>!isFun(e)&&!pkoCam(e)),{back:''}];
  if(D.sub==='fun')return['FUN EXTRAS',rest(isFun),{back:'more'}];
  const rk=rkInGame(),t=rk?'':styC(),n=new_();
  return['HOW YOU LIKE TO PLAY',(rk?'':`<div class="sg3" data-tid="style">${t}</div>`+diff())+(n&&!rk?`<div class="sg4">${R('pk:speed',{num:1,no:'ARCADE ONLY'})}${R('pk:style')}${R('n3pocket')}${R('n3gamble',{num:1})}</div>`:R('speed',{w:'h2'})),{right:rk?'':(styShows('simpleSettings')?sb('data-hsmore="0"','FEWER'):'')+sub('more','MORE'+AR(1))}]},
 ctl(g){const t=ctlTab();if(D.sub==='all')return CTRP.all(g?'':out(g));
  const T=[['touch','TOUCH'],['pad','CONTROLLER'],['key','KEYBOARD']].map(([k,n])=>`<button type="button" role="tab" class="${k===t?'on':''}" aria-selected="${k===t}" data-stp="c:${k}">${n}</button>`).join(''),o={tabs:`<nav class="ktabs" role="tablist" aria-label="Controls for">${T}</nav>`},n=new_();
  if(t==='touch'){o.right=sb('data-ctrp="open"','SHOW ME',1);return['CONTROLS',R('n3pass')+R('pullsens')+(n?R('n3way',{off:n3Touch()&&THR.has(56)&&n3Pass()!=='BUTTONS'?'BUTTONS ONLY':''}):'')+kck()+btw()+three()+R('hand')+R('buzz')+R('zoomlock'),o]}
  if(t==='pad'){if(!PADS.has())return['CONTROLS','<div class="sgno sgw"><b>No controller yet</b><span>Switch it on, then press any button on it. Its settings show up here.</span></div>'+kck()+btw()+three(),o];
   return['CONTROLS',R('n3throw')+R('n3dead')+three()+(n?`<div class="sgp2">${kck()}${btw()}</div>`:kck())+go({id:'pa',n:'What each one does'},'data-stp="s:all"','ALL BUTTONS')+go({id:'pb',n:'A button feels wrong?'},'data-pads="buttons"','CHANGE BUTTONS')+(PADS.many()?go({id:'pc',n:'Two controllers?'},'data-pads="which"','USE ANOTHER ONE'):''),o]}
  return['CONTROLS',CTRP.keys(D.key)+kck()+btw()+three(),o]},
 gfx(){return['HOW IT LOOKS AND RUNS',`<div class="sg3" data-tid="gfx">${gfxC()}</div>`+R('battery')+(new_()?R('n3qual',{no:'3D ONLY'})+R('pk:cam_reduce'):'')+R('hitfx')]},
 cam(){const c=pkoGet2('cam_preset')==='custom';if(D.sub==='own'&&new_())return['MY OWN CAMERA',rest(e=>pkoCam(e)),{back:''}];if(D.sub==='votes')return['CAMERAS YOU TRIED',`<div class="sgw">${tcRows()}</div>`,{back:''}];
  if(D.sub==='shows')return['SHOWS AND REPLAYS',R('playcam')+R('parkview')+F('shw')+F('ngt')+F('fx',{arr:1}),{back:''}];
  return['CAMERA',(new_()?R('n3cam')+R('pk:cam_preset')+R('n3flip')+R('pk:cam_tryout')+(c?go({id:'own',n:'My own camera'},'data-stp="s:own"','SET IT'):'')+(tcRows()?go({id:'votes',n:'Cameras you tried'},'data-stp="s:votes"','SEE'):''):R('bqcam'))+R('rkcam')+R('hl')+R('pres',{arr:1})+(presMode()==='custom'?go({id:'sset',n:'Each show'},'data-stp="s:shows"','PICK'):'')]},
 disp(){const my=setGet('fieldsrc')==='MINE'?'':'FROM MY TEAM';return['DISPLAY',R('theme')+R('teamcol')+R('textsize')+R('fieldsrc')+F('fm',{off:my})+F('fe',{off:my})+F('fl')+R('cbhelp')+R('autofix')]},
 snd(){const m=muted?'SOUND IS OFF':'';return['SOUND',R('sound')+R('vol.fx',{off:m})+R('vol.crowd',{off:m})+R('vol.music',{off:m})+(silCan()?R('silent',{off:m}):'')]},
 acct(g){if(D.sub==='del')return['DELETE MY ACCOUNT',`<div class="sgw sgdl">${daRow()}</div>`,{back:''}];const on=!g||OL.on;
  return['ACCOUNT',`<div class="sgw">${acRow(g)}</div>`+go({id:'share',n:'Tell a friend'},'data-shr="go"','SHARE THE GAME')+go({id:'rep',n:'Something wrong?',off:on?'':'AFTER THE GAME'},'data-rp="open"','SEND REPORT')+R('rateask')+R('statsq')+R('pdshare')+R('fbk')+(acEmail()&&acOk()?conv(wlRow(),{id:'wl',n:'On the world board'}):'')+(shgCan()?go({id:'qr',n:'Friend next to you?'},'data-shr="qr"','SHOW QR CODE'):''),
   {foot:`<p class="sgl" role="status">${D.tip?line():`Version ${APP_VERSION}. You can play everything without signing in.`}</p><span class="sgfl"><a href="privacy.html" data-pv="1">Privacy</a>${IS_BETA?'<a href="../">Regular game</a>':devOn()?'<a href="beta/">Beta</a>':''}${acEmail()&&acOk()?'<button type="button" data-stp="s:del">Delete my account</button>':''}</span>`}]},
 lg(){const s=S,has=hsHasLg(),h=has?hsLgBody():'',W=rowsOf(h),T=document.createElement('template');T.innerHTML=h;T.content.querySelectorAll('.stw').forEach(x=>x.remove());const c=T.content.querySelector('.card');if(c)c.remove();const o=document.createElement('div');o.appendChild(T.content);
  return['LEAGUE',(has?W.map(w=>conv(w,{})).join('')+R('dcall')+R('rdp'):'')+R('autoup')+R('porec')+(has?`<div class="sgw sglg">${o.innerHTML}</div>`:''),{cls:'sgsc'}]},
 dvp(g){return['DEVELOPER',setRows('dvp')?rowsOf(setRows('dvp')).map(w=>conv(w,{})).join(''):'',{cls:'sgsc',body:`<div class="sgw">${g?dfCard():svuCard()}</div>`}]}};
const pkoGet2=id=>{try{if(pkoFair())return null;const A=pkoList(),e=A.find(x=>x.id===id);return e&&pkoOn(e,A)?pkoGet(e):null}catch(e){return null}};
const TAB=[['play','PLAY'],['ctl','CONTROLS'],['gfx','GRAPHICS'],['cam','CAMERA'],['disp','DISPLAY'],['snd','SOUND'],['acct','ACCOUNT'],['lg','LEAGUE'],['dvp','DEVELOPER']],OLD={game:'play',call:'play',new:'play',scr:'disp',dev:'acct'},key=k=>OLD[k]||k;
const tabs=g=>TAB.filter(([k])=>(k!=='lg'||!g&&(hsHasLg()||!UI.hm&&!HS.home&&!!S&&!S.sbx))&&(k!=='dvp'||devOn()));
/* the line at the bottom */
function line(){if(D.txt)return hmEsc(D.txt);const id=D.tip,q=(D.vals||{})[id]||{v:'',key:'',full:''},f=L[id]!=null?L[id]:STG_SHORT[q.key];if(!id)return'Touch a setting and this line tells you what it does.';
 let t=typeof f==='function'?f(q.v):f;if(!t&&id.startsWith('pk:')){const e=pkoList().find(x=>x.id===id.slice(3));t=e&&e.help}return hmEsc(t||q.full.replace(/\s*Takes effect at once\.?/gi,'').trim()||'Touch a setting and this line tells you what it does.')}
const out=g=>g?sb('data-pz="back"','BACK',1):!HS.home&&hsHasLg()?sb('data-stp="lg"','BACK',1):sb('data-shh="home"','HOME',1);
const head=(t,o,g)=>`<header class="sgh">${o.back!=null?`<button type="button" class="kbk" data-stp="s:${o.back}">${AR(-1)}BACK</button>`:''}<h1>${t}</h1>${o.tabs||''}<span class="ksp"></span>${o.right||''}${g&&o.back!=null?'':out(g)}</header>`;
function cas(g){const rk=rkInGame();return`<div class="sgs sgcs">${head('HOW YOU LIKE TO PLAY',{right:sb('data-hsmore="1"','MORE OPTIONS')},g)}<div class="sggr">${rk?R('speed',{w:'h2'})+R('rkcam'):`<div class="sg3" data-tid="style">${styC()}</div>`+diff()+gfxT()}${R('sound')}${R('vol.music',{off:muted?'SOUND IS OFF':''})}</div>${foot('play')}</div>`}
/* GRAPHICS on one tile: CASUAL's page and the game's MENU */
function gfxT(at){const w=gfxWhy(),k=gfxNow();return tile({id:'gfx',n:'Graphics',off:w?' ':''},w?`<div class="sgc"><i class="sgx">${GFX.find(x=>x[0]===k)[1]}</i></div>`:`<div class="sgc">${arr(-1,'Graphics')}<b class="sgv">${GFX.find(x=>x[0]===k)[1]}</b>${arr(1,'Graphics')}<span class="tgo" hidden>${GFX.filter(x=>gfxOk(x[0])).map(x=>`<button type="button" class="${x[0]===k?'sel':'alt'}" data-gfx="${x[0]}" aria-pressed="${x[0]===k}">${x[1]}</button>`).join('')}</span></div>`)}
const foot=(t,h)=>`<footer class="sgf">${h||(RSD.ask===t?`<p class="sgl" role="status">${RSD.M[t].say()}</p><button type="button" class="kbt y" data-rsd="${t}" data-rsy="1">RESTORE</button><button type="button" class="kbt" data-rsd="">CANCEL</button>`:`<p class="sgl" role="status">${line()}</p>${RSD.M[t]&&!rkInGame()?`<button type="button" class="sgrs" data-rsd="${t}">Restore defaults</button>`:''}`)}</footer>`;
function stpHtml(t,g){D.vals={};t=key(t);const T=tabs(g);if(!T.some(x=>x[0]===t))t='play';if(styShows('simpleSettings')&&!HS.more)return cas(g);
 let p=PG[t](g);if(typeof p==='string')return`<div class="sgs sgfull">${p}</div>`;if(D.sub&&(!p[2]||p[2].back==null)){D.sub='';p=PG[t](g)}const o=p[2]||{};
 return`<div class="sgs sg_${t}${o.cls?' '+o.cls:''}"><nav class="sgrl" aria-label="Settings pages">${T.map(([k,n])=>`<button type="button" class="${k===t?'on':''}" data-setc="${k}" aria-current="${k===t?'page':'false'}">${n}</button>`).join('')}</nav><div class="sgm">${head(p[0],o,g)}<div class="sggr">${p[1]}${o.body||''}</div>${foot(t,o.foot)}</div></div>`}
/* ----- drawing again: the button that was pressed keeps the focus ----- */
const root=()=>['pzs','gset'].map($).find(e=>e&&e.classList.contains('on'));
const btns=t=>[...t.querySelectorAll('button')].filter(b=>!b.closest('[hidden]'));
function sync(){const r=root();if(!r)return;const g=r.id==='pzs';if(g)pzSetDraw();else r.innerHTML=stpHtml(HS.set,false);refocus(r)}
function refocus(r){const f=D.fc;if(!f||document.activeElement&&document.activeElement!==document.body&&document.activeElement.isConnected&&r.contains(document.activeElement)&&document.activeElement!==r)return;let b=null;if(f.tid){const t=r.querySelector(`[data-tid="${f.tid}"]`);if(t)b=btns(t)[f.i]||btns(t)[0]}if(!b&&f.sig)b=r.querySelector(f.sig);if(b)try{b.focus({preventScroll:true})}catch(e){/*fine: focus*/}}
let pend=0;const later=()=>{if(!pend)pend=setTimeout(()=>{pend=0;sync()},0)};
addEventListener('click',e=>{try{const r=root();if(!r||!r.contains(e.target)||e.target.closest('[hidden]'))return;const t=e.target.closest('[data-tid]'),b=e.target.closest('button');D.txt='';if(t)D.tip=t.dataset.tid;
 if(b){D.fc=t?{tid:t.dataset.tid,i:btns(t).indexOf(b)}:{sig:kpSig(b)};if(b.dataset.setc||b.dataset.stp){D.tip='';D.txt=''}}later()}catch(x){quiet('stp:click',x)}},true);
function set(a){const[k,v]=a.split(':');if(k==='s'){D.sub=v;D.tip='';RSD.ask=''}else if(k==='c'){HS.ctl=v;D.sub=''}else if(k==='lg')lgOpenStand()}
function stpStep(b){const t=b.closest('.sgt'),d=b.dataset.sg,h=t&&t.querySelector('.tgo');if(!h)return;const i=h.querySelector('input');if(i){const lo=+i.min,hi=+i.max,st=hi>10&&lo===0?10:hi-lo>=5?1:(hi-lo)/10,v=+i.value,n=st===1&&v%1?(d>0?Math.ceil(v):Math.floor(v)):v+ +d*st;i.value=Math.max(lo,Math.min(hi,+n.toFixed(2)));i.dispatchEvent(new Event('input',{bubbles:true}));i.dispatchEvent(new Event('change',{bubbles:true}));return}
 const L1=[...h.querySelectorAll('button:not(:disabled)')],k=L1.findIndex(isOn);L1[(k+(d==='t'?1:+d)+L1.length)%L1.length].click()}
document.addEventListener('click',e=>{try{const c=e.target.closest;if(!c)return;let b;if(b=e.target.closest('[data-sg]'))stpStep(b);else if(b=e.target.closest('[data-gfx]')){if(!b.disabled)gfx(b.dataset.gfx)}else if(b=e.target.closest('[data-lvn]'))STY_IO.lv[1](+b.dataset.lvn);else if(b=e.target.closest('[data-stp]'))set(b.dataset.stp);else if(b=e.target.closest('[data-stk]')){D.key=b.dataset.stk;D.ln=-1}else if(b=e.target.closest('[data-stl]'))D.ln=+b.dataset.stl;else if((b=e.target.closest('[data-shh=home]'))&&b.closest('#gset'))openHome()}catch(x){quiet('stp:on click',x)}});
addEventListener('keydown',e=>{try{if(e.key==='Escape'&&D.sub&&root()&&!scrOvOn('ctrp')&&!scrOvOn('padw')){e.preventDefault();e.stopImmediatePropagation();back()}}catch(x){quiet('stp:on keydown',x)}},true);
/* one step back inside SETTINGS; false = there is none (pad.js B, Escape) */
function back(){if(!D.sub||!root())return false;const b=root().querySelector('[data-stp^="s:"].kbk');D.sub=b?b.dataset.stp.slice(2):'';sync();return true}
function open(t,s){D.sub=s||'';D.tip=D.txt='';RSD.ask='';HS.more=true;if(GPZ&&GPZ.on||G&&GMD){if(!GPZ.on)pzOpen();GPZ.st=t;pzSet()}else{HS.set=t;openSet()}}
const pg=t=>{D.sub='';D.tip=D.txt='';RSD.ask=''};
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{STP})}catch(e){quiet('stp:start',e)}});
return{html:stpHtml,tabs,key,open,gfx,gfxNow,gfxT,gfxWhy,sync,back,pg,AR,D,say:(id,t)=>{D.tip=id;D.txt=t;later()}}})();

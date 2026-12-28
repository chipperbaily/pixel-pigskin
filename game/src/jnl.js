/* ---------- v6.04 (#614, clean-9; #615, #616) JOIN A FRIEND'S LEAGUE, by Art's approved pictures ----------
   THE CODE: five boxes and our own number pad (a real keyboard and a pasted code work too). THE TEAM: all teams with their helmets, the taken ones dim with the name, your pick at the left in its uniform, your name.
   The list is read again when the page comes back to the front and when a team turns out to be taken. The league itself: lk.js (lnFind, lnJoin). HOME.join = {step 'code' | 'teams', code, info, pick, nm, busy, msg}. One name: JNL.
     JNL.open()  the code     JNL.show()  draws HOME.join, closed when there is none ---------- */
const JNL=(()=>{
const N=5,nick=s=>{const w=String(s).trim().split(/\s+/).pop();return w.length>2?w:String(s)},up=s=>hmEsc(String(s||'').toUpperCase());
const HOMEB='<button type="button" class="kbt y" data-jn="home">HOME</button>',BACKB='<button type="button" class="kbt rkbk" data-jn="back"><i aria-hidden="true"></i>BACK</button>';
const note=J=>`<p class="frh${J.msg&&!J.busy?' bad':''}" id="lnmsg" data-c="frh" role="status">${J.busy?J.step==='code'?'Looking...':'One moment...':J.msg?sc(hmEsc(J.msg)):''}</p>`;
/* a league's team document -> the dressed team */
function joinKit(t){const d=t.d,c=d&&d.lk&&/^#/.test(d.lk.c)?{c:d.lk.c,d:d.lk.d||'#ffffff'}:{c:'#33518f',d:'#ffffff'};try{return MTE.rec({id:t.i,name:t.nm,col:c,wd:d&&d.lo&&d.lo.wd?JSON.parse(JSON.stringify(d.lo.wd)):null},true)}catch(e){quiet('jnl:kit',e);return MTE.rec({id:t.i,name:t.nm,col:c,wd:null},true)}}
const helm=t=>{const k=joinKit(t);return MTE.hat({id:t.i,name:t.nm,col:{c:k.c,d:k.d},wd:t.d&&t.d.lo&&t.d.lo.wd?JSON.parse(JSON.stringify(t.d.lo.wd)):null},52)};
function code(J){return`<div class="rkpg"><header class="rkh">${BACKB}<h1>JOIN A FRIEND'S LEAGUE</h1><span></span>${HOMEB}</header><section class="frc"><div><h2>Type the league code</h2><p class="frh">Your friend can see it on the league's page.</p>
 <div class="frx" id="jnx" role="status" aria-label="Numbers so far: ${J.code.split('').join(' ')||'none'}">${FRP.boxes(J.code,N)}</div>${note(J)}<button type="button" class="stgo frgo" data-jn="find"${J.code.length<N||J.busy?' disabled':''}>FIND THE LEAGUE</button></div>${FRP.pad('jk')}</section></div>`}
const week=m=>{const n=LNC.layoutOf(m)===2&&m.shape?m.shape.games:14;return m.ph==='reg'&&m.wk<n?`week ${m.wk+1} of ${n}`:m.wk>=n+2&&!m.shape?'the season is over':'playoffs'};
function joinTeams(J){const I=J.info,m=I.meta,p=I.teams[J.pick],k=p?joinKit(p):null;
 return`<div class="jnt"><div class="jnl">${MTE.stand(k?k.c:'#1b2440')}${k?`<div class="jnm" aria-hidden="true">${MTE.man(k,'b',300).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}</div>`:''}${BACKB}</div>
 <div class="jnr"><header><h1>${up(m.nm)}</h1><small>Season ${m.season}, ${week(m)}</small>${HOMEB}</header><div class="jng" role="group" aria-label="Teams">${I.teams.map(t=>{const off=t.slot&&!t.mine;return`<button type="button" class="${J.pick===t.i?'on':''}${off?' off':''}" data-jn="p:${t.i}" aria-pressed="${J.pick===t.i}"${off||J.busy?' disabled':''}>${helm(t)}<span><b>${up(t.nm)}</b>${off?`<small>Taken by ${up(t.slot.nm)}</small>`:t.mine?'<small>Your team</small>':''}</span></button>`}).join('')}</div>
 ${note(J)}<footer><label><small>Your name</small><input id="lnnm" maxlength="40" value="${hmEsc(J.nm||'')}" placeholder="NAME" autocomplete="off" autocapitalize="characters" spellcheck="false"></label><button type="button" class="stgo" data-jn="go"${!p||J.busy?' disabled':''}>${p?(p.mine?'RESUME AS ':'JOIN AS ')+up(nick(p.nm)):'ALL TEAMS ARE TAKEN'}</button></footer></div></div>`}
function joinShow(sel){const J=HOME.join,e=scrOvMake('jn');if(!J){if(scrOvOn('jn'))scrOvHide('jn',true);return}J.code=String(J.code||'').replace(/\D/g,'').slice(0,N);
 const g=e.querySelector('.jng'),y=g?g.scrollTop:0;e.innerHTML=J.step==='code'?code(J):joinTeams(J);const h=e.querySelector('.jng');if(h)h.scrollTop=y;if(!scrOvOn('jn'))scrOvShow('jn');const b=sel&&e.querySelector(sel);if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
function joinOpen(){if(!lnHostOK()){notice('Linked leagues only work on the installed or GitHub version');return}HOME.join={step:'code',code:'',busy:false,msg:'',nm:LNK.lastNm||(acEmail()?acNm():'')};joinShow()}
/* a key of the pad: only the boxes, the button and the line change */
function joinKey(k){const J=HOME.join,b=document.getElementById('jnx');if(!J||J.busy||!b)return;J.code=k==='del'?J.code.slice(0,-1):(J.code+String(k).replace(/\D/g,'')).slice(0,N);J.msg='';b.innerHTML=FRP.boxes(J.code,N);b.setAttribute('aria-label','Numbers so far: '+(J.code.split('').join(' ')||'none'));
 document.querySelector('#jn .frgo').disabled=J.code.length<N;const m=document.getElementById('lnmsg');m.textContent='';m.className='frh'}
const first=(I,old)=>{const f=I.teams,o=f[old];if(o&&(!o.slot||o.mine))return old;const t=f.find(x=>x.mine)||f.find(x=>!x.slot);return t?t.i:null};
async function find(quietly){const J=HOME.join;if(!J||J.busy)return;const was=J.step;if(was==='code'&&J.code.length<N)return;if(!quietly){J.busy=true;J.msg='';joinShow()}
 try{const I=await lnTwice(()=>lnFind(was==='code'?J.code:J.info.code));if(HOME.join!==J||J.busy&&quietly)return;J.busy=false;
  if(was==='code'&&lnClosed(I.meta)&&!I.teams.some(t=>t.mine)){J.msg=LN_CLOSED;joinShow('.frgo');return}
  name();J.info=I;J.step='teams';J.pick=first(I,J.pick);joinShow('.jng .on')}
 catch(e){if(HOME.join!==J||quietly)return;J.busy=false;J.msg=lnMsg(e);joinShow('.frgo')}}
const name=()=>{const b=document.getElementById('lnnm');if(b&&HOME.join)HOME.join.nm=b.value};
async function joinGo(){const J=HOME.join;if(!J||J.busy||J.pick==null)return;name();if(!lnName(J.nm)){J.msg='Type your name first.';joinShow('#lnnm');return}J.busy=true;J.msg='';joinShow();
 try{const nm=lnName(J.nm);LNK.lastNm=nm;const s=await lnTwice(()=>lnJoin(J.info,J.pick,nm));if(HOME.join!==J)return;const p=J.info.teams[J.pick],cm=J.info.meta.commish,R=J.info.teams.filter(t=>t.slot&&t.i!==p.i).map(t=>({i:t.i,pn:t.slot.nm,com:t.slot.uid===cm}));HOME.join=null;joinShow();hmPlay(s.id);if(!p.mine)MLG.welcome(S,R)}
 catch(e){if(HOME.join!==J)return;J.busy=false;J.msg=lnMsg(e);if(e&&e.kind==='taken'){try{J.info=await lnFind(J.info.code);J.pick=null;J.pick=first(J.info,null)}catch(x){quiet('jnl:go',x)}}if(HOME.join===J)joinShow('.jng .on')}}
function joinAct(a){const J=HOME.join;if(!J)return;if(a==='home'){HOME.join=null;joinShow();openHome();return}if(a==='back'){if(J.step==='teams'&&!J.acct){name();J.step='code';J.busy=false;J.msg='';joinShow('.frgo')}else{HOME.join=null;joinShow()}return}
 if(a==='find')return find();if(a==='go')return joinGo();if(a[0]==='p'&&!J.busy){name();J.pick=+a.slice(2);J.msg='';joinShow(`[data-jn="${a}"]`)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-jn],[data-jk]');if(!b)return;if(b.dataset.jk)joinKey(b.dataset.jk);else joinAct(b.dataset.jn)}catch(x){quiet('jnl:click',x)}});
const live=()=>scrOvOn('jn')&&HOME.join&&HOME.join.step==='code';
addEventListener('keydown',e=>{try{if(!scrOvOn('jn')||e.ctrlKey||e.metaKey||e.altKey)return;const box=e.target&&e.target.id==='lnnm';if(e.key==='Escape'){e.preventDefault();e.stopPropagation();joinAct('back')}
 else if(live()&&(/^[0-9]$/.test(e.key)||e.key==='Backspace')){e.preventDefault();e.stopPropagation();joinKey(e.key==='Backspace'?'del':e.key)}
 else if(e.key==='Enter'&&!e.repeat&&(box||live()&&!(document.activeElement&&document.activeElement.matches(HOME.join.code.length===N?'button:not([data-jk])':'button')))){e.preventDefault();e.stopPropagation();if(box)e.target.blur();else find()}}catch(x){quiet('jnl:keydown',x)}},true);
addEventListener('paste',e=>{try{if(!live())return;const m=String((e.clipboardData||{getData:()=>''}).getData('text')).match(/(?:^|\D)([1-9]\d{4})(?!\d)/);if(m){e.preventDefault();HOME.join.code='';joinKey(m[1])}}catch(x){quiet('jnl:paste',x)}});
document.addEventListener('visibilitychange',()=>{try{const J=HOME.join;if(document.visibilityState==='visible'&&scrOvOn('jn')&&J&&J.step==='teams'&&!J.busy&&!(document.activeElement&&document.activeElement.id==='lnnm'))find(true)}catch(x){quiet('jnl:visible',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{JNL})}catch(e){quiet('jnl:start',e)}});
return{open:joinOpen,show:joinShow,key:joinKey,act:joinAct}})();

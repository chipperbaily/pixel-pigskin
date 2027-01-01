/* ---------- v5.95, v6.00 (#608, #613) HOME ----------
   By Art's approved pictures (ready\clean-6): the player of the LAST TEAM HE PLAYED WITH, ranked or league, stands at the left in its uniform, his name strip opens MY TEAM on that team (never played: the ranked
   team's starter look). At the right LEAGUES and RANKED (yellow = LEAGUES until he played a ranked game last, v6.75 #914), SCRIMMAGE, FRIENDS, DAILY, HOW TO PLAY and the gear; the first time START HERE (the tutorial) is the one big button until
   it was done or skipped, or another game was played (tu.js tutPlayNow). The bottom line: who is signed in, the version, SHARE. One line of news (a game online, a failed sign-in, INSTALL, two playbooks) stands
   where the title is, one at a time. Kept on the phone: pixelPigskin.homeTeam = 'rk' or the league's id. One name: HOM.
     HOM.page()  the whole screen, for hs.js ttlShow     HOM.id()  whose player he is     HOM.acct()  the sign-in words (ac.js acPaint)     HOM.leagues()  a tap on LEAGUES ---------- */
const HOM=(()=>{
const KEY='pixelPigskin.homeTeam';let C={k:'',h:''},sin=false;
const id=()=>{let v=null;try{v=lsGet(KEY)}catch(e){/*fine: storage*/}return v&&v!=='rk'&&rdVis().some(e=>e.id===v)?v:'rk'};
/* the picture is made again only when the team changed (a league is read from the phone for it) */
function homMan(){try{const i=id(),e=i==='rk'?null:rdVis().find(x=>x.id===i),k=i+'|'+(e?e.upd+(S&&S.id===i?JSON.stringify(S.lg&&S.lg.teams[S.lg.me].wd||0).length:''):lsGet('pixelPigskin.rkTeam'))+APP_VERSION;if(C.k!==k)C={k,h:make(i,e)};return C.h}catch(e){quiet('hom:man',e);return''}}
const PEN='<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" aria-hidden="true"><path d="M4 20L5 15L16 4L20 8L9 19ZM13 7L17 11"/></svg>';
function make(i,e){const t=MTE.look(i);if(!t)return i==='rk'?'':make('rk',null);const fresh=!e&&!rtGet().set,n=t.n;
 return`<div class="hom">${MTE.stand(t.c)}</div><div class="hommn">${MTE.man(t,'b',220).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}<button type="button" class="homnm" data-hom="${hmEsc(i)}" aria-label="My team: ${hmEsc(n)}. Change the uniform"><span><b>${hmEsc(n)}</b><small>${e?hmEsc(e.name):fresh?'Tap to make it yours':t.n==='MY TEAM'?'Tap to change':'MY TEAM'}</small></span>${PEN}</button></div>`}
onGameStart('hom',{after(){try{if(!G||G.online||G.daily)return;const v=G.rk?'rk':S&&S.lg&&!S.sbx&&!G.exh?S.id:'';if(v)lsSet(KEY,v)}catch(e){quiet('hom:start',e)}}});
/* ----- the small lines ----- */
const saved=i=>{try{const o=gsPeek(i);return o?o:null}catch(e){return null}};
function rkLine(){try{if(rkCanResume()){const o=saved(RK_ID);if(o)return'Resume, '+gsQ(o.g)}const r=rkLoad().r;return r==null?'Climb the ranks':rkRankName(r)+' '+r}catch(e){quiet('hom:rank',e);return'Climb the ranks'}}
function lgLine(){try{const ix=rdVis(),i=id(),e=ix.find(x=>x.id===i)||hsLastIdx(ix);if(!e)return'Play a season';const o=gsHas(e.id)&&saved(e.id);if(o&&!o.exh)return'Resume, '+gsQ(o.g);const f=hsInfo(e);return hmEsc(sc(f.wk)+(f.of&&/^WEEK/.test(f.wk)?' of '+f.of:''))}catch(e){quiet('hom:league',e);return'Play a season'}}
const DOT='<i class="homd" aria-hidden="true"></i>';
function frLine(){try{if(!acEmail())return'Play a friend';const i=fdInvList().length,q=FD.dot||fdCache().rq|0,n=i+q;return n?DOT+(i&&q?n+' waiting':i?i+' invite'+(i>1?'s':''):q+' request'+(q>1?'s':'')):'Play a friend'}catch(e){return'Play a friend'}}
const dlLine=()=>{try{const a=!dlToday().played,k=KOP.dot();return a||k?DOT+(a?'New today':'KNOCKOUT'):'Done today'}catch(e){return'New today'}};
/* one league (and none waiting in the account): its next game; no league anywhere: PICK YOUR TEAM at once (renderHome, #914); else MY LEAGUES */
function leagues(){const ix=rdVis();if(ix.length===1&&!acRows(ix).rows){UI.hm=false;hmPlay(ix[0].id)}else hmOpen('lg')}
/* ----- the news line, the most important one ----- */
const HINST_K='pixelPigskin.insthint';
function hint(){try{if(!instOn())return'';let n=+(lsGet(HINST_K)||0);const pc=pwaPC();if(!pc&&!sessionStorage.getItem('pp.ih')){if(n>=3)return'';n++;lsSet(HINST_K,String(n));sessionStorage.setItem('pp.ih','1')}
 return`<div class="homw" role="note"><span>${pc?'Install it on this computer':'Add it to your home screen'}: full screen, works offline. ${pwaEv?'<button type="button" class="homl" data-inst="go"><u>Install</u></button>':'<a href="welcome.html#install" target="_blank" rel="noopener" data-inst="how">How to install</a>'}</span><button type="button" class="hsihx" data-inst="no" aria-label="Hide this hint">×</button></div>`}catch(e){return''}}
function homNews(){const a=olHomeCard()||pbAskHtml();if(a)return`<div class="homw">${a}</div>`;
 if(ACC.fail&&!acEmail()&&acOk())return`<div class="homw" role="alert"><span class="hsaf">Sign-in didn't finish. Try Safari or Chrome.</span><button type="button" class="hsihx" data-ac="fx" aria-label="Close this message">×</button></div>`;
 if(acEmail()&&ACC.hi&&Date.now()-ACC.hi<20000)return'<div class="homw" role="status"><span>Your account\'s leagues and playbook are back.</span></div>';
 return hint()}
/* ----- the bottom line ----- */
const lk=(at,t)=>`<button type="button" class="homl" ${at}>${t}</button>`;
/* the nickname; none yet: the account's first name, never the email */
function acct(){try{if(ACC.busy)return'<span>Working...</span>';if(acEmail()){const h=acHint(),who=fdMyNick()||String((LNK.test?LNK.test.name:h&&h.name)||'').trim().split(' ')[0];return lk('data-homa="acct"',who?`Signed in as <u>${hmEsc(who)}</u>`:'<u>Signed in</u>')}if(!acOk())return'';
 return sin?`<span class="ac13">You must be 13 or older.</span> <button type="button" class="btn" data-ac="in">SIGN IN WITH GOOGLE</button> ${lk('data-homa="sin0"','<u>Cancel</u>')}`:lk('data-homa="sin"','<u>Sign in</u>')}catch(e){quiet('hom:acct',e);return''}}
/* ----- the page ----- */
const ic=p=>`<svg width="34" height="34" viewBox="0 0 34 34" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const SHIELD=ic('<path d="M17 3C21 6 25 7 29 7V16C29 24 24 28 17 31C10 28 5 24 5 16V7C9 7 13 6 17 3Z"/><path d="M17 10L19 14.500L23.500 15L20 18L21 22.500L17 20L13 22.500L14 18L10.500 15L15 14.500Z"/>'),CUP=ic('<path d="M10 5H24V14C24 19 21 22 17 22C13 22 10 19 10 14ZM10 8H5C5 13 7 15 10 15M24 8H29C29 13 27 15 24 15M17 22V28M11 29H23"/>');
const GEAR='<svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.500 7.500 0 0 0 0-2l2.100-1.600-2-3.500-2.500 1a7.600 7.600 0 0 0-1.700-1L15 3h-4l-.4 2.700a7.600 7.600 0 0 0-1.700 1l-2.500-1-2 3.500L6.600 11a7.500 7.500 0 0 0 0 2l-2.100 1.600 2 3.500 2.500-1a7.600 7.600 0 0 0 1.700 1L11 21h4l.4-2.700a7.600 7.600 0 0 0 1.700-1l2.500 1 2-3.500zM13 15.500a3.500 3.500 0 1 1 0-7 3.500 3.500 0 0 1 0 7z"/></svg>';
const b=(c,at,t,s,i)=>`<button type="button" class="${c}" ${at}>${i||''}${t}${s?`<small>${s}</small>`:''}</button>`;
function buttons(){const RK='data-tt="rk"',LG='data-tt="lg"',SC='data-tt="qp"',FR='data-tt="fr"',DL='data-dly="open"',row=(h,c)=>`<div class="homr${c||''}">${h}</div>`,end=b('homh hmt'+(tutPlayNow()?' nw':''),'data-tt="help"','TRAINING ROOM',tutPlayNow()?'How to play, practice':'How to play, practice, playbook')+b('homgr','data-tt="set" aria-label="Settings"',GEAR);
 if(tutPlayNow())return row(b('homb y st','data-tt="now"','START HERE','Learn it by playing a few easy downs'))+row(b('homs',LG,'LEAGUES','Play a season')+b('homs',RK,'RANKED',rkLine())+b('homs',SC,'SCRIMMAGE','Just for fun'))+row(b('homh',FR,'FRIENDS')+b('homh',DL,'DAILY')+end,' h');
 const y=lsGet(KEY)==='rk';return row(b('homb'+(y?'':' y'),LG,'LEAGUES',lgLine(),CUP)+b('homb'+(y?' y':''),RK,'RANKED',rkLine(),SHIELD))+row(b('homs',SC,'SCRIMMAGE','Just for fun')+b('homs',FR,'FRIENDS',frLine())+b('homs',DL,'DAILY',dlLine()))+row(end,' h')}
function page(){return`${homMan()}<div class="ttw">${homNews()||'<h1 class="ttn">PIXEL PIGSKIN</h1>'}${buttons()}<div class="hsf"><span class="hsa">${acct()}</span><span class="hsv">${NV_UPD&&nvNotesSince(NV_UPD.from).length?lk('data-nv="new"',"<u>What's new</u>"):''}<i${NV_UPD&&nvNotesSince(NV_UPD.from).length?' class="nvo"':''}>v${APP_VERSION}</i>${IS_BETA?' <b class="betat">BETA</b>':''}${devOn()?' <b class="devm">DEV</b>':''}</span>${lk('data-shr="go"','<u>Share the game</u>')}</div></div>`}
document.addEventListener('click',e=>{try{const c=e.target.closest;if(!c)return;const h=e.target.closest('[data-hom]'),a=e.target.closest('[data-homa]');if(h)MTE.open('home',h.dataset.hom);else if(a){const k=a.dataset.homa;if(k==='acct'){ttlHide();UI.hm=HS.home=true;STP.open('acct')}else{sin=k==='sin';ttlShow(true)}}}catch(x){quiet('hom:click',x)}});
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{HOM})}catch(e){quiet('hom:start',e)}});
return{page,id,acct,leagues}})();

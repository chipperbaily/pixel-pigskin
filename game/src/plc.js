/* ---------- v5.98 (#608, group 3) PLAY CALL, and the offense lists the PLAYBOOK shows ----------
   TOP PICKS (three TRY IT = the game's suggestions, three YOURS = starred plays, then the ones he calls most), SHORT, DEEP, RUNS and, in ADVANCED, MORE. With GRIDIRON's new buttons (pbt.js) KICKS too, first on 4th down. One tap on a card calls the play; the (i) opens
   its info page (pdw.js). ADVANCED shows the concepts as groups. PLAYBOOK (the button) picks SIMPLE, BASIC or ADVANCED (S.ofx) or lets the game pick one. One name: PLC.
     PLC.paint()  the sheet into #pcs   PLC.items(tab, inGame, grp)  what a tab holds   PLC.cards(items)   PLC.line(p)   PLC.count(name)   PLC.plEsc()  Escape goes one step back */
const PLC=(()=>{
const D={tab:'TOP',grp:[],pg:0,pan:false},DEEPK=new Set(['FLOOD','LEVELS','Y-CROSS','FOUR VERTS','SHOT','PLAY-ACTION','HAIL MARY']),CNT='pixelPigskin.pcn';
/* a concept group's line in ADVANCED */
const GL={'RED ZONE':'Drawn for the last ten yards.',SLANTS:'Quick breaks inside.',STICK:'Sit in a zone, break from man.',SMASH:'A short route under a corner route.',FLOOD:'Three men, one side, three depths.','CURL-FLAT':'A flat route under the curls.',MESH:'Two crossers rub past each other.',LEVELS:'Two depths across the middle.','Y-CROSS':'A deep crosser behind short routes.','FOUR VERTS':'Everyone goes deep.',SHOT:'Deep posts and corners for a big play.',SCREEN:'Throw it behind the rush.','PLAY-ACTION':'Fake the run, throw behind them.','INSIDE RUN':'Hit it between the tackles.','OUTSIDE RUN':'Get to the edge.'};
const line=p=>{try{return styShows('plainWords')?casLine(p):playLine(p)}catch(e){return''}};
const conTab=c=>c.tag==='RUN'?'RUNS':DEEPK.has(c.k)?'DEEP':'SHORT',conOf=n=>OFF_CONCEPTS.find(c=>c.plays.includes(n));
const playTab=p=>{if(p.run)return'RUNS';const c=conOf(p.name);return c?conTab(c):playType(p)==='DEEP'?'DEEP':'SHORT'};
const ok=(i,g)=>{const p=S.plays[i];return!!p&&!pxOut(p)&&(!g||sitOk(p)&&penCallOk(p))},conN=c=>c.k==='SITUATIONAL'?'QB SNEAK':c.k;
const con=c=>({i:ofxIdx(ofxCur(c)),k:c.k,n:conN(c)}),one=i=>({i,n:S.plays[i].name});
const nPl=n=>n+(n===1?' PLAY':' PLAYS');
/* the plays he calls most, on this phone: {name: times} */
const cnt=()=>{try{return JSON.parse(lsGet(CNT)||'{}')||{}}catch(e){return{}}};
function count(n){const o=cnt();o[n]=(o[n]||0)+1;const k=Object.keys(o);if(k.length>120)k.sort((a,b)=>o[a]-o[b]).slice(0,40).forEach(x=>delete o[x]);lsSet(CNT,JSON.stringify(o))}
function top(){const lv=ofxLv(),bas=lv==='BASIC',out=[],has=i=>out.some(x=>x.i===i),add=(x,tag)=>{if(x&&ok(x.i,true)&&!has(x.i)&&out.length<KC.PER)out.push({...x,tag})};
 const cards=bas?ofxCards(true):null,asCard=i=>{const c=cards&&cards.find(c=>ofxIdx(ofxCur(c))===i);return c?con(c):one(i)};
 try{if(!window.__NOSUG)sugCached().slice(0,3).forEach((c,k)=>{const x=asCard(c.i);if(!k&&styShows('plainWords'))x.w=casSugWhy(S.plays[c.i]);add(x,'TRY IT')})}catch(e){quiet('plc:top',e)}
 if(sitEndNow()){const i=S.plays.findIndex(p=>p&&/HAIL MARY/.test(p.name));if(i>=0)add(one(i),'')}
 let n=0;const mine=i=>{if(n<3&&i>=0&&ok(i,true)&&!has(i)){add(asCard(i),'YOURS');n++}};favNow().forEach(f=>mine(ofxIdx(f)));const C=cnt();Object.keys(C).filter(k=>C[k]>1).sort((a,b)=>C[b]-C[a]).forEach(k=>mine(pxIdx(ofxIdx(k))));
 /* nothing of his yet: the sheet itself, one of each kind in turn */
 const T=['SHORT','DEEP','RUNS'].map(t=>lv==='ADVANCED'?ofxCards(true).filter(c=>conTab(c)===t).map(con):items(t,true));for(let k=0;out.length<KC.PER&&k<16;k++)for(const l of T)if(l[k])add(l[k],'');
 return out}
function plGroups(tab,g){return OFF_CONCEPTS.filter(c=>conTab(c)===tab).map(c=>({c,L:c.plays.map(ofxIdx).filter(i=>i>=0&&ok(i,g))})).filter(x=>x.L.length).map(({c,L})=>L.length===1?{...one(L[0]),n:c.sit?S.plays[L[0]].name:c.k}:{g:c.k,L,n:c.k,w:GL[c.k]||c.what,i:L[0]})}
function more(g){const all=S.plays.map((p,i)=>i).filter(i=>ok(i,g)),G2=ofxGroups(g),get=k=>(G2.find(x=>x[0]===k)||[0,[]])[1],fav=favNow().map(ofxIdx).filter(i=>i>=0&&ok(i,g)),mine=get('MY PLAYS'),oth=get('OTHER');
 return[{g:'FAVORITES',L:fav,w:'The ones you gave a star.',no:"Tap the star on a play's info page. Then it stands here."},{g:'YOUR PLAYS',L:mine,w:'Drawn by you in the designer.',no:'Draw a play in the PLAYBOOK, between games. Then it stands here.'},{g:'OTHER PLAYS',L:oth,w:'The rest of the book.',no:'Every play has its place under SHORT, DEEP and RUNS.'},
  {g:'FORMATIONS',L:all,w:'All '+all.length+', by how they line up.',f:1}].map(x=>({...x,n:x.g,i:x.L.length?x.L[0]:-1}))}
const FW={BASE:'Two wide, a slot, a tight end, a back.',TRIPS:'Three men to one side.',SPREAD:'Four or five spread out.',HEAVY:'Big men up front.',BACKS:'Two men in the backfield.','SINGLE WING':'The old way: a deep tailback.',OTHER:'Everything else.'};
function forms(L){return FGS.map(f=>({f,l:L.filter(i=>formGroup(S.plays[i])===f)})).filter(x=>x.l.length).map(({f,l})=>({g:f,L:l,n:f,w:FW[f]||'',i:l[0]}))}
/* v6.69 (#860, owner: 'one card per idea, and a tap calls it right away'): ADVANCED on GRIDIRON, one card per idea (idea.js); n = its name, w = the play a tap calls (its name says how it lines up), or the idea's line where the names are the same. The red zone plays and HAIL MARY stay as they were, every run has its own card */
const ideas=(tab,g)=>IDEA.cards(tab,g).map(c=>c.run?one(c.i):{i:c.i,n:c.k,d:c.k,c:c.n,w:c.name===c.k?c.w:c.name}).concat(tab==='RUNS'?[]:plGroups(tab,g).filter(x=>!(x.L||[x.i]).some(i=>IDEA.of(S.plays[i].name)||S.plays[i].run)));
/* inGame = PLAY CALL (HAIL MARY and QB SNEAK only when they make sense); grp = the opened groups */
function items(tab,inGame,grp,all){const lv=ofxLv();
 if(grp&&grp.length){let L=items(tab,inGame),x=null;for(const k of grp){x=L.find(q=>q.g===k);if(!x)return[];L=x.f?forms(x.L):x.L.map(one)}return L}
 if(tab==='RUNS'&&!(grp&&grp.length)&&!all)return items(tab,inGame,grp,1).concat(inGame?gaps():bookGaps());   /* #806: the runs only GRIDIRON can block */
 if(tab==='TOP')return top();if(tab==='TRICK')return tricks();
 if(lv==='ADVANCED')return tab==='MORE'?more(inGame):IDEA.on()?ideas(tab,inGame):plGroups(tab,inGame);
 if(lv==='BASIC')return ofxCards(inGame).filter(c=>conTab(c)===tab).flatMap(c=>inGame&&c.sit==='rz'?c.plays.map(ofxIdx).filter(i=>i>=0).map(one):[con(c)]);   /* #706: inside the 10 each red zone play has its card */
 return(inGame?sugSheet():starterIdx()).filter(i=>playTab(S.plays[i])===tab).map(one)}
const gaps=()=>{try{return typeof penRuns==='function'?penRuns().map(t=>({t,n:t.name,w:t.ds})):[]}catch(e){return[]}};
/* v6.76 (#913, 3): the same runs for the PLAYBOOK between games: GRIDIRON picked, and the pack has them (not loaded yet: the packs since 75 all do) */
const bookRuns=()=>{try{if(!pxNew())return[];const P=penPack();return PEN_RUNS.filter(t=>!P||P[t.need])}catch(e){return[]}};
const bookGaps=()=>{try{return bookRuns().map(t=>({t,n:t.name,w:t.ds,b:1}))}catch(e){return[]}};
const tricks=()=>{try{return fnTricks().map(t=>({t,n:t.name,w:t.ds||''}))}catch(e){return[]}};
/* the group that is open: its name and its line */
const grpOf=(tab,inGame,grp)=>{let L=items(tab,inGame),x=null;for(const k of grp){x=L.find(q=>q.g===k);if(!x)return null;L=x.f?forms(x.L):[]}return x};
/* cur = the play in use; call = 1: a tap calls it (PLAY CALL), else it opens the info page (the PLAYBOOK) */
function cards(L,cur,call){return L.map((x,k)=>{if(x.t)return KC.card({at:call?`data-fnt="${hmEsc(x.t.id)}"`:`data-kir="${hmEsc(x.t.id)}"`,info:call&&x.t.run?`data-kir="${hmEsc(x.t.id)}"`:'',n:x.n,w:x.w,pic:`<canvas data-fntc="${hmEsc(x.t.id)}" aria-hidden="true"></canvas>`,tag:x.tag||''});
  if(x.g!=null)return KC.card({at:`data-grp="${hmEsc(x.g)}"`,n:x.n,w:x.w,pic:x.i>=0?KC.play(x.i):'<i class="kcd kc0"></i>',tag:nPl(x.L.length),aria:x.n+', '+x.L.length+' plays. '+x.w});
  const p=S.plays[x.i],w=x.w||line(p),inf=`data-kin="${x.i}"${x.k?` data-k="${hmEsc(x.k)}"`:''}${x.d?` data-kd="${hmEsc(x.d)}"`:''}`,id=x.d&&call&&cur>=0&&IDEA.of(S.plays[cur].name);
  return KC.card({at:call?`data-p="${x.i}"`:inf,n:x.n,w,pic:KC.play(x.i),tag:x.tag||(x.c>1?nPl(x.c):''),tc:x.tag==='TRY IT'?'y':'',on:call&&(cur===x.i||!!id&&id.k===x.d),info:call?inf:'',aria:(call?'Call ':'')+x.n+'. '+w+(x.c>1?'. '+x.c+' formations':'')+(x.tag?', '+x.tag.toLowerCase():'')})}).join('')}
const spot=()=>{const l=Math.round(G.los),d=G.me-G.op;return(l<=50?'Own '+l:'Their '+(100-l))+', '+(d>0?'up '+d:d<0?'down '+(-d):'tied')};
/* the same numbers in the room and in a game (#913, 3): the whole level, GRIDIRON's own runs in it */
const xr=()=>bookGaps().length;
const LV=()=>[['SIMPLE','A few good plays',starterIdx().length+xr()],['BASIC','One card for each kind of play',ofxCards(false).length+xr()],['ADVANCED',pxNew()?'Every play, one card for each idea':'Every play, in groups',S.plays.filter((p,i)=>ok(i)).length+xr()]];
const levels=(foot)=>KC.panel('PLAYBOOK',LV().map(([k,w,n])=>[`data-plv="${k}"`,k,w,n,ofxLv()===k]),foot);
function plPaint(){const e=$('pcs');if(!e||!G||!S)return;const cp=callPlay(),cur=cp?S.plays.indexOf(cp):-1,lv=ofxLv(),xb=`<button type="button" class="kx" data-a="close" aria-label="Close">${KC.X}</button>`,dn=`<div class="kdn">${G.pat?'2 POINTS':dcDn()}<small>${spot()}</small></div>`;
 const KK=PBT.kicks(),TB=(KK.length&&G.down===4?[['KICK','KICKS']]:[]).concat([['TOP','TOP PICKS'],['SHORT','SHORT'],['DEEP','DEEP'],['RUNS','RUNS']],tricks().length?[['TRICK','TRICK']]:[],lv==='ADVANCED'?[['MORE','MORE']]:[],KK.length&&G.down!==4?[['KICK','KICKS']]:[]);if(D.nw){D.nw=false;if(KK.length&&G.down===4)D.tab='KICK'}if(!TB.some(t=>t[0]===D.tab)){D.tab='TOP';D.grp=[]}
 const kk=D.tab==='KICK',L=kk?KK:items(D.tab,true,D.grp),n=Math.max(1,Math.ceil(L.length/KC.PER));D.kk=KK;D.pg=(D.pg%n+n)%n;const g=D.grp.length?grpOf(D.tab,true,D.grp):null,C=kk?L.map((x,k)=>KC.card({at:`data-kk="${k}"`,n:x.n,w:x.w,pic:x.pic,tag:x.sug?'SUGGESTED':'',tc:'y'})).join(''):cards(L.slice(D.pg*KC.PER,(D.pg+1)*KC.PER),cur,1);
 const head=g?gHead(g,D.pg,n)+xb:`${dn}${KC.tabs(TB,D.tab,'data-pct','Kinds of plays')}${KC.pager(D.pg,n)}<i class="ksp"></i>${styShows('bookLevels')?KC.btn('data-pbk aria-haspopup="dialog"','PLAYBOOK',lv):''}${xb}`;
 e.innerHTML=KC.page(head,kk?gpNote():'',C||`<p class="kno">${hmEsc(g&&g.no||'No plays here.')}</p>`)+(D.pan?levels(`<button type="button" class="kpr o" data-a="rand">PICK ONE FOR ME</button>`):'');done(e)}
const gHead=(g,pg,n)=>`<button type="button" class="kbk" data-kbk>${KC.L} BACK</button><div class="kdn kgt">${hmEsc(g.n)}<small>${hmEsc(g.w)}</small></div><i class="ksp"></i>${n>1?`<div class="kpp"><button type="button" data-kpg="-1" aria-label="Page before">${KC.L}</button><span>${pg+1} of ${n}</span><button type="button" data-kpg="1" aria-label="Next page">${KC.R}</button></div>`:''}`;
function done(e){try{const T=tricks().concat(gaps(),bookGaps());e.querySelectorAll('canvas[data-fntc]').forEach(c=>{const t=T.find(x=>x.t.id===c.dataset.fntc);c._p=t&&t.t})}catch(x){quiet('plc:done',x)}KC.after(e)}
function plFoc(q){const f=$('pcs').querySelector(q);if(f)f.focus({preventScroll:true})}
function plEsc(){if(D.pan){D.pan=false;plPaint();plFoc('[data-pbk]');return true}if(D.grp.length){D.grp.pop();D.pg=0;plPaint();plFoc('.kcb');return true}return false}
$('pcs').addEventListener('click',e=>{const b=e.target.closest('button');if(!PC.on)return;if(!b){if(e.target.classList.contains('kpn'))plEsc();return}const d=b.dataset;
 if(d.kir){pdwRun(d.kir,b,1);return}
 if(d.a==='close')closeCalls();else if(d.a==='rand')pcCall(-1);
 else if(d.p!=null)pcCall(+d.p);else if(d.kk!=null){const x=(D.kk||[])[+d.kk];closeCalls();if(x)x.go()}   /* v6.65 (#851): KICKS */
 else if(d.kin!=null){const L=items(D.tab,true,D.grp).filter(x=>x.i>=0&&x.g==null);pdwOpen(+d.kin,d.k||'',b,{call:1,L,d:d.kd})}
 else if(d.pct){D.tab=d.pct;D.grp=[];D.pg=0;plPaint();plFoc(`[data-pct="${D.tab}"]`)}
 else if(d.grp!=null){D.grp.push(d.grp);D.pg=0;plPaint();plFoc('.kcb')}
 else if(d.kbk!=null)plEsc();else if(d.kpg){D.pg+=+d.kpg;plPaint();plFoc(`[data-kpg="${d.kpg}"]`)}
 else if(d.pbk!=null){D.pan=true;plPaint();plFoc('.kpr.on')}else if(d.kpx!=null)plEsc();
 else if(d.plv){D.pan=false;D.tab='TOP';D.grp=[];D.pg=0;ofxSet(d.plv)}});
const reset=()=>{D.tab='TOP';D.grp=[];D.pg=0;D.pan=false;D.nw=true};
return{paint:plPaint,done,runs:bookRuns,items,cards,line,count,esc:plEsc,reset,levels,gHead,grpOf,conTab,playTab,_d:D}})();

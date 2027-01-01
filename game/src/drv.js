/* ---------- v6.75 (#916): THEIR DRIVE, the page (ART's picture, ready\their-drive) ----------
   What an automatic drive of the other team came to, on one page in HALFTIME's look: the stadium and the big player of the team that won the drive, what happened in two words, the drive on a field, the score and YOUR BALL.
   scr.js opens it, waits and goes on; here is only the drawing. s = the drive's result (p3.js): pl (a small object per play), sub, pts, next, spEnd, time, plays, yd, cut / endOf / stop, try, kneels, tags.
   On the field: a pass is an arc, a run a flat line, the longest gain yellow with its yards (from 10 on), a kick or a return dots; the ball lies where you get it. Their end zone is left, yours right. */
/* v5.02 (#215 4): the points of the drive on show, for the scoreboard and MENU (p4.js), so they agree with the page's score */
function drvPts(){try{return PBP.on&&PBP.g===G&&PBP.s?(PBP.s.pts|0):0}catch(e){return 0}}
const TDR=(()=>{
const q=s=>hmEsc(String(s==null?'':s)),mmss=x=>{x=Math.max(0,Math.round(x));return Math.floor(x/60)+':'+String(x%60).padStart(2,'0')},fit=x=>x.replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ');
/* what comes after the page: my ball, HALFTIME, OVERTIME or the end (the same order as oppDrive's own steps) */
function tdNext(s){const p=s.pts||0,c=s.stop!=null?s.stop:Math.max(0,G.clock-s.time);
 if(G.ot&&p>0)return'end';if(c<=0)return!G.ot&&G.me===G.op+p?'ot':'end';
 return!G.half&&c<=G.qLen*2?'half':'ball'}
function tdWords(s){const k=s.sub,L=s.pl.filter(p=>!p.to),d=L.length?L[L.length-1].desc:'',nx=tdNext(s),end={half:'HALFTIME IS NEXT',ot:'OVERTIME IS NEXT',end:"THAT'S THE GAME"}[nx];
 if(k==='td')return['THEY SCORED','TOUCHDOWN +'+s.pts];if(k==='fg')return['THEY SCORED','FIELD GOAL +'+s.pts];
 if(k==='fgm')return['YOU HELD THEM!','KICK MISSED'];if(k==='punt')return['YOU HELD THEM!','PUNT'];
 if(k==='cut')return[end||'TIME IS UP',s.kneels?'KNEEL':'TIME RAN OUT'];
 return['YOUR BALL!',/intercept/i.test(d)?'INTERCEPTED':/fumble/i.test(d)?'FUMBLE':'STOPPED ON 4TH']}
/* one small line: the try for two, your timeouts */
const small=s=>[s.try==='two'?'Try for two: '+(s.tryGood?'good':'no good'):'',...(s.tags||[]).filter(t=>/^YOU USED/.test(t)).map(t=>'You u'+t.slice(5).toLowerCase())].filter(Boolean).join('. ');
/* the drive on a field: 720 x 150, 6 units a yard */
function tdField(s,ab,c1,c2){const L=s.pl,k=s.sub,X=y=>60+y*6,Y=104,st=L[0].sp,end=k==='td'?100:clamp(s.spEnd!=null?s.spEnd:st,0,100),T='text-anchor="middle"',O='stroke="#0b1020"';
 let f=`<svg class="tdf" viewBox="0 0 720 150" role="img" aria-label="${q(`They started at their ${Math.round(st)} and went ${Math.round(s.yd)} yards`)}">`;
 for(let i=0;i<10;i++)f+=`<rect x="${60+i*60}" width="60" height="150" fill="${i%2?'#2f8f3c':'#338f40'}"/>`;
 f+=`<rect width="60" height="150" fill="${c2}"/><rect x="660" width="60" height="150" fill="${c1}"/>`;
 for(let i=0;i<=10;i++)f+=`<rect x="${59+i*60}" width="2" height="150" fill="#fff" opacity=".85"/>`;
 [10,20,30,40,50,40,30,20,10].forEach((v,i)=>f+=`<text class="n" x="${120+i*60}" y="143" ${T}>${v}</text>`);
 [ab[1],ab[0]].forEach((t,i)=>f+=`<text class="z" transform="translate(${i?690:30},48) rotate(${i?90:-90})" ${T} dominant-baseline="central">${q(t)}</text>`);
 let best=-1,bv=0;const P=L.map((p,i)=>{const b=i+1<L.length?L[i+1].sp:end;if(b-p.sp>bv){bv=b-p.sp;best=i}return[X(p.sp),X(b),/pass/i.test(p.desc)]}),H=(a,b)=>Math.min(58,14+Math.abs(b-a)*.5);
 P.forEach(([a,b,ps],i)=>{if(Math.abs(b-a)<1)return;const d=ps?`M${a} ${Y}Q${(a+b)/2} ${Y-H(a,b)*2} ${b} ${Y}`:`M${a} ${Y}L${b} ${Y}`,l=(c,w)=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;f+=l('#0b1020',9)+l(i===best?'#ffd400':'#fff',5)});
 P.forEach(([a])=>f+=`<circle cx="${a}" cy="${Y}" r="4.5" fill="#fff" ${O} stroke-width="2"/>`);
 if(best>=0&&bv>=10){const[a,b,ps]=P[best];f+=`<text class="g" x="${clamp((a+b)/2,90,630)}" y="${Y-(ps?H(a,b):6)-9}" ${T}>+${Math.round(bv)}</text>`}
 const stop=k==='punt'||k==='fgm'||k==='to',nx=stop?100-s.next:end,dots=(d)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="3.5" stroke-dasharray="2 9" stroke-linecap="round"/>`,a0=X(end);
 if(k==='fg'||k==='fgm'){const a=X(Math.max(0,end-7));f+=dots(`M${a} ${Y}Q${(a+711)/2} ${Y-150} 711 ${k==='fg'?38:92}`)}
 else if(stop&&Math.abs(nx-end)>=4)f+=dots(`M${a0} ${Y}Q${(a0+X(nx))/2} ${Y-(k==='punt'?109:44)} ${X(nx)} ${Y}`);
 return f+`<g transform="translate(${X(k==='td'?103:k==='fg'?108:nx)},${k==='fg'?38:Y}) rotate(-25)"><ellipse rx="17" ry="11" fill="#8a4a1e" ${O} stroke-width="3"/><path d="M-7 0H7M-4 -3V3M0 -3V3M4 -3V3" stroke="#fff" stroke-width="2"/></g></svg>`}
function tdPage(s){const[A,B]=GST.teams(),ab=abPair(S.name,G.opp.name),bad=s.sub==='td'||s.sub==='fg',w=bad?B:A,[t,r]=tdWords(s),nx=tdNext(s),m=small(s),n=(v,x)=>`<i><strong>${v}</strong>${x}</i>`,yd=Math.round(s.yd!=null?s.yd:0);
 const score=(nm,v)=>`<span>${q(nm)}<strong>${v}</strong></span>`,go={ball:'YOUR BALL',half:'HALFTIME',ot:'OVERTIME',end:'CONTINUE'}[nx];
 return`<div class="tdp">${MTE.stand(w.c)}<div class="tdm" aria-hidden="true">${fit(MTE.man(w,!bad&&s.sub==='to'?'ball':'w',300,false))}</div>
 <div class="tdx"><h1>${t}</h1><div class="tdr${bad?' y':''}" role="status"><b>${r}</b>${m?`<em>${q(m)}</em>`:''}<span>${n(s.plays,s.plays===1?'play':'plays')}${n(yd,yd===1?'yard':'yards')}${n(mmss(s.time),'time')}</span></div>${tdField(s,ab,myC().c,G.oc.c)}
 <div class="tdb"><div class="tds">${score(ab[0],G.me)}${score(ab[1],G.op+(s.pts||0))}</div><button type="button" class="tdq" id="pbPl">PLAYS</button><button type="button" class="tdg" id="pbGo">${go}${nx==='ball'?`<small>at your ${s.next}</small>`:''}</button></div></div></div>`}
function tdRow(p){const tag=p.to?'<em class="t">TIMEOUT</em>':p.td?'<em class="t">TOUCHDOWN</em>':p.bad?'<em class="t">TURNOVER</em>':p.fd?'<em>1ST DOWN</em>':'';
 return`<li><small>${p.dn}&amp;${100-p.sp<=p.tg?'GOAL':p.tg}</small><small>${p.sp<=50?'Own '+Math.round(p.sp):'Your '+Math.round(100-p.sp)}</small><span>${q(p.desc)}</span>${tag}</li>`}
function tdList(s){const[A,B]=GST.teams(),w=s.sub==='td'||s.sub==='fg'?B:A,L=s.pl;
 return`<div class="tdp tdo">${MTE.stand(w.c)}<div class="tdx"><div class="tdh"><h1>THEIR PLAYS</h1><button type="button" class="tdq" id="pbPl">BACK</button></div><ol class="tdl" style="--tdn:${Math.ceil(L.length/2)}">${L.map(tdRow).join('')}</ol></div></div>`}
return{page:tdPage,list:tdList,next:tdNext,words:tdWords}})();
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{TDR})}catch(e){quiet('drv:start',e)}})}catch(e){quiet('drv:start',e)}

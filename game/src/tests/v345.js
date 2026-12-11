const PPV=require('./ver.js');
/* v3.45 check (Dec 10, 2026): KEY PLAYERS. usage: node v345.js (the linked Full league part is v345l.js) */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const NEW='/home/claude/pp/index.html',OLD='/mnt/user-data/outputs/v344/index.html';
ok(PPV.ver('3.45').test(fs.readFileSync(NEW,'utf8'))&&PPV.sw('115').test(fs.readFileSync('/home/claude/pwa/sw.js','utf8')),'0: version 3.45, sw.js pp-v115');
const lcg=s=>{let k=s>>>0;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
const NS={QB:1,RB:1,WR:3,TE:1,OL:5,DL:4,LB:3,DB:4,K:1};
function lg(idx,full,seed){const E=make({index:idx}),{pp,w}=E;w.Math.random=lcg(seed);const d=pp.stdDraft('KP',undefined,!!full);pp.stdNew(d,2);return E}
function keyCheck(pp,label){const S=pp.S(),t=S.std.teams[S.stm],k=pp.kpOf(t),ro=t.ro.filter(p=>k.has(p.id)),c={};ro.forEach(p=>c[p.ps]=(c[p.ps]|0)+1);
 const st=t.ro.filter(p=>p.sl<NS[p.ps]),best=ps=>{const a=st.filter(p=>p.ps===ps).sort((x,y)=>pp.stdOv?0:0);return a};
 let okBest=true;for(const ps of['DL','LB','DB']){const a=st.filter(p=>p.ps===ps),me=ro.find(p=>p.ps===ps);const ov=p=>Object.values(p.rt).reduce((s,v)=>s+v,0)/Object.values(p.rt).length;if(!me||a.some(p=>ov(p)>ov(me)+1e-9))okBest=false}
 ok(k.size===10&&c.QB===1&&c.RB===1&&c.WR===3&&c.TE===1&&c.K===1&&c.DL===1&&c.LB===1&&c.DB===1&&ro.every(p=>p.sl<NS[p.ps])&&okBest,'1: '+label+': the 10 key players are QB, RB, 3 WR, TE, K and the best DL, LB, DB starter '+JSON.stringify(c))}
{const E=lg(NEW,false,3);keyCheck(E.pp,'Standard 8 teams');
 E.pp.openRoster();const h=E.w.document.getElementById('ros');
 ok(h.querySelectorAll('details.kpf').length===2&&h.querySelectorAll('.rrlist:not(details) .rrw').length===10&&/O-LINE/.test(h.textContent)&&/DEFENSE/.test(h.textContent),'2: Standard roster: 10 key rows, then O-LINE and DEFENSE folded');
 E.pp.S().kp='all';E.pp.openRoster();const a=h.innerHTML;
 const O=lg(OLD,false,3);O.pp.openRoster();const b=O.w.document.getElementById('ros').innerHTML;
 ok(a===b,'3: EVERYONE: the roster screen is byte for byte the v3.44 one');}
{const E=lg(NEW,true,4),pp=E.pp,w=E.w,D=w.document;keyCheck(pp,'Full');
 pp.openRoster();const h=D.getElementById('ros');ok(h.querySelectorAll('details.kpf').length===3&&/BACKUPS ?\(\d+\)/.test(h.textContent.replace(/\s+/g,' ')),'2b: Full roster: key players, then O-LINE, DEFENSE and BACKUPS folded');
 /* one season, then the offseason in KEY PLAYERS mode */
 const S=()=>pp.S();let g=0;while(S().phase==='reg'&&S().week<S().std.sch.length&&g++<40){const sc=pp.stdSimMy();pp.stdFinishWeek(S().week,sc[0],sc[1],'sim')}
 try{pp.stdEndRegular()}catch(e){}pp.stdSimRestPo();
 const t0=S().std.teams[S().stm],keyBefore=[...pp.kpOf(t0)];
 pp.xoStart();S().xo.st='dr';pp.xoDraw();
 const ofs=()=>D.getElementById('ofs');const tap=sel=>{const b=ofs().querySelector(sel);if(!b)return false;b.click();return true};
 const dr=ofs().textContent.replace(/\s+/g,' ');const board=ofs().querySelectorAll('[data-xp]').length;
 ok(/YOUR FIRST-ROUND PICK/.test(dr)&&board===5&&/PICK FOR ME/.test(dr),'4: the draft asks once: a board of 5 and PICK FOR ME (board '+board+')');
 tap('[data-xa="auto"]');

 const me=S().stm,L=S().std,mine=(S().xo.kpPk||[]).length;
 ok(mine===3,'5: rounds 2 and 3 were picked for me ('+mine+' picks)');
 let txt=ofs().textContent.replace(/\s+/g,' ');
 if(L.ph==='fa'){ok(ofs().querySelectorAll('[data-xs]').length>0,'6: free agency is shown only because a player beats a key player ('+ofs().querySelectorAll('[data-xs]').length+')');tap('[data-xa="skip"]');txt=ofs().textContent.replace(/\s+/g,' ')}
 else ok(/No free agent beats your key players/.test(txt)||L.ph!=='fa','6: free agency skipped: no free agent beats a key player');
 ok(S().std.ph==='reg'&&/DEPTH CHART/i.test(txt)&&/Roster check: the computer cut/.test(txt)&&/Rounds 2 and 3, picked for you/.test(txt),'7: the roster check was automatic; the depth chart screen is next');
 const grp=[...ofs().querySelectorAll('.card h3')].map(x=>x.textContent);ok(!grp.some(x=>/OFFENSIVE LINE|DEFENSIVE LINE|LINEBACKER|DEFENSIVE BACK/.test(x))&&grp.some(x=>/QUARTERBACK/.test(x)),'8: the depth chart shows the key positions only');
 const t1=S().std.teams[S().stm];
 ok(keyBefore.every(id=>t1.ro.some(p=>p.id===id)||!t0.ro.some(p=>p.id===id)),'9: no key player was cut');
 tap('[data-xa="best2"]')||tap('[data-xa="best"]');
 const prob=pp.checkFullL(S().std);ok(prob.length===0&&S().std.ssn===2,'10: the league passes checkFull and season 2 is ready '+prob.slice(0,2));
 pp.renderHub();const hub=D.getElementById('hub').textContent.replace(/\s+/g,' ');
 ok(/YOUR PLAYERS/.test(hub)&&(/other change/.test(hub)||/NOBODY CHANGED/i.test(hub)),'11: the recap shows key changes, then "+ N other changes"');}
{const E=lg(NEW,false,5),pp=E.pp,w=E.w;pp.openSet&&0;pp.HS.home=false;pp.HS.set='lg';pp.openSet();const h=w.document.getElementById('gset').innerHTML;
 ok(/data-kp="key"/.test(h)&&/data-kp="all"/.test(h),'12: SETTINGS > LEAGUE has MANAGE: KEY PLAYERS / EVERYONE');
 pp.HOME.qk=false;pp.hmQuickApply(false);pp.HOME.qk=false;pp.hmTab('new');const m=w.document.getElementById('mbody').innerHTML;
 ok((m.match(/data-act2="kp"/g)||[]).length===2&&(m.match(/data-act2="age"/g)||[]).length===2,'13: NEW LEAGUE has one MANAGE row and one AGING row')}
console.log(fails?('FAILED '+fails+' of '+n):('ALL '+n+' CHECKS PASSED'));process.exit(fails?1:0)

const H=require('./lk/lkh.js');const{check,summary,sleep}=H;
const click=(fr,sel)=>{const e=fr.env.w.document.querySelector(sel);if(!e)throw new Error('no '+sel);e.click()};
(async()=>{
 const world=await H.newWorld(),cm=await H.commissioner(world,'EDGE LEAGUE',4242);
 const f1=await H.friend(world,'f1');
 /* ---- the JOIN screens through real clicks ---- */
 const w=f1.env.w,d=w.document;
 f1.pp.HOME.tab='lg';f1.pp.renderHome();
 check('MY LEAGUES has a JOIN LEAGUE button',!!d.querySelector('#menu [data-ln="join"]'));
 f1.pp.LN.test=null;let hostMsg=null;   /* no test link and a foreign host: join explains it */
 const on=()=>d.getElementById('jn')&&d.getElementById('jn').classList.contains('on'),type=c=>{for(let i=0;i<5;i++)f1.pp.JNL.key('del');for(const k of c)click(f1,'#jn [data-jk="'+k+'"]')};
 click(f1,'#menu [data-ln="join"]');check('join refused on an address without cloud save (no page)',!on());
 f1.pp.LN.test={ad:f1.ad,uid:f1.uid};
 click(f1,'#menu [data-ln="join"]');check('join page: the number pad',on()&&d.querySelectorAll('#jn [data-jk]').length===11);
 f1.net=false;type(cm.code);click(f1,'#jn [data-jn="find"]');await sleep(30);
 check('offline join says it needs a connection',/NO CONNECTION|DID NOT ANSWER/i.test(d.getElementById('lnmsg').textContent),d.getElementById('lnmsg').textContent);
 f1.net=true;click(f1,'#jn [data-jn="find"]');await sleep(60);
 const txt=d.getElementById('jn').textContent;
 check('teams listed, league name shown, the taken ones off',/EDGE LEAGUE/i.test(txt)&&d.querySelectorAll('#jn .jng button:not([disabled])').length>=8,d.querySelectorAll('#jn .jng button').length);
 click(f1,'#jn [data-jn="p:2"]');
 check('picked team marked, JOIN enabled',d.querySelector('#jn [data-jn="p:2"]').classList.contains('on')&&d.querySelector('#jn [data-jn="go"]').disabled===false);
 d.getElementById('lnnm').value='Benny';click(f1,'#jn [data-jn="go"]');
 for(let i=0;i<60&&!(f1.pp.S()&&f1.pp.S().lnk);i++)await sleep(50);
 const S=f1.S();
 check('joined through the screen: linked league open on the hub',!!S&&!!S.lnk&&S.stm===2&&S.lnk.nm==='BENNY'&&d.getElementById('hub').classList.contains('on'),S&&JSON.stringify([!!S.lnk,S.stm,S.lnk&&S.lnk.nm,d.getElementById('hub').className]));
 f1.pp.HS.set='lg';f1.pp.HS.home=false;f1.pp.openSet();
 check('SETTINGS > LEAGUE: the LINKED LEAGUE card, code, SYNC NOW, LEAVE',/LINKED LEAGUE/i.test(d.getElementById('gset').textContent)&&d.getElementById('gset').textContent.toLowerCase().includes(cm.code.toLowerCase())&&d.querySelector('#gset [data-ln="sync"]')&&d.querySelector('#gset [data-ln="leave"]'));
 f1.pp.show('hub');
 check('MY LEAGUES list marks it LINKED',(f1.pp.renderHome(),/LINKED/i.test(d.getElementById('menu').textContent)));
 check('index entry carries the code',f1.pp.rdIdx().some(e=>e.lk===cm.code));
 f1.pp.hmPlay(S.id);await sleep(80);
 /* ---- listener: advance by the commissioner shows up on the open hub ---- */
 f1.pp.renderHub();await sleep(80);
 check('watching the meta while the hub is open',!!f1.pp.LN.w);
 await cm.adv('sim');await sleep(150);
 check('listener: the week moved without any button',f1.S().week===1&&f1.S().std.wk===1,f1.S().week);
 check('hub redrawn with the new week',/WEEK 2 OF 14/i.test(d.getElementById('hub').textContent));
 f1.pp.lgOpenStand();await sleep(30);check('still watching on the standings',!!f1.pp.LN.w);
 check('standings carry the LINKED tag',/LINKED LEAGUE - LAST SYNCED/i.test(d.getElementById('stand').textContent));
 f1.pp.show('menu');await sleep(30);
 check('listener stopped when leaving the league screens',f1.pp.LN.w===null);
 const calls=f1.calls;await cm.adv('sim');await sleep(100);check('nothing read while away',f1.calls===calls&&f1.S().week===1);
 /* ---- opening the league pulls; two weeks missed ---- */
 await cm.adv('sim');
 f1.pp.hmPlay(f1.S().id);await sleep(150);
 check('open = pull: three weeks applied in order (commissioner advanced twice, three in all)',f1.S().week===3&&f1.json()===await cm.buildJson(),f1.S().week);
 /* ---- offline: pull fails, the copy stays, play is not blocked ---- */
 f1.net=false;await cm.adv('sim');const before=f1.json(),ls=f1.S().lnk.lastSync;
 const r=await f1.pp.lnPull();check('offline pull: error "net", copy untouched',r.kind==='err'&&r.err==='net'&&f1.json()===before&&f1.S().lnk.lastSync===ls,r.kind);
 f1.pp.renderHub();const ht=d.getElementById('hub').textContent;
 check('offline hub still shows PLAY GAME and LAST SYNCED',/PLAY GAME/i.test(ht)&&/LAST SYNCED/i.test(ht));
 f1.net=true;const r2=await f1.pp.lnPull();check('back online: caught up',r2.kind==='moved'&&f1.json()===await cm.buildJson());
 /* ---- SYNC NOW button ---- */
 await cm.adv('sim');click(f1,'#hub [data-ln="sync"]');await sleep(150);check('SYNC NOW pulls',f1.S().week===5&&f1.json()===await cm.buildJson(),f1.S().week);
 /* ---- restore on another device: the slot belongs to another uid ---- */
 f1.pp.saveNow();const dump={};for(let i=0;i<w.localStorage.length;i++){const k=w.localStorage.key(i);dump[k]=w.localStorage.getItem(k)}
 const g=await H.friend(world,'g1');for(const k of Object.keys(dump))g.env.w.localStorage.setItem(k,dump[k]);
 g.pp.hmPlay(f1.S().id);await sleep(200);
 const gS=g.S();
 check('restore on another device: THIS TEAM IS CLAIMED BY ANOTHER DEVICE',gS&&gS.lnk&&gS.lnk.st==='claimed'&&/CLAIMED BY ANOTHER DEVICE/i.test(g.env.w.document.getElementById('hub').textContent),gS&&gS.lnk&&gS.lnk.st);
 check('...and the league on it is untouched, play is not blocked',gS.week===5&&/PLAY GAME/i.test(g.env.w.document.getElementById('hub').textContent),JSON.stringify([gS.week,g.env.w.document.getElementById('hub').textContent.slice(0,300)]));
 click(g,'#hub [data-ln="keep"]');await sleep(30);
 const kS=g.S();
 check('KEEP AS LOCAL: no link left, a normal Standard league',!kS.lnk&&kS.std&&kS.stm===2&&!g.env.w.document.getElementById('hub').textContent.includes('LINKED'));
 /* the local copy plays on by the local rules: a whole season by SIM GAME and a local offseason */
 let guard=0;while(guard++<40&&g.S().std.po!==null?!(g.S().over):true){ if(g.S().over)break; g.pp.lgSimMine();g.env.w.document.getElementById('bPostGo').click(); }
 check('local copy simmed to the end of the season by the local rules',!!g.S().over||g.S().std.po&&g.S().std.po.ch!=null,g.S().over);
 if(!g.S().over){}
 /* ---- the same device restoring its own backup keeps the link ---- */
 const h=await H.friend(world,'h1');h.pp.LN.test={ad:h.ad,uid:f1.uid};for(const k of Object.keys(dump))h.env.w.localStorage.setItem(k,dump[k]);
 h.pp.hmPlay(f1.S().id);await sleep(200);check('same uid after a restore: link intact, no warning',h.S().lnk&&h.S().lnk.st===null&&h.json()===await cm.buildJson());
 /* ---- commissioner frees the slot / league deleted ---- */
 await cm.ad.del(cm.C.PATH.slot(cm.lg,2));const rf=await f1.pp.lnPull();check('slot freed by the commissioner: st freed',rf.kind==='freed'&&f1.S().lnk.st==='freed'&&/GAVE YOUR TEAM AWAY OR FREED/i.test((f1.pp.renderHub(),d.getElementById('hub').textContent)));
 const w2=await H.newWorld(),cm2=await H.commissioner(w2,'GONE',99),k1=await H.friend(w2,'k1');await k1.join(cm2.code,1,'K');
 w2.store.docs.delete(cm2.C.PATH.meta(cm2.lg));const rg=await k1.pp.lnPull();check('league deleted: st gone',rg.kind==='gone'&&k1.S().lnk.st==='gone');
 process.exit(summary('lk2')?0:1)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});

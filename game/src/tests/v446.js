/* v4.46 (bulletin #109): SETTINGS REGISTRY. The SETTINGS screen drawn from set.js is the same as before: every category's HTML equals the old build's, at 844x390 and 1180x820,
   in CASUAL / STANDARD / COACH, without and with a league open, on a fresh device and on one with non-default values saved; the saved values are untouched by loading; each
   toggle still writes its key in the old format; the headless engine plays the same seeded game. usage: node v446.js [old index.html] [old engine.js] */
const {chromium}=require('playwright'),fs=require('fs'),vm=require('vm');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const OLD=process.argv[2]||process.env.OLD446||'/home/claude/base/v445.html',OLDE=process.argv[3]||process.env.OLDE446||'/home/claude/base/v445-engine.js',NEW='/home/claude/pp/index.html',NEWE='/home/claude/pp/engine.js';
const SAVED={'pixelPigskin.sound':'0','pixelPigskin.vol.music':'0','pixelPigskin.vol.fx':'40','pixelPigskin.crowd':'0','pixelPigskin.pres':'custom','pixelPigskin.shows':'0','pixelPigskin.night':'0',
 'pixelPigskin.playcam':'0','pixelPigskin.hl':'0','pixelPigskin.speed':'{"v":1,"s":"fast"}','pixelPigskin.fieldlook':'{"v":2,"look":1,"mid":2,"ez":4,"wx":3}','pixelPigskin.defcall':'{"v":1,"on":1}',
 'pixelPigskin.timeouts':'{"v":1,"on":0}','pixelPigskin.scouting':'{"v":1,"on":0}','pixelPigskin.cbhelp':'{"v":1,"on":1}','pixelPigskin.parkview':'{"v":1,"on":1}','pixelPigskin.zoomlock':'{"v":1,"on":1}',
 'pixelPigskin.upright':'{"v":1,"on":1}','pixelPigskin.silent':'1','pixelPigskin.buzz':'0','pixelPigskin.kicks':'AUTO','pixelPigskin.autoup':'AUTO','pixelPigskin.calltab':'STARTER','pixelPigskin.bqcam':'behind',
 'pixelPigskin.fbk':'1','pixelPigskin.rateask':'0','pixelPigskin.pdshare':'0','pixelPigskin.autofix':'{"v":1,"on":0}','pixelPigskin.detail':'{"v":1,"on":0}','pixelPigskin.hitfx':'{"v":1,"on":0}'};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const grab=async(file,vp,sty,saved)=>{const c=await b.newContext({viewport:vp});await c.addInitScript(([sty,saved])=>{if(window.__set)return;window.__set=1;try{if(sessionStorage.getItem('done'))return;sessionStorage.setItem('done','1')}catch(e){}
   localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style',sty);if(saved)for(const k in saved)localStorage.setItem(k,saved[k])},[sty,saved]);
  const p=await c.newPage();const errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto('file://'+file);await p.waitForFunction(()=>window.__pp);await p.waitForTimeout(200);
  const r=await p.evaluate(()=>{const pp=window.__pp,cats=['play','call','scr','snd','dev','dvp'],o={};for(const t of cats)o['n:'+t]=pp.hsSetWrap(t,false,'data-setc');
   const st={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(/^pixelPigskin\./.test(k)&&!/\.(lastv|nvx|idx|v1|migrated|svv|s\.|hints)/.test(k))st[k]=localStorage.getItem(k)}o.store=st;
   pp.newFranchise('SET',0);for(const t of cats)o['s:'+t]=pp.hsSetWrap(t,false,'data-setc');return o});
  r.errs=errs;await c.close();return r};
 for(const vp of [{width:844,height:390},{width:1180,height:820}])for(const sty of ['standard','coach'])   /* v4.57 (#135): CASUAL has its own short page now (v457) */for(const sv of [null,SAVED]){
  const a=await grab(OLD,vp,sty,sv),z=await grab(NEW,vp,sty,sv),t=vp.width+'x'+vp.height+' '+sty+(sv?' saved':' fresh')+': ';
  const vz=x=>String(x).replace(/V?4\.\d\d/g,'4.NN').replace(/<div class="sm spdn[^"]*"( hidden="")?>[^<]*<\/div>/g,'<d>').replace(/<div class="stw[^"]*" data-sk="(ct|ro|readorder|up)">[\s\S]*?(?=<div class="stw|<\/div><\/div><\/div>$|$)/g,'')   /* v4.57 (#135): notes reworded; CALL SHEET gone, read order COACH only */.replace(/<p class="sm symix">[^<]*<\/p>/g,'').replace(/<p class="sm spdn syl">[\s\S]*?<\/p>/g,'<p syl>')   /* v4.73 (#155): the 'Now: STANDARD, kicks changed' line is new */.replace(/<div class="sm spdn( stfull)?"( hidden="")?>(Full:|Just play|You kick|Everything|Adds your|Casual:)[\s\S]*?<\/div>/g,'<d note>').replace(/data-sk="ofx">[\s\S]*?(?=<div class="stw|$)/,'data-sk="ofx">(v4.54: offense playbook row gained its (i))');for(const o of [a,z])for(const k in o)if(k!=='errs'&&k!=='store')o[k]=vz(o[k]);   /* the version line is not a setting */
  const diff=Object.keys(a).filter(k=>k!=='errs'&&k!=='store'&&a[k]!==z[k]);
  ok(!diff.length,'1 '+t+'every SETTINGS category draws the same as v4.45'+(diff.length?' DIFF '+diff.join(',')+' | '+(()=>{const k=diff[0];let i=0;while(a[k][i]===z[k][i])i++;return a[k].slice(Math.max(0,i-80),i+80)+' <> '+z[k].slice(Math.max(0,i-80),i+80)})():''));
  {const st=o=>{const c=Object.assign({},o);delete c['pixelPigskin.playbook'];return JSON.stringify(c)};   /* v4.64: the playbook key follows the play library (libv 14 in v4.63), not settings */
  ok(st(a.store)===st(z.store),'2 '+t+'the stored settings after loading are the same'+(st(a.store)===st(z.store)?'':' '+st(a.store)+' vs '+st(z.store)))}
  ok(!z.errs.length,'3 '+t+'no page errors '+z.errs.slice(0,2).join(' | '))}
 /* each toggle writes its key in the old format, and the live value follows */
 {const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');localStorage.setItem('pixelPigskin.style','coach')});
  const p=await c.newPage();await p.goto('file://'+NEW);await p.waitForFunction(()=>window.__pp);
  const r=await p.evaluate(()=>{const pp=window.__pp,o={},L=k=>localStorage.getItem('pixelPigskin.'+k);let ev=[];
   try{pp.setOn(e=>ev.push(e.id))}catch(e){}
   pp.v24Set('to',false);o.to=L('timeouts');(typeof pp.dcSet==='function'?pp.dcSet(true):pp.setSet('defcall',1));o.dc=L('defcall');(typeof pp.spdSet==='function'?pp.spdSet(7):pp.setSet('speed',7));o.spd=L('speed');pp.volSet('music',55);o.mus=L('vol.music');o.musv=pp.volGet('music');
   pp.pvSet(true);o.pv=L('parkview');pp.sndSet(false);o.snd=L('sound');pp.silSet(true);o.sil=L('silent');pp.bqSet(true);o.bq=L('bqcam');pp.zlSet(true);o.zl=L('zoomlock');pp.zlSet(false);
   o.ev=ev.join();return o});
  ok(r.to==='{"v":1,"on":0}'&&r.dc==='{"v":1,"on":1}'&&r.spd==='{"v":2,"n":7}'&&r.mus==='55'&&r.musv===55&&r.pv==='{"v":1,"on":1}'&&r.snd==='0'&&r.sil==='1'&&r.bq==='behind'&&r.zl==='{"v":1,"on":1}','4 each setter writes its key in the old format: '+JSON.stringify(r));
  ok(/timeouts/.test(r.ev)&&/vol\.music/.test(r.ev),'5 setSet tells its listeners (SETTING): '+r.ev);
  const q=await p.evaluate(()=>{const pp=window.__pp;localStorage.setItem('pixelPigskin.pres','quick');return[pp.presQuickOff('shows'),pp.presQuickOff('parkview'),pp.presQuickOff('playcam')]});
  ok(q.join()==='true,true,false','6 PRESENTATION QUICK turns off the rows with the quick flag only: '+q);
  await c.close()}
 await b.close();
 const run=f=>{const c=vm.createContext({console});vm.runInContext(fs.readFileSync(f,'utf8'),c);return JSON.stringify(c.PPENGINE.selfTest(7))};
 {const a=run(NEWE),b2=run(NEWE);ok(a===b2&&a.length>2,'7 the headless engine plays a seeded game to the end, the same twice (v4.68: no longer pinned to v4.45: gameplay changed on purpose since, e.g. the end-line routes v4.61 and the RB check-release v4.67)')}
 console.log(fails?fails+' of '+n+' FAILED':'ALL OK ('+n+')');process.exit(fails?1:0)})();

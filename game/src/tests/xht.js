const make=require('./glenv.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const e=make();const {w,pp,$,errs,finish}=e;const D=w.document;const ls=w.localStorage;
const snap=()=>{const o={};for(let i=0;i<ls.length;i++){const k=ls.key(i);if(k!=='pixelPigskin.exh'&&k!=='pixelPigskin.hints'&&!/^pixelPigskin\.(pcs|pdn|pdq|pdnote|pdcfg|rateask|usg|errs|rpn|rpdue|speed)$/.test(k))   /* v5.14 (#245): choosing a QUICK PLAY level sets the game speed (a device setting, by design) */o[k]=k==='pixelPigskin.idx'?JSON.stringify(JSON.parse(ls.getItem(k)).map(e=>Object.assign({},e,{upd:0}))):ls.getItem(k)}return JSON.stringify(o)};const dif=(a,b)=>{a=JSON.parse(a);b=JSON.parse(b);return Object.keys(Object.assign({},a,b)).filter(k=>a[k]!==b[k])};
const tab=t=>{pp.openMenu();if(t==='ex'){pp.hmOpen('ex');const m=D.querySelector('[data-xh=more]');if(m&&m.getAttribute('aria-expanded')!=='true')m.click()}else D.querySelector('#nav [data-tab='+t+']').click()}; /* v2.53: EXHIBITION is a HOME button / league menu item; the tab keys are gone */
// a saved league with one game played-ish state
pp.lgNew(pp.lgMake('REAL','NFL'),3);const id=pp.S().id;pp.S().credits=7;pp.S().r.rb=6;pp.saveNow();
const real=pp.S();
tab('ex');pp.saveNow();const before=snap();const body=$('mbody');
ok(!!body.querySelector('#xhS')&&!!body.querySelector('#xhM')&&!!body.querySelector('#xhO'),'tab shows league, team and opponent pickers');
ok(D.querySelector('#top b').textContent==='QUICK PLAY','QUICK PLAY (was EXHIBITION) screen is up (header says so)');
const opts=[...body.querySelectorAll('#xhS option')].map(o=>o.textContent);console.log(opts.join(' | '));
ok(opts.some(o=>/REAL/.test(o))&&opts.some(o=>/COLLEGE TEAMS/.test(o))&&opts.some(o=>/PRO TEAMS/.test(o)),'lists saved league and the two fresh formats');
ok(+body.querySelector('#xhM').value===3,'your team defaults to the saved league team');
// pick the fresh college league
const pickSrc=v=>{const s=$('xhS');s.value=v;s.dispatchEvent(new w.Event('change',{bubbles:true}))};
pickSrc('COL');
ok($('mbody').querySelectorAll('#xhM option').length===59,'college league: 60 teams, the opponent is not offered as your team');
ok($('mbody').querySelectorAll('#xhM optgroup').length===6,'grouped by the 6 conferences');
// choose teams
const M=$('xhM');M.value='5';M.dispatchEvent(new w.Event('change',{bubbles:true}));
const O=$('xhO');O.value='17';O.dispatchEvent(new w.Event('change',{bubbles:true}));
ok(+$('xhM').value===5&&+$('xhO').value===17,'team and opponent picks stick');
const act=v=>{const b=D.createElement('button');b.dataset.xh=v;D.body.appendChild(b);b.click();b.remove()};D.querySelector('#mbody [data-xh=q60]').click();act('sfalse');D.querySelector('#mbody [data-xh=dl1]').click();act('d0');   /* v5.93 (#592): SITE and the direction are in SETTINGS > PLAY; DONE leaves GAME OPTIONS */
const L0=pp.lgMake?0:0;
{const g=()=>D.querySelector('#mbody [data-xh=go]');if(!g())D.querySelector('#mbody [data-xh=more]').click();g().click()}
const S=pp.S(),G=pp.G();
ok(S!==real&&S.sbx===1&&!S.id,'game runs on a throwaway league (sbx, no id)');
ok(G&&G.exh===true&&G.home===false&&G.qLen===60,'exhibition game, away, 60 s quarters');
ok(S.lg.me===5&&S.name===S.lg.teams[5].name&&G.opp.name===S.lg.teams[17].name,'your team is #5 and the opponent #17 from the college league');
ok(S.lg.teams.length===60,'college league loaded');
ok(S.diff===6&&S.flip===false,'level 6, drive right');
const fin=finish(.4);ok(fin&&pp.G().mode==='over','played to the end');
ok(!!$('post').textContent.match(/QUICK PLAY [·-] DOES NOT COUNT/i),'post screen says it does not count');
pp.saveNow();
ok(snap()===before,'nothing in localStorage changed (saves, index, game snapshot) '+dif(snap(),before));
$('bPostGo').click();
ok(pp.S()===real,'real league loaded again after leaving');
ok($('menu').classList.contains('on')&&D.querySelector('#top b').textContent==='QUICK PLAY','back on the QUICK PLAY screen');
ok(pp.S().credits===7&&pp.S().r.rb===6&&pp.S().w===0,'real league credits, ratings and record untouched');
// saved league as the source, own team (keeps upgrades) and another team
D.querySelector('#mbody [data-xh=more]').click();pickSrc(id);ok(+$('xhM').value===3,'back to the saved league: team 3');
{const g=()=>D.querySelector('#mbody [data-xh=go]');if(!g())D.querySelector('#mbody [data-xh=more]').click();g().click()}
ok(pp.S().sbx===1&&pp.S().r.rb===6&&pp.S().lg.rec.every(r=>r.w===0&&r.l===0),'own team from a saved league keeps its upgrades (RB 6)');
// leave through the exit panel (pre-snap)
for(let i=0;i<80&&pp.G().mode!=='presnap';i++)pp.update(.5);
pp.xpOpen&&0;
ok(pp.G().mode==='presnap','reached presnap');
pp.xpOpen();
const xp=$('xp');ok(xp&&xp.classList.contains('on')&&!xp.querySelector('[data-xp=save]'),'exit panel: no SAVE AND EXIT in a throwaway game');
(xp.querySelector('[data-xp=abandon]')||{click(){}}).click();xp.querySelector('[data-xp=yes]').click();
ok(pp.S()===real&&$('menu').classList.contains('on'),'ABANDON GAME goes back to the EXHIBITION tab, real league back');
ok(snap()===before,'still nothing saved');
// a team other than your own
tab('ex');pickSrc(id);const M2=$('xhM');M2.value='9';M2.dispatchEvent(new w.Event('change',{bubbles:true}));
{const g=()=>D.querySelector('#mbody [data-xh=go]');if(!g())D.querySelector('#mbody [data-xh=more]').click();g().click()}
ok(pp.S().lg.me===9&&Math.abs(pp.S().r.rb-pp.S().lg.teams[9].off)<.01,'another team uses its own ratings');
ok(errs.length===0,'no errors '+errs.join('|'));
ok(snap()===before,'final: storage identical '+dif(snap(),before));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)

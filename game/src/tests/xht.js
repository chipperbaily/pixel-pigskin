const make=require('./glenv.js');
let fails=0;const ok=(c,m)=>{if(!c){fails++;console.log('FAIL',m)}else console.log('ok',m)};
const e=make();const {w,pp,$,errs,finish}=e;const D=w.document;const ls=w.localStorage;
const snap=()=>{const o={};for(let i=0;i<ls.length;i++){const k=ls.key(i);if(k!=='pixelPigskin.exh'&&k!=='pixelPigskin.hints'&&k!=='pixelPigskin.ko'/* v6.17: HOME's DAILY dot notes the day for KNOCKOUT */&&!/^pixelPigskin\.(pcs|pdn|pdq|pdnote|pdcfg|rateask|usg|errs|rpn|rpdue|speed)$/.test(k))   /* v5.14 (#245): choosing a QUICK PLAY level sets the game speed (a device setting, by design) */o[k]=k==='pixelPigskin.idx'?JSON.stringify(JSON.parse(ls.getItem(k)).map(e=>Object.assign({},e,{upd:0}))):ls.getItem(k)}return JSON.stringify(o)};const dif=(a,b)=>{a=JSON.parse(a);b=JSON.parse(b);return Object.keys(Object.assign({},a,b)).filter(k=>a[k]!==b[k])};
const tab=t=>{pp.openMenu();if(t==='ex'){pp.hmOpen('ex');const m=D.querySelector('[data-xh=more]');if(m&&m.getAttribute('aria-expanded')!=='true')m.click()}else D.querySelector('#nav [data-tab='+t+']').click()}; /* v2.53: EXHIBITION is a HOME button / league menu item; the tab keys are gone */
(async()=>{await new Promise(r=>setTimeout(r,20));
// a saved league with one game played-ish state
pp.lgNew(pp.lgMake('REAL','NFL'),3);const id=pp.S().id;pp.S().credits=7;pp.S().r.rb=6;pp.saveNow();
const real=pp.S();
tab('ex');pp.saveNow();const before=snap();const body=$('mbody');
ok(D.querySelectorAll('#mbody .qot').length===9,'OPTIONS has its nine tiles');
ok(!!body.querySelector('#qproot h1')&&/SCRIMMAGE/.test(body.querySelector('#qproot h1').textContent),'SCRIMMAGE is up (its own header says so)');
// the TEAMS tile goes round: PRO TEAMS, COLLEGE TEAMS, the saved leagues
const src=()=>D.querySelector('#mbody [data-qot=src] b').textContent,opts=[];for(let i=0;i<8;i++){opts.push(src());D.querySelector('#mbody [data-xh=src1]').click()}
console.log(opts.join(' | '));ok(opts.some(o=>/REAL/.test(o))&&opts.some(o=>/COLLEGE TEAMS/.test(o))&&opts.some(o=>/PRO TEAMS/.test(o)),'the saved league and the two made-up sets');
ok(pp.XH.me==='my','your team defaults to MY TEAM (v6.01)');
const pickSrc=v=>{if(!D.querySelector('#mbody [data-xh=src1]'))D.querySelector('#mbody [data-xh=more]').click();for(let i=0;i<12&&pp.XH.src!==v;i++)D.querySelector('#mbody [data-xh=src1]').click();if(pp.XH.src!==v)throw new Error('no source '+v)},team=n=>{pp.XH.me=n;if(pp.XH.opp===n)pp.XH.opp=null;pp.renderHome()};
pickSrc('COL');ok(pp.xhLeague().L.teams.length===60,'college set: 60 teams');
team(5);pp.XH.opp=17;pp.renderHome();D.querySelector('#mbody [data-xh=more]').click();const nm=[...D.querySelectorAll('#mbody .rmm b')].map(e=>e.textContent);ok(nm[0]===pp.xhLeague().L.teams[5].name.toUpperCase()&&nm[1]===pp.xhLeague().L.teams[17].name.toUpperCase(),'the two teams on the page: '+nm);D.querySelector('#mbody [data-xh=more]').click();
const act=v=>{const b=D.createElement('button');b.dataset.xh=v;D.body.appendChild(b);b.click();b.remove()};D.querySelector('#mbody [data-xh=q60]').click();act('sfalse');act('dl1');act('d0');   /* v5.93 (#592): SITE and the direction are in SETTINGS > PLAY; DONE leaves GAME OPTIONS */
const L0=pp.lgMake?0:0;
{const g=()=>D.querySelector('#mbody [data-xh=go]');if(!g())D.querySelector('#mbody [data-xh=more]').click();g().click()}
const S=pp.S(),G=pp.G();
ok(S!==real&&S.sbx===1&&!S.id,'game runs on a throwaway league (sbx, no id)');
ok(G&&G.exh===true&&G.home===false&&G.qLen===60,'exhibition game, away, 60 s quarters');
ok(S.lg.me===5&&S.name===S.lg.teams[5].name&&G.opp.name===S.lg.teams[17].name,'your team is #5 and the opponent #17 from the college league');
ok(S.lg.teams.length===60,'college league loaded');
ok(S.diff===6&&S.flip===false,'level 6, drive right');
const fin=finish(.4);ok(fin&&pp.G().mode==='over','played to the end');
ok(!!$('post').textContent.match(/SCRIMMAGE [·-] DOES NOT COUNT/i),'post screen says it does not count');
pp.saveNow();
ok(snap()===before,'nothing in localStorage changed (saves, index, game snapshot) '+dif(snap(),before));
$('bPostGo').click();
ok(pp.S()===real,'real league loaded again after leaving');
ok($('menu').classList.contains('on')&&!!D.querySelector('#mbody #qproot'),'back on the SCRIMMAGE screen');
ok(pp.S().credits===7&&pp.S().r.rb===6&&pp.S().w===0,'real league credits, ratings and record untouched');
// saved league as the source, own team (keeps upgrades) and another team
pickSrc(id);ok(pp.XH.me==='my','back to the saved league: MY TEAM');team(3);ok(pp.XH.me===3,'the league team picked');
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
tab('ex');pickSrc(id);team(9);
{const g=()=>D.querySelector('#mbody [data-xh=go]');if(!g())D.querySelector('#mbody [data-xh=more]').click();g().click()}
ok(pp.S().lg.me===9&&Math.abs(pp.S().r.rb-pp.S().lg.teams[9].off)<.01,'another team uses its own ratings');
ok(errs.length===0,'no errors '+errs.join('|'));
ok(snap()===before,'final: storage identical '+dif(snap(),before));
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0)
})().catch(e=>{console.log('CRASH '+e.stack);process.exit(1)});

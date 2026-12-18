const PPV=require('./ver.js');
/* v2.66 suite: the DEFENSE dial (S.dd, -5..+5, 0 = today): DD() feeds only the five defender terms and the smart scheme picker; 0 in DEFENSE ONLY; SETTINGS and EXHIBITION steppers; the DIFFICULTY card shows it; save round trip. */
const make=require('./glenv.js');const fs=require('fs');
let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
(async()=>{
 const page=fs.readFileSync('/home/claude/pp/index.html','utf8');
 ok(PPV.ver('2.66').test(page),'APP_VERSION 2.66');
 const re=(n2)=>new RegExp('const '+n2+'=\\(\\)=>[^\\n]*');
 for(const t of['dTrk','dSpd','dReact','dSack','dDisg'])ok(/\(DK\(\)\+DD\(\)[),]/.test(page.match(re(t))[0]),t+' uses DK()+DD()');
 ok(/const k=DK\(\)\+DD\(\);if\(k===0\|\|!G\.recs\)return pickWeighted\(\)/.test(page),'the smart scheme picker uses DK()+DD()');
 ok(/const k=DKO?\(\)-EVEN;/.test(page)&&/tilt:\{k:DKO?\(\)-EVEN,/.test(page)&&(page.match(/const EVEN=-1;/g)||[]).length===1,'simOpp, the drive tilt and EVEN are unchanged (v5.23 #269: DKO() = DK() outside ranked)');
 ok(/DK=\(\)=>DIFF\(\)-5(;|\+\(G&&G\.rk&&G\.rk\.frac\?G\.rk\.frac:0\);)/.test(page),'DK() itself is unchanged (v5.14: plus the ranked fraction, ranked games only)');
 ok((page.match(/DD\(\)/g)||[]).length>=12,'DD() used');
 const env=make({pre:w=>{try{w.localStorage.setItem('pp_dev','1')}catch(e){}}});const {w,pp,$}=env;
 pp.stdNew(pp.stdDraft('V266',undefined,false),2);pp.startGame();
 let g=0;while(pp.G().mode!=='presnap'&&g++<4000)pp.update(.2);
 const S=pp.S(),G=pp.G();
 S.diff=5;S.dd=0;
 const base=[pp.dTrk(),pp.dSpd(),pp.dReact(),pp.dSack(),pp.dDisg()];
 ok(pp.DD()===0&&base[1]===1&&base[2]===1&&base[3]===1,'dial 0 at level 5: everything is as today');
 S.dd=5;
 ok(Math.abs(pp.dSpd()-1.175)<1e-9&&Math.abs(pp.dReact()-.7)<1e-9&&Math.abs(pp.dSack()-.90)<1e-9&&Math.abs(pp.dTrk()-1.15)<1e-9,'+5 at level 5 equals level 10 for the defenders (v4.85 #203: the sack clock stops at +2, so .90)');
 S.dd=-5;
 ok(pp.dSpd()<1&&pp.dReact()>1&&pp.dSack()>1&&pp.dDisg()<base[4],'-5 makes the defenders worse');
 S.dd=9;ok(pp.DD()===5,'clamped at +5');S.dd=-9;ok(pp.DD()===-5,'clamped at -5');
 S.dd=3;S.diff=7;ok(Math.abs(pp.dSpd()-(1+.035*5))<1e-9,'the dial adds to the level (7 + 3 = 5 above normal)');
 G.dfo={r:null};S.dd=5;ok(pp.DD()===0&&pp.dSpd()===1,'DEFENSE ONLY: DD() is 0');delete G.dfo;
 S.diff=5;S.dd=2;let h=pp.dfCard();ok(/DEFENSE DIAL<\/span><b>\+2/i.test(h)&&/OPPONENT SCORING<\/span><b>\+1\.0? LEVELS|OPPONENT SCORING<\/span><b>\+1 LEVELS/i.test(h),'the card shows the dial and the opponent scoring row is not moved by it');
 S.dd=0;h=pp.dfCard();ok(/DEFENSE DIAL<\/span><b>0 \(NORMAL\)/i.test(h),'the card says NORMAL at 0');
 /* SETTINGS stepper */
 S.dd=0;{const e2=make({pre:w=>{try{w.localStorage.setItem('pp_dev','1')}catch(e){}}});e2.pp.stdNew(e2.pp.stdDraft('V266b',undefined,false),2);e2.pp.renderHub();e2.$('nav').querySelector('[data-shn=set]').click();e2.$('gset').querySelector('[data-setc=lg]').click();var E2=e2}
 const S2=E2.pp.S(),g2=E2.$('gset');S2.dd=0;let b=g2.querySelector('[data-dd="1"]');ok(!!b&&!!g2.querySelector('[data-dd="-1"]'),'SETTINGS has the DEFENSE - and + buttons');
 b.click();ok(S2.dd===1,'+ raises it to 1');E2.$('gset').querySelector('[data-dd="-1"]').click();E2.$('gset').querySelector('[data-dd="-1"]').click();ok(S2.dd===-1,'- lowers it');
 for(let i=0;i<9;i++)E2.$('gset').querySelector('[data-dd="-1"]').click();ok(S2.dd===-5,'stops at -5');
 ok(/DEFENSE/i.test(E2.$('gset').textContent)&&/-\s*5/.test((E2.$('gset').textContent||'').replace(/[\u2212\u2013]/g,'-')),'the screen shows -5');
 /* save round trip */
 for(let i=0;i<8;i++)E2.$('gset').querySelector('[data-dd="1"]').click();E2.pp.saveNow();const raw=Object.keys(E2.w.localStorage).map(k=>E2.w.localStorage.getItem(k)).join('|');ok(S2.dd===3&&/"dd":3/.test(raw),'dd is in the saved game');
 /* exhibition */
 ok(/data-xh="dd-1"/.test(page)&&/data-xh="dd1"/.test(page)&&/s\.dd=XH\.dd\|\|0/.test(page)&&/dd:XH\.dd/.test(page),'EXHIBITION has the stepper, saves it and copies it into the game');
 ok(!/stx[^\n]{0,80}\bdd\b/.test(page.match(/const lnStxOf=[^\n]*/)[0]),'no new cloud stx key');
 env.w.close();
 console.log(n+' checks, '+fails+' failed');process.exit(fails?1:0)})().catch(e=>{console.log('CRASH',e&&e.stack||e);process.exit(2)});

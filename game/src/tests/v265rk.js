/* v5.18 (#265, RANKED v3 JOB C): the ranked bot's brains ramp from rating 500 to 1000 (df.js RKB / rkB), only in ranked games. Engine checks. usage: node v265rk.js */
const fs=require('fs');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
const src=fs.readFileSync(__dirname+'/../engine.js','utf8').replace('root.PPENGINE={','root.__x={rkB,DKO,DK,dDisg,tnLv,tnFade,tnMinW,RKB,G:()=>G};root.PPENGINE={');
const g={};new Function('Math','console','globalThis',src)(Math,{log(){},warn(){},error(){}},g);const E=g.PPENGINE,X=g.__x;
E.newGame({opp:{name:'T',id:'t',off:5,def:5,dsty:'bal',ci:3}});const G=E.G(),S=E.S();
const at=(r,lv)=>{S.diff=lv;G.rk=r==null?null:{r,lv,frac:r<1000?r/100-Math.floor(r/100):0};return{b:X.rkB(),dko:X.DKO(),dk:X.DK(),dis:X.dDisg(),tn:X.tnLv(),fade:X.tnFade(),minW:X.tnMinW()}};
const n7=at(null,7),r4=at(437,4),r5=at(500,5),r75=at(750,7),r10=at(1000,10),r12=at(1200,10);
ok(n7.b===0&&n7.dko===n7.dk&&n7.tn===1,'not ranked: no brains, DKO = DK, normal read (level 7: '+JSON.stringify(n7)+')');
ok(r4.b===0&&r4.dko===r4.dk,'ranked 437: below PLATINUM, unchanged ('+r4.b+')');
ok(r5.b===0,'ranked 500: the ramp starts at 0');
ok(Math.abs(r75.b-.5)<1e-9&&r75.tn===2,'ranked 750: half way, and the strong tendency read (level 7 reads like 9-10) ('+r75.b+', read '+r75.tn+')');
ok(r10.b===1&&r12.b===1,'ranked 1000 and 1200: full brains');
ok(Math.abs(r10.dk-r10.dko-X.RKB.trade)<1e-9,'the trade: the opponent\'s drives play '+X.RKB.trade+' of a level lower at full brains');
ok(r10.dis>at(null,10).dis,'more disguise at 1000 ('+r10.dis.toFixed(2)+' vs '+at(null,10).dis.toFixed(2)+')');
ok(r10.fade<n7.fade&&r10.minW<n7.minW,'reads faster: fade '+r10.fade.toFixed(2)+' (was '+n7.fade+'), snaps needed '+r10.minW+' (was '+n7.minW+')');
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);

/* node teamart-test.js : every style, stripe and emblem draws, with no broken numbers and no doubled ids */
const P=require('../teamart.js');let n=0,bad=[];
const C=['#7a1522','#ffc324','#f4f4f8'];
const ok=(name,s)=>{n++;const ids=[...s.matchAll(/ id="([^"]+)"/g)].map(m=>m[1]);if(!s.startsWith('<svg')||/undefined|NaN|null/.test(s)||new Set(ids).size!==ids.length)bad.push(name)};
const T=(st,sp,x)=>Object.assign({c:C,num:12,helm:{c:C[0],st,stripe:{id:sp,n:2,cs:[C[1],C[2],'#17191f']},mask:'#d5dae6',logo:C[1]},jer:{c:C[0],st,trim:C[1],num:C[1]},pan:{c:C[1],st,stripe:C[0]},sock:{c:C[0],stripe:C[1]},glove:C[0],shoe:'#17191f'},x);
for(const[a]of P.STYLES)for(const[b]of P.STRIPES)for(const v of['a','b','c'])ok(a+' '+b+' '+v,P.player(T(a,b),v,250)),ok('side '+a+b,P.helmSide(T(a,b),130)),ok('front '+a+b,P.helmFront(T(a,b),100));
for(let i=0;i<10;i++){const e=P.crest('<path d="M160 90 L-60 90 L-57 56 Z" fill="#c8501e" opacity="0.5"/><circle cx="160" cy="82" r="38" fill="#3b2314"/>',i);if(/opacity/.test(e.g))bad.push('sunburst '+i);ok('emblem '+i,P.player(T('solid','double',{badge:e,patch:e}),'b',250));ok('emblem helmet '+i,P.helmSide(T('solid','double',{badge:e}),130))}
if(P.STYLES.length!==12||P.STRIPES.length!==12)bad.push('count');
console.log(bad.length?'RED '+bad.slice(0,9).join(', '):'ALL OK, '+n+' pictures');process.exit(bad.length?1:0);

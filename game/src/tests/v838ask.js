/* #838 (Gameplay, Dec 30): THEIR BALL, STOP THE CLOCK? comes only when a stop still helps. node v838ask.js [engine.js] */
const fs=require('fs'),path=require('path'),T=fs.readFileSync(process.argv[2]||path.join(__dirname,'..','engine.js'),'utf8').replace('root.PPENGINE={','root.__q=x=>eval(x);root.PPENGINE={');let bad=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)bad++};
const g={};new Function('Math','console','globalThis',T)(Math,{log(){},warn(){},error(){}},g);const E=g.PPENGINE,q=g.__q;E.newGame({eng:null});let sn=900;
const ask=(me,op,left,ot)=>q(`G.sn=${++sn};G.half=true;G.ot=${ot?1:0};G.clock=${left};G.me=${me};G.op=${op};G.to={me:3,op:3};G.mode='presnap';G.useTo=0;let r=null;{const e0=engEmit;engEmit=(k,d)=>{if(k==='ASK_DEFENSE')r=1;else return e0(k,d)};try{toAskDef(25)}finally{engEmit=e0}}!!r`);
const on=q('toIsOn()'),L=q('G.qLen');ok(on,'timeouts are on, a quarter is '+L+' s');
const no=[[0,61,23],[7,14,1],[7,14,15],[0,10,25],[21,14,40]],yes=[[7,14,30],[14,14,30],[0,3,20],[3,14,62]];
ok(no.every(a=>!ask(...a)),'not asked: '+no.map(a=>a[0]+'-'+a[1]+' with '+a[2]+' s').join(', '));ok(yes.every(a=>a[2]>L*2/3||ask(...a)),'asked: '+yes.map(a=>a[0]+'-'+a[1]+' with '+a[2]+' s').join(', '));
console.log(bad?bad+' FAILED':'ALL OK');process.exit(bad?1:0);

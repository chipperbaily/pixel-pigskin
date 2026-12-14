/* v4.43 (#103 stage 1) PRESENTATION LOG: every presentation call (sfx, buzz, roar, pop, sndFan, sndWhistle, sndHitStop, sndSlap, musFan, confetti) with its arguments, in a seeded
   game on two builds (league, exhibition, DEFENSE ONLY), compared as counts (order inside one frame may differ). usage: node plog.js OLD.html NEW.html [seed] */
const fs=require('fs');
const NAMES=[['function sfx(n){','sfx',"n"],['function buzz(p){','buzz',"JSON.stringify(p)"],['function roar(){','roar',"''"],['const pop=(t,x,y,c)=>{','pop',"t+'@'+Math.round(x*10)+','+Math.round(y*10)+c"],
 ['function sndFan(good,big){','sndFan',"good+','+big"],['function sndWhistle(){','sndWhistle',"''"],['function sndHitStop(){','sndHitStop',"''"],['function sndSlap(x){','sndSlap',"Math.round(x*10)"],['function musFan(k){','musFan',"k"],['function confetti(){','confetti',"''"]];
function inst(src,dst){let s=fs.readFileSync(src,'utf8');for(const[d,n,a]of NAMES){if(s.split(d).length!==2)throw new Error(src+': '+d);s=s.replace(d,d+"try{(window.__PLOG||(window.__PLOG=[])).push('"+n+":'+("+a+"))}catch(e){}")}fs.writeFileSync(dst,s)}
const[A,B,sd]=process.argv.slice(2);inst(A,'/tmp/plogA.html');inst(B,'/tmp/plogB.html');process.env.PAIR_KEEPW='1';
const one=require('./pair.js');const seed=+(sd||20261211);let bad=0;
const cnt=s=>{const m={};for(const x of s)m[x]=(m[x]||0)+1;return m};
for(const k of['league','exh','dfo']){const a=one('/tmp/plogA.html',seed,k),b=one('/tmp/plogB.html',seed,k);const ca=cnt(a.plog||[]),cb=cnt(b.plog||[]);const keys=new Set([...Object.keys(ca),...Object.keys(cb)]);const d=[...keys].filter(x=>ca[x]!==cb[x]);
 const same=['over','me','op','qs','st','ost','snaps','log','draws'].filter(f=>a[f]!==b[f]);
 console.log((d.length||same.length?'DIFF ':'same ')+k+': calls '+(a.plog||[]).length+'/'+(b.plog||[]).length+', kinds '+keys.size+(d.length?' differ: '+d.slice(0,8).map(x=>x+' '+(ca[x]||0)+'/'+(cb[x]||0)).join('; '):'')+(same.length?' GAME DIFFERS in '+same:'')+' score '+b.me+'-'+b.op+' draws '+a.draws+'/'+b.draws);if(d.length||same.length||!(a.plog||[]).length)bad++}
console.log(bad?'PLOG FAILED':'PLOG IDENTICAL');process.exit(bad?1:0);

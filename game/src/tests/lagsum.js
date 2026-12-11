const o=JSON.parse(require('fs').readFileSync(process.argv[2],'utf8'));
const f=x=>x==null?'-':Math.round(x);
console.log('stage | slot KB | save ms (writes) | stringify ms | parse ms');
for(const k of ['w6','s2w0','s3w6','s5w0']){const r=o[k];if(!r)continue;
 const slot=Object.entries(r.sizes).filter(([n,v])=>/^s\.[^.]+$/.test(n)).map(([n,v])=>Math.round(v/1000));
 console.log(k,'| slots KB',slot.join('/'),'| all',Math.round(Object.values(r.sizes).reduce((a,b)=>a+b,0)/1000),'KB | save',f(r.save.ms),'ms writes',r.save.ws.map(w=>w.k+':'+Math.round(w.n/1000)+'K/'+f(w.ms)).join(' '),'| str',r.save.str.map(x=>Math.round(x.n/1000)+'K/'+f(x.ms)).join(','),'| par',r.save.par.map(x=>Math.round(x.n/1000)+'K/'+f(x.ms)).join(','))}
console.log('\ntaps (sync / to frame ms / slot saves / strMs / parMs)');
for(const k of ['w6','s2w0','s3w6','s5w0']){const r=o[k];if(!r)continue;
 console.log(k,Object.entries(r.taps).map(([n,t])=>t?n+' '+f(t.sync)+'/'+f(t.frame)+' sv'+t.saves+' '+f(t.strMs)+'/'+f(t.parMs):n+' -').join(' | '));
 console.log('   sub',Object.entries(r.sub).map(([n,t])=>n+' '+f(t.sync)+'/'+f(t.frame)+' sv'+t.saves).join(' | '));
 console.log('   home',r.home&&f(r.home.sync)+'/'+f(r.home.frame)+' sv'+r.home.saves,' pregame',r.pre&&f(r.pre.sync)+'/'+f(r.pre.frame)+' sv'+r.pre.saves)}
console.log('end1 sizes',JSON.stringify(Object.entries(o.end1sizes).filter(([n])=>/^s\./.test(n)).map(([n,v])=>[n,Math.round(v/1000)])));

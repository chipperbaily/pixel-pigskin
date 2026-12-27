/* v5.90 (#528) SWALLOWED ERRORS: turns the empty catches of the named source files into quiet('file:function',e) (crumb.js), so a failure is counted and seen in the problem report.
   An empty catch STAYS when failing is normal: storage only (localStorage, a saved JSON), a sound's play / pause / stop, a request's abort, a pointer capture, vibration, closing a window; those get the comment "fine: <why>".
   Reads the built page (../index.html) to know the function each catch is in, so build first. usage: node quietmod.js [--dry] ac.js pda.js ... */
const fs=require('fs'),path=require('path'),ac=require('acorn'),wk=require('acorn-walk');
const dry=process.argv.includes('--dry'),files=process.argv.slice(2).filter(f=>f.endsWith('.js'));
const page=fs.readFileSync(path.join(__dirname,'index.html'),'utf8');const a=page.lastIndexOf('<script>')+8,js=page.slice(a,page.indexOf('</script>',a)),ast=ac.parse(js,{ecmaVersion:'latest'});
const at=files.map(f=>{const t=fs.readFileSync(path.join(__dirname,f),'utf8'),i=js.indexOf(t.split('</script>')[0]);if(i<0)throw new Error(f+' is not in the page as it is: build first');return{f,t,i,e:i+t.length,ed:[]}});
const fnName=an=>{for(let k=an.length-1;k>=0;k--){const n=an[k],p=an[k-1];if(!/Function/.test(n.type))continue;if(n.id)return n.id.name;if(!p)continue;
  if(p.type==='VariableDeclarator'&&p.id.name)return p.id.name;if(p.type==='AssignmentExpression')return p.left.name||(p.left.property&&p.left.property.name)||'?';if(p.type==='Property'&&p.key)return p.key.name||String(p.key.value);
  if(p.type==='CallExpression'&&p.callee.property&&p.callee.property.name==='addEventListener'||p.type==='CallExpression'&&p.callee.name==='addEventListener'){const x=p.arguments[0];return'on '+(x&&x.value||'event')}}return'start'};
const WHY=[[/^(?:[\s\S]*;)?\s*(?:const |let )?[\s\S]*(?:localStorage|sessionStorage|ls(?:Get|Set|Del)\()/,'storage'],[/\.(?:play|pause|stop|disconnect|suspend|resume)\(/,'sound'],[/\.abort\(/,'nothing to stop'],[/PointerCapture\(/,'pointer gone'],[/vibrate\(/,'no vibration'],[/orientation\.(?:un)?lock/,'no lock'],[/requestFullscreen|exitFullscreen/,'no full screen']];
const why=b=>{const s=b.replace(/\s+/g,' ');if(s.length>170)return'';for(const[r,w]of WHY)if(r.test(s)){if(w==='storage'&&/[a-z]\w*\((?!\s*(?:lsGet|localStorage))/i.test(s.replace(/\b(?:localStorage|sessionStorage|JSON|Array|Object|Number|Math|String)\.\w+(?:\.\w+)?\(|\bls(?:Get|Set|Del)\(|\bif\(|\bfor\(|\.(?:filter|slice|map|push|test|isArray|assign)\(/g,'')))continue;return w}return''};
let n=0,k=0;const L={};
wk.ancestor(ast,{TryStatement(t,_,an){const h=t.handler;if(!h||h.body.body.length)return;const x=at.find(x=>h.start>=x.i&&h.end<=x.e);if(!x)return;const src=js.slice(h.body.start,h.body.end);if(src!=='{}')return;
 const body=js.slice(t.block.start+1,t.block.end-1),w=why(body);if(w){k++;x.ed.push([h.body.start-x.i,h.body.end-x.i,'{/*fine: '+w+'*/}']);return}
 const lb=x.f.replace('.js','')+':'+fnName(an);n++;L[lb]=(L[lb]||0)+1;if(!h.param||h.param.type!=='Identifier'){x.ed.push([h.start-x.i,h.end-x.i,`catch(e){quiet('${lb}',e)}`]);return}
 x.ed.push([h.body.start-x.i,h.body.end-x.i,`{quiet('${lb}',${h.param.name})}`])}});
for(const x of at){x.ed.sort((p,q)=>q[0]-p[0]);let t=x.t;for(const[s,e,r]of x.ed)t=t.slice(0,s)+r+t.slice(e);if(!dry)fs.writeFileSync(path.join(__dirname,x.f),t);if(dry&&files.length<3)for(const[s,e,r]of x.ed.reverse())console.log(r.slice(0,50).padEnd(50),x.t.slice(Math.max(0,s-90),s).replace(/\n/g,' '))}
console.log(`${n} now counted (${Object.keys(L).length} labels), ${k} left empty on purpose`);

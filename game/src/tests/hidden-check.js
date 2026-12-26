/* v5.89 (#557, asked for by Cleanup #560) HIDDEN NAMES: red when code uses a name that another file now keeps to itself. A cleaned-up file sits in a block { ... }, so its own names stop at the
   block; a use outside is a crash when that line runs, often swallowed by a try/catch. typo.js doesn't see it: it only asks whether a name is declared anywhere at all.
   Every name used in the game's main script is followed through its scopes; one that no scope declares, but some top-level block does, is a FAIL. Same question as hidden-check.js in
   claude/pixel-pigskin-wrap-tool.js, in one file. Usage: node hidden-check.js [index.html]. Needs acorn and acorn-walk (as typo.js); without them it says SKIPPED. */
const fs=require('fs'),path=require('path');let acorn,walk;try{acorn=require('acorn');walk=require('acorn-walk')}catch(e){console.log('SKIPPED: acorn is not installed (npm install acorn acorn-walk)');process.exit(0)}
const SRC=path.join(__dirname,'..'),IDX=process.argv[2]||path.join(SRC,'index.html');
const isFn=n=>/^(FunctionDeclaration|FunctionExpression|ArrowFunctionExpression)$/.test(n.type);
const pat=(p,f)=>{if(!p)return;switch(p.type){case'Identifier':f(p.name);break;case'ObjectPattern':p.properties.forEach(q=>pat(q.type==='RestElement'?q.argument:q.value,f));break;case'ArrayPattern':p.elements.forEach(q=>pat(q,f));break;case'AssignmentPattern':pat(p.left,f);break;case'RestElement':pat(p.argument,f)}};
const lex=(L,S)=>L.forEach(n=>{if(n.type==='VariableDeclaration'&&n.kind!=='var')n.declarations.forEach(d=>pat(d.id,x=>S.add(x)));else if(n.type==='FunctionDeclaration'||n.type==='ClassDeclaration')S.add(n.id.name)});
function hidden(code){const ast=acorn.parse(code,{ecmaVersion:'latest',locations:true,allowReturnOutsideFunction:true}),D=new Map(),of=n=>D.get(n)||D.set(n,new Set()).get(n);let big=null;
 walk.fullAncestor(ast,(n,anc)=>{
  if(isFn(n)){const S=of(n);n.params.forEach(p=>pat(p,x=>S.add(x)));if(n.type==='FunctionExpression'&&n.id)S.add(n.id.name);if(n.type!=='ArrowFunctionExpression')S.add('arguments');if(n.body.type==='BlockStatement'&&(!big||n.body.body.length>big.body.body.length))big=n}
  else if(n.type==='BlockStatement'||n.type==='StaticBlock'||n.type==='Program')lex(n.body,of(n));
  else if(n.type==='SwitchStatement')n.cases.forEach(c=>lex(c.consequent,of(n)));
  else if(n.type==='CatchClause')pat(n.param,x=>of(n).add(x));
  else if(/^For/.test(n.type)){const i=n.init||n.left;if(i&&i.type==='VariableDeclaration')lex([i],of(n))}
  else if(n.type==='ClassExpression'&&n.id)of(n).add(n.id.name);
  if(n.type==='VariableDeclaration'&&n.kind==='var'){let f=ast;for(let i=anc.length-1;i>=0;i--)if(isFn(anc[i])){f=anc[i];break}n.declarations.forEach(d=>pat(d.id,x=>of(f).add(x)))}});
 const own=new Set();let blocks=0;if(big)big.body.body.forEach(b=>{if(b.type==='BlockStatement'){blocks++;(D.get(b)||[]).forEach(x=>own.add(x))}});
 const bad=new Map(),use=(n,anc)=>{if(!own.has(n.name)||bad.has(n.name))return;for(const a of anc)if(D.has(a)&&D.get(a).has(n.name))return;bad.set(n.name,n.loc.start.line)};
 walk.ancestor(ast,{Identifier:(n,_,anc)=>use(n,anc),VariablePattern:(n,_,anc)=>use(n,anc)});return{bad,own:own.size,blocks}}
let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
/* the check checks itself */
{const w=(a,b)=>[...hidden("(function(){'use strict';let up;"+'{up=up$;const own=1,zip=2;function up$(){return own}}'+a+';let z1,z2,z3,z4,z5;'+b+'})();').bad.keys()].join();
 ok(w('up()','function q(zip){return zip}const o={own:1};o.own=2')===''&&w('try{own+1}catch(e){}','')==='own'&&w('','own=3')==='own'&&w('','setTimeout(()=>up$())')==='up$','a planted use of a hidden name is caught (read, set, called later); a shared name, a key and a local with the same name are not')}
const s=fs.readFileSync(IDX,'utf8'),i=s.lastIndexOf('<script>')+8,code=s.slice(i,s.indexOf('</script>',i)),r=hidden(code),L=code.split('\n');
const file=l=>{const t=L[l-1];try{return fs.readdirSync(SRC).find(f=>/\.js$/.test(f)&&!/^engine\.js$/.test(f)&&fs.readFileSync(path.join(SRC,f),'utf8').includes(t))||'?'}catch(e){return'?'}};
ok(code.length>1e5&&!r.bad.size,`no file uses a name another file keeps to itself (${r.blocks} blocks, ${r.own} hidden names)`+[...r.bad].map(([n,l])=>`\n     ${n}, used in ${file(l)}: add it to the let line of the file that has it`).join(''));
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);

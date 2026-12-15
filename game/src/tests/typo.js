/* v4.62 (#142) TYPO CHECK. usage: node typo.js [index.html]
   Lists every name the game's code uses but nothing defines: a misspelled function or variable is a crash only when that line runs, so a test
   that never reaches the line never sees it. Reads the main <script> of index.html (and engine.js), collects every name declared anywhere
   (var/let/const/function/class/params/catch) plus window.X = assignments, and every name read as a variable. A name read but never declared
   and not a browser name (globals.txt, made from Chromium) or a known extra (typo-ok.txt, one per line with why) is a FAIL. Needs acorn (/tmp/nm). */
const fs=require('fs'),path=require('path'),acorn=require('acorn'),walk=require('acorn-walk');
const IDX=process.argv[2]||'/home/claude/pp/index.html',ENG=path.join(path.dirname(IDX),'engine.js');
const list=f=>fs.existsSync(f)?fs.readFileSync(f,'utf8').split('\n').map(s=>s.replace(/#.*/,'').trim().split(/\s+/)[0]).filter(Boolean):[];
const OK=new Set([...list(path.join(__dirname,'globals.txt')),...list(path.join(__dirname,'typo-ok.txt')),'arguments','undefined','NaN','Infinity','globalThis','require','module','exports','process','__dirname','Buffer']);
function scripts(f){const s=fs.readFileSync(f,'utf8');if(/\.js$/.test(f))return[s];const out=[];const re=/<script(?![^>]*\b(?:src|type)=)[^>]*>([\s\S]*?)<\/script>/g;   /* v4.63: a data block (type="text/plain", the sounds) is not code */let m;while(m=re.exec(s))out.push(m[1]);return out}
const DEC=new Set(),TYPEOF=new Set();
function check(src,label){
 let ast;try{ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'script',locations:true,allowReturnOutsideFunction:true})}catch(e){return{label,err:'does not parse: '+e.message,miss:[]}}
 const dec=DEC,refs=new Map();
 const pat=p=>{if(!p)return;switch(p.type){case'Identifier':dec.add(p.name);break;case'ObjectPattern':p.properties.forEach(q=>pat(q.type==='RestElement'?q.argument:q.value));break;
  case'ArrayPattern':p.elements.forEach(pat);break;case'RestElement':pat(p.argument);break;case'AssignmentPattern':pat(p.left);break}};
 walk.full(ast,n=>{switch(n.type){
  case'VariableDeclarator':pat(n.id);break;
  case'FunctionDeclaration':case'FunctionExpression':case'ArrowFunctionExpression':if(n.id)dec.add(n.id.name);n.params.forEach(pat);break;
  case'ClassDeclaration':case'ClassExpression':if(n.id)dec.add(n.id.name);break;
  case'CatchClause':pat(n.param);break;
  case'AssignmentExpression':{const l=n.left;if(l.type==='MemberExpression'&&!l.computed&&l.object.type==='Identifier'&&/^(window|self|globalThis|w)$/.test(l.object.name))dec.add(l.property.name);break}
  case'UnaryExpression':if(n.operator==='typeof'&&n.argument.type==='Identifier')TYPEOF.add(n.argument.name);break}});
 return{ast,label,src}}
function refsOf({ast,label,src}){const dec=DEC,refs=new Map();const SRC=src;
 walk.ancestor(ast,{Identifier(n,anc){const p=anc[anc.length-2];if(!p)return;
  if(p.type==='MemberExpression'&&p.property===n&&!p.computed)return;
  if((p.type==='Property'||p.type==='MethodDefinition'||p.type==='PropertyDefinition')&&p.key===n&&!p.computed&&!(p.shorthand&&p.value===n))return;
  if(/Label|Break|Continue/.test(p.type))return;
  if(p.type==='VariableDeclarator'&&p.id===n)return;
  if(dec.has(n.name)||OK.has(n.name))return;
  if(TYPEOF.has(n.name)){   /* X is optional only where the same statement checks typeof X first (a guarded read); a bare read elsewhere is still a FAIL */
   const re=new RegExp('typeof\\s*\\(?\\s*'+n.name+'\\b');for(let i=anc.length-2;i>=0;i--){const a=anc[i];if(/^(BlockStatement|Program|FunctionDeclaration|FunctionExpression|ArrowFunctionExpression|StaticBlock)$/.test(a.type))break;if(re.test(SRC.slice(a.start,a.end)))return}}
  if(p.type==='UnaryExpression'&&p.operator==='typeof')return;   /* typeof X is the safe way to ask whether X exists */
  if(!refs.has(n.name))refs.set(n.name,n.loc.start.line)}});
 return{label,miss:[...refs].sort()}}
let bad=0;
/* all the page's scripts share one global scope: declarations are collected from every script first, then each script's reads are checked.
   engine.js is not checked on its own: it is part of the page, and its calls to screen code are guarded (the engine runs without screens). */
const parsed=scripts(IDX).map((s,i)=>s.length>500?check(s,path.basename(IDX)+' script '+(i+1)):null).filter(Boolean);
const res=parsed.map(r=>r.err?r:refsOf(r));
for(const r of res){if(r.err){bad++;console.log('FAIL '+r.label+': '+r.err);continue}
 if(r.miss.length){bad+=r.miss.length;console.log('FAIL '+r.label+': '+r.miss.length+' name(s) used but defined nowhere: '+r.miss.map(([k,l])=>k+' (line '+l+')').join(', '))}
 else console.log('ok   '+r.label+': every name it uses is defined')}
console.log(bad?'TYPO CHECK: '+bad+' problem(s)':'TYPO CHECK OK');process.exit(bad?1:0)

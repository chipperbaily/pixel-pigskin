/* v5.83 (#527, owner) NEW FILES KEEP THEIR OWN VARIABLES: a source file added after Dec 26, 2026 (not in own-names-old.txt) may put ONE name into the space all files share: its object, with a short list of calls.
   Red names the extras. Old files are not looked at. Usage: node own-names.js [src folder] */
const fs=require('fs'),path=require('path'),D=path.resolve(process.argv[2]||path.join(__dirname,'..')),OLD=new Set(fs.readFileSync(path.join(__dirname,'own-names-old.txt'),'utf8').split(/\s+/).filter(Boolean));
const N=(fs.readFileSync(D+'/build.sh','utf8').match(/\b[a-z0-9-]+\.js\b/g)||[]).filter((f,i,a)=>a.indexOf(f)===i&&!OLD.has(f)&&fs.existsSync(D+'/'+f));let bad=0;
const pat=p=>!p?[]:p.type==='Identifier'?[p.name]:p.type==='ObjectPattern'?p.properties.flatMap(q=>pat(q.value||q.argument)):p.type==='ArrayPattern'?p.elements.flatMap(pat):pat(p.left||p.argument);
const names=src=>require('acorn').parse(src,{ecmaVersion:'latest',allowReturnOutsideFunction:true}).body.flatMap(n=>n.type==='VariableDeclaration'?n.declarations.flatMap(d=>pat(d.id)):/^(Function|Class)Declaration$/.test(n.type)?[n.id.name]:[]);
{const t=names('const A={};function b(){}let {c,d:[e]}=A;{const x=1}');if(t.join()!=='A,b,c,e'){bad++;console.log('FAIL the check itself: '+t)}}
for(const f of N){const L=names(fs.readFileSync(D+'/'+f,'utf8'));if(L.length>1){bad++;console.log('FAIL '+f+' puts '+L.length+' names into the shared space, 1 is allowed: '+L.join(', ')+'. Wrap the file and give out one object')}else console.log('ok   '+f+': '+(L[0]||'no name'))}
console.log(bad?bad+' FAILED':'ALL OK: '+N.length+' new file(s), '+OLD.size+' old ones not looked at');process.exit(bad?1:0);

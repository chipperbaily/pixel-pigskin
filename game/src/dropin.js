/* v5.83 (#526) THE DROP-IN COMMAND: the chat that owns a file puts it in the game itself. Plain Node, from any folder. claude/pixel-pigskin-dropin-how-to.md
     node dropin.js start <ready folder> <file> [file...]    at the START of a job: writes <ready>/BASE.txt, the sha256 of today's copies you start from (new = a file that isn't there yet)
     node dropin.js kit <file.zip>                           everything the two commands need, in one zip (Pigskin/src with its tests, packs, seasons, sw.js, index.html): D:\Pigskin\src-kit.zip, written at every save
     node dropin.js put <ready folder> --owner gameplay --note "<job, #row>" [--index <D:\Pigskin\index.html>] [--out <folder>] [--quick]
   <ready>/src/... holds the changed files, as always, and NOTES.md. put works on a COPY and changes nothing in this folder until everything is green:
     1 only files the owner may write (tests/owners.txt), 2 every file still equals its BASE.txt line, 3 the copy is built, 4 smoke + run.sh changed + split-check run on the copy, 5 the hand-off is recorded,
     6 only then: the new files and the rebuilt index.html, engine.js, rel/ go into <out>/new (laid out as D:\Pigskin), the old ones into <out>/backup, and <out>/commit.json lists them. Red = nothing is written but the log.
   Never: the version (APP_VERSION, sw.js), a release, a screen file. */
const fs=require('fs'),path=require('path'),cp=require('child_process'),crypto=require('crypto'),os=require('os');
const SRC=__dirname,sha=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex'),die=m=>{console.log('RED  '+m+'\nNOTHING WAS CHANGED.');process.exit(1)};
const A=process.argv.slice(2),cmd=A[0],opt=k=>{const i=A.indexOf('--'+k);return i<0?null:A[i+1]},READY=A[1]&&path.resolve(A[1]);
if(!/^(start|put|kit)$/.test(cmd||'')||!READY){console.log(fs.readFileSync(__filename,'utf8').split('*/')[0].slice(3));process.exit(2)}
const one=(...a)=>a.map(x=>path.join(SRC,x)).find(p=>fs.existsSync(p)&&fs.statSync(p).size>5000),IDX=one('index.html','../index.html'),ENG=one('engine.js','../engine.js'),SW=one('../sw.js','../../pwa/sw.js','../pwa/sw.js');
/* the kit: this folder as D:\Pigskin has it, without the pictures, old suites and play packs; over = files to lay on top (a green drop) */
function kit(out,over){const T=fs.mkdtempSync(path.join(os.tmpdir(),'kit-')),K=T+'/Pigskin';fs.cpSync(SRC,K+'/src',{recursive:true,dereference:true,filter:p=>!/(^|[\\/])(node_modules|look-ok|look-diff|mx|retired|play3d|packs|seasons|walkpack[\\/]v[\d.]+|\.git)$/.test(p)&&!(/\.png$/.test(p))});
 for(const f of['index.html','engine.js'])fs.rmSync(K+'/src/'+f,{force:true});for(const n of['packs','seasons']){const u=[path.join(SRC,'..',n),path.join(SRC,n)].find(p=>fs.existsSync(p));if(u)fs.cpSync(u,K+'/'+n,{recursive:true,dereference:true})}
 for(const[f,n]of[[IDX,'index.html'],[ENG,'engine.js'],[SW,'sw.js']])if(f)fs.copyFileSync(f,K+'/'+n);const cur=[path.join(SRC,'../play3d/current.js'),path.join(SRC,'play3d/current.js')].find(p=>fs.existsSync(p));if(cur){fs.mkdirSync(K+'/play3d');fs.copyFileSync(cur,K+'/play3d/current.js')}
 if(over)fs.cpSync(over,K,{recursive:true});fs.rmSync(out,{force:true});const r=cp.spawnSync('zip',['-qr',path.resolve(out),'Pigskin'],{cwd:T,encoding:'utf8'});fs.rmSync(T,{recursive:true,force:true});if(r.status)die('zip: '+(r.stderr||r.error));return fs.statSync(out).size}
if(cmd==='kit'){console.log('kit: '+Math.round(kit(READY)/1024)+' KB in '+READY);process.exit(0)}
const norm=f=>f.replace(/\\/g,'/').replace(/^(\.\/)?(src\/)?/,'');
if(cmd==='start'){const L=A.slice(2).map(norm);if(!L.length)die('name the files you will change');fs.mkdirSync(READY,{recursive:true});
 const old=fs.existsSync(READY+'/BASE.txt')?fs.readFileSync(READY+'/BASE.txt','utf8').split('\n').filter(l=>l&&!L.includes(l.split('  ')[1])):[];
 for(const f of L){const p=path.join(SRC,f);old.push((fs.existsSync(p)?sha(p):'new')+'  '+f)}fs.writeFileSync(READY+'/BASE.txt',old.join('\n')+'\n');console.log('BASE.txt: '+old.length+' file(s)');process.exit(0)}
/* ---- put ---- */
const owner=opt('owner'),note=opt('note');if(!owner||!note)die('--owner and --note "<job, #row>" are needed');
const walk=(d,b='')=>fs.existsSync(d)?fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name),b+e.name+'/'):[b+e.name]):[];
const files=walk(READY+'/src');if(!files.length)die('no files in '+READY+'/src');if(!fs.existsSync(READY+'/NOTES.md'))die('no NOTES.md in the ready folder');if(!fs.existsSync(READY+'/BASE.txt'))die('no BASE.txt: run "node dropin.js start" at the start of a job (for an older folder: Build drops it in)');
const own={};for(const l of fs.readFileSync(SRC+'/tests/owners.txt','utf8').split('\n')){if(!l||l[0]==='#')continue;const[o,w]=l.split('\t');(own[o]=own[o]||[]).push(...w.trim().split(/\s+/))}
const m=(f,L)=>(L||[]).some(p=>p.includes('*')?new RegExp('^'+p.replace(/[.]/g,'\\.').replace(/\*/g,'[^/]+')+'$').test(f):p===f);
const bad=files.filter(f=>m(f,own.never)||!m(f,own[owner]));if(bad.length)die('not '+owner+"'s to write: "+bad.join(', ')+' (post that piece To Build)');
const base={};fs.readFileSync(READY+'/BASE.txt','utf8').split('\n').filter(Boolean).forEach(l=>{const[h,f]=l.trim().split(/\s+/);base[norm(f)]=h});
const moved=files.filter(f=>{const p=path.join(SRC,f),now=fs.existsSync(p)?sha(p):'new';return base[f]!==now&&(!fs.existsSync(p)||now!==sha(path.join(READY,'src',f)))});
if(moved.length)die('changed in the game since your base (take the newest copy, add your change to it, then "start" again): '+moved.join(', '));
const oldIdx=IDX,live=opt('index');if(live&&fs.existsSync(oldIdx)&&sha(live)!==sha(oldIdx))die('this folder is not what D:\\Pigskin holds now (index.html differs): fetch it fresh');
const ver=f=>(/APP_VERSION="([^"]+)"/.exec(fs.readFileSync(f,'utf8'))||[])[1],V=ver(SRC+'/p1.js');
/* the copy: <work>/pp = src, with the folders the tests look for beside it; the tests' fixed paths and port point into it */
const W=fs.mkdtempSync(path.join(os.tmpdir(),'dropin-')),PP=W+'/pp',log=path.join(W,'dropin.log'),say=t=>{console.log(t);fs.appendFileSync(log,t+'\n')};
const up=n=>[path.join(SRC,'..',n),path.join(SRC,n)].find(p=>fs.existsSync(p));
const port=20000+Math.floor(Math.random()*20000);
/* one copy of the game in W (files = the drop's own, laid over it; none = the game as it is) */
function copy(W,PP,port,files){
fs.cpSync(SRC,PP,{recursive:true,dereference:true,filter:p=>!/(^|[\\/])(node_modules|look-diff|mx|retired|play3d|\.git)$/.test(p)||p===SRC});
for(const n of['packs','seasons','play3d']){const u=up(n);if(u){const d=path.join(W,n);if(n==='play3d'){const N=(/pack:(\d+)/.exec(fs.readFileSync(u+'/current.js','utf8'))||[])[1];fs.mkdirSync(d);for(const e of['current.js',N])if(fs.existsSync(path.join(u,e)))fs.cpSync(path.join(u,e),path.join(d,e),{recursive:true,dereference:true})}else fs.cpSync(u,d,{recursive:true,dereference:true});
 for(const at of[PP,PP+'/rel']){fs.mkdirSync(at,{recursive:true});fs.rmSync(path.join(at,n),{recursive:true,force:true});fs.symlinkSync(d,path.join(at,n),'junction')}}}
fs.mkdirSync(W+'/pwa');if(SW)fs.copyFileSync(SW,W+'/pwa/sw.js');
const point=f=>{const t=fs.readFileSync(f,'utf8'),n=t.replace(/\/home\/claude\//g,W+'/').replace(/\/home\/claude(?=['"])/g,W).replace(/\/tmp\/rg/g,W+'/rg').replace(/\b8140\b/g,String(port));if(n!==t)fs.writeFileSync(f,n)};
for(const f of files){const d=path.join(PP,f);fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(path.join(READY,'src',f),d)}
for(const f of walk(PP+'/tests').filter(f=>/\.(js|sh|py)$/.test(f)))point(path.join(PP,'tests',f));}
copy(W,PP,port,files);
const env=Object.assign({},process.env,{NODE_PATH:[process.env.NODE_PATH,'/tmp/nm/node_modules','/opt/npm-tools/node_modules',path.join(SRC,'node_modules')].filter(Boolean).join(path.delimiter)});
const run=(c,cwd)=>{const r=cp.spawnSync(c,{cwd,env,shell:true,encoding:'utf8',maxBuffer:1<<28});fs.appendFileSync(log,'\n$ '+c+'\n'+r.stdout+r.stderr);return r};
const red=t=>{say('RED  '+t+'\nNOTHING WAS CHANGED. The whole log: '+log+'  (the copy: '+W+')');process.exit(1)};
say('DROP-IN '+note+' ('+owner+'), on v'+V+': '+files.join(', '));
let r=run('sh build.sh',PP);if(r.status||!/rel ok/.test(r.stdout))red('the build: '+(r.stderr||r.stdout).split('\n').filter(l=>/Error|clash|FAIL/.test(l)).slice(0,3).join(' | '));
if(ver(PP+'/p1.js')!==V)red('the version moved');say('ok   built');
r=run('node -e "require(\'playwright\')"',PP+'/tests');if(r.status)red("playwright is missing here, so the page tests can't run (npm i playwright in /tmp/nm)");
run('node tests/split-check.js --handoff '+JSON.stringify(note),PP);r=run('node tests/split-check.js',PP);if(r.status)red('split-check: '+r.stdout.split('\n').filter(l=>/FAIL/.test(l)).join(' | '));say('ok   split-check, hand-off recorded');
const code=files.filter(f=>!f.startsWith('tests/')),mine=files.filter(f=>/^tests\/[^/]+\.js$/.test(f)).map(f=>path.basename(f,'.js'));
/* v5.90 (#571): a red suite is run on the untouched game too. It fails there with the same lines = an old fault, not the drop's: it is named, and the drop goes on. Anything new is RED. */
let W0='';const lines=t=>new Set(t.split('\n').filter(l=>/FAIL|Error/.test(l)&&!/^\d+ FAILED|^FAILED|FAILURES/.test(l)).map(l=>l.replace(/\/\S*/g,'').replace(/[\d.]+/g,'#').slice(0,160)));
const oldFault=s=>{if(!W0){W0=fs.mkdtempSync(path.join(os.tmpdir(),'dropin-as-is-'));fs.mkdirSync(W0+'/pp');copy(W0,W0+'/pp',port+1,[]);if(run('sh build.sh',W0+'/pp').status)red('the untouched game does not build')}
 const log=d=>{try{return fs.readFileSync(d+'/rg/'+s+'.log','utf8')}catch(e){return''}},now=lines(log(W));run('sh run.sh only '+s,W0+'/pp/tests');const o=log(W0),old=lines(o);return now.size>0&&[...now].every(l=>old.has(l))};
const suites=(a,t)=>{const r=run('sh run.sh '+a,PP+'/tests'),o=r.stdout,T=(/total .*/.exec(o)||['no total'])[0],F=(/FAILED:(.*)/.exec(T)||[])[1];if(F!=null){const L=F.replace(/[(),]/g,' ').split(/\s+/).filter(x=>fs.existsSync(PP+'/tests/'+x+'.js')),nw=L.filter(x=>!oldFault(x));if(!L.length||nw.length)red(t+': '+T+(L.length?'  (new with this drop: '+nw.join(' ')+')':''));say('ok   '+t+': '+T+'\nnote these fail the same way without your drop: '+L.join(' '));return}
 if(r.status||!/passed/.test(T))red(t+': '+T);say('ok   '+t+': '+T)};
suites(A.includes('--quick')||!code.length?'smoke':'changed '+code.join(' '),A.includes('--quick')||!code.length?'smoke':'smoke and the changed set');
/* a drop's own tests: page tests as they are; Node tests get the engine and the pack */
const N=fs.existsSync(W+'/play3d/current.js')&&(/pack:(\d+)/.exec(fs.readFileSync(W+'/play3d/current.js','utf8'))||[])[1];
for(const s of mine){const f=PP+'/tests/'+s+'.js',node=!/playwright/.test(fs.readFileSync(f,'utf8')),r=run('node '+s+'.js'+(node?` ${PP}/engine.js ${W}/play3d/${N}/engine.js`:''),PP+'/tests');if(r.status)red('your test '+s+': '+(r.stdout+r.stderr).split('\n').filter(l=>/FAIL|Error/.test(l)).slice(0,3).join(' | '));say('ok   your test '+s)}
/* v5.89 (#526): a walk step the drop brings is run too (the first real drop was GREEN with a step that crashed) */
{const st=files.filter(f=>/^tests\/walkpack\/steps\/[^/]+\.js$/.test(f));if(st.length){const r=run('node walkstep.js ../index.html '+st.map(f=>'walkpack/steps/'+path.basename(f)).join(' '),PP+'/tests');if(r.status)red('your walk step: '+(r.stdout+r.stderr).split('\n').filter(l=>/FAIL|Error/.test(l)).slice(0,3).join(' | '));say('ok   your '+st.length+' walk step(s)')}}
/* green: lay out what goes to D:\Pigskin */
const OUT=path.resolve(opt('out')||path.join(READY,'out'));fs.rmSync(OUT,{recursive:true,force:true});const C=[];
const put=(from,rel,was)=>{if(was&&fs.existsSync(was)){if(sha(was)===sha(from))return;const b=path.join(OUT,'backup',rel);fs.mkdirSync(path.dirname(b),{recursive:true});fs.copyFileSync(was,b)}const d=path.join(OUT,'new',rel);fs.mkdirSync(path.dirname(d),{recursive:true});fs.copyFileSync(from,d);C.push({devicePath:'D:\\Pigskin\\'+rel.replace(/\//g,'\\'),stagedPath:d,isNew:!(was&&fs.existsSync(was))})};
for(const f of files)put(path.join(READY,'src',f),'src/'+f,path.join(SRC,f));
put(PP+'/index.html','index.html',oldIdx);put(PP+'/engine.js','engine.js',ENG);put(PP+'/tests/split-handoff.json','src/tests/split-handoff.json',SRC+'/tests/split-handoff.json');
for(const f of fs.readdirSync(PP+'/rel').filter(f=>/\.(html|json)$/.test(f)))put(PP+'/rel/'+f,'src/rel/'+f,SRC+'/rel/'+f);
{const z=OUT+'/kit.zip';kit(z,OUT+'/new');put(z,'src-kit.zip');C[C.length-1].isNew=false;   /* D: always has one: look up its mtime */fs.rmSync(z)}
fs.copyFileSync(log,OUT+'/dropin.log');fs.writeFileSync(OUT+'/commit.json',JSON.stringify(C,null,1));fs.rmSync(W,{recursive:true,force:true});if(W0)fs.rmSync(W0,{recursive:true,force:true});
console.log(`GREEN  ${C.length} file(s) in ${OUT}/new (list: commit.json), the old ones in ${OUT}/backup.\nNEXT: back up to D:\\Pigskin\\backups\\dropin-${path.basename(READY)}\\, commit the list in ONE call with each file's mtime, then post the DONE row (v${V}, no bump).`);

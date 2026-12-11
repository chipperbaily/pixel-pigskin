/* test wrapper: serves /home/claude/pp on localhost:8140 inside this process, then runs olt.js with the same arguments (the server dies with the process) */
const http=require('http'),fs=require('fs'),path=require('path');
const ROOT='/home/claude/pp',TYPES={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json'};
http.createServer((q,r)=>{const u=decodeURIComponent((q.url||'/').split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);
 if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end('no')}
 r.writeHead(200,{'content-type':TYPES[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)}).listen(8140,()=>{require('./olt.js')});

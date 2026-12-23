/* v5.43 (#337): THE RELEASE COPY. build.sh writes the full game page (../index.html, every comment kept: the tests, the typo check and debugging read it);
   this writes the copy players download, ../rel/:
   A. rel/index.html: the scripts and the styles with comments and extra whitespace removed (esbuild minifyWhitespace). NO renaming, no syntax change.
   B. rel/snd-<hash>.json: the recorded sounds (the full page's #snddata block) in their own file; the page gets SND_FILE and fetches it after start-up
      (snd.js sndFetch). The name changes only when the sounds change, so sw.js keeps it across game releases.
   A release copies rel/index.html and rel/snd-*.json to the site (root and beta/). Without esbuild (npm i esbuild) it stops with a message: the full page is not affected.
   usage: node rel.js   (run by build.sh) */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
let es;try{es=require('esbuild')}catch(e){console.log('rel.js: esbuild not found (npm i esbuild): no release copy written');process.exit(0)}
const SRC=__dirname,FULL=path.join(SRC,'index.html'),OUT=path.join(SRC,'rel');
let s=fs.readFileSync(FULL,'utf8');
/* B: the sound block out */
const sm=s.match(/<script type="text\/plain" id="snddata">([\s\S]*?)<\/script>/);if(!sm)throw new Error('rel.js: no #snddata block in index.html');
const sj=sm[1],h=crypto.createHash('sha256').update(sj).digest('hex').slice(0,8),SF='snd-'+h+'.json';
s=s.replace(sm[0],'');
/* A: strip comments and whitespace, script by script and the style block; text/plain and other typed blocks untouched */
let out='',i=0,m;const re=/<(script|style)([^>]*)>([\s\S]*?)<\/\1>/g,n={js:0,css:0};
while((m=re.exec(s))){out+=s.slice(i,m.index);const[all,tag,attr,body]=m;let nb=body;
 if(tag==='style'){nb=es.transformSync(body,{loader:'css',minifyWhitespace:true,legalComments:'none'}).code.trim();n.css++}
 else if(!/\btype=/.test(attr)){nb=es.transformSync(body,{loader:'js',minifyWhitespace:true,legalComments:'none',target:'esnext'}).code.trim();n.js++}
 out+=`<${tag}${attr}>${nb}</${tag}>`;i=m.index+all.length}
out+=s.slice(i);
/* SND_FILE for snd.js, before the first script */
const k=out.indexOf('<script>');out=out.slice(0,k)+`<script>var SND_FILE="${SF}"</script>`+out.slice(k);
fs.mkdirSync(OUT,{recursive:true});for(const f of fs.readdirSync(OUT))if(/^snd-[0-9a-f]{8}\.json$/.test(f)&&f!==SF)fs.unlinkSync(path.join(OUT,f));
fs.writeFileSync(path.join(OUT,'index.html'),out);fs.writeFileSync(path.join(OUT,SF),sj);
/* the copy must still parse: the game script (the last one) */
const j=out.lastIndexOf('<script>');new Function(out.slice(j+8,out.indexOf('</script>',j)));
const gz=b=>require('zlib').gzipSync(b,{level:9}).length;
console.log(`rel ok: index.html ${out.length} (gzip ${gz(out)}), ${SF} ${sj.length} (gzip ${gz(sj)}); full ${fs.statSync(FULL).size}; ${n.js} scripts, ${n.css} style`);

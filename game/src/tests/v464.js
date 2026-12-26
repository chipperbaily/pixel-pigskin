/* v4.64 (#144 faster start) check. usage: node v464.js */
const make=require('./glenv.js'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const html=fs.readFileSync('/home/claude/pp/index.html','utf8'),i=html.lastIndexOf('<script>'),main=html.slice(i,html.indexOf('</script>',i));
ok(/APP_VERSION="(?:[5-9]\.\d\d|4\.6[4-9])"/.test(html),'0: version 4.64 or later');
ok(!/const SND_DATA=/.test(main)&&/<script type="text\/plain" id="snddata">\{"crowd":"/.test(html),'1: the sounds are a JSON text block after the game script, not script the phone compiles at start');
(async()=>{const E=make(),{pp}=E;await new Promise(r=>setTimeout(r,0));
 const D=pp.SND_DATA;ok(D&&['crowd','crowd2','cheer','groan','roar','whistle','big0','big1','big2','thud0','thud1','thud2','slap','td'].every(k=>typeof D[k]==='string'&&D[k].length>1000),'2: all 13 clips read back from the block ('+(D?Object.keys(D).length:0)+')');
 const src=fs.readFileSync('/home/claude/pp/snd-data.js','utf8'),orig=new Function(src+';return SND_DATA')();ok(JSON.stringify(orig)===JSON.stringify(D),'3: byte for byte the clips of snd-data.js');
 const w=fs.readFileSync('/home/claude/pp/welcome.html','utf8'),imgs=w.match(/<img [^>]{0,60}/g)||[];
 ok(imgs.length===5&&imgs.filter(x=>/loading="lazy"/.test(x)).length===4&&/decoding="async"/.test(imgs[0])&&!/loading="lazy"/.test(imgs[0]),'4: welcome page: the top picture loads at once, the 4 below it load when scrolled to');
 console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})();

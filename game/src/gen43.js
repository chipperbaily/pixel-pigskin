/* regenerates the DEF43_SRC string in df.js from df43.txt (run: node gen43.js) */
const fs=require('fs'),t=fs.readFileSync(__dirname+'/df43.txt','utf8');let s=fs.readFileSync(__dirname+'/df.js','utf8');
const a=s.indexOf('/*DEF43 BEGIN*/'),b=s.indexOf('/*DEF43 END*/');
s=s.slice(0,a)+'/*DEF43 BEGIN*/const DEF43_SRC='+JSON.stringify(t)+';'+s.slice(b);
fs.writeFileSync(__dirname+'/df.js',s);console.log('ok',t.length)

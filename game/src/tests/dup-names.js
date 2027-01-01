/* v5.78: no two source files may declare a function of the same name (one page, one scope: the later one silently replaces the other; #477 nearly shipped a second pkGet). KNOWN = both copies are the same rule */
const KNOWN=new Set(['dcHash','words','read']);   /* words, read: inside whw.js, GAMEPLAY's file, used unchanged */let bad=0;
const fs=require('fs'),sh=fs.readFileSync(__dirname+'/../build.sh','utf8');const files=[...new Set((sh.match(/\b[a-z0-9-]+\.js\b/g)||[]))].filter(f=>fs.existsSync(__dirname+'/../'+f)&&!/^(engine|engb|sw)/.test(f));const m={};
for(const f of files)for(const l of fs.readFileSync(__dirname+'/../'+f,'utf8').split('\n')){const q=l.match(/^(?:async )?function ([\w$]+)/);if(q)(m[q[1]]=m[q[1]]||[]).push(f)}
for(const k in m)if(new Set(m[k]).size>1&&!KNOWN.has(k)){bad++;console.log('FAIL '+k+' is in '+m[k].join(' and '))}
console.log(bad?bad+' FAILED':'ALL OK: '+Object.keys(m).length+' function names, none twice');process.exit(bad?1:0)

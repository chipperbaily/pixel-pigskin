/* ver.js (Dec 6, 2026): version checks that never need editing at a release.
   PPV.ver('2.84')  an object with .test(text): true when text holds APP_VERSION="x.yy" with x.yy at or above 2.84 (use where the old suites had /APP_VERSION="(2\.8[4-9]|...)"/.test(page))
   PPV.sw('50')     the same for CACHE_VERSION = 'pp-vN' in sw.js text, N at or above 50
   PPV.cur()        the app version now (read from the build: PP_INDEX / PP_NEW, else /home/claude/pp/index.html), for suites that compare window.__pp.version */
const fs=require('fs');
const cmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d<0?-1:1}return 0};
let _c=null;
const cur=()=>{if(_c)return _c;const m=/APP_VERSION="([0-9.]+)"/.exec(fs.readFileSync('/home/claude/pp/index.html','utf8'));if(!m)throw new Error('ver.js: no APP_VERSION in the build');return _c=m[1]};
module.exports={cur,
 ver:min=>({test:s=>{const m=/APP_VERSION="([0-9.]+)"/.exec(String(s));return !!m&&cmp(m[1],min)>=0}}),
 sw:min=>({test:s=>{const m=/CACHE_VERSION = 'pp-v(\d+)'/.exec(String(s));return !!m&&+m[1]>=+min}})};

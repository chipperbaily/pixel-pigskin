/* v5.72 (#430): the seasons folder for tests that open the page from a file (no fetch there): give this to the page as window.__SEASONS before it loads. Seasons stay off until the test sets
   window.__SEASTART (moves S01, 3 weeks each) or __SEASONS.on=1 (the real dates). */
const fs=require('fs'),path=require('path');
const DIR=[path.join(__dirname,'..','seasons'),path.join(__dirname,'..','..','seasons')].find(d=>fs.existsSync(path.join(d,'current.json')));
if(!DIR)throw new Error('seastub: no seasons/current.json');
const J=f=>JSON.parse(fs.readFileSync(path.join(DIR,f),'utf8'));
const cur=J('current.json'),art={};for(const s of cur.seasons)if(s.art)art[s.art]=J(s.art);
module.exports={cur,art,DIR};

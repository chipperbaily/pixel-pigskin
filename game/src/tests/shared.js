/* v5.32 (#302): SHARED FILES CHECK (in the gate). Every shared file has ONE home; every other place must hold the home's bytes.
   FAIL (blocks the release): a game copy (src/<file>) differs from its home, or the built index.html / engine.js does not hold the game copy.
   WARN (reported, never blocks): another app's embedded copy differs (HQ hq.html): that app's chat rebuilds from the home.
   The map is SHARED below; claude/pixel-pigskin-release.md has the same map in words.
   usage: node shared.js [--league DIR] [--hq FILE] [--strict]   (defaults from D:\Pigskin\src\tests: D:\PigskinLeague, D:\PigskinHQ\hq.html)
          --strict: HQ differences FAIL too.  Env: SHARED_LEAGUE, SHARED_HQ. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const arg=(k,d)=>{const i=process.argv.indexOf(k);return i>0?process.argv[i+1]:d};
const SRC=path.resolve(__dirname,'..'),GAME=path.resolve(SRC,'..');
const LEAGUE=path.resolve(arg('--league',process.env.SHARED_LEAGUE||path.join(GAME,'..','PigskinLeague')));
const HQ=path.resolve(arg('--hq',process.env.SHARED_HQ||path.join(GAME,'..','PigskinHQ','hq.html')));
const STRICT=process.argv.includes('--strict');
/* file in the game's src : its home (under the League folder) : embedded in the game page / engine.js / HQ's hq.html */
const SHARED=[
 {f:'lg-engine.js',home:'engine/lg-engine.js',page:1,eng:0,hq:1},
 {f:'lg-std.js',home:'lg-std.js',page:1,eng:0,hq:1},
 {f:'lg-full.js',home:'lg-full.js',page:1,eng:0,hq:1},
 {f:'lg-drive.js',home:'lg-drive.js',page:1,eng:1,hq:0},
 {f:'lg-cloud.js',home:'cloud/lg-cloud.js',page:1,eng:0,hq:1},
 {f:'lc-tail.js',home:'cloud/lc-tail.js',page:1,eng:0,hq:0},
 {f:'rules.json',home:'rules.json',page:0,eng:0,hq:0,std:1}];
const rd=p=>{try{return fs.readFileSync(p,'utf8')}catch(e){return null}};
const h=s=>s==null?'-':crypto.createHash('sha1').update(s).digest('hex').slice(0,10);
const ver=s=>{const m=s&&s.match(/const VERSION = '([^'(]+)/)||s&&s.match(/VERSION = '([^'(]+)/);return m?m[1].trim():''};
let fails=0,warns=0;const out=(k,m)=>{console.log((k==='ok'?'ok   ':k+' ')+m);if(k==='FAIL')fails++;if(k==='WARN')warns++};
const page=rd(path.join(GAME,'index.html'))||rd(path.join(SRC,'index.html')),eng=rd(path.join(GAME,'engine.js'))||rd(path.join(SRC,'engine.js')),hq=rd(HQ);
const lg=fs.existsSync(LEAGUE);if(!lg)out('WARN','no League home at '+LEAGUE+' (pass --league): the game copies are only checked against the built files');
if(!hq)out('WARN','no HQ page at '+HQ+' (pass --hq): HQ not checked');
for(const s of SHARED){const g=rd(path.join(SRC,s.f)),home=lg?rd(path.join(LEAGUE,s.home)):null;
 if(g==null){out('FAIL',s.f+': not in the game src');continue}
 if(lg){if(home==null)out('FAIL',s.f+': its home '+s.home+' is missing in '+LEAGUE);else if(home!==g)out('FAIL',s.f+': the game copy ('+h(g)+' '+ver(g)+') differs from the home '+s.home+' ('+h(home)+' '+ver(home)+'): run build.sh where the League folder is reachable');else out('ok',s.f+' = home '+s.home+' ('+h(g)+(ver(g)?' '+ver(g):'')+')')}
 const ref=home||g;
 if(s.page&&page&&!page.includes(ref))out('FAIL',s.f+': index.html does not hold it byte for byte (rebuild)');
 if(s.eng&&eng&&!eng.includes(ref))out('FAIL',s.f+': engine.js does not hold it byte for byte (rebuild)');
 if(s.std){const r=JSON.parse(ref);delete r.full;const std=rd(path.join(SRC,'std.js'))||'';if(!std.includes('const STD_RULES='+JSON.stringify(r)+';'))out('FAIL','std.js STD_RULES is not rules.json minus full (rebuild)');else out('ok','std.js STD_RULES = rules.json minus full')}
 if(s.hq&&hq){if(hq.includes(ref))out('ok','HQ hq.html holds '+s.f);else{const m=hq.match(new RegExp(s.f==='lg-std.js'?"const VERSION = '(lg-std [^'(]+)":s.f==='lg-full.js'?"VERSION = '(lg-full [^'(]+)":s.f==='lg-cloud.js'?"VERSION = '(lg-cloud [^'(]+)":'$^'));
  out(STRICT?'FAIL':'WARN','HQ hq.html does not hold '+s.f+' (home '+ver(ref)+(m?', HQ has '+m[1].trim():'')+'): HQ to rebuild from the home')}}}
console.log(fails?'SHARED: '+fails+' FAILED'+(warns?', '+warns+' warnings':''):'SHARED OK'+(warns?' ('+warns+' warnings)':''));process.exit(fails?1:0);

/* Gameplay #186 item 7, widened in v5.04 (#200, ONE SOURCE FOR EACH PLAY'S TEXT) to the whole book. usage: node v482bv.js [engine.js]
   DEFENSE (every scheme in DEFD and the variant-only schemes):
     - the card line is dcBest(d), the scheme's own BEST AGAINST line, and every scheme has one; no two in one set share it (the v3.57 rule);
     - the verdict dcGood(d) (BOOK tag, info first line) is the scheme's numbers (dcTags);
     - the words agree with the verdict: a classic's description leads with its Best vs (#186); a scheme good vs the pass never names runs in its card line,
       a 4.3 scheme good vs the run names runs, a classic good vs the run never says it stops passes.
   OFFENSE (every library play): the card line is playLine, the Beats words are playBeats, both from the play's one line (ds); where the line names what it beats,
     the card line carries exactly those words.
   v5.05 (#221): every line that names a coverage / zone / man / blitz gives a Works best vs, and every pass play has one (BOOTLEG, runs and HAIL MARY may not).
   SOURCE: the separate texts are gone (DC_HINT, dcHint, pdwShort, ofxInfo, the concept table's beat / best). */
const fs=require('fs'),path=require('path');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
/* playDs lives in cl.js, which is not in engine.js: take it from the source next to tests/ so pcDs gives the play's line as on the phone */
const CL=(()=>{try{const t=fs.readFileSync(path.join(__dirname,'..','cl.js'),'utf8');const m=t.match(/function playDs\([^)]*\)\{[^\n]*/);return m?m[0]+'\n':''}catch(e){return''}})();
const T=CL+fs.readFileSync(NEW,'utf8').replace('root.PPENGINE={','root.__x={DEFD,DEF_VONLY,DC_FAM,dcTags,dcBest,dcGood,NFLC,playLine,playBeats,pcDs};root.PPENGINE={');const g={};new Function('Math','console','globalThis',T)(Math,{log(){},warn(){},error(){}},g);const X=g.__x;try{g.PPENGINE.newGame({})}catch(e){}   /* a franchise, so pbMine can tell a library play from one of your own */
/* defense */
const ALL=X.DEFD.concat(X.DEF_VONLY||[]);let nd=0;
for(const d of ALL){nd++;const t=X.dcTags(d.id)[0],b=X.dcBest(d),gd=X.dcGood(d);
 if(!b){ok(false,d.name+': no BEST AGAINST line');continue}
 ok(gd===(t==='PASS'?'Good vs the pass':t==='RUN'?'Good vs the run':'Any call, when you lead late'),d.name+': verdict "'+gd+'" is its numbers ('+t+')');
 if(t==='PASS')ok(!/\bruns?\b/i.test(b),d.name+': good vs the pass, and the card line names no runs ("'+b+'")');
 if(t==='RUN'&&d.nw)ok(/\bruns?\b/i.test(b),d.name+': good vs the run, and the card line names runs ("'+b+'")');
 if(t==='RUN'&&!d.nw)ok(!/stops?[^.]*pass/i.test(b),d.name+': good vs the run, and the card line does not claim to stop passes ("'+b+'")');
 if(!d.nw&&X.DC_FAM[d.id]!=='V'){const m=/pass|run/i.exec(d.tx||''),w=m?m[0].toUpperCase():'-';ok(w===t,d.name+': the description leads with '+w+', Best vs '+t+' ("'+d.tx+'")')}}
{const B=X.DEFD.map(X.dcBest);ok(new Set(B).size===B.length,'no two defenses share a card line ('+B.length+')')}
/* offense */
let np=0,nb=0;
for(const p of X.NFLC){np++;const ds=X.pcDs(p),ln=X.playLine(p),bv=X.playBeats(p);
 ok(!!ln,p.name+': has a card line ("'+ds+'")');
 if(bv){nb++;ok(ln.toLowerCase().includes(bv.toLowerCase()),p.name+': card line "'+ln+'" carries what it beats ("'+bv+'")')}}
/* v5.05 (#221): a line that names a coverage, zone, man or the blitz gives a Works best vs (playBeats); only runs and HAIL MARY may have none */
const NAMES=/\b(cover \d|zones?|man|blitz(es)?|drop 8)\b/i;let nn=0;
for(const p of X.NFLC){const ds=X.pcDs(p),bv=X.playBeats(p);if(NAMES.test(ds)){nn++;ok(!!bv,p.name+': its line names a target, so Works best vs shows ("'+ds+'" -> "'+bv+'")')}
 else if(!p.run&&p.sit!=='end'&&!p.qp)ok(!!bv,p.name+': a pass play with a Works best vs ("'+ds+'")')}
console.log('     ('+nd+' defenses, '+np+' plays, '+nb+' plays name what they beat, '+nn+' lines name a target)');
/* the separate texts are gone from the source */
const SRC=path.join(__dirname,'..');const rd=f=>{try{return fs.readFileSync(path.join(SRC,f),'utf8')}catch(e){return null}};
const code=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
for(const[f,re,w]of[['dc.js',/DC_HINT|dcHint/,'DC_HINT / dcHint'],['pdw.js',/pdwShort|c\.beat|c\.best/,'pdwShort, c.beat, c.best'],['ofx.js',/ofxInfo|pdwShort|c\.beat|c\.best/,'ofxInfo, pdwShort, c.beat, c.best'],['bo.js',/pdwShort|c\.beat|c\.best/,'pdwShort, c.beat'],['p4.js',/ofxInfo/,'ofxInfo'],['p4.js',/pcDs\(p\)\|\|''\);const m=/,'its own beats regex']]){const s=rd(f);if(s==null){ok(false,f+' not found next to tests/');continue}ok(!re.test(code(s)),f+': no '+w)}
{const s=rd('ofx.js');const m=s&&s.match(/const OFF_CONCEPTS=\[[\s\S]*?\];/);ok(!!m&&!/\bbeat:|\bbest:/.test(m[0]),'ofx.js OFF_CONCEPTS carries no beat / best text')}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);

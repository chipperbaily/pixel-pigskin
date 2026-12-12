/* v3.93 REFACTOR stage 4: SEEDED RANDOMNESS. Every roll of the play code (p2, p3, df, dfo) is grn()/grnd()/gri() of the game's stream G.rs (eng.js), seeded at kickoff; menus keep Math.random.
   checks: no Math.random left in play code but the coin toss in startGame's G (before the stream exists); a game made with a given G.rs replays exactly (same seed twice, page and DEFENSE ONLY);
   a saved stream resumes the same; the tackle hooks for the Bots are built in. usage: node v393.js */
const fs=require('fs'),make=require('./glenv.js'),one=require('./pair.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const P='/home/claude/pp/',NEW=P+'index.html';const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,'');
const cnt=f=>(strip(fs.readFileSync(P+f,'utf8')).match(/Math\.random\(\)/g)||[]).length,uses=f=>(fs.readFileSync(P+f,'utf8').match(/\bg(rn|rnd|ri)\(/g)||[]).length;
ok(cnt('p2.js')===1&&cnt('p3.js')===0&&cnt('df.js')===0&&cnt('dfo.js')===0,'0: Math.random left in play code: p2 '+cnt('p2.js')+' (the coin toss), p3 '+cnt('p3.js')+', df '+cnt('df.js')+', dfo '+cnt('dfo.js')+'; game-stream calls: '+['p2.js','p3.js','df.js','dfo.js'].map(f=>f+' '+uses(f)).join(', '));
const eng=fs.readFileSync(P+'eng.js','utf8');ok(/function grn\(\)/.test(eng)&&/rs:rngSeed\(\)/.test(fs.readFileSync(P+'p2.js','utf8'))&&/rs:rngSeed\(\)/.test(fs.readFileSync(P+'dfo.js','utf8')),'1: grn() in eng.js; G.rs seeded in startGame and dfoStart');
{const E=make({}),pp=E.pp,w=E.w;pp.newFranchise('RS',0);pp.openExh();w.document.querySelector('[data-ex="go"]').click();const G=pp.G();ok(typeof G.rs==='number','2: a new game has its stream G.rs = '+G.rs);
 const s0=G.rs,a=[pp.grn(),pp.grn(),pp.grn()];G.rs=s0;const b=[pp.grn(),pp.grn(),pp.grn()];ok(JSON.stringify(a)===JSON.stringify(b)&&a.every(x=>x>=0&&x<1),'3: the same G.rs gives the same rolls (a saved game resumes the same stream)');
 let m=0,N=20000;for(let i=0;i<N;i++)m+=pp.grn();ok(Math.abs(m/N-.5)<.01,'4: the stream is even: mean of 20000 rolls '+(m/N).toFixed(4))}
for(const k of['league','exh','dfo']){const a=one(NEW,4242,k),b=one(NEW,4242,k);ok(a.over&&a.log===b.log&&a.me===b.me&&a.op===b.op,'5: '+k+': the same seed plays the same game twice: '+a.me+'-'+a.op+', '+a.snaps+' snaps')}
ok(/window\.__TKA\)window\.__TKA\(pt,d\);if\(grn\(\)<pt\)/.test(fs.readFileSync(P+'p2.js','utf8'))&&/TK\.a\+\+;if\(Math\.random\(\)<pt\)\{TK\.s\+\+;/.test(fs.readFileSync(P+'p2.js','utf8')),"6: the Bots' tackle hooks are built in, and bot13.js's patch text is still found once (in a comment)");
console.log(fails?fails+' of '+n+' FAILED':'all '+n+' passed');process.exit(fails?1:0);

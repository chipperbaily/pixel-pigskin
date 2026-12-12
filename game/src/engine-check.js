/* the 10-line Node check of engine.js (refactor stage 5): a seeded game, kickoff to the final score, with no page. usage: node engine-check.js [engine.js] [seed] */
const vm=require('vm'),fs=require('fs');
const run=(seed,dfo)=>{const ctx=vm.createContext({console});vm.runInContext(fs.readFileSync(process.argv[2]||'engine.js','utf8'),ctx);return ctx.PPENGINE.selfTest(seed,dfo)};
const seed=+(process.argv[3]||20261211),a=run(seed),b=run(seed),c=run(seed+1),d=run(seed,true);
console.log('game  seed '+seed+': '+a.me+'-'+a.op+' ('+a.steps+' steps)  again: '+b.me+'-'+b.op+'  seed '+(seed+1)+': '+c.me+'-'+c.op);
console.log('DEFENSE ONLY seed '+seed+': '+d.me+'-'+d.op+' ('+d.steps+' steps)');
const ok=a.over&&b.over&&c.over&&d.over&&a.me===b.me&&a.op===b.op&&a.steps===b.steps;
console.log(ok?'ENGINE OK: a seeded game runs to a final score with no page, and the same seed gives the same game':'ENGINE CHECK FAILED');process.exit(ok?0:1);

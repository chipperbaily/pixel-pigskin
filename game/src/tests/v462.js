/* v4.62 (#142) check: crash breadcrumbs in the problem report. usage: node v462.js */
const make=require('./glenv.js'),fs=require('fs');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
{const v=+(fs.readFileSync('/home/claude/pp/index.html','utf8').match(/APP_VERSION="(\d+\.\d+)"/)||[])[1],c=+(fs.readFileSync('/home/claude/pwa/sw.js','utf8').match(/pp-v(\d+)/)||[])[1];ok(v>=4.62&&c>=232,'0: version 4.62 or later ('+v+'), sw.js pp-v232 or later ('+c+')')}
ok(!/crumbNow/.test(fs.readFileSync('/home/claude/pp/engine.js','utf8')),'1: the breadcrumbs are screen code only (not in engine.js)');
(async()=>{const E=make(),{w,pp}=E;await new Promise(r=>setTimeout(r,0));w.Math.random=(()=>{let k=7;return()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}})();
const r0=pp.buildReport('x');ok(/KEY SETTINGS: .*style=/.test(r0)&&/LAST EVENTS .*(NONE|\n( .*QUIET .*\n)+PLAY CALLS)/.test(r0),'2: before any game: KEY SETTINGS listed, LAST EVENTS: NONE');
pp.newFranchise('CRUMBS',0);pp.startGame();let snaps=0,g=0;
while(g++<40000&&snaps<30){const G=pp.G();if(G.mode==='over')break;if(G.mode==='half'){E.$('bHalf').click();continue}
 if(G.mode==='kickoff')pp.kickDeep();else if(G.mode==='patchoice')pp.startKickAim('xp');else if(G.mode==='kickaim'){pp.kickFire(0,120)}
 else if(G.mode==='presnap'){if(G.down===4)pp.doKick('punt');else pp.snap('run');snaps++}pp.update(.033)}
const r1=pp.buildReport('x'),lines=r1.split('\n'),i=lines.findIndex(l=>/^LAST EVENTS/.test(l)),ev=lines.slice(i+1).filter(l=>/^ \d+s /.test(l));
ok(i>=0&&ev.length===20&&pp.CRUMB.l.length===20,'3: after 30 snaps the report lists exactly the last 20 events ('+ev.length+')');
ok(ev.some(l=>/ SNAP\b/.test(l))&&ev.every(l=>/\[[a-z]+ \S+ \S+ \S+ \d+-\d+\]$/.test(l)),'4: each event has its moment [mode clock down spot score] ('+ev[ev.length-1]+')');
w.dispatchEvent(new w.ErrorEvent('error',{message:'TEST BOOM'}));const r2=pp.buildReport('x');
ok(/EVENTS BEFORE THE LAST ERROR \(TEST BOOM\)/.test(r2),'5: an error keeps the events before it');
w.dispatchEvent(new w.ErrorEvent('error',{message:'bad ABCD-EFGH-JKMN-PQRS at https://x.test/a'}));const r3=pp.buildReport('x');
ok(!/ABCD-EFGH|https:/.test(r3)&&/\[CODE\]/.test(r3),'7: a recovery code or address in an error never reaches the breadcrumbs');
ok(r2.length<20000,'6: the report stays under 20000 characters ('+r2.length+')');
console.log(fails?fails+' of '+n+' FAILED':'ALL '+n+' OK');process.exit(fails?1:0)})();

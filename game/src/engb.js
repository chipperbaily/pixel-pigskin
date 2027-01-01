/* v3.94 REFACTOR stage 5: writes engine.js, the game engine with no page, from the same source files as the page (build.sh runs it after index.html).
   engine.js = engine-head.js (the headless stubs: the page, storage and the screen's own names, as no-ops) + the files below in build order + engine-api.js (PPENGINE), in one function.
   Load it in Node with  vm.runInContext(fs.readFileSync('engine.js','utf8'), vm.createContext({console}))  (or require it); it sets PPENGINE on the global. index.html does not use it. */
const fs=require('fs'),path=require('path'),D=__dirname;
const FILES='p1.js text.js st.js sl.js tn.js cn.js pbk.js bh-head.js brain.js bh-tail.js lg-engine.js lg-drive.js hp.js dc.js gs.js op.js iq.js p2.js p3.js sprites.js ps.js pd.js pc.js ro.js ors.js df.js rob.js tl.js ds.js dm.js mo.js kn.js qs.js dfo.js eng.js pe.js penew.js rpf.js'.split(' ');
const rd=f=>fs.readFileSync(path.join(D,f),'utf8');
let out='/* PIXEL PIGSKIN ENGINE '+(/APP_VERSION="([^"]+)"/.exec(rd('p1.js'))||[])[1]+' (engine.js, written by build.sh / engb.js; refactor stage 5). The game engine with no page.\n   Files: '+FILES.join(' ')+'. PPENGINE: newGame, step, INP, G, S, on, bot, selfTest. */\n(function(root){\'use strict\';\n'+rd('engine-head.js');
for(const f of FILES){let t=rd(f);if(f==='p1.js')t=t.replace("(function(){\n'use strict';\n",'');out+='/* ===== '+f+' ===== */\n'+t+'\n'}
out+=rd('engine-api.js')+"})(typeof globalThis!=='undefined'?globalThis:this);\n";
fs.writeFileSync(path.join(D,'engine.js'),out);console.log('engine.js '+out.length);

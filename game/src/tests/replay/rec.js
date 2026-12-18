/* replay/rec.js (Gameplay, #257): HEADLESS RECORDING. Plays seeded engine games with the engine's own test bot (PPENGINE.bot) and writes one replay file a game.
   usage: [ENGINEJS=<engine.js>] node rec.js [games=1] [seed=1] [level=5] [outdir=.]   -> <outdir>/eng-s<seed>.json
   The bot harness (bot14.js) records too: REPLAY=<dir> on any bot14 run (see bot13.js). */
'use strict';
const fs=require('fs'),path=require('path');
const ENG=process.env.ENGINEJS||path.join(__dirname,'..','..','..','engine.js');   /* the repo's engine.js, from src/tests/replay */
const [,,N0,S0,L0,OUT0]=process.argv;const N=+N0||1,SEED=+S0||1,LV=+L0||5,OUT=OUT0||'.';
function load(seed){const src=fs.readFileSync(ENG,'utf8');const A='root.PPENGINE={';if(src.split(A).length!==2)throw new Error('engine export point not found');
 if(!/function rpfStart/.test(src))throw new Error('this engine.js has no replay recorder (rpf.js, v5.18+)');
 const t=src.replace(A,'root.__R={rpfStart,rpfStop,G:()=>G,S:()=>S};'+A);const M=Object.create(Math);let k=seed;M.random=()=>{k=(k*16807)%2147483647;return k/2147483647};
 const g={};new Function('Math','console','globalThis',t)(M,{log(){},warn(){},error(){}},g);return{E:g.PPENGINE,R:g.__R,rnd:()=>M.random()}}
function recGame(seed,lv){const {E,R,rnd}=load(1000+seed);E.newGame({opp:{name:'REC',id:'r',off:5,def:5,dsty:'bal',ci:3}});E.S().diff=lv;E.G().rs=7000+seed;
 R.rpfStart({src:'engine-bot seed '+seed});let n=0;while(E.G().mode!=='over'&&n++<300000){E.bot(rnd);E.step(.033)}return R.rpfStop()}
if(require.main===module){fs.mkdirSync(OUT,{recursive:true});for(let i=0;i<N;i++){const s=SEED+i,g=recGame(s,LV),f=path.join(OUT,'eng-s'+s+'.json'),j=JSON.stringify(g);fs.writeFileSync(f,j);
 console.log(f,g.plays.length+' plays',(j.length/1024).toFixed(0)+' KB','final '+g.end.me+'-'+g.end.op)}}
module.exports={load,recGame};

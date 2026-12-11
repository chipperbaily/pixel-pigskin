/* DRAW / DIVE / TOSS / JET measurement (v3.22): no input, seeded, N snaps per defense. usage: PP_INDEX=... node drawm.js [N] */
const make=require('./glenv.js');
const IDX=process.env.PP_INDEX||'/home/claude/pp/index.html',N=+process.argv[2]||12;
const DEFS=(process.env.DEFS||'c3,c2,c0,c1,bear,six,b1,pv,drop8,tite,gl62,okie1,c2d8,rat1').split(',');
const PLAYS=(process.env.PLAYS||'DRAW,DIVE,TOSS,JET SWEEP').split(',');
const E=make({index:IDX}),{pp,w}=E;pp.newFranchise('AUTOC',0);pp.S().dcall='KEEP';pp.S().dfx='advanced';pp.openExh();w.document.querySelector('[data-ex="go"]').click();
let g=0;while(pp.G().mode!=='presnap'&&g++<3000)pp.update(.2);
const seed=s=>{let k=s;w.Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296}};
const out={};
for(const pl of PLAYS){out[pl]={};for(const d of DEFS){let tot=0,fd=0,neg=0,n=0,t=[];for(let s=0;s<N;s++){const G=pp.G();seed(5000+s*13);pp.setDef(d);Object.assign(G,{los:30,down:1,fd:40,bd:0,clock:G.qLen*3,hold:false,play:null,mode:'presnap'});pp.setPresnap();
  const i=pp.S().plays.findIndex(p=>p.name===pl);pp.cdSet(i);pp.applyCall();const l0=G.los;pp.snap('pass');let k=0;let endX=null;
  const p=G.play;let lx=l0;while(G.mode==='live'&&k++<3000){pp.update(.02);if(p.runner&&G.mode==='live')lx=p.runner.x}
  const gain=Math.round(lx-l0);tot+=gain;n++;if(gain>=10)fd++;if(gain<0)neg++;}
 out[pl][d]=(tot/n).toFixed(1)+'/'+fd+'/'+neg}}
for(const pl of PLAYS)console.log(pl.padEnd(10),DEFS.map(d=>d+' '+out[pl][d]).join('  '));
process.exit(0)

// PRACTICE (#638, #639, v6.21): HOME > TRAINING ROOM > PRACTICE goes straight to the field; a rep, then the next one by itself; ? waits; a tap changes the defense; TUNE is only for practice; DONE comes back.
const q=x=>document.querySelector(x),t=x=>(q(x)||{textContent:''}).textContent.replace(/\s+/g,' ').trim(),tap=async s=>{const e=q(s);if(!e){ok(false,'no '+s);return}e.click();await W(150)},pre=async()=>{for(let i=0;i<400;i++){const G=pp.G();if(G&&G.trn&&G.mode==='presnap')return true;try{pp.update(.2)}catch(e){}await W(10)}return false};
const s0=pp.setGet('speed');pp.openHelp();await W(200);ok(/TRAINING ROOM/.test(t('.htp h1')),'the TRAINING ROOM');await tap('.htd [data-trn=open]');ok(await pre()&&!!q('#prcb .prt'),'straight to the field: '+t('#prcb .prw'));
const rep=async()=>{pp.INP.snap('pass');for(let i=0;i<600&&pp.G().mode==='live';i++){pp.update(.033);const G=pp.G();if(G.play&&G.play.phase==='back'&&G.play.t>1.1)try{pp.INP.throw(G.recs[0])}catch(e){}}};
await rep();ok(!!q('[data-prc=why]'),'the whistle: '+t('.prk'));for(let i=0;i<40&&pp.G().mode!=='presnap';i++)await W(60);ok(pp.G().mode==='presnap','the next rep by itself');
await rep();await tap('[data-prc=why]');await W(1400);ok(pp.G().mode==='trnw'&&t('.prwhy').length>25,'?: it waits. '+t('.prwhy').slice(0,60));await tap('[data-prc=next]');await pre();
const d0=t('.prd b');await tap('[data-prc=def][data-v="1"]');ok(t('.prd b')!==d0&&pp.G().mode==='presnap','one tap: '+d0+' > '+t('.prd b'));
await tap('.prt');await tap('[data-prc="t:speed"][data-v="1"]');ok(pp.setGet('speed')!==s0,'TUNE: game speed '+s0+' > '+pp.setGet('speed'));await tap('.prtune [data-prc=tune]');
await tap('#prcb .prx');ok(!pp.G()&&!!q('.htp')&&pp.setGet('speed')===s0,'DONE: the TRAINING ROOM, his own speed again');pp.TRN.tune={};

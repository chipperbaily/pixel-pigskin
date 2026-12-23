// CARD TEXT WRAPS (#336, v5.42): the line under a play card (call sheet, PLAYBOOK) and under a defense card (CALL YOUR DEFENSE on an iPad) wraps to 2 lines (3 on an iPad) before it is cut off with "...".
const toSnap=async()=>{for(let i=0;i<300;i++){const G=pp.G();if(G&&G.mode==='presnap'&&G.poss!=='op')return true;if(G&&G.mode==='kickoff')pp.kickDeep();await W(30)}return false};
const ipad=innerWidth>=900&&innerHeight>=600,want=ipad?'3':'2';
pp.xhQuick();await W(300);await toSnap();
pp.ofxSet('BASIC');pp.openCalls();await W(300);
const pl=[...document.querySelectorAll('#pcs .bkds')].filter(e=>e.offsetParent);
ok(pl.length>0&&pl.every(e=>getComputedStyle(e).webkitLineClamp===want&&getComputedStyle(e).whiteSpace==='normal'),'call sheet: '+pl.length+' play lines wrap up to '+want+' lines');
ok(pl.every(e=>e.scrollHeight<=e.clientHeight+1),'call sheet: no play line is cut off');
if(pp.closeCalls)pp.closeCalls();await W(200);
pp.dcAsk(null);await W(300);
const dl=[...document.querySelectorAll('#dcs .dch')].filter(e=>e.offsetParent);
if(ipad){ok(dl.length>0&&dl.every(e=>getComputedStyle(e).webkitLineClamp==='3'),'iPad defense cards: '+dl.length+' lines wrap up to 3 lines');ok(dl.every(e=>e.scrollHeight<=e.clientHeight+1),'iPad defense cards: no line cut off')}
else ok(dl.length>0,'defense cards shown: '+dl.length);

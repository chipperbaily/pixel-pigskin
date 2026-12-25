// CLASSIC's DOWN BOX (#405, for v5.58): it sits in the top bar, not over the field.
pp.styPick('casual');await W(200);pp.xhQuick();for(let i=0;i<300;i++){const g=pp.G();if(g&&g.mode==='kickoff')pp.kickDeep();if(g&&g.mode==='presnap'&&g.poss==='me'&&document.getElementById('dbox'))break;await W(40)}await W(300);
const g=document.getElementById('gh').getBoundingClientRect(),e=document.getElementById('dbox'),d=e.getBoundingClientRect();
ok(d.height>0&&d.top>=g.top-1&&d.bottom<=g.bottom+1,'CLASSIC: the DOWN BOX is inside the top bar ('+e.textContent.trim()+')');

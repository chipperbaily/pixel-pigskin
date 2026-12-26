// READ THE COVERAGE (#523, #562, v5.89): the new list of throw questions. The right receiver is not always the same one, every question is about a play in the book,
// and a throw round can be answered on the screen (the old list had WR1 right in 9 of 10).
if(!pp.S())pp.newFranchise('OF',0);if(!pp.S().plays){pp.startGame();for(let i=0;i<100&&!pp.S().plays;i++)await W(100)}
const QZ=pp.QZ,NM=['WR1','WR2','WR3','RB','TE'],book=new Set(pp.S().plays.map(p=>p.name));
for(const st of[1,2,3]){const n=QZ.round(st,0).of,h=[0,0,0,0,0];let t=0,off=[];
 for(let i=0;i<n;i++){const r=QZ.round(st,i);if(!r.throw)continue;t++;h[r.throw.slot]++;if(!book.has(r.throw.play))off.push(r.throw.play)}
 ok(t>=5&&Math.max(...h)<=t/2&&!off.length,'quiz step '+st+': '+t+' throw questions, right man '+NM.map((x,i)=>x+' '+h[i]).join(', ')+(off.length?'; NOT IN THE BOOK: '+off.join(', '):''))}
const r=(()=>{for(let i=0;i<60;i++){const q=QZ.round(1,i);if(q.throw)return q}})(),a=QZ.pickThrow(r,r.throw.slot),b=QZ.pickThrow(r,(r.throw.slot+1)%5);
ok(a.right&&!b.right,'the right man says "'+a.why.slice(0,60)+'", another says "'+b.why.slice(0,60)+'"');

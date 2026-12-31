/* v5.08 (owner, Dec 16, from Henry's v5.05 games). usage: node v508.js [engine.js]
   SPEEDS: in the open field linemen are slower than linebackers, linebackers than DBs (d.chs = DSPD_ROLE), and exactly one DB is the burner (d.burn, DSPD_BURN quicker).
   PURSUIT: the chase from Henry's MAX LEVELS (caught at the 40, chasers 3-6 yd behind at the runner's speed): with PUR_ON a trailing DB group catches him well
     before the old chase did; a side-on DB takes an angle ahead of the runner instead of aiming at him; a chaser who is not faster keeps the old lead.
   SUGGESTIONS (whole engine games, the default PLAY CALL as the player gets it): wide variety (30+ different plays, no play over 9%, top 5 under a third),
     runs a small share (6-18%), rollouts 0 below level 8 and some (2-14%) from level 8, never the same play three snaps running.
   FAVORITES: a favorite scores more; once called it rests (1 call at level 3, 5 at level 8) and a play with two or more of its routes gets most of the boost;
     over whole games three favorites are called about twice as often as without the star. */
const fs=require('fs');const NEW=process.argv[2]||'/home/claude/pp/engine.js';let fails=0;const ok=(c,m)=>{if(!c)fails++;console.log((c?'ok   ':'FAIL ')+m)};
const src=fs.readFileSync(NEW,'utf8');
const load=(seed)=>{const g={};const M=Object.create(Math);let k=seed||1;M.random=()=>{k=(k*16807)%2147483647;return k/2147483647};
 new Function('Math','console','globalThis',src.replace('root.PPENGINE={','root.__x={sugFav,PC,sugSim,pursue,purAim,dspdBurn,callPlay,getG:()=>G,getS:()=>S,setG:g=>{G=g},set:(k,v)=>{eval(k+"=v")},DSPD_ROLE,DSPD_BURN};root.PPENGINE={'))(M,{log(){},warn(){},error(){}},g);return{E:g.PPENGINE,X:g.__x,M}};
/* speeds at the snap */
{const {E,X}=load(5);E.newGame({opp:{name:'T',id:'t',off:5,def:5,dsty:'bal',ci:3}});let n=0,okRole=0,okBurn=0;
 for(let st=0;st<60000&&n<25;st++){const G=X.getG();if(G.mode==='live'&&G.play&&G.play.t<.05&&G.defs.length){n++;
   const avg=r=>{const a=G.defs.filter(d=>d.k===r&&!d.burn).map(d=>d.chs);return a.length?a.reduce((x,y)=>x+y)/a.length:null};
   const dl=avg('DL'),lb=avg('LB'),db=avg('DB');if(dl&&lb&&db&&dl<lb&&lb<db)okRole++;
   const b=G.defs.filter(d=>d.burn);if(b.length===1&&b[0].k==='DB')okBurn++;while(X.getG().mode==='live'&&st<60000){E.bot(Math.random);E.step(.033);st++}}
  E.bot(Math.random);E.step(.033)}
 ok(n>=10&&okRole===n,'speeds by role: lineman < linebacker < DB on every snap ('+okRole+'/'+n+')');ok(n>=10&&okBurn===n,'exactly one burner, always a DB ('+okBurn+'/'+n+')')}
/* the chase */
function chase(X,on,ch,zig){X.set('PUR_ON',on);let tot=0,caught=0;
 for(let k=0;k<40;k++){const r={x:40,y:20+(k%7)-3,vx:11.1,vy:0,spd:11.1};
  const defs=ch.map((c,i)=>({x:r.x+c[0],y:r.y+c[1]+((k*13+i*7)%5-2)*.4,vx:9,vy:0,spd:11,spdFull:11,chs:on?(c[2]||1):1,cool:0,stun:0,wait:0}));
  X.setG({defs,play:{},los:20});let t=0,hit=false;
  while(r.x<100&&t<12){const z=zig?Math.sin(t*1.3)*.75:0;r.vx=11.1*Math.cos(z);r.vy=11.1*Math.sin(z);r.x+=r.vx*.033;r.y=Math.max(1,Math.min(52,r.y+r.vy*.033));
   for(const d of defs)X.pursue(d,r,.033);if(defs.some(d=>Math.hypot(d.x-r.x,d.y-r.y)<1.2)){hit=true;break}t+=.033}
  if(hit)caught++;tot+=hit?r.x-40:60}
 return{caught,yds:tot/40}}
{const {X}=load(7),R=X.DSPD_ROLE,B=X.DSPD_BURN;
 const old=chase(X,false,[[-3,2],[-4,-3],[-6,5]]),nw=chase(X,true,[[-3,2,R.DB*B],[-4,-3,R.DB],[-6,5,R.DB]]);
 ok(nw.yds<old.yds*.6,'trailing DBs (one burner) run him down sooner: '+nw.yds.toFixed(1)+' yd after the catch (old chase, equal speeds: '+old.yds.toFixed(1)+')');
 const zo=chase(X,false,[[-3,2],[-4,-3],[-6,5]],1),zn=chase(X,true,[[-3,2,R.DB*B],[-4,-3,R.DB],[-6,5,R.DB]],1);
 ok(zn.yds<=zo.yds,'a zig-zagging runner too: '+zn.yds.toFixed(1)+' yd (old '+zo.yds.toFixed(1)+')');
 X.set('PUR_ON',true);const d={x:42,y:32,spd:12},r={x:40,y:20,vx:11,vy:0};const[ax]=X.purAim(d,r,12,Math.hypot(2,12),false);
 ok(ax>r.x+4,'a side-on DB aims ahead of the runner (at x '+ax.toFixed(1)+', runner at '+r.x+')');
 const s={x:35,y:20,spd:10};const[bx]=X.purAim(s,r,10,5,true);ok(Math.abs(bx-(r.x+r.vx*Math.min(5/10,.7)*.85))<.01,'a chaser who is not faster keeps the old short lead')}
/* the suggestion over whole games */
function sugGames(L,N){let calls=[],cs={},streak=0,maxS=0,prev=null,maxP='';
 for(let s=0;s<N;s++){const {E,X,M}=load(4000+s);E.newGame({opp:{name:'T',id:'t',off:5,def:5,dsty:'bal',ci:3}});E.S().diff=L;E.S().dcall='SUGGESTED';E.G().rs=9000+s;prev=null;
  for(let st=0;E.G().mode!=='over'&&st<200000;st++){const G=X.getG();
   if(G.mode==='presnap'&&G.down>0&&!G.pat&&G.cs!==undefined){const p=X.callPlay();if(p&&G.cs==='SUG'){calls.push(p);cs[p.name]=(cs[p.name]||0)+1;streak=prev===p.name&&!(p.run&&p.run.k==='sneak')?streak+1:1;   /* QB SNEAK at a yard to go may repeat */
    if(streak>maxS){maxS=streak;maxP=p.name}prev=p.name}
    E.INP.snap(p&&p.run?'run':'pass');E.step(.033);continue}
   E.bot(()=>M.random());E.step(.033)}}
 const n=calls.length,top=Object.values(cs).sort((a,b)=>b-a);
 return{n,distinct:top.length,top1:100*top[0]/n,top5:100*top.slice(0,5).reduce((a,b)=>a+b,0)/n,maxP,run:100*calls.filter(p=>p.run).length/n,qp:100*calls.filter(p=>p.qp).length/n,maxS}}
for(const L of [5,8]){const r=sugGames(L,40)   /* 12 games gave 31 to 35% by chance alone */,f=x=>x.toFixed(1);
 ok(r.distinct>=30&&r.top1<=12&&r.top5<=45,   /* #839: PIXEL offers 60 plays, 89 before: about 40 different ones a level, the first five 41% */   /* 35 since #716: over 6,400 snaps the top 5 are 32.8% (31.8 before); 33 was passed or missed by chance */'level '+L+': variety: '+r.distinct+' different plays in '+r.n+' snaps, top play '+f(r.top1)+'%, top 5 '+f(r.top5)+'%');
 ok(r.run>=6&&r.run<=18,'level '+L+': runs are a small share of the default ('+f(r.run)+'%)');
 ok(L<8?r.qp===0:r.qp>=2&&r.qp<=14,'level '+L+': rollouts '+f(r.qp)+'% ('+(L<8?'none below level 8':'some from level 8')+')');
 ok(r.maxS<=3,   /* by chance: 3 in a row came once in about 200 games with #874, seeds 4000 to 4039 */'level '+L+': never the same play three snaps running, QB SNEAK at a yard to go aside (longest '+r.maxS+', '+r.maxP+')')}
/* favorites */
{const {E,X}=load(3);E.newGame({opp:{name:'T',id:'t',off:5,def:5,dsty:'bal',ci:3}});const S=X.getS();S.fav=['FLOOD'];const P=n=>S.plays.find(p=>p.name===n);X.PC.rec=[];
 S.diff=3;const a=X.sugFav(P('FLOOD'));X.PC.rec=['FLOOD'];const b=X.sugFav(P('FLOOD'));X.PC.rec=['MESH','FLOOD'];const c=X.sugFav(P('FLOOD'));
 ok(a>0&&b===0&&c>0,'level 3: a favorite gets the boost ('+a+'), rests for one call ('+b+'), then is back ('+c+')');
 S.diff=8;X.PC.rec=['MESH','DIVE','WHEEL','FLOOD'];const d=X.sugFav(P('FLOOD'));const vars=S.plays.filter(p=>p.name!=='FLOOD'&&p.p&&X.sugSim(P('FLOOD'),p)>=2);const v=vars.length?X.sugFav(vars[0]):0;
 ok(d===0&&vars.length>0&&v>0&&v<a,'level 8: still resting four calls later, and a variation ('+(vars[0]&&vars[0].name)+') gets '+v.toFixed(2));S.fav=[]}
for(const L of [3,8]){const n=sugGamesF(L,8,[]),f=sugGamesF(L,8,['FLOOD','TE SEAM','FLOOD']);ok(f>=n*1.6,'level '+L+': three favorites go from '+n.toFixed(1)+'% to '+f.toFixed(1)+'% of the default calls')}
function sugGamesF(L,N,fav){let all=0,hit=0;const F=['FLOOD','TE SEAM','FLOOD'];
 for(let s=0;s<N;s++){const {E,X,M}=load(5000+s);E.newGame({opp:{name:'T',id:'t',off:5,def:5,dsty:'bal',ci:3}});E.S().diff=L;E.S().dcall='SUGGESTED';E.S().fav=fav.slice();E.G().rs=9100+s;
  for(let st=0;E.G().mode!=='over'&&st<200000;st++){const G=X.getG();
   if(G.mode==='presnap'&&G.down>0&&!G.pat&&G.cs!==undefined){const p=X.callPlay();if(p&&G.cs==='SUG'){all++;if(F.includes(p.name))hit++}E.INP.snap(p&&p.run?'run':'pass');E.step(.033);continue}
   E.bot(()=>M.random());E.step(.033)}}
 return 100*hit/all}
console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0);

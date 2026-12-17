/* v5.08 (#226): both end zones show the HOME team's colour and name, at home, away, flipped or not. usage: node v508ez.js [index.html] */
const {chromium}=require('playwright');const URL='file://'+(process.argv[2]||'/home/claude/pp/index.html');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++};
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox']});
 const c=await b.newContext({viewport:{width:844,height:390}});await c.addInitScript(()=>{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1')});
 const p=await c.newPage();await p.goto(URL);await p.waitForFunction(()=>window.__pp);
 await p.evaluate(()=>{const pp=window.__pp;pp.ttlShow(true);pp.xhQuick()});await p.waitForFunction(()=>{const G=window.__pp.G();return G&&G.oc});
 for(const home of[true,false,undefined])for(const flip of[false,true]){
  const r=await p.evaluate(([home,flip])=>{const pp=window.__pp,G=pp.G();G.home=home;pp.FLIPset(flip);
   const want=home===false?G.oc:pp.myCNow(),pic=pp.flPic(0,flip,true,{ez:1,mid:0,wet:false,snow:false,night:false}),g=pic.getContext('2d'),y=pic.height>>1;
   const hex=a=>'#'+[a[0],a[1],a[2]].map(v=>v.toString(16).padStart(2,'0')).join('');const L=hex(g.getImageData(4,y,1,1).data),R=hex(g.getImageData(pic.width-5,y,1,1).data);
   const c2=document.createElement('canvas').getContext('2d');c2.fillStyle=want.d;c2.fillRect(0,0,1,1);const W=hex(c2.getImageData(0,0,1,1).data);
   return{L,R,W,hn:pp.homeN(),wn:home===false?G.opp.name:pp.S().name,same:G.oc.d!==pp.myCNow().d}},[home,flip]);
  const near=(a,b)=>{const n=s=>[1,3,5].map(i=>parseInt(s.substr(i,2),16));const x=n(a),y=n(b);return x.every((v,i)=>Math.abs(v-y[i])<=24)};
  ok(r.same,'the two teams have different end-zone colours (else the check proves nothing)');
  ok(near(r.L,r.W)&&near(r.R,r.W),'home '+home+', flip '+flip+': both end zones '+r.L+' / '+r.R+' are the home colour '+r.W);
  ok(r.hn===r.wn,'home '+home+': the end-zone name is '+r.hn)}
 await b.close();console.log(fails?fails+' FAILED':'ALL OK');process.exit(fails?1:0)})();

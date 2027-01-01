/* v6.76, LEAGUE LOOP round 4: a friend who wasn't there between the final and the new season still gets his title, and the credits of every season he missed. PP_DIR = the src folder. covers 'lk.js' */
const H=require('./lk/lkh.js');const{check,summary}=H;
(async()=>{
 const spec={k:'CUSTOM',teams:8,conferences:1,divisions:1,games:6,playoff:4},mk=async()=>{const w=await H.newWorld(),cm=await H.commissioner(w,'AWAY',4242,{newLayout:true,spec});return{w,cm}};
 const toEnd=async cm=>{for(let g=0;g<30;g++){const L=await cm.build();if(cm.C.STD.nextGames(L).kind==='done')return L;await cm.adv('sim')}};
 const a=await mk();const ch=[];for(let y=0;y<3;y++){const L=await toEnd(a.cm);ch.push(L.po.ch);await a.cm.off()}
 console.log('champions of seasons 1 to 3: '+ch);
 for(const away of[0,1,2]){const b=await mk(),f=await H.friend(b.w,'f'+away),me=ch[0];await f.join(b.cm.code,me,'FRIEND');const S=()=>f.S(),c0=S().credits;
  await toEnd(b.cm);if(!away)await f.pp.lnPull({force:true});
  const one=away===2?2:1;for(let i=0;i<one;i++){if(i)await toEnd(b.cm);await b.cm.off()}
  await f.pp.lnPull({force:true});const t=ch.slice(0,one).filter(x=>x===me).length;
  const n=['opened the game after the final','came back in the new season','came back two seasons later'][away];
  check(n+': '+t+' title(s) counted',S().champs===t,S().champs);
  check(n+': credits +'+(4*t+3*one),S().credits-c0===4*t+3*one,S().credits-c0);
  await f.pp.lnPull({force:true});check(n+': a second look gives nothing twice',S().champs===t&&S().credits-c0===4*t+3*one,S().champs+' '+(S().credits-c0));
  check(n+': the hub shows season '+(one+1),S().season===one+1&&!S().over,S().season+' '+S().over)}
 const ok=summary('v676lg');process.exit(ok?0:1)})();

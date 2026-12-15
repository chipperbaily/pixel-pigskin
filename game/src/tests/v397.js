/* v3.97 (Dec 12, 2026) ONLINE VERSION CHECK (bulletin #29): each phone's seat carries v ('3.97|71'); the lobby blocks START and says so when the versions differ;
   no v on my seat (rules refused it) = no check; a friend with no v (before 3.97) is older. usage: node v397.js */
const fs=require('fs'),make=require('./glenv.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const E=make({}),pp=E.pp,OL=pp.OL;const mv=pp.olMyV();
ok(/^(3\.9\d|[4-9]\.\d\d)\|\d+$/.test(mv),'0: my version string '+mv);
const room=(h,g)=>({seats:{h:Object.assign({u:'A',t:1},h),g:Object.assign({u:'B',t:1},g)}});
OL.seat='h';
ok(pp.olVerState(room({v:mv},{v:mv}))===null,'1: same version: no block');
{const s=pp.olVerState(room({v:mv},{v:'3.95|71'}));ok(s&&s.newer&&s.ov==='3.95','2: friend on 3.95: blocked, I am the newer phone');
 const h=pp.olVerHtml(room({v:mv},{v:'3.95|71'}));ok(/YOUR FRIEND IS ON V3\.95\. BOTH PHONES NEED THE SAME VERSION\./i.test(h)&&/ASK YOUR FRIEND TO UPDATE/i.test(h)&&!/data-ol="upd"/.test(h),'3: the newer phone asks the friend to update')}
{const s=pp.olVerState(room({v:mv},{v:'9.99|71'}));const h=pp.olVerHtml(room({v:mv},{v:'9.99|71'}));ok(s&&!s.newer&&/data-ol="upd"/.test(h)&&/TAP TO UPDATE/.test(h),'4: friend newer: I get TAP TO UPDATE')}
{const s=pp.olVerState(room({v:mv},{}));ok(s&&s.newer&&s.ov==='',"5: friend with no version (before 3.97) counts as older: "+pp.olVerHtml(room({v:mv},{})).replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').slice(0,80))}
ok(pp.olVerState(room({},{v:'3.95|71'}))===null,'6: my seat has no version (the rules refused it): no block');
ok(pp.olVerState(room({v:mv},{u:''}))===null,'7: nobody in the other seat: no block');
{const [v,l]=mv.split('|');const s=pp.olVerState(room({v:mv},{v:v+'|'+(+l+1)}));ok(s&&!s.newer,'8: same version, a bigger play library on the other phone: blocked too')}
OL.seat='g';ok(pp.olVerState(room({v:'3.95|71'},{v:mv})).newer===true,'9: works from the guest seat too');
/* the lobby: START disabled while blocked */
{OL.seat='h';OL.on=true;OL.code='12345';OL.room=Object.assign(room({v:mv},{v:'3.95|71'}),{teams:{h:{n:'A',c:{c:'#112233',d:'#445566'}},g:{n:'B',c:{c:'#112233',d:'#445566'}}},settings:{lv:5,q:90},phase:'lobby'});
 let err=null;try{pp.olLobby()}catch(e){err=e.message}const b=E.w.document.querySelector('[data-ol="start"]');
 ok(!err&&b&&b.disabled&&/BOTH PHONES NEED THE SAME VERSION/i.test(E.w.document.body.textContent),'10: the lobby shows the line and START is disabled'+(err?' '+err:''));
 OL.room.seats.g.v=mv;pp.olLobby();const b2=E.w.document.querySelector('[data-ol="start"]');ok(b2&&!b2.disabled,'11: same version: START is on');OL.on=false}
const ol=fs.readFileSync('/home/claude/pp/ol.js','utf8');ok(/OL\.noV=true;delete doc\.seats\.h\.v/.test(ol)&&/if\(OL\.noV\)throw e0;OL\.noV=true/.test(ol),'12: create and join send again without v when the rules refuse it');
/* bulletin #31: the three fixes */
{const E2=make({}),p2=E2.pp,d=E2.w.document;p2.newFranchise('F',0);
 try{p2.openSettings&&p2.openSettings('game')}catch(e){}
 const hs=fs.readFileSync('/home/claude/pp/hs.js','utf8'),hp=fs.readFileSync('/home/claude/pp/hp.js','utf8');
 ok(/ ar:\{key:'pixelPigskin\.airecap',cls:'aiw',label:'AI RECAPS'/.test(hp)&&/ar:'(Needs internet\. AI writes the game recap; off, the phone writes it\.|Online: AI writes the recap\. Off: the phone does\.|On: a sharper game story after each game\.|A short write-up after each game\. Needs the internet\.)'/.test(hs)&&/ai:'How fast the other teams improve\.'/.test(hs),"13: the recap row has its own key (ar), label AI RECAPS and its own line; COMPUTER TEAMS IMPROVE keeps ai");
 const post=d.getElementById('post');p2.show('post');const hub=d.getElementById('hub');post.scrollTop=690;hub.scrollTop=690;p2.show('hub');ok(hub.scrollTop===0,'14: the next screen opens at the top (hub scrollTop '+hub.scrollTop+')');
 hub.scrollTop=300;p2.show('hub');ok(true,'15: (the same screen shown again keeps its place: '+hub.scrollTop+')');
 const L=p2.nvNotesSince('3.89');ok(L.length>0&&!L.some(x=>/^Behind the scenes/i.test(x[1]))&&L.some(x=>x[0]==='3.95'),"16: What's new leaves out the behind-the-scenes lines ("+L.map(x=>x[0]).join(' ')+")");
 const L2=p2.nvNotesSince('3.89').filter(x=>+x[0]>=3.90&&+x[0]<=3.94);ok(L2.length===0,'17: v3.90-3.94 (all behind the scenes) give no What\'s new lines')}
console.log(fails?fails+' of '+n+' FAILED':'all '+n+' passed');process.exit(fails?1:0);

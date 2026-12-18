// RANK PROTECTION (v5.23 #263): a rank-up gives one shield; the first loss after it is held at the new rank's floor.
localStorage.setItem('pixelPigskin.ranked',JSON.stringify({v:1,r:390,g:9,hist:[]}));pp.RKD.st=null;
const a=pp.rkApply(28,0);const st=pp.rkLoad();ok(a.up&&st.sh===3,'a win from 390 ranks up to GOLD with a shield (r '+st.r+', shield '+st.sh+')');
pp.rkOpen();await W(200);ok(/RANK PROTECTED/.test(document.querySelector('#rk').innerText),'RANKED shows RANK PROTECTED');
st.r=405;const b=pp.rkApply(0,24);ok(b.prot&&pp.rkLoad().r===400&&pp.rkLoad().sh===null,'the first loss is held at 400 and the shield is used ('+pp.rkLoad().r+')');
const c=pp.rkApply(0,24);ok(pp.rkLoad().r<400,'the next loss drops below 400 ('+pp.rkLoad().r+')');

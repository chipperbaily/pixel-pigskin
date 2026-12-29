/* ----- installable web app (PWA). Everything here is skipped unless the page is served from chipperbaily.github.io ----- */
const PWA_ON=location.hostname==='chipperbaily.github.io',PWA_KEY='pixelPigskin.iosTipDismissed';
let pwaEv=null;
const pwaStandalone=()=>{try{return navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches}catch(e){return false}};
const pwaIOS=()=>{try{return/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)}catch(e){return false}};
/* v6.39 (#697): a computer (no phone or tablet): other words, no home screen */
const pwaPC=()=>{try{return!pwaIOS()&&!/Android|Mobile/i.test(navigator.userAgent)&&matchMedia('(pointer:fine)').matches}catch(e){return false}};
const pwaDismissed=()=>{try{return localStorage.getItem(PWA_KEY)==='1'}catch(e){return false}};
function pwaUI(){
 const el=$('mpwa');if(!el)return;
 if(!PWA_ON||pwaStandalone()){el.innerHTML='';return}
 if(pwaEv)el.innerHTML='<button class="btn xs" data-pwa="install">INSTALL</button>';
 else if(pwaIOS()&&!pwaDismissed())el.innerHTML='<span class="sm">To install: tap Share, then Add to Home Screen.</span><button class="btn xs alt" data-pwa="close">X</button>';
 else el.innerHTML=''}
if(PWA_ON){
 addEventListener('beforeinstallprompt',e=>{e.preventDefault();pwaEv=e;pwaUI()});
 addEventListener('appinstalled',()=>{pwaEv=null;pwaUI()});
 if('serviceWorker'in navigator)addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{})});
 document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-pwa]');if(!b)return;
  if(b.dataset.pwa==='close'){try{localStorage.setItem(PWA_KEY,'1')}catch(x){/*fine: storage*/}pwaUI()}
  else if(b.dataset.pwa==='install'&&pwaEv){const ev=pwaEv;pwaEv=null;pwaUI();try{ev.prompt()}catch(x){quiet('pw:on click',x)}}})}

/* v3.95 (Dec 12, 2026): AI recaps on. ai.js has the public reCAPTCHA Enterprise site key and uses ReCaptchaEnterpriseProvider; the writer is asked only on chipperbaily.github.io (stable and beta); elsewhere the template stays. usage: node v395.js */
const fs=require('fs'),make=require('./glenv.js');let fails=0,n=0;const ok=(c,m)=>{n++;if(!c){fails++;console.log('FAIL '+m)}else console.log('ok   '+m)};
const ai=fs.readFileSync('/home/claude/pp/ai.js','utf8'),src=fs.readFileSync('/home/claude/pp/index.html','utf8');
ok(/APP_VERSION="(?:3\.9[5-9]|[4-9]\.\d\d)"/.test(src)&&/AI_RECAPTCHA_KEY='6LdT80UuAAAAAMbEmH4rohVPVa-f6oks0PNF545D'/.test(ai),'0: version 3.95+, the site key from bulletin #21');
ok(/ReCaptchaEnterpriseProvider/.test(ai)&&!/new C\.ReCaptchaV3Provider/.test(ai)&&!/private_key|secret/i.test(ai.replace(/\/\*[\s\S]*?\*\//g,'')),'1: the Enterprise provider, no secret');
(async()=>{
 {const E=make({});const r=await E.pp.aiAsk({me:'A',score:[1,0]});ok(r===null&&!E.w.localStorage.getItem('pixelPigskin.aiday'),'2: on another site (a test page) the writer is not asked and the day count is untouched')}
 {const E=make({url:'https://chipperbaily.github.io/pixel-pigskin/'});let called=0;E.pp.AI.test=async()=>{called++;return 'A WIN 1-0\nA won 1-0 tonight in a close one at home.'};const r=await E.pp.aiAsk({me:'A',score:[1,0]});ok(r&&called===1,'3: on the game\'s site the writer is asked (stubbed here)')}
 console.log(fails?fails+' of '+n+' FAILED':'all '+n+' passed');process.exit(fails?1:0)})();

/* v5.75 (#446, #447, #449) PACKS CHECK: for changing a content pack without a Build job. text (#448): every key is one the game asks for, plain text only. usage: node packs-check.js [name] [packs dir]   (default: every pack in ..\..\packs, i.e. D:\Pigskin\packs)
   Seconds, no browser. Runs the game's own checks (src\packs.js) on packs\<name>\current.json: anything the game would leave out is a FAIL here. cosmetics: every item of the game's own is still named,
   pictures are whole. daily: every listed day is made the way the game makes it and played by the engine's bot from its situation. presets: the three built-in sets are there, no name too long.
   How to change a pack: claude/pixel-pigskin-packs-how-to.md. */
const fs=require('fs'),path=require('path'),SRC=path.join(__dirname,'..');let fails=0;const ok=(c,m)=>{console.log((c?'ok   ':'FAIL ')+m);if(!c)fails++;return c};
const names=['cosmetics','daily','presets','text'],A=process.argv.slice(2),only=A.find(x=>names.includes(x)),dirA=A.find(x=>!names.includes(x));
const DIR=path.resolve(dirA||[path.join(SRC,'packs'),path.join(SRC,'..','packs')].find(d=>fs.existsSync(d))||path.join(SRC,'..','packs')),rd=f=>fs.readFileSync(path.join(SRC,f),'utf8');
const P=new Function(rd('packs.js')+'\nreturn{cosCheck,dlCheck,lgpCheck}')(),X=new Function(rd('text.js').replace(/^try\{.*$/gm,'')+'\nreturn{txtCheck,TXB}')();
/* the game's own cosmetics, from rt.js */
const rt=rd('rt.js'),cut=(s,a,b)=>{const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0)throw new Error('packs-check: '+a+' not found');return s.slice(i,j)};
const B=new Function(cut(rt,'const RT_TIER=','\nRT_PIC=')+'\nreturn RT_BASE')();
for(const n of only?[only]:names){const f=path.join(DIR,n,'current.json');console.log('--- '+n);let t,o;try{t=fs.readFileSync(f,'utf8');o=JSON.parse(t)}catch(e){ok(false,n+'/current.json: '+e.message);continue}
 ok(t.length<=300000,'size '+(t.length/1024).toFixed(1)+' KB (up to 293)');
 const r=(n==='cosmetics'?P.cosCheck(o,B):n==='daily'?P.dlCheck(o):n==='text'?X.txtCheck(o,X.TXB):P.lgpCheck(o));ok(r.ok,'the game can read it');for(const b of r.bad)ok(false,'left out: '+b);if(!r.ok)continue;
 if(n==='cosmetics'){for(const k of['logos','mid','ez','badge']){const miss=B[k].filter(x=>!(o[k]||[]).some(e=>e.id===x[0])).map(x=>x[0]);ok(!miss.length,`${k}: ${r[k].length} (${r[k].length-B[k].length} new)`+(miss.length?', not in the file: '+miss.join(', '):''));ok(new Set(r[k].map(x=>x[1])).size===r[k].length,k+': no name twice')}
  for(const m of r.mid.slice(B.mid.length)){const st=[];let bad=false;for(const q of m[3].matchAll(/<(\/?)([a-zA-Z]+)[^>]*?(\/?)>/g)){if(q[3])continue;if(q[1]){if(st.pop()!==q[2])bad=true}else st.push(q[2])}ok(!bad&&!st.length,'midfield '+m[0]+': the tags close')}}
 if(n==='daily'){const D=Object.keys(r.days).sort(),raw=(t.match(/"20\d{6}"\s*:/g)||[]).length;ok(raw===Object.keys(o.days).length,D.length+' days, none twice');
  if(D.length){const dl=rd('dl.js'),rk=rd('rkc.js'),M=new Function('window',cut(rk,'const RK_RIVALS=',';')+';'+cut(dl,"const DL_T=",'const DL={')+cut(dl,'function dlRng','/* the phone\'s record')+'\nreturn{make:dlMake,set:d=>{DL_PK.days=d}}')({});M.set(r.days);
   const E=rd(fs.existsSync(path.join(SRC,'engine.js'))?'engine.js':'../engine.js').replace('root.PPENGINE={','root.__SIT={norm:sitNorm,apply:sitApply};root.PPENGINE={');new Function(E).call(globalThis);const PE=globalThis.PPENGINE,S=globalThis.__SIT;
   for(const d of D){const c=M.make(+d);let why='';try{const f=S.norm(c.sit,90);for(const k of['q','t','me','op','at','down','togo'])if(JSON.stringify(f[k])!==JSON.stringify(c.sit[k]))why+=k+' '+c.sit[k]+' becomes '+f[k]+'; ';
     PE.newGame({});let g=PE.G();g.qLen=90;S.apply(g,f);PE.hooks.formation();let k=0;while(PE.G()&&PE.G().mode!=='over'&&k++<20000){PE.bot(Math.random);PE.step(.033);g=PE.G();if(!isFinite(g.los)||!isFinite(g.clock)||g.clock<-1){why+='the game broke; ';break}}if(k<20)why+='nothing was played; '}catch(e){why+=e.message}
    ok(!why,`${d} ${c.name}: ${c.sit.me}-${c.sit.op}, ${c.sit.t} s, ${c.sit.at<=50?'own '+c.sit.at:'their '+(100-c.sit.at)}, ${c.sit.to.me} timeouts, ${c.riv} ${c.lv}${c.tw?', '+c.tw:''}. ${c.goal}`+(why?' -> '+why:''))}}}
 if(n==='text'){const K=Object.keys(X.TXB),own=K.filter(k=>!(k in r.text)),ch=K.filter(k=>k in r.text&&r.text[k]!==X.TXB[k]);ok(true,`${K.length} texts in the game; the pack has ${Object.keys(r.text).length}, ${ch.length} changed`+(ch.length?': '+ch.join(', '):'')+(own.length?'; the game\'s own words for '+own.join(', '):''));
  /* v6.38 (#695): a copy of the game's own words hides every later change of them in the game (HOW TO PLAY kept the old BULLET line that way) */
  const same=K.filter(k=>k in r.text&&r.text[k]===X.TXB[k]);ok(!same.length,'the pack holds only words it changes'+(same.length?': the same as the game\'s own, take them out: '+same.join(', '):''));
  const used=fs.readdirSync(SRC).filter(f=>f.endsWith('.js')&&f!=='engine.js'&&f!=='text.js').map(rd).join('\n'),lost=K.filter(k=>!/^tut\./.test(k)).filter(k=>!used.includes(k)&&!/^(how|rank)\./.test(k)||/^rank\./.test(k)&&!used.includes("'"+k.slice(5)+"'")||/^how\./.test(k)&&!used.includes("'"+k.slice(4)+"'")&&!used.includes(k));ok(!lost.length,'every text is shown somewhere'+(lost.length?': not '+lost.join(', '):''));
  for(const v in r.news)ok(true,'What\'s new '+v+': '+r.news[v].join(' '))}
 if(n==='presets')for(const k of['NFL','COL','SIFA'])ok(!!r.sets[k],k+(r.sets[k]?': '+r.sets[k].names.length+' teams':' is not in the file (the game uses its own)'))}
console.log(fails?'FAILED '+fails:'ALL OK');process.exit(fails?1:0);

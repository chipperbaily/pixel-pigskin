/* v4.62 (#142) CRASH BREADCRUMBS. Screen side only (not in engine.js). The last 20 engine events, each with the moment it happened in the game
   (mode, quarter clock, down, ball spot, score), so a friend's bug can be replayed from the problem report. When an error happens the 20 events
   before it are kept with it (CRUMB.err), so the report shows what led up to the error even if play went on. Nothing is stored on the phone. */
const CRUMB={l:[],err:null,errMsg:'',t0:Date.now()};
function crumbNow(ev,d){try{const g=typeof G!=='undefined'&&G?G:null;
 const at=g?[g.mode||'-',g.clock!=null?Math.round(g.clock):'-',g.down||'-',g.los!=null?Math.round(g.los):'-',(g.me|0)+'-'+(g.op|0)].join(' '):'no game';
 let x='';if(d&&typeof d==='object'){for(const k of['type','kind','k','yds','who','res','why'])if(d[k]!=null&&typeof d[k]!=='object'){x+=' '+k+'='+String(d[k]).slice(0,16);if(x.length>40)break}}
 else if(d!=null)x=' '+String(d).slice(0,24);
 CRUMB.l.push(Math.round((Date.now()-CRUMB.t0)/1000)+'s '+ev+x+' ['+at+']');while(CRUMB.l.length>20)CRUMB.l.shift()}catch(e){}}
try{const emit0=engEmit;engEmit=function(ev,d){crumbNow(ev,d);return emit0(ev,d)}}catch(e){}
try{addEventListener('error',e=>{try{CRUMB.err=CRUMB.l.slice();CRUMB.errMsg=String(e&&e.message||'').slice(0,80)}catch(x){}})}catch(e){}
const crumbClean=t=>{t=String(t==null?'':t);try{t=rpScrub(t)}catch(e){}return t.replace(/(?:[A-HJKMNP-Z2-9]{4}-){3}[A-HJKMNP-Z2-9]{4}/gi,'[CODE]').replace(/[a-z][a-z0-9+.\-]*:\/\/\S*/gi,'')};   /* no recovery code or address ever reaches the report (same rule as errPush) */
/* v5.90 (#528) SWALLOWED ERRORS. quiet('file:function',error) stands where an empty catch was (quietmod.js puts it there): the failure is counted by label and its first time joins the trail above. Never shows anything,
   never throws. The counts go to the totals since the last report (pda.js usgFlush: by version, then label), into the REPORT and, with HELP IMPROVE THE GAME on, up with the usual data. */
var QT;   /* var: the first failures can come before this file has run */
function quiet(lb,e){try{const q=QT||(QT={n:{},m:{}}),k=(q.n[lb]||0)+1;q.n[lb]=k;if(!q.m[lb]){q.m[lb]=String(e&&(e.message||e.code)||e||'?').slice(0,60);try{crumbNow('QUIET '+lb,q.m[lb])}catch(x){}}}catch(x){}}
function quietAdd(o){const q=QT&&QT.n;if(!q||!Object.keys(q).length)return o.qt||{};const all=o.qt||(o.qt={}),v=String(APP_VERSION),a=all[v]||(all[v]={});for(const k in q)a[k]=(a[k]||0)+q[k];
 const ks=Object.keys(a).sort((x,y)=>a[y]-a[x]);for(const k of ks.slice(60))delete a[k];const vs=Object.keys(all);while(vs.length>3)delete all[vs.shift()];return all}
function quietReport(o){const all=quietAdd(o),L=[],g={};for(const v in all){const a=all[v],ks=Object.keys(a).sort((x,y)=>a[y]-a[x]);g[v]={};ks.slice(0,40).forEach(k=>g[v][k]=a[k]);
  ks.slice(0,12).forEach(k=>L.push(' '+a[k]+'x '+k+' V'+v+(QT&&QT.m[k]?' ('+crumbClean(QT.m[k])+')':'')))}
 L.unshift('QUIET ERRORS SINCE THE LAST REPORT: '+(L.length?'':'NONE'));if(L.length>1)L.push('QUIET '+JSON.stringify({v:1,n:g}));return L}
function crumbLines(){const L=[];
 L.push('LAST EVENTS (OLDEST FIRST, [MODE CLOCK DOWN SPOT SCORE]): '+(CRUMB.l.length?'':'NONE'));CRUMB.l.forEach(s=>L.push(' '+crumbClean(s)));
 if(CRUMB.err){L.push('EVENTS BEFORE THE LAST ERROR ('+(crumbClean(CRUMB.errMsg)||'?')+'): '+(CRUMB.err.length?'':'NONE'));CRUMB.err.forEach(s=>L.push(' '+crumbClean(s)))}
 return L}
function crumbSettings(){const o=[];for(const id of['style','speed','kicks','autoup','timeouts','coach','calltab','defcall','pres','sound','upright','rot','theme']){try{const v=setGet(id);if(v!==undefined)o.push(id+'='+(typeof v==='object'?JSON.stringify(v):v))}catch(e){}}return o.join(', ')||'(NONE)'}
queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{quiet,qt:()=>QT,quietReport,buildReport,CRUMB,crumbLines,crumbSettings})}catch(e){}});

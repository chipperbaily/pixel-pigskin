/* page-side contrast scan: every visible element with its own text; colors from getComputedStyle; background = the first opaque ancestor background (alpha blended) */
(function(root,minR){
 const P=s=>{const m=s.match(/rgba?\(([^)]+)\)/);if(!m)return null;const a=m[1].split(/[ ,\/]+/).filter(Boolean).map(Number);return[a[0],a[1],a[2],a.length>3?a[3]:1]};
 const lum=c=>{const f=v=>{v/=255;return v<=.04045?v/12.92:Math.pow((v+.055)/1.055,2.4)};return .2126*f(c[0])+.7152*f(c[1])+.0722*f(c[2])};
 const blend=(t,b)=>[0,1,2].map(i=>t[i]*t[3]+b[i]*(1-t[3])).concat(1);
 function bgOf(el){const st=[];let e=el,img=false;while(e&&e.nodeType===1){const cs=getComputedStyle(e);const c=P(cs.backgroundColor);if(cs.backgroundImage&&cs.backgroundImage!=='none'&&!/conic-gradient|repeating/.test(cs.backgroundImage))img=true;if(c&&c[3]>0){st.push(c);if(c[3]>=1)break}e=e.parentElement}
  let b=[255,255,255,1];for(let i=st.length-1;i>=0;i--)b=blend(st[i],b);return{b,img}}
 const out=[];const all=(root||document).querySelectorAll('*');
 for(const el of all){const own=[...el.childNodes].some(n=>n.nodeType===3&&n.textContent.trim().length>0);if(!own)continue;
  const r=el.getBoundingClientRect();if(r.width<1||r.height<1)continue;const cs=getComputedStyle(el);if(cs.visibility==='hidden'||+cs.opacity===0)continue;
  let p=el,hid=false;while(p){const c=getComputedStyle(p);if(c.display==='none'||+c.opacity===0||p.hidden){hid=true;break}p=p.parentElement}if(hid)continue;
  if(el.closest('[disabled],[aria-disabled="true"],input,textarea,select,canvas,svg'))continue;
  const fg=P(cs.color);if(!fg)continue;const{b,img}=bgOf(el);if(img)continue;const f=blend(fg,b);
  const L1=lum(f),L2=lum(b),ratio=(Math.max(L1,L2)+.05)/(Math.min(L1,L2)+.05);const px=parseFloat(cs.fontSize),bold=+cs.fontWeight>=700;
  const need=minR||((px>=24||(px>=18.66&&bold))?3:4.5);
  if(ratio<need-0.005)out.push({t:el.textContent.trim().slice(0,40),cls:(el.id?'#'+el.id+' ':'')+String(el.className).slice(0,40),fg:cs.color,bg:'rgb('+b.slice(0,3).map(Math.round).join(',')+')',r:+ratio.toFixed(2),px})}
 return out})

/* v6.18 (#633) MIDFIELD ON GRIDIRON'S FIELD, 3D and SPRITES (Art: emblem-3d). The season emblem in RANKED, or a league team's own, goes to the view's midfield(); everything else the view draws itself from opts.field.
   N3M.fld()   for the view: {logo, letter, ez, mid} of the HOME team. logo a RT_LOGOS id or '' (the wing), letter its name's first, ez 0-6 (6 = None, #661; a view before 1.81 shows Stripes for it), mid 'emblem' | 'logo' (the default) | the player's own choice: none, panther, monogram, star, shield (RT_IDS.mid). Packs before #631 don't read it. big (#778) = BGF.big(): {k, t} or null, the logos on the 25s
   N3M.mid(v)  hands the picture to a view that is ready, or null. It is made once per season and rank, while the loading box is up. Art not here yet: the logo in this game, the emblem from the next one on
   seaMid (sea.js) and flMidGet (hp.js, rt.js, mte.js) decide, as in PIXEL; PIXEL's painted emblem is seaPic and stays as it is */
const N3M=(()=>{
const PIC={};
/* a white line, the rank's color, then the art soft on the grass, so players stand out. im = the emblem's picture, col = the rank's color; 640 x 360 */
function emblemOnGrass(im,col){
 const W=640,H=360,mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return c},full=mk();full.getContext('2d').drawImage(im,W*.05,H*.05,W*.9,H*.9);
 const wide=(col,r)=>{const c=mk(),q=c.getContext('2d');for(let a=0;a<36;a++)q.drawImage(full,Math.cos(a*Math.PI/18)*r,Math.sin(a*Math.PI/18)*r);if(r>6)for(let a=0;a<18;a++)q.drawImage(full,Math.cos(a*Math.PI/9)*r*.5,Math.sin(a*Math.PI/9)*r*.5);q.drawImage(full,0,0);
  const d=q.getImageData(0,0,W,H),n=parseInt(col.slice(1),16);for(let i=0;i<d.data.length;i+=4){d.data[i+3]=d.data[i+3]>90?255:0;d.data[i]=n>>16;d.data[i+1]=n>>8&255;d.data[i+2]=n&255}q.putImageData(d,0,0);return c};
 const inn=wide('#ffffff',2.5),edge=mk(),e=edge.getContext('2d');e.drawImage(wide('#ffffff',15),0,0);e.drawImage(wide(col,11.5),0,0);e.globalCompositeOperation='destination-out';e.drawImage(inn,0,0);
 const out=mk(),z=out.getContext('2d');z.globalAlpha=.9;z.drawImage(edge,0,0);z.globalAlpha=.2;z.drawImage(inn,0,0);z.globalAlpha=.3;z.drawImage(full,0,0);return out}
const n3Emb=()=>{try{return SEAX.seaMid()}catch(e){return null}};
/* the picture of [season, rank], a promise of a canvas or null */
function n3EmbPic(m){const k=m.join('.');return PIC[k]||(PIC[k]=new Promise(done=>{const im=new Image();im.onload=()=>{try{done(emblemOnGrass(im,RK_RANKS[m[1]][1]))}catch(e){quiet('n3m:n3EmbPic',e);done(null)}};im.onerror=()=>done(null);
 im.src=SEAX.seaSrc(SEAX.seaSvg(m[0],m[1],'0 0 320 180',640,360).replace(/<path d="M160 90 L[^>]*opacity[^>]*>/g,'').replace(/<path d="M[0-9.]+ [0-9.]+ A[^>]*stroke-width="5".>/g,''))}).then(c=>{if(!c)delete PIC[k];return c}))}   /* without the sunburst and the rainbow (teamart.js crest) */
function fld(){try{const away=homeAway(),h=(uniOf(away?'opp':'me')||{}).helmet||{},T=n3Teams(),nm=String((away?T.def:T.off).nm),m=n3Emb(),em=!!m&&seaHas(m[0]);N3.em=em?m:null;if(em)n3EmbPic(m);
  let md='logo';if(em)md='emblem';else if((G.rk?!rtGet().em:(q=>q&&!q.f.em)(MTE.lgField()))){const i=flMidGet();md=RTX.RT_IDS.mid[i]||'logo'}
  return{logo:h.art||'',letter:nm.replace(/[^A-Z0-9]/g,'')[0]||'M',ez:flEzGet(),mid:md,big:BGF.big()}}catch(e){quiet('n3m:fld',e);return undefined}}
function give(v){const m=N3.em;if(typeof v.midfield!=='function')return;if(!m){v.midfield(null);return}n3EmbPic(m).then(c=>{if(N3.v===v&&N3.em===m)try{v.midfield(c?{img:c,w:27,h:15.2}:null)}catch(e){quiet('n3m:mid',e)}})}
return{fld,mid:give}})();

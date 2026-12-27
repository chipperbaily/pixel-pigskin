/* ----- v4.18 (Gameplay job #66) DOUBLE MOVES: the BITE (Bots, Dec 12; claude/pixel-pigskin-prompt-double-moves.md, prototype D:\PigskinBots\np\dbl2.js / dbl3.js). Logic only.
   The routes (pd.js routePath): sluggo (slant fake, then up), stgo (stutter-go: hitch fake, then up), outup (out fake, then up). Elsewhere they count as a go of depth d.
   THE BITE: when a receiver on one of them reaches path index 2 (the end of the fake), each MAN defender on him (G.cover) within BITE_R yd rolls once (G.rs, stored on the play):
   with BITE_P[level] x BITE_RT[route] (x BITE_CH for the cheating corner G.chD) + the setup bonus (BITE_SET for each of the last 10 calls that ran the fake's route with that same
   outside receiver, at most BITE_SETCAP) he drives at full speed for BITE_T s toward a point 3 yd past the fake's end in the fake's direction; then man rules resume.
   Zone defenders don't bite (Bots: it changed almost nothing). DM_ON=false: no bites (the routes still draw and play as plain paths). Only these routes roll, so a game with
   the old plays is the same game. ----- */
let DM_ON=true;
const BITE_P=[.45,.43,.41,.39,.37,.35,.33,.30,.27,.25],BITE_R=5,BITE_T=.5,BITE_CH=1.6,BITE_SET=.04,BITE_SETCAP=.20;
const BITE_RT={sluggo:1,stgo:.7,outup:2.0};   /* v4.29: outup 1.3 -> 2.0 (Bots tuning Dec 13) */ //   /* per-route multipliers (start values, not measured: stgo measured strongest, outup weakest) */
const DM_T=new Set(['sluggo','stgo','outup']),DM_FAKE={sluggo:['slant'],stgo:['hitch','curl'],outup:['out']};
/* p2.js snap: remember the outside receivers' routes (the setup bonus reads the last 10) */
function dmSnap(p){try{if(!G||!p||p.type!=='pass')return;const pl=G.plUsed;if(!pl||!pl.p)return;const h=G.dmH||(G.dmH=[]);h.push([pl.p[0]&&pl.p[0].t,pl.p[1]&&pl.p[1].t]);if(h.length>11)h.shift()}catch(e){quiet('dm:dmSnap',e)}}
function dmChance(d,r){const i=G.recs.indexOf(r),lv=clamp(DIFF(),1,10)-1;let q=BITE_P[lv]*(BITE_RT[r.route]||1)*(d===G.chD?BITE_CH:1);
 if(i===0||i===1){const f=DM_FAKE[r.route]||[],h=(G.dmH||[]).slice(0,-1).slice(-10);q+=Math.min(BITE_SETCAP,BITE_SET*h.filter(e=>f.includes(e[i])).length)}return q}
/* p2.js man coverage, before the normal man rule: true = he is biting this frame */
function dmStep(d,r,p,dt){if(!DM_ON||!r||!DM_T.has(r.route))return false;const S=p.bt||(p.bt=new Map());
 if(!S.has(d)){if(r.pi<2||!r.path||r.path.length<2)return false;let b=null;
  if(Math.hypot(d.x-r.x,d.y-r.y)<BITE_R&&(p.dmR=(p.dmR|0)+1)&&grn()<dmChance(d,r)){   /* p.dmR = rolls this snap */const o=r.path[0],a=r.path[1],ux=a.x-o.x,uy=a.y-o.y,L=Math.hypot(ux,uy)||1;b={u:p.t+BITE_T,x:a.x+ux/L*3,y:clamp(a.y+uy/L*3,.5,39.5)};(p.bites||(p.bites=[])).push(d)}
  S.set(d,b)}
 const b=S.get(d);if(!b||p.t>=b.u)return false;steer(d,b.x,b.y,(d.spdFull||d.spd)*PRE_DEF,60,dt);mv(d,dt);return true}

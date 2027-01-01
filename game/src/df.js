
/* ---------- defenses ----------
   The AI picks one of five schemes at random before every snap (G.def). A scheme gives each of the
   3 linebackers and 4 defensive backs an alignment (al) and an assignment (as):
     as:null     -> rushes the passer (the 4 linemen always rush)
     as:{m:i}    -> man coverage on receiver i (0-2 = WR 1-3, 3 = the RB, 4 = the TE, who is only covered by zones or left open)
     as:{z:[depth,y,halfWidth]} -> drops to a zone `depth` yards past the line, centered at y; a receiver
                    who enters the zone gets covered, otherwise the defender holds the spot
   dbw / lbw = how many seconds after the snap the backs and linebackers hold before closing on a run.
   The shape of every scheme is in this table so more can be added, or the user can call them later. */
const AT=(x,y)=>(l,R,b)=>({x:l+x,y:y+(b||0)}),ACROSS=(i,x)=>(l,R)=>({x:l+x,y:R[i].y});   /* v3.06: AT takes the hash start shift b (BD(), 0 in the middle) as its third argument; ACROSS already follows the receiver, who has been shifted */
const DEFD=[   /* v5.04 (#200): each classic carries best: its BEST AGAINST line, the one line its card shows (it was dc.js DC_HINT, a table only the card read) */
 {id:'c1',name:'COVER 1 MAN',tx:'Steady. Forces turnovers on passes, a little soft on runs.',best:'Tight man, one deep safety',hi:1,dbw:.9,lbw:.4,
  lb:[{al:AT(4.5,11),as:{m:3}},{al:AT(4.5,20),as:{z:[9,15,6]}},{al:AT(4.5,26),as:{z:[9,26,6]}}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:ACROSS(2,7),as:{m:2}},{al:AT(14,20),as:{z:[20,20,10]}}]},
 {id:'c3',name:'COVER 3',tx:'Safe on passes: fewer TD, more FG. Lets runs through.',best:'Deep balls, few blitzers',hi:1,dbw:1.1,lbw:.4,
  lb:[{al:AT(4.5,9),as:{z:[7,9,7]}},{al:AT(4.5,17),as:{z:[9,17,5.5]}},{al:AT(4.5,23),as:{z:[9,23,5.5]}}],
  db:[{al:ACROSS(0,8),as:{z:[19,7,9]}},{al:ACROSS(1,8),as:{z:[19,33,9]}},{al:ACROSS(2,5),as:{z:[7,31,7]}},{al:AT(14,20),as:{z:[20,20,9]}}]},
 {id:'t2',name:'TAMPA 2',tx:'Strong on passes: fewer TD, more FG. Soft on runs.',best:'Stops short passes over the middle',hi:2,dbw:1,lbw:.4,
  lb:[{al:AT(4.5,13),as:{z:[8,13,6]}},{al:AT(4.5,20),as:{z:[18,20,6]}},{al:AT(4.5,27),as:{z:[8,27,6]}}],
  db:[{al:ACROSS(0,5),as:{z:[5,6,6]}},{al:ACROSS(1,5),as:{z:[5,34,6]}},{al:AT(12,11),as:{z:[19,10,10]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'c4',name:'COVER 4',tx:'The best pass defense of all: fewer TD, more FG. The worst against runs.',best:'Four deep: stops long passes',hi:2,dbw:.6,lbw:.4,
  lb:[{al:AT(4.5,10),as:{z:[8,10,7]}},{al:AT(4.5,20),as:{z:[8,20,7]}},{al:AT(4.5,30),as:{z:[8,30,7]}}],
  db:[{al:ACROSS(0,8),as:{z:[18,5,6]}},{al:ACROSS(1,8),as:{z:[18,35,6]}},{al:AT(9,15),as:{z:[18,15,6]}},{al:AT(9,25),as:{z:[18,25,6]}}]},
 {id:'c0',name:'0 BLITZ',tx:'Stops runs, most turnovers, but a catch can be a TD.',best:'All-out rush, risky vs deep passes',hi:0,dbw:1.2,lbw:.2,
  lb:[{al:AT(2.5,14),as:null},{al:AT(2.5,20),as:null},{al:AT(2.5,26),as:null}],
  db:[{al:ACROSS(0,4),as:{m:0}},{al:ACROSS(1,4),as:{m:1}},{al:ACROSS(2,4),as:{m:2}},{al:AT(5,15.5),as:{m:3}}]},
 /* ---- more coverages (v1.30) ---- */
 {id:'c2',name:'COVER 2',tx:'Strong on passes: fewer TD, more FG. Of the zones, the best against runs.',best:'Short passes outside, two deep safeties',hi:2,dbw:1,lbw:.4,
  lb:[{al:AT(4.5,12),as:{z:[7,12,5.5]}},{al:AT(4.5,20),as:{z:[12,20,5]}},{al:AT(4.5,28),as:{z:[7,28,5.5]}}],
  db:[{al:ACROSS(0,5),as:{z:[5,6,6]}},{al:ACROSS(1,5),as:{z:[5,34,6]}},{al:AT(12,11),as:{z:[19,10,10]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'c2m',name:'COVER 2 MAN',tx:'The best man cover on passes, but runs get through.',best:'Man underneath, two deep helpers',hi:2,dbw:1,lbw:.5,
  lb:[{al:AT(4.5,13),as:{m:4}},{al:AT(4.5,20),as:{m:3}},{al:AT(4.5,27),as:{m:2}}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:AT(12,11),as:{z:[19,10,10]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'c6',name:'COVER 6',tx:'Strong on passes: fewer TD, more FG. Soft on runs, but safer than COVER 4.',best:'Cover 4 on one side, Cover 2 on the other',hi:2,dbw:.8,lbw:.4,
  lb:[{al:AT(4.5,10),as:{z:[8,10,7]}},{al:AT(4.5,20),as:{z:[8,20,7]}},{al:AT(4.5,29),as:{z:[8,29,6]}}],
  db:[{al:ACROSS(0,8),as:{z:[18,5,6]}},{al:ACROSS(1,5),as:{z:[5,34,6]}},{al:AT(9,15),as:{z:[18,14,6]}},{al:AT(12,29),as:{z:[19,30,10]}}]},
 {id:'pv',name:'PREVENT',tx:'Best when you lead late, a bad call early.',best:'Protects a late lead, gives up short',hi:2,w:.35,dbw:1.8,lbw:1,
  lb:[{al:AT(5,10),as:{z:[13,10,7]}},{al:AT(5,20),as:{z:[13,20,7]}},{al:AT(5,30),as:{z:[13,30,7]}}],
  db:[{al:ACROSS(0,10),as:{z:[26,6,7]}},{al:ACROSS(1,10),as:{z:[26,34,7]}},{al:AT(15,14),as:{z:[24,14,7]}},{al:AT(15,26),as:{z:[24,26,7]}}]},
 /* ---- blitzes (v1.30): who rushes is in the as:null entries ---- */
 {id:'b1',name:'COVER 1 BLITZ',tx:'The mildest blitz: a small edge on runs.',best:'5 rush, man behind one safety',hi:1,dbw:.9,lbw:.3,
  lb:[{al:AT(4.5,11),as:{m:3}},{al:AT(2.5,20),as:null},{al:AT(4.5,26),as:{z:[8,22,7]}}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:ACROSS(2,7),as:{m:2}},{al:AT(14,20),as:{z:[20,20,10]}}]},
 {id:'fz',name:'FIRE ZONE',tx:'Good on runs, more turnovers, safer than man blitzes.',best:'Zone blitz: 5 rush, 3 deep',hi:1,dbw:1.1,lbw:.3,
  lb:[{al:AT(2.5,14),as:null},{al:AT(4.5,17),as:{z:[8,13,7]}},{al:AT(4.5,24),as:{z:[8,26,7]}}],
  db:[{al:ACROSS(0,8),as:{z:[19,7,9]}},{al:ACROSS(1,8),as:{z:[19,33,9]}},{al:ACROSS(2,5),as:{z:[7,31,7]}},{al:AT(14,20),as:{z:[20,20,9]}}]},
 {id:'six',name:'6-MAN PRESSURE',tx:'Strong on runs, many turnovers, risky on big plays.',best:'6 rushers, risky vs quick throws',hi:1,dbw:1,lbw:.25,
  lb:[{al:AT(2.5,14),as:null},{al:AT(4.5,20),as:{m:3}},{al:AT(2.5,26),as:null}],
  db:[{al:ACROSS(0,7),as:{m:0}},{al:ACROSS(1,7),as:{m:1}},{al:ACROSS(2,7),as:{m:2}},{al:AT(14,20),as:{z:[20,20,10]}}]},
 /* v1.57: CORNER BLITZ was removed: a corner or deep safety no longer blitzes straight from the secondary. A back that does blitz (SAFETY BLITZ, 46 BEAR) lines up at linebacker depth and never disguises. */
 {id:'sb',name:'SAFETY BLITZ',tx:'A modest edge on runs, some turnovers, fewer FG.',best:'A safety rushes for quick pressure',hi:1,dbw:1,lbw:.3,
  lb:[{al:AT(4.5,9),as:{z:[7,9,7]}},{al:AT(4.5,20),as:{z:[9,20,6]}},{al:AT(4.5,31),as:{z:[7,31,7]}}],
  db:[{al:ACROSS(0,8),as:{z:[19,7,9]}},{al:ACROSS(1,8),as:{z:[19,33,9]}},{al:AT(5,24),as:null},{al:AT(14,20),as:{z:[20,20,9]}}]},
 {id:'bear',name:'46 BEAR',tx:'The run stopper. Six at the line.',best:'Crowds the line to stop the run',hi:0,dbw:1.2,lbw:.1,
  lb:[{al:AT(4,12),as:{m:3}},{al:AT(2.5,18),as:null},{al:AT(4.5,26),as:{z:[10,22,8]}}],
  db:[{al:ACROSS(0,6.5),as:{m:0}},{al:ACROSS(1,6.5),as:{m:1}},{al:AT(2.5,23),as:null},{al:ACROSS(2,6.5),as:{m:2}}]}];
/* ===== v3.07: ONE LIST OF 11 PLAYERS per scheme (d.p = [{r:'DL'|'LB'|'DB',al,as}]). The role sets the sprite and the stance only; any role can rush (as:null), cover a receiver, drop into a zone or play a deep zone. The 14 originals convert one for one: their 4 linemen become 4 DL entries at the old FM spots with as:null; lb and db carry over. G.dl, G.lb and G.db stay arrays but their lengths follow the scheme (fitRoster). BASIC = the 14 originals, ADVANCED = all 43 (S.dfx). ===== */
for(const d of DEFD){d.fam=DC_FAM[d.id];d.p=[...FM.dl.map(y=>({r:'DL',al:AT(FM.dlx,y),as:null})),...d.lb.map(s=>({r:'LB',al:s.al,as:s.as})),...d.db.map(s=>({r:'DB',al:s.al,as:s.as}))]}
/*DEF43 BEGIN*/const DEF43_SRC="### tite: 3-3-5 TITE, COVER 3\nfam Z · tilt like c3 · mirror by strength\nWHAT: Three down linemen pinch the guards, three linebackers stack behind them, and five defensive backs cover. Rushes 3 and drops 8.\nBEST: Spread and empty sets, passing downs.\nWEAK: Power runs at the edge of a 3-man line.\nDL x1.3 dy+0 : rush\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+4.5 : rush\nLB x4.5 dy-4.5 : zone d7 dy-5 w5\nLB x6 dy+0 : man RB\nLB x4.5 dy+5 : zone d7 dy+7 w5\nDB x5 dy-8.5 : zone d6 dy-10 w5\nDB x4.5 dy+14 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+4 : deep d19 y20 w8\n\n### okie1: 3-4 OKIE, COVER 1\nfam M · tilt like c1 · numbers like bear · mirror by strength\nWHAT: A nose and two 5-technique ends. Both outside linebackers stand up on the edge and rush, and the inside linebackers take the RB and TE in man.\nBEST: TE sets and runs between the tackles.\nWEAK: Empty and trips: a linebacker ends up on a slot.\nDL x1.3 dy+0 : rush\nDL x1.3 dy-6.8 : rush\nDL x1.3 dy+6.8 : rush\nLB x1.5 dy+9.5 : rush\nLB x1.5 dy-9 : rush\nLB x4.5 dy-3 : man RB\nLB x4.5 dy+4 : man S#2\nDB x6 over W#2 : man W#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x13 dy+3 : deep d20 y18 w10\n\n### mint6: MINT FRONT, COVER 6 BY HASH\nfam Z · tilt like c6 · mirror by field\nWHAT: Nose plus two 4i tackles, with an edge rusher to the short side. Quarters to the wide side where the trips are, and Cover 2 to the short side.\nBEST: Trips and 3x1 sets to the field, deep shots.\nWEAK: Runs into the short side: the corner sits in the flat.\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nLB x1.5 dy-8.5 : rush\nLB x4.5 dy-2.5 : zone d7 dy-3 w5\nLB x4.5 dy+4.5 : zone d7 dy+6 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x7 dy+14 : deep d18 y35 w6\nDB x11 dy+12 : deep d18 y26 w6\nDB x5 dy-12 : zone d5 dy-11 w5\nDB x12 dy-6 : deep d19 y9 w9\n\n### mable: NICKEL 4-2-5, COVER 3 MABLE\nfam Z · tilt like c3 · mirror by strength\nWHAT: Against trips the short-side corner plays the lone receiver man to man. The other seven play 3-deep match on the trips side: three cover three.\nBEST: Trips, especially to the field.\nWEAK: An isolated star receiver beats the corner alone.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : zone d6 dy-5 w6\nLB x4.5 dy+2 : zone d7 dy+2 w5\nDB x7 over W#1 : man W#1\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x6 dy+10.5 : zone d8 dy+10 w5\nDB x8 dy+14 : deep d19 y34 w7\nDB x12 dy+6 : deep d19 y21 w8\n\n### lurk: COVER 1 ROBBER (LURK)\nfam M · tilt like c1 · mirror by strength\nWHAT: Man on all five receivers with one deep safety. The Mike sits low in the middle at 9 yards and jumps crossing routes.\nBEST: Mesh, shallow and dig routes over the middle.\nWEAK: Double moves: only one safety is deep.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-3 : man RB\nLB x6 dy+1 : zone d9 dy+2 w5\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x6 over W#2 : man W#2\nDB x13 dy+5 : deep d20 y20 w10\n\n### banjo: COVER 1 BANJO VS BUNCH\nfam M · tilt like c1 · mirror by strength\nWHAT: Three defenders face the bunch and switch on release: one takes the first man out, one the first man in, one the deepest. No one chases through a rub.\nBEST: Bunch, stacks and tight trips.\nWEAK: Takes time to read. A fast in/out pair can get both open.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-3 : man RB\nLB x5 dy+3 : zone d8 dy+3 w5\nDB x7 over W#1 : man W#1\nDB x6 dy+14 : banjo S#1\nDB x6 dy+11 : banjo S#3\nDB x9 dy+14 : banjo S#2\nDB x13 dy+7 : deep d20 y22 w10\n\n### creep: CREEPER (SIMULATED PRESSURE)\nfam P · tilt like fz · numbers like c3 · mirror by strength\nWHAT: Still a 4-man rush, but the nickel blitzes from the slot and the short-side end drops into the flat. The QB sees pressure and the hot throw is covered.\nBEST: Quick throws and hot reads against the blitz.\nWEAK: A back who picks up the blitzer.\nDL x1.3 dy-7.2 : zone d5 dy-9 w5\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-3.5 : zone d7 dy-3 w5\nLB x4.5 dy+4 : zone d7 dy+5 w5\nDB x2 dy+14 : rush\nDB x6 dy+10 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### drop8: DIME DROP 8, COVER 3\nfam Z · tilt like c3 · mirror by strength\nWHAT: Three rush and eight drop: three deep, five underneath spread across the field so every window has a defender in it.\nBEST: Empty sets and 3rd and long.\nWEAK: Runs and draws. A good QB gets time.\nDL x1.3 dy-3 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+3 : rush\nLB x5 dy-3 : zone d7 dy-3 w5\nLB x6 dy+4 : zone d8 dy+4 w5\nDB x5 dy-8 : zone d6 dy-10 w5\nDB x5 dy+12 : zone d7 dy+11 w5\nDB x5 dy+14 : zone d6 dy+14 w5\nDB x8 dy-12 : deep d18 y6.5 w7\nDB x8 dy+14 : deep d18 y33.5 w7\nDB x13 dy+5 : deep d19 y20 w8\n\n### under: 4-3 UNDER, COVER 3 SKY\nfam Z · tilt like c3 · mirror by strength\nWHAT: The Sam linebacker stands on the line outside the tight end, so runs to that side meet an extra man. The strong safety rolls down behind him. Three play deep, four underneath.\nBEST: TE, 2-TE and unbalanced lines.\nWEAK: Four verticals: only three deep.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-2.2 : rush\nDL x1.3 dy+1.5 : rush\nDL x1.3 dy+6.2 : rush\nLB x1.5 dy+10 : zone d6 dy+14 w6\nLB x4.5 dy+4 : zone d7 dy+4 w5\nLB x4.5 dy-2.5 : zone d6 dy-8 w6\nDB x6 dy+9 : zone d8 dy+9 w5\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### firex: FIRE X, END DROPS (ZONE BLITZ)\nfam P · tilt like fz · mirror by strength\nWHAT: Mike and Will cross through the A and B gaps while the short-side end drops into the flat. Five rush, with Cover 3 behind: three deep and three under.\nBEST: Hot throws to the short side, and runs inside.\nWEAK: A quick seam to the field after the Sam has left the hook.\nDL x1.3 dy-7.2 : zone d6 dy-7 w7\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : rush\nLB x4.5 dy+0 : rush\nLB x4.5 dy+6 : zone d7 dy+3 w7\nDB x6 dy+12 : zone d6 dy+12 w7\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+4 : deep d19 y20 w8\n\n### mug: DOUBLE A-GAP MUG, TACKLE DROP\nfam P · tilt like b1 · mirror by strength\nWHAT: Both linebackers stand in the A gaps, so six show at the line. Both muggers rush, five in all, so the RB and the TE are the hot reads. A tackle drops into the hole under the slants. Cover 1 behind.\nBEST: Runs, and protections that must block six: the QB has to guess.\nWEAK: A quick throw over the dropping tackle, to a seam.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-3.8 : zone d6 dy+1 w4\nDL x1.3 dy+3.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x1.8 dy-1.5 : rush\nLB x1.8 dy+1.5 : rush\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x6 over W#2 : man W#2\nDB x13 dy+5 : deep d20 y20 w10\n\n### bfire: BOUNDARY FIRE, FIELD END DROPS\nfam P · tilt like fz · mirror by strength\nWHAT: Pressure comes from the short side, away from trips: the Will and the boundary safety blitz. The field end drops under the trips to wall off the inside receiver. Cover 3 behind.\nBEST: Runs, and trips to the field with the RB blocking the wrong way.\nWEAK: A quick throw to the lone receiver on the short side.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : zone d6 dy+10 w5\nLB x4.5 dy-4 : rush\nLB x4.5 dy+2 : zone d7 dy+2 w5\nDB x4 dy-8.5 : rush\nDB x4.5 dy+14 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x8 dy+14 : deep d18 y33.5 w7\nDB x12 dy+6 : deep d19 y21 w8\n\n### gl62: GOAL LINE 6-2, COVER 0\nfam B · tilt like bear · mirror by strength · goal line · short yardage / goal line only for the AI\nWHAT: Six down linemen fill every gap from tight end to tight end, so no blocker is free to climb. Two linebackers and three backs play man with no safety: the end zone is the deep help.\nBEST: Runs and QB sneaks from inside the 3.\nWEAK: Play-action to a tight end or the wing in the flat.\nDL x1.3 dy-9.2 : rush\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy-1.5 : rush\nDL x1.3 dy+1.5 : rush\nDL x1.3 dy+4.5 : rush\nDL x1.3 dy+9.2 : rush\nLB x3 dy-5.5 : man W#2\nLB x3.5 dy+1 : man RB\nDB x3 over W#1 : man W#1\nDB x3.5 over S#1 : man S#1\nDB x4.5 over S#2 : man S#2\n\n### gap8: GAP-8, 7 DOWN, SHORT YARDAGE\nfam B · tilt like bear · mirror by strength · short yardage / goal line only for the AI\nWHAT: Seven on the ball: every gap plus both edges. The end over the right tight end is a green dog: he rushes if the TE blocks and covers him if he releases. Two linebackers fill and take the TE left and the RB.\nBEST: 4th and 1 and 3rd and 1 runs, anywhere on the field.\nWEAK: Any pass that gets past the line: there is no deep help at all.\nDL x1.3 dy-9.2 : rush\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy-1.5 : rush\nDL x1.3 dy+1.5 : rush\nDL x1.3 dy+4.5 : rush\nDL x1.3 dy+9.2 : greendog S#2\nDL x1.3 dy+13 : rush\nLB x3 dy-5.5 : man W#2\nLB x3.5 dy+1 : man RB\nDB x3 over W#1 : man W#1\nDB x4 over S#1 : man S#1\n\n### sky: COVER 3 SKY, BY HASH\nfam Z · tilt like c3 · mirror by field\nWHAT: The strong safety rolls down to the field, the wide side picked from the hash. The four underneath zones are set on the receivers, not on fixed spots. The boundary corner stays deep.\nBEST: Every 2x2 set, with the ball on either hash.\nWEAK: Four verticals: only three deep.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-7 : zone d6 dy-9 w6\nLB x4.5 dy-2 : zone d7 dy-2 w5\nLB x4.5 dy+4 : zone d7 dy+7 w5\nDB x6 dy+13 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### t2mint: TAMPA 2 FROM A MINT FRONT\nfam Z · tilt like t2 · mirror by strength\nWHAT: Three down linemen with a standing edge rusher, still 4 rush. The Mike runs the deep middle. A nickel takes the slot side of the trips, so the curl zones match the receivers.\nBEST: Trips and seam routes.\nWEAK: Runs at the 3-man interior.\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nLB x1.5 dy-8.5 : rush\nLB x4.5 dy-3 : zone d7 dy-3 w5\nLB x4.5 dy+2 : deep d18 y20 w6\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x5 dy-12 : zone d5 dy-10 w6\nDB x5 dy+14 : zone d5 dy+14 w6\nDB x12 dy-4 : deep d19 y10 w10\nDB x12 dy+14 : deep d19 y30 w10\n\n### c4solo: COVER 4, SOLO VS TRIPS\nfam Z · tilt like c4 · mirror by strength\nWHAT: Against 3x1 the corner on the lone receiver's side goes man (Solo). The backside safety swings over to the third receiver in the trips. The field side keeps quarters.\nBEST: Trips, where Cover 4 was outnumbered.\nWEAK: A great single receiver against the corner alone.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : zone d7 dy-4 w6\nLB x4.5 dy+2 : zone d7 dy+4 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x7 over W#1 : man W#1\nDB x10 dy-3 : zone d14 dy+6 w6\nDB x8 dy+14 : deep d18 y35 w6\nDB x9 dy+12 : deep d18 y27 w6\n\n### c0mug: 0 BLITZ, A-GAP MUG\nfam P · tilt like c0 · mirror by strength\nWHAT: Both LBs stand in the A gaps and six rush. Every receiver has a man named by where he stands, and a safety walks down on the RB. No one leaves the rush to find the TE.\nBEST: Runs and quick timing throws that must be blocked.\nWEAK: Any receiver who beats his man: there is no help.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-3.8 : rush\nDL x1.3 dy+3.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x1.8 dy-1.5 : rush\nLB x1.8 dy+1.5 : rush\nDB x5 over RB : man RB\nDB x5 over W#1 : man W#1\nDB x5 over S#1 : man S#1\nDB x5 over S#2 : man S#2\nDB x5 over W#2 : man W#2\n\n### c2d8: COVER 2, 3-DOWN DROP 8\nfam Z · tilt like c2 · mirror by strength\nWHAT: Three linemen rush and eight drop: two deep halves with six underneath. Every short window has a defender in it.\nBEST: 3rd and long and quick passing teams.\nWEAK: Runs and a QB with time.\nDL x1.3 dy-4.5 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nLB x4.5 dy-5.5 : zone d7 dy-5 w5\nLB x5 dy+0 : zone d8 dy+1 w5\nLB x4.5 dy+6 : zone d7 dy+7 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x5 dy-12 : zone d5 dy-11 w5\nDB x5 dy+14 : zone d5 dy+14 w5\nDB x12 dy-4 : deep d19 y10 w10\nDB x12 dy+14 : deep d19 y30 w10\n\n### 2mrat: 2-MAN RAT\nfam M · tilt like c2m · mirror by strength\nWHAT: A tackle drops into the middle as a rat. The other five take all five receivers by position, with two deep. Crossing routes and QB runs run into him.\nBEST: Mesh, shallow and scrambling QBs.\nWEAK: A 3-man rush gives the QB time to wait.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : zone d5 dy+0 w4\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : rush\nLB x4.5 dy-5 : man W#2\nLB x4.5 dy-1.5 : man RB\nDB x6 over W#1 : man W#1\nDB x6 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x12 dy-4 : deep d19 y10 w10\nDB x12 dy+14 : deep d19 y30 w10\n\n### c6hash: COVER 6 THAT FOLLOWS THE HASH\nfam Z · tilt like c6 · mirror by field\nWHAT: Quarters go to the wide side and Cover 2 to the short side, wherever the ball is. Here the ball is on the RIGHT hash, so the quarters side flips to the left, where the trips are.\nBEST: Trips into the wide side.\nWEAK: Runs into the short side.\nDL x1.3 dy+9 : rush\nDL x1.3 dy+1.2 : rush\nDL x1.3 dy-1.8 : rush\nDL x1.3 dy-7.2 : rush\nLB x4.5 dy+4 : zone d7 dy+5 w5\nLB x4.5 dy-2 : zone d7 dy-3 w5\nDB x4.5 dy+14 : zone d7 dy+14 w5\nDB x7 dy+14 : deep d18 y35 w6\nDB x11 dy+12 : deep d18 y26 w6\nDB x5 dy-12 : zone d5 dy-11 w5\nDB x12 dy-6 : deep d19 y9 w9\n\n### pvspy: PREVENT, END SPIES\nfam V · tilt like pv · mirror by strength\nWHAT: Three rush. One end drops to 5 yards in the middle to stop draws and QB scrambles. The rest stay deep, as before.\nBEST: Protecting a late lead.\nWEAK: Takes even longer to get a sack.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : zone d5 dy+0 w4\nLB x5 dy-5 : zone d13 dy-5 w7\nLB x5 dy+5 : zone d13 dy+5 w7\nLB x5 dy+14 : zone d13 dy+14 w7\nDB x10 dy-12 : deep d24 y6 w7\nDB x10 dy+14 : deep d24 y34 w7\nDB x15 dy-1 : deep d22 y14 w7\nDB x15 dy+11 : deep d22 y26 w7\n\n### b1drop: COVER 1 BLITZ, END DROPS\nfam P · tilt like b1 · mirror by strength\nWHAT: Both inside LBs blitz. The short-side end drops and takes the RB, and the Sam takes the TE. Five rush, still Cover 1, with nobody left in a zone.\nBEST: Runs, and teams that block the RB on blitzes. Forces turnovers.\nWEAK: The RB beating a lineman in space.\nDL x1.3 dy-7.2 : man RB\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : rush\nLB x4.5 dy+1 : rush\nLB x4.5 dy+6 : man S#2\nDB x6 over W#2 : man W#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x13 dy+3 : deep d20 y18 w10\n\n### fzdrop: FIRE ZONE, END DROPS\nfam P · tilt like fz · mirror by strength\nWHAT: The nickel blitzes from the field slot and the Will from the B gap. The field end drops into the middle hook. Five rush, three deep and three under.\nBEST: Hot throws to the slot, and runs.\nWEAK: A quick out to the slot whose man blitzed.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+1.8 : rush\nDL x1.3 dy+7.2 : zone d6 dy+4 w5\nLB x4.5 dy-3 : rush\nLB x4.5 dy-5 : zone d6 dy-9 w6\nDB x2 dy+14 : rush\nDB x6 dy+12 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x7 dy+14 : deep d18 y33.5 w7\nDB x12 dy+5 : deep d19 y20 w8\n\n### sixrb: 6 SHOW, TACKLE ON THE RB\nfam P · tilt like six · mirror by strength\nWHAT: Six show at the line with both LBs in the A gaps. One tackle drops: he takes the RB if he releases, or rats if he stays in. Five rush with one deep.\nBEST: Runs, and max-protection teams that keep 6 in for 5 rushers.\nWEAK: A screen to the RB if the tackle is slow.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-3 : man RB\nDL x1.3 dy+3 : rush\nDL x1.3 dy+7.2 : rush\nLB x1.8 dy-1.5 : rush\nLB x1.8 dy+1.5 : rush\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x6 over S#2 : man S#2\nDB x6 over W#2 : man W#2\nDB x13 dy+5 : deep d20 y20 w10\n\n### sbdrop: SAFETY BLITZ, END DROPS\nfam P · tilt like sb · mirror by strength\nWHAT: The short-side safety blitzes off the edge, away from the trips. The end on that side drops into the flat he left. Cover 3 behind.\nBEST: Runs, and trips to the field. Forces turnovers.\nWEAK: A quick throw to the backside receiver.\nDL x1.3 dy-7.2 : zone d6 dy-9 w5\nDL x1.3 dy-1.2 : rush\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-3 : zone d7 dy-3 w5\nLB x4.5 dy+3 : zone d7 dy+5 w5\nDB x4 dy-10 : rush\nDB x4.5 dy+14 : zone d6 dy+14 w6\nDB x7 dy-12 : deep d18 y6.5 w7\nDB x8 dy+14 : deep d18 y33.5 w7\nDB x12 dy+6 : deep d19 y21 w8\n\n### bear2: BEAR FRONT THAT SLIDES TO STRENGTH\nfam B · tilt like bear · mirror by strength\nWHAT: The front covers the center and both guards, then slides with the offense: here it moves one gap toward the extra tackle. A LB stands on the line on the strong side; the SS covers the weak side's #2. Cover 0.\nBEST: Unbalanced lines and power runs.\nWEAK: Any route that beats man coverage.\nDL x1.3 dy-4 : rush\nDL x1.3 dy+0 : rush\nDL x1.3 dy+4.5 : rush\nDL x1.3 dy+7.5 : rush\nLB x1.8 dy+10.3 : rush\nLB x4 dy+0 : man RB\nLB x4.5 dy+12 : man S#3\nDB x6 over W#2 : man W#2\nDB x6.5 over S#2 : man S#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\n";/*DEF43 END*/
/* the new schemes (data: claude/pixel-pigskin-defense-43-schemes.md). al: dy = yards across from the BALL, mirrored to the strong side (or the field side); over = across from a receiver named by where he stands (S#1 = the strong side's outside receiver, W#1 the weak side's, RB = a back 4 or more yards deep). as: man / banjo / greendog name a receiver; zr = an underneath zone (depth, dy from the ball, half width); dp = a deep zone at an ABSOLUTE spot (y mirrors as 40-y). */
function dfParse(src){
 const out=[];
 for(const blk of src.split(/^### /m).slice(1)){
  const L=blk.split('\n'),h=L[0].match(/^(\w+): (.+)$/),meta=L[1],id=h[1],like=meta.match(/tilt like (\w+)/)[1],o=DEFD.find(d=>d.id===like);
  const P=[],names=new Set();let what='',best='',weak='';
  for(const ln of L.slice(2)){
   if(ln.startsWith('WHAT: ')){what=ln.slice(6);continue}if(ln.startsWith('BEST: ')){best=ln.slice(6);continue}if(ln.startsWith('WEAK: ')){weak=ln.slice(6);continue}
   const m=ln.match(/^(DL|LB|DB) x([\d.]+) (?:dy([+-][\d.]+)|over ([SW]#\d|RB)) : (.+)$/);if(!m)continue;
   const x=+m[2],dy=m[3]!=null?+m[3]:null,nm=m[4]||null,j=m[5];let as=null,q;
   if(j==='rush')as=null;
   else if(q=j.match(/^man (\S+)$/)){as={mn:q[1]};names.add(q[1])}
   else if(q=j.match(/^banjo (\S+)$/)){as={bj:q[1]};names.add(q[1])}
   else if(q=j.match(/^greendog (\S+)$/)){as={gd:q[1]};names.add(q[1])}
   else if(q=j.match(/^zone d([\d.]+) dy([+-][\d.]+) w([\d.]+)$/))as={zr:[+q[1],+q[2],+q[3]]};
   else if(q=j.match(/^deep d([\d.]+) y([\d.]+) w([\d.]+)$/))as={dp:[+q[1],+q[2],+q[3]]};
   if(nm)names.add(nm);
   P.push({r:m[1],al:nm?((l,R,b,X)=>({x:l+x,y:R[X.ix(nm)].y})):((l,R,b,X)=>({x:l+x,y:X.by+X.dir*dy})),as})}
  const nums=(meta.match(/numbers like (\w+)/)||[])[1]||like;   /* v4.83 (Bots #191): 'numbers like X' = the THEIR DRIVE numbers (DC_T row, the BOOK 'Good vs' tag) when they differ from the scheme it plays like */
  const d={id,name:h[2],fam:meta.match(/^fam (\w)/)[1],like,nums,mir:/mirror by field/.test(meta)?'F':'S',sy:/short yardage/.test(meta),nw:1,names:[...names],
   tx:best,what,best,weak,hi:o.hi,dbw:o.dbw,lbw:o.lbw,p:P};
  if(o.w)d.w=o.w;
  d.lb=P.filter(s=>s.r==='LB');d.db=P.filter(s=>s.r==='DB');out.push(d)}
 return out}
for(const d of dfParse(DEF43_SRC)){DEFD.push(d);DC_FAM[d.id]=d.fam;if(DC_T[d.nums])DC_T[d.id]=DC_T[d.nums]}
/* v3.26 (owner, Dec 10): NOSE RAT (rat1) and COVER 1 RAT (c1rat) are cut from ADVANCED (their blocks are deleted from DEF43_SRC / df43.txt). A saved value that still names one (a last call, a league or replay row, a forced scheme) is read as COVER 1. */
/* v3.30: FIRE X and MUG keep their fifth rusher: the v1.62 pickup no longer pulls a blitzer off the rush for the tight end (he is the hot read) */
const KEEP5=['firex','mug'];
const DEF_RETIRED={rat1:'c1',c1rat:'c1'},defId0=id=>(id&&DEF_RETIRED[id])||id,defId=id=>{id=defId0(id);try{return dfxAdv()?pxDef(id):dfBasicId(id)}catch(e){return id}};   /* v4.05: in BASIC an old or ADVANCED id reads as its BASIC card */
const DC_LIKE={},DC_NUMS={};for(const d of DEFD)if(d.nw){DC_LIKE[d.id]=d.like;DC_NUMS[d.id]=d.nums}   /* v4.83: DC_NUMS = the classic id whose THEIR DRIVE numbers it uses (league drives) */
/* v4.05 BASIC 15 (bulletin #41; claude/pixel-pigskin-prompt-basic-15.md, claude/pixel-pigskin-defense-menu-review.md): BASIC is 15 real choices, in this order.
   COVER 2 plays as TAMPA 2 and FIRE ZONE as SAFETY BLITZ half the time (DEF_VAR, dfVar, seeded); 6 SHOW, TAMPA 2 and SAFETY BLITZ leave the BASIC list (ADVANCED unchanged).
   Old ids read in BASIC: t2 -> c2, sb -> fz, six -> c0, an ADVANCED-only id -> its BASIC card through its 'like' chain (dfBasicId). */
const DEF_BASIC_IDS=['c2','fz','c4','c6','c3','under','drop8','c1','c2m','2mrat','b1','c0','bear','gl62','pv'];
const DEF_BASIC=DEF_BASIC_IDS.map(id=>DEFD.find(d=>d.id===id)).filter(Boolean);
/* v4.06 (bulletin #41, the 2:00 PM additions): more cards have variants, with weights; the two rats cut in v3.26 come back as COVER 1 variants ONLY (DEF_VONLY: no card in BASIC
   or ADVANCED; their blocks from backups\v3.26 df43.txt). BEAR's SLIDE BEAR (bear2) is only for unbalanced lines, which the game doesn't have, so BEAR plays as BEAR. */
const DEFVAR_SRC="### c1rat: COVER 1 RAT\nfam M \u00b7 tilt like c1 \u00b7 mirror by strength\nWHAT: A tackle drops to 5 yards in the middle as a rat, and the Mike blitzes in his place, so it is still a 4-man rush. The Will takes the RB and the Sam takes the TE, both by man.\nBEST: Crossers and QB scrambles, the weak spots of Cover 1.\nWEAK: A slant inside a corner while the rat watches the QB.\nDL x1.3 dy-7.2 : rush\nDL x1.3 dy-1.2 : zone d5 dy+0 w4\nDL x1.3 dy+4.2 : rush\nDL x1.3 dy+9 : rush\nLB x4.5 dy-4 : man RB\nLB x4.5 dy+1 : rush\nLB x4.5 dy+6 : man S#2\nDB x6 over W#2 : man W#2\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x13 dy+3 : deep d20 y18 w10\n\n### rat1: NOSE RAT, COVER 1\nfam M \u00b7 tilt like c1 \u00b7 mirror by strength\nWHAT: The nose backs out at the snap and sits in the middle at 5 yards as a rat: he spies the QB and takes away the quick inside throw. Both edges and both ends rush, and five cover man.\nBEST: Empty sets and a running QB.\nWEAK: A fast inside receiver beating his man over the top.\nDL x1.3 dy-6.8 : rush\nDL x1.3 dy+0 : zone d5 dy+0 w4\nDL x1.3 dy+6.8 : rush\nLB x1.5 dy-9 : rush\nLB x1.5 dy+9 : rush\nLB x5 dy-6 : man W#2\nLB x5 dy+14 : man S#2\nDB x6 over S#3 : man S#3\nDB x7 over W#1 : man W#1\nDB x7 over S#1 : man S#1\nDB x13 dy+5 : deep d20 y20 w10\n";
const DEF_VONLY=dfParse(DEFVAR_SRC);for(const d of DEF_VONLY){DC_FAM[d.id]=d.fam;if(DC_T[d.nums])DC_T[d.id]=DC_T[d.nums]}
const DEF_VAR={c2:[['c2',50],['t2',50]],fz:[['fz',50],['sb',50]],c1:[['c1',40],['c1rat',15],['rat1',15],['lurk',15],['okie1',15]],c6:[['c6',50],['c6hash',25],['mint6',25]],
 b1:[['b1',60],['b1drop',40]],c0:[['c0',60],['c0mug',40]],gl62:[['gl62',50],['gap8',50]]};
const DEF_VNAME={c4solo:'SOLO',sky:'SKY',t2:'TAMPA 2',sb:'SAFETY BLITZ',c1rat:'COVER 1 RAT',rat1:'NOSE RAT',lurk:'ROBBER',okie1:'OKIE',c6hash:'COVER 6 BY HASH',mint6:'MINT',b1drop:'END DROPS',c0mug:'MUG',gap8:'GAP-8'};
const DEF_BMAP={t2:'c2',sb:'fz',six:'c0',c1rat:'c1',rat1:'c1',lurk:'c1',okie1:'c1',c6hash:'c6',mint6:'c6',b1drop:'b1',c0mug:'c0',gap8:'gl62',bear2:'bear'};
const dfScheme=id=>DEFD.find(x=>x.id===id)||DEF_VONLY.find(x=>x.id===id);
function dfBasicId(id){if(!id)return id;for(let k=0;k<5;k++){if(DEF_BASIC_IDS.includes(id))return id;const n=DEF_BMAP[id]||DC_LIKE[id];if(!n)return id;id=n}return id}
/* the version a BASIC card plays this snap, by DEF_VAR's weights from G.rs (one draw, only for a card with variants; v4.05 had COVER 2 / TAMPA 2 and FIRE ZONE / SAFETY BLITZ only). The version is the TAMPA 2 / SAFETY BLITZ scheme with the card's
   name in front ("COVER 2 (TAMPA 2)") and .card = the card's id; the computer's choice and the books count the card. ADVANCED and other cards: unchanged, no draw. */
/* #859 (the owner, Dec 30) GRIDIRON, both playbooks: COVER 3 plays as SKY BY HASH some of the time, drawn as the BASIC cards' versions are; COVER 4 plays SOLO whenever three men stand on one side (dfTrips, from alignDef, so a new
   formation at the line counts too; no draw). Their own cards are gone there (NW_DEF): an old call, note or save reads as COVER 3 / COVER 4. PIXEL has its own list (PX_DEF) and none of this; nor has the quiz, whose answers were measured on the plain ones. */
const DEF_VARN={c3:[['c3',70],['sky',30]]},NW_DEF=new Map([['c4solo','c4'],['sky','c3']]),dfQuiz=()=>{try{return typeof QPX!=='undefined'&&!!QPX.quizOn()}catch(e){return false}};
const dfNew=()=>pxNew()&&!dfQuiz();
function dfVarOf(d,id){const b=dfScheme(id),c=d.card?DEFD.find(x=>x.id===d.card)||d:d;if(!b)return d;const v=Object.create(b);v.name=c.name+' ('+(DEF_VNAME[id]||b.name)+')';v.card=c.id;return v}
function dfTrips(){if(!G||!G.def||!G.recs||(G.def.card||G.def.id)!=='c4'||!dfNew())return false;const o=G.def,X=defCtx(G.recs,G.los,BD(),null),want=X.S.length>=3?'c4solo':'c4';if(o.id===want)return false;
 G.def=want==='c4'?DEFD.find(x=>x.id==='c4'):dfVarOf(o,want);if(!G.look||G.look===o||G.look.id===o.id)G.look=G.def;return true}
function dfVar(d){try{const w=PIQ.version(d);if(w)return w;const L=d&&(!dfxAdv()&&DEF_VAR[d.id]||DEF_VAR.c2&&DEF_VARN[d.id]&&dfNew()&&DEF_VARN[d.id]);   /* DEF_VAR is empty while PRACTICE's VARY is off (trnVaryOff) */
 if(!L)return d;let t=0;for(const e of L)t+=e[1];let r=grn()*t,id=L[0][0];for(const e of L){r-=e[1];if(r<0){id=e[0];break}}
 if(id===d.id)return d;const b=dfScheme(id);if(!b)return d;const v=Object.create(b);v.name=d.name+' ('+(DEF_VNAME[id]||b.name)+')';v.card=d.id;return v}catch(e){return d}}
/* the active set: BASIC (DEF_BASIC, 15 since v4.05; the 14 originals before) or ADVANCED (all 41). Online games always use BASIC. */
const dfxAdv=()=>{try{return!!S&&S.dfx==='advanced'&&!OL.on}catch(e){return false}};
/* v6.59 (#839, the owner) DEFENSES NOT ON PIXEL FOR NOW: id -> the one an old call, note or save that names it gets there. Only their own ADVANCED cards go: a BASIC card still plays its versions (DEF_VAR). GRIDIRON keeps them all. A defense comes back by deleting it here. */
const PX_DEF=new Map(Object.entries({tite:'c3',c4solo:'c4',c2d8:'c2',banjo:'c1',sky:'c3',t2mint:'t2',b1drop:'b1',mug:'b1',c0mug:'c0',mint6:'c6',okie1:'c1',c6hash:'c6',sbdrop:'sb',fzdrop:'fz',firex:'fz',sixrb:'six',bear2:'bear',pvspy:'pv',gap8:'gl62'}));
const DEFD_PX=DEFD.filter(d=>!PX_DEF.has(d.id)),DEFD_NW=DEFD.filter(d=>!NW_DEF.has(d.id)),pxDef=id=>{if(pxNew())return NW_DEF.has(id)&&!dfQuiz()?NW_DEF.get(id):id;return PX_DEF.has(id)?PX_DEF.get(id):id};
const dfAll=()=>pxNew()?dfQuiz()?DEFD:DEFD_NW:DEFD_PX;   /* every defense there is on this engine */
const DFA=()=>dfxAdv()?dfAll():DEF_BASIC;
const dfPers=d=>{const n={DL:0,LB:0,DB:0};for(const s of d.p)n[s.r]++;return n.DL+'-'+n.LB+'-'+n.DB};
const dfRush=d=>d.p.filter(s=>!s.as).length;
/* who is who: the receivers named by where they stand (S#1 the strong side's outside receiver, S#2 the next one in, W#1, W#2 the same on the weak side, RB a back 4 or more yards behind the line), the strong side (more receivers, the TE counts; a tie goes to the field side; ball in the middle and a tie = the right), and dir = +1 or -1, the way "+dy" points (the strong side, or the field side for a "mirror by field" scheme). R = the five receivers {x,y} (x absolute or from the line with l = 0), bd = the hash shift. */
function defCtx(R,l,bd,D){
 const by=20+bd;let rb=-1;
 if(R[3]&&l-R[3].x>=4)rb=3;else for(let i=0;i<R.length;i++)if(l-R[i].x>=4){rb=i;break}
 const P=[],N=[];R.forEach((r,i)=>{if(i!==rb)(r.y>=by?P:N).push(i)});
 const srt=a=>a.sort((p,q)=>Math.abs(R[q].y-by)-Math.abs(R[p].y-by)||p-q);srt(P);srt(N);
 const fd=bd>0?-1:bd<0?1:0,st=P.length>N.length?1:N.length>P.length?-1:((D&&(D.id==='bear2'||D.id==='under')&&R[4]&&rb!==4?(R[4].y>=by?1:-1):0)||fd||1)   /* v3.64 BALANCE 11 change 2: 46 BEAR 2 on a balanced set sets its strength to the TE's side; #883: UNDER too, its Sam stands by the tight end */,dir=D&&D.mir==='F'&&fd?fd:st,S=st>0?P:N,W=st>0?N:P,map={};
 const has=nm=>{if(nm==='RB')return rb>=0?rb:null;const m=nm.match(/^([SW])#(\d)$/);if(!m)return null;const v=(m[1]==='S'?S:W)[+m[2]-1];return v==null?null:v};
 const nms=(D&&D.names)||[];for(const nm of nms){const v=has(nm);if(v!=null)map[nm]=v}
 const used=new Set(Object.values(map)),spare=[0,1,2,3,4].filter(i=>i<R.length&&!used.has(i)).sort((p,q)=>(p===rb)-(q===rb)||Math.abs(R[q].y-by)-Math.abs(R[p].y-by)||p-q);
 for(const nm of nms)if(map[nm]==null)map[nm]=spare.length?spare.shift():(rb>=0?rb:3);
 const ix=nm=>{if(map[nm]!=null)return map[nm];const v=has(nm);return v!=null?v:(rb>=0?rb:3)};
 return{by,dir,st,rb,S,W,ix}}
/* the roster follows the scheme: DL 3 to 7, 11 in all (BASIC schemes are 4-3-4, so nothing changes there) */
function fitRoster(D){
 if(!D||!D.p||!G)return;
 const n={DL:0,LB:0,DB:0};for(const s of D.p)n[s.r]++;
 const arr={DL:G.dl,LB:G.lb,DB:G.db},side=G.dfo?'me':'op';let ch=false;
 for(const k of['DL','LB','DB']){const a=arr[k];while(a.length>n[k]){a.pop();ch=true}
  while(a.length<n[k]){const e=mk(k,Math.min(G.los+4,109),20);dress(e,side,a.length);a.push(e);ch=true}}
 if(ch)G.defs=[...G.dl,...G.lb,...G.db]}
/* a new scheme can ask for two defenders on one spot (a dy far past the sideline clamps): push them apart across the field until every pair is a yard apart */
function sepDef(a){
 for(let it=0;it<60;it++){let mv=false;
  for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j],dx=q.x-p.x,dy=q.y-p.y,d=Math.hypot(dx,dy);
   if(d>=1.52)continue;mv=true;const g=(1.56-d)/2+.02,sg=Math.abs(dy)<1e-6?(j%2?1:-1):(dy>0?1:-1);
   p.y=clamp(p.y-sg*g,1.5,38.5);q.y=clamp(q.y+sg*g,1.5,38.5)}
  if(!mv)break}
 for(const d of a){d.x0=d.x;d.y0=d.y}}
/* v3.13 PROTECTION counts rushers against blockers (the owner's rock-paper-scissors goal, claude/pixel-pigskin-counter-chart.md). blockers = the 5 linemen plus any receiver on a block route within 7 yards of the QB (screen blockers out wide do not count); spare = blockers - rushers. A 4-man rush against 5 linemen (spare 1) is 1.0, as before. Equal, or more rushers than blockers: .85 (#732: the one too many is not blocked at all, p2.js rushInit). Each extra blocker adds .1, up to 1.4. RUSHT stays for anything that reads it. */
const PROT={step:.1,max:1.4};
/* v3.16: the receivers protT counts as blockers (a block route within 9.5 yards of the QB; none at all on a screen). protT and blockFree use the same list. */
function protBl(){const by=G.qb?G.qb.y:20,bl=G.recs.filter(r=>r.route==='block'),off=r=>r.yb!=null?r.yb-20:r.y-by;   /* off = how far from the QB as the play is drawn (r.yb, set in setRoutes): a hash start squeezes the short side, and a wide screen blocker pushed to the sideline would look closer than 12 yards */
 return bl.some(r=>Math.abs(off(r))>12)?[]:bl.filter(r=>Math.abs(off(r))<=9.5)}
/* v3.16 (owner, Dec 10): a man defender on a back or tight end who stays in to block is not wasted. BLK_READ seconds after the snap (a read delay) he lets him go and drops to a short hole (BLK_DEP yards past the ball, centered on the ball's y, see blockFree) and plays it as a zone defender (zoneStep). Before the snap he is on his man as normal (the defense cannot know). He never rushes (protT is set at the snap and stays). Only the blockers protT counts: a screen's wide blockers keep their man defender. No random numbers. */
const BLK_READ=.5,BLK_DEP=6,BLK_W=6,BLK_SIDE=3;
function blockFree(p){if(p.bf||p.t<BLK_READ)return;p.bf=1;p.fr=[];
 const fr=[];for(const r of p.pbl||[]){const i=G.cover.findIndex(c=>c[1]===r);if(i<0)continue;fr.push(G.cover[i][0]);G.cover.splice(i,1)}
 /* v3.17: the hole is centered on the ball's y at the snap (G.qb.y: it follows the hash starts) and is not moved toward the blocker. One freed defender takes the center; two take 3 yards to each side of the ball at the same depth (the one lower on the field takes the lower side, so they do not cross). */
 fr.sort((a,b)=>a.y-b.y);const cy=G.qb?G.qb.y:20,off=fr.length===2?[-BLK_SIDE,BLK_SIDE]:fr.map((_,k)=>(k-(fr.length-1)/2)*2*BLK_SIDE);
 fr.forEach((d,k)=>{G.zone.push([d,{dep:BLK_DEP,y:clamp(cy+off[k],2,38),w:BLK_W}]);p.fr.push(d)})}
function protT(){const by=G.qb?G.qb.y:20,rush=G.rush.length,blk=5+protBl().length,sp=blk-rush;   /* v3.15: a blocker counts within 9.5 yards (was 7: the inline TE sits 8.5-9 away); any blocker wider than 12 yards = a screen, no blockers count */return Math.min(PROT.max,1+PROT.step*(Math.max(sp,0)-1))}   /* #834: one rule; even or too few blockers: .9 (was .85 by hand) */
let DEFFORCE=null,LOOKFORCE=null;
/* v2.41: THEIR BLITZ. The defending team's record (styOpp, p4/lg.js) has blitz -1..+1. With blitz 0 (every team without a personality) defLean is exactly 1, the sums and the one random draw are what they were, so seeded games play as before.
   blitz > 0: a scheme that sends an extra rusher (a linebacker or back with as:null) gets weight x(1 + .5 x blitz) (a full blitz team: 1.5x). blitz < 0: a pure zone scheme (no rusher, no man cover) gets x(1 + .5 x |blitz|) (GROUND AND POUND, -.2: 1.1x). */
function defBlitz(){try{const o=typeof styOpp==='function'?styOpp():null;return o&&typeof o.blitz==='number'?o.blitz:0}catch(e){return 0}}
/* v3.07: R = how many rush BEYOND the four down linemen (a 3-man rush is -1), M = how many cover a man (banjo and green dog count), Z = the zone droppers; the originals give the same numbers as before */
function defRMZ(s){if(s.rmz)return s.rmz;let n=0,M=0,Z=0;for(const x of (s.p||[{},{},{},{},...s.lb,...s.db])){if(!x.as)n++;else if(x.as.m!=null||x.as.mn!=null||x.as.bj!=null||x.as.gd!=null)M++;else Z++}return s.rmz={R:n-4,M,Z}}
function defLean(s,b){if(!b)return 1;const{R,M}=defRMZ(s);
 if(b>0)return R>0?1+.5*b:1;return R===0&&M===0?1-.5*b:1}
/* v2.56: THEY NOTICE HOW YOU PLAY. G.mem keeps my last 8 snaps of THIS game as [r,d,name]: r = 'p' pass or 'r' run, d = 1 for a pass whose called play goes MEM_DEEP yards or more past the line, name = the called play (the random call's own play when the call is RANDOM). It rides in the mid-game snapshot (gs.js), never in a save, and a new game starts it empty. Not kept in an online game (OL.on).
   Before each of my snaps pickWeighted leans the family weights by what the last snaps looked like (nothing before the 3rd snap; nothing for a mixed caller):
   t = 0 below 5 of 8 one way, .5 at 5 of 8, 1 at 8 of 8. The favored family gets x(1 + (LV-1) t), LV = 1.1 at level 1 up to 1.6 at level 10 (level 5: 1.32). passes: zone, man and PREVENT; runs: 46 BEAR and the pressure schemes; deep passes: every two-deep scheme (hi 2). The same play 3 of the last 4: the cards that are best against it get x(1 + 1.5 (LV-1)) (1.15 at level 1, 1.9 at level 10) and the next three x(1 + .75 (LV-1)). All of it stacks with the v2.41 blitz lean. The hint line (G.lh) shows at 6 of 8 one way (75% with 6 or 7 snaps kept) or the same play 3 of 4; the same-play line comes first, then deep, pass, run. */
const MEM_N=8,MEM_DEEP=15;
function memAdd(type){try{if(!G||OL.on)return;const cp=callPlay(),n=cp?cp.name:(G.cpt?G.cpt.name:'');
 const m=G.mem||(G.mem=[]);m.push([type==='pass'?'p':'r',type==='pass'&&playDepth()>=MEM_DEEP?1:0,String(n||'').slice(0,24)]);while(m.length>MEM_N)m.shift();
 try{const pl=cp||G.cpt,k=type==='run'?'run':pl?playType(pl):'SHORT',ty=[tnOffType(k)];if(type!=='run'&&pl&&playMax(pl))ty.push('MAX');tnLog(G.tnO||(G.tnO={}),tnSits(tnCtx()),ty);if(type!=='run'&&pl)tnLogP(G.tnO,tnSits(tnCtx()),pl.name);cnSnapO(ty[0],tnSits(tnCtx()),type!=='run'&&pl?pl.name:'')}catch(e){quiet('df:memAdd',e)}   /* v3.96: the coach's note log (cn.js) */   /* v3.88: the tendency book (tn.js) */
 }catch(e){quiet('df:memAdd',e)}}
/* v3.88: the situation of the coming snap, for the tendency book */
function tnCtx(){const hr=G.ot?G.clock:G.clock>G.qLen*2?G.clock-G.qLen*2:G.clock;return{down:G.down,togo:Math.max(0,G.fd-G.los),los:G.los,hr,qLen:G.qLen}}
const tnLv=()=>{try{if(!G||OL.on)return 0;const l=tnLevel(DIFF());return l===1&&rkB()>=RKB.tn2?2:l}catch(e){return 0}};   /* v5.18: the ranked bot's strong read from rkB .4 (rating 700) */
const MEM_BEST={pd:[['c4','c6'],['t2','pv','c2']],ps:[['t2','c3'],['c4','c2','c6']],ru:[['c0','bear','six'],['fz','sb','b1']]};
function memLean(){
 if(!G||OL.on)return null;const m=G.mem;if(!Array.isArray(m)||m.length<3)return null;
 const N=m.length;let P=0,D=0;for(const x of m){if(x[0]==='p')P++;if(x[1])D++}
 const R=N-P,lv=1.1+(DIFF()-1)*.5/9,t=c=>{const p=c/N;return p<.625?0:.5+.5*Math.min(1,(p-.625)/.375)};
 const tp=t(P),tr=t(R),td=t(D);
 let same=null;{const last=m.slice(-4),c={};for(const x of last)if(x[2])c[x[2]]=(c[x[2]]||0)+1;
  for(const n in c)if(c[n]>=3){const mine=last.filter(x=>x[2]===n),pa=mine.filter(x=>x[0]==='p').length,dp=mine.filter(x=>x[1]).length;
   same=pa*2>=mine.length?(dp*2>=pa?MEM_BEST.pd:MEM_BEST.ps):MEM_BEST.ru;break}}
 if(!tp&&!tr&&!td&&!same)return null;
 const f=x=>1+(lv-1)*x,S=1+1.5*(lv-1),S2=1+.75*(lv-1),strong=c=>N>=6&&c/N>=.75;
 let hint=null;
 if(same)hint="THEY'VE SEEN THAT PLAY";else if(strong(D))hint="THEY'RE SITTING DEEP";else if(strong(P))hint="THEY'RE EXPECTING THE PASS";else if(strong(R))hint="THEY'RE EXPECTING THE RUN";
 const mult=s=>{let w=1;const fam=DC_FAM[s.id];
  if(tp&&(fam==='Z'||fam==='M'||fam==='V'))w*=f(tp);
  if(tr&&(fam==='P'||fam==='B'))w*=f(tr);
  if(td&&s.hi>=2)w*=f(td);
  if(same){if(same[0].includes(s.id))w*=S;else if(same[1].includes(s.id))w*=S2}
  return w};
 return{mult,hint}}
/* the schemes the computer may pick right now: the active set, and the goal-line fronts only on 3rd or 4th and 2 or less, or inside their 5 */
const dfSy=()=>!!G&&(G.down>=3&&Math.max(0,G.fd-G.los)<=2||G.los>=95),dfAI=c=>{const sy=dfSy(),rz=!!G&&!G.dfo&&(G.los>=80||COACH.pv&&!!G.recs&&!pvOK(c||dfCtx(false)));return DFA().filter(d=>(!d.sy||sy)&&!(rz&&(d.fam||DC_FAM[d.id])==='V'))};   /* #698, #716: PREVENT guards the field behind it; inside the 20 there is none, whoever picks (level 5 picks by weights and still called it) */
/* v3.13: every pick, at every level, also leans by the SITUATION (defSit: down and distance, the clock and score, what you have called lately): weight x e^(SIT_K x score), the score held to -3..4, so a good call for the spot is a few times likelier and a bad one rarer; nothing is forced. */
const SIT_K=.5;
/* COACH IQ: PREVENT belongs to a lead late in a half with field behind it. Ahead by 3 or less at the end of the game a field goal is enough for the other side, so from the 45 on he plays ordinary defense */
const fgBeats=c=>c.ld>0&&c.ld<=3&&c.los>=45&&(G.half||G.clock<=G.qLen*2);
const pvOK=c=>c.ld>0&&c.hr<=G.qLen*(c.ld>=9?2/3:1/3)&&!fgBeats(c);
function pickWeighted(mine,only){const b=defBlitz(),L=tnLv()?null:memLean(),c=G&&G.recs&&!G.dfo?dfCtx(!!mine):null;if(G&&L)G.lh=L.hint;let t=0;const A=only?dfAI(c).filter(only):dfAI(c),W=s=>(mine&&c&&!dfSpecialOK(s,c)?0:1)*(G&&G.htA==='deep'&&(s.hi|0)>=2?HT_DEEP:1)*(s.w||1)*defLean(s,b)*(L?L.mult(s):1)*(c?Math.exp((SIT_K+RKB.sit*rkB())*clamp(defSit(s,c),-3,4)):1);if(!A.length)return pickWeighted(mine);for(const s of A)t+=W(s);let r=grn()*t;for(const s of A){r-=W(s);if(r<=0)return s}return A[0]}
/* v3.88: the share of the pick weights a test gets (the counter family's base share, without the read) */
function pwShare(test){const b=defBlitz(),c=G&&G.recs&&!G.dfo?dfCtx(false):null,A=dfAI(),W=s=>(s.w||1)*defLean(s,b)*(c?Math.exp(SIT_K*clamp(defSit(s,c),-3,4)):1);let t=0,k=0;for(const s of A){const w=W(s);t+=w;if(test(s))k+=w}return t?k/t:0}
/* ---------- difficulty (v1.51): 1-10, 5 is the normal game. It only changes the defense ---------- */
const DIFF0=()=>clamp(Math.round(S.diff||5),1,10),DIFF=()=>clamp(DIFF0()-ezDrop(),1,10),rkOf=()=>G?G.rk||G.ko||null:null,DK=()=>DIFF()-5+(rkOf()&&rkOf().frac||0);   /* #622: rkOf = a RANKED game's or a KNOCKOUT game's rating record (ko.js); a round easier than level 1 has a frac under 0 */   /* v5.14 (#245): a ranked game at rating 437 plays level 4 moved .37 toward level 5 */   /* v3.40: DIFF is the level the game plays (the PLAY NOW game and the first league game play lower, tu.js ezDrop); DIFF0 is the saved setting */
/* v5.18 RANKED v3 JOB C (#265, owner: 'smarter bot at higher ranks'): from PLATINUM (rating 500) the ranked bot coaches smarter, ramping to full at 1000 (rkB() 0 -> 1):
   - the tendency read: the strong read (2 of the last 3 count) from rkB >= RKB.tn2; it reads faster (fade, fewer snaps needed) and calls the counter more (TN_CAP + RKB.cap);
   - the smart scheme picker takes its best call more often (+RKB.smart), the situation rules weigh more (SIT_K + RKB.sit), and it disguises more (+RKB.disg);
   - in exchange its OFFENSE's drives get less of the level's scoring boost (simOpp and the drive tilt use DKO() = DK() - RKB.trade x rkB()), so each 100 of rating
     stays about the same step for the bots (claude/pixel-pigskin-ranked-curve-265.md). Only ranked games (G.rk); every other game is unchanged. */
const RKB={on:true,lo:500,hi:1000,tn2:.4,cap:.10,fade:.10,minW:1,smart:.15,sit:.3,disg:.08,trade:.25};
const rkB=()=>RKB.on&&rkOf()&&rkOf().r!=null?clamp((rkOf().r-RKB.lo)/(RKB.hi-RKB.lo),0,1):0;
const DKO=()=>DK()-RKB.trade*rkB();
/* v2.65 LEVEL 5 = EVEN: EVEN = opponent-scoring offset; + makes the game easier, - harder; about 1.3 points of margin per unit; level 5 equal teams is set from the BOTS chat's level-even report (claude/pixel-pigskin-bots-level-even.md). It is used in TWO places only (simOpp and the drive context tilt in p3.js; the DIFFICULTY card shows the shifted number) and moves ONLY the opponent's scoring, not DK() itself or the five defense terms. Change it here. */
const EVEN=-1;
/* v3.71 DIFFICULTY YOU CAN SEE: five names over the ten levels (the numbers and the game logic are unchanged). LV_WHAT says only what the level really changes (dSpd, dReact, dSack, dDisg, the smarter calls, the opponent's drives). */
const DNAMES=['ROOKIE','ROOKIE','AMATEUR','AMATEUR','PRO','PRO','ALL-PRO','ALL-PRO','LEGEND','LEGEND'],lvName=n=>DNAMES[clamp(Math.round(+n||5),1,10)-1],dName=()=>lvName(DIFF0()),lvTxt=(n,d)=>lvName(n)+' · '+(d?(+n).toFixed(1):clamp(Math.round(+n||5),1,10));   /* v5.83 (#513): one form everywhere, the name then the number: "PRO · 5" */
const LV_WHAT="Higher levels: defenders are faster, react quicker, rush the passer harder, disguise more and call smarter defenses, and the other team's drives score more. Your own players don't change.";
const LV_LINE={ROOKIE:'Lots of open receivers. Good for learning.',AMATEUR:'Forgiving. Mistakes are usually not punished.',PRO:'The normal game.','ALL-PRO':'Tight coverage and more pressure.',LEGEND:'Every mistake is punished.'};
/* the level a game is playing at right now, as a label: "PRO", or "AMATEUR (first game)" while the first league game (or PLAY NOW) plays below the setting */
function lvNow(){try{const d0=DIFF0();if(!G)return lvTxt(d0);const soft=G.tut&&TUT.on&&TUT.soft,e=soft?Math.max(1,d0-(d0<=5?2:1)):DIFF(),f=G.ez&&e<d0;return lvTxt(e)+(f?' (first game)':'')}catch(e){return''}}   /* v5.83: the guided first drive's soft defense doesn't change the game's level */
/* the level the NEXT league game will play at (the GAME card): the first league game plays easier (tu.js ezDrop: two levels at 5 and below, else one) */
function lvNext(){try{const d=DIFF0();if(fgDue())return lvTxt(Math.max(1,d-(d<=5?2:1)))+' (first game)';return lvTxt(d)}catch(e){return''}}
/* the blowout question (logic only): a = the league's record {h:[margins], n:games since the last question, kk:KEEP IT answers in a row, ss:season it stopped}. Returns 'down', 'up' or ''. */
function lvAdjAsk(a,margin,season,style,diff){
 a.h=(a.h||[]).concat(margin).slice(-2);a.n=(a.n|0)+1;if(a.ss!=null&&a.ss!==season){a.ss=null;a.kk=0}
 if(style==='coach'||a.ss!=null||(a.n<3&&a.asked))return'';
 const two=a.h.length===2,dn=margin<=-21||two&&a.h.every(x=>x<=-14),up=margin>=21||two&&a.h.every(x=>x>=14);
 const q=dn&&diff>1?'down':up&&diff<10?'up':'';if(q){a.n=0;a.asked=1;a.h=[]}return q}
function lvAdjAnswer(a,keep,season){if(keep){a.kk=(a.kk|0)+1;if(a.kk>=2)a.ss=season}else a.kk=0}
/* #893 (Dec 30): set once more, after men who hold (#874) and the first man at the spot (#885). Level 5: top speed stays .93, reaction 1.35 -> 1.6, CT.on .53 -> .66 (p2.js). A level more: .015 as before, .10 (.07). Below level 5 a level moves more, .03 and .15, or a beginner who doesn't look yet loses more than he wins at level 1. Slower men at level 5 would do it too, but every deep ball behind them is then a touchdown */
/* #904 (Dec 31): once more, now that everybody goes to a ball in the air and a late man takes the angle (p2.js airAim): reaction 1.6 -> 1.8; above level 5 a level moves less, .01 and .06 (level 10 was won 3 of 100 times); below it more of the help is reaction (.25) and less is speed (.02), so one deep ball every down pays less at level 1 */
/* v6.61 (#846): the levels, set again on the right rules (#823, #824, #834, #836). LVD = [level 5, a level more, below level 5]: top speed, reaction delay; the sack clock stays as it was. Fitted so that a good and a simple passer win about as often as on live v6.41 at levels 1 to 10; a level moves less than before because the rules now do more */
const LVD={sp:[.93,.01,.02],re:[1.8,-.06,-.25]},lvd=a=>a[0]+DK()*a[DK()<0?2:1];
const dSpd=()=>G&&G.dfo?1:lvd(LVD.sp);     /* top speed of every defender */
const dReact=()=>G&&G.dfo?1:lvd(LVD.re);    /* defenders' reaction delay multiplier */
const SK_CAP=2;   /* v4.85 (Bots #202, owner: L9-10 rush too fast): the level's pass-rush speed-up stops at L7 (DK() capped at 2) */
const dSack=()=>G&&G.dfo?1:1-.05*Math.min(DK(),SK_CAP);     /* sack clock multiplier: lower = quicker pass rush */
const dDisg=()=>clamp((DISGUISE+.08*DK()+RKB.disg*rkB())*(typeof dsDis==='function'?dsDis():1),.1,.92);   /* v4.12: x the style's disguise (ds.js) */  /* how often the defense shows a disguised look */
/* smarter play calls: a defense score from the down, the distance, the field position and how deep your called play goes */
/* how deep the called play's routes go. Only memAdd reads it (it files the snap AFTER the call as long or short); pickDef and the pickers never do (v3.13). */
function playDepth(){let m=0;for(const r of G.recs){if(!r.path)continue;let x=r.x0;for(const p of r.path)x=Math.max(x,p.x);m=Math.max(m,x-G.los)}return m}
/* v3.13: the computer's defense does NOT look at the play you called (playDepth is gone from the call; G.mem is how it reads you: your LAST snaps, never this one). The context is what the defense can see: down, distance, field, the clock and the score, and what you have been doing. mine = the defense is MY side (AUTO on the defense phone), else the computer's. The lead is the defense's own. */
function dfCtx(mine){const hr=G.ot?G.clock:G.clock>G.qLen*2?G.clock-G.qLen*2:G.clock,ld=mine?G.me-G.op:G.op-G.me,m=Array.isArray(G.mem)?G.mem:[];
 let lg=0,sh=0;if(!tnLv())for(const x of m){if(x[0]==='p'){if(x[1])lg++;else sh++}}   /* v3.88: from level 3 the tendency book reads instead (one reader, not two) */   /* my last 8 snaps: a long throw (15+ yards) or a short one (a pass that went less than 15: quick game, middle, screens) */
 return{togo:Math.max(0,G.fd-G.los),los:G.los,down:G.down,hr,ld,late:hr<=G.qLen*2/3&&ld?(ld>0?1:-1):0,lg,sh}}
/* v3.13 SITUATION: one line per rule, first-guess weights (the owner tweaks after playing). R = rushers beyond four (a 3-man rush is -1), M = man cover, two = two-high. Nothing is forced; the sum is a score the pickers add to. */
const GL_Z=[.1,.3];
function defSit(d,c){
 const{R,M,Z}=defRMZ(d),two=d.hi>=2?1:0,fam=d.fam||DC_FAM[d.id],dr8=R<0?1:0,pr=Math.max(0,R);let s=0;
 if(c.down>=3&&c.togo>=7)s+=.6*two+.6*dr8+.5*pr;   /* 3rd or 4th and 7+: drop-8, two-high and pressure all up (the defense mixes) */
 if((c.down>=3&&c.togo<=2)||c.los>=95)s+=.8*(d.sy?1:0)+.4*M;   /* short yardage or inside the 5: the goal-line fronts and man */
 if(c.los>=90)s-=(c.los>=95?GL_Z[1]:GL_Z[0])*Z;   /* #698: few soft zones near the goal (NFL man cover: 88% inside the 5, 50% from the 6 to the 10, 25% in the open field) */
 if(COACH.pv&&fgBeats(c));else if((c.ld>=1&&c.ld<=8&&c.hr<=G.qLen/3)||(c.ld>=9&&c.hr<=G.qLen*2/3))s+=2.6*(fam==='V'?1:0)+1.2*dr8-1.5*pr;   /* a lead late: prevent and drop-8 strongly up, pressure strongly down */
 else if(c.ld<0&&c.hr<=G.qLen*2/3)s+=.6*pr; /* v4.42 (#101): late in a half = the last 2/3 of a quarter (was 120 s) */   /* trailing late: pressure up */
 if(c.lg>=5)s+=.5*two+.5*dr8;else if(c.sh>=5)s+=.4*M+.4*pr;   /* 5 of my last 8 were long: two-high and drop-8; 5 of 8 short or screens: man and pressure */
 return s}
/* smarter play calls: a defense score from the down, the distance, the field position, the clock and the score */
function defScore(d,c){
 const{R,M,Z}=defRMZ(d);
 const two=d.hi>=2?1:0;let s=0;
 if(c.down>=3&&c.togo>=7){}else if(c.togo>=8)s+=.8*two+.1*Z-1*R;else if(c.togo<=3)s+=.6*R+.3*M-.8*two;   /* v3.13: 3rd or 4th and 7+ is the mix in defSit */
 if(c.los>=88)s+=.4*M-.6*two+.3*R;
 if(c.late>0)s+=.5*two-.4*R;else if(c.late<0)s+=.4*R-.3*two; /* t4: late in a half, the defense that leads sits back, the one that trails brings pressure */
 return s+defSit(d,c)}
/* v3.07: the smart pickers see the active set; the goal-line fronts (gap8, gl62) are candidates only on 3rd or 4th and 2 or less, or inside the 5 */
/* #698: PREVENT guards the field behind it; inside the 20 there is none (an easy defense's bad call was PREVENT on 1 play in 4 inside the 5) */
function dfCand(c){return dfAI(c).map(d=>({d,s:defScore(d,c)+grn()*.3})).sort((a,b)=>b.s-a.s)}
function pickDef(){return dfVar(pickDef0())}   /* v4.05: the card, then the version it plays */
/* COACH IQ: two moments where the clock decides the call, on every level, before habits, style and score.
   LAST: one play is left before the half or the end, and a field goal is out of reach (or doesn't help): nobody gets behind them.
   RUN: he is behind by two scores at most in the last half quarter and I only want the clock to run: he crowds the line, 4 times in 5. Before, a top level sent eight men into coverage there: 1st and 10 rewards fewer rushers. A pass beats it, and that is the choice I have. */
const CO_DEF={last:{pv:5,drop8:3,c4:2},run:{bear:3,under:3,c3:1.5,b1:1,c0:1}},CO_RUNP=.8;
function coachDef(){if(!COACH.dc||!G||!G.recs||G.dfo||G.tut||G.trn||G.online||OL.on||G.pat||G.ot)return null;const c=dfCtx(false),h2=G.half||G.clock<=G.qLen*2;
 const last=c.hr<=5&&!(h2&&c.ld<0)&&(c.los<57||c.los<80&&h2&&c.ld>=4),run=!last&&h2&&c.ld<0&&c.ld>=-16&&G.clock<=G.qLen*.5&&!(c.down>=3&&c.togo>=7)&&!dfSy();
 if(!last&&!(run&&grn()<CO_RUNP))return null;const W=CO_DEF[last?'last':'run'],L=DFA().map(d=>[d,W[dfxAdv()?dfBasicId(d.id):d.id]||0]).filter(x=>x[1]);let t=0;for(const x of L)t+=x[1];if(!t)return null;
 let u=grn()*t;for(const x of L){u-=x[1];if(u<0)return x[0]}return L[L.length-1][0]}
function pickDef0(){
 if(G){G.lh=null;G.tnPP=null}   /* v4.00: tnPP = the play read fired this snap; v2.56: the lean hint (see pickWeighted) */
 if(G&&G.tut&&TUT.on&&TUT.soft)return DEFD.find(d=>d.id==='c3');   /* v3.46: the guided drive: a 4-man rush and soft zone (COVER 3), no blitz, no disguise, until the first score */
 if(DEFFORCE)return DFA().find(d=>d.id===defId(DEFFORCE))||pickWeighted();
 try{const r=coachDef();if(r)return r}catch(e){quiet('df:coachDef',e)}
 try{const r=tnPick();if(r)return r}catch(e){quiet('df:pickDef0',e)}   /* v3.88: the tendency read (tn.js) */
 try{const r=dsPick();if(r)return r}catch(e){quiet('df:pickDef0',e)}   /* v4.12: the opponent's defensive style (ds.js) */
 return pickDefBase()}
/* the pick without the tendency read (v3.88: split out so the read can measure its base share) */
function pickDefBase(){
 const k=DK();if(k===0||!G.recs)return pickWeighted();
 const c=dfCtx(false);
 const cand=dfCand(c);
 if(k>0){if(grn()<Math.min(.75+RKB.smart*rkB(),k*.15+RKB.smart*rkB()))return cand[grn()<.7?0:1].d}
 else if(grn()<-k*.12)return cand[cand.length-1-(grn()<.5?1:0)].d; /* an easy defense sometimes makes a bad call */
 return pickWeighted()}
/* v3.88 THE TENDENCY READ: from level 3, when the book has a read for the coming snap's situation, the counter family is called outright with the chance tnQ, so that
   the counter ends near TN_CAP (40% mild, 50% at the top two levels) of the picks, never much more. The situation rules come first: no read at the goal line or short
   yardage fronts (dfSy), and none when the defense leads late (prevent). G.tnR keeps the read for the halftime line and the tests. */
const TN_HINT={SHORT:'A SHORT PASS',MIDDLE:'A PASS OVER THE MIDDLE',LONG:'A DEEP PASS',SCREEN:'A SCREEN',RUN:'THE RUN'};
/* #874 PIXEL: what would be called without the read, the team's style too (dsPick), as pickDef0 does it. Without the style the count was wrong at the top levels: the smart picks alone are half man or drop-8, so a habit was never answered there with those, and the style then called something else */
const tnBase=()=>{let r=null;try{r=dsPick()}catch(e){quiet('df:tnBase',e)}return r||pickDefBase()};
function tnPick(){const lv=tnLv();if(G)G.tnPP=null;if(!lv||!G||!G.recs||G.dfo||G.tut)return null;
 const c=dfCtx(false);if(dfSy()||c.late>0)return null;
 try{const pr=tnReadPlay(G.tnO,tnSits(tnCtx()));G.tnRP=pr;   /* v4.00: a favorite PLAY first; its counter if it's available and legal here, else the next one, else the type read */
  if(pr){const t0=tnPlTest(pr.play),test=t0&&(s=>{const{R,M}=defRMZ(s);return t0(s.fam||DC_FAM[s.id],s.hi|0,R,M)&&dfSpecialOK(s,c)});   /* #870, #893: answered with every call that is good against that kind of play */
   if(test){const lh="THEY'RE EXPECTING "+pr.play;G.lh=lh;let k=0;const N=TN.samp;for(let i=0;i<N;i++)if(test(pxNew()?pickDefBase():tnBase()))k++;G.lh=lh;
    if(grn()<tnQ(TN_CAP[lv]+RKB.cap*rkB()+(G.htP&&G.htP===pr.play?HT_CAP:0),k/N)){const d=pickWeighted(false,test);if(d&&test(d)){G.tnPP=pr.play;return d}}return null}}}catch(e){quiet('df:tnPick',e)}
 const rd=tnRead(G.tnO,tnSits(tnCtx()),lv===2,TN_OFF);G.tnR=rd;if(!rd)return null;
 const t0=tnCounterDef(rd.type);if(!t0)return null;const test=s=>{const{R,M}=defRMZ(s);return t0(s.fam||DC_FAM[s.id],s.hi|0,R,M)&&dfSpecialOK(s,c)};
 G.lh="THEY'RE EXPECTING "+(TN_HINT[rd.type]||'IT');
 let k=0;const N=TN.samp,lh=G.lh;for(let i=0;i<N;i++)if(test(pxNew()?pickDefBase():tnBase()))k++;G.lh=lh;   /* the counter's share without the read, measured (the smart picker and the weights both count) */
 const q=tnQ(TN_CAP[lv]+RKB.cap*rkB(),k/N);if(grn()<q)return pickWeighted(false,test);
 return null}
/* v2.22-t4: AUTO on the defense phone. It does not know the offense's play (that stays secret), so it scores only what the phone does know:
   down, distance, field position, the clock and the score. Most picks follow the best two; the rest stay random so it is not predictable. */
/* v3.68: the SPECIAL calls only where they belong (the defense phone's AUTO online and DEFENSE ONLY): PREVENT only when my side leads in the last 2 minutes of a half; the bear / goal-line fronts only at the goal line (5 yards or less) or on short yardage (2 or less) */
function dfSpecialOK(d,c){if(!c)return true;const f=d.fam||DC_FAM[d.id];if(f==='V')return c.hr<=G.qLen*2/3&&c.ld>0;if(f==='B')return(100-c.los)<=5||c.togo<=2;return true}
function pickSit(){
 if(DEFFORCE)return DFA().find(d=>d.id===defId(DEFFORCE))||pickWeighted();
 const c=dfCtx(true);
 const cand=dfCand(c).filter(x=>dfSpecialOK(x.d,c));
 if(grn()<clamp(.55+.05*DK(),.25,.8))return cand[grn()<.65?0:1].d;
 return pickWeighted(true)}
/* DISGUISE: before the snap the defense lines up in a "look" (the alignment of another scheme) and at the
   snap the defenders rotate into the scheme they really play (G.def). Roughly half the snaps are disguised.
   LOOKS lists believable looks for each real scheme: two-high shells rotate into one-high and the reverse. */
const DISGUISE=.5;
/* looks are always a plain base shell. A two-high real defense (hi 2) usually shows a one-high look and the
   reverse; blitzes, man and zero schemes show a base shell too, so pressure comes from a normal-looking front */
const SHELLS=['c1','c3','t2','c4','c2'];
function pickLook(real){
 if(LOOKFORCE==='none'||G&&G.tut&&TUT.on&&TUT.soft)return real;
 if(real.p.some(s=>s.r==='DB'&&!s.as))return real;   /* a back who rushes is already at linebacker depth: no disguise */
 if(LOOKFORCE){const f=DEFD.find(d=>d.id===defId0(LOOKFORCE));return f||real}
 if(grn()>=dDisg())return real;
 const hi=id=>DEFD.find(d=>d.id===id).hi>=2,rh=real.hi>=2;
 const opp=SHELLS.filter(id=>id!==real.id&&hi(id)!==rh),any=SHELLS.filter(id=>id!==real.id);
 const id=pick(opp.length&&grn()<.7+.04*DK()?opp:any);return DEFD.find(d=>d.id===id)||real}
/* v4.02 DEFENDERS WHO CHEAT (bulletin #35; claude/pixel-pigskin-prompt-safety-mistakes.md). At most one mistake a snap, only on the computer's defense:
   SAFETY UP ('S'): one deep-zone defender (a zone 15+ yd deep, zone schemes only, Tampa 2's mike included) lines up and plays CHEAT_DY yd shallower
   (his spot, his landmark and the start of his cushion). CORNER INSIDE ('C'): one of the two widest DBs lines up CHEAT_IN yd inside (toward the ball);
   in zone his zone's center moves inside, in man he plays CHEAT_IN yd inside his receiver all route (d.chIn). Breaking on the ball is unchanged.
   The chance a snap by level is CHEAT_P (L1..L10), half each kind (whichever exists). CHEAT_K scales it: 0 = off, and then no draw at all (the old game).
   Not on disguised snaps (skipped: carrying it through the rotation is messy), goal-line fronts, prevent, inside the opponent's 15, DEFENSE ONLY, online or the guided drive.
   Drawn from G.rs (grn). G.chk = the kind, G.chzD = the scheme, G.chz = the scheme slot (corner: chosen in alignDef from G.chc), G.chD = the defender, G.chDy = the corner's shift. */
/* v4.03 (bulletin #39): a third kind, LB CROWD ('L'): every off-ball LB (2.5+ yd off the line) lines up CHEAT_LB yd closer (no closer than 1.5 yd, never on a teammate),
   and on pass plays his zone is CHEAT_LB yd shallower (min 1.5). The kind split is CHEAT_SPLIT (SAFETY UP 40, CORNER INSIDE 40, LB CROWD 20), whichever exists.
   Like the others it is rolled at every snap's set-up, so it shows on run and play-action snaps too. G.chLB = the LBs who crowd. */
const CHEAT_P=[.35,.30,.25,.22,.18,.15,.12,.09,.07,.05],CHEAT_DY=5,CHEAT_IN=6,CHEAT_LB=4,CHEAT_SPLIT=[.4,.8];let CHEAT_K=1;
function chDeep(D){const o=[];(D.p||[]).forEach((s,i)=>{const a=s.as;if(!a)return;const z=a.z||a.zr||a.dp;if(z&&z[0]>=15)o.push(i)});return o}
function chPick(){if(!G)return;G.chk=null;G.chz=null;G.chzD=null;G.chD=null;G.chDy=0;G.chTp=0;G.chLB=null;
 if(G.dfo||G.tut||(typeof OL!=='undefined'&&OL.on)||!G.recs)return;const D=G.def;if(!D||!D.p||(G.look&&G.look!==D))return;
 const f=D.fam||DC_FAM[D.id];if(f==='B'||f==='V'||G.los>=85)return;
 const pr=CHEAT_P[clamp(DIFF(),1,10)-1]*CHEAT_K*(typeof dsCh==='function'?dsCh():1);   /* v4.12: x the style's cheats (ds.js) */if(!(pr>0))return;
 if(grn()>=pr)return;const ix=f==='Z'?chDeep(D):[],cb=(D.p||[]).filter(s=>s.r==='DB').length>=2;const lb=(D.p||[]).some(s=>s.r==='LB'),rk=grn(),SP=typeof dsSplit==='function'?dsSplit():CHEAT_SPLIT;let k=rk<SP[0]?'S':rk<SP[1]?'C':'L';   /* v4.03: three kinds */
 if(k==='L'&&!lb)k='C';if(k==='S'&&!ix.length)k='C';if(k==='C'&&!cb)k=ix.length?'S':lb?'L':null;if(!k)return;
 G.chk=k;G.chzD=D;if(k==='S')G.chz=ix[Math.min(ix.length-1,Math.floor(grn()*ix.length))];else G.chc=grn()<.5?0:1}
/* #698 (owner, Dec 29: 'press at goal line etc?'): HOW DEEP A DEFENDER GOES. One rule for the line-up, the zones and the man cover: the field ends at 110, and near the goal nobody needs the back of the end zone.
   DF_DEEP = [yards to go, farthest x at the line-up, farthest x of a man with nobody to cover]; NFL, deepest back past the line: inside the 5 5.7 at the snap and 7.0 at the throw, from the 6 to the 10 8.7 and 10.7.
   DF_IN = the farthest x while covering somebody. */
const DF_IN=108.4,DF_DEEP=[[5,103,104],[10,102,103.5],[20,106,106]];
const dfDeep=k=>{const g=100-G.los;for(const q of DF_DEEP)if(g<=q[0])return q[k];return k===1?109:108};
/* #799: last of all, no two men on one spot: over a stack both men in man line up across from receivers who stand right behind each other. Any two (not both linemen) closer than STK_MIN go a yard and a half apart, side by side (deeper would look like a corner who stands off). */
const STK_MIN=1;
function stkSep(a){const dl=G.dl||[];for(let it=0;it<20;it++){let mv=false;for(let i=0;i<a.length;i++)for(let j=i+1;j<a.length;j++){const p=a[i],q=a[j],pl=dl.includes(p),ql=dl.includes(q);if(pl&&ql)continue;const dx=q.x-p.x,dy=q.y-p.y;if(Math.hypot(dx,dy)>=STK_MIN)continue;mv=true;
  const g=Math.sqrt(Math.max(0,2.25-dx*dx))-Math.abs(dy)+.01,s=Math.abs(dy)<1e-6?1:Math.sign(dy);p.y=clamp(p.y-(pl?0:ql?s*g:s*g/2),1.5,38.5);q.y=clamp(q.y+(ql?0:pl?s*g:s*g/2),1.5,38.5);p.y0=p.y;q.y0=q.y}if(!mv)break}}
function alignDef(){
 const rs0=G.rs;let tr=false;try{tr=dfTrips()}catch(e){quiet('df:dfTrips',e)}
 const l=G.los,R0=G.def,D=G.look||R0,cx=dfDeep(1),cl=x=>Math.min(x,cx);
 fitRoster(R0);if(tr)G.rs=rs0;   /* #859: SOLO has a fifth DB; dressing him draws numbers, and a new call at the line must draw none */
 /* v3.07: all 11 come from the scheme's list (the look's list when a look is shown; both have 11, paired in order DL, LB, DB). The 14 originals give the same spots as the old FM table plus the old LB and DB spots. */
 const bd=BD(),X=defCtx(G.recs,l,bd,D),all=G.defs;
 D.p.forEach((s,i)=>{const d=all[i];if(!d)return;const q=s.al(l,G.recs,bd,X);d.x=d.x0=cl(q.x);d.y=d.y0=clamp(q.y,1.5,38.5);d.vx=d.vy=0;if(s.r==='DL'){const by=20+bd;d.y=d.y0=by+(d.y-by)*DL_K}
  /* #753: the sign: the linebackers near the goal line */
  const gl=s.r==='LB'&&s.as&&(s.as.z?s.as.z[0]<15:s.as.zr)?zGoal(D):0;if(gl&&(gl<0||gl<=8))d.x=d.x0=l+(gl<0?Math.min(d.x-l,Math.max(1.5,-gl)):Math.max(3.5,gl))});   /* v4.29: the defensive line squeezes in with the tighter offensive line (p2.js OL_K) */
 try{rotAlign(D,all)}catch(e){quiet('df:alignDef',e)}   /* v4.10: the deep defenders rotate to the trips (rob.js) */
 G.chD=null;G.chDy=0;G.chLB=null;if(G.chk&&G.chzD===R0&&D===R0){   /* v4.02: the defender who cheats */
  if(G.chk==='L'){const m=[];D.p.forEach((s,i)=>{const d=all[i];if(s.r!=='LB'||!d||d.x-l<2.5)return;   /* v4.03: the LBs crowd the line */
    for(const dx of[CHEAT_LB,CHEAT_LB-1,CHEAT_LB-2]){const nx=Math.max(l+1.5,d.x-dx);if(all.every(e=>e===d||Math.hypot(e.x-nx,e.y-d.y)>=1.2)){d.x=d.x0=nx;m.push(d);break}}});
   if(m.length){G.chLB=m;G.chD=m[0]}}
  else if(G.chk==='S'){const d=all[G.chz];if(d){for(const k of[0,1,2]){const nx=Math.max(l+3,d.x-CHEAT_DY+k);if(all.every(e=>e===d||Math.hypot(e.x-nx,e.y-d.y)>=1.2)){d.x=d.x0=nx;G.chD=d;break}}}}   /* v4.12: never onto a teammate (5 yd up, else 4, else 3, else no cheat); the rotation to trips can put an LB under him */
  else{const by=20+bd,w=[];D.p.forEach((s,i)=>{if(s.r==='DB'&&all[i]&&Math.abs(all[i].y-by)>=8)w.push(i)});w.sort((a,b)=>Math.abs(all[b].y-by)-Math.abs(all[a].y-by));const two=w.slice(0,2).sort((a,b)=>all[a].y-all[b].y);
   const i=two[Math.min(two.length-1,G.chc|0)];if(i!=null){const d=all[i],s=Math.sign(by-d.y)||1,y0=d.y;   /* he never lands on a teammate: 6 yd, else 4, else no cheat */
   for(const dy of[CHEAT_IN,CHEAT_IN-2]){const ny=clamp(y0+s*dy,1.5,38.5);if(all.every(e=>e===d||Math.hypot(e.x-d.x,e.y-ny)>=1.5)){d.y=d.y0=ny;G.chz=i;G.chDy=ny-y0;G.chD=d;break}}}}}
 if(D.nw||cx<109)sepDef(all);   /* #698: with the deep men closer, no two on one spot, in the first 14 schemes too */
 try{tlAlign(D,all,l,bd)}catch(e){quiet('df:alignDef',e)}
 try{clAlign(D,all,l,bd)}catch(e){quiet('df:alignDef',e)}try{dbAlign(D,all,l)}catch(e){quiet('df:alignDef',e)}   /* #673: PIXEL's corners tight or off (rob.js) */
 try{motReapply()}catch(e){quiet('df:alignDef',e)}
 stkSep(all);try{PIQ.line()}catch(e){quiet('df:iq',e)}}   /* v4.48: after a CHECK > SWAP the motion man and the defenders who moved stay on their motion spots (mo.js) */   /* v4.11: the blitz tell / bluff walk-up and the safety clue (tl.js), after the spacing */
/* hand out the assignments at the snap of a pass */
function assignDef(){
 const D=G.def;fitRoster(D);G.cover=[];G.zone=[];G.rush=[];G.bjs=null;
 const bd=BD(),X=defCtx(G.recs,G.los,bd,D),ros=G.defs,bj=[];
 const go=(d,a)=>{if(!a){G.rush.push(d);return}
  if(a.m!=null)G.cover.push([d,G.recs[a.m]]);
  else if(a.mn!=null)G.cover.push([d,G.recs[X.ix(a.mn)]]);
  else if(a.z)G.zone.push([d,{dep:a.z[0],y:bd?clamp(a.z[1]+bd,2,38):a.z[1],w:a.z[2]}]);   /* v3.06: a zone's center moves with the ball */
  else if(a.zr)G.zone.push([d,{dep:a.zr[0],y:clamp(X.by+X.dir*a.zr[1],2,38),w:a.zr[2]}]);   /* v3.07: an underneath zone is measured from the ball and mirrors with the strength */
  else if(a.dp)G.zone.push([d,{dep:a.dp[0],y:X.dir>0?a.dp[1]:40-a.dp[1],w:a.dp[2]}]);       /* v3.07: a deep zone sits at an absolute spot (mirrored as 40-y) */
  else if(a.bj!=null){G.cover.push([d,G.recs[X.ix(a.bj)]]);bj.push(d)}
  else if(a.gd!=null){const r=G.recs[X.ix(a.gd)];if(r.route==='block')G.rush.push(d);else G.cover.push([d,r])}}   /* green dog: he rushes when his man blocks, covers him when he goes out */
 /* v3.42 BALANCE 10: with a disguised look the 11 stand on the LOOK's spots, so each real job goes to the defender of the same role (DL, LB, DB) nearest the spot the real scheme would have used (least total distance per role group, every order tried; at most 7). No look: unchanged. */
 let rr=ros;
 if(G.look&&G.look!==D){rr=ros.slice();const sp=D.p.map(s=>s.al(G.los,G.recs,bd,X)),grp={};
  D.p.forEach((s,i)=>{if(ros[i])(grp[s.r]=grp[s.r]||[]).push(i)});
  for(const k in grp){const I=grp[k],ds=I.map(i=>ros[i]);let best=null,bc=1e9;
   const pm=(a,u)=>{if(a.length===I.length){let c=0;for(let j=0;j<a.length;j++){const q=sp[I[j]],d=ds[a[j]];c+=Math.hypot(d.x-q.x,d.y-q.y)}if(c<bc){bc=c;best=a.slice()}return}
    for(let j=0;j<I.length;j++)if(!u[j]){u[j]=1;a.push(j);pm(a,u);a.pop();u[j]=0}};
   pm([],[]);I.forEach((i,j)=>rr[i]=ds[best[j]])}}
 D.p.forEach((s,i)=>go(rr[i],s.as));
 try{rotAssign()}catch(e){quiet('df:assignDef',e)}   /* v4.10: the deep zones rotate to the trips (rob.js) */
 if(G.chD&&G.chzD===D&&rr===ros){const z=G.zone.find(q=>q[0]===G.chD);   /* v4.02: the cheat carries into his job */
  if(G.chk==='S'){if(z&&z[1].dep>=15){z[1].dep-=CHEAT_DY;z[1].ch=CHEAT_DY}}
  else if(G.chk==='L'){for(const d of G.chLB||[]){const q=G.zone.find(e=>e[0]===d);if(q){const o=q[1].dep,n=Math.max(1.5,o-CHEAT_LB);q[1].ch=(q[1].ch||0)+(o-n);q[1].dep=n}}}   /* v4.03: their zones 4 yd shallower */
  else if(z)z[1].y=clamp(z[1].y+G.chDy,2,38);else if(G.cover.some(c=>c[0]===G.chD))G.chD.chIn=G.chDy}
 if(bj.length>=2)G.bjs={d:bj,y0:bj.map(d=>G.cover.find(c=>c[0]===d)[1].y),done:0,by:X.by,dir:X.dir};
 /* v1.46: if no defender is on the RB, the linebacker closest to him drops his zone and covers him man to man */
 const rb=G.recs[3];
 if(!G.cover.some(c=>c[1]===rb)){let best=null,bd=99;for(const z of G.zone){if(!G.lb.includes(z[0]))continue;const q=Math.abs(z[0].y-rb.y);if(q<bd){bd=q;best=z}}
  if(best){G.zone.splice(G.zone.indexOf(best),1);G.cover.push([best[0],rb])}}
 /* v1.62: the tight end gets a defender too. Measured before: he was the open man twice as often as a wide receiver (49% vs about 24% more than 4.5 yards from anyone, 70 to 84% against the blitzing schemes) because no scheme covers him man to man. The nearest linebacker who is in a zone drops it and covers him; if every linebacker is rushing or on the RB, the nearest blitzer comes off the rush (as long as 5 or more still rush) */
 const te=G.recs[4];
 /* #738: not when he runs deep into a deep man's zone; then the linebacker keeps his own */
 const teD=(te.path||[]).slice().sort((a,b)=>b.x-a.x)[0],teO=teD&&teD.x>=G.los+12&&G.zone.some(a=>a[1].dep>=15&&Math.abs(teD.y-a[1].y)<a[1].w);
 if(!teO&&!G.cover.some(c=>c[1]===te)){let best=null,bd=99;
  for(const z of G.zone){if(!G.lb.includes(z[0]))continue;const q=Math.abs(z[0].y-te.y);if(q<bd){bd=q;best=z}}
  if(best){G.zone.splice(G.zone.indexOf(best),1);G.cover.push([best[0],te])}
  else{let bl=null,b2=99;for(const lb of G.lb)if(G.rush.includes(lb)){const q=Math.abs(lb.y-te.y);if(q<b2){b2=q;bl=lb}}
   if(bl&&G.rush.length>=5&&!KEEP5.includes(D&&D.id)){G.rush.splice(G.rush.indexOf(bl),1);G.cover.push([bl,te])}}}
 /* v3.64 (BALANCE CHANGES 11, change 1): man defenders swap receivers when that saves 3+ yards in all (sideways counts double; banjo pair left alone; up to 7 men, every order tried); then a man defender 12+ yards across from his man (8+ from the RB, #738: his flat goes away from him, COVER 1 BLITZ) trades jobs with a non-DL rusher within 6 yards of that man (8 for the RB) */
 {const bjs=G.bjs?G.bjs.d:[];const M=G.cover.filter(c=>!bjs.includes(c[0]));const cost=(d,r)=>Math.abs(d.y-r.y)+.5*Math.abs(d.x-r.x);if(M.length>=2&&M.length<=7){const ds=M.map(c=>c[0]),rs=M.map(c=>c[1]);let base=0;M.forEach(c=>base+=cost(c[0],c[1]));let best=null,bc=base-3;const pm=(a,u)=>{if(a.length===rs.length){let t=0;for(let j=0;j<a.length;j++)t+=cost(ds[j],rs[a[j]]);if(t<bc){bc=t;best=a.slice()}return}for(let j=0;j<rs.length;j++)if(!u[j]){u[j]=1;a.push(j);pm(a,u);a.pop();u[j]=0}};pm([],[]);if(best)M.forEach((c,j)=>{c[1]=rs[best[j]]})}
   for(const c of G.cover){if(bjs.includes(c[0]))continue;const r=c[1];if(Math.abs(c[0].y-r.y)<(r===rb?8:12))continue;let sw=null,sd=r===rb?8:6;for(const q of G.rush){if(G.dl.includes(q))continue;const dy=Math.abs(q.y-r.y);if(dy<sd){sd=dy;sw=q}}if(sw){G.rush.splice(G.rush.indexOf(sw),1,c[0]);c[0]=sw}}}
 /* v3.09 (BALANCE CHECK): the 29 new schemes only. A receiver nobody is on (no man defender, and his route never enters a zone by zoneStep's own test: a flat behind the line never does) gets the nearest underneath zone defender man to man, as v1.46 and v1.62 do for the RB and the TE. BASIC never comes here. */
 if(D.nw){const l=G.los,pts=r=>{const o=[{x:r.x,y:r.y}];let a=o[0];for(const q of (r.path||[])){const n=Math.max(1,Math.ceil(Math.hypot(q.x-a.x,q.y-a.y)));for(let k=1;k<=n;k++)o.push({x:a.x+(q.x-a.x)*k/n,y:a.y+(q.y-a.y)*k/n});a=q}return o};
  const on=r=>G.cover.some(c=>c[1]===r)||G.zone.some(zz=>{const z=zz[1],dp=z.dep>=15,xa=dp?l+z.dep-9:l+1,xb=dp?1e9:l+z.dep+4;return pts(r).some(p=>Math.abs(p.y-z.y)<z.w&&p.x>=xa&&p.x<=xb)});
  for(let pass=0;pass<2;pass++)for(const r of G.recs){if(r.route==='block'||on(r))continue;
   let best=null,bd=99;for(const z of G.zone){if(z[1].dep>=15)continue;const q=Math.abs(z[0].y-r.y);if(q<bd){bd=q;best=z}}
   if(best){G.zone.splice(G.zone.indexOf(best),1);G.cover.push([best[0],r])}}}
 try{PIQ.vary()}catch(e){quiet('df:vary',e)}}
/* v3.07 BANJO: 0.5 s after the snap the defenders of one group re-match by where the receivers went: the one who broke farthest OUT of the group goes to the outside defender, the one who broke farthest IN to the inside defender, the third to the deep defender. Called every frame of a pass from p2.js. */
function banjoStep(p){
 const B=G.bjs;if(!B||B.done||p.t<.5)return;B.done=1;
 const cs=B.d.map(d=>G.cover.find(c=>c[0]===d)).filter(Boolean);if(cs.length<2)return;
 const rs=cs.map(c=>c[1]),out=r=>B.dir*(r.y-B.by);
 const ds=cs.slice().sort((a,b)=>b[0].x0-a[0].x0),deep=ds[0],rest=ds.slice(1).sort((a,b)=>out({y:b[0].y0})-out({y:a[0].y0}));   /* deepest defender, then outside before inside */
 const rr=rs.slice().sort((a,b)=>out(b)-out(a)),mid=rr.length>2?rr.splice(1,rr.length-2):[];   /* rr = [farthest out, ..., farthest in]; mid = the receivers between */
 const order=[...rest.slice(0,1),...rest.slice(1)];
 if(cs.length===2){order[0][1]=rr[0];deep[1]=rr[rr.length-1];return}
 order[0][1]=rr[0];order[1][1]=rr[rr.length-1];deep[1]=mid[0]}
/* zone defenders: cover a receiver who enters the zone, else drop to the spot */
/* v3.25 (balance-changes-5): in the four fake blitzes the dropping lineman is slow (DROP_DL of normal speed in every zone move, including breaking on the ball) so a short throw is not always covered. Other schemes unchanged. */
const FAKE_BLITZ=['creep','bfire','fzdrop','sbdrop'],DROP_DL=.55;
/* #726: the men underneath guard the line that counts when it is 5 to 13 yd away: the goal line on any down, the sticks on 3rd and 4th; what is caught 4 yd or more short of it they leave and tackle */
/* #753 (owner, Dec 29: whether they guard the goal line or play in front of it comes from the call, so you have to read it). 13 yd or less from the goal line: TWO deep safeties (d.hi 2) = the men underneath stand ON the line (+ its distance); one or none = they come up and play IN FRONT of it, 3 yd short, so the end zone behind them is open (a minus). alignDef lines the linebackers up the same way, by the look he is shown. */
const zGoal=D=>{const g=100-G.los;return g>13?0:((D&&D.hi)|0)>=2?g:-Math.max(1.5,g-3)};
const zHold=()=>{const t=G.fd-G.los,z=zGoal(G.def);return z||(G.down>=3&&t>=5&&t<=13?t:0)};
function zoneStep(d,z,p,dt){
 if(G.def&&FAKE_BLITZ.includes(G.def.id)&&G.dl&&G.dl.includes(d))dt*=DROP_DL;
 const l=G.los;
 if(p.phase==='air'){const q=airAim(d,p,d.spd/COV_K);steer(d,q[0],q[1],d.spd/COV_K,45,dt);mv(d,dt);return}   /* #726: a zone man looks at the QB: he sees the ball at once and runs at his own full speed */
 if(p.dbl&&p.dbl.d===d&&dbStep(d,p,dt))return;   /* #694: the second man on the favorite receiver (rob.js) */
 if(d.cl&&clStep(d,z,p,dt))return;   /* #673: a tight corner takes the short route first (rob.js) */
 if(p.rob&&robStep(d,p,dt))return;   /* v4.10: the robber jumps read #1's lane (rob.js) */
 const deep=z.dep+(z.ch||0)>=15,h0=deep?0:zHold(),hl=Math.max(0,h0),hd=h0<0?Math.min(z.dep,-h0):h0&&100-l<=13?h0:Math.max(z.dep,h0);if(hd!==z.dep)z={...z,dep:hd};   /* #726 */
 const xa=deep?l+z.dep-9:hl?l+hl-4:l+1,xb=l+z.dep+(deep?14:4);
 let tgt=null,bd=99;
 /* v1.62: a deep zone defender picks the deepest receiver in his area (not just the nearest), stays 2.5 yards over the top of him and closes at 90% speed (was 55%); shallow zones close at 65% */
 /* v2.68: a deep zone defender takes the DEEPEST receiver in his zone, however far away (the 9-yard distance gate and the nearness weighting are gone: two receivers on one side no longer pulled him up to the short one); a shorter route only gets him when nobody is deeper. Shallow zones are unchanged */
 /* v2.93: a DEEP zone defender has no back edge to his box (a go route that ran past it used to be dropped, and he steered back toward the line) and keeps a LOCK on his receiver (d.zl, tied to this play so it is clear at every snap): he keeps him while he stays past xa and within 4 yards of the box sides, and only a deeper receiver in the box takes the lock. Shallow zones are unchanged */
 if(deep&&d.zl&&d.zl.p!==p)d.zl=null;
 if(p.t>d.delay+.3){
  if(deep){
   const lk=d.zl&&d.zl.r;
   /* v3.32: he looks 3 yards wider than his box for receivers past 10 yards. #912: he stays with the deepest one, and between two as deep takes the one nearest to him; until then the man who looked most open counted too, so a corner left the go man for the dig 7 yd inside */
   {let bs=-99;for(const r of G.recs){if(r.route==='block'||!(Math.abs(r.y-z.y)<z.w+(r.x>=l+10?3:0)&&r.x>=xa))continue;const sc=(r.x-l)-.05*Math.abs(r.y-d.y);if(sc>bs){bs=sc;tgt=r}}}
   if(lk&&lk.x>=xa&&Math.abs(lk.y-z.y)<z.w+4&&(!tgt||tgt.x<=lk.x))tgt=lk;
   d.zl=tgt?{p,r:tgt}:null}
  else for(const r of G.recs){const dy=Math.abs(r.y-z.y);if(r.route==='block'||r.x<xa||r.vx>3&&zPass(d,r)||!(dy<z.w||dy<z.w+3&&!zoneOther(d,r))||!(r.x<=xb||r.x<=l+z.dep+11&&!zoneOther(d,r)&&!zPass(d,r)))continue;const q=dst(d,r);if(q<bd){bd=q;tgt=r}}}
 /* v2.93: he holds his cushion (up to 4 yards) and never comes back toward the receiver: 2.5 yards over the top at least, plus a little for a receiver still running away */
 if(tgt&&deep){ /* v2.99: a second receiver in the same box at least 10 yards out: aim between the two, 60% toward the deeper one; and run at least as fast as a man DB on that receiver */
  let oth=null;for(const r of G.recs)if(r!==tgt&&Math.abs(r.y-z.y)<z.w&&r.x>=xa&&r.x>=l+10&&(!oth||r.x>oth.x))oth=r;
  const ay=tgt.y; /* v3.32: he plays the one receiver instead of splitting two */
  /* v3.01: while the receiver comes at him (vx>3) he is never pulled forward */ steer(d,Math.min(DF_IN,Math.max(tgt.x+(z.ch?-1:1),Math.min(dfDeep(2),Math.max(tgt.vx>3?d.x:Math.min(d.x,tgt.x+4),tgt.x+(z.ch?-1:CUSH)+Math.max(0,tgt.vx||0)/6)))),ay,d.spd,24,dt)   /* #716: he holds his ground until his receiver is CUSH yd away (he ran back from the snap); a safety who came up (z.ch) is passed before he turns */}
 else if(tgt)steer(d,tgt.vx>3&&d.x>tgt.x+.5?Math.max(tgt.x+.5,d.x):tgt.x+.5,tgt.y,d.spd,24,dt); /* v3.01: a receiver running past a shallow zone defender no longer pulls him forward */
 else if(deep){   /* #763 (owner: 'they drop a lot deeper than line to gain'): he drops over the deepest receiver near his zone, 7 yd while that one still runs, 5 once he stops, never past his own depth; before, to a fixed spot 18 yd deep whatever they did */
  let o=null;for(const r of G.recs)if(r.route!=='block'&&Math.abs(r.y-z.y)<z.w+4&&(!o||r.x>o.x))o=r;
  const w=Math.max(d.x0,Math.min(l+z.dep,o?o.x+(o.vx>3?7:5):l+10));steer(d,Math.min(w,d.x0+p.t*8,dfDeep(2)),z.y,d.spd*(w<d.x?.5:1),22,dt)} /* v2.99: a deep zone drops at 8 yd/s and .9 speed (was 6 and .7) */
 else{ /* v3.35: with nobody to cover, he sinks under the nearest receiver running past him in his lane (up to 6 yards deeper than his zone, 40% toward that receiver, .75 speed) instead of standing on his spot */
  let v=null;for(const r of G.recs)if(r.route!=='block'&&Math.abs(r.y-z.y)<z.w+3&&r.x>l+z.dep&&(!v||r.x<v.x))v=r;
  if(v&&p.t>.6)steer(d,Math.min(v.x-1,l+z.dep+6,dfDeep(2)),z.y*.6+v.y*.4,d.spd,22,dt);else steer(d,Math.min(l+z.dep,d.x0+p.t*6,dfDeep(2)),z.y,d.spd,22,dt)}
 mv(d,dt)}
/* v2.99: true when another pass defender (zone or man) is within 5 yards of receiver r; a shallow zone defender only trails a deep route up to l+dep+11 when nobody else is on him */
function zoneOther(d,r){for(const a of G.zone)if(a[0]!==d&&dst(a[0],r)<5)return true;for(const a of G.cover)if(a[0]!==d&&dst(a[0],r)<5)return true;return false}
/* #738: a deep zone man has him: a short zone lets him go once he runs deep and takes the short man in or beside his zone */
const zPass=(d,r)=>G.zone.some(a=>a[0]!==d&&a[1].dep>=15&&Math.abs(r.y-a[1].y)<a[1].w+2&&a[0].x>r.x-1);

/* v2.62: DIFFICULTY IN THIS GAME: every factor the level and the upgrades apply right now (SETTINGS in a game, and the leave-game panel) */
function dfCard(){
 try{
  if(!S)return'';
  const k=DK(),pc=x=>(x>=0?'+':'')+Math.round(x*100)+'%',lv=x=>(x>=0?'+':'')+(Math.round(x*10)/10)+' LEVELS',sh=upShift(),t=teamPower(),ex=!!S.sbx,
  row=(a,b,c)=>`<div class="dfr"><span>${sc(a)}</span><b>${sc(b)}</b></div>${c?`<div class="sm spdn">${sc(c)}</div>`:''}`;
  return`<div class="stg dfc"><div class="sm stt">${sc('DIFFICULTY IN THIS GAME')}</div>`+
   row('LEVEL',dName()+' ('+DIFF0()+')','5 is the normal game. It changes the defense and how much the other team scores.')+
   (devOn()?   /* v3.37: the detail rows are for the developer switch */
   row('DEFENDER SPEED',pc(dSpd()/LVD.sp[0]-1))+row('DEFENDER REACTION',dReact()===LVD.re[0]?'NORMAL':pc(LVD.re[0]/dReact()-1)+' QUICKER')+row('PASS RUSH',pc(1/dSack()-1)+' QUICKER')+row('DISGUISED LOOKS',Math.round(dDisg()*100)+'% OF PLAYS')+
   row('OPPONENT SCORING',lv(k-EVEN),'Their drives score more as the level goes up.'):'')+
   (ex?row('UPGRADES','NOT USED','A scrimmage ignores upgrades.'):row('UPGRADES',lv(Math.max(0,sh)),'Upgrades make opponents play harder.'+(t>0?' Your upgrades count as '+Math.round(t)+' credits.':'')))+
   (!ex&&sh<0?row('HELP FOR A WEAK TEAM',lv(sh),'Your team is weaker than the league, so the opponent plays a little easier.'):'')+
   `</div>`}catch(e){return''}}

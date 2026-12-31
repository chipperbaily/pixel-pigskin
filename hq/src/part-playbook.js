/* ---------- HQ 0.10: PLAYBOOK. View only for now. The routes are drawn exactly the way the phone game works them out (the route tree and routePath are copied from the game's
   play designer, pd.js, unchanged), so a diagram here is the diagram on the phone. Two sources: the game's standard library (embedded below as data) and,
   when a league was opened from a game save, that save's own playbook (S.plays). A cloud league carries no playbook yet, so it shows the library.
   Editing needs plays stored in the cloud league (lg-cloud + rules + the phone), which is a later, shared change. ---------- */
var PB = (function(){
  var RT = [{t:'flat',n:'1',l:'FLAT',d:10},{t:'slant',n:'2',l:'SLANT',d:9},{t:'comeback',n:'3',l:'COMEBACK',d:14},{t:'curl',n:'4',l:'CURL',d:10},{t:'out',n:'5',l:'OUT',d:10},{t:'in',n:'6',l:'IN',d:10},
    {t:'corner',n:'7',l:'CORNER',d:12},{t:'post',n:'8',l:'POST',d:12},{t:'go',n:'9',l:'GO',d:22},{t:'hitch',n:'0',l:'HITCH',d:6},{t:'opt',n:'O',l:'OPTION',d:5},{t:'sluggo',n:'L',l:'SLUGGO',d:22},{t:'stgo',n:'U',l:'STUTTER-GO',d:22},{t:'outup',n:'K',l:'OUT-AND-UP',d:22},{t:'block',n:'B',l:'BLOCK',d:0}];
  var RTD = {}; RT.forEach(function(r){ RTD[r.t] = r; });
  RTD.run = {t:'run', n:'R', l:'RUN', d:0};      /* the ball carrier's route on a run play: known to the drawing, never offered in the route grid (as pd.js v3.20) */
  var RUN_UP = 4;
  var PL = ['WR 1', 'WR 2', 'WR 3', 'RB', 'TE'], RC = ['#4ee08a', '#4ea3ff', '#ffd400', '#ff7ad9', '#c792ff'];
  var BASE = [[-1, 5], [-1, 35], [-1, 28], [-5, 15.5], [-1, 11]];
  function clamp(v, a, b){ return Math.max(a, Math.min(b, v)); }
  /* route tree -> points. Break direction: "outside" is toward the nearest sideline, FLIP reverses it */
  function routePath(sp, x, y, rn){
    var D = sp.d, o = (y < 20 ? -1 : 1) * (sp.f ? -1 : 1), pts = [], cont = true, px = x, py = y;
    function add(dx, dy){ px += dx; py = clamp(py + dy, 2, 38); pts.push({x:px, y:py}); }
    switch (sp.t){
      case 'go': if (sp.b != null){ add(4, 0); add(8, o * sp.b); add(Math.max(2, D - 12), 0); } else add(D, 0); break;      /* HQ 0.50, pd.js #855: b = he bends b yards on his way up */
      case 'sluggo': add(2, 0); add(2.5, -o * 1.6); add(D, o * 1.6); break;      /* v4.18: the double moves, and v4.09 OPTION: as pd.js */
      case 'stgo': add(5, 0); add(-.7, 0); add(D, 0); break;
      case 'outup': add(5, 0); add(.5, o * 3); add(D, 0); break;
      case 'opt': add(D, 0); cont = false; break;
      case 'flat':      /* HQ 0.49, pd.js #761: 2 yards past the line, out toward the sideline, and there he settles; on a screen he turns up the field as before */
        if (rn && rn.scr){ add(1.5, 0); add(1.5, o * D); break; }
        var l0 = x - sp.x, fx = l0 + (l0 >= 93 ? Math.max(2, 101 - l0) : 2), fe = o < 0 ? 4 : 36;
        add(1.5, 0); py = o < 0 ? Math.min(y, Math.max(4, py - D)) : Math.max(y, Math.min(36, py + D)); pts.push({x:fx, y:py});
        if (Math.abs(fe - py) > .5) pts.push({x:fx, y:fe}); cont = false; break;
      case 'slant': add(2, 0); add(D * .8, -o * D * .5); break;
      case 'hitch': add(D - Math.min(0, sp.x), 0);      /* HQ 0.50, pd.js #893: his depth counts from the line */
        add(-1.5, 0); cont = false; break;
      case 'curl': add(D, 0); add(-3.5, -o * 1.5); cont = false; break;
      case 'comeback': add(D, 0); add(-4.5, o * 3); cont = false; break;
      case 'out': add(D, 0); add(0, o * 8); if (py <= 2 || py >= 38) cont = false; break;      /* v4.37: at the sideline he stops */
      case 'in': add(D, 0); add(0, -o * 12); break;
      case 'corner': add(D, 0); add(8, o * 9); if (py <= 2 || py >= 38) cont = false; break;
      case 'post': add(D, 0); add(10, -o * 6); break;
      case 'run': if (rn && rn.h){ var hx = x - sp.x + rn.h[0], hy = clamp(20 + rn.h[1], 2, 38); pts.push({x:hx, y:hy}, {x:hx + RUN_UP, y:hy}); } else cont = false; break;     /* the hole (los + h[0], the ball's y + h[1]) and then 4 yards upfield, as pd.js v3.20 draws a run thumbnail */
      default: cont = false;
    }
    return {pts:pts, cont:cont};
  }
  function rnOf(p){ return p.run || (p.scr ? {scr:1} : null); }
  function mkSpec(t, x, y){ return {x:x, y:y, t:t, d:RTD[t].d, f:0}; }
  /* an entry of a play is a route type, or [type, depth, flip] */
  function mkPlay(name, a){ return {name:name, p:a.map(function(e, i){ var t = Array.isArray(e) ? e[0] : e, d = Array.isArray(e) ? e[1] : 0, f = Array.isArray(e) ? e[2] : 0, s = mkSpec(t, BASE[i][0], BASE[i][1]); if (d) s.d = d; if (f) s.f = 1; return s; }) }; }
  /* WR 1 (wide left), WR 2 (wide right), WR 3 (right slot), RB, TE (left, next to the tackle) */
  /* the game's standard library (HQ 0.49: 89 plays): the literal NFLC of pd.js v6.58, copied unchanged, so a rebuild swaps this block and nothing else. Besides name and p a play may carry:
     ds the card's line, scr:1 a screen, run:{k,c,h} a run (carrier c, -1 = the QB; hole h), pa:1 play action, qp:{k,s} the QB's rollout, nai:1 not in the computer's picks, sit when it is offered. */
  var NFLC=[
{name:'CORNER POST',ds:'Corner + post deep: beats Cover 3.',p:[{x:-1,y:5,t:'corner',d:14,f:0},{x:-1,y:35,t:'post',d:14,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'in',d:8,f:0}]},
{name:'TE SEAM',ds:'TE runs the deep middle; outs vs man.',p:[{x:-1,y:5,t:'out',d:8,f:0},{x:-1,y:35,t:'out',d:8,f:0},{x:-1,y:28,t:'curl',d:9,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:22,f:0}]},
{name:'DEEP CROSS',ds:'Deep crossers: good vs man coverage.',p:[{x:-1,y:5,t:'in',d:14,f:0},{x:-1,y:35,t:'in',d:10,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'WHEEL',ds:'RB wheel up the sideline: vs the blitz.',p:[{x:-1,y:5,t:'curl',d:10,f:0},{x:-1,y:35,t:'curl',d:10,f:0},{x:-1,y:28,t:'out',d:8,f:0},{x:-5,y:15.5,t:'go',d:16,f:0},{x:-1,y:11,t:'hitch',d:5,f:0}]},
{name:'DOUBLE POST',ds:'Two posts deep: beats Cover 3.',p:[{x:-1,y:5,t:'post',d:14,f:0},{x:-1,y:35,t:'post',d:14,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'CURL COMEBACK',ds:'Sideline comebacks: beats man.',p:[{x:-1,y:5,t:'curl',d:14,f:0},{x:-1,y:35,t:'comeback',d:16,f:0},{x:-1,y:28,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'out',d:6,f:0}]},
{name:'BUBBLE SCREEN',scr:1,ds:'Quick throw outside: beats a blitz.',p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'block',d:0,f:0},{x:-1,y:28,t:'flat',d:3,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'FLOOD',ds:'Flood one side: beats Cover 3.',p:[{x:-1,y:5,t:'post',d:12,f:0},{x:-1,y:35,t:'corner',d:14,f:0},{x:-1,y:28,t:'out',d:8,f:0},{x:-5,y:15.5,t:'flat',d:6,f:1},{x:-1,y:11,t:'in',d:5,f:0}]},
{name:'SAIL',ds:'Three levels outside: beats Cover 3.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'out',d:10,f:0},{x:-1,y:28,t:'corner',d:14,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'out',d:6,f:0}]},
{name:'SMASH',ds:'Corner + hitch: beats man coverage.',p:[{x:-1,y:5,t:'hitch',d:6,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'corner',d:12,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'corner',d:12,f:0}]},   /* v4.62 (Bots #161): the card says what it beats (man; it doesn't beat Cover 2) */
{name:'FOUR VERTS',ds:'Deep shots: beats Cover 3 and Cover 0.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'LEVELS',ds:'Two in-cuts: hits holes in a zone.',p:[{x:-1,y:5,t:'in',d:13,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'flat',d:10,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'DAGGER',ds:'Go clears it, dig behind: vs Cover 3.',p:[{x:-1,y:5,t:'curl',d:10,f:0},{x:-1,y:35,t:'in',d:15,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'go',d:18,f:0}]},
{name:'COMEBACKS',ds:'Comebacks outside: beats Cover 3.',p:[{x:-1,y:5,t:'comeback',d:16,f:0},{x:-1,y:35,t:'comeback',d:16,f:0},{x:-1,y:28,t:'comeback',d:14,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'MESH',ds:'Crossers: good vs man and the blitz.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'in',d:5,f:0},{x:-5,y:15.5,t:'flat',d:10,f:0},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'TRIPS SNAG',ds:'Quick snag triangle: beats Cover 3.',p:[{x:-1,y:4,t:'slant',d:9,f:0},{x:-1,y:37,t:'corner',d:14,f:0},{x:-2,y:33,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:29.5,t:'flat',d:6,f:0}]},
{name:'TRIPS FLOOD',ds:'Trips flood one side: beats Cover 3.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:37,t:'corner',d:16,f:0},{x:-2,y:33,t:'out',d:10,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:29.5,t:'flat',d:5,f:0}]},
{name:'TRIPS Y-CROSS',ds:'Deep crosser from trips: vs Cover 3.',p:[{x:-1,y:4,t:'in',d:5,f:0},{x:-1,y:37,t:'go',d:24,f:0},{x:-2,y:33,t:'curl',d:9,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:29.5,t:'in',d:16,f:0}]},
{name:'TRIPS STICK',ds:'Quick stick throws: beats the blitz.',p:[{x:-1,y:3,t:'go',d:22,f:0},{x:-1,y:37,t:'slant',d:9,f:0},{x:-2,y:7,t:'flat',d:6,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:10.5,t:'opt',d:5,f:0}]},   /* v4.09: the TE's stick is an OPTION route */
{name:'TRIPS WHEEL',ds:'Post + wheel deep: beats Cover 3.',p:[{x:-1,y:3,t:'post',d:16,f:0},{x:-1,y:37,t:'in',d:5,f:0},{x:-2,y:7,t:'go',d:18,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:10.5,t:'curl',d:10,f:0}]},
{name:'BUNCH MESH',ds:'Bunch rubs: beats man coverage.',p:[{x:-1,y:4,t:'in',d:6,f:0},{x:-1,y:33.5,t:'corner',d:13,f:0},{x:-3,y:31,t:'in',d:4,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-3,y:35.5,t:'flat',d:5,f:0}]},
{name:'BUNCH CORNER',ds:'Outside throws from a bunch: vs man.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:33.5,t:'out',d:16,f:0},{x:-3,y:31,t:'out',d:5,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-3,y:35.5,t:'corner',d:24,f:0}]},
{name:'BUNCH SCREEN',scr:1,ds:'Screen behind a bunch: beats a blitz.',p:[{x:-1,y:4,t:'block',d:0,f:0},{x:-1,y:33.5,t:'block',d:0,f:0},{x:-3,y:31,t:'flat',d:3,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-3,y:35.5,t:'block',d:0,f:0}]},
{name:'EMPTY SPACING',ds:'Five quick throws: beats the blitz.',p:[{x:-1,y:4,t:'stgo',d:22,f:0},{x:-1,y:37,t:'stgo',d:22,f:0},{x:-2,y:33,t:'curl',d:10,f:0},{x:-2,y:29.5,t:'opt',d:5,f:0},{x:-2,y:8.5,t:'curl',d:10,f:0}]},   /* v4.09: the slot's hitch is an OPTION route; v4.62 (Bots #161): the two outside hitches are hitch-and-go (stutter-go) */
{name:'EMPTY DIG',ds:'Deep dig in the middle: vs Cover 3.',p:[{x:-1,y:4,t:'in',d:15,f:0},{x:-1,y:37,t:'curl',d:10,f:0},{x:-2,y:33,t:'go',d:22,f:0},{x:-2,y:29.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'in',d:4,f:0}]},
{name:'EMPTY TOSSER',ds:'Slants + flats: quick vs the blitz.',p:[{x:-1,y:4,t:'hitch',d:6,f:0},{x:-1,y:37,t:'slant',d:8,f:0},{x:-2,y:33,t:'slant',d:6,f:0},{x:-2,y:29.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'flat',d:4,f:0}]},
{name:'STACK SWITCH',ds:'Stack release, deep corner: vs man.',p:[{x:-1,y:7.5,t:'in',d:6,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:32,t:'curl',d:10,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-3,y:7.5,t:'corner',d:16,f:0}]},
{name:'STACK SHOT',ds:'Deep post + dig: beats Cover 3.',p:[{x:-1,y:7.5,t:'post',d:18,f:0},{x:-1,y:37,t:'in',d:16,f:0},{x:-2,y:32,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-3,y:7.5,t:'hitch',d:5,f:0}]},
{name:'HEAVY SHOT',ds:'Post + corner deep: beats Cover 3.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-1,y:36,t:'corner',d:16,f:0},{x:-2,y:30.5,t:'in',d:8,f:0},{x:-8,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'curl',d:8,f:0}]},
{name:'HEAVY SEAMS',ds:'Two seams deep: beats Cover 0.',p:[{x:-1,y:4,t:'hitch',d:6,f:0},{x:-1,y:36,t:'hitch',d:6,f:0},{x:-2,y:30.5,t:'go',d:20,f:0},{x:-8,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'go',d:20,f:0}]},
{name:'Y-OVER',ds:'TE crosses deep: the middle vs zone.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'corner',d:14,f:0},{x:-2,y:8.5,t:'in',d:5,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:28.5,t:'in',d:14,f:0}]},
{name:'TE SHALLOW',ds:'Shallow crosser: good vs man.',p:[{x:-1,y:4,t:'in',d:14,f:0},{x:-1,y:37,t:'post',d:16,f:0},{x:-2,y:8.5,t:'flat',d:6,f:0},{x:-5,y:24.5,t:'hitch',d:4,f:0},{x:-1,y:28.5,t:'in',d:4,f:0}]},
{name:'SPREAD SPOT',ds:'Corners + hitches: beats man and the blitz.',p:[{x:-1,y:3.5,t:'hitch',d:6,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:32.5,t:'corner',d:10,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'corner',d:10,f:0}]},
{name:'SPREAD MILLS',ds:'Post over a dig: hits the middle vs the blitz.',p:[{x:-1,y:3.5,t:'curl',d:12,f:0},{x:-1,y:37,t:'post',d:18,f:0},{x:-2,y:32.5,t:'in',d:12,f:0},{x:-5,y:15.5,t:'hitch',d:4,f:0},{x:-2,y:8.5,t:'flat',d:5,f:0}]},
{name:'STICK NOD',ds:'Two go routes, quick sticks: vs blitz.',p:[{x:-1,y:3.5,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:32.5,t:'opt',d:5,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-2,y:8.5,t:'hitch',d:5,f:0}]},   /* v4.09: the trips-side slot reads (OPTION) */
{name:'2TE MESH',ds:'Short crossers: good vs man.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'curl',d:12,f:0},{x:-1,y:28.5,t:'in',d:4,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:11.5,t:'in',d:6,f:0}]},
{name:'2TE POSTS',ds:'Four deep: beats Cover 0 and Cover 3.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-1,y:37,t:'post',d:16,f:0},{x:-1,y:28.5,t:'go',d:20,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'go',d:20,f:0}]},
{name:'2TE RB SCREEN',scr:1,ds:'RB screen: beats a blitz.',p:[{x:-1,y:4,t:'block',d:0,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-1,y:28.5,t:'block',d:0,f:0},{x:-5,y:15.5,t:'flat',d:3,f:0},{x:-1,y:11.5,t:'block',d:0,f:0}]},
{name:'TIGHT CROSSERS',ds:'Crossers from a tight set: vs man.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:32.5,t:'corner',d:14,f:0},{x:-2,y:30.5,t:'in',d:5,f:0},{x:-5,y:15.5,t:'flat',d:6,f:0},{x:-1,y:28.5,t:'in',d:12,f:0}]},
{name:'TIGHT VERTS',ds:'Verticals from tight: deep vs Cover 3.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:32.5,t:'go',d:24,f:0,b:4},{x:-2,y:30.5,t:'go',d:22,f:0,b:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'go',d:20,f:0,b:-4}]},
{name:'TIGHT RUBS',ds:'Quick rubs: beats man and the blitz.',p:[{x:-1,y:4,t:'curl',d:10,f:0},{x:-1,y:32.5,t:'hitch',d:5,f:0},{x:-2,y:30.5,t:'slant',d:6,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'flat',d:4,f:0}]},
{name:'BUNCH L HILO',ds:'High-low in the middle: vs zone.',p:[{x:-1,y:9.5,t:'out',d:6,f:0},{x:-1,y:37,t:'post',d:14,f:0},{x:-3,y:7.5,t:'in',d:5,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-2.5,y:11.5,t:'in',d:12,f:0}]},
{name:'BUNCH L SHOT',ds:'Deep shots from a bunch: vs Cover 3.',p:[{x:-1,y:9.5,t:'go',d:24,f:0},{x:-1,y:37,t:'in',d:10,f:0},{x:-3,y:7.5,t:'corner',d:16,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-2.5,y:11.5,t:'post',d:14,f:0}]},
{name:'TIGHT L OVER',ds:'Deep over route: the middle vs zone.',p:[{x:-1,y:7.5,t:'go',d:24,f:0},{x:-1,y:37,t:'post',d:14,f:0},{x:-2,y:9.5,t:'in',d:6,f:0},{x:-5,y:24.5,t:'flat',d:6,f:0},{x:-1,y:11.5,t:'in',d:14,f:0}]},
{name:'TIGHT L QUICKS',ds:'Quick slants from tight: vs the blitz.',p:[{x:-1,y:7.5,t:'slant',d:8,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-2,y:9.5,t:'slant',d:6,f:0},{x:-5,y:24.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'flat',d:4,f:0}]},
{name:'TWINS MILLS',ds:'Posts over digs: the middle of Cover 3.',p:[{x:-1,y:9,t:'post',d:16,f:0},{x:-1,y:31,t:'post',d:16,f:0},{x:-1,y:28.5,t:'in',d:10,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'in',d:10,f:0}]},
{name:'TWINS SWITCH',ds:'Outs under go routes: vs man.',p:[{x:-1,y:9,t:'go',d:22,f:0},{x:-1,y:31,t:'go',d:22,f:0},{x:-1,y:28.5,t:'out',d:8,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'out',d:8,f:0}]},
{name:'STACKS MESH',ds:'Mesh + corners: vs man coverage.',p:[{x:-1,y:9,t:'in',d:5,f:0},{x:-3,y:29,t:'corner',d:14,f:0},{x:-1,y:29,t:'in',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-3,y:9,t:'corner',d:14,f:0}]},
{name:'STACKS VERTS',ds:'Two deep from stacks: beats Cover 0.',p:[{x:-1,y:9,t:'hitch',d:5,f:0},{x:-3,y:29,t:'go',d:22,f:0},{x:-1,y:29,t:'hitch',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-3,y:9,t:'go',d:22,f:0}]},
{name:'SPLIT FLARE',ds:'Curls + flats: safe short throws vs Cover 3.',p:[{x:-1,y:4,t:'curl',d:10,f:0},{x:-1,y:37,t:'curl',d:10,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-5,y:15.5,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'in',d:8,f:0}]},
{name:'SPLIT SEAMS',ds:'Three deep: beats Cover 3.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-5,y:24.5,t:'flat',d:4,f:0},{x:-5,y:15.5,t:'hitch',d:4,f:0},{x:-1,y:28.5,t:'go',d:18,f:0}]},
{name:'SPLIT SLANTS',ds:'Two slants: a fast throw vs the blitz.',p:[{x:-1,y:4,t:'slant',d:8,f:0},{x:-1,y:37,t:'slant',d:8,f:0},{x:-5,y:24.5,t:'flat',d:4,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11.5,t:'curl',d:8,f:0}]},
{name:'SPLIT SCREEN',scr:1,ds:'Split-back screen: beats a blitz.',p:[{x:-1,y:4,t:'block',d:0,f:0},{x:-1,y:37,t:'hitch',d:6,f:0},{x:-5,y:24.5,t:'flat',d:5,f:0},{x:-5,y:15.5,t:'flat',d:3,f:0},{x:-1,y:11.5,t:'block',d:0,f:0}]},
{name:'WING CROSS',ds:'Crossers under a deep post: vs man.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:31,t:'in',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'in',d:12,f:0}]},
{name:'WING FLAT',ds:'Flats + out: the sideline vs man.',p:[{x:-1,y:4,t:'curl',d:10,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-2,y:31,t:'flat',d:4,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'out',d:10,f:0}]},
{name:'DBL WING MESH',ds:'Double mesh: crossers vs man.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-2,y:11.5,t:'in',d:5,f:0},{x:-2,y:31,t:'in',d:5,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'corner',d:14,f:0}]},
{name:'DBL WING DEEP',ds:'Three deep from wings: vs Cover 3.',p:[{x:-1,y:4,t:'post',d:16,f:0},{x:-2,y:11.5,t:'go',d:20,f:0},{x:-2,y:31,t:'go',d:20,f:0},{x:-7,y:20.5,t:'flat',d:4,f:0},{x:-1,y:28.5,t:'curl',d:8,f:0}]},
{name:'WIDE SWING',scr:1,ds:'RB swings outside: vs the blitz.',p:[{x:-1,y:4,t:'go',d:22,f:0},{x:-1,y:37,t:'go',d:22,f:0},{x:-4,y:30,t:'flat',d:5,f:0},{x:-4,y:10,t:'flat',d:5,f:0},{x:-1,y:28.5,t:'in',d:10,f:0}]},
{name:'WIDE CROSS',ds:'Twin posts + crossers: vs Cover 3.',p:[{x:-1,y:4,t:'post',d:14,f:0},{x:-1,y:37,t:'post',d:14,f:0},{x:-4,y:30,t:'in',d:6,f:0},{x:-4,y:10,t:'in',d:6,f:0},{x:-1,y:28.5,t:'go',d:18,f:0}]},
/* v3.15 MAX PROTECT (library plays 60-62; owner Dec 10: "te should be able to be included in max protect"): the back and/or the tight end stay in to block (7 or 6 blockers with the 5 linemen), see protT in df.js. They beat the blitz and 3rd-and-long pressure (longer sack clock) and lose to drop-8 and two-high zones (only 3-4 receivers against 7-8 droppers) and to quick-down short yardage (slow routes). Base alignment, so the defense meets nothing new. */
{name:'MAX POST DIG',ds:'Max protect: post + dig, time to throw vs the blitz.',p:[{x:-1,y:5,t:'post',d:18,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'in',d:14,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'MAX SHOT',ds:'Max protect: deep shots vs the blitz.',p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'corner',d:18,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'MAX LEVELS',ds:'Max protect: mid throws vs pressure.',p:[{x:-1,y:5,t:'in',d:14,f:0},{x:-1,y:35,t:'out',d:12,f:0},{x:-1,y:28,t:'curl',d:12,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'in',d:10,f:0}]},
/* v3.20 RUN PLAYS AND PLAY ACTION (library plays 63-68; owner, Dec 10: "add some more run plays"). run:{k,c,h}: k = dive | toss | draw | jet, c = the ball carrier's index (3 = RB, 2 = WR3), h = [dx, dy] the hole, dx yards past the line, dy from the ball's y (FLIP mirrors dy); the carrier's route is 'run'. pa:1 = a play-action pass (the QB fakes for PA_T, the linebackers and near safeties step up for PA_FREEZE, see p2.js). Base alignment; the defense meets nothing new. */
{name:'DIVE',ds:'Inside run: short yardage.',run:{k:'dive',c:3,h:[1,-2.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'TOSS',ds:'Outside run: gets to the edge.',run:{k:'toss',c:3,h:[0,-11]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'DRAW',ds:'Delayed run: beats a hard pass rush.',run:{k:'draw',c:3,h:[1,0]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'curl',d:12,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'curl',d:10,f:0}]},
{name:'JET SWEEP',ds:'Fast sweep to the edge: vs prevent.',run:{k:'jet',c:2,h:[1,-9]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-3.5,y:24,t:'run',d:0,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'PA POST',ds:'Fake run, then deep: vs run defenses.',pa:1,p:[{x:-1,y:5,t:'post',d:18,f:0},{x:-1,y:35,t:'curl',d:14,f:0},{x:-1,y:28,t:'in',d:12,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'PA SEAMS',ds:'Fake run, seams deep: vs run defenses.',pa:1,p:[{x:-1,y:5,t:'out',d:12,f:0},{x:-1,y:35,t:'out',d:12,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'go',d:20,f:0}]},
{name:'POWER',ds:'Guard pulls and leads: vs bear fronts.',run:{k:'power',c:3,h:[1,-4.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-6.5,y:20,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'QB SNEAK',ds:'QB push behind center: 1 yard to go.',run:{k:'sneak',c:-1,h:[1,0]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:22,f:0},{x:-5,y:20,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'READ OPTION',ds:'QB reads the end: he crashes, keep it; he stays, give it.',run:{k:'read',c:3,h:[1,3]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:18.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},   /* v3.81: READ OPTION (libv 10) */
/* v4.08 SINGLE WING (owner, Dec 12; bulletin #43; libv 11). Strong side LEFT, where the library's TE stands (FLIP mirrors it): the QB is the tailback, 5 yd deep and 1 yd to the weak side,
   and takes a direct snap; the fullback (RB, 4 yd deep) and the blocking back (WR 2, behind the tackle-TE gap) lead off tackle with the backside guard pulling (as POWER);
   the TE and the wingback (WR 3, outside the TE) block down; WR 1 is the split end on the weak side, running a go. The QB carries (c -1). */
{name:'SINGLE WING',ds:'Direct snap to the tailback, two backs lead off tackle.',run:{k:'wing',c:-1,h:[1,-7.5]},p:[{x:-1,y:35,t:'go',d:22,f:0},{x:-2,y:12.5,t:'block',d:0,f:0},{x:-2,y:9,t:'block',d:0,f:0},{x:-4,y:19.5,t:'block',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
/* v4.18 (#66): libv 13. nai:1 = not in the computer's picks yet (NFLR, DEFENSE ONLY, the brain) until Bots tunes them; sit:'end' = HAIL MARY, shown in the last 0:10 of a half (Build) */
{name:'SLUGGO',ds:'Slant fake, then deep: beats man and corners who jump the slant.',nai:1,p:[{x:-1,y:5,t:'sluggo',d:22,f:0},{x:-1,y:35,t:'sluggo',d:22,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'STUTTER GO',ds:'Hitch fake, then deep: beats man and squatting corners.',nai:1,p:[{x:-1,y:5,t:'stgo',d:22,f:0},{x:-1,y:35,t:'stgo',d:22,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'OUT AND UP',ds:'Out fake, then deep: beats corners who jump the out.',nai:1,p:[{x:-1,y:5,t:'outup',d:22,f:0},{x:-1,y:35,t:'outup',d:22,f:0},{x:-1,y:28,t:'hitch',d:6,f:0},{x:-5,y:15.5,t:'flat',d:4,f:0},{x:-1,y:11,t:'curl',d:8,f:0}]},
{name:'INSIDE ZONE',ds:'Inside run: hit the other inside gap.',nai:1,run:{k:'dive',c:3,h:[1,1.5]},p:[{x:-1,y:5,t:'go',d:22,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'block',d:0,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'STRETCH',ds:'Outside run: quick to the edge.',nai:1,run:{k:'toss',c:3,h:[0,-7]},p:[{x:-1,y:5,t:'block',d:0,f:0},{x:-1,y:35,t:'go',d:22,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'run',d:0,f:0},{x:-1,y:11,t:'block',d:0,f:0}]},
{name:'HAIL MARY',ds:'Everyone deep: the last play of a half.',nai:1,sit:'end',p:[{x:-1,y:5,t:'go',d:24,f:0},{x:-1,y:35,t:'go',d:24,f:0},{x:-1,y:28,t:'go',d:24,f:0},{x:-5,y:15.5,t:'go',d:22,f:0},{x:-1,y:11,t:'go',d:24,f:0}]},
{name:'SPRINT OUT',ds:'QB sprints out, flat-out-corner: beats the blitz.',qp:{k:'roll',s:1},p:[{x:-1,y:5,t:'in',d:12,f:0},{x:-1,y:35,t:'corner',d:14,f:0},{x:-1,y:28,t:'out',d:10,f:0},{x:-5,y:15.5,t:'flat',d:8,f:1},{x:-1,y:11,t:'go',d:18,f:0}]},   /* v4.93 (#208): rollouts; qp = the QB's path (p2.js ROLL / BOOT) */
{name:'ROLL SMASH',ds:'Roll out, hitch under a corner: beats the blitz and drop 8.',qp:{k:'roll',s:1},p:[{x:-1,y:5,t:'go',d:20,f:0},{x:-1,y:35,t:'hitch',d:6,f:0},{x:-1,y:28,t:'corner',d:12,f:0},{x:-5,y:15.5,t:'flat',d:8,f:1},{x:-1,y:11,t:'in',d:6,f:0}]},
{name:'BOOTLEG',ds:'Fake the run, QB boots the other way.',pa:1,qp:{k:'boot',s:1},p:[{x:-1,y:5,t:'in',d:15,f:0},{x:-1,y:35,t:'comeback',d:14,f:0},{x:-1,y:28,t:'go',d:20,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'in',d:3,f:0}]},
/* #706 (owner, Dec 29: 'consider if we need just whole new plays for the red zone') THE RED ZONE SET, libv 17: drawn for the short field, offered inside the 10 only and first there (RZ_SET, pc.js); nai:1 = the computer does not call them.
   Measured on both engines: claude/pixel-pigskin-red-zone-set.md */
{name:'BACK LINE',ds:'TE along the back line, a man in front: vs zone.',nai:1,p:[{x:-1,y:4,t:'hitch',d:4,f:0},{x:-1,y:36,t:'corner',d:4,f:0},{x:-1,y:28,t:'in',d:4,f:0},{x:-5,y:24.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:11,f:0}]},
{name:'STACK SPLIT',ds:'Two pairs split in and out: beats man.',nai:1,p:[{x:-1,y:6,t:'slant',d:9,f:0},{x:-1,y:34,t:'slant',d:9,f:0},{x:-3,y:34,t:'corner',d:4,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-3,y:6,t:'corner',d:4,f:0}]},
{name:'BACK SHOULDER',ds:'Go deep, stop, turn to the sideline: beats man.',nai:1,p:[{x:-1,y:4,t:'comeback',d:12,f:0},{x:-1,y:36,t:'comeback',d:12,f:0},{x:-1,y:28,t:'in',d:5,f:0},{x:-5,y:15.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:10,f:0}]},
{name:'TE POP',ds:'Fake run, TE pops up behind them: vs run defenses.',nai:1,pa:1,p:[{x:-1,y:4,t:'corner',d:4,f:0},{x:-1,y:36,t:'slant',d:9,f:0},{x:-2,y:29,t:'flat',d:8,f:0},{x:-7,y:20.5,t:'block',d:0,f:0},{x:-1,y:11.5,t:'post',d:3,f:0}]},
{name:'SWITCH',ds:'Outside man in, inside man out: beats man.',nai:1,p:[{x:-1,y:4,t:'slant',d:9,f:0},{x:-1,y:36,t:'slant',d:9,f:0},{x:-2,y:32.5,t:'corner',d:4,f:0},{x:-5,y:15.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:9,f:0}]},
{name:'RUB SLANT',ds:'Slant behind a teammate: beats man.',nai:1,p:[{x:-1,y:4,t:'corner',d:4,f:0},{x:-1,y:36,t:'slant',d:9,f:0},{x:-2,y:33,t:'flat',d:8,f:0},{x:-5,y:15.5,t:'block',d:0,f:0},{x:-1,y:11,t:'post',d:3,f:0}]},
{name:'BACK ANGLE',ds:'RB out, then up the middle: beats a slow linebacker.',nai:1,p:[{x:-1,y:5,t:'corner',d:4,f:0},{x:-1,y:35,t:'corner',d:4,f:0},{x:-1,y:28,t:'out',d:7,f:0},{x:-5,y:15.5,t:'slant',d:14,f:0},{x:-1,y:11,t:'out',d:7,f:0}]},
{name:'DOUBLE CROSS',ds:'Two men cross at two depths: beats man.',nai:1,p:[{x:-1,y:4,t:'corner',d:4,f:0},{x:-1,y:36,t:'corner',d:4,f:0},{x:-1,y:28,t:'in',d:5,f:0},{x:-5,y:24.5,t:'flat',d:8,f:0},{x:-1,y:11,t:'in',d:8,f:0}]}];
  /* a play read from a game save: kept only when it can be drawn (five specs, known route types, numbers in range) */
  function cleanPlay(q){
    if (!q || typeof q.name !== 'string' || !Array.isArray(q.p) || !q.p.length) return null;
    var out = [];
    for (var i = 0; i < 5; i++){
      var s = q.p[i];
      if (!s && i === 4) s = mkSpec('curl', BASE[4][0], BASE[4][1]);           /* plays saved before the tight end was added get a TE curl, as on the phone */
      if (!s || !RTD[s.t] || !isNum(s.x) || !isNum(s.y) || !isNum(s.d)) return null;
      out.push({x:clamp(s.x, -12, 30), y:clamp(s.y, 0, 40), t:s.t, d:clamp(s.d, 0, 40), f:s.f ? 1 : 0}); if (isNum(s.b)) out[i].b = clamp(s.b, -12, 12);
    }
    var o = {name:q.name.slice(0, 14)}, r = q.run, w = q.qp;      /* the phone's own fields, in its order */
    if (q.scr) o.scr = 1;
    if (typeof q.ds === 'string' && q.ds) o.ds = q.ds.slice(0, 80);
    if (q.nai) o.nai = 1;
    if (typeof q.sit === 'string' && q.sit) o.sit = q.sit.slice(0, 8);
    if (q.pa) o.pa = 1;
    if (r && typeof r.k === 'string' && isNum(r.c) && r.c >= -1 && r.c < 5 && Array.isArray(r.h) && isNum(r.h[0]) && isNum(r.h[1])) o.run = {k:r.k.slice(0, 8), c:r.c | 0, h:[clamp(r.h[0], -5, 40), clamp(r.h[1], -20, 20)]};
    if (w && typeof w.k === 'string' && isNum(w.s)) o.qp = {k:w.k.slice(0, 8), s:w.s < 0 ? -1 : 1};
    o.p = out;
    return o;
  }
  function savePlays(save){
    if (!save || !Array.isArray(save.plays)) return [];
    var r = []; save.plays.forEach(function(q){ var c = cleanPlay(q); if (c) r.push(c); }); return r;
  }
  /* HQ 0.12: grouped by the depth most of the routes reach (the median route depth): QUICK up to 6 yards, MEDIUM up to 14, DEEP beyond; SCREEN: blockers and a short throw.
     Blockers and the running back (the 4th spot) do not count. A flat run by a receiver counts as a 2 yard route: its stored depth is how far it runs sideways, not how deep it goes. */
  function routeDepths(p){ var r = []; p.p.forEach(function(s, i){ if (s.t === 'block' || s.t === 'run' || i === 3) return; r.push(s.t === 'flat' ? 2 : s.d); }); return r.sort(function(a, b){ return a - b; }); }
  function deepest(p){ var r = routeDepths(p); return r.length ? r[r.length - 1] : 0; }
  function reach(p){ var r = routeDepths(p); if (!r.length) return 0; var h = r.length >> 1; return r.length % 2 ? r[h] : (r[h - 1] + r[h]) / 2; }
  function kind(p){
    if (p.run) return 'RUN';
    if (p.pa) return 'PLAY ACTION';
    if (p.scr || /SCREEN/.test(p.name) || p.p.filter(function(s, i){ return i < 3 && s.t === 'block'; }).length >= 2) return 'SCREEN';      /* HQ 0.45: the phone's scr flag; a back or tight end who stays in to block (MAX PROTECT) makes no screen */
    var d = reach(p); return d <= 6 ? 'QUICK' : (d <= 14 ? 'MEDIUM' : 'DEEP');
  }
  function sv(tag, attrs, kids){
    var n = document.createElementNS('http://www.w3.org/2000/svg', tag);
    if (attrs) Object.keys(attrs).forEach(function(k){ n.setAttribute(k, attrs[k]); });
    if (kids) kids.forEach(function(c){ n.appendChild(c); });
    return n;
  }
  /* the diagram: offense moves to the right, the blue line is the line of scrimmage, five linemen, the QB in white, receivers 1 to 5 in the phone's colors */
  function diagram(play, W, H, big){
    var X = function(v){ return (v + 9.5) * W / 33; }, Y = function(v){ return v * H / 40; }, k = big ? 2.2 : 1;
    var svg = sv('svg', {viewBox:'0 0 ' + W + ' ' + H, width:W, height:H, class:'pbdia', role:'img',
      'aria-label':play.name + ': ' + play.p.map(function(s, i){ return PL[i] + ' ' + RTD[s.t].l.toLowerCase(); }).join(', ') + (play.run ? ' (run play)' : (play.pa ? ' (play action)' : ''))});
    svg.appendChild(sv('rect', {x:0, y:0, width:W, height:H, fill:'#2e7d32'}));
    for (var j = 1; j < 7; j += 2) svg.appendChild(sv('rect', {x:X(-9.5 + j * 5), y:0, width:5 * W / 33, height:H, fill:'#2a7030'}));
    svg.appendChild(sv('rect', {x:X(0) - k / 2 - .5, y:0, width:k + 1, height:H, fill:'#4aa3ff'}));
    [14, 17, 20, 23, 26].forEach(function(y){ svg.appendChild(sv('rect', {x:X(-1) - 2.5 * k, y:Y(y) - 2.5 * k, width:5 * k, height:5 * k, fill:'#8a97c8'})); });
    var qb = !play.run ? [-5, 20] : play.run.k === 'sneak' ? [-1.2, 20] : play.run.k === 'wing' ? [-5, 21] : [-5, 20];      /* under center on a sneak; the tailback of the single wing */
    svg.appendChild(sv('rect', {x:X(qb[0]) - 2.5 * k, y:Y(qb[1]) - 2.5 * k, width:5 * k, height:5 * k, fill:'#f4f4f8'}));
    if (play.run && play.run.c < 0){      /* the QB carries: his yellow arrow, to the hole and 4 yards upfield */
      var hx = X(play.run.h[0]), hy = Y(clamp(20 + play.run.h[1], 2, 38)), ux = X(play.run.h[0] + RUN_UP), gq = sv('g', {'data-qb':1, stroke:'#ffd400', fill:'#ffd400'});
      gq.appendChild(sv('path', {d:'M' + X(qb[0]).toFixed(1) + ' ' + Y(qb[1]).toFixed(1) + ' L' + hx.toFixed(1) + ' ' + hy.toFixed(1) + ' L' + ux.toFixed(1) + ' ' + hy.toFixed(1), fill:'none', 'stroke-width':1.6 * k, 'stroke-linejoin':'round'}));
      gq.appendChild(sv('polygon', {points:[[ux + 4 * k, hy], [ux - 3.2 * k, hy + 2.4 * k], [ux - 3.2 * k, hy - 2.4 * k]].map(function(q){ return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '), stroke:'none'}));
      svg.appendChild(gq);
    }
    play.p.forEach(function(s, i){
      var r = routePath(s, s.x, s.y, rnOf(play)), col = s.t === 'run' ? '#ffd400' : RC[i], g = sv('g', {'data-rcv':i, stroke:col, fill:col});
      if (r.pts.length){
        var d = 'M' + X(s.x).toFixed(1) + ' ' + Y(s.y).toFixed(1), px = X(s.x), py = Y(s.y), lx = px, ly = py;
        r.pts.forEach(function(p){ px = lx; py = ly; lx = X(p.x); ly = Y(p.y); d += ' L' + lx.toFixed(1) + ' ' + ly.toFixed(1); });
        g.appendChild(sv('path', {d:d, fill:'none', 'stroke-width':1.6 * k, 'stroke-linejoin':'round'}));
        var a = Math.atan2(ly - py, lx - px), z = 4 * k;
        if (r.cont) g.appendChild(sv('polygon', {points:[[lx + Math.cos(a) * z, ly + Math.sin(a) * z], [lx + Math.cos(a + 2.5) * z, ly + Math.sin(a + 2.5) * z], [lx + Math.cos(a - 2.5) * z, ly + Math.sin(a - 2.5) * z]].map(function(q){ return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' '), stroke:'none'}));
        else g.appendChild(sv('line', {x1:(lx + Math.cos(a + 1.571) * 3.5 * k).toFixed(1), y1:(ly + Math.sin(a + 1.571) * 3.5 * k).toFixed(1), x2:(lx + Math.cos(a - 1.571) * 3.5 * k).toFixed(1), y2:(ly + Math.sin(a - 1.571) * 3.5 * k).toFixed(1), 'stroke-width':1.6 * k}));
      } else g.appendChild(sv('rect', {x:(X(s.x) + 4 * k).toFixed(1), y:(Y(s.y) - 4 * k).toFixed(1), width:2 * k, height:8 * k, stroke:'none'}));      /* a blocker: a short bar in front */
      g.appendChild(sv('rect', {x:(X(s.x) - 2.5 * k).toFixed(1), y:(Y(s.y) - 2.5 * k).toFixed(1), width:6 * k, height:6 * k, stroke:'none'}));
      if (big){ var t = sv('text', {x:(X(s.x) - 2.5 * k).toFixed(1), y:(Y(s.y) - 7).toFixed(1), fill:RC[i], stroke:'none', 'font-size':13, 'font-weight':700, 'text-anchor':'middle'}); t.textContent = String(i + 1); g.appendChild(t); }
      svg.appendChild(g);
    });
    return svg;
  }
  /* HQ 0.50 (board #832): plays the game offers on GRIDIRON only, for now: the names in pd.js's PX_OUT (v6.60 on). They stay in every playbook. */
  var GRID = ['SINGLE WING', 'READ OPTION', 'POWER', 'INSIDE ZONE', 'TOSS', 'JET SWEEP', 'BUBBLE SCREEN', 'BUNCH SCREEN', '2TE RB SCREEN', 'SPLIT SCREEN', 'STUTTER GO', 'TIGHT L OVER', 'DEEP CROSS', 'DAGGER', 'TRIPS SNAG', 'BUNCH CORNER', 'STACK SHOT', 'BUNCH L SHOT', 'TRIPS Y-CROSS', 'MESH', 'CURL COMEBACK', 'SAIL', 'HEAVY SHOT', 'STACKS MESH', 'TIGHT RUBS', 'STACK SWITCH', 'TWINS SWITCH', 'WHEEL', 'BUNCH MESH'];
  function carrier(p){ return p.run.c < 0 ? 'THE QB' : PL[p.run.c]; }
  return {RT:RT, RTD:RTD, PL:PL, carrier:carrier, RC:RC, BASE:BASE, routePath:routePath, mkPlay:mkPlay, lib:NFLC, seed:function(){ return [mkPlay('QUICK SLANTS', ['slant', 'slant', 'slant', 'flat', 'hitch']), mkPlay('FOUR GOS', ['go', 'go', 'go', 'flat', 'go']), mkPlay('CURL FLAT', ['curl', 'curl', 'out', 'flat', 'flat']), mkPlay('DEEP SHOTS', ['post', 'corner', 'go', 'hitch', 'curl'])]; },
    savePlays:savePlays, gridOnly:function(p){ return GRID.indexOf(p.name) >= 0; }, kind:kind, deepest:deepest, reach:reach, diagram:diagram};
})();

var PBKINDS = ['ALL', 'QUICK', 'MEDIUM', 'DEEP', 'SCREEN', 'RUN', 'PLAY ACTION'];
/* HQ 0.20: PLAYBOOK is its own section. First choice: the playbook of the signed-in account (users/{uid}/playbook/book, saved by the phone). One READ, never a write. */
function pbFresh(){ return {status:'idle', plays:[], t:0}; }
async function loadAcctBook(){
  var ab = state.pbAcct, a = state.auth;
  if (ab.status === 'loading' || a.kind !== 'google') return;
  ab.status = 'loading'; ab.uid = a.uid;
  try {
    await loadSdk();
    var g = await FB.ad.get('users/' + a.uid + '/playbook/book');
    if (state.pbAcct !== ab) return;
    ab.plays = (g.exists && g.data && Array.isArray(g.data.plays)) ? PB.savePlays({plays:g.data.plays}) : [];
    ab.t = (g.exists && g.data && isNum(g.data.t)) ? g.data.t : 0;
    ab.status = g.exists ? 'ok' : 'none';
  } catch (e){ if (state.pbAcct !== ab) return; ab.plays = []; ab.status = classify(e) === 'net' ? 'net' : 'refused'; }
  if (state.view === 'playbook') render();
}
function pbSources(){
  var m = state.m, own = m ? PB.savePlays(m.save) : [], src = [], ab = state.pbAcct;
  if (ab && ab.status === 'ok' && ab.plays.length) src.push({id:'acct', label:'MY PLAYBOOK', plays:ab.plays});
  if (own.length) src.push({id:'save', label:'THIS SAVE\'S PLAYBOOK', plays:own});
  src.push({id:'lib', label:'STANDARD LIBRARY', plays:PB.lib});
  return src;
}
function vPlaybook(main){
  if (state.auth.kind === 'google' && state.pbAcct.status === 'idle') loadAcctBook();
  var src = pbSources(), pb = state.pb;
  if (!pb || pb.m !== state.m) pb = state.pb = {m:state.m, src:'', kind:'ALL', sel:-1, side:(pb && pb.side) || 'OFF', dsel:''};         /* a different league starts from its own list */
  var cur = (pb.picked && src.filter(function(s){ return s.id === pb.src; })[0]) || src[0]; pb.src = cur.id;
  var plays = cur.plays;
  var shown = plays.map(function(p, i){ return {p:p, i:i, k:PB.kind(p)}; }).filter(function(r){ return pb.kind === 'ALL' || r.k === pb.kind; });
  if (pb.sel >= plays.length) pb.sel = -1;
  add(main, el('h1', null, 'PLAYBOOK'));
  var ab = state.pbAcct;
  if (state.auth.kind !== 'google') add(main, el('div', {class:'msg warn', id:'pbSignIn'}, [el('b', null, 'SIGN IN TO SEE YOUR OWN PLAYBOOK. '), 'Until then this is the game\'s standard library. ',
    el('button', {type:'button', class:'btn pri', id:'btnPbGoogle', disabled:!!state.busy, onclick:function(){ runBusy('Signing in with Google...', async function(){ await signInGoogle(); }); }}, 'SIGN IN WITH GOOGLE')]));
  else if (ab.status === 'loading') add(main, el('p', {class:'note', id:'pbLoading', role:'status'}, 'Reading your playbook...'));
  else if (ab.status === 'none') add(main, el('p', {class:'note', id:'pbNone'}, 'Your account has no saved playbook yet. The phone saves it when you are signed in with Google and open the playbook there.'));
  else if (ab.status === 'refused' || ab.status === 'net') add(main, el('p', {class:'note', id:'pbRefused'}, ab.status === 'net' ? 'Your playbook could not be read (connection).' : 'Your playbook could not be read (the cloud refused it).'));
  var sr = el('div', {class:'row', id:'pbSide'});
  [['OFF', 'OFFENSE'], ['DEF', 'DEFENSE']].forEach(function(o){ sr.appendChild(el('button', {type:'button', class:'btn', 'data-side':o[0], 'aria-pressed':(pb.side || 'OFF') === o[0] ? 'true' : 'false', onclick:function(){ pb.side = o[0]; render(); }}, o[1])); });
  add(main, sr);
  if (pb.side === 'DEF'){ vDefenseBook(main, pb); return; }
  add(main, el('p', {class:'note'}, 'The plays the phone game calls, drawn the way it draws them. Receivers 1 to 5 are WR 1, WR 2, WR 3, the running back and the tight end; the blue line is the line of scrimmage and the offense moves to the right. A bar across the end of a route means the receiver stops there; an arrow means the route keeps going. Viewing only for now.'));
  if (src.length > 1){
    var row = el('div', {class:'row', id:'pbSrc'});
    src.forEach(function(s){ row.appendChild(el('button', {type:'button', class:'btn', 'aria-pressed':s.id === cur.id ? 'true' : 'false', 'data-src':s.id, onclick:function(){ pb.src = s.id; pb.picked = true; pb.sel = -1; render(); }}, s.label + ' (' + s.plays.length + ')')); });
    add(main, row);
  } else add(main, el('p', {class:'note', id:'pbSrcNote'}, (!state.m ? 'The game\'s standard library' : (state.m.save ? 'This save has no playbook of its own, so this is the game\'s standard library' : 'No team in this league has saved a playbook yet, so this is the game\'s standard library')) + ' (' + plays.length + ' plays).'));
  var kr = el('div', {class:'row', id:'pbKinds'});
  PBKINDS.forEach(function(k){ var n = k === 'ALL' ? plays.length : plays.filter(function(p){ return PB.kind(p) === k; }).length;
    kr.appendChild(el('button', {type:'button', class:'btn', 'aria-pressed':pb.kind === k ? 'true' : 'false', 'data-kind':k, onclick:function(){ pb.kind = k; render(); }}, k + ' (' + n + ')')); });
  add(main, kr);
  if (cur.id === 'lib') add(main, el('p', {class:'note', id:'pbPixel'}, plays.filter(function(p){ return !PB.gridOnly(p); }).length + ' of these ' + plays.length + ' plays are offered on PIXEL; GRIDIRON has them all.'));
  if (pb.sel >= 0){
    var p = plays[pb.sel], at = shown.map(function(r){ return r.i; }).indexOf(pb.sel);
    var det = el('div', {class:'pbdet', id:'pbDetail'});
    add(det, el('h2', null, p.name + ' '));
    det.firstChild.appendChild(tag(PB.kind(p)));
    if (cur.id === 'lib' && PB.gridOnly(p)){ det.firstChild.appendChild(document.createTextNode(' ')); det.firstChild.appendChild(tag('GRIDIRON ONLY')); }
    add(det, el('div', {class:'row'}, [
      el('button', {type:'button', class:'btn', id:'pbBack', onclick:function(){ pb.sel = -1; render(); }}, 'BACK TO ALL PLAYS'),
      el('button', {type:'button', class:'btn', id:'pbPrev', disabled:at <= 0, onclick:function(){ pb.sel = shown[at - 1].i; render(); }}, 'PREVIOUS'),
      el('button', {type:'button', class:'btn', id:'pbNext', disabled:at < 0 || at >= shown.length - 1, onclick:function(){ pb.sel = shown[at + 1].i; render(); }}, 'NEXT')]));
    if (p.ds) add(det, el('p', {class:'note', id:'pbDs'}, p.ds));
    add(det, el('div', {class:'pbbig'}, PB.diagram(p, 560, 400, true)));
    add(det, table([
      {h:'', v:function(r){ return el('b', {style:'color:' + PB.RC[r.i]}, String(r.i + 1)); }},
      {h:'RECEIVER', v:function(r){ return PB.PL[r.i]; }},
      {h:'LINES UP', v:function(r){ return (r.s.y < 20 ? 'LEFT' : 'RIGHT') + ', ' + (r.s.x >= 0 ? 'ON THE LINE' : Math.round(-r.s.x * 10) / 10 + ' YD BEHIND IT'); }},
      {h:'ROUTE', v:function(r){ return PB.RTD[r.s.t].l; }},
      {h:'DEPTH', v:function(r){ return r.s.t === 'block' || r.s.t === 'run' ? '-' : r.s.d + ' YD'; }, n:true},
      {h:'BREAKS', v:function(r){ return r.s.t === 'block' || r.s.t === 'run' ? '-' : (r.s.f ? 'FLIPPED' : 'STANDARD'); }}
    ], p.p.map(function(s, i){ return {s:s, i:i}; })));
    if (p.qp) add(det, el('p', {class:'note', id:'pbQbNote'}, 'ROLLOUT: the quarterback runs out of the pocket before he throws.'));
    if (p.run) add(det, el('p', {class:'note', id:'pbRunNote'}, 'RUN PLAY (' + p.run.k.toUpperCase() + '): the ball carrier is ' + PB.carrier(p) + '. The yellow arrow goes to the hole (' + p.run.h[0] + ' yd past the line) and then 4 yd upfield; the game moves it to the real hole when the play is run.'));
    else if (p.pa) add(det, el('p', {class:'note', id:'pbPaNote'}, 'PLAY ACTION: the quarterback fakes the handoff before he throws.'));
    add(det, el('p', {class:'note', id:'pbStdNote'}, 'STANDARD: the break goes toward the nearest sideline for flat, out, corner and comeback, toward the middle for in, slant and post. FLIPPED turns it the other way. HQ only shows plays: design them on the phone, in the playbook, between games.'));
    add(main, det);
    return;
  }
  var grid = el('div', {class:'pbgrid', id:'pbGrid'});
  shown.forEach(function(r){
    grid.appendChild(el('button', {type:'button', class:'pbcard', 'data-play':r.i, 'aria-label':'Open ' + r.p.name, onclick:function(){ pb.sel = r.i; render(); window.scrollTo(0, 0); }},
      [PB.diagram(r.p, 180, 130, false), el('span', {class:'pbname'}, r.p.name), el('span', {class:'pbkind'}, r.k + (cur.id === 'lib' && PB.gridOnly(r.p) ? ', GRIDIRON ONLY' : ''))]));
  });
  add(main, shown.length ? grid : el('p', {class:'note'}, 'No plays of that kind in this playbook.'));
}

#!/usr/bin/env python3
"""rec.py (Gameplay, #283): RECORD REPLAYS from the real game page, headless (Python Playwright + /usr/bin/google-chrome).
It opens the game, starts a QUICK PLAY game, turns the replay recorder on (rpf.js, v5.24+: window.__pp.rpfStart / rpfStop),
plays it with a simple autopilot (the engine's own test bot's choices: 40% runs, the most open receiver after 1.2 s, kicks, extra points),
fast (the game is stepped directly, not in real time: a full game takes a few seconds), and saves one replay .json per game.

  python3 rec.py URL [--games 3] [--plays 0] [--call "FOUR VERTS"] [--level 5] [--aim 0.25] [--seed 1] [--out replays]

  URL       the game page, e.g. http://localhost:8765/beta/ (serve the repo clone with python3 -m http.server 8765)
  --games   games to record (default 1)
  --plays   stop each game after this many of YOUR snaps (0 = the whole game)
  --call    call this play on every snap (a name from your playbook; repeat --call to rotate several)
  --level   the difficulty level 1-10 (default 5)
  --aim     the share of passes thrown at a SPOT (a dragged circle, so the replay has the circle and the landing; some near the sidelines) instead of at a receiver
  --seed    the autopilot's choices and the game's own random seed (same seed + same version = the same games)
  --out     the folder for the replays (default ./replays): rec-<seed>-g<n>.json
Then:  node analyze.js replays/        (see README.md)
"""
import asyncio, json, os, sys, argparse
from playwright.async_api import async_playwright

INIT = ("try{localStorage.setItem('pixelPigskin.tut','1');localStorage.setItem('pixelPigskin.fg','1');"
        "if(!localStorage.getItem('pixelPigskin.style'))localStorage.setItem('pixelPigskin.style','standard')}catch(e){}"
        "window.__TITLE=1;window.__TAPHOLDOFF=1;window.__PBPOFF=true;window.__SQOFF=true;window.__PARKOFF=true;window.__DRV=0;")

# the autopilot: runs inside the page; every choice goes through INP (so the replay's inputs are real inputs)
PLAY_JS = r"""async (o)=>{
 const pp=window.__pp,G=()=>pp.G(),S=()=>pp.S();
 if(!pp||typeof pp.rpfStart!=='function')return {err:'this game has no replay recorder (rpf.js, v5.24 or later)'};
 let k=o.seed*7919+1;const rn=()=>{k=(k*16807)%2147483647;return k/2147483647};
 try{pp.ttlShow&&pp.ttlShow(true)}catch(e){}pp.xhQuick();
 for(let i=0;i<200&&!(G()&&G().mode&&S());i++)await new Promise(r=>setTimeout(r,25));
 if(!S()||!G())return {err:'the quick game did not start'};
 S().diff=o.level;try{G().rs=1000+o.seed}catch(e){}
 pp.rpfStart({src:'rec.py seed '+o.seed+(o.calls.length?' call '+o.calls.join('/'):'')});
 let steps=0,snaps=0,thrown=0,tt=1.2,stuck=0,last='',ci=0;const clicks=[];
 const vis=()=>[...document.querySelectorAll('button')].filter(x=>x.offsetParent&&x.getBoundingClientRect().width>0);
 const click=re=>{const b=vis().find(x=>re.test(x.innerText.trim()));if(b){clicks.push(b.innerText.trim().slice(0,30));b.click();return true}return false};
 while(steps<o.maxSteps){const g=G();if(!g)break;const m=g.mode;if(m==='over')break;
  if(g.bn)g.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;
  if(m===last&&m!=='live')stuck++;else stuck=0;last=m;
  if(m==='kickoff')pp.INP.call('deep');
  else if(m==='patchoice')pp.INP.call(rn()<.5?'two':'xp');
  else if(m==='kickaim'){const a=g.ka;if(a){const pw=Math.min(1,a.dist/a.maxR*1.04),ao=-a.wind*a.dist*.014;pp.INP.kick(-ao*10,140*pw)}}
  else if(m==='half'){click(/2ND HALF|CONTINUE/i)}
  else if(m==='presnap'){
   if(o.plays&&snaps>=o.plays)break;
   if(g.down===4&&!o.calls.length)pp.INP.call(g.los>=55?'fg':'punt');
   else{if(o.calls.length){const nm=o.calls[ci++%o.calls.length],i=S().plays.findIndex(p=>p.name===nm);if(i>=0)S().call=i}
    pp.INP.snap(o.calls.length?'pass':(rn()<.4?'run':'pass'));snaps++;thrown=0;tt=1.2+rn()*.8}}
  else if(m==='live'&&g.play&&g.play.phase==='back'&&g.play.type==='pass'&&!thrown&&g.play.t>tt){
   let best=null,bd=-1;for(const r of g.recs){if(r.route==='block')continue;let dd=99;for(const d of g.defs)dd=Math.min(dd,Math.hypot(d.x-r.x,d.y-r.y));const sc=dd+(r.x-g.los)*.08;if(sc>bd){bd=sc;best=r}}
   if(best){if(rn()<o.aim){const side=rn()<.3;pp.INP.throw(best.x+3+rn()*4,side?(best.y<20?-1+rn()*3:38+rn()*3):best.y+(rn()-.5)*3)}else pp.INP.throw(best)}thrown=1}
  else if(stuck>3000){if(!click(/^(OK|CONTINUE|NO|CLOSE|DONE|PLAY ON|NEXT)$/i)){return {err:'stuck in mode '+m,clicks,steps}}stuck=0}
  pp.gameStep(1/60);steps++;if(steps%3000===0)await new Promise(r=>setTimeout(r,0))}
 const rp=pp.rpfStop();return {rp,snaps,steps,mode:G().mode,score:[G().me,G().op],clicks}}"""

async def main():
    ap=argparse.ArgumentParser(description=__doc__,formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('url');ap.add_argument('--games',type=int,default=1);ap.add_argument('--plays',type=int,default=0)
    ap.add_argument('--call',action='append',default=[]);ap.add_argument('--level',type=int,default=5);ap.add_argument('--aim',type=float,default=.25)
    ap.add_argument('--seed',type=int,default=1);ap.add_argument('--out',default='replays')
    a=ap.parse_args();os.makedirs(a.out,exist_ok=True);bad=0
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
        for gi in range(a.games):
            seed=a.seed+gi
            ctx=await b.new_context(viewport={'width':844,'height':390});await ctx.add_init_script(INIT)
            pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.goto(a.url);await pg.wait_for_function('window.__pp',timeout=30000);await pg.wait_for_timeout(800)
            r=await pg.evaluate(PLAY_JS,{'seed':seed,'level':a.level,'plays':a.plays,'calls':a.call,'aim':a.aim,'maxSteps':600000})
            if r.get('err'):print('game',gi+1,'FAILED:',r['err'],r.get('clicks',''));bad+=1;await ctx.close();continue
            f=os.path.join(a.out,f'rec-{seed}-g{gi+1}.json');rp=r['rp'];json.dump(rp,open(f,'w'))
            print(f"{f}: {len(rp['plays'])} plays, {os.path.getsize(f)//1024} KB, score {r['score'][0]}-{r['score'][1]}, ended in mode {r['mode']}"+(f", page errors: {errs[:2]}" if errs else ''))
            await ctx.close()
        await b.close()
    sys.exit(1 if bad else 0)
asyncio.run(main())

#!/usr/bin/env python3
"""Pixel Pigskin WALK PACK (v5.25, bulletin #256): a release walk without the browser pane.

  python3 walkpack.py --url URL [--out DIR] [--prev DIR] [--quick]

URL   the game page: http://localhost:8765/beta/ (a served clone of the release repo) or file:///path/to/index.html
OUT   where the pack goes (default ./walkpack/<version>/)
PREV  an earlier pack's folder: screens whose picture changed since then get a red outline and a line in report.md
QUICK 844x390 dark and light only (about 3 min) instead of all three sizes (about 8-10 min)

It writes OUT/report.md (the scripted steps, PASS / FAIL with the numbers read; changed screens; what needs sign-in),
OUT/sheet-<size>-<theme>.png (contact sheets, every screen labeled), OUT/words.md (the words check), and OUT/shots/
(one PNG per screen, the next pack's --prev). Needs Python Playwright, Pillow and Chrome at /usr/bin/google-chrome.
The screen list is look.js's (the screenshot check), read from ../look.js; the steps are steps/*.js. No sign-in: FRIENDS with
friends, NEWS, invites and online play are listed in the report as 'needs sign-in'.
"""
import argparse, asyncio, glob, json, os, re, sys, time
from playwright.async_api import async_playwright
from PIL import Image, ImageChops, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
CHROME = os.environ.get('CHROME', '/usr/bin/google-chrome')
SIZES = [(844, 390), (375, 812), (1180, 820)]
THEMES = ['dark', 'light']
NEEDS_SIGNIN = ['FRIENDS with friends (leaderboard, requests, NEWS, TODAY line)', 'invites (popup, HOME card)',
                'PLAY A FRIEND lobby with a real room, JOIN GAME from a real code', 'online play', 'cloud saves and the account move']

# The page starts the same way look.js starts it: a fresh profile, the tutorial and first-run notes done, a fixed clock and seeded random,
# animations off, so a picture changes only when the screen does.
# v5.25 (#289 1): a /beta/ page keeps its keys as pixelPigskinBeta.* (head.html maps them once its first script runs, after this one), so the start keys go in under both names.
INIT = """([sty,th])=>{try{localStorage.clear()}catch(e){}const set=(k,v)=>{localStorage.setItem(k,v);localStorage.setItem(k.replace('pixelPigskin.','pixelPigskinBeta.'),v)};set('pixelPigskin.tut','1');set('pixelPigskin.fg','1');
 set('pixelPigskin.style',sty);set('pixelPigskin.theme',JSON.stringify({v:1,t:th}));
 let k=20261214;Math.random=()=>{k=(Math.imul(k,1664525)+1013904223)>>>0;return k/4294967296};const T=Date.UTC(2026,11,14,23,0,0);const D=Date;
 window.Date=class extends D{constructor(...a){if(a.length)super(...a);else super(T)}static now(){return T}};window.__INST=1;
 document.addEventListener('DOMContentLoaded',()=>{const s=document.createElement('style');s.textContent='*,*::before,*::after{animation:none!important;transition:none!important;caret-color:transparent!important}';document.head.appendChild(s)})}"""

# Every visible piece of text on the screen, for the words check.
WORDS_JS = r"""()=>{const out=[],seen=new Set();
 const vis=e=>{const r=e.getBoundingClientRect();if(r.width<2||r.height<2)return false;const cs=getComputedStyle(e);return cs.visibility!=='hidden'&&+cs.opacity!==0&&cs.display!=='none'};
 for(const e of document.querySelectorAll('body *')){if(!vis(e))continue;let own='';for(const n of e.childNodes)if(n.nodeType===3)own+=n.textContent;own=own.replace(/\s+/g,' ').trim();
  const btn=e.closest('button,a');if(!own&&!(e.tagName==='BUTTON'))continue;
  const txt=(e.tagName==='BUTTON'?e.innerText:own).replace(/\s+/g,' ').trim();if(!txt||seen.has(e))continue;seen.add(e);
  let key='';if(e.tagName==='BUTTON'||e.tagName==='A'){for(const a of e.attributes)if(/^data-/.test(a.name)&&a.value&&a.value.length<20){key=a.name+'='+a.value;break}}
  const cs=getComputedStyle(e);let cut=false,broken=false;
  if((cs.overflow==='hidden'||cs.overflowX==='hidden'||cs.textOverflow==='ellipsis')&&e.scrollWidth>e.clientWidth+2&&own)cut=true;
  if(own&&!/\s/.test(own)&&own.length>3){const tops=new Set();for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){const rg=document.createRange();rg.selectNodeContents(n);for(const r of rg.getClientRects())if(r.width>1)tops.add(Math.round(r.top))}if(tops.size>1)broken=true}
  out.push({t:txt.slice(0,120),tag:e.tagName.toLowerCase(),key,cut,broken})}
 return out}"""

# The same thing named two ways (any of a group on screens = a flag). Kept short on purpose; add pairs as Main finds them.
SYNONYMS = [['QUICK GAME', 'QUICK PLAY'], ['SIGN IN', 'LOG IN', 'LOGIN'], ['PLAY BOOK', 'PLAYBOOK'], ['TEAM COLOURS', 'TEAM COLORS'],
            ['SET UP', 'SETUP'], ['CO-OP', 'COOP'], ['E-MAIL', 'EMAIL'], ['OK', 'OKAY']]
BRANDS = re.compile(r'\b(google|firebase|iphone|ipad|android|xbox|playstation|github)\b')
UNITS = re.compile(r'\b\d+ (S|SEC|SECS|MINS)\b')
PICKERS = ('data-p=', 'data-m=', 'data-gl=', 'data-trn=', 'data-act2=', 'data-pk=', 'data-v=')   # one attribute, many choices: not a naming problem


def screens_from_look(look_js):
    """look.js's screen list as JavaScript source (evaluated in the page, so it needs no JS parser here)."""
    s = open(look_js, encoding='utf-8').read()
    a = s.index('const LG='); b = s.index('(async()=>{', a)
    return s[a:b].rstrip().rstrip(';') + ';'


async def screen_list(page, src):
    return await page.evaluate("()=>{" + src + "return SCREENS.map(x=>[x[0],x[1],x[3]])}")


def diff_frac(a, b):
    try:
        A = Image.open(a).convert('RGB'); B = Image.open(b).convert('RGB')
    except Exception:
        return None
    if A.size != B.size:
        return 1.0
    d = ImageChops.difference(A, B).convert('L').point(lambda v: 255 if v > 24 else 0)
    return sum(d.histogram()[255:]) / (A.size[0] * A.size[1])


def sheet(items, out, cols=6):
    """items: [(label, png path, changed)] -> one labeled contact sheet."""
    if not items:
        return
    ims = [Image.open(p).convert('RGB') for _, p, _ in items]
    w0, h0 = ims[0].size
    tw = 300 if w0 >= h0 else 170
    th = int(h0 * tw / w0)
    lab = 18
    cols = cols if w0 >= h0 else 8
    rows = (len(items) + cols - 1) // cols
    S = Image.new('RGB', (cols * (tw + 8) + 8, rows * (th + lab + 8) + 8), (24, 24, 28))
    dr = ImageDraw.Draw(S)
    try:
        font = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 12)
    except Exception:
        font = ImageFont.load_default()
    for i, ((label, _, ch), im) in enumerate(zip(items, ims)):
        x = 8 + (i % cols) * (tw + 8); y = 8 + (i // cols) * (th + lab + 8)
        S.paste(im.resize((tw, th)), (x, y + lab))
        dr.text((x, y + 2), label[:44], fill=(255, 90, 90) if ch else (230, 230, 230), font=font)
        if ch:
            dr.rectangle([x - 3, y + lab - 3, x + tw + 2, y + lab + th + 2], outline=(255, 40, 40), width=4)
    S.save(out)


# v5.72 (#430): the seasons folder, for steps and screens that turn a season on (window.__SEASTART); see tests/seastub.js
def seasons_js():
    for d in ('../../seasons', '../../../seasons'):
        p = os.path.join(HERE, d)
        if os.path.exists(os.path.join(p, 'current.json')):
            rd = lambda f: json.load(open(os.path.join(p, f), encoding='utf-8'))
            cur = rd('current.json')
            return 'window.__SEASONS=' + json.dumps({'cur': cur, 'art': {s['art']: rd(s['art']) for s in cur['seasons'] if s.get('art')}}) + ';\n'
    return ''
SEAS = seasons_js()

async def run(args):
    t0 = time.time()
    look_js = args.look or os.path.join(HERE, '..', 'look.js')
    src = screens_from_look(look_js)
    sizes = [(844, 390)] if args.quick else SIZES
    async with async_playwright() as pw:
        br = await pw.chromium.launch(executable_path=CHROME, args=['--no-sandbox', '--font-render-hinting=none', '--disable-gpu'])
        # version and the screen list
        ctx = await br.new_context(viewport={'width': 844, 'height': 390})
        await ctx.add_init_script(script=SEAS + "(" + INIT + ")(['standard','dark'])")
        pg = await ctx.new_page(); await pg.goto(args.url); await pg.wait_for_function('()=>window.__pp', timeout=30000)
        ver = await pg.evaluate("()=>{try{window.__pp.ttlShow(true)}catch(e){}const m=document.body.innerText.match(/\\bV(\\d+\\.\\d+)\\b/);return m?m[1]:'unknown'}")
        scr = await screen_list(pg, src)
        await ctx.close()
        out = args.out or os.path.join(args.outroot or os.path.join(os.getcwd(), 'walkpack'), 'v' + ver)
        if args.prev and os.path.abspath(args.prev) == os.path.abspath(out):   # the same version again: compare with the earlier run, then replace it
            import shutil
            bak = out + '-prev'; shutil.rmtree(bak, ignore_errors=True); shutil.copytree(out, bak); args.prev = bak
        os.makedirs(os.path.join(out, 'shots'), exist_ok=True)
        rep = [f'# Walk pack v{ver}', '', f'Game: {args.url}. Made {time.strftime("%Y-%m-%d %H:%M")}. Previous pack: {args.prev or "none"}.', '']

        # 1. the scripted steps (steps/*.js): fresh page each, STANDARD, dark, 844x390
        rep += ['## Steps', '']
        npass = nfail = 0
        for f in sorted(glob.glob(os.path.join(args.steps or os.path.join(HERE, 'steps'), '*.js'))):
            body = open(f, encoding='utf-8').read()
            name = os.path.basename(f)[:-3]
            ctx = await br.new_context(viewport={'width': 844, 'height': 390}, has_touch='n3CanOffer' in body, is_mobile='n3CanOffer' in body)   # v5.66 (#405): the NEW steps need a touch screen, or NEW isn't offered and they check nothing
            await ctx.add_init_script(script=SEAS + "(" + INIT + ")(['standard','dark'])")
            pg = await ctx.new_page(); errs = []
            pg.on('pageerror', lambda e: errs.append(str(e)[:140]))
            try:
                await pg.goto(args.url); await pg.wait_for_function('()=>window.__pp', timeout=30000)
                res = await pg.evaluate("async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));const R=[];const ok=(c,m)=>R.push([!!c,String(m)]);\n" + body + "\nreturn R}")
            except Exception as e:
                res = [[False, 'STEP ERROR ' + str(e).splitlines()[0][:160]]]
            for e in errs:
                res.append([False, 'page error: ' + e])
            await ctx.close()
            for ok, m in res:
                rep.append(f'- {"PASS" if ok else "**FAIL**"} {name}: {m}')
                npass += ok; nfail += (not ok)
        # 1b. v5.26 (#291): the signed-in walk, two players, when --emu gives the local emulators' ports (see README)
        if args.emu:
            import online
            rep += ['', '## Signed in, two players (local emulators ' + args.emu + ')', '']
            def okO(c, m):
                nonlocal npass, nfail
                rep.append(f'- {"PASS" if c else "**FAIL**"} online: {m}'); npass += bool(c); nfail += (not c)
            try:
                await online.walk(br, args.url, args.emu, INIT, okO)
            except Exception as e:
                okO(False, 'STEP ERROR ' + str(e).splitlines()[0][:160])
        rep.insert(4, f'**Steps: {npass} pass, {nfail} fail.**')

        # 2. the screens: every size and theme; words from the dark pass at each size
        words = {}
        sheets = {}
        changed = []
        for (w, h) in sizes:
            for th in THEMES:
                items = []
                cur = {}
                for nm, sty, steps in scr:
                    if nm.startswith('tm-') and w != 844:
                        continue
                    tch = nm.startswith('new-'); key = (sty, th, tch)
                    if cur.get('key') != key:
                        if cur.get('ctx'):
                            await cur['ctx'].close()
                        c = await br.new_context(viewport={'width': w, 'height': h}, device_scale_factor=1, reduced_motion='reduce', has_touch=tch, is_mobile=tch)
                        await c.add_init_script(script=SEAS + "(" + INIT + f")(['{sty}','{th}'])")
                        cur = {'key': key, 'ctx': c, 'pg': await c.new_page()}
                    pg = cur['pg']; err = ''
                    try:
                        await pg.goto(args.url); await pg.wait_for_function('()=>window.__pp', timeout=30000)
                        await pg.evaluate("(async()=>{const pp=window.__pp,W=ms=>new Promise(r=>setTimeout(r,ms));" + steps + ";await W(450)})()")
                        await pg.wait_for_timeout(200)
                    except Exception as e:
                        err = str(e).splitlines()[0][:100]
                    sid = f'{nm}-{w}x{h}-{th}'
                    path = os.path.join(out, 'shots', sid + '.png')
                    await pg.screenshot(path=path)
                    ch = False
                    if args.prev:
                        old = os.path.join(args.prev, 'shots', sid + '.png')
                        if os.path.exists(old):
                            fr = diff_frac(old, path)
                            if fr is not None and fr > 0.003:
                                ch = True; changed.append(f'{sid}: {fr*100:.2f}% of pixels')
                        elif glob.glob(os.path.join(args.prev, 'shots', f'*-{w}x{h}-{th}.png')):
                            ch = True; changed.append(f'{sid}: new screen')
                    if err:
                        changed.append(f'{sid}: STEP ERROR {err}')
                    items.append((nm + (' (!)' if err else ''), path, ch))
                    if th == 'dark':
                        try:
                            words[sid] = await pg.evaluate(WORDS_JS)
                        except Exception:
                            pass
                if cur.get('ctx'):
                    await cur['ctx'].close()
                sp = os.path.join(out, f'sheet-{w}x{h}-{th}.png')
                sheet(items, sp)
                sheets[sp] = len(items)
        await br.close()

    # 3. the words check
    wl = ['# Words check v' + ver, '', 'Fix nothing here: Main turns these into bulletin rows.', '']
    alltext = {}
    labels = {}
    for sid, items in words.items():
        for it in items:
            alltext.setdefault(it['t'].upper(), set()).add(sid.split('-')[0] if False else sid.rsplit('-', 2)[0])
            if it['key']:
                labels.setdefault(it['key'], {}).setdefault(it['t'], set()).add(sid.rsplit('-', 2)[0])
    flat = ' \n'.join(alltext.keys())
    wl += ['## Named two ways', '']
    n = 0
    for grp in SYNONYMS:
        hit = [g for g in grp if re.search(r'(?<![A-Z])' + re.escape(g) + r'(?![A-Z])', flat)]
        if len(hit) > 1:
            n += 1
            wl.append('- ' + ' vs '.join(f'"{g}" ({", ".join(sorted({s for t, ss in alltext.items() if g in t for s in ss})[:4])})' for g in hit))
    if not n:
        wl.append('- none found')
    wl += ['', '## Style misses (lowercase brand names, unit oddities)', '']
    n = 0
    for t, ss in sorted(alltext.items()):
        orig = next((it['t'] for items in words.values() for it in items if it['t'].upper() == t), t)
        if '://' in orig:
            continue
        if BRANDS.search(orig) or UNITS.search(orig):
            n += 1; wl.append(f'- "{orig[:90]}" on {", ".join(sorted(ss)[:3])}')
    if not n:
        wl.append('- none found')
    wl += ['', '## The same button with different labels', '']
    n = 0
    for k, labs in sorted(labels.items()):
        if len(labs) > 1 and not k.startswith(PICKERS):
            n += 1; wl.append(f'- {k}: ' + '; '.join(f'"{l}" ({", ".join(sorted(s)[:3])})' for l, s in labs.items()))
    if not n:
        wl.append('- none found')
    wl += ['', '## Cut off or a word broken across lines', '']
    n = 0
    seen = set()
    for sid, items in words.items():
        for it in items:
            if (it['cut'] or it['broken']) and (it['t'], sid.rsplit('-', 2)[0]) not in seen:
                seen.add((it['t'], sid.rsplit('-', 2)[0])); n += 1
                wl.append(f'- {"cut off" if it["cut"] else "word broken"}: "{it["t"][:80]}" on {sid}')
    if not n:
        wl.append('- none found')
    open(os.path.join(out, 'words.md'), 'w', encoding='utf-8').write('\n'.join(wl) + '\n')

    rep += ['', '## Screens', '', f'{sum(sheets.values())} pictures on {len(sheets)} sheets: ' + ', '.join(os.path.basename(s) for s in sheets) + '.', '']
    if args.prev:
        rep += [f'**Changed since the previous pack: {len(changed)}** (red outline on the sheets)', ''] + [f'- {c}' for c in changed]
    else:
        rep += ['No previous pack given (--prev), so nothing is marked changed.'] + [f'- {c}' for c in changed if 'STEP ERROR' in c]
    rep += ['', '## Needs sign-in (not in the pack)' + (' (covered above by the signed-in walk)' if args.emu else ''), ''] + [f'- {x}' for x in NEEDS_SIGNIN]
    rep += ['', f'Words: see words.md. Time: {round(time.time() - t0)} s.']
    open(os.path.join(out, 'report.md'), 'w', encoding='utf-8').write('\n'.join(rep) + '\n')
    print(f'WALK PACK v{ver}: steps {npass} pass / {nfail} fail; {sum(sheets.values())} pictures; changed {len(changed)}; {round(time.time() - t0)} s -> {out}')
    return 1 if nfail else 0


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--url', required=True)
    ap.add_argument('--out'); ap.add_argument('--outroot'); ap.add_argument('--prev'); ap.add_argument('--look'); ap.add_argument('--steps')
    ap.add_argument('--quick', action='store_true')
    ap.add_argument('--emu', help='firestore:auth emulator ports (e.g. 8085:9199) for the signed-in two-player walk; the game must be on localhost')
    sys.exit(asyncio.run(run(ap.parse_args())))

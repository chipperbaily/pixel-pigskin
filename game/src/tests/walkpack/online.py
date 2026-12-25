# v5.26 (#291): the signed-in walk, two players, against local Firebase emulators (nothing touches the real project or a real account).
# Needs: the emulators running (see README: emu.sh), and the game served on localhost (the game honours ?cloudemu=<firestore>:<auth> on localhost only).
# Two fake Google users sign in through the game's own acSignIn; then: nickname, friend code, request, accept, leaderboard, invite, JOIN, start the game,
# and SEND THIS GAME (developer switch) with the gameRecs document read back from the emulator.
import asyncio, json, time, urllib.request

SIGN = """async([sub,email,name])=>{const W=t=>new Promise(r=>setTimeout(r,t));const pp=window.__pp;try{pp.ttlShow(true)}catch(e){}pp.acWarm();
 for(let i=0;i<60&&!(pp.ACW&&pp.ACW.s);i++)await W(250);const s0=pp.ACW.s;if(!s0)return null;
 const F0=s0.F,cred=F0.GoogleAuthProvider.credential(JSON.stringify({sub,email,email_verified:true,name}));
 const F=Object.assign({},F0,{signInWithPopup:(a,p)=>F0.signInWithCredential(a,cred),linkWithPopup:(u,p)=>F0.linkWithCredential(u,cred)});
 pp.ACW.s=Object.assign({},s0,{F});pp.acSignIn();for(let i=0;i<60&&pp.ACC.busy!==false;i++)await W(250);return s0.auth.currentUser&&s0.auth.currentUser.email}"""
FDT = "()=>{const e=document.querySelector('#fd');return e?e.innerText.replace(/\\n+/g,' | '):''}"
BODY = "()=>document.body.innerText.replace(/\\n+/g,' | ')"
# the online pages keep the real clock and random (sign-in tokens and room codes need them), unlike the screen pictures
OINIT = """()=>{try{localStorage.clear()}catch(e){}const set=(k,v)=>{localStorage.setItem(k,v);localStorage.setItem(k.replace('pixelPigskin.','pixelPigskinBeta.'),v)};set('pixelPigskin.tut','1');set('pixelPigskin.fg','1');set('pixelPigskin.style','standard')}"""
GST = "()=>{const G=window.__pp.G();return {mode:G&&G.mode,ol:!!(window.__pp.OL&&window.__pp.OL.on)}}"


def emu_url(url, emu):
    return url + ('&' if '?' in url else '?') + 'cloudemu=' + emu


async def walk(br, url, emu, init, ok):
    fs_port = emu.split(':')[0]
    stamp = str(int(time.time() * 1000))
    pages = {}
    for who in ('alpha', 'bravo'):
        c = await br.new_context(viewport={'width': 844, 'height': 390})
        await c.add_init_script(script="(" + OINIT + ")()")
        p = await c.new_page(); p.errs = []
        p.on('pageerror', lambda e, p=p: p.errs.append(str(e)[:140]))
        await p.goto(emu_url(url, emu)); await p.wait_for_function('()=>window.__pp', timeout=30000); await p.wait_for_timeout(400)
        em = await p.evaluate(SIGN, [who + stamp, who + stamp + '@example.com', who.upper()])
        ok(bool(em), f'{who.upper()} signs in (fake Google user on the emulator): {em}')
        pages[who] = p
    A, B = pages['alpha'], pages['bravo']
    # nickname and friend code
    codes = {}
    for p, n in ((A, 'ALPHA'), (B, 'BRAVO')):
        await p.evaluate('()=>window.__pp.fdOpen()'); await p.wait_for_timeout(1500)
        t = await p.evaluate(FDT)
        ok('PICK A NICKNAME' in t, f'{n}: FRIENDS asks for a nickname first')
        await p.fill('#fdnk', n); await p.click('#fd [data-fd="nk"]'); await p.wait_for_timeout(2500)
        t = await p.evaluate(FDT)
        code = await p.evaluate("()=>{const m=(document.querySelector('#fd')||{innerText:''}).innerText.match(/(\\d{3} \\d{3})/);return m?m[1]:''}")
        codes[n] = code
        ok(n in t and code, f'{n}: nickname saved, friend code {code}')
    # request and accept
    await B.fill('#fdin', codes['ALPHA'].replace(' ', '')); await B.click('#fd [data-fd="add"]'); await B.wait_for_timeout(2500)
    ok('Send a friend request to ALPHA?' in await B.evaluate(FDT), 'BRAVO adds ALPHA\'s code: "Send a friend request to ALPHA?"')
    await B.click('#fd [data-fd="send"]'); await B.wait_for_timeout(2500)
    ok('Request sent to ALPHA' in await B.evaluate(FDT), 'BRAVO: SEND REQUEST says "Request sent to ALPHA"')
    await A.evaluate('()=>window.__pp.fdOpen()'); await A.wait_for_timeout(3000)
    t = await A.evaluate(FDT)
    ok('WAITING FOR YOU' in t and 'BRAVO' in t and await A.query_selector('#fd [data-fd="acc"]'), 'ALPHA: WAITING FOR YOU shows BRAVO\'s request with ACCEPT')
    await A.click('#fd [data-fd="acc"]'); await A.wait_for_timeout(2500)
    t = await A.evaluate(FDT)
    ok('WORLD' in t and 'BRAVO' in t and await A.query_selector('#fd [data-fd="play"]'), 'ALPHA after ACCEPT: the LEADERBOARD lists BRAVO with PLAY')
    await B.evaluate('()=>window.__pp.fdOpen()'); await B.wait_for_timeout(2500)
    t = await B.evaluate(FDT)
    ok('WORLD' in t and 'ALPHA' in t and "TODAY'S CHALLENGE" in t, 'BRAVO: the LEADERBOARD lists ALPHA, with TODAY\'S CHALLENGE')
    # v5.77 (#456): the WORLD board through the real SDK and the real rules: ALPHA, 14 ranked games, turns it on; BRAVO sees him, is not on it, reports the name; ALPHA turns it off
    await A.evaluate("async()=>{const pp=window.__pp,R=pp.rkLoadNow();Object.assign(R,{r:540,g:14,pk:610,hist:Array.from({length:12},(_,i)=>({me:21,op:14,lv:4,d:9,r:540,t:Date.now()-(i+1)*6e4}))});await pp.fdSync();await pp.wlSet(true)}")
    await B.evaluate("async()=>{const pp=window.__pp;pp.WL.tab='w';pp.WL.sub='a';pp.fdShow();await pp.wlLoad(true)}"); await B.wait_for_timeout(600)
    w = await B.evaluate("()=>document.querySelector('#fd .wlc').innerText.replace(/\\s+/g,' ')")
    ok('ALPHA' in w and '610' in w and '14 games' in w and 'BRAVO' not in w, 'WORLD: BRAVO sees ALPHA (610, 14 games) and is not on it himself: ' + w[:200])
    await B.evaluate("async()=>{const pp=window.__pp;await pp.wlReport(pp.WL.d.a.rows[0].uid)}")
    ok('Reported. Thank you' in await B.evaluate("()=>document.querySelector('#fd .wlc').innerText"), 'WORLD: REPORT goes through')
    await A.evaluate("()=>window.__pp.wlSet(false)"); await B.evaluate("()=>window.__pp.wlLoad(true)")
    ok('ALPHA' not in await B.evaluate("()=>document.querySelector('#fd .wlc').innerText"), 'WORLD: ALPHA off: his entry is gone')
    await B.evaluate("()=>{const pp=window.__pp;pp.WL.tab='f';pp.fdShow()}")
    # invite, join, start
    await A.click('#fd [data-fd="play"]'); await A.wait_for_timeout(4000)
    ok('Invite sent to BRAVO' in await A.evaluate(BODY), 'ALPHA taps PLAY: a room is made, "Invite sent to BRAVO"')
    await B.wait_for_timeout(4000)
    t = await B.evaluate(BODY)
    ok('ALPHA WANTS TO PLAY' in t and await B.query_selector('[data-fd="join"]'), 'BRAVO gets "ALPHA WANTS TO PLAY" with JOIN')
    if await B.query_selector('#fdi [data-fd="join"]'):
        await B.click('#fdi [data-fd="join"]'); await B.wait_for_timeout(3500)
        t = await B.evaluate(BODY)
        ok('JOIN GAME' in t and '  ' not in t.split('JOIN GAME', 1)[1][:60], 'BRAVO: JOIN GAME shows the host, one space after HOST:')
        if await B.query_selector('[data-ol="joingo"]'):
            await B.click('[data-ol="joingo"]'); await B.wait_for_timeout(4000)
        t = await A.evaluate(BODY)
        ok('JOINED' in t and await A.query_selector('[data-ol="start"]'), 'ALPHA\'s lobby: the friend JOINED, START GAME')
        names = await A.evaluate("()=>[...document.querySelectorAll('#ol .sm, .olf .sm')].map(e=>e.innerText.trim()).filter(t=>/\\(you\\)|\\(host\\)/i.test(t))")
        ok(names and all(n.split(' (')[0] == n.split(' (')[0].upper() for n in names), f'lobby team names in capitals: {names}')
        if await A.query_selector('[data-ol="start"]'):
            await A.click('[data-ol="start"]'); await A.wait_for_timeout(6000)
        a, b = await A.evaluate(GST), await B.evaluate(GST)
        ok(a['ol'] and b['ol'] and a['mode'] and b['mode'], f'both phones are in the online game (ALPHA {a["mode"]}, BRAVO {b["mode"]})')
        # v5.34 (#300 stage 1): a short two-phone game on the emulator: bots on both phones (olt.js's bot), every state both phones see must match
        # (score, clock, spot, down, distance, half, possession), then the phone with the ball leaves and the other is told FRIEND LEFT
        import os, re
        bot = re.search(r'const BOT=`([\s\S]*?)`;', open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'olt.js')).read()).group(1)
        for p in (A, B):
            await p.evaluate(bot)
        STEP = "()=>{const q=window.__bot.info();window.__bot.act();window.__bot.step(8);return q}"   # looked at before its bot acts
        seen = [{}, {}]
        calm = ('olwait', 'presnap', 'patchoice', 'half', 'over')
        t0 = time.time()
        while time.time() - t0 < 150:
            ia, ib = await A.evaluate(STEP), await B.evaluate(STEP)
            for i, x in enumerate((ia, ib)):
                if x['s'] and x['mode'] in calm and x['s'] not in seen[i]:
                    seen[i][x['s']] = x
            common = [k for k in seen[0] if k in seen[1]]
            if len(common) >= 10:
                break
        bad = []
        for k in sorted(k for k in seen[0] if k in seen[1]):
            x, y = seen[0][k], seen[1][k]
            if x['me'] != y['op'] or x['op'] != y['me'] or abs(x['clock'] - y['clock']) > .11 or abs(x['los'] - y['los']) > .5 or x['down'] != y['down'] or abs(x['fd'] - y['fd']) > .5 or x['half'] != y['half'] or (x.get('gp') and y.get('gp') and x['gp'] == y['gp']):
                bad.append(f"s={k}: {[x['me'], x['op'], x['clock'], x['los'], x['down']]} vs {[y['op'], y['me'], y['clock'], y['los'], y['down']]}")
        n = len([k for k in seen[0] if k in seen[1]])
        ok(n >= 6 and not bad, f'two phones, {n} states: both show the same score, clock, spot, down, distance, half and possession' + (': ' + ' | '.join(bad[:3]) if bad else ''))
        P = None
        for _ in range(3000):
            for X in (A, B):
                q = await X.evaluate("()=>{const bt=window.__bot,i0=bt.info();if(i0.mode==='presnap')return i0;bt.act();bt.step(8);return bt.info()}")
                if q['mode'] == 'presnap':
                    P = X
                    break
            if P:
                break
        if P:
            O = B if P is A else A
            await P.evaluate('()=>window.__pp.xpOpen()'); await P.wait_for_timeout(200)
            await P.click('[data-xp=olleave]'); await P.wait_for_timeout(500)
            try:
                await O.wait_for_function('()=>window.__pp.OL.fin', timeout=15000)
            except Exception:
                pass
            ot = await O.evaluate("()=>(document.getElementById('ol')||{innerText:''}).innerText")
            ok('FRIEND LEFT' in ot.upper(), 'the phone with the ball leaves: the other is told FRIEND LEFT')
        else:
            ok(False, 'no phone reached a pre-snap to leave from')
    for p, n in ((A, 'ALPHA'), (B, 'BRAVO')):
        for e in p.errs:
            ok(False, f'{n} page error: {e}')
        await p.context.close()
    # SEND THIS GAME, signed in, developer switch on
    c = await br.new_context(viewport={'width': 844, 'height': 390})
    await c.add_init_script(script="(" + OINIT + ")();localStorage.setItem('pp_dev','1');localStorage.setItem('pixelPigskinBeta.pp_dev','1')")
    p = await c.new_page(); await p.goto(emu_url(url, emu)); await p.wait_for_function('()=>window.__pp', timeout=30000); await p.wait_for_timeout(400)
    em = await p.evaluate(SIGN, ['charlie' + stamp, 'charlie' + stamp + '@example.com', 'CHARLIE'])
    msg = await p.evaluate("""async()=>{const W=t=>new Promise(r=>setTimeout(r,t));const pp=window.__pp;pp.ttlShow(true);pp.xhQuick();
     const pre=async()=>{for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(50)}};
     await pre();for(let k=0;k<2;k++){const S=pp.S(),i=S.plays.findIndex(q=>q.run);if(i>=0)pp.callPlay(i);pp.INP.snap('run');await pre()}
     pp.endGameNow();await W(800);const b=document.querySelector('#bRpuSend');if(!b)return 'no SEND THIS GAME button';b.click();
     for(let i=0;i<60&&/SENDING|SEND THIS GAME/.test(b.textContent);i++)await W(250);return b.textContent}""")
    ok(bool(em) and msg.startswith('GAME SENT'), f'SEND THIS GAME, signed in: "{msg}"')
    try:
        req = urllib.request.Request(f'http://127.0.0.1:{fs_port}/v1/projects/pixel-pigskin/databases/(default)/documents/gameRecs?pageSize=300',
                                     headers={'Authorization': 'Bearer owner'})
        docs = json.load(urllib.request.urlopen(req, timeout=10)).get('documents', [])
        mine = [d for d in docs if d.get('fields', {}).get('from', {}).get('stringValue', '').startswith('charlie' + stamp)]
        f = mine[0]['fields'] if mine else {}
        ok(bool(mine) and set(['z', 't', 'v', 'from', 'mode', 'snaps', 'flags', 'kb']) <= set(f), f'the gameRecs document is in the emulator (mode {f.get("mode", {}).get("stringValue")}, snaps {f.get("snaps", {}).get("integerValue")})')
    except Exception as e:
        ok(False, 'reading gameRecs from the emulator: ' + str(e)[:120])
    await c.close()
    # v5.33 (#304): PLAY DATA, collected automatically: config/recs on (every game), a signed-in player finishes a game and rates it; the gameRecs
    # document is read back from the emulator and its z unpacked: the replay format (fmt pp-replay) with the rating inside
    import base64, gzip
    try:
        body = json.dumps({'fields': {'on': {'booleanValue': True}, 'every': {'integerValue': '1'}, 'rep': {'integerValue': '20'}}}).encode()
        req = urllib.request.Request(f'http://127.0.0.1:{fs_port}/v1/projects/pixel-pigskin/databases/(default)/documents/config/recs', data=body, method='PATCH',
                                     headers={'Authorization': 'Bearer owner', 'Content-Type': 'application/json'})
        urllib.request.urlopen(req, timeout=10).read()
        ok(True, 'config/recs set on the emulator: on, every game')
    except Exception as e:
        ok(False, 'setting config/recs on the emulator: ' + str(e)[:120])
    c = await br.new_context(viewport={'width': 844, 'height': 390})
    await c.add_init_script(script="(" + OINIT + ")()")
    p = await c.new_page(); await p.goto(emu_url(url, emu)); await p.wait_for_function('()=>window.__pp', timeout=30000); await p.wait_for_timeout(400)
    em = await p.evaluate(SIGN, ['delta' + stamp, 'delta' + stamp + '@example.com', 'DELTA'])
    res = await p.evaluate("""async()=>{const W=t=>new Promise(r=>setTimeout(r,t));const pp=window.__pp;pp.ttlShow(true);pp.xhQuick();
     const pre=async()=>{for(let i=0;i<400;i++){const G=pp.G();if(G&&G.mode==='presnap'&&!(pp.BEAT&&pp.BEAT.on))return;if(G&&G.mode==='kickoff')pp.kickDeep();if(G&&G.bn)G.bn.left=0;if(pp.BEAT)pp.BEAT.on=null;await W(50)}};
     await pre();for(let i=0;i<40&&!pp.PDA.want;i++)await W(250);const want=pp.PDA.want;
     for(let k=0;k<2;k++){const S=pp.S(),i=S.plays.findIndex(q=>q.run);if(i>=0)pp.callPlay(i);pp.INP.snap('run');await pre()}
     pp.endGameNow();await W(800);const r=document.querySelector('#post [data-rt="2"]');if(r)r.click();
     for(let i=0;i<60&&!/SENT|when online/.test((document.getElementById('pdl')||{}).textContent||'');i++)await W(250);
     return {want,line:(document.getElementById('pdl')||{}).textContent||'',rated:!!r}}""")
    ok(bool(em) and res['want'] and res['rated'] and res['line'].startswith('PLAY DATA SENT'), f'a collected game, signed in, rated ABOUT RIGHT: "{res["line"]}" (collected {res["want"]})')
    try:
        req = urllib.request.Request(f'http://127.0.0.1:{fs_port}/v1/projects/pixel-pigskin/databases/(default)/documents/gameRecs?pageSize=300',
                                     headers={'Authorization': 'Bearer owner'})
        docs = json.load(urllib.request.urlopen(req, timeout=10)).get('documents', [])
        mine = [d for d in docs if d.get('fields', {}).get('from', {}).get('stringValue', '').startswith('delta' + stamp)]
        f = mine[0]['fields'] if mine else {}
        R = json.loads(gzip.decompress(base64.b64decode(f['z']['stringValue']))) if f else {}
        ok(bool(mine) and set(['z', 't', 'v', 'from', 'mode', 'snaps', 'flags', 'kb']) <= set(f) and R.get('fmt') == 'pp-replay' and R.get('rate') == 2 and R.get('done') is True and len(R.get('plays', [])) >= 2,
           f'the collected game round-trips: fmt {R.get("fmt")}, {len(R.get("plays", []))} plays, rate {R.get("rate")}, done {R.get("done")}, mode {f.get("mode", {}).get("stringValue")}, {f.get("kb", {}).get("integerValue")} KB')
    except Exception as e:
        ok(False, 'reading the collected game from the emulator: ' + str(e)[:120])
    await c.close()

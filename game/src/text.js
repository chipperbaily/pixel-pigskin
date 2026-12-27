/* ---------- v5.78 (#448): THE GAME'S LONG TEXTS, AND THE TEXT PACK ----------
   HOW TO PLAY, the STADIUM controls, HOW RANKED WORKS, the guided first drive, one-time tips and the coach's fixed notes, each under a key. Everything that shows one asks tx(key) or txh(key).
   A TEXT PACK (packs/text/current.json, packs.js) can change any of them, and add or change What's new lines, with no game version: {v:1, text:{key: "words"}, news:{"5.81":["line"]}}. A key the pack doesn't have, or
   a text that fails the check (txtCheck), shows the game's own words below. Button labels and short words on the field stay in the code.
   IN A TEXT: {name} = a value the game puts in (a pack may use only the ones the game's own text has); {key:words} = shown only with a keyboard; **words** = bold. No HTML: a pack's text is always shown as plain text. ---------- */
const TXB={
 /* HOW TO PLAY */
 "how.bullet":"; the BULLET button{key: (OR B)} throws harder.",
 "how.pass":"Drag the QB back and let go. Pull away from where you want the ball to go. The ring shows where it lands: green = open, yellow = tight, red = covered. To cancel, let go near where you started. To scramble, hold another finger anywhere else: the QB runs toward it; flick it to juke{key: (OR ARROW KEYS TO MOVE, SPACE TO JUKE)}. The numbers are your receivers: tap one to throw to him{key: (OR PRESS 1-5 ON A KEYBOARD)}{bullet}",
 "how.run":"Tap the RB, then swipe up or down to steer and keep your finger down. Tap the JUKE button{key: (OR SPACE)} to dodge. Tap the corner button{key: (OR PRESS C)} for PLAY CALL; your call stays until you change it. Defenses can slant their line now: if they keep beating you to one side, run the other way. Two new RUN PLAYS: power (a guard pulls and leads through the hole) and QB sneak (the surest yard in football, but a stacked line can stop it). New players get a box count before RUN PLAYS and a heads-up when the defense might slant; after every run you see if their line slanted into it or away. In all plays: single wing, a direct snap to a deep tailback who follows two lead backs and a pulling guard off tackle.",
 "how.kick":"Pull down from anywhere: pull farther for more power. Straight down aims straight; pull sideways to aim (pulling left aims right). The wind arrow shows how the wind pushes the ball. After a touchdown: kick for 1 point or go for 2.",
 "how.fourth":"Tap the corner button: punt, field goal (only when in your kicker's range) or go for it. The % is for a good kick. Past midfield, punt short drops the ball inside their 14 with no return. Hold the pull too long and the kick can be blocked. The defense sometimes sends everyone: a fake beats that. You can also drag the QB or tap the RB to go for it. In the last 30 seconds of a half you can kick a field goal on any down.",
 "how.defense":"When the other team has the ball the computer plays the drive. Turn on CALL YOUR DEFENSE in SETTINGS to pick a scheme before each drive. When you defend every snap (DEFENSE ONLY, or a friend online), slant your line to guess where the run is going.",
 "how.gap":"On an inside run, tap a gap between your linemen before the snap to pick the hole. The RUN box on the carrier snaps it.",
 "how.check":"Before the snap, CHECK changes the play at the line: FLIP it to the other side, RUN or HOT, or SWAP TO one of the suggested plays. A check lasts one down.",
 "how.motion":"Before the snap, MOTION{key: (OR PRESS M)} sends your slot a few yards across. If a defender follows him, it is probably man; if the defense shifts, zone. Then CHECK > SWAP to the play that beats it.",
 "how.calldef":"With CALL YOUR DEFENSE on (SETTINGS), you pick the scheme before each of their drives. AUTO is the computer's suggestion; the i on a card says what it stops and what beats it.",
 "how.phone":"HOLD YOUR PHONE SIDEWAYS. IF THE GAME ASKS YOU TO TURN IT AND NOTHING HAPPENS, TURN OFF THE ROTATION LOCK IN CONTROL CENTER.",
 "how.linked1":"A LINKED LEAGUE IS A LEAGUE YOUR COMMISSIONER RUNS FOR SEVERAL FRIENDS. MY LEAGUES, JOIN A FRIEND'S LEAGUE: TYPE THE 5-DIGIT CODE (OLDER LEAGUES: 6 LETTERS AND DIGITS), PICK AN OPEN TEAM.",
 "how.linked2":"PLAY YOUR GAME AS USUAL. WHEN IT ENDS THE RESULT IS SENT TO THE COMMISSIONER. NO CONNECTION: IT WAITS ON YOUR DEVICE AND IS SENT LATER. THE LEAGUE MOVES ON WHEN THE COMMISSIONER MOVES IT, AND HIS RESULT IS THE REAL ONE.",
 "how.linked3":"UPGRADES YOU BUY GO TO YOUR TEAM IN THE CLOUD. LEAVE LEAGUE FREES YOUR TEAM AND KEEPS THE LEAGUE ON THIS DEVICE AS A LOCAL LEAGUE.",
 /* STADIUM: THE CONTROLS (HOW TO PLAY and the first STADIUM game) */
 "st.c1":"**Snap:** touch the QB, or tap SNAP.",
 "st.c2pull":"**Throw:** pull back from the QB, then let go.",
 "st.c2buttons":"**Throw:** tap a receiver's button. Hold it for a lob.",
 "st.c3":"**Run:** drag on the left to steer. Tap the right side to juke.",
 "st.k1":"**Snap:** Space.",
 "st.k2":"**Throw:** 1 to 5, or click a receiver.",
 "st.k3":"**Run:** arrows steer, Space jukes.",
 "st.snap":"Tap SNAP, or touch the QB: the same finger then aims the throw. SNAP works while the men are still walking up.",
 "st.pull":"**PULL:** press on the QB or the right side and drag away from where the ball should go; let go to throw (short is a bullet, far is a lob).",
 "st.buttons":"**BUTTONS:** tap {buttons} for a bullet, hold it for a lob; the tags show the same letters.",
 "st.tag":"You can also tap a receiver's tag.",
 "st.move":"Drag on the left side to move the QB and steer the runner. Tap the right side to juke.",
 "st.choices":"CAMERA and THROWS are in the game's MENU, and in SETTINGS. BY CAMERA uses PULL with the SIDE and PIXEL VIEW cameras and BUTTONS behind the QB, or lock PULL or BUTTONS.",
 "st.keys":"Space snaps. 1 to 5 throw to that receiver (Shift for a lob); before the snap they change his route. Arrows or WASD move the QB, then steer the runner. Space or J jukes. V turns the camera.",
 "st.mouse":"Click a receiver's tag to throw to him, or drag to aim a lob where you let go.",
 "st.pad":"A snaps. X makes it a run, B opens the plays, Y kicks on 4th down. D-pad left or right swaps the play, up or down opens CHECK. Hold RB and press a receiver's button (LB for the back) to change his route. Then {buttons} throw to that receiver: tap for a bullet, hold to lock on, hold RT as you let go for a lob, double-tap for a pump fake. The left stick moves and steers, A jukes on a run. A goes on after a result. START is the menu.",
 "st.fun":"With ARCADE and FUN on, swipe on a run: forward is a stiff arm, back is a spin. Tap while your pass is in the air and the receiver goes for it.",
 "st.kickauto":"Kicks, punts and returns play by themselves in a second or so; tap to skip to the result. To play them yourself, pick KICKS: MANUAL in SETTINGS > PLAY.",
 "st.kicktouch":"Drag back and let go to kick. On their punt: tap to start, tap for a fair catch, then drag to run and tap to juke.",
 "st.kickkeys":"Space snaps, the arrows set power and aim, Space kicks. On their punt: Space to start, Space for a fair catch, the arrows run, Space jukes.",
 /* HOW RANKED WORKS */
 "rank.bot":"You play offense against a bot matched to your rating. The computer runs its drives.",
 "rank.place":"Your first game places you: against the level 2 bot, the score puts you between {low} and {high}.",
 "rank.margin":"A win raises your rating and a loss lowers it. The bigger the margin (up to 20 points), the bigger the change.",
 "rank.climb":"It's easier to climb low and harder high: wins count for more at low ratings, losses for more at high ones.",
 "rank.forfeit":"A forfeit counts as a loss by 20. No ties: a tie goes to sudden-death overtime, again and again.",
 "rank.teams":"Both teams are rated 5 with no upgrades. Quarters are 90 seconds.",
 "rank.speed":"Game speed rises with your rating, from {slow} at 100 to {fast} at 1000. Above 1000 the bot's team gets stronger.",
 "rank.season":"A season lasts 3 weeks. When a new one starts, a rating above 500 moves halfway back to 500 (900 becomes {cut}). Your best rank of each season, your peak and your unlocks are kept.",
 "rank.stats":"STATS keeps your career numbers from every ranked game you finish.",
 "rank.account":"Signed in with Google, your rating follows your account, and friends you accept see your rank on the FRIENDS leaderboard.",
 /* THE GUIDED FIRST DRIVE */
 "first.pass":"Drag the QB back and let go.",
 "first.quick":"Or tap a receiver to throw right away.",
 "first.run":"Tap the running back, then swipe up or down to steer.",
 "first.call":"Tap PLAY CALL to pick a play, or just snap and the suggested play runs.",
 "first.xp":"Pull down to kick. Pull sideways to aim.",
 /* ONE-TIME TIPS */
 "tip.scout":"Every team defends its own way. Check the scouting line.",
 "tip.motion":"MOTION: if a defender follows him, it's man. If they shift, it's zone. Then CHECK > SWAP.",
 "tip.hot":"BLITZ! Your HOT receiver broke off: throw it now.",
 "tip.robber":"A robber sat on your first read. Look to #2.",
 "tip.rotate":"The safety rotated to your trips. The backside is open.",
 "tip.blitz":"They're sending extra rushers! A quick throw or a screen works well.",
 /* COACH'S NOTE */
 "note.rot.good":"They rotated to your trips, and you went backside.",
 "note.rob.good":"You read past the robber to your #2 and #3 reads.",
 "note.rob.bad":"A robber sat on your first read and took it away. When the middle defender jumps #1, look to #2.",
 "note.rot.bad":"They rotated to your trips and your throws to that side went nowhere. When the safety rotates over, throw backside.",
 "note.tell.good":"You read their blitz and beat it.",
 "note.tell.bad":"They showed blitz and got there. When a defender walks up into a gap, check to a screen or HOT.",
 "note.bluff.bad":"They showed blitz and backed out, and your check lost yards. If both safeties stay deep, it may be a bluff.",
 "note.crowd.bad":"They crowded the line with linebackers and your runs went nowhere. When they crowd, try play-action.",
 "note.safety.bad":"You threw a pick in front of a safety cheating up. When he creeps up, go deep over him.",
 "note.corner.bad":"You threw a pick near a corner cheating inside. When he cheats in, throw outside or deep on him."
};
const TXP={t:{},news:{}};
/* the words of a key, the values put in. K = what {key:...} shows (HOW TO PLAY's own rule), else it is left out */
function tx(k,V,K){const t=TXP.t[k]||TXB[k]||'';return t.replace(/\{key:([^}]*)\}/g,(m,a)=>K?K(a):'').replace(/\{([a-z]+)\}/g,(m,a)=>V&&V[a]!=null?String(V[a]):'')}
/* the same, ready for the page: plain text made safe, **bold** */
const txh=(k,V,K)=>tx(k,V,K).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>');
/* what a pack file says -> what the game uses (pure; tests/packs-check.js runs it too) */
function txtCheck(o,B){const bad=[],text={},news={},R={ok:false,text,news,bad};if(!o||typeof o!=='object'||o.v!==1){bad.push('v is not 1');return R}
 const line=(s,n)=>typeof s==='string'&&s.trim().length>=2&&s.length<=n&&!/[<`\u0000-\u001f]/.test(s),vars=s=>[...s.matchAll(/\{([a-z]+)(:[^}]*)?\}/g)].map(m=>m[1]);
 for(const k of Object.keys(o.text||{})){const s=o.text[k];if(!(k in B)){bad.push(k+': the game has no such text');continue}if(!line(s,1500)){bad.push(k+': not plain text, or over 1500 letters');continue}
  if(/[{}]/.test(s.replace(/\{([a-z]+)(:[^{}]*)?\}/g,''))||vars(s).some(v=>!vars(B[k]).includes(v))){bad.push(k+': a {value} this text does not have');continue}text[k]=s}
 for(const v of Object.keys(o.news||{}).slice(0,40)){const L=o.news[v];if(!/^\d{1,2}\.\d{2}$/.test(v)||!Array.isArray(L)||!L.length||L.length>8||!L.every(s=>line(s,400))){bad.push('news '+v);continue}news[v]=L.slice()}
 R.ok=true;return R}
function txtUse(o){const r=txtCheck(o,TXB);if(!r.ok)return false;TXP.t=r.text;TXP.news=r.news;return true}
try{if(typeof pkReg==='function')pkReg('text',txtUse)}catch(e){quiet('text:start',e)}
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{TXB,TXP,tx,txh,txtCheck,txtUse})}catch(e){quiet('text:start',e)}})}catch(e){quiet('text:start',e)}

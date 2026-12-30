/* ----- new-version notice (v1.75). Only on chipperbaily.github.io. Reads APP_VERSION from the live ./index.html as TEXT (never parsed or run). Beta (/beta/) reads its own folder's index.html, so each channel checks its own version. -----
   v3.83 (owner, Dec 11: "every 20 is probably okay"): it checks 10 s after start, when the app comes back on screen (at most once every 20 minutes), and every 20 minutes while a menu
   screen is up (never in a live game or an online room). Once a newer version is known it is kept in memory and the bar shows on EVERY menu screen (HOME, MY LEAGUES, the hub, the
   LEAGUE / TEAM / BOOK / LOOK / EXHIB tabs, SETTINGS, SAVES AND CODES) until it is tapped or hidden; never in a game, the call sheet, the designer, an online room, the Full offseason or while
   saving (it shows at the next menu screen). x hides it until a newer version (device key pixelPigskin.nvx). After any update, HOME says "Updated to V..." once and opens What's new. */
const NV_ON=location.hostname==='chipperbaily.github.io'||!!window.__nvOn,NV_GAP=20*60*1000,NV={latest:null,dismissed:null,last:0,busy:false};
const NV_X='pixelPigskin.nvx',NV_SEEN='pixelPigskin.lastv';
try{NV.dismissed=localStorage.getItem(NV_X)||null}catch(e){/*fine: storage*/}
const nvRe=/const APP_VERSION\s*=\s*["']([0-9A-Za-z.\-]{1,16})["']/;
const nvCmp=(a,b)=>{const x=String(a).split('.').map(Number),y=String(b).split('.').map(Number);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d<0?-1:1}return 0};
async function nvFetch(){
 const res=await fetch('./index.html',{cache:'no-store'});
 if(!res||!res.ok)return null;
 if(res.body&&res.body.getReader&&typeof TextDecoder!=='undefined'){ /* the constant sits near the top, so stop reading once it is found */
  const rd=res.body.getReader(),dec=new TextDecoder();let acc='';
  for(;;){const{done,value}=await rd.read();if(done)break;acc+=dec.decode(value,{stream:true});
   const m=nvRe.exec(acc);if(m){try{rd.cancel()}catch(e){quiet('vr:nvFetch',e)}return m[1]}
   if(acc.length>400000){try{rd.cancel()}catch(e){quiet('vr:nvFetch',e)}break}}
  return null}
 const m=nvRe.exec(await res.text());return m?m[1]:null}
const nvBusyScreen=()=>{try{return!!((typeof GMD!=='undefined'&&GMD)||(G&&(G.mode==='live'||G.mode==='kickaim'))||PC.on||DS.on||(typeof OL!=='undefined'&&OL.on)||UI.scr==='ofs'||UI.scr==='ol'||UI.scr==='pcs'||UI.scr==='dcs'||UI.scr==='pd'||HOME.saving)}catch(e){return false}};
async function nvCheck(force){
 try{
  if(!NV_ON||NV.busy||document.visibilityState!=='visible'||navigator.onLine===false)return;
  if(!force&&NV.last&&Date.now()-NV.last<NV_GAP)return;
  NV.busy=true;let v=null;
  try{v=await (window.__nvFetch||nvFetch)()}finally{NV.busy=false}
  if(!v)return; /* every failure is silent and changes nothing */
  NV.last=Date.now();NV.latest=v===APP_VERSION?null:v;nvBar()   /* a different live version (newer, or a rolled-back one) */
 }catch(e){NV.busy=false}}
/* the screen the bar goes on: the screen that is showing, when it is a menu screen */
function nvHost(){
 try{if(nvBusyScreen())return null;
  const cg=$('cg');if(cg&&cg.classList.contains('on'))return cg;
  const tt=$('ttl');if(tt&&tt.classList.contains('on'))return tt.querySelector('.ttw')||tt;   /* v4.35: HOME (the title screen) shows the bar too (owner: it only showed after SETTINGS) */
  if(!UIM.has(UI.scr)&&UI.scr!=='')return null;
  const el=$(SHM[UI.scr]||UI.scr||'menu');return el&&el.classList.contains('on')?el:null}catch(e){return null}}
function nvBar(){
 try{
  document.querySelectorAll('#nvbar').forEach(e=>e.remove());
  if(!NV.latest||NV.latest===APP_VERSION||NV.latest===NV.dismissed)return;
  const host=nvHost();if(!host)return;
  const d=document.createElement('div');d.id='nvbar';d.setAttribute('role','status');
  d.innerHTML=`<button class="btn xs nvgo" data-nv="go">NEW VERSION V${hmEsc(NV.latest.toUpperCase())} · TAP TO UPDATE</button><button class="btn xs alt nvx" data-nv="x" aria-label="Hide until the next version">×</button>`;
  if(host.id==='menu'){const h=host.querySelector(':scope>h1');host.insertBefore(d,h?h.nextSibling:host.firstChild)}else host.insertBefore(d,host.firstChild)
 }catch(e){quiet('vr:nvBar',e)}}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('[data-nv]');if(!b)return;
 if(b.dataset.nv==='x'){NV.dismissed=NV.latest;try{localStorage.setItem(NV_X,NV.latest)}catch(x){/*fine: storage*/}nvBar()}
 else if(b.dataset.nv==='new'){nvWhatsNew()}
 else if(b.dataset.nv==='newx')scrOvHide('nvpg');else if(b.dataset.nv==='home'){scrOvHide('nvpg');openHome()}
 else if(b.dataset.nv==='old'||b.dataset.nv==='newer'){NVP.i+=b.dataset.nv==='old'?1:-1;NVP.open=-1;nvPage(`[data-nv=${b.dataset.nv}]`)}
 else if(/^o\d/.test(b.dataset.nv)){const i=+b.dataset.nv.slice(1);NVP.open=NVP.open===i?-1:i;nvPage(`[data-nv=${b.dataset.nv}]`)}
 else{if(NV.reloading)return;NV.reloading=1;try{saveNow()}catch(x){quiet('vr:on click',x)}try{(window.__nvReload||(()=>location.reload()))()}catch(x){quiet('vr:on click',x)}}});
/* ----- after an update: "Updated to V..." once, and What's new (the player notes of the versions since the last one seen) ----- */
const NV_NOTES=[
['6.51',[['PIXEL: big games look big','RANKED, KNOCKOUT and league games have their own logos on the 25s and a stadium around the field.'],['PIXEL: the field','NFL yard numbers, a coaches box, a dotted line around it and an X for the kickoff. A pass leaves a trail in the air.'],['PIXEL: coverage and screens','Flats stay flat, safeties play closer to your deepest receiver, and on a screen your wide men block for the catch.']]],
['6.50',[['PRACTICE on defense','After a play the next one lines up by itself again.']]],
['6.49',[['PIXEL: near the goal line','Look at the safeties. Two deep: run it. One deep: throw behind the linebackers.'],['PIXEL: wide runs','The JET SWEEP goes around the end, and a toss takes a moment to get going.'],['PIXEL: rolling out','Somebody comes up and keeps outside of your QB. The throw behind him is open.']]],
['6.48',[['GRIDIRON: the Y button','CHECK is on Y in CASUAL too. A button with no job right now is faint.'],['iPad','Holding a button no longer selects it like text.'],['Camera style','It is gray in PIXEL VIEW, where it changes nothing.']]],
['6.47',[['GRIDIRON: automatic kicks','The players stay on the field while the result shows.']]],
['6.46',[['Red zone plays','Inside the 10 PLAY CALL shows eight plays drawn for the short field.'],['PIXEL: the blitz','Your back picks up the extra man or goes out, and a man goes with him. Send more rushers than there are blockers and one comes free.'],['PIXEL: zones','Defenders stay home on short routes. The deep route behind them is the answer.'],['PRACTICE','An interception ends the rep. Nobody runs it back.']]],
['6.45',[['TRAINING ROOM','From PLAYBOOK and CONTROLS, Escape or B on a controller brings you back there, not to HOME.']]],
['6.44',[['PRACTICE','LAST PLAY, under the count, says how your last rep ended. It stays until the next one is over.']]],
['6.43',[['Replays','CLOSE stands beside the other buttons.'],['GRIDIRON lines up at once','Change the play or press a button, and everybody is on his spot.'],['KNOCKOUT','The first card of a game says which round it is.']]],
['6.42',[['Automatic kicks','With Kicks on AUTO you see only the result. No kick to watch, on PIXEL and on GRIDIRON.'],['INCOMPLETE','GRIDIRON says it on the field, where the ball comes down.'],['A controller on a computer','GRIDIRON shows its buttons at the lower right, with what each one does: snap, run, check, play call.'],['PIXEL: a smarter defense','A corner who stands off gives you the short throw, one who crowds the line can be beaten deep. Rushers chase a running QB for real, near the goal line they press, and your receivers finish their routes before they come back to help.']]],
['6.41',[['Upright phones','CALL YOUR DEFENSE shows the whole line about the last play.']]],
['6.40',[['Your QB has a name','PIXEL: when he runs past the line, the banner and his numbers say who he is.']]],
['6.39',[['GRIDIRON is SIM now','Real football speed, in every play style. If you picked ARCADE yourself, you keep it. To switch: SETTINGS, PLAY, Game style (in STANDARD and COACH).'],['Learn with a controller','The tutorial can be played with a controller or the keys, and the hints name your buttons. On a new page the ring starts on the yellow button.'],['Install it on a computer','HOME and the install page tell you how.']]],
['6.38',[['Smaller players again','On PIXEL, and on GRIDIRON with the PIXEL VIEW camera.'],['Calling a defense against a friend','The countdown and the SLANT buttons have their own place now, the cards are bigger, and you see the quarter and the clock.'],['STANDINGS','The number is the place in the division. RANKINGS has the whole league.'],['HOW TO PLAY','It tells you about the other thumb for a bullet.'],['Controller on GRIDIRON','The QB runs where the stick points, with every camera. The linemen in 3D stay still before the snap, and receiver letters are bigger on a big screen.']]],
['6.37',[['MENU in a friend game','When it is your turn to call a defense, MENU stays open and tells you that the clock runs. RESUME takes you to the call.'],['The red dot on MENU','MENU says again who is waiting for you.']]],
['6.36',[['KNOCKOUT is easier','Weaker teams in the early rounds, and an even final.'],['GRIDIRON: better throws','The ball meets your receiver as he comes out of his break, and he runs to it at full speed. Pulls and buttons throw the same way now.'],['GRIDIRON in 3D','It shows your second colors and your stripes, too.']]],
['6.35',[['Near the goal line','The snap stays at the same place on the screen, so your buttons and your pull do too. On PIXEL and GRIDIRON, with stands behind the end zones.']]],
['6.34',[['MENU on the RANKED card','Fixed: opening MENU while the card before a ranked game was up froze the game.'],['Easier to read','In the LIGHT look, BACK and the arrows in MY TEAM stand out. A milestone no longer covers YOU WIN!']]],
['6.33',[['Two colors and stripes','MY TEAM: FADE goes from one color to another, and camo, tiger and more get a second color. Tap his socks or sleeves for stripes.'],['Easier to see','Green teams have a pale line round them, and the helmet logo is smaller.'],['GRIDIRON: hold for a bullet','With BUTTONS a tap is a normal throw now, as with PULL, and a hold is a bullet. What you picked yourself stays.'],['Show your ring','Win a KNOCKOUT and SHARE sends a picture of your player, the ring and your five wins.']]],
['6.32',[['More room on a phone','Held sideways, SETTINGS and every other page use nearly the whole width of an iPhone.'],['GRIDIRON fills the screen','No more black strips beside the notch. The buttons stay where they were.'],['BULLET','Dark when it is off, yellow when it is on.']]],
['6.30',[['Two sets with the same colors','MY TEAM, COLORS: the arrow now goes through all of your color sets, also right after + NEW SET.']]],
 ['6.29',[['DAILY on GRIDIRON','Pick PIXEL or GRIDIRON on the DAILY page. One try a day counts, whichever you pick.'],['Any color on any piece','MY TEAM: tap + for shoes, socks, trim and more. Your own colors and color sets are kept.'],['BULLET everywhere','Every style has it, on PIXEL and GRIDIRON: tap BULLET, or anywhere with your other thumb.']]],
 ['6.28',[['PIXEL: the defense varies','Corners stand tight or off, and it changes every play. Look before the snap: throw short at an off corner, deep over a tight one.'],['Your styles are in every game','Helmet, jersey and pants styles and the logo from MY TEAM show in RANKED, SCRIMMAGE and KNOCKOUT too.']]],
['6.27',[['Upright on an iPhone','Nothing hides behind the notch, and no buttons lie on each other: MY TEAM, PLAYBOOK, DAILY, FRIENDS, SETTINGS and more.'],['Leaving early','A RANKED or KNOCKOUT game doesn\'t count if you leave before your first snap, or in the first minute at 0-0.'],['PRACTICE on GRIDIRON','Change where the ball is and everybody is there at once.']]],
['6.26',[['SETTINGS starts with your game','PIXEL and GRIDIRON are at the top left. Each keeps its own mode and difficulty, and you see only what it uses.'],['GAME SETTINGS before a game','One page in SCRIMMAGE, a league and RANKED: camera, difficulty, quarters, kicks. A tap on the other team\'s name changes its uniform.'],['Drive LEFT or RIGHT','One choice for every game, in SETTINGS, CAMERA.'],['Fewer switches','COACH\'S NOTES, CUTSCENES and HELP IMPROVE THE GAME are one switch each. What you had OFF stays OFF.'],['GRIDIRON calls it out','JUKE!, BIG HIT!, SACK! and more, and it stops for a split second on a big hit.']]],
 ['6.25',[['Hit effects on GRIDIRON','A tackled man flashes and the picture shakes a little, with the small players and in 3D. The switch is in SETTINGS.'],['END ZONES: None','MY TEAM, FIELD: plain grass with white painted lines.']]],
['6.24',[['Left by mistake?','A RANKED or KNOCKOUT game you leave in the first minute at 0-0 doesn\'t count. DAILY keeps your try until the first snap.'],['BATTERY SAVER','It does more on GRIDIRON now, with the small players and in 3D.']]],
['6.23',[['Smoother PIXEL','The players\' pictures are made before the snap, not in the middle of a play.'],['Slow phones','If GRIDIRON 3D runs slowly on your phone, the game asks you once and remembers it.']]],
['6.22',[['A controller on the screen','GRIDIRON with BUTTONS: A snaps, X runs, B opens the plays, Y checks or kicks, RB changes a route. After the snap the same buttons throw.'],['RUN and PLAY CALL','Always at the lower right, RUN on top.'],['QUIZ','MAN is right too against a blitz with man coverage.']]],
['6.21',[['PRACTICE goes fast','The next rep lines up by itself. Change the play, the defense and the spot right on the field, and try settings with TUNE.'],['The TRAINING ROOM','HOW TO PLAY on HOME has a new name. The tutorial, PRACTICE, the QUIZ, the playbook and the controls are all in there.'],['SETTINGS > DISPLAY','One setting covered the whole page and there was no way out. Fixed.']]],
 ['6.20',[['Smarter picks for you','In a FULL league, PICK FOR ME takes a starter first and leaves spare kickers alone. BEST CUTS keeps young talent.'],['Each play style keeps its own','Game style, speed, time to throw and gambles you change in COACH stay in COACH.']]],
 ['6.19',[['Trophies for keeps','Signed in, your KNOCKOUT rings and league titles stay with your account, and friends see them on your profile.'],['Your style against friends','PLAY A FRIEND shows camo, chrome and the other styles, and your helmet logo.']]],
['6.18',[['Emblems on GRIDIRON','A league team that wears a season emblem at midfield now shows it there, too.'],['Lighter players','The small players lost their black outline and are easier to see.']]],
 ['6.17',[['KNOCKOUT','A new tournament every day: 32 teams, five games, one loss ends it. Win it for a ring. Find it under DAILY.'],['Runs without throw buttons','In GRIDIRON the throw buttons stay away on a run.'],['A saved ranked game stays','It could get lost when the game updated.']]],
 ['6.16',[['The trophy room','Your season emblems, league titles and records on one page. Open it from RANKED.'],['Profiles','Tap a name in FRIENDS. Pick a background for your own.']]],
 ['6.15',[['A friend game shows more','While you wait: the score, the ball and what your friend is doing. A new page at the end, too.'],['Plain questions','Leaving a game, an invite and the timeouts all ask in the same simple box.'],['How do you like to play?','Three pictures, one tap.']]],
 ['6.14',[['Your styles on the field','CAMO, CHROME and all the others now show on the small players too.'],['Your logo on every helmet','The one you picked in MY TEAM.']]],
 ['6.13',[['A new play designer','Tap a man, tap a route. WATCH IT runs the play on the same field.'],['The training room is one page','Your play and their defense together, on one field.'],['What\'s new','This page. Find it in SETTINGS, ACCOUNT, whenever you like.']]],
 ['6.12',[['Your leagues as posters','Your player in each team\'s uniform. The gear opens a league\'s settings.'],['SETUP in the league menu','Everything one league can change, on one page.'],['FRIENDS in a league','Who has played this week, the code, and START WEEK.'],['SAVES says where each league is','Online, in your account, or only on this phone.']]],
 ['6.11',[['A new offseason in full leagues','Your man at the left, one step a page.'],['WHO STARTS','Tap a man on the field to change him, before game 1.'],['DO IT ALL FOR ME','The whole offseason in one tap.']]],
 ['6.10',[['SEND REPORT is new','Say what it is about, write a few words, send.']]],
 ['6.09',[['Easier to read','TOUCHDOWN! stands out in every team color.'],['HOW TO PLAY shows your own throw','Also before your first GRIDIRON game.'],['No more double nicknames','In a new league every team has its own.']]],
 ['6.08',['TEAM > ROSTER shows your whole team on one field. Tap a player for his page; LIST shows everybody in one list.','TEAM > STATS: the season in twelve numbers, your players, every game and the history of your team.']],
['6.07',['The end of a season has its own page: SEASON OVER or CHAMPIONS!, how it ended, your MVP and NEXT SEASON.','ALL AWARDS shows your team\'s best players, the league\'s best teams and your MVP.']],
['6.06',['The league menu is GAME, LEAGUE, TEAM and DESIGN. DESIGN opens your league team\'s uniforms and field; the playbook is in HOW TO PLAY.','Big leagues: standings one conference at a time, TOP 25 on one screen, the whole season as one road on SCHEDULE, and playoffs as a bracket with lines.']],
['6.05',['SCRIMMAGE is one page: you and the rival, the level, the graphics and KICK OFF. The arrows change teams, a tap on your name changes your uniform.','OPTIONS there has the rest on nine tiles: ONE DRIVE, quarters, COACH ONLY, where you play and how the rival plays.']],
['6.04',['Halftime is one page: the score, one tip and START 2ND HALF. STATS is one tap away.','GAME STATS is new, at halftime, after a game and for every game of the season.','Joining a friend\'s league: big number keys for the code, then all teams with their helmets.']],
['6.03',['RANKED on one page: you and the rival face to face, how far the next rank is, and how many days the season has left. PLAY kicks off.','A new rank gets its own moment, with what it opens in MY TEAM.','ALL RANKS says what each rank opens, and HOW IT WORKS is a tab there. MY STATS has four pages and big numbers.']],
['6.02',['FRIENDS is new: your friends, the world board, adding a friend and a game code, each on its own page with big number keys.','Playing a friend: tap PLAY next to his name, or FRIENDS, then GAME CODE. You both stand face to face until the kickoff.']],
['6.01',['MY TEAM is your uniform everywhere outside leagues: RANKED, SCRIMMAGE, the DAILY and games with a friend. In SCRIMMAGE the arrows still go to every other team.','DAILY is new: the rival, the score and the clock, where the ball is, and what each star takes, all on one screen.','After the tutorial you can pick your colors: ten pairs, one tap.']],
 ['6.00',['A new HOME: RANKED and LEAGUES are the two big buttons, and the yellow one is what you played last. With one league, LEAGUES goes straight to your next game.','QUICK PLAY is called SCRIMMAGE now: one game, just for fun.','FRIENDS has its own button, and it says when an invite or a request is waiting.','Tap your team\'s name under the player to change his uniform.','HOW TO PLAY is new: six short lessons with a picture, and the TUTORIAL, TRAINING ROOM, PLAYBOOK and CONTROLS beside them.','Share the game: a code to scan, COPY LINK, or send it with an app.']],
['5.99',['SETTINGS are new: seven pages, nothing to scroll. Touch a setting and the line at the bottom tells you what it does.','GRAPHICS is one choice now: PIXEL, GRIDIRON or GRIDIRON 3D.','CONTROLS has your touch, controller and keyboard settings in one place, with a picture of every button.','The game\'s menu is bigger: RESUME, TIMEOUT, REPLAY and WHY?, which tells you why the last play ended like that.','Some plainer words: Time to throw, Stick sensitivity, and QBs are POCKET, BALANCED, SCRAMBLER or RUNNER.','The quiz: send a man in MOTION and watch who follows him. (PIXEL for now.)','GRIDIRON: the RUN button runs, also when a pass is called.']],
 ['5.98',['PLAY CALL is new: six big plays on one screen, nothing to scroll. TOP PICKS has three to try and three of yours. One tap calls it; the (i) tells you more.','NEW LEAGUE: pick your team from a wall of helmets and see your player in its uniform. OPTIONS has the name, the engine and the size.','The defense call looks the same way: six cards, one tap. AUTO asks if the game should call this drive or always.','PLAYBOOK is new too: OFFENSE and DEFENSE on one bar, and the button PLAYBOOK picks SIMPLE, BASIC or ADVANCED.','An old league code with letters turns into 5 numbers when the person who runs the league opens it.']],
 ['5.97',['iPhone and iPad: joining a league, your saves, FRIENDS and RANKED get their answers from the cloud at once. If something fails, the game says why.','League codes are 5 numbers.']],
 ['5.96',['Leagues look new. The next game shows your player and theirs, with one tip about their defense. SCOUT tells you more.','Four tabs in a league: GAME, LEAGUE, TEAM and BOOK. A green number on TEAM says how many upgrades you can buy.','LEAGUE has STANDINGS, RANKINGS, SCHEDULE and PLAYOFFS, each on one screen. Tap a week to see all its games.','Tap the league\'s name to switch leagues or to open its settings.','PIXEL also tells you why a play went wrong or right, on the banner and in MENU under EXPLAIN.']],
  ['5.95',['HOME has your player on it: the last team you played with, in its uniform. Tap him to open MY TEAM.','The page after a game shows your player, one big score and your next step first. The rest is right under it.','UPGRADES shows your players in a row: tap one to see what you can improve.','STADIUM has a new name: GRIDIRON. It plays the same.','GRIDIRON: the defense moves before the snap. Wait a moment and you may see what it really plays, but some moves are bluffs. DEFENSE GAMBLES in SETTINGS sets how often.']],
 ['5.94',['MY TEAM works for your league teams too: LOOK opens it, and TEAMS shows them all in a row. A league team can have its own field, and what your rank opened counts there as well.']],
 ['5.93',['MY TEAM is new for your ranked team: tap a part of the player to change it. Twelve styles, twelve helmet stripes, up to six uniforms, and every rank opens something.','CONTROLS shows each way to throw with a small picture, and you pick yours there. It is in HOW TO PLAY and in SETTINGS.','EXPLAIN, in the game\'s MENU, says what happened on the last play: your call, their defense, the throw or the run, and the result.']],
  ['5.92',['CALL YOUR DEFENSE asks before each of their downs: one tap on a card calls it. AUTO answers for this down, the rest of the drive, or always. Turn it on in SETTINGS.','PLAY A FRIEND has the same defense screen, with a big countdown.','GRIDIRON: players walk and run to the next play instead of sliding, SPRITES players are bigger, and holding RT before the snap zooms out.','GRIDIRON: kickoffs are kicked from the 35 again. Aimed kicks say what to do next until the ball is away.','SCRIMMAGE no longer picks two teams of nearly the same color.','iPhone: MENU, HOME and the other top buttons are easier to hit, and MENU works during the quiz.','MENU in a game has ENGINE, LOOK, CAMERA and PASSING, and you can change the engine between two snaps. REPLAY moved from the field into MENU.','On a touch screen, PULL SENSITIVITY in SETTINGS sets how far a pull throws.','GRIDIRON starts in 3D on a computer and with SPRITES on a phone. A LOOK you picked stays.','On a computer, a controller and the arrow keys work in every menu: move, pick, go back, change tabs.','CONTROLS, in MENU and SETTINGS, shows what every button and key does.','START or Escape opens MENU everywhere in a game, also over CALL YOUR DEFENSE and their drive.','GRIDIRON: LOOK (3D or SPRITES) is in MENU, beside CAMERA.','SETTINGS in a game stays in place, and the choice you picked is easier to see.']],
  ['5.91',['TRAINING ROOM: with ENGINE: GRIDIRON, your plays now run on GRIDIRON. FLIP SIDES and the quiz still use PIXEL.']],
  ['5.90',['GRIDIRON: pulling back from the QB always aims your throw, and the target stays on the field near the goal line.','GRIDIRON with SPRITES: a ring shows who has the ball, the ball points where it flies, and the end zones have the home team\'s name.','GRIDIRON: the BEHIND camera shows the running back at the goal line.','Two teams never look alike: TEAM COLOR AUTO-FIX now looks at the whole uniform, helmets and pants too.','Near the goal line the REPLAY button no longer covers the players.','Two teams from the same city have different short names at halftime and in the final box score.']],
  ['5.89',['GRIDIRON: the receivers\' numbers match the play card. 4 is the running back and 5 is the tight end, on the field and on the keyboard, in the play card\'s colors.','GRIDIRON: you can snap a two-point try again.','GRIDIRON: the whole end zone shows near the goal line, pulling back to throw draws the arc and the landing spot, and tackled men fall.','GRIDIRON starts on SPRITES and PIXEL VIEW. Your own choices stay.','GRIDIRON SIM: the linebackers hold, then drift back, as real ones do.','Reading the coverage: better questions, and the open receiver isn\'t always the same one.','A new crowd roar.','Easier to read: the words on the field are bigger and in a plain font. SETTINGS > DEVICE has TEXT SIZE: LARGE.','Left-handed? SETTINGS > DEVICE > BUTTONS: LEFT moves SNAP and PLAY CALL to the left corner.']],
  ['5.88',['Touchdowns have their own sound.','A video you share has sound now: the crowd, the hits and the touchdown roar. A TALL one ends with a title card.','A new start-up screen and welcome page.','GRIDIRON: CAMERA, THROWS and FLIP FIELD are in MENU now, so the field is clear. You can swipe for the next play while the result shows.','GRIDIRON: SIM plays harder on levels 1 to 6, and ARCADE is easier on levels 1 to 4.','A new trick play in GRIDIRON: HOOK AND LATERAL.','SPRITES: bigger players in SIDE.']],
  ['5.87',['GRIDIRON plays have their sounds now: the snap, the throw, the catch and the hits.']],
  ['5.86',['RANKED has an ALL RANKS screen: every rank, this season\'s emblems and your best so far.','After a first win in a browser, one small card shows how to put the game on your Home Screen. A season that is only on your phone asks once more to be saved.']],
  ['5.85',['ONE DRIVE: down 4 with 90 seconds left, score to win. SCRIMMAGE > MORE > GAME.','COACH ONLY in GRIDIRON: you call the plays and the computer\'s QB runs them. SCRIMMAGE > MORE > QB.','READ THE COVERAGE: a quiz in the TRAINING ROOM. See the defense, name it, pick the throw.','A halfback pass in ARCADE with FUN and TRICK PLAYS on.','GRIDIRON: the throw buttons stand in one low row behind the QB, and a phone that is too slow for 3D changes to SPRITES by itself.','PIXEL: after an incomplete pass, a swipe from the QB snaps right away.']],
  ['5.84',['A simpler HOME: one big PLAY NOW, then RANKED and LEAGUES. DAILY, PLAYBOOK, HOW TO PLAY and SETTINGS are in one small row. Your friends are inside RANKED; a red dot means one of them wants to play.','SETTINGS are sorted by topic: PLAY, CAMERA, GRIDIRON OPTIONS, LEAGUE, LOOK, SOUND, ACCOUNT and DEVICE. Every camera is in one place, and each page can go back to its defaults.','CASUAL, STANDARD and COACH now set the level, the kicks and the shows too. Your own settings stay until you tap one.','The menu music is off unless you turn it up in SETTINGS > SOUND. The fanfare for a touchdown or a win still plays.']],
  ['5.83',['Simpler screens. SCRIMMAGE > MORE has four rows, with the rest under MORE OPTIONS. CASUAL shows its plays on one screen. After a SCRIMMAGE there is a big PLAY AGAIN.','A level reads the same everywhere, like PRO · 5. EXIT TUTORIAL is always in the top corner.','GRIDIRON starts with the PIXEL VIEW camera and ARCADE unless you picked something else.']],
  ['5.82',['GRIDIRON with STYLE: ARCADE has more to turn on, in SETTINGS > GRIDIRON. SIMPLE PLAY CALL shows three big cards: SHORT, DEEP and RUN.','FUN adds challenges for stars, replays of your big plays and bigger touchdown celebrations. Each one has its own switch. The FLEA FLICKER is on a TRICK card in the play call.','GRIDIRON: the computer has a better answer when you keep calling ROLL SMASH or TRIPS SNAG.']],
  ['5.81',['GRIDIRON: a play\'s result shows once, and the down and distance change with it.','Tips before the snap are easy to read now, and GRIDIRON has them too.','GRIDIRON: TRY CAMERAS in SETTINGS > GRIDIRON gives you a different camera style each drive and asks if you liked it. See your votes there and pick a favorite.','GRIDIRON: touch the QB to snap; the same finger then aims the throw. A kickoff no longer adds its own banner.','Replays show the right down and distance.']],
  ['5.80',['GRIDIRON leagues: a league made on GRIDIRON plays your games on GRIDIRON. NEW LEAGUE has the ENGINE switch, and a league you already have can change between seasons, in its settings.','A controller works in GRIDIRON league games too.','GRIDIRON leagues: the easier first game works as in PIXEL.','RANKED shows your rank badge big again; the season emblem stays on the kickoff card and at midfield.','GRIDIRON has STYLE: SIM or ARCADE (quick, more deep shots), with FUN extras, and CAMERA settings. New players in CASUAL start on ARCADE. Falls and get-ups look right.']],
  ['5.79',['Replays and HIGHLIGHTS in PIXEL move smoothly.']],
  ['5.78',['GRIDIRON: field goals, extra points, punts and punt returns are played on the 3D field. They take a second or so by themselves; to kick and run them yourself, pick MANUAL in SETTINGS > GRIDIRON > KICKS.','GRIDIRON: kickoffs are played too, so drives start about where they do in the NFL, near the 30. On AUTO a kickoff is just one line.','SCRIMMAGE has the PIXEL / GRIDIRON switch again, a neater MENU during a game, and the top bar fits phones with rounded corners. SNAP sits in the corner.','SAVE OR SEND can make a TALL video, the shape Instagram and TikTok use.','The tutorial has a big EXIT TUTORIAL button, and playing any other game counts as doing it.','GRIDIRON is as quick as PIXEL between plays: the result goes by itself and you can snap at once. SETTINGS > GRIDIRON > BETWEEN PLAYS: WATCH brings back the old way.','GRIDIRON games have HIGHLIGHTS after the game, and REPLAY LAST PLAY works after a kick too.','New player art: bolder outlines, helmet logos, real face masks and a true 3-point stance.']],
  ['5.77',['FRIENDS has a WORLD leaderboard: THIS SEASON and ALL TIME. You are on it only if you turn on SHOW ME ON THE WORLD BOARD, and after 10 ranked games.']],
  ['5.76',['HOME shows your nickname instead of your email. SETTINGS > ACCOUNT has CHANGE NICKNAME.']],
  ['5.75',['New NFL-size leagues have an ARCADE CONF and a GRIDIRON CONF. Leagues you already have keep their names.','Behind the scenes: helmet logos, midfields, daily challenges and league team sets can now be added without a game update.']],
  ['5.74',['GRIDIRON: the computer now has an answer if you keep calling SPREAD MILLS or MAX LEVELS.']],
  ['5.73',['New names for the two engines: NEW is now GRIDIRON, and CLASSIC is now PIXEL.','SETTINGS > PLAY has ENGINE: pick GRIDIRON or PIXEL once for the whole game. GRIDIRON plays SCRIMMAGE for now; leagues, the TRAINING ROOM, RANKED and online follow.','GRIDIRON: a hot route you set before the snap stays on when you send a man in motion or flip the play.','On a sideways phone, menu pages use the screen down to the bottom.']],
  ['5.72',['RANKED: Season 1, OPENING DRIVE, is on. Your rank has a new emblem on RANKED, before the kickoff and painted at midfield. A season lasts 3 weeks.']],
  ['5.71',['Behind the scenes: a smaller first download.']],
  ['5.70',['GRIDIRON has REPLAY LAST PLAY, the same as PIXEL: watch the last play again, slow it down, turn the camera, and save or send it as a video.','A play\'s result shows in the same box in PIXEL and GRIDIRON.']],
  ['5.69',['GRIDIRON with a controller: before the snap, hold RB and press a receiver\'s button to change his route.','RANKED seasons are built and start on a date still to be announced: 3 weeks each, with an emblem for every rank.']],
  ['5.68',['GRIDIRON with a controller works like the lab: A snaps, X Y B A RB throw, RT makes it a lob. The full list is in HOW TO PLAY.','GRIDIRON on a keyboard: 1 to 5 before the snap change that receiver\'s route; Space snaps.','RANKED: the colors you pick for single pieces and the logo follow your Google account, and friends see your helmet with them.']],
  ['5.67',['RANKED: a STATS bar opens your career numbers: completion percentage, touchdowns, interceptions, rushing, scoring and your bests, with per game and last 10 columns. They start counting with this version.']],
  ['5.66',['RANKED: before the kickoff you see both teams. Tap one to pick its uniform or change its colors with the full color picker. Turn on AUTO-PICK to skip this.','MY RANKED TEAM: colors and uniforms open the same editor a league team uses, and the logo has its own color.']],
  ['5.65',['GRIDIRON: after the whistle the players walk back and line up for the next play. Call a different play and they shift to it. A tap puts everyone straight on his spot.','GRIDIRON: the computer now answers you if you keep calling ROLL SMASH and 7 other plays it used to ignore.','GRIDIRON: the open CHECK row no longer covers the QB and SNAP.']],
  ['5.64',['GRIDIRON: pick a LOOK in SETTINGS > GRIDIRON or SCRIMMAGE > MORE. SPRITES draws the players like in PIXEL, with a smaller download.','GRIDIRON: THROWS: AUTO is now called BY CAMERA, and the button on the field always shows which throw control you have.']],
  ['5.63',['GRIDIRON: the camera from above shows your offense going the same way as in PIXEL.']],
  ['5.62',['GRIDIRON: a camera from above, like PIXEL. Tap CAMERA on the field, or pick it in SETTINGS > GRIDIRON.']],
  ['5.61',['Fixed: tapping TIMEOUT more than once no longer uses more than one timeout.']],
  .../*@part:notes*/[
  ['5.60',['GRIDIRON: the result of a play stays up until you tap. One tap goes straight to the next play.']],
  ['5.59',['Behind the scenes: the player drawings now live in their own file, ready for a SPRITES look in GRIDIRON. Nothing changes on screen.']],
  ['5.58',['PIXEL: the down and distance sits in the top bar, so the field gets more room.']],
  ['5.57',['GRIDIRON: the POCKET setting now changes how long your line holds. Play pack 14.']],
  ['5.56',['GRIDIRON: play pack 13. The touch controls now come from the play pack, the same as in the lab.','SETTINGS > GRIDIRON: POCKET (EASY, NORMAL, NFL).']],
  ['5.55',['GRIDIRON: SNAP no longer covers RUN or PLAY CALL.','GRIDIRON: one slim row at the top (the down and distance sits in it), and the field stays clear of the notch.']],
  ['5.54',['GRIDIRON: the play result now shows after every play (it was missing in CASUAL).','GRIDIRON: route lines stay on while the QB has the ball.','GRIDIRON: FLIP FIELD (with the SIDE camera) turns the field the other way.','GRIDIRON: a full PULL sideways now reaches the sideline.','SETTINGS has a GRIDIRON part: THROWS, CAMERA, FLIP FIELD, QB TYPE and QUALITY. GAME SPEED is now PIXEL: GAME SPEED.']],
  ['5.53',['GRIDIRON: MENU > SEND LAST PLAY shares the last play, so the PC engine chat can look at it.']],
  ['5.52',['GRIDIRON: pick your QB TYPE (POCKET, HYBRID, SCRAMBLER or DUAL) in the set-up\'s MORE or in SETTINGS. It plays from play pack 11.','Leaving your first game no longer starts it again: you land on the SCRIMMAGE set-up.']],
  ['5.51',['GRIDIRON on a phone: a SNAP button, a THROWS button under CAMERA, and the play result after every play.']],
  ['5.50',['GRIDIRON plays at real speed (it was in slow motion), and between plays the teams line up by themselves, like PIXEL.']],
  ['5.49',['GRIDIRON on phones, fixed: drag back from the QB to snap, as in PIXEL. Throws: BUTTONS (X Y B A RB) with the BEHIND camera, PULL with SIDE, or pick one in SETTINGS. Smaller receiver tags; the engine choice and MORE sit beside KICK OFF.']],
  ['5.48',['GRIDIRON on phones: a phone with 3D can now play SCRIMMAGE on GRIDIRON, the new play engine on a 3D field. Tap a receiver to throw, drag to lob, drag to steer the runner, tap to juke.']],
  ['5.47',['Behind the scenes: the GRIDIRON engine can now be updated without a new game version.']],
  ['5.46',['RUN THIS PLAY: from a play in the PLAYBOOK straight to the line in the TRAINING ROOM, then change the formation or the defense right on the field. A SCRIMMAGE can now be abandoned for a new one: LEAVE GAME > START A NEW GAME.']],
  ['5.45',['On a computer, SCRIMMAGE can now be played on GRIDIRON: the new play engine on a 3D field, with keyboard, mouse or a controller. PIXEL stays as it was.']],
  ['5.43',['The game is a smaller download: about half as much to load, and the sounds stay on your phone between updates.']],
  ['5.42',['Play and defense card descriptions now wrap to a second line (a third on an iPad) instead of being cut off with ...']],
  ['5.40',['Uses less battery: the game draws at most 60 times a second, about 30 before the snap, and stops drawing while paused.','SETTINGS > DEVICE > BATTERY SAVER: about 30 frames a second all the time, for a longer-lasting phone.']],
  ['5.39',['The hash marks are now 45 feet from each sideline, as on a real 40-yard field: after a play near the sideline the ball is spotted 5 yards off the middle instead of 6.']],
  ['5.36',['PLAY A FRIEND: the next snap after a rejoin starts from the right hash, and the overtime coin toss comes from the game (the OVERTIME banner now says who gets the ball first).']],
  ['5.35',['HIGHLIGHTS and REPLAY LAST PLAY now come from the one game recording (nothing changes on screen).']],
  ['5.33',['Fixed: rating a game (TOO EASY / ABOUT RIGHT / TOO HARD) no longer resets MY RANKED TEAM.']],
  ['5.30',['New: when you hold a finger to move the QB, a ring shows where it went down and a dot follows your finger.']],
  ['5.29',['New: a league\'s first game starts with a coin toss too. SCRIMMAGE still gives you the ball first.']],
  ['5.28',['New: RANKED starts with a coin toss: either team can get the opening kick, and the other team gets the ball to start the second half.']],
  ['5.27',['Fixed: RANKED last games: a placement game that went to overtime reads OT without a stray dot.']],
  ['5.26',['Fixed: PLAY A FRIEND shows team names in capitals, like everywhere else.']],
  ['5.25',['Better: in RANKED a close win is worth more (win by 1: +20 at 100, +15 at 500, +6 at 1000).','Fixed: SCRIMMAGE has one name everywhere; O-LINE stays on one line; the line under each defense card is no longer cut off on an upright phone.']],
  ['5.24',['Better: DAILY CHALLENGE scores look like real football scores (DOWN 10, 14-24).','Fixed: small labels on the RANKED career tiles are easier to read, and HOW TO PLAY fits on one line on a phone.']],
  ['5.23',['Fixed: a pass caught behind the end zone is out of bounds, not a touchdown.','Ranked: from PLATINUM up, the opponent coaches smarter. It reads your habits faster, picks better defenses and disguises more, instead of just scoring more.','HOME is always at the top right: a bigger button on every screen, now also in the PLAY A FRIEND room and JOIN GAME. SAVES AND CODES has CLOSE at the top.','RANKED: your career (peak, record, best win, streak), RANK PROTECTED after a rank-up (your first loss can\'t drop you back), and a named rival for every rank, from the COPPER COYOTES to the HOF MONARCHS. FRIENDS shows NEWS: who ranked up, new peaks and win streaks.','DAILY CHALLENGE: a short game situation, the same for everyone each day, for up to 3 stars. One counted try a day, then practice as much as you like. DAILY is on HOME; FRIENDS shows how your friends did today. Stars never change your rating.']],
  ['5.22',['Ranked fixes: the stakes never show a drop below 100, a forfeited placement game reads right in LAST GAMES, your ranked team gets a name that fits, and the big badges show their ribbon.']],
  ['5.21',['MY RANKED TEAM: name your ranked team and pick its colors, uniform, helmet logo, field and where your rank badge goes. More unlocks as you climb (GOLD, DIAMOND, HALL OF FAME). Your team plays your ranked games, and your friends see its helmet on FRIENDS.']],
  ['5.20',['New rank badges: every rank has its own shield, and the top ranks get wings, flames and a crown. A rank-up now flips your badge. RANKED and FRIENDS have a new stadium look, with HOME at the top right.']],
  ['5.19',['CALL IT now sits on top of the defense card you pick, so you can see the play and its name. HOW RANKED WORKS is easier to read. On FRIENDS you can say NO to an invite. Online, the way out says LEAVE GAME once the game has started.']],
  ['5.18',['FRIENDS: if a friend has already invited you, PLAY becomes JOIN, and if you both invite each other you end up in the same game. Tapping NO tells your friend. Invites to games that have ended go away.','Online: MENU and LEAVE are always there while you wait on defense. CALL IT no longer covers the defense picture. A red dot on MENU tells you something is waiting.']],
  ['5.17',['RANKED: HOW RANKED WORKS shows every rank and badge, how your rating moves, and where you are. Ranked has its own camera (SIDE unless you change it in SETTINGS).','FRIENDS: friend codes are now 6 numbers. SHARE CODE sends yours.']],
  ['5.16',['New: FRIENDS (on HOME, next to RANKED). Sign in with Google to keep your ranked rating in your account, pick a nickname, and add friends by code or link. Your friends list is a leaderboard by rating, and PLAY sends a friend an invite to an online game.']],
  ['5.15',['RANKED: choose the camera (SIDE or BEHIND QB) on the RANKED screen or in SETTINGS during the game.']],
  ['5.14',['New: RANKED (on HOME). Play the bot matched to your rating, climb from COPPER to HALL OF FAME. Your first game places you.','The game speed now follows the level you choose (3.0 at level 1 up to 5.0 at level 6 and up); you can still change it in SETTINGS.']],
  ['5.13',['Your playoff record now shows during the playoffs (12-5 · PLAYOFFS 1-0). New setting PLAYOFFS IN RECORD (SETTINGS > GAME) adds it into one record instead.']],
  ['5.12',['Aim past the sideline to throw the ball away: the circle turns grey with THROW AWAY and the pass falls incomplete. The circle and the throw now always agree at the sideline.','A scrambling QB steers like any runner.']],
  ['5.11',['Fixed: after a QB scramble, later runners could only drift one way and could not be steered. Every play now starts with clean controls.','The HUT call before the snap is off for now.']],
  ['5.10',['New: TEAM COLORS (SETTINGS > SCREEN). Turn it on and the header, main buttons, selected tab and scoreboard stripe take your team\'s colors, on any theme.']],
  ['5.09',['Defenders take better angles and one DB on each defense is a burner, so long catch-and-runs get run down.','Suggestions mix it up more, add a run now and then, favor your favorites (and their variations), and from level 8 include rollouts.']],
  ['5.08',['BEHIND QB: on a phone held sideways, the QB stands higher and a pull to the bottom of the screen throws your longest pass.','Both end zones now show the home team\'s colors and name.']],
  ['5.07',['New theme: RETRO (SETTINGS > SCREEN > THEME): black and yellow menus with a bright green field.']],
  ['5.06',['Defense pick: tap a defense and a CALL IT button shows right on its card; no scrolling to the bottom.']],
  ['5.05',['Rollouts and the bootleg are no longer suggested; they\'re still in your playbook to call yourself.','Every pass play\'s info now says what it works best against.','Team names on the league hub stay readable after you switch between dark and light.']],
  ['5.04',['Play cards, the PLAYBOOK and the info screens now say the same thing about what a play or defense beats.']],
  ['5.03',['Behind the scenes: the light theme now only swaps colour names, and the field and play drawings share one colour list (no look change).']],
  ['5.02',['The suggested play and the default call now come from your style\'s own play sheet; CASUAL starts with a plain drop-back pass.','Defense pick cards: the drawing fills the card.','THEIR DRIVE: the scoreboard shows the new score with the card.','BEHIND QB: the camera keeps the QB in view on rollouts and scrambles; the RB\'s number tag no longer sits on his RUN tag; the down box hides during the replay.']],
  ['5.01',['Behind the scenes: the dark and light themes now share named colors on the main screens (no look change).']],
  ['5.00',['BEHIND QB looks better: a higher, closer camera with bigger, crisper players; an arrow at the edge for a receiver off the screen; players running across the field turn sideways.']],
  ['4.99',['REPLAY: a BEHIND QB button shows the last play from behind the quarterback (SIDE switches back). SAVE OR SEND records the view that is showing.']],
  ['4.98',['CASUAL: BIG GAIN and INTERCEPTED! show big at the spot, and the camera leans ahead on a deep ball.']],
  ['4.97',['CASUAL: their drive plays out in a small panel over the field, then it\'s your ball. Tap See their drive for the full list.']],
  ['4.96',['Rollouts: an edge rusher on the roll side gets to the QB a little sooner, so they can be sacked against edge pressure.']],
  ['4.95',['QB scramble: while you hold the ball on a pass, put another finger down to move the QB, or flick it to juke (arrow keys and Space too). Receivers break off their routes to help him.']],
  ['4.94',['QB rollouts: three new plays (SPRINT OUT, ROLL SMASH, BOOTLEG) where the QB moves before he throws, with a dashed arrow showing his path.']],
  ['4.93',['CASUAL: one target before the snap (the QB), and a RUN button beside PLAY CALL that snaps a run.']],
  ['4.92',['CASUAL: between plays the players jog back, walk up and set; SET and HUT are called (tap to skip).']],
  ['4.91',['CASUAL: a big down box over the line of scrimmage, with red zone, 3rd and 4th down and clock markers.','CASUAL: each play\'s result slides into the down box.']],
  ['4.90',['Each play style (CASUAL, STANDARD, COACH) shows exactly its own features, from one list.']],
  ['4.89',['Pop-up panels (help, backups, account, game log, report) open and close the same way everywhere.']],
  ['4.88',['Leaving a game always lands in the right place, and nothing from the last game is left behind.']],
  ['4.87',['The game starts faster on a new phone.']],
  ['4.86',['Screens no longer hide behind one another: opening one closes the last, and nothing behind HOME can be tapped.']],
  ['4.85',['At the top levels the pass rush no longer gets faster past level 7.','Defenders in man coverage play the ball better once it is thrown.']],
  ['4.84',['Game buttons follow one switch, so they no longer vanish or show through menus.']],
  ['4.83',['Game buttons come back after you use the play designer.','CASUAL halftime is short: the score and who gets the ball.']],
  ['4.82',['The play designer shows its field in the light theme, and BACK returns to the play.','Defense cards look like the offense cards, and their (i) opens the full info screen.']],
  ['4.81',['HOME comes up at once, leaving a SCRIMMAGE from HOME goes back to HOME, and the HOME card says Champions after a title.','Two teams from one city show their nicknames on the scoreboard.']],
  ['4.80',['Screen passes work against the blitz again: the back runs his route instead of staying in to block.']],
  ['4.79',['A cleaner, more consistent look on every screen.']],
  ['4.78',['One style of tabs, cards and headings on every screen, and a readable logo in the light theme.']],
  ['4.77',['A throw past the back of the end zone now lands just past the end line (no defender chases it out of the stadium).']],
  ['4.76',['New: bigger play cards in Basic, a SCRIMMAGE from HOME, and a cleaner look everywhere.']],
  ['4.75',['Clearer words: one PLAY CALL button, team ratings as stars, one row of STANDINGS tabs, and no city twice in a new league.']],
  ['4.74',['New: clearer save status, no duplicate leagues from your own code, and the music button tells the truth.']],
  ['4.73',["New: kicks happen by themselves in Casual, seasons tell you what's at stake, and you see the other team's drive."]],
  ['4.72',['Suggested plays and scouting for SMASH, SPREAD SPOT, TRIPS SNAG and EMPTY SPACING now match how they really play.']],
  ['4.71',['SCRIMMAGE games can now be played with an Xbox-style controller.']],
  ['4.70',['New: the crowd builds when the game is close and late, big downs get a drumline, and you can hear the rain and the wind.']],
  ['4.69',['New: your first opponent always looks different, and the game\'s link shows a picture when you share it.','On an upright phone the game asks you to turn it sideways (PLAY UPRIGHT is gone).']],
  ['4.68',['New: the tutorial keeps it simple, and iPad screens are easier to read.','Every tab in the bottom bar keeps its label, and TEAM has its own icon.']],
  ['4.67',['On a pass, your running back stays in to block when a linebacker or defensive back blitzes.']],
  ['4.66',['CALL A PLAY: each concept card has one Formation button instead of a row of tiny chips; RANDOM and FLIP are under OPTIONS.','CALL YOUR DEFENSE shows bigger cards, 3 across on a phone.']],
  ['4.65',['New: a cleaner, more consistent look across every screen.']],
  ['4.64',['The game opens a little faster: the recorded sounds now load at your first tap instead of at start.']],
  ['4.63',['Clearer play cards: SMASH and SPREAD SPOT beat man coverage, TRIPS SNAG beats Cover 3, and EMPTY SPACING now has a deep shot outside.']],
  ['4.62',['A problem report now lists the last few plays and your key settings, so a bug can be found and fixed faster.']],
  ['4.61',['Near the goal line, receivers no longer run out the back of the end zone. KNEEL shows in the 1st half only when kneeling runs out the half.']],
  ['4.60',['HAIL MARY shows on the simple call sheet in the last seconds of a half.']],
  ['4.59',['A runner tackled just short of the goal line is now down at the 1 (it could give first and goal at the goal line).']],
  ['4.58',['A cleaner look: the pixel font only for titles, banners, the score and the one big button; everything else in the regular bold font. Nothing shows over an open sheet. COACH: MOTION is inside CHECK, and CALL YOUR DEFENSE keeps BASIC / ADVANCED / KEY under OPTIONS. HOME has one big PLAY button (CONTINUE, or SCRIMMAGE straight to kickoff) and a small row: LEAGUES, PLAYBOOK, HOW TO PLAY and settings. SCRIMMAGE shows the two teams and KICK OFF; the rest is under MORE. In CASUAL, the GAME tab shows the matchup and one line.']],
  ['4.57',['A simpler CASUAL game: just the field and CALL PLAY, one grid of plays with plain words, a short SETTINGS page (MORE SETTINGS has the rest) and one card for your upgrades. STANDARD adds CHECK and the last-call line; COACH adds MOTION and the read order.']],
  ['4.56',['KNEEL - SUGGESTED now shows when kneeling runs out the half (2nd half, or deep in your own end before halftime). KNEEL is never offered on 4th down.']],
  ['4.55',['KNEEL: leading late in a half, the PLAYS sheet offers KNEEL (marked SUGGESTED when kneeling runs out the half). MOTION now goes out and comes back, so your play keeps its spacing.']],
  ['4.54',['Cleaner screens: CALL YOUR DEFENSE has big pictures like the playbook (the chips are on the (i) screen); NEW LEAGUE uses the regular font, team names fit on one line, and the team sets are one choice row; the TRAINING ROOM has the usual header and the light theme; UPRIGHT PLAY TURNS is only in SETTINGS > DEVICE; LEAGUE settings rows match the others; the UPGRADES rules are behind an (i); FIELD GOAL is marked SUGGESTED in the last seconds of the first half.']],
 ['4.53',['Fixes from a long playtest: a tap meant for a closing banner no longer snaps and throws; nothing on the field draws over the PLAYS sheet; THEIR DRIVE\'s score clears MENU; a timeout shows a note; highlights show the clock and score of the play; QB Sneak; the final screen no longer jumps after you rate the game.','HOW TO PLAY has cards for TAP THE GAP, CHECK, MOTION and CALL YOUR DEFENSE. CALL YOUR DEFENSE starts on AUTO each drive (unless DEFAULT CALL is KEEP LAST).']],
 ['4.52',['Fix: the MOTION button no longer shows over the CALL A PLAY sheet.']],
 ['4.51',['MOTION is shorter: your slot moves about 3 yards, so the defense still shows man or zone and your next play keeps its spacing.']],
 ['4.50',['Behind the scenes: the game\'s biggest files are split into smaller pieces. Nothing should look or play differently.']],
 ['4.49',['New: MOTION (key M), above CHECK before the snap. Your slot receiver jogs across the formation. If a defender follows him, it\'s probably man; if the defense shifts, zone. Then use CHECK > SWAP. Not in online games.']],
 ['4.48',['Smarter routes on SMASH and FLOOD plays: against two deep safeties the corner route flattens under them, and against one deep safety the FLOOD out route settles in the open spot.']],
 ['4.47',['Play pictures now fit the whole play: no more routes or numbers cut off at the edges.','CALL A PLAY uses the big playbook cards, with the FORMATION / CONCEPT / FAVS / MINE filters at ADVANCED.','Defense card names are readable, the info screen keeps its buttons on screen, and the install card no longer pushes HOME off a sideways phone.','Defenders chasing from behind close a little faster, and a bend-but-don\'t-break defense no longer plays PREVENT early in the game.']],
 ['4.46',['Behind the scenes: every setting now lives in one list. Your settings and the SETTINGS screen stay exactly as they were.']],
 ['4.45',['Messages take turns: banners, field words, tips and notes no longer pile on top of each other, and a note waits until the play-call sheet closes.']],
 ['4.44',['Smarter deep routes: on four-verticals style plays, an inside receiver reads the safeties 8 yards out. Against one deep safety his go route bends away from him; against two it splits them.']],
 ['4.43',['Behind the scenes: the game now announces each football moment, and the sounds and pop-up words listen for it. Nothing should look or sound different.']],
 ['4.42',['Prevent defense and the timeout question now wait for the real end of a half, whatever your quarter length.']],
 ['4.41',['Your line blocks when you hand off from a pass play.','Fewer interceptions on contested deep balls.','The coach\'s note no longer repeats itself.']],
 ['4.40',['Bigger play pictures, a full info screen for each play, and settings fixes.','Their last call has its own line under the scoreboard, so nothing covers it.','Music is quieter by default, and HOME has a small music on/off note.']],
 ['4.39',['CHECK: BACK is now SWAP. Each tap switches to the next suggested play, then back to your call.','The CALL PLAY button shows what the play beats, when there is room.','EXHIBITION is now called SCRIMMAGE.']],
 ['4.38',['Settings are easier to find: categories on the left, and a cleaner look.','The playbook\'s top bar folds up: tap OFFENSE or DEFENSE to pick a level.','CALL A PLAY and the playbook have one filter row: FORMATION, CONCEPT, FAVS and MINE.']],
 ['4.37',"Better: buttons hide when they can't be used (HOW TO PLAY, and REPLAY, where the REPLAY button turns into a yellow CLOSE). DISPLAY and SOUND are separate tabs, the FEEDBACK button is an option in DEVICE (off), and CAMERA (BEHIND QB) can be switched in MENU > SETTINGS > DISPLAY. Fixed: after a REPLAY, BEHIND QB, the crowd and the music stayed off. Out and corner routes now stop at the sideline, so those throws land."],
 ['4.36',"Inside runs hit the hole better on the tight line, and sacks are back to normal."],
 ['4.35',"Better: the playbook is easier to read: one card for every level, an i window with the big diagram and the words, an X to delete your own plays, and the designer opens on the play you picked. Sign in from SETTINGS too."],
 ['4.34',"Better: a game you leave after the first quarter can still help balance the game (when the owner turns it on)."],
 ['4.33',"More of the game's messages are in normal type."],
 ['4.32',"New: the game's messages are easier to read (sentences in normal type)."],
 ['4.31',"New: HOME shows your team, names match across the game, and one PRESENTATION setting (FULL / QUICK / CUSTOM)."],
 ['4.30',"Fixed: the crowd no longer repeats the same voices."],
 ['4.29',"The offensive line now lines up tight, about 7 yards tackle to tackle, and the defensive line squeezes in with it. New: the pregame run-out and coin toss use the real players and lead straight into kickoff. Play-action no longer freezes man defenders, and the read option and out-and-up got a small boost."],
 ['4.28',"Playtest fixes: CHECK works and opens or closes on its own button; brighter routes; no more clipped voice at the snap; play cards are the full diagram with an i, one tap calls a play, and SUGGESTED holds its order; REPLAY sits under MENU; MENU reads BACK in SETTINGS; FEEDBACK (was FLAG) at the lower left; a clearer TRAINING ROOM with plays picked from the playbook; BEHIND QB works in the TRAINING ROOM."],
 ['4.27',"The team name on HOME's CONTINUE card no longer sits under the team stripe."],
 ['4.26',"Defenders who show blitz no longer stand on top of a teammate, and FIRE X covers the short middle better."],
 ['4.25',"Sound is easier to find: SETTINGS > DISPLAY / SOUND puts SOUND first, with a MUTE button on effects, crowd and music. Music starts once you leave HOME and finishes its tune before it changes. SHARE on HOME is a small link by the version."],
 ['4.24',"Try it: a BEHIND THE QB camera for exhibition games (CAMERA in the exhibition setup). Drag down from the QB to throw up the field."],
 ['4.23',"Offline is clearer: an OFFLINE tag on the menus, buttons that need the internet say so, and anything waiting to sync goes up by itself when you're back online."],
 ['4.22',"New: night games under the lights, snow, the chain crew, a pregame run-out and coin toss, and a halftime show."],
 ['4.21',"Sound settings: separate EFFECTS, CROWD and MUSIC volumes, and the game now follows the iPhone's silent switch and plays alongside your own music (turn on PLAY SOUND ON SILENT to change that)."],
 ['4.20',"New: menu music, a title theme, and a fanfare when you score or win (MUSIC on/off in Settings)."],
 ['4.19',"New routes: SLUGGO, STUTTER-GO and OUT-AND-UP. Defenders who jump the short route can get beaten deep. New runs: INSIDE ZONE and STRETCH, and a HAIL MARY for the end of the half."],
 ['4.18',"New: a crowd that reacts to every play, a snap count and whistle, bigger-sounding hits, and a split-second freeze on the big ones. Turn the crowd off in Settings > CROWD."],
 ['4.17',"Plays are now grouped by concept (SLANTS, SMASH, MESH, ...). Pick SIMPLE, BASIC or ADVANCED in Settings or on the playbook screens, and tap i on any card to see what it does and what it beats."],
 ['4.16',"New: big hits shake the screen, touchdowns get a close-up, the camera leans toward open field on runs, and the game ends with a view of the whole park."],
 ['4.15',"New: PLAY CAM zooms in and follows the ball carrier during plays (SETTINGS > DISPLAY > PLAY CAM to turn it off)."],
 ['4.14',"New: REPLAY the last play any time before the snap, and SAVE OR SEND it as a short video."],
 ['4.13',"New: TRAINING ROOM in EXHIBITION and HOW TO PLAY. Pick a play and a defense and just run plays, with tips after each one."],
 ['4.12',"Smarter defenses: a robber can jump your first read and the safeties rotate toward trips. Watch for blitz tells (a defender walking up), and the defense adjusts at halftime. Every team now defends its own way, and a scouting line before the game says which of your plays beat them."],
 ['4.11',"A start-up screen while the game loads, a clear screen with RELOAD if something goes wrong (your saves are safe), and a new welcome page with install steps. The CHECK button no longer shows over other screens."],
 ['4.10',"Privacy: DELETE MY ACCOUNT in Settings (Device, Your account) removes what your account keeps online. You must be 13 or older to sign in. Old reports and play data are cleared out over time."],
 ['4.09',"Smarter receivers: they find holes in zones, option routes read man or zone, the HOT receiver breaks off against a blitz, and a new CHECK button lets you flip the play, switch to a run or call the hot route."],
 ['4.08',"New play: SINGLE WING. The ball is snapped straight to a deep tailback, who follows two lead backs and a pulling guard off tackle."],
 ['4.07',"PLAYBOOK is always on HOME; CASUAL shows a simple view of the plays. Fixed: SHOW QR CODE now opens the QR code."],
 ['4.06',"BASIC defenses have their own looks: COVER 1 sometimes comes as a RAT or a ROBBER, COVER 6 by the hash, COVER 0 with a MUG, and more. Cards show the names coaches use."],
 ['4.05',"BASIC defenses: 15 real choices. COVER 2 sometimes comes as TAMPA 2, FIRE ZONE sometimes as a SAFETY BLITZ. New: DROP 8, UNDER, 2-MAN RAT, GOAL LINE. Cards show DEEP, MAN/ZONE and RUSH."],
 ['4.04',"Play cards now show the QB's read order: 1, 2, 3, HOT against the blitz, CK for the check-down."],
 ['4.03',"Sometimes the linebackers crowd the line before the snap. Don't run into them: try play-action."],
 ['4.02',"Defenders sometimes cheat before the snap: a safety creeps up, or a corner lines up inside. Spot it and attack the space he left."],
 ['4.01',"Fixed: calling QB SNEAK no longer freezes the game at the snap."],
 ['4.00',"The computer now learns your favorite plays and calls the defense that stops them; the coach's note names the play and what beats that defense. Interceptions now come mostly from defenders who jump the throw; a defender chasing from behind usually just breaks it up."],
 ['3.99',"The computer now answers your habits with the defenses that really stop them, and the coach's note says so."],
 ['3.98','SHARE THE GAME on HOME and in SETTINGS > DEVICE sends a friend the link.'],
 ['3.97','Online: if you and your friend are on different versions, the lobby says so and helps the older phone update before you start.'],
 ['3.96',"After each game, a coach's note tells you what beat you and what to try next."],
 ['3.95','AI-written recaps are on: online, after a game or a season, AI writes the recap (up to 20 a day). Turn it off in SETTINGS > GAME.'],
 ['3.94','Behind the scenes: the game engine can now run on its own, without the screen, for testing tools.'],
 ['3.93','Behind the scenes: every roll in a game now comes from one seeded stream, so a game can be replayed exactly. The odds are the same.'],
 ['3.92','Behind the scenes: taps, keys and controllers now go through one input object. Nothing should play differently.'],
 ['3.91','Behind the scenes: the end-of-game, halftime and drive screens now listen to the game engine. Nothing should look or play differently.'],
 ['3.90','Behind the scenes: the game engine is being separated from the screens. Nothing should play differently.'],
 ['3.89','Game, playoff and season recaps. Online, AI can write them (a setting in GAME); offline you still get one.'],
 ['3.88','The computer now learns your habits during a game. If it keeps guessing right, change it up.'],
 ['3.87','Playoffs by rank: the national playoff is the top teams of the ranking. Conference champions get no automatic spot.'],
 ['3.86','READ OPTION: a crashing end now gets to the back faster, so reading him matters more.'],
 ['3.85','SETTINGS cards are the same width on every tab on an iPad.'],
 ['3.84','Privacy is now in SETTINGS > DEVICE, with a big button back to the game.'],
 ['3.83','A bar says when a new version is out, on every menu screen. After an update, the game tells you what changed.'],
 ['3.82','A league you have played can move to your account at any week (SETTINGS > LEAGUE > MOVE TO MY ACCOUNT).'],
 ['3.81',"New run: READ OPTION. Watch the end on the far side: if he crashes at your back, tap the QB to keep it. If he stays home, let the back have it."],
 ['3.80','Fixes: the Full offseason works upright, clearer draft and roster texts, readable play filters, a better light theme, and COLOR HELP in SETTINGS > DISPLAY.'],
 ['3.79','Tips before runs: how many defenders are in the box, and whether they have seen your runs go one way.'],
 ['3.77','New runs: POWER (a guard pulls and leads) and QB SNEAK (1 yard to go).'],
 ['3.76','The defensive line can slant: a run into the slant meets a wall, a run away from it finds room.']]/*@end*/];
let NV_UPD=null;
function nvSeen(){try{const last=localStorage.getItem(NV_SEEN);localStorage.setItem(NV_SEEN,APP_VERSION);if(last&&nvCmp(APP_VERSION,last)>0)NV_UPD={from:last,to:APP_VERSION,t:Date.now()}}catch(e){quiet('vr:nvSeen',e)}}
/* v5.78 (#448): a TEXT PACK's lines for a version stand in for the game's own, or add a version up to this one */
const nvNotesAll=()=>{const P=TXP.news,L=NV_NOTES.map(n=>P[n[0]]?[n[0],P[n[0]]]:n);for(const v in P)if(!L.some(n=>n[0]===v))L.push([v,P[v]]);return L.sort((a,b)=>nvCmp(b[0],a[0]))};
function nvNotesSince(v){return nvNotesAll().filter(n=>nvCmp(n[0],v)>0&&nvCmp(n[0],APP_VERSION)<=0&&!/^Behind the scenes/i.test(n[1]))}   /* v3.97: lines that start 'Behind the scenes' stay in the notes, not in What's new */
function nvUpdNote(){
 try{document.querySelectorAll('#nvupd').forEach(e=>e.remove());if(!NV_UPD||Date.now()-NV_UPD.t>12000||UI.scr!=='menu')return;
  const m=$('menu');if(!m||!m.classList.contains('on'))return;
  if(!nvNotesSince(NV_UPD.from).length)return;   /* v3.97: nothing a player would notice: no What's new */
  const d=document.createElement('div');d.id='nvupd';d.setAttribute('role','status');
  d.innerHTML=`<button class="btn xs alt" data-nv="new">UPDATED TO V${hmEsc(APP_VERSION)} · WHAT'S NEW</button>`;
  const h=m.querySelector(':scope>h1');m.insertBefore(d,h?h.nextSibling:m.firstChild);
  clearTimeout(NV.ut);NV.ut=setTimeout(()=>{const e=$('nvupd');if(e)e.remove()},Math.max(0,12000-(Date.now()-NV_UPD.t)))}catch(e){quiet('vr:nvUpdNote',e)}}
partIn('notes',d=>NV_NOTES.push(...d));   /* v5.71 (#350): the older notes are their own file in the release copy (parts.js) */
/* v6.13 (#624, clean-16 no. 73): its own page, one version at a time, the newest first; his player cheers. FROM NOW ON a version's notes are [version, [[title, one short line], ...]], the most important first; an old note is a plain sentence: two lines, a tap shows the rest */
const NVP={i:0,open:-1};
/* v6.43 (#746): AT A FULL RELEASE one page sums up the whole jump, for who had an older version than `before`; it comes first, then the pages of the single versions. [version, before, [[title, line], ...]], four or five lines */
const NV_SUM=['6.41','6.00',[['Your player, your colors','MY TEAM has helmets, patterns, stripes and two colors.'],['KNOCKOUT','A tournament every day. Win it for a ring.'],['GRIDIRON','The new name of STADIUM, now at real football speed.'],['TROPHY ROOM','Your trophies and rings in one place.'],['New screens','HOME, PLAY CALL, SETTINGS and leagues.']]];
const nvFirst=()=>NVP.from&&nvCmp(NVP.from,NV_SUM[1])<0?[[APP_VERSION,NV_SUM[2],'NEW SINCE V'+NVP.from]]:[];
const nvList=()=>nvFirst().concat(nvNow());
const nvNow=()=>nvNotesAll().filter(n=>nvCmp(n[0],APP_VERSION)<=0&&!/^Behind the scenes/i.test(n[1]));
function nvWhatsNew(){try{NVP.i=0;NVP.open=-1;NVP.from=NV_UPD?NV_UPD.from:NVP.from||'';NV_UPD=null;const u=$('nvupd');if(u)u.remove();nvPage();if(partFile('notes'))partGet('notes').then(()=>{if(scrOvOn('nvpg'))nvPage()},()=>{})}catch(e){quiet('vr:nvWhatsNew',e)}}
function nvPage(sel){const L=nvList(),n=L[NVP.i=Math.max(0,Math.min(L.length-1,NVP.i))]||[APP_VERSION,['Small fixes.']],e=scrOvMake('nvpg'),t=MTE.mine(),A=d=>STP.AR(d);
 e.innerHTML=`<div class="nvp"><div class="nvl">${MTE.stand(t.c)}<div aria-hidden="true">${MTE.man(t,'w',300).replace('<svg ','<svg preserveAspectRatio="xMidYMax meet" ')}</div><h1>WHAT'S<br>NEW</h1></div><div class="nvr"><header><div class="nvv"><button type="button" data-nv="old" aria-label="An older version"${NVP.i>=L.length-1?' disabled':''}>${A(-1)}</button><b role="status">${hmEsc(n[2]||'VERSION '+n[0])}</b><button type="button" data-nv="newer" aria-label="A newer version"${NVP.i?'':' disabled'}>${A(1)}</button></div><span></span><button type="button" class="kbt" data-nv="newx">BACK</button><button type="button" class="kbt y" data-nv="home">HOME</button></header>
 <div class="nvs" tabindex="-1">${[].concat(n[1]).map((x,i)=>Array.isArray(x)?`<div><b>${hmEsc(x[0])}</b>${x[1]?`<small>${hmEsc(x[1])}</small>`:''}</div>`:`<button type="button" class="o${NVP.open===i?' open':''}" data-nv="o${i}" aria-expanded="${NVP.open===i}"><b>${hmEsc(x)}</b></button>`).join('')}</div></div></div>`;
 if(!scrOvOn('nvpg'))scrOvShow('nvpg');const b=e.querySelector(sel&&!e.querySelector(sel+':disabled')?sel:'[data-nv=newx]');if(b)try{b.focus({preventScroll:true})}catch(x){/*fine: focus*/}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&scrOvOn('nvpg')){e.preventDefault();e.stopImmediatePropagation();scrOvHide('nvpg')}},true);
nvSeen();
{const mv=$('mver');if(mv)mv.textContent='V'+APP_VERSION}
if(NV_ON){setTimeout(nvCheck,10000);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')nvCheck()});
 setInterval(()=>{if(!nvBusyScreen())nvCheck()},60000)}   /* every 20 minutes while a menu screen is up (nvCheck's own gap); none in a game or an online room */
try{queueMicrotask(()=>{try{if(window.__pp)Object.assign(window.__pp,{nvWhatsNewT:()=>{NV_UPD=null;nvWhatsNew()}})}catch(e){quiet('vr:start',e)}})}catch(e){quiet('vr:start',e)}

/* ---------- v4.46 (bulletin #109): SETTINGS REGISTRY. Every setting the player can change is ONE row here: {id, key, label, cat, order, type, opts, def, enc, kind, row,
   cas, if, quick, in, note}. The SETTINGS screen (stp.js) draws its tiles from it, CUTSCENES OFF reads its quick flags, and the files that used to read a setting's
   storage key read setGet(id) / write setSet(id, v) instead.
   - key / enc: the device storage key and its exact old format, kept so every phone keeps its choices:
       on1 = {v:1,on:0|1} · not0 = '0' off, anything else on · is1 = '1' on, anything else off · str = one of opts · vol = '0'..'100' · and a few of their own (speed, field, style, theme).
   - kind: 'device' (this phone, never in a save) or 'save' (the open league's save; stays there, cloud included: the registry only places its row) or 'action'
     (a row with buttons, not a stored value).
   - cat / order: only DEVELOPER (dvp) is still drawn by category; the pages and their order are stp.js (v5.99). row: the function that draws the row (same rows, words and i lines as before).
     cas: the play-style key (sy.js styShow) that hides the row in CASUAL. if: shown only when this returns true. in: drawn inside another row's group.
   - quick: CUTSCENES OFF turns it off (presQuickOff(id)).
   Screen side: index.html only (built right after p1.js, which opens the game's script, and before every other file that reads a setting). engine.js has no registry: engine files never call setGet, and the
   shared files guard every call (sgv / ssv below), so the headless engine keeps each setting's default as before.
   A NEW SETTING = one row here (+ its row function) and its place, name and line in stp.js. Never a hand-made settings row or a direct localStorage read of a setting key. ---------- */
const SET_MEM={};   /* the value of a write the storage refused (blocked or full): it still holds for this session, as every setting did */
const SET_ON=[];
const setOn=fn=>{SET_ON.push(fn)};   /* a listener for SETTING {id, v}: open screens and sound volumes follow at once */
const setIn=(v,n)=>Number.isInteger(v)&&v>=0&&v<n;
const SET_SPD_OLD={slower:1,slow:3,medium:5,fast:7,faster:10};
const SET_ENC={
 on1:{get:(r,e)=>{try{const o=JSON.parse(r||'null');if(o&&o.v===1&&(o.on===0||o.on===1))return o.on}catch(x){quiet('set:get',x)}return e.def},put:v=>JSON.stringify({v:1,on:v?1:0})},
 not0:{get:(r,e)=>r==null?e.def:(r!=='0'?1:0),put:v=>v?'1':'0'},
 is1:{get:(r,e)=>r==null?e.def:(r==='1'?1:0),put:v=>v?'1':'0'},
 str:{get:(r,e)=>e.opts.includes(r)?r:e.def,put:v=>String(v)},
 vol:{get:(r,e)=>{if(r!=null&&r!==''&&!isNaN(+r))return Math.max(0,Math.min(100,Math.round(+r)));
   if(e.old){let o=null;try{o=localStorage.getItem(e.old)}catch(x){/*fine: storage*/}if(o==='0')return 0}return e.def},
  put:v=>String(Math.max(0,Math.min(100,Math.round(+v||0))))},
 /* GAME SPEED {v:2,n:1..10}; the v1 words still read */
 speed:{get:(r,e)=>{try{const o=JSON.parse(r||'null');if(o&&o.v===2&&typeof o.n==='number'&&isFinite(o.n)&&o.n>=1&&o.n<=10)return Math.round(o.n*10)/10;   /* v5.14 (#245): one decimal (the level curve: 3.0, 3.4 ... 5.0) */
   if(o&&o.v===1&&typeof o.s==='string'&&Object.prototype.hasOwnProperty.call(SET_SPD_OLD,o.s))return SET_SPD_OLD[o.s]}catch(x){quiet('set:get',x)}return e.def},
  put:n=>JSON.stringify({v:2,n})},
 /* FIELD LOOK {v:2,look,mid,ez,wx}; a v1 look keeps its exact look (and is written back as v2 by hp.js) */
 field:{get:(r,e)=>{const d=Object.assign({},e.def);try{const o=JSON.parse(r||'null');
   if(o&&o.v===2){if(setIn(o.look,2))d.look=o.look;if(setIn(o.mid,5))d.mid=o.mid;if(setIn(o.ez,6))d.ez=o.ez;if(setIn(o.wx,4))d.wx=o.wx}
   else if(o&&o.v===1&&(o.look===0||o.look===1||o.look===2)){d.look=o.look?1:0;d.mid=o.look===2?1:3;d.v1=1}}catch(x){quiet('set:get',x)}return d},
  put:o=>JSON.stringify({v:2,look:o.look,mid:o.mid,ez:o.ez,wx:o.wx})},
 /* PLAY STYLE: casual / standard / coach (an unknown or missing value reads as CASUAL; sy.js styInit still asks "set at all?" through setRaw) */
 n10:{get:(r,e)=>{const n=Math.round(+r);return r!=null&&r!==''&&n>=1&&n<=10?n:e.def},put:v=>String(Math.max(1,Math.min(10,Math.round(+v)||5)))},
 style:{get:(r,e)=>e.opts.includes(r)?r:e.def,put:v=>String(v)},
 /* THEME: the page's head script owns it (window.ppTheme, {v:1,t}) so the colors are right before the first paint */
 theme:{get:(r,e)=>{try{return window.ppTheme?window.ppTheme.get():e.def}catch(x){return e.def}},put:null}};
const SET_REG=[
 /* PLAY */
 {id:'style',key:'pixelPigskin.style',label:'PLAY STYLE',cat:'play',order:1,type:'choice',opts:['casual','standard','coach'],def:'casual',enc:'style',kind:'device',if:()=>!rkInGame(),note:'CASUAL / STANDARD / COACH: how much the game shows (sy.js).'},
 {id:'engine',key:'pixelPigskin.engine',label:'ENGINE',cat:'play',order:1.5,type:'choice',opts:['classic','new'],def:'classic',enc:'str',kind:'device',note:'v5.73 (#439): the play engine for the whole game: classic = PIXEL, new = GRIDIRON (n3.js n3Pick, n3Start). v6.26 (#660): the two buttons at the top left of SETTINGS; each engine keeps its own mode and difficulty (ego.js).'},
 {id:'level',key:null,label:'LEVEL',cat:'play',order:1.7,type:'action',kind:'action',if:()=>!rkInGame(),note:'v5.84 (#514): the quick-play level (XH.diff, xh.js); a new league starts at it, and then has its own under LEAGUE.'},
 {id:'speed',key:'pixelPigskin.speed',label:'PIXEL: GAME SPEED',cat:'play',order:2,type:'slider',opts:[1,10],def:3,enc:'speed',kind:'device',row:()=>rkInGame()?`<div class="stw rkspw">${crow('PIXEL: GAME SPEED',`<span class="rksp">Set by your rating: ${(Math.round(rkOf().spd*10)/10).toFixed(1)}</span>`)}</div>`:(typeof n3Game==='function'&&n3Game())?`<div class="stw rkspw">${crow('PIXEL: GAME SPEED',`<span class="rksp">${N3.label} plays at real speed; GAME SPEED is for ${N3.old}.</span>`)}</div>`:spdRow()},   /* v5.17 (#253 2): fixed in a ranked game; v5.50 (#367): not used in a NEW game */
 {id:'n3look',key:'pixelPigskin.n3Look',label:'LOOK',cat:'scr',order:1.5,type:'choice',opts:['3d','spr'],get def(){try{return matchMedia('(pointer:coarse)').matches?'spr':'3d'}catch(e){return'spr'}},enc:'str',kind:'device',if:()=>n3SetOn()&&!!N3.wgl,row:()=>stRow('n3lk3','3D PLAYERS',[['spr','OFF'],['3d','ON']].map(([k,t])=>`<button type="button" class="btn xs ${n3Look()===k?'sel':'alt'}" data-n3lk="${k}" aria-pressed="${n3Look()===k}">${t}</button>`).join(''),'The men in 3D, or drawn as in PIXEL.'),note:'v5.64 (#420, #393), v6.26 (#660) the switch 3D PLAYERS: what the men are drawn as in NEW: 3D or SPRITES (CLASSIC\'s figures, the pack\'s sprite.js). v5.89 (#565, owner): SPRITES until the player picks.'},
 {id:'n3cam',key:'pixelPigskin.n3Cam',label:'CAMERA',cat:'cam',order:1,type:'choice',opts:['behind','qb','side','classic'],def:'classic',enc:'str',kind:'device',if:()=>n3SetOn(),row:()=>n3CamRow(1),note:'v5.54 (#383): the same setting as the CAMERA button on the 3D field (n3.js).'},
 {id:'drive',key:'pixelPigskin.drive',label:'DRIVE TO THE',cat:'cam',order:1.1,type:'choice',opts:['LEFT','RIGHT'],get def(){return setGet('hand')==='left'?'RIGHT':'LEFT'},enc:'str',kind:'device',if:()=>n3SetOn()?!n3Bh(n3CamNow()):!bqPref(),row:()=>EGO.driveRow(),note:'v6.26 (#660): PIXEL and GRIDIRON, this phone only (p1.js driveL). Never picked: LEFT, or RIGHT when PLAY BUTTONS are on the LEFT.'},
 {id:'n3pocket',key:'pixelPigskin.n3Pocket',label:'TIME TO THROW',cat:'new',order:4.5,type:'choice',opts:['EASY','NORMAL','NFL'],def:'NORMAL',enc:'str',kind:'device',if:()=>{return n3SetOn()},row:()=>n3PocketRow(),note:'v5.56 (#381): how long your line holds in NEW (pack 12+, setup.moment.pocket). Gameplay\'s penew.js sends n3Pocket().'},
 {id:'n3qual',key:'pixelPigskin.n3Quality',label:'QUALITY',cat:'scr',order:1.6,type:'choice',opts:['LOW','HIGH'],def:'',enc:'str',kind:'device',if:()=>{try{return n3SetOn()&&n3Look()==='3d'}catch(e){return false}},row:()=>n3QualRow(),note:'v5.54 (#383): the 3D field\'s detail; unset = LOW on a touch screen, HIGH on a computer (shadows go with HIGH).'},
 {id:'n3qb',key:'S.qbt',label:'YOUR QB',cat:'new',order:4,type:'choice',opts:['POCKET','HYBRID','SCRAMBLER','DUAL'],def:'POCKET',kind:'save',if:()=>{return n3SetOn()},row:()=>n3QbRow(),note:'v5.52 (#370): NEW only: your QB type, saved with the team (S.qbt) and on the phone (SCRIMMAGE without a league); penew sends it as teams.me.qbType (pack 11+). CLASSIC ignores it.'},
 {id:'n3pass',key:'pixelPigskin.n3Pass',label:'THROWS',cat:'new',order:1,type:'choice',opts:['AUTO','PULL','BUTTONS'],def:'AUTO',enc:'str',kind:'device',if:()=>{try{return n3Touch()&&n3SetOn()}catch(e){return false}},row:()=>n3PassRow(),note:'v5.49 (#364): touch throws in a NEW game: AUTO (PULL in SIDE, BUTTONS in BEHIND), PULL, BUTTONS (n3.js).'},
 {id:'n3btw',key:'pixelPigskin.n3Between',label:'BETWEEN PLAYS',cat:'play',order:2.1,type:'choice',opts:['QUICK','WATCH'],def:'QUICK',enc:'str',kind:'device',if:()=>n3SetOn(),row:()=>n3BtwRow(),note:'v5.78 (#462): QUICK = PIXEL\'s pace (the default); WATCH = the result waits for a tap and the men walk back (n3.js).'},
 {id:'n3kick',key:'pixelPigskin.n3Kick',label:'KICKS',cat:'play',order:3.1,type:'choice',opts:['AUTO','MANUAL'],def:'AUTO',enc:'str',kind:'device',if:()=>n3SetOn(),row:()=>n3KickRow(),note:'v5.78 (#461): kicks, punts and punt returns in a GRIDIRON game (n3k.js); AUTO unless picked, whatever the play style. KICKS under PLAY is PIXEL\'s.'},
 {id:'pullsens',key:'pixelPigskin.pullSens',label:'PULL SENSITIVITY',cat:'play',order:2.6,type:'slider',opts:[1,10],def:5,enc:'n10',kind:'device',if:()=>coarse(),row:()=>pullRow(),note:'v5.93 (#585): how far a pull throws, PIXEL and GRIDIRON (p4-play.js pullF)'},
 {id:'pullat',key:'pixelPigskin.pullAt',label:'PULL AIMS AT',cat:'play',order:2.65,type:'choice',opts:['REC','SPOT'],get def(){return lsGet('pixelPigskin.pullNew')==='1'?'REC':'SPOT'},enc:'str',kind:'device',if:()=>coarse(),row:()=>PAM.row(),note:'v6.52 (#785): at the man, and the ball leads him, or at a spot as before (pam.js). A new player starts on RECEIVER; whoever played before keeps SPOT until he picks.'},
 {id:'n3gamble',key:'pixelPigskin.n3Gamble',label:'DEFENSE GAMBLES',cat:'new',order:4.6,type:'slider',opts:[1,10],def:3,enc:'n10',kind:'device',if:()=>{try{return n3SetOn()&&n3GamOk()}catch(e){return false}},row:()=>n3GamRow(),note:'v5.93 (#588): setup.def.gamble for the pack (pe.js); 1 = as before pack 55'},
 {id:'n3way',key:'pixelPigskin.n3Way',label:'BULLET OR LOB',cat:'new',order:1.1,type:'choice',opts:['PICK','HOLD','SLIDE','HBUL'],def:'HBUL',enc:'str',kind:'device',if:()=>{try{return n3Touch()&&n3SetOn()&&THR.has(56)&&n3Pass()==='BUTTONS'}catch(e){return false}},row:()=>stRow('n3wyw','BULLET OR LOB',[['PICK','GAME PICKS'],['HOLD','HOLD = LOB'],['SLIDE','SLIDE = LOB'],['HBUL','HOLD = BULLET']].map(([k,t])=>`<button type="button" class="btn xs ${THR.way()===k?'sel':'alt'}" data-thr="w:${k}" aria-pressed="${THR.way()===k}">${t}</button>`).join(''),'How a pass button throws a lob on a phone.'),note:'v5.93 (#604 d): the phone\'s BUTTONS in GRIDIRON (thr.js); PICK = the game picks'},
 {id:'n3throw',key:'pixelPigskin.n3Throw',label:'HOLD A THROW BUTTON',cat:'play',order:2.7,type:'choice',opts:['NOTHING','LOB','POWER'],def:'NOTHING',enc:'str',kind:'device',if:()=>n3SetOn()&&PADS.has(),row:()=>PADS.row(),note:'v5.93 (#596): a controller in GRIDIRON; LOB = scheme 1 with lobBy HOLD (padset.js, n3.js N3_SET)'},
 {id:'n3dead',key:'pixelPigskin.stickDead',label:'STICK SENSITIVITY',cat:'play',order:2.8,type:'choice',opts:['SMALL','MEDIUM','LARGE'],def:'MEDIUM',enc:'str',kind:'device',if:()=>PADS.has(),row:()=>PADS.dead(),note:'v5.93 (#585, #596): only while a controller is there (padset.js)'},
 {id:'kicks',key:'pixelPigskin.kicks',label:'KICKS',cat:'play',order:3,type:'choice',opts:['AIM','AUTO'],def:'AIM',enc:'str',kind:'device',row:()=>kkRow()},
 {id:'porec',key:'pixelPigskin.porec',label:'PLAYOFFS IN RECORD',cat:'lg',order:2,type:'toggle',def:0,enc:'on1',kind:'device',row:()=>prRow(),note:'v5.13 (#232): OFF shows the playoff record next to the season record; ON adds it in. Display only (hb.js hbRecP).'},
 {id:'autoup',key:'pixelPigskin.autoup',label:'UPGRADES',cat:'lg',order:1,type:'choice',opts:['MANUAL','AUTO'],def:'MANUAL',enc:'str',kind:'device',row:()=>uaRow()},
 {id:'timeouts',key:'pixelPigskin.timeouts',label:'TIMEOUTS',cat:'play',order:5,type:'toggle',def:1,enc:'on1',kind:'device',cas:'to',row:()=>v24Row('to')},
 {id:'detail',key:'pixelPigskin.detail',label:'PLAY DETAIL',cat:'play',order:6,type:'toggle',def:1,enc:'on1',kind:'device',cas:'dt',row:()=>dtRow()},
 {id:'runarrows',key:'pixelPigskin.runarrows',label:'RUN ARROWS',cat:'scr',order:3.5,type:'toggle',def:1,enc:'on1',kind:'device',if:()=>n3SetOn()&&THR.has(77),row:()=>v24Row('ar')},   /* v6.71 (#869) */
 {id:'coach',key:'pixelPigskin.coach',label:"COACH'S NOTES",cat:'play',order:31,type:'toggle',def:1,enc:'on1',kind:'device',row:()=>v24Row('cn')},
 /* PLAY CALLING (on the PLAY page, under its own heading) */
 {id:'defcall',key:'pixelPigskin.defcall',label:'CALL YOUR DEFENSE',cat:'play',order:21,type:'toggle',def:0,enc:'on1',kind:'device',cas:'dc',row:()=>dcRow()},
 {id:'dfx',key:'S.dfx',label:'DEFENSE PLAYBOOK',cat:'play',order:22,type:'choice',opts:['basic','advanced'],def:'basic',kind:'save',cas:'dfx',if:()=>!!S,row:()=>dfxRow()},
 {id:'ofx',key:'S.ofx',label:'OFFENSE PLAYBOOK',cat:'play',order:23,type:'choice',opts:['SIMPLE','BASIC','ADVANCED'],def:'SIMPLE',kind:'save',if:()=>!!S&&styShows('bookLevels'),row:()=>ofxRow()},   /* v4.57: no playbook levels in CASUAL */
 {id:'blitzw',key:'pixelPigskin.blitzw',label:'BLITZ WARNING',cat:'play',order:6.5,type:'choice',opts:['OFF','FLASH','SHOW'],def:'FLASH',enc:'str',kind:'device',if:()=>!n3SetOn(),row:()=>IQS.row(),note:'v7.02 (#984): PIXEL only, drawing only (iqs.js, iq.js PIQ.warn).'},
 {id:'readorder',key:'pixelPigskin.readorder',label:'SHOW READ ORDER',cat:'play',order:26,type:'toggle',def:1,enc:'on1',kind:'device',if:()=>styShows('readOrder'),row:()=>v24Row('ro')},   /* v4.57: COACH only */
 /* CAMERA and LOOK */
 {id:'pres',key:'pixelPigskin.pres',label:'CUTSCENES',cat:'scr',order:1,type:'choice',opts:['full','quick'],def:'full',enc:'str',kind:'device',row:()=>presRow(),note:'v6.26 (#660): full = ON, quick = OFF (no pregame, touchdown and halftime shows, no park shots, no freeze on a hit).'},
 {id:'bqcam',key:'pixelPigskin.bqcam',label:'CAMERA',cat:'cam',order:2,type:'choice',opts:['side','behind'],def:'side',enc:'str',kind:'device',row:()=>typeof bqRow==='function'?bqRow():''},
 {id:'field',key:'pixelPigskin.fieldlook',label:'WORN FIELD / WEATHER',cat:'scr',order:3,type:'choice',def:{look:0,mid:3,ez:0,wx:0},enc:'field',kind:'device',row:()=>flRow(),note:'Midfield and end zones are the home team\'s, MY TEAM (v6.26); mid and ez stay in the key for older versions.'},
 {id:'night',key:'pixelPigskin.night',label:'NIGHT GAMES',cat:'scr',order:3.1,type:'toggle',def:1,enc:'not0',kind:'device',in:'field'},
 {id:'parkview',key:'pixelPigskin.parkview',label:'PARK VIEW',cat:'dvp',order:4,type:'toggle',def:0,enc:'on1',kind:'device',quick:true,if:()=>devOn(),row:()=>pvRow()},
 {id:'playcam',key:'pixelPigskin.playcam',label:'PLAY CAM',cat:'cam',order:3,type:'toggle',def:1,enc:'not0',kind:'device',row:()=>pcRow()},
 {id:'hitfx',key:'pixelPigskin.hitfx',label:'HIT EFFECTS',cat:'scr',order:6,type:'toggle',def:1,enc:'on1',kind:'device',row:()=>v24Row('hx')},
 {id:'cbhelp',key:'pixelPigskin.cbhelp',label:'COLOR HELP',cat:'scr',order:8,type:'toggle',def:0,enc:'on1',kind:'device',row:()=>v24Row('cb')},
 {id:'theme',key:'pixelPigskin.theme',label:'THEME',cat:'scr',order:9,type:'choice',opts:['dark','light','retro','phone'],def:'dark',enc:'theme',kind:'device',row:()=>thRow(),note:'Read and written by the head script (window.ppTheme).'},
 {id:'teamcol',key:'pixelPigskin.teamcol',label:'TEAM COLORS',cat:'scr',order:9.5,type:'toggle',def:0,enc:'on1',kind:'device',row:()=>tmRow(),note:'v5.10 (#225 B): the trim on top of any theme (hs.js tmSync).'},
 {id:'hl',key:'pixelPigskin.hl',label:'HIGHLIGHTS',cat:'cam',order:5,type:'toggle',def:1,enc:'not0',kind:'device',row:()=>hlRow()},
 /* SOUND */
 {id:'sound',key:'pixelPigskin.sound',label:'SOUND',cat:'snd',order:1,type:'toggle',def:1,enc:'not0',kind:'device',row:()=>sndRow()},
 {id:'vol.fx',key:'pixelPigskin.vol.fx',label:'EFFECTS',cat:'snd',order:2,type:'slider',opts:[0,100],def:100,enc:'vol',kind:'device',row:()=>fxRow()},
 {id:'vol.crowd',key:'pixelPigskin.vol.crowd',label:'CROWD',cat:'snd',order:3,type:'slider',opts:[0,100],def:100,enc:'vol',old:'pixelPigskin.crowd',kind:'device',row:()=>crowdRow()},
 {id:'vol.music',key:'pixelPigskin.vol.music',label:'MUSIC',cat:'snd',order:4,type:'slider',opts:[0,100],def:0,enc:'vol',old:'pixelPigskin.music',kind:'device',row:()=>musRow()},
 {id:'silent',key:'pixelPigskin.silent',label:'PLAY SOUND ON SILENT',cat:'snd',order:5,type:'toggle',def:0,enc:'is1',kind:'device',row:()=>silRow()},
 {id:'buzz',key:'pixelPigskin.buzz',label:'BUZZ',cat:'snd',order:6,type:'toggle',def:1,enc:'not0',kind:'device',row:()=>bzRow()},
 /* DEVICE */
 {id:'battery',key:'pixelPigskin.battery',label:'BATTERY SAVER',cat:'dev',order:2.5,type:'toggle',def:0,enc:'is1',kind:'device',row:()=>batRow(),note:'v5.40 (#322): ON = about 30 frames a second all the time and lighter figures (p4-loop.js FPS, FIG.cap 2). Default OFF.'},
 {id:'textsize',key:'pixelPigskin.textsize',label:'TEXT SIZE',cat:'dev',order:2.6,type:'choice',opts:['normal','large'],def:'normal',enc:'str',kind:'device',row:()=>TXZ.rowText(),note:'v5.89 (#536): never chosen = the phone\'s own text size decides (txz.js).'},
 {id:'hand',key:'pixelPigskin.hand',label:'BUTTONS',cat:'dev',order:2.7,type:'choice',opts:['left','right'],def:'right',enc:'str',kind:'device',row:()=>TXZ.rowHand(),note:'v5.89 (#536): LEFT = the field buttons in the lower left corner, the offense drives right (txz.js, p1.js driveL).'},
 {id:'fbk',key:'pixelPigskin.fbk',label:'FEEDBACK BUTTON',cat:'dvp',order:3,type:'toggle',def:0,enc:'is1',kind:'device',if:()=>devOn(),row:()=>fbRow()},
 {id:'rateask',key:'pixelPigskin.rateask',label:'RATE EACH GAME',cat:'dvp',order:2,type:'toggle',def:0,enc:'is1',kind:'device',if:()=>devOn(),row:()=>rtRow()},
 {id:'pdshare',key:'pixelPigskin.pdshare',label:'HELP IMPROVE THE GAME',cat:'dev',order:5,type:'toggle',def:1,enc:'not0',kind:'device',row:()=>pdaRow(),note:'v6.26 (#660): SHARE GAME STATS and SEND PLAY DATA in one. The stats queue (cg.js sqRead) keeps its own on/off and follows this one (ego.js).'},
 {id:'camx',key:'pixelPigskin.camx',label:'EXTRA CAMERA STYLE',cat:'dvp',order:5,type:'choice',opts:['OFF','TV','OWN'],def:'OFF',enc:'str',kind:'device',if:()=>devOn(),row:()=>stRow('cxw','EXTRA CAMERA STYLE',[['OFF','OFF'],['TV','BROADCAST'],['OWN','MY OWN']].map(([k,t])=>`<button type="button" class="btn xs ${setGet('camx')===k?'sel':'alt'}" data-camx="${k}" aria-pressed="${setGet('camx')===k}">${t}</button>`).join(''),''),note:'v6.26 (#655): developer only; goes before CAMERA STYLE (pk.js pkoGet).'},
];
/* v6.52 (#785): a new player? Asked once, before vr.js notes the version this phone has seen */
try{if(lsGet('pixelPigskin.pullNew')==null)lsSet('pixelPigskin.pullNew',lsGet('pixelPigskin.lastv')==null&&lsGet('pixelPigskin.style')==null?'1':'0')}catch(e){quiet('set:pullNew',e)}
const SET_BY={};SET_REG.forEach(e=>{SET_BY[e.id]=e});
/* the raw stored text (or null): only for a caller that must know whether a value was ever set (sy.js styInit) */
function setRaw(id){const e=SET_BY[id];if(!e||!e.key)return null;try{const r=localStorage.getItem(e.key);if(r==null&&id in SET_MEM)return SET_MEM[id];return r}catch(x){return id in SET_MEM?SET_MEM[id]:null}}
function setGet(id){const e=SET_BY[id];if(!e)return undefined;if(id in SET_OV)return SET_OV[id];const c=SET_ENC[e.enc];if(!c)return e.def;
 let r=null;try{r=localStorage.getItem(e.key);if(r==null&&id in SET_MEM)r=SET_MEM[id]}catch(x){r=id in SET_MEM?SET_MEM[id]:null}
 return c.get(r,e)}
/* an own value for now (v null: gone), told like a change */
function setOwn(id,v){if(v==null)delete SET_OV[id];else SET_OV[id]=v;for(const f of SET_ON){try{f({id,v:setGet(id)})}catch(x){quiet('set:setOwn',x)}}}
function setSet(id,v){const e=SET_BY[id];if(!e)return false;delete SET_OV[id];const c=SET_ENC[e.enc];if(!c||!c.put)return false;const s=c.put(v,e);let ok=true;
 try{localStorage.setItem(e.key,s);delete SET_MEM[id]}catch(x){SET_MEM[id]=s;ok=false}
 for(const f of SET_ON){try{f({id,v:setGet(id)})}catch(x){quiet('set:setSet',x)}}
 return ok}
const setDef=id=>{const e=SET_BY[id];return e?e.def:undefined};
/* CUTSCENES OFF turns this one off (the quick flag) */
const presQuickOff=id=>{try{const e=SET_BY[id];return!!(e&&e.quick&&typeof presQuick==='function'&&presQuick())}catch(x){return false}};
/* SETTINGS: the rows of one category, in order, from the registry (stp.js) */
function setRows(cat){return SET_REG.filter(e=>e.cat===cat&&e.row&&!e.in).sort((a,b)=>a.order-b.order).map(e=>{if(e.if&&!e.if())return'';const h=e.row();return e.cas&&!styShows(e.cas)?'':h})}
/* p1.js (the first file of the game's script, before this one) reads SOUND and BUZZ while it loads, before the registry exists, so it got the defaults: read them again now */
try{muted=sgv('sound',1)===0;BZON=sgv('buzz',1)!==0}catch(e){quiet('set:start',e)}
/* ---------- RESTORE DEFAULTS on every SETTINGS page (v5.78 #481; by page since v5.99). It asks once more, then that page's settings go back; what the play style sets goes back to what the style sets (sty).
   Only what the page shows now, for the engine at the top left. Never touched: the play style itself, the engine, the account, saves, playbooks, a league's own rows, YOUR QB (it is the team's), and HELP IMPROVE THE GAME (a player's NO stays a no). ---------- */
const RSD={ask:'',M:{
 play:{ids:()=>['coach','readorder'].concat(n3SetOn()?['n3pocket','n3gamble','n3cam','n3look']:['bqcam','blitzw']),sty:['lv','to','dt','dc'],pk:e=>!pkoCam(e),go(){try{if(!n3SetOn())spdLevel(hsHasLg()?S.diff:XH.diff);if(N3.v)n3Cam(n3SetCam())}catch(e){quiet('set:go',e)}},say:()=>'Everything on this page goes back to what '+styCur().toUpperCase()+' sets.'},
 ctl:{ids:()=>['pullsens','pullat','n3dead','hand','buzz'].concat(n3SetOn()?['n3pass','n3way','n3throw','n3kick','n3btw']:[]),sty:()=>n3SetOn()?[]:['kicks'],go(){try{BZON=true;TXZ.hand('right')}catch(e){quiet('set:go',e)}},say:()=>'Back to the usual controls? Changed buttons stay.'},
 cam:{ids:()=>['drive'].concat(n3SetOn()?[]:['playcam']),sty:['pres','hl'],pk:e=>e.id==='cam_preset',go(){EGO.drive()},say:()=>'Every camera setting goes back to the usual?'},
 disp:{ids:()=>['textsize','cbhelp','runarrows','battery','hitfx'].concat(n3SetOn()?['n3qual']:['night']),pk:e=>e.id==='cam_reduce',go(){try{if(!n3SetOn()){flSet(0);flSetWx(0)}thSet('dark');tmSet(0);TXZ.apply();batApply();fit();resetSprites()}catch(e){quiet('set:go',e)}},say:()=>'Colors, words and the field go back to the usual?'},
 snd:{ids:['vol.fx','vol.crowd','vol.music','silent'],go(){try{localStorage.removeItem('pixelPigskin.crowd');localStorage.removeItem('pixelPigskin.music')}catch(e){/*fine: storage*/}try{sndSet(true);sndSync();volApply();silApply();crowdSync();volPaint();musTick()}catch(e){quiet('set:go',e)}},say:()=>'Sound on, music off?'}}};
function rsdGo(m){const M=RSD.M[m];if(!M)return;const L=x=>typeof x==='function'?x():x||[];for(const id of L(M.ids)){const e=SET_BY[id];if(!e||!e.key)continue;try{localStorage.removeItem(e.key)}catch(x){/*fine: storage*/}delete SET_MEM[id];for(const f of SET_ON){try{f({id,v:setGet(id)})}catch(x){quiet('set:rsdGo',x)}}}
 try{flLoaded=pvLoaded=dtLoaded=dcLoaded=false;for(const k in V240)V240[k].ld=false}catch(e){quiet('set:rsdGo',e)}   /* these keep their value in memory: read again */
 if(M.pk&&n3SetOn())pkoReset(M.pk);for(const k of L(M.sty))try{STY_IO[k][1](STYLES[styCur()].set[k])}catch(e){quiet('set:rsdGo',e)}
 M.go();STP.say('','Defaults restored.')}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rsd]');if(!b)return;const m=b.dataset.rsd;if(b.dataset.rsy){RSD.ask='';rsdGo(m)}else RSD.ask=m;styRedraw()}catch(x){quiet('set:on click',x)}});

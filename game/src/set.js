/* ---------- v4.46 (bulletin #109): SETTINGS REGISTRY. Every setting the player can change is ONE row here: {id, key, label, cat, order, type, opts, def, enc, kind, row,
   cas, if, quick, in, note}. The SETTINGS screen (hs.js hsSetBody0) is drawn from it, PRESENTATION QUICK reads its quick flags, and the files that used to read a setting's
   storage key read setGet(id) / write setSet(id, v) instead.
   - key / enc: the device storage key and its exact old format, kept so every phone keeps its choices:
       on1 = {v:1,on:0|1} · not0 = '0' off, anything else on · is1 = '1' on, anything else off · str = one of opts · vol = '0'..'100' · and a few of their own (speed, field, style, calltab, theme).
   - kind: 'device' (this phone, never in a save) or 'save' (the open league's save; stays there, cloud included: the registry only places its row) or 'action'
     (a row with buttons, not a stored value).
   - cat / order: the SETTINGS category (v5.84, #514: play, cam, new = STADIUM OPTIONS, lg, scr = LOOK, snd, dev, dvp) and the place in it. row: the function that draws the row (same rows, words and i lines as before).
     cas: the play-style key (sy.js styShow) that hides the row in CASUAL. if: shown only when this returns true. in: drawn inside another row's group.
   - quick: PRESENTATION QUICK turns it off (presQuickOff(id)).
   Screen side: index.html only (built right after p1.js, which opens the game's script, and before every other file that reads a setting). engine.js has no registry: engine files never call setGet, and the
   shared files guard every call (sgv / ssv below), so the headless engine keeps each setting's default as before.
   A NEW SETTING = one row here (+ its row function). Never a hand-made settings row or a direct localStorage read of a setting key. ---------- */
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
 /* CALL SHEET TAB: STARTER or ALL; before any play style was set, STARTER */
 calltab:{get:(r,e)=>{let st=null;try{st=localStorage.getItem('pixelPigskin.style')}catch(x){/*fine: storage*/}return r==='STARTER'||(!r&&!st)?'STARTER':'ALL'},put:v=>v==='STARTER'?'STARTER':'ALL'},
 /* THEME: the page's head script owns it (window.ppTheme, {v:1,t}) so the colors are right before the first paint */
 theme:{get:(r,e)=>{try{return window.ppTheme?window.ppTheme.get():e.def}catch(x){return e.def}},put:null}};
const SET_REG=[
 /* PLAY */
 {id:'style',key:'pixelPigskin.style',label:'PLAY STYLE',cat:'play',order:1,type:'choice',opts:['casual','standard','coach'],def:'casual',enc:'style',kind:'device',if:()=>!rkInGame(),row:()=>styRow(),note:'CASUAL / STANDARD / COACH: how much the game shows (sy.js).'},
 {id:'engine',key:'pixelPigskin.engine',label:'ENGINE',cat:'play',order:1.5,type:'choice',opts:['classic','new'],def:'classic',enc:'str',kind:'device',if:()=>{try{return n3CanOffer()&&!rkInGame()}catch(e){return false}},row:()=>n3EngRow(),note:'v5.73 (#439): the play engine for the whole game: classic = PIXEL, new = STADIUM (n3.js n3Pick, n3Start). It was the CLASSIC / NEW choice on QUICK PLAY.'},
 {id:'level',key:null,label:'LEVEL',cat:'play',order:1.7,type:'action',kind:'action',if:()=>!rkInGame(),row:()=>lvRow(),note:'v5.84 (#514): the quick-play level (XH.diff, xh.js); a new league starts at it, and then has its own under LEAGUE.'},
 {id:'speed',key:'pixelPigskin.speed',label:'PIXEL: GAME SPEED',cat:'play',order:2,type:'slider',opts:[1,10],def:3,enc:'speed',kind:'device',row:()=>rkInGame()?`<div class="stw rkspw">${crow('PIXEL: GAME SPEED',`<span class="rksp">Set by your rating: ${(Math.round(G.rk.spd*10)/10).toFixed(1)}</span>`)}</div>`:(typeof n3Game==='function'&&n3Game())?`<div class="stw rkspw">${crow('PIXEL: GAME SPEED',`<span class="rksp">${N3.label} plays at real speed; GAME SPEED is for ${N3.old}.</span>`)}</div>`:spdRow()},   /* v5.17 (#253 2): fixed in a ranked game; v5.50 (#367): not used in a NEW game */
 {id:'rkauto',key:'pixelPigskin.rkAuto',label:'RANKED UNIFORMS',cat:'scr',order:8.5,type:'toggle',def:0,enc:'is1',kind:'device',if:()=>!rkInGame(),row:()=>rkuRow(),note:'v5.66 (#409): ON skips the two-team page before a ranked game (rku.js)'},
 {id:'n3look',key:'pixelPigskin.n3Look',label:'LOOK',cat:'scr',order:1.5,type:'choice',opts:['3d','spr'],get def(){try{return matchMedia('(pointer:coarse)').matches?'spr':'3d'}catch(e){return'spr'}},enc:'str',kind:'device',if:()=>n3SetOn(),row:()=>n3LookRow(),note:'v5.64 (#420, #393): what the men are drawn as in NEW: 3D or SPRITES (CLASSIC\'s figures, the pack\'s sprite.js). v5.89 (#565, owner): SPRITES until the player picks.'},
 {id:'n3cam',key:'pixelPigskin.n3Cam',label:'CAMERA',cat:'cam',order:1,type:'choice',opts:['behind','side','classic'],def:'classic',enc:'str',kind:'device',if:()=>n3SetOn(),row:()=>n3CamRow(1),note:'v5.54 (#383): the same setting as the CAMERA button on the 3D field (n3.js).'},
 {id:'n3flip',key:'pixelPigskin.n3Flip',label:'FLIP FIELD',cat:'cam',order:1.1,type:'toggle',def:0,enc:'is1',kind:'device',if:()=>n3SetOn(),row:()=>n3FlipRow(),note:'v5.54 (#379, #383): the SIDE camera from the other sideline; the same setting as the FLIP FIELD button.'},
 {id:'n3pocket',key:'pixelPigskin.n3Pocket',label:'POCKET',cat:'new',order:4.5,type:'choice',opts:['EASY','NORMAL','NFL'],def:'NORMAL',enc:'str',kind:'device',if:()=>{try{return n3CanOffer()}catch(e){return false}},row:()=>n3PocketRow(),note:'v5.56 (#381): how long your line holds in NEW (pack 12+, setup.moment.pocket). Gameplay\'s penew.js sends n3Pocket().'},
 {id:'n3qual',key:'pixelPigskin.n3Quality',label:'QUALITY',cat:'scr',order:1.6,type:'choice',opts:['LOW','HIGH'],def:'',enc:'str',kind:'device',if:()=>{try{return n3SetOn()&&n3Look()==='3d'}catch(e){return false}},row:()=>n3QualRow(),note:'v5.54 (#383): the 3D field\'s detail; unset = LOW on a touch screen, HIGH on a computer (shadows go with HIGH).'},
 {id:'n3qb',key:'S.qbt',label:'QB TYPE',cat:'new',order:4,type:'choice',opts:['POCKET','HYBRID','SCRAMBLER','DUAL'],def:'POCKET',kind:'save',if:()=>{try{return n3CanOffer()}catch(e){return false}},row:()=>n3QbRow(),note:'v5.52 (#370): NEW only: your QB type, saved with the team (S.qbt) and on the phone (QUICK PLAY without a league); penew sends it as teams.me.qbType (pack 11+). CLASSIC ignores it.'},
 {id:'n3pass',key:'pixelPigskin.n3Pass',label:'THROWS',cat:'new',order:1,type:'choice',opts:['AUTO','PULL','BUTTONS'],def:'AUTO',enc:'str',kind:'device',if:()=>{try{return n3Touch()&&n3CanOffer()}catch(e){return false}},row:()=>n3PassRow(),note:'v5.49 (#364): touch throws in a NEW game: AUTO (PULL in SIDE, BUTTONS in BEHIND), PULL, BUTTONS (n3.js).'},
 {id:'n3btw',key:'pixelPigskin.n3Between',label:'BETWEEN PLAYS',cat:'play',order:2.1,type:'choice',opts:['QUICK','WATCH'],def:'QUICK',enc:'str',kind:'device',if:()=>n3SetOn(),row:()=>n3BtwRow(),note:'v5.78 (#462): QUICK = PIXEL\'s pace (the default); WATCH = the result waits for a tap and the men walk back (n3.js).'},
 {id:'n3kick',key:'pixelPigskin.n3Kick',label:'KICKS',cat:'play',order:3.1,type:'choice',opts:['AUTO','MANUAL'],def:'AUTO',enc:'str',kind:'device',if:()=>n3SetOn(),row:()=>n3KickRow(),note:'v5.78 (#461): kicks, punts and punt returns in a STADIUM game (n3k.js); AUTO unless picked, whatever the play style. KICKS under PLAY is PIXEL\'s.'},
 {id:'pkcam',key:'pixelPigskin.pk.*',label:'STADIUM CAMERA OPTIONS',cat:'cam',order:1.2,type:'custom',kind:'device',if:()=>n3SetOn(),row:()=>pkoRows('cam'),note:'v5.84 (#514): the pack\'s CAMERA groups stand with the other cameras'},
 {id:'pk',key:'pixelPigskin.pk.*',label:'PACK OPTIONS',cat:'new',order:9,type:'custom',kind:'device',if:()=>{try{return n3CanOffer()}catch(e){return false}},row:()=>pkoRows('settings'),note:'v5.78 (#477): options the play pack declares (pk.js): one key per option, pixelPigskin.pk.<id>'},
 {id:'pullsens',key:'pixelPigskin.pullSens',label:'PULL SENSITIVITY',cat:'play',order:2.6,type:'slider',opts:[1,10],def:5,enc:'n10',kind:'device',if:()=>coarse(),row:()=>pullRow(),note:'v5.93 (#585): how far a pull throws, PIXEL and STADIUM (p4-play.js pullF)'},
 {id:'n3throw',key:'pixelPigskin.n3Throw',label:'HOLD A THROW BUTTON',cat:'play',order:2.7,type:'choice',opts:['NOTHING','LOB'],def:'NOTHING',enc:'str',kind:'device',if:()=>n3SetOn()&&PADS.has(),row:()=>PADS.row(),note:'v5.93 (#596): a controller in STADIUM; LOB = scheme 1 with lobBy HOLD (padset.js, n3.js N3_SET)'},
 {id:'n3dead',key:'pixelPigskin.stickDead',label:'STICK DEAD ZONE',cat:'play',order:2.8,type:'choice',opts:['SMALL','MEDIUM','LARGE'],def:'MEDIUM',enc:'str',kind:'device',if:()=>PADS.has(),row:()=>PADS.dead(),note:'v5.93 (#585, #596): only while a controller is there (padset.js)'},
 {id:'kicks',key:'pixelPigskin.kicks',label:'KICKS',cat:'play',order:3,type:'choice',opts:['AIM','AUTO'],def:'AIM',enc:'str',kind:'device',row:()=>kkRow()},
 {id:'qpset',key:'pixelPigskin.exh',label:'QUICK PLAY',cat:'play',order:9,type:'custom',kind:'device',if:()=>!G,row:()=>QPT.setRow(),note:'v5.93 (#592): SITE, the direction, their defense and the rival\'s style, from QUICK PLAY > MORE OPTIONS (qpt.js)'},
 {id:'porec',key:'pixelPigskin.porec',label:'PLAYOFFS IN RECORD',cat:'lg',order:2,type:'toggle',def:0,enc:'on1',kind:'device',row:()=>prRow(),note:'v5.13 (#232): OFF shows the playoff record next to the season record; ON adds it in. Display only (hb.js hbRecP).'},
 {id:'autoup',key:'pixelPigskin.autoup',label:'UPGRADES',cat:'lg',order:1,type:'choice',opts:['MANUAL','AUTO'],def:'MANUAL',enc:'str',kind:'device',row:()=>uaRow()},
 {id:'timeouts',key:'pixelPigskin.timeouts',label:'TIMEOUTS',cat:'play',order:5,type:'toggle',def:1,enc:'on1',kind:'device',cas:'to',row:()=>v24Row('to')},
 {id:'detail',key:'pixelPigskin.detail',label:'PLAY DETAIL',cat:'play',order:6,type:'toggle',def:1,enc:'on1',kind:'device',cas:'dt',row:()=>dtRow()},
 {id:'airecap',key:'pixelPigskin.airecap',label:'AI RECAPS',cat:'play',order:30,type:'toggle',def:1,enc:'on1',kind:'device',row:()=>v24Row('ar')},
 {id:'coach',key:'pixelPigskin.coach',label:"COACH'S NOTES",cat:'play',order:31,type:'toggle',def:1,enc:'on1',kind:'device',row:()=>v24Row('cn')},
 /* PLAY CALLING (on the PLAY page, under its own heading) */
 {id:'calltab',key:'pixelPigskin.calltab',label:'CALL SHEET',cat:'play',order:20,type:'choice',opts:['STARTER','ALL'],def:'ALL',enc:'calltab',kind:'device',if:()=>false,row:()=>ctRow()},   /* v4.57 (#135): STARTER / ALL PLAYS removed: SIMPLE is the starter list (the row is gone; the key stays readable) */
 {id:'defcall',key:'pixelPigskin.defcall',label:'CALL YOUR DEFENSE',cat:'play',order:21,type:'toggle',def:0,enc:'on1',kind:'device',cas:'dc',row:()=>dcRow()},
 {id:'dfx',key:'S.dfx',label:'DEFENSE PLAYBOOK',cat:'play',order:22,type:'choice',opts:['basic','advanced'],def:'basic',kind:'save',cas:'dfx',if:()=>!!S,row:()=>dfxRow()},
 {id:'ofx',key:'S.ofx',label:'OFFENSE PLAYBOOK',cat:'play',order:23,type:'choice',opts:['SIMPLE','BASIC','ADVANCED'],def:'SIMPLE',kind:'save',if:()=>!!S&&styShows('bookLevels'),row:()=>ofxRow()},   /* v4.57: no playbook levels in CASUAL */
 {id:'rdp',key:null,label:'DEFAULT PLAYBOOK',cat:'play',order:24,type:'action',kind:'action',if:()=>!!S,row:()=>rdRow()},
 {id:'dcall',key:'S.dcall',label:'DEFAULT CALL',cat:'play',order:25,type:'choice',opts:['SUGGESTED','RANDOM','KEEP'],def:'SUGGESTED',kind:'save',cas:'dcall',if:()=>!!S,row:()=>dcallRow()},
 {id:'readorder',key:'pixelPigskin.readorder',label:'SHOW READ ORDER',cat:'play',order:26,type:'toggle',def:1,enc:'on1',kind:'device',if:()=>styShows('readOrder'),row:()=>v24Row('ro')},   /* v4.57: COACH only */
 {id:'scouting',key:'pixelPigskin.scouting',label:'SCOUTING NOTE',cat:'play',order:27,type:'toggle',def:1,enc:'on1',kind:'device',cas:'sn',row:()=>v24Row('sn')},
 /* CAMERA and LOOK */
 {id:'pres',key:'pixelPigskin.pres',label:'PRESENTATION',cat:'scr',order:1,type:'choice',opts:['full','quick','custom'],def:'full',enc:'str',kind:'device',row:()=>presRow(),note:'CASUAL sees FULL / QUICK only. Missing: CUSTOM when SHOW, NIGHT GAMES, PLAY CAM or HIGHLIGHTS was off, else FULL (hp.js presMode).'},
 {id:'bqcam',key:'pixelPigskin.bqcam',label:'CAMERA',cat:'cam',order:2,type:'choice',opts:['side','behind'],def:'side',enc:'str',kind:'device',if:()=>!rkInGame(),row:()=>typeof bqRow==='function'?bqRow():''},
 {id:'rkcam',key:'pixelPigskin.rkcam',label:'RANKED CAMERA',cat:'cam',order:2.1,type:'choice',opts:['side','behind'],def:'side',enc:'str',kind:'device',row:()=>typeof bqRow==='function'?bqRow('rk'):'',note:'v5.17 (#255): ranked games only, default SIDE; in a ranked game it is the CAMERA row.'},
 {id:'field',key:'pixelPigskin.fieldlook',label:'FIELD LOOK / MIDFIELD / END ZONES / WEATHER',cat:'scr',order:3,type:'choice',def:{look:0,mid:3,ez:0,wx:0},enc:'field',kind:'device',row:()=>flRow(),note:'Four rows in one key; WEATHER is a CUSTOM pacing row.'},
 {id:'night',key:'pixelPigskin.night',label:'NIGHT GAMES',cat:'scr',order:3.1,type:'toggle',def:1,enc:'not0',kind:'device',in:'field'},
 {id:'shows',key:'pixelPigskin.shows',label:'SHOW',cat:'scr',order:3.2,type:'toggle',def:1,enc:'not0',kind:'device',in:'field',quick:true},
 {id:'parkview',key:'pixelPigskin.parkview',label:'PARK VIEW',cat:'cam',order:4,type:'toggle',def:0,enc:'on1',kind:'device',quick:true,row:()=>pvRow()},
 {id:'playcam',key:'pixelPigskin.playcam',label:'PLAY CAM',cat:'cam',order:3,type:'toggle',def:1,enc:'not0',kind:'device',row:()=>pcRow()},
 {id:'hitfx',key:'pixelPigskin.hitfx',label:'HIT EFFECTS',cat:'scr',order:6,type:'toggle',def:1,enc:'on1',kind:'device',row:()=>v24Row('hx')},
 {id:'autofix',key:'pixelPigskin.autofix',label:'TEAM COLOR AUTO-FIX',cat:'scr',order:7,type:'toggle',def:1,enc:'on1',kind:'device',row:()=>afRow()},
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
 {id:'upright',key:'pixelPigskin.upright',label:'UPRIGHT PLAY',cat:'dev',order:1,type:'toggle',def:0,enc:'on1',kind:'device',row:()=>upRow(),if:()=>false},
 {id:'rot',key:'pixelPigskin.rot',label:'UPRIGHT PLAY TURNS',cat:'dev',order:1.1,type:'choice',opts:['1','-1'],def:'1',enc:'str',kind:'device',in:'upright',note:'AUTO / FLIP: which way the field turns with the phone upright (v4.54: only here, under UPRIGHT PLAY).'},
 {id:'zoomlock',key:'pixelPigskin.zoomlock',label:'ZOOM LOCK',cat:'dev',order:2,type:'toggle',def:0,enc:'on1',kind:'device',row:()=>zlRow()},
 {id:'battery',key:'pixelPigskin.battery',label:'BATTERY SAVER',cat:'dev',order:2.5,type:'toggle',def:0,enc:'is1',kind:'device',row:()=>batRow(),note:'v5.40 (#322): ON = about 30 frames a second all the time and lighter figures (p4-loop.js FPS, FIG.cap 2). Default OFF.'},
 {id:'textsize',key:'pixelPigskin.textsize',label:'TEXT SIZE',cat:'dev',order:2.6,type:'choice',opts:['normal','large'],def:'normal',enc:'str',kind:'device',row:()=>TXZ.rowText(),note:'v5.89 (#536): never chosen = the phone\'s own text size decides (txz.js).'},
 {id:'hand',key:'pixelPigskin.hand',label:'BUTTONS',cat:'dev',order:2.7,type:'choice',opts:['left','right'],def:'right',enc:'str',kind:'device',row:()=>TXZ.rowHand(),note:'v5.89 (#536): LEFT = the field buttons in the lower left corner, the offense drives right (txz.js, p1.js driveL).'},
 {id:'fbk',key:'pixelPigskin.fbk',label:'FEEDBACK BUTTON',cat:'dev',order:3,type:'toggle',def:0,enc:'is1',kind:'device',row:()=>fbRow()},
 {id:'rateask',key:'pixelPigskin.rateask',label:'RATE EACH GAME',cat:'dev',order:4,type:'toggle',def:1,enc:'not0',kind:'device',row:()=>rtRow()},
 {id:'pdshare',key:'pixelPigskin.pdshare',label:'SEND PLAY DATA',cat:'dev',order:5,type:'toggle',def:1,enc:'not0',kind:'device',row:()=>pdaRow()},
 {id:'statsq',key:'pixelPigskin.statsq',label:'Share game stats',cat:'dev',order:6,type:'toggle',def:1,kind:'device',row:()=>sqRow(),note:'Its on/off lives inside the stats queue (cg.js sqRead / sqWrite), with the queued games, so cg.js keeps that key.'},
];
const SET_BY={};SET_REG.forEach(e=>{SET_BY[e.id]=e});
/* the raw stored text (or null): only for a caller that must know whether a value was ever set (sy.js styInit, hp.js presMode's first-run choice) */
function setRaw(id){const e=SET_BY[id];if(!e||!e.key)return null;try{const r=localStorage.getItem(e.key);if(r==null&&id in SET_MEM)return SET_MEM[id];return r}catch(x){return id in SET_MEM?SET_MEM[id]:null}}
function setGet(id){const e=SET_BY[id];if(!e)return undefined;const c=SET_ENC[e.enc];if(!c)return e.def;
 let r=null;try{r=localStorage.getItem(e.key);if(r==null&&id in SET_MEM)r=SET_MEM[id]}catch(x){r=id in SET_MEM?SET_MEM[id]:null}
 return c.get(r,e)}
function setSet(id,v){const e=SET_BY[id];if(!e)return false;const c=SET_ENC[e.enc];if(!c||!c.put)return false;const s=c.put(v,e);let ok=true;
 try{localStorage.setItem(e.key,s);delete SET_MEM[id]}catch(x){SET_MEM[id]=s;ok=false}
 for(const f of SET_ON){try{f({id,v:setGet(id)})}catch(x){quiet('set:setSet',x)}}
 return ok}
const setDef=id=>{const e=SET_BY[id];return e?e.def:undefined};
/* PRESENTATION QUICK turns this one off (the quick flag) */
const presQuickOff=id=>{try{const e=SET_BY[id];return!!(e&&e.quick&&typeof presQuick==='function'&&presQuick())}catch(x){return false}};
/* SETTINGS: the rows of one category, in order, from the registry (hs.js hsSetBody0) */
function setRows(cat){return SET_REG.filter(e=>e.cat===cat&&e.row&&!e.in).sort((a,b)=>a.order-b.order).map(e=>{if(e.if&&!e.if())return'';const h=e.row();return e.cas&&!styShows(e.cas)?'':h})}
/* p1.js (the first file of the game's script, before this one) reads SOUND and BUZZ while it loads, before the registry exists, so it got the defaults: read them again now */
try{muted=sgv('sound',1)===0;BZON=sgv('buzz',1)!==0}catch(e){quiet('set:start',e)}
/* ---------- v5.78 (#481), v5.84 (#514) RESTORE DEFAULTS at the bottom of every SETTINGS page. It asks once, then only that page's rows go back. PLAY goes back to what your play style sets (sy.js styPick).
   Never touched: the play style itself, ENGINE, the account, saves, playbooks, a league's own rows, QB TYPE (it is the team's), and the two sharing switches on DEVICE (a player's NO stays a no). ---------- */
const RSD={ask:'',M:{
 play:{ids:['n3kick','n3btw','airecap','coach','readorder'],go(){styPick(styCur(),true);try{spdLevel(hsHasLg()?S.diff:XH.diff)}catch(e){quiet('set:go',e)}},say:()=>'Back to what '+styCur().toUpperCase()+' sets. ENGINE and playbooks stay.'},
 cam:{ids:['bqcam','rkcam','playcam','parkview','hl','n3cam','n3flip'],go(){pkoReset('cam');try{if(N3.v){n3Cam(n3SetCam());n3Flip(false)}}catch(e){quiet('set:go',e)}},say:()=>'Every camera on this page.'},
 new:{ids:['n3pass','n3pocket'],go(){pkoReset('settings')},say:()=>'Everything on this page except QB TYPE.'},
 lg:{ids:['porec'],go(){try{STY_IO.up[1](STYLES[styCur()].set.up)}catch(e){quiet('set:go',e)}},say:()=>'UPGRADES and PLAYOFFS IN RECORD. The league\'s own settings stay.'},
 scr:{ids:['field','night','shows','hitfx','autofix','cbhelp','n3look','n3qual','rkauto'],go(){try{thSet('dark')}catch(e){quiet('set:go',e)}try{tmSet(0)}catch(e){quiet('set:go',e)}try{STY_IO.pres[1](STYLES[styCur()].set.pres)}catch(e){quiet('set:go',e)}},say:()=>'Everything on this page.'},
 snd:{ids:['vol.fx','vol.crowd','vol.music','silent','buzz'],go(){try{localStorage.removeItem('pixelPigskin.crowd');localStorage.removeItem('pixelPigskin.music')}catch(e){/*fine: storage*/}try{BZON=true;sndSet(true);sndSync();volApply();silApply();crowdSync();volPaint();musTick()}catch(e){quiet('set:go',e)}},say:()=>'Sound on, music off.'},
 dev:{ids:['zoomlock','battery','fbk','rateask'],go(){try{zlSet(0)}catch(e){quiet('set:go',e)}},say:()=>'The two sharing switches stay as you set them.'}}};
function rsdRow(m){const M=RSD.M[m];if(!M||rkInGame())return'';return`<div class="stk rsd">${RSD.ask===m?`<p class="sm">Restore this page's defaults? ${M.say()}</p><div class="row"><button type="button" class="btn" data-rsd="${m}" data-rsy="1">RESTORE</button><button type="button" class="btn alt" data-rsd="">CANCEL</button></div>`:`<button type="button" class="btn alt" data-rsd="${m}">RESTORE DEFAULTS</button>`}</div>`}
function rsdGo(m){const M=RSD.M[m];if(!M)return;for(const id of M.ids){const e=SET_BY[id];if(!e||!e.key)continue;try{localStorage.removeItem(e.key)}catch(x){/*fine: storage*/}delete SET_MEM[id];for(const f of SET_ON){try{f({id,v:setGet(id)})}catch(x){quiet('set:rsdGo',x)}}}
 try{flLoaded=afLoaded=pvLoaded=dtLoaded=dcLoaded=false;for(const k in V240)V240[k].ld=false}catch(e){quiet('set:rsdGo',e)}   /* these keep their value in memory: read again */
 M.go();try{notice('Defaults restored')}catch(e){quiet('set:rsdGo',e)}}
document.addEventListener('click',e=>{try{const b=e.target.closest&&e.target.closest('[data-rsd]');if(!b)return;const m=b.dataset.rsd;if(b.dataset.rsy){RSD.ask='';rsdGo(m)}else RSD.ask=m;styRedraw();try{const r=document.querySelector(':is(#gset.on,#pzs.on) .rsd');if(r)r.scrollIntoView({block:'nearest'})}catch(x){quiet('set:on click',x)}}catch(x){quiet('set:on click',x)}});

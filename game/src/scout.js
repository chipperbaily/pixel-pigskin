/* ---------- v4.12 THE SCOUTING LINE (bulletin #50, Build's part; ds.js is Gameplay's). src/scout.js
   A team's defensive style: its saved dsty, else ds.js's stable hash of the team NAME (team ids are 0..n-1 in every league, so the id alone would give
   team 0 of every league the same style). The same name gives the same style on every device and in HQ, so nothing has to be stored for it to work.
   League week screen: one line under the matchup (dsScout), and in CASUAL the one-time tip DS_TIP. A league game puts the style on G.opp.dsty.
   Exhibition: the style is drawn when the game starts (dsGame) and the line shows as a notice. Not online, not DEFENSE ONLY, not the guided drive. ---------- */
const DS_TIPK='pixelPigskin.dstip';let DS_TIPNOW=false;
function dsTeamKey(t){try{if(!t)return'bal';if(t.dsty&&DS_STY[t.dsty])return t.dsty;return dsStyleOf({name:String(t.nm||t.name||'')})}catch(e){return'bal'}}
function dsOppKey(o){try{if(!o)return null;if(o.dsty&&DS_STY[o.dsty])return o.dsty;const st=S&&S.std&&o.id!=null&&S.std.teams&&S.std.teams[o.id];return dsTeamKey(st||o)}catch(e){return null}}
const dsHubOK=()=>{try{return!!(PERSONALITY&&S&&!S.sbx&&!(typeof OL!=='undefined'&&OL.on))}catch(e){return false}};
function dsHubLine(o){try{if(!dsHubOK()||!o)return'';const k=dsOppKey(o),s=k&&dsScout(k,S.plays,o.name);if(!s)return'';
 let tip='';if(styShows('firstTips')&&(DS_TIPNOW||lsGet(DS_TIPK)!=='1')){DS_TIPNOW=true;lsSet(DS_TIPK,'1');tip=`<div class="sm dstip">${sc(DS_TIP())}</div>`}
 return`<div class="sm dssc" role="note">${hmEsc(s.text)}</div>${tip}`}catch(e){return''}}
/* startGame (p2.js): a league game's opponent gets its team's style; an exhibition draws one and says so */
function dsStart(){if(!G||!PERSONALITY)return;
 if(!G.exh){if(G.opp&&!G.opp.dsty){const k=dsOppKey(G.opp);if(k)G.opp.dsty=k}return}
 if(typeof TRN!=='undefined'&&TRN.on)return;   /* the training room forces the defense: no scouting line */
 const k=dsGame();if(!k)return;const s=dsScout(k,S&&S.plays,G.opp&&G.opp.name);if(s&&styShows('scouting'))try{notice(s.text)}catch(e){quiet('scout:dsStart',e)}}   /* v4.57 (#135): no pregame scouting line in CASUAL */

/* ----- v3.76 DEFENSIVE LINE SLANTS (owner, Dec 11): the run game's guessing game. Logic only: no drawing, no page, no storage.
   G.slant = -1, 0 or +1 on the field's y axis, set before the snap: by the computer's defense against my offense (slantPick), by me in DEFENSE ONLY or on the online defense phone (the SLANT chip),
   or from the defense phone's pick online. At the snap the line steps that way (p2.js): a run into the slant meets a line that holds its blocks longer (blocks x SLANT.into),
   a run away from it finds the line slanted out of the play (x SLANT.away) and the linebackers a step late (+SLANT.lbw s). A pass with a slant gives the QB SLANT.pass s more (the line recovers).
   G.slant is cleared after every snap. ----- */
const SLANT={dy:1,into:.6,away:1.5,lbw:.3,pass:.15,slide:5,slideT:.2};
/* the side of a run: the hole against the ball, on y; 0 = straight at the ball */
const slSide=(holeY,ballY)=>Math.abs(holeY-ballY)<.5?0:Math.sign(holeY-ballY);
/* the computer's slant against my offense. s = {down, need, los, clock, qLen, half, ot, me, op, rsd: my last run sides (newest last), hard: the top two levels}; r() = a random number 0..1 (the game's own draw). */
function slantPick(s,r){
 const q=s.qLen,hc=s.ot?s.clock:(s.half||s.clock<=2*q?s.clock:s.clock-2*q);
 if(!s.ot&&hc<=q*2/3&&s.me<s.op)return 0;   /* never in the last 2 minutes of a half when my offense is trailing */
 const likely=(s.down===1&&s.need>=10)||(s.down===2&&s.need<=4)||(s.down>=3&&s.need<=2)||s.los>=95;
 if(r()>=(likely?.45:.15))return 0;
 const L=(s.rsd||[]).slice(-3),a=L[L.length-1],b=L[L.length-2];
 let side=0;
 if(L.length>=2&&a&&a===b)side=a;   /* my last 2 runs went to the same side */
 else if(s.hard){for(const v of[-1,1])if(L.filter(x=>x===v).length>=2)side=v}   /* the top two levels: 2 of my last 3 */
 if(side)return r()<.65?side:-side;   /* toward my habit 65% of the time */
 return r()<.5?-1:1}
/* online: the slant rides on the defense call, as one letter after the scheme id (the room rules allow 8 letters and digits; the longest id is 6), so no rules change */
const slEnc=(id,sl)=>String(id||'').slice(0,7)+(sl<0?'L':sl>0?'R':'');
function slDec(d){d=String(d||'');const m=/^(.*?)([LR])$/.exec(d);return m?{id:m[1],sl:m[2]==='L'?-1:1}:{id:d,sl:0}}

/* ----- v3.79 READING THE RUN (logic only). rbBox: the defenders in the run-blocking box (within RBK.box yards of the line, RBK.wide of the ball sideways), split at the ball's y into
   the offense's LEFT and RIGHT (the recap's convention, rcSide: driving left (FLIP) the offense's right hand is the top of the screen). A defender exactly on the ball counts for neither side. ----- */
function rbBox(defs,los,by,flip,box,wide){let n=0,l=0,r=0;for(const d of defs||[]){if(d.x-los>box||Math.abs(d.y-by)>wide)continue;n++;if(Math.abs(d.y-by)<1e-6)continue;const top=d.y<by;if(top===!flip)l++;else r++}return{n,l,r}}
/* the side my last 2 runs went (PC.rsd keeps y-signs), as the offense's LEFT/RIGHT now; null when they differ */
function rsdSide(rsd,flip){const L=(rsd||[]).slice(-2);if(L.length<2||!L[0]||L[0]!==L[1])return null;return(L[0]<0)===!flip?'LEFT':'RIGHT'}
/* the recap line about the slant: who = 'off' (my run) or 'def' (I called the slant); w = 'SLANT INTO' or 'SLANT AWAY' */
function slRecap(w,who){if(w!=='SLANT INTO'&&w!=='SLANT AWAY')return'';const into=w==='SLANT INTO';return who==='def'?(into?'Your slant guessed right.':'Your slant guessed wrong.'):(into?'Their line slanted into your run.':'Their line slanted away. Good call.')}

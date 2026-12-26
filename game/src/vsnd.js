/* ---------- SOUND IN SHARED VIDEOS (bulletin #535 item 2). src/vsnd.js, one name: VSND.
   The replay itself is silent, so the video gets its own sound track, made while it records: the crowd bed, then the snap, throw, catch, hit and whistle at the moments they
   happen in the replayed play, and the roar, cheer or groan at its end. It plays only into the recording, never out loud. The clips are the game's own (snd.js SND.buf).
   VSND.plan(o) -> [[t, cue, volume], ...] is plain data (no sound, no page), so a test can read it. o = {kind, T, fr | ev, t0}.
   VSND.start(cap, T, lead, end, src) -> the audio track, or null (sound off, clips not ready, or no way to do it here): then the video is silent, as before.
   VSND.stop() ends it. VSND.mime(plain) = the recording type with sound that goes with the silent one. ---------- */
const VSND=(()=>{
 const V={bed:.16,hit:.6,thud:.45,slap:.4,whistle:.2,roar:.45,td:.7,cheer:.5,groan:.45,snap:.3,throw:.22};let bus=null,live=[];
 const kindOf=cap=>{const c=String(cap||'');return/ TD /.test(c)||/ TD$/.test(c)?'td':/INTERCEPTION/.test(c)?'int':/FUMBLE/.test(c)?'fumble':/SACK/.test(c)?'sack':/INCOMPLETE/.test(c)?'inc':(+((/(\d+)-yd (pass|run)/.exec(c)||[])[1])>=20&&!/loss of/.test(c))?'big':'play'};
 function plan(o){const k=o.kind,T=o.T,out=[[0,'snap',V.snap]];let thr=null,cat=null;
  if(o.ev){out.length=0;for(const e of o.ev){const t=e.t-(o.t0||0);if(t<0||t>T+.5)continue;if(e.type==='SNAP')out.push([t,'snap',V.snap]);else if(e.type==='THROW'&&thr==null){thr=t;out.push([t,'throw',V.throw])}else if(e.type==='CATCH'&&cat==null){cat=t;out.push([t,'slap',V.slap])}}}
  else if(o.fr){for(const f of o.fr){if(f[1]===1&&thr==null){thr=f[0];out.push([thr,'throw',V.throw])}else if(f[1]===2&&thr!=null&&cat==null){cat=f[0];if(k!=='inc')out.push([cat,'slap',V.slap])}}}
  if(k==='sack'||k==='fumble')out.push([T-.05,'big1',V.hit]);else if(k==='play'||k==='big'||k==='int')out.push([T-.05,'thud1',V.thud]);
  out.push([T+.18,'whistle',V.whistle]);
  if(k==='td')out.push([Math.max(0,T-.1),'td',V.td],[Math.max(0,T-.25),'roar',V.roar]);else if(k==='big')out.push([cat!=null?cat+.15:Math.max(0,T-.6),'cheer',V.cheer]);else if(k==='sack'||k==='int'||k==='fumble')out.push([T,'groan',V.groan]);
  return out.sort((a,b)=>a[0]-b[0])}
 function clip(a,k,t,v,end){const b=SND.buf[k];if(!b)return;const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=v;s.connect(g);g.connect(bus);s.start(t);if(end)s.stop(end);live.push(s)}
 /* the snap and the throw have no recording: a short low thump and a soft rush of air */
 function made(a,k,t,v){const g=a.createGain();g.connect(bus);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v,t+.01);
  if(k==='snap'){const o=a.createOscillator();o.frequency.setValueAtTime(170,t);o.frequency.exponentialRampToValueAtTime(70,t+.09);g.gain.exponentialRampToValueAtTime(.0001,t+.12);o.connect(g);o.start(t);o.stop(t+.14);live.push(o)}
  else{const s=a.createBufferSource(),f=a.createBiquadFilter();s.buffer=sndNoiseBuf();f.type='bandpass';f.Q.value=1.2;f.frequency.setValueAtTime(700,t);f.frequency.exponentialRampToValueAtTime(2200,t+.18);g.gain.exponentialRampToValueAtTime(.0001,t+.22);s.connect(f);f.connect(g);s.start(t);s.stop(t+.25);live.push(s)}}
 function stop(){for(const s of live)try{s.stop()}catch(e){/* already over */}live=[];if(bus){try{bus.disconnect()}catch(e){/* already off */}bus=null}}
 function start(cap,T,lead,end,src){stop();if(muted||!sndOut()||!AC||AC.state!=='running'||!SND.buf.crowd||typeof AC.createMediaStreamDestination!=='function')return null;
  const a=AC,d=a.createMediaStreamDestination(),c=a.createDynamicsCompressor(),t0=a.currentTime+.03;bus=a.createGain();bus.gain.value=1;c.threshold.value=-14;c.ratio.value=6;bus.connect(c);c.connect(d);
  const g0=bus,g=a.createGain(),s=a.createBufferSource();s.buffer=SND.buf.crowd;s.loop=true;g.gain.setValueAtTime(.0001,t0);g.gain.linearRampToValueAtTime(V.bed,t0+.25);s.connect(g);g.connect(g0);s.start(t0,sndRnd()*(s.buffer.duration-1));live.push(s);
  for(const[t,k,v]of plan(Object.assign({kind:kindOf(cap),T},src))){const at=t0+lead+t;if(k==='snap'||k==='throw')made(a,k,at,v);else clip(a,k,at,v)}
  g0.gain.setValueAtTime(1,t0+Math.max(.1,end-.5));g0.gain.linearRampToValueAtTime(.0001,t0+end);
  return d.stream.getAudioTracks()[0]||null}
 /* the same container the silent video would use: mp4 only with AAC (Instagram and Messages may refuse other sound in an mp4), else webm; null = no sound here */
 function mime(plain){const L=/mp4/.test(plain||'')?['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4;codecs=avc1,mp4a.40.2']:['video/webm;codecs=vp9,opus','video/webm;codecs=vp8,opus'];for(const m of L)if(MediaRecorder.isTypeSupported(m))return m;return null}
 return{plan,start,stop,mime,kindOf}})();
try{queueMicrotask(()=>{try{if(window.__pp)window.__pp.VSND=VSND}catch(e){/* tests only */}})}catch(e){/* the headless engine */}

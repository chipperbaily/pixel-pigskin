// SMALLER DOWNLOAD (#337, v5.43): the page players get (rel/index.html) carries no sound block; its sounds are their own file (SND_FILE), fetched after start and kept
// between releases. The full build still has the block. Either way the clips must be there after a tap (a file:// copy of the release can't fetch: it plays the made sounds).
const rel=typeof window.SND_FILE==='string',inl=!!document.getElementById('snddata');
ok(rel!==inl,rel?'release copy: sound file '+window.SND_FILE+', no sound block':'full build: the sound block is in the page');
document.body.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));await W(2500);
if(!rel||/^https?:/.test(location.protocol))ok(!!(pp.SND.ext||inl)&&Object.keys(pp.SND.buf).length>=8,'the clips decode after a tap: '+Object.keys(pp.SND.buf).length);
else ok(!pp.SND.ext,'file:// release copy: no fetch, the made sounds play');

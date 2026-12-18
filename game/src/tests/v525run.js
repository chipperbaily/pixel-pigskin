/* v5.25 run game (Gameplay chat, Dec 18): the back is a bit faster and run blocks hold a bit longer.
   run: node src/t/v525run.js  (from D:\Pigskin, after the drop-in) */
const fs=require('fs'),path=require('path');const t=fs.readFileSync(path.join(__dirname,'..','p2.js'),'utf8');
const ok1=t.includes('const RB_BASE=8.5;')&&t.includes('const RBK={"hold":2.0,');
const ok2=(t.match(/rb\.spd=RB_BASE\+R\.rb\*\.3/g)||[]).length===3&&!t.includes('rb.spd=8+R.rb*.3');
const ok=ok1&&ok2;console.log(ok?'v525run: ALL OK':'v525run: FAIL '+[ok1,ok2]);process.exit(ok?0:1);

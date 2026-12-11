# pigskin-library-experimental.html v0.1 (look only)
- A second stand-alone library page (no sign-in, no cloud). Build: `node src\build-admin.mjs pigskin-library-experimental.html --lab` (parts: src\lab.js, src\lab-shell.html, style.css, and HQ's PLAYBOOK block).
- Full plays: x/y/route/depth/flip per receiver. DRAG a receiver (or type BEHIND LINE and ACROSS), placement rules as the phone's designer (1-9 yd behind the line, 2-38 across, 2.5 behind inside the line, not on the QB, 1.5 apart), half-yard steps; MIRROR.
- 8 FORMATION presets (standard, trips right, bunch right, 2 by 2, empty, I form, 2 tight ends, wide left/slot right).
- RUN PLAY: the RB carries to a HOLE (drag it); 6 kinds (dive, off tackle L/R, sweep L/R, draw); receivers block or run a route (play action).
- SAVE AS GAME CODE: `const NFLC=[ {name,p:[{x,y,t,d,f}x5],run?:{k,hole:{x,y}}} ... ];` SAVE/OPEN DRAFT (also opens drafts from the first library page).
- The game cannot load this yet: needs the Build chat (full plays, formations, run plays). The defense was tuned for the standard alignment.
- Tests: tests\hq-lab-experimental.test.mjs (31), plus a real-Chrome check of drag, formation and run (not saved). npm test now includes it.

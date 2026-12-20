#!/bin/sh
# v5.32 (#302): ONE HOME FOR SHARED FILES. The league files live in D:\PigskinLeague (the League chat's folder); the game build copies them in
# from there every time (never by hand), and rewrites std.js's STD_RULES from rules.json (minus its "full" section, as HQ does).
# Home folder: $LEAGUE, else ../../PigskinLeague (from D:\Pigskin\src that is D:\PigskinLeague). No home folder = the copies here are used and
# the build says so; the gate's shared check (tests/shared.js) compares them with the home wherever it can see it.
L=${LEAGUE:-../../PigskinLeague}
MAP="lg-std.js:lg-std.js lg-full.js:lg-full.js lg-drive.js:lg-drive.js lg-engine.js:engine/lg-engine.js lg-cloud.js:cloud/lg-cloud.js lc-tail.js:cloud/lc-tail.js rules.json:rules.json"
if [ -d "$L" ]; then n=0; for m in $MAP; do f=${m%%:*}; h=${m#*:}; if [ -f "$L/$h" ]; then cmp -s "$L/$h" "$f" || { cp "$L/$h" "$f"; n=$((n+1)); echo "shared: $f updated from the League home ($h)"; }; else echo "shared: WARNING $h is missing in $L"; fi; done
else echo "shared: no League home at $L (set LEAGUE=...); using the copies here"; fi
node -e "
const fs=require('fs');const r=JSON.parse(fs.readFileSync('rules.json','utf8'));delete r.full;const want='const STD_RULES='+JSON.stringify(r)+';';
const s=fs.readFileSync('std.js','utf8').split('\n');const i=s.findIndex(l=>l.startsWith('const STD_RULES='));if(i<0)throw new Error('std.js has no STD_RULES line');
const k=s[i].indexOf('};')+2;if(s[i].slice(0,k)!==want){s[i]=want+s[i].slice(k);fs.writeFileSync('std.js',s.join('\n'));console.log('shared: std.js STD_RULES rewritten from rules.json')}"

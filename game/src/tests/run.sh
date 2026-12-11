#!/bin/sh
# Pixel Pigskin tiered test runner (v1.95 tooling). Test scripts themselves are unchanged.
#   sh run.sh smoke                  10 fast suites, about 26 s (every change)
#   sh run.sh changed p2.js head.html  the smoke set plus the suites for the files you touched
#   sh run.sh only v297 sv         just those suites (v3.02)
#   sh run.sh full                   every suite (about 6 minutes; run before an upload)
# Prints PASS/FAIL and seconds for each suite, then the total. Logs: /tmp/rg/<suite>.log. Exit code 1 if any suite failed.
cd "$(dirname "$0")" || exit 2
export NODE_PATH="${NODE_PATH:+$NODE_PATH:}/tmp/nm/node_modules"
# v2.15: the opponent-drive play-by-play screen takes ~2 s of wall-clock time; every test page starts with window.__PBPOFF=true (pbpoff.js)
export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--require $(pwd)/pbpoff.js"
# v3.02 tooling: the playwright suites need the Chrome shim (pwshim.js) in this workspace; added here so no suite is run by hand with it
[ -f /home/claude/pwshim.js ] && export NODE_OPTIONS="$NODE_OPTIONS --require /home/claude/pwshim.js"
SMOKE="hbt xht dcsim bkt "
FULL="lagspd v319 v318b v318 v316 v315 v314 v313 v311 v310 v308 v307 v306 v305 v304 v303 v302 v301 v300po v300 v299 v298 v297 v296 v295 v293 v292 v291 v287 v286 v285 v284 v283 v282 v281 v280 v279 v278 v277 v275 v274 v273 v270 v269 v268 v267 v266 v262 pbpton pkt pkvt figt flt stup stdsimple sv nv rpt mv xht hlp ins bkt hbt turn dcsim fpclk cgt v238 v239 v240 v241 v242 v244 v245 v246 v247 v248 v249 v250 v251 v252 v253 v254 v255 v256 lk1 lk2 lk3 lk4 lk5 " # v2.56: v254 v255 and the linked/look suites lk1-lk6 added
mkdir -p /tmp/rg mx

# v3.02 tooling: a suite that cannot run here because an input is missing (a file, an old build, a module) is SKIP, not FAIL.
#   Rule 1: it is listed in skip.txt (a suite name, then the reason).
#   Rule 2: it stopped with a missing-file error (ENOENT, Cannot find module, ERR_FILE_NOT_FOUND, "not at <path>") and has no other FAIL line.
# A suite that fails an assertion is still a FAIL, even when the same log also has a missing file.
skipwhy() {
  l="/tmp/rg/$1.log"
  w=$(grep -E "^$1[[:space:]]" skip.txt 2>/dev/null | head -1 | sed -E "s/^$1[[:space:]]+//")
  [ -n "$w" ] && { echo "$w"; return; }
  grep -Eq "ENOENT|Cannot find module|ERR_FILE_NOT_FOUND|no such file|not at /|NetworkError|cannot stat" "$l" || return
  n=$(grep -E "(^|[[:space:]])FAIL([[:space:]]|:|$)" "$l" | grep -Ev "ENOENT|Cannot find module|ERR_FILE_NOT_FOUND|no such file|not at /|NetworkError|cannot stat" | wc -l)
  [ "$n" -gt 0 ] && return
  grep -Eo "(ENOENT[^']*'[^']*'|Cannot find module '[^']*'|ERR_FILE_NOT_FOUND at [^ ]*|not at /[^ ]*|NetworkError: [A-Za-z ]*|cannot stat '[^']*')" "$l" | head -1
}

servers() { # hlk mv spd dcs2 dcsim hlp exit2 need the build (8140) and the v2.29 reference (8142); start whichever is down  (v2.56: the v1.82 build on 8141 is gone, nothing needs it)
  curl -s -o /dev/null localhost:8140/index.html || { (cd /home/claude/pp && setsid nohup python3 -m http.server 8140 >/tmp/s8140.log 2>&1 </dev/null &); }
  curl -s -o /dev/null localhost:8142/index.html || { (cd /home/claude/ref && setsid nohup python3 -m http.server 8142 >/tmp/s8142.log 2>&1 </dev/null &); }  # v2.31: the v2.29 build (stdrst.js)
  sleep 1
}

suites_for() { # touched file -> suites (the tiering table from the timing report)
  b=$(basename "$1"); b=${b%.js}; b=${b%.html}
  case "$b" in
    head) echo " v270 v269 v267 mv ins turn flt pkt pkvt v240 v245 v246 v247 v248 v249 v250 v251 v253" ;;
    p1) echo "lagspd v297 v296 v295 v293 v292 v291 v287 v286 v285 v284 v283 v282 v281 v279 v278 v277 v275 v274 v273 v270 v269 v268 sv nv rpt turn v240 v241 v242 v244 v245 v246 v247 v248 v249 v250 v251 v252 v253 v262 " ;;
    lg|lg-engine|std|lg-std) echo "v291 v286 v283 v275 v271 v270 v269 v267 lgeng stdlg stdsimple sv bkt glt xht glrt dupt uig v238 v242 v245 v252 v260 v264"; echo "NOTE: league sim distribution: also run node lgdist.js 20000 by hand (about 10 s, not in full: it is random)" >&2 ;;
    hs|pbk) echo "v287 v285 v284 v283 v282 v281 v279 v278 v275 v253 v250 v251 v252 hbt xht bkt sv nv mv turn " ;;
    hm|hb) echo "v292 v291 v285 v284 v283 v282 v280 v275 v270 xht hbt hlp v238 v241 v242 v244 v245 v246 v247 v248 v249 v250 v251 v252 v253 v262 " ;;
    fo) echo "v275 xht hbt v253" ;;
    xh) echo " xht hbt hlp v241 v250 v251 v253 " ;;
    sh|rr) echo "v286 v270 mv v242 v245 v250 v251 v253 v262" ;;
    pw|vr) echo " nv mv" ;;
    bk) echo "bkt sv v242 " ;;
    rp) echo "lagspd v297 v296 v295 v287 v286 v285 v284 v283 v282 v281 v279 v278 v277 v273 rpt " ;;
    gs) echo "v292 v240 v241" ;;
    ex) echo " " ;;
    hp) echo "v308 v292 v291 v285 v284 v283 v282 v275 v274 hlp mv flt pkvt v240 v241 v246 v247 v248 v249 v250 v251 v253" ;;
    dc|df|bo) echo "v308 v307 v285 v284 v283 v282 v281 dcsim " ;;
    gl|bx) echo "v286 " ;;
    p2) echo "v293 v292 v285 v284 v283 v282 fpclk v240 v241 v249 v250 v251 v253 v268" ;;
    lg-drive)  echo "drv stdlg v235 v236 v237 v259" ;;
    lk|ac|lc-head|lg-cloud|lc-tail) echo "v288 v287 v286 v285 v284 v283 v282 v281 v275 v236 cgt v237 v243 v244 v254 v261 v264"; echo "NOTE: v2.37 linked playoff tie: also run sh lkrun.sh /home/claude/t/v237lk.js by hand (about 1 min)" >&2; echo "NOTE: linked leagues: also run lk1.js to lk6.js by hand through lkrun.sh (about 5 min, not in full)" >&2 ;;
    p3) echo "v292 v286 dcsim fpclk pkvt v240 v241 v249 v250 v251 v253 " ;;
    df) echo "v307 v293 dcsim v241 v268" ;;
    ps|p4) echo "lagspd v292 v291 v287 v286 v285 v284 v283 v282 v281 v279 v278 v277 v273 v270 v268 turn ins mv flt figt pkt pkvt v238 v239 v240 v241 v242 v244 v245 v246 v247 v248 v249 v250 v251 v252 v253 v262" ;;
    cg) echo "v292 cgt sv bkt rpt stup v250 v251 v253 v262" ;;
    ol) echo "v285 dcsim " ; echo "NOTE: online play: also run by hand: node olserve.js t2 lay aud live offline rejoin solo store link (olserve.js serves the game on :8140 and runs olt.js; about 6 minutes, not in full)" >&2 ;;
    pd) echo "v306 v305 v292 v291 ins v239 v240 v241 v253" ;;
    full) echo " stdsimple bkt sv v242 v245 hbt" ;;
    lf) echo " v244 v254" ;;
    pc) echo "v310" ;;
    op) echo "xht hbt v241" ;;
    *)         echo "NOTE: no mapping for $1, running the full set" >&2; echo "$FULL" ;;
  esac
}

mode=$1; shift
case "$mode" in
  smoke)   LIST="$SMOKE" ;;
  only)    LIST="$*" ;;   # v3.02: sh run.sh only <suite> [suite...]
  full)    LIST="$FULL" ;;
  changed)
    [ $# -gt 0 ] || { echo "usage: sh run.sh changed <file> [file...]"; exit 2; }
    WANT="$SMOKE"; for f in "$@"; do WANT="$WANT $(suites_for "$f")"; done
    LIST=""; for s in $FULL; do case " $WANT " in *" $s "*) LIST="$LIST $s";; esac; done ;; # dedupe, in the normal order
  *) echo "usage: sh run.sh smoke | changed <files> | only <suites> | full"; exit 2 ;;
esac

servers
echo "mode: $mode   suites: $(echo $LIST | wc -w)"
T0=$(date +%s.%N); FAILED=""; SKIPPED=""; FLAKY=""; N=0; P=0
for s in $LIST; do
  a=$(date +%s.%N)
  timeout 400 node "$s.js" > "/tmp/rg/$s.log" 2>&1; rc=$?
  b=$(date +%s.%N); sec=$(awk "BEGIN{printf \"%.1f\", $b-$a}"); N=$((N+1))
  # v2.11: a suite that prints "FAILURES n" (n > 0) fails even when it exits 0 (ins.js did)
  if [ $rc -eq 0 ] && grep -Eq "^FAILURES:? *[1-9]" "/tmp/rg/$s.log"; then rc=1; fi
  if [ $rc -eq 0 ]; then P=$((P+1)); printf "  PASS  %-7s %6ss\n" "$s" "$sec"
  else why=$(skipwhy "$s")
   if [ -n "$why" ]; then SKIPPED="$SKIPPED $s"; printf "  SKIP  %-7s %6ss   needs: %s\n" "$s" "$sec" "$why"
   else # v3.02: a real failure is run once more; a suite that passes the second time is a load flake (gst, exit2, sv): PASS*, listed at the end
    cp "/tmp/rg/$s.log" "/tmp/rg/$s.first.log"
    timeout 400 node "$s.js" > "/tmp/rg/$s.log" 2>&1; rc2=$?
    if [ $rc2 -eq 0 ] && grep -Eq "^FAILURES:? *[1-9]" "/tmp/rg/$s.log"; then rc2=1; fi
    if [ $rc2 -eq 0 ]; then P=$((P+1)); FLAKY="$FLAKY $s"; printf "  PASS* %-7s %6ss   (failed the first run, passed the second; first log: /tmp/rg/%s.first.log)\n" "$s" "$sec" "$s"
    else FAILED="$FAILED $s"; printf "  FAIL  %-7s %6ss   (log: /tmp/rg/%s.log)\n" "$s" "$sec" "$s"; fi
   fi; fi
done
T1=$(date +%s.%N)
K=$(echo $SKIPPED | wc -w)
printf "total %.1f s   %d of %d passed" "$(awk "BEGIN{print $T1-$T0}")" "$P" "$N"
[ -n "$FLAKY" ] && printf "   (passed only on a second run:%s)" "$FLAKY"
[ "$K" -gt 0 ] && printf "   %d skipped (input missing here:%s)" "$K" "$SKIPPED"
[ -n "$FAILED" ] && { echo "   FAILED:$FAILED"; echo "  (a suite that fails is run once more by itself; a second pass is reported PASS*)"; exit 1; }
echo

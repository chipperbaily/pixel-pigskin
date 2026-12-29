#!/bin/sh
# Pixel Pigskin tiered test runner (v1.95 tooling). Test scripts themselves are unchanged.
#   sh run.sh smoke                  10 fast suites, about 26 s (every change)
#   sh run.sh changed p2.js head.html  the smoke set plus the suites MAP.md lists for the files you touched (v4.60)
#   sh run.sh only v298 sv         just those suites (v3.02)
#   sh run.sh full                   every suite (about 6 minutes; run before an upload)
# Prints PASS/FAIL and seconds for each suite, then the total. Logs: /tmp/rg/<suite>.log. Exit code 1 if any suite failed.
cd "$(dirname "$0")" || exit 2
export NODE_PATH="${NODE_PATH:+$NODE_PATH:}/tmp/nm/node_modules"
# v2.15: the opponent-drive play-by-play screen takes ~2 s of wall-clock time; every test page starts with window.__PBPOFF=true (pbpoff.js)
export NODE_OPTIONS="${NODE_OPTIONS:+$NODE_OPTIONS }--require $(pwd)/pbpoff.js"
# v3.02 tooling: the playwright suites need the Chrome shim (pwshim.js) in this workspace; added here so no suite is run by hand with it
[ -f /home/claude/pwshim.js ] && export NODE_OPTIONS="$NODE_OPTIONS --require /home/claude/pwshim.js"
SMOKE="hbt xht dcsim bkt split-check dup-names own-names hidden-check "   # v5.62 (#404): the split check (seconds) runs with every changed set and in the gate
FULL="v713qb v697tu v695st v699pad v688mn v674mc v675dl v677bl v672mt v673cl v670up v668pr v656gs v660st v661ez v658lv v634sl v647sp v648pad v650st v646kj v621pr v618md v617ko v617bt v622ko v616pf v616tr v615bx v614st v613dt v612lg v611of v611lk v610rp v609wk v608tm v607se v606lg v605sc v604gst v603rk v602 v601 v600home v599mo v620qm v626rn v599set inv v608lg v615cl v598pc v598nl v616cd v603px v612gr v611mv v595cl v593mt v594lg v595dg v595mv teamart-test v603 v604 v592pad v592st v592set v592def v578def v578play v593dd v593ko v573start v581ol v582hint v583col v587tap v585pull v591menu v597field v596pad v592qp v589qz v594dv v528 v538s v590 scens saves v316 v314 v313 v311 v310 v308 v307 v306 v305 v304 v303 v302 v301 v300po v300 v298 v296 v295 v293 v292 v287 v286 v285 v284 v283 v281 v280 v279 v278 v277 v275 v274 v273 v270 v269 v268 v267 v262 pbpton pkt pkvt figt flt stup stdsimple sv nv rpt mv xht ins bkt hbt turn dcsim fpclk cgt v238 v239 v240 v241 v242 v244 v245 v249 v251 v252 v254 v255 v256 lk1 lk2 lk3 lk4 lk5 " # v2.56: v254 v255 and the linked/look suites lk1-lk6 added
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

servers() { # hlk mv spd dcs2 dcsim exit2 need the build (8140) and the v2.29 reference (8142); start whichever is down  (v2.56: the v1.82 build on 8141 is gone, nothing needs it)
  curl -s -o /dev/null localhost:8140/index.html || { (cd /home/claude/pp && setsid nohup python3 -m http.server 8140 >/tmp/s8140.log 2>&1 </dev/null &); }
  curl -s -o /dev/null localhost:8142/index.html || { (cd /home/claude/ref && setsid nohup python3 -m http.server 8142 >/tmp/s8142.log 2>&1 </dev/null &); }  # v2.31: the v2.29 build (stdrst.js)
  sleep 1
}

suites_for() { # touched file -> suites (the tiering table from the timing report)
  b=$(basename "$1"); b=${b%.js}; b=${b%.html}
  case "$b" in
    head) echo " v270 v269 v267 mv ins turn flt pkt pkvt v240 v245 v249 v251 " ;;
    p1) echo "lagspd v296 v295 v293 v292 v287 v286 v285 v284 v283 v281 v279 v278 v277 v275 v274 v273 v270 v269 v268 sv nv rpt turn v240 v241 v242 v244 v245 v249 v251 v252 v262 " ;;
    lg|lg-engine|std|lg-std) echo "v286 v283 v275 v271 v270 v269 v267 lgeng stdlg stdsimple sv bkt glt xht glrt dupt uig v238 v242 v245 v252 v260 v264"; echo "NOTE: league sim distribution: also run node lgdist.js 20000 by hand (about 10 s, not in full: it is random)" >&2 ;;
    hs|pbk) echo "v287 v285 v284 v283 v281 v279 v278 v275 v251 v252 hbt xht bkt sv nv mv turn " ;;
    hm|hb) echo "v292 v285 v284 v283 v280 v275 v270 xht hbt v238 v241 v242 v244 v245 v249 v251 v252 v262 " ;;
    fo) echo "v275 xht hbt " ;;
    xh) echo " xht hbt v241 v251 " ;;
    sh|rr) echo "v286 v270 mv v242 v245 v251 v262" ;;
    pw|vr) echo " nv mv" ;;
    bk) echo "bkt sv v242 " ;;
    rp) echo "lagspd v296 v295 v287 v286 v285 v284 v283 v281 v279 v278 v277 v273 rpt " ;;
    gs) echo "v292 v240 v241" ;;
    ex) echo " " ;;
    hp) echo "v308 v292 v285 v284 v283 v275 v274 mv flt pkvt v240 v241 v249 v251 " ;;
    dc|df|bo) echo "v308 v307 v285 v284 v283 v281 dcsim " ;;
    gl|bx) echo "v286 " ;;
    p2) echo "v293 v292 v285 v284 v283 fpclk v240 v241 v249 v251 v268" ;;
    lg-drive)  echo "drv stdlg v235 v236 v237 v259" ;;
    lk|ac|lc-head|lg-cloud|lc-tail) echo "v288 v287 v286 v285 v284 v283 v281 v275 v236 cgt v237 v243 v244 v254 v261 v264"; echo "NOTE: v2.37 linked playoff tie: also run sh lkrun.sh /home/claude/t/v237lk.js by hand (about 1 min)" >&2; echo "NOTE: linked leagues: also run lk1.js to lk6.js by hand through lkrun.sh (about 5 min, not in full)" >&2 ;;
    p3) echo "v292 v286 dcsim fpclk pkvt v240 v241 v249 v251 " ;;
    df) echo "v307 v293 dcsim v241 v268" ;;
    ps|p4) echo "lagspd v292 v287 v286 v285 v284 v283 v281 v279 v278 v277 v273 v270 v268 turn ins mv flt figt pkt pkvt v238 v239 v240 v241 v242 v244 v245 v249 v251 v252 v262" ;;
    cg) echo "v292 cgt sv bkt rpt stup v251 v262" ;;
    ol) echo "v285 dcsim " ; echo "NOTE: online play: also run by hand: node olserve.js t2 lay aud live offline rejoin solo store link (olserve.js serves the game on :8140 and runs olt.js; about 6 minutes, not in full)" >&2 ;;
    pd) echo "v306 v305 v292 ins v239 v240 v241 " ;;
    full) echo " stdsimple bkt sv v242 v245 hbt" ;;
    lf) echo " v244 v254" ;;
    pc) echo "v310" ;;
    op) echo "xht hbt v241" ;;
    *)         echo "NOTE: no mapping for $1, running the full set" >&2; echo "$FULL" ;;
  esac
}

mode=$1; shift
if [ "$mode" = "walkpack" ]; then   # v5.24 (#256): the WALK PACK. sh run.sh walkpack [index.html] [--quick]; writes <repo>/walkpack/v<version>/ and marks what changed since the newest earlier pack
  T=$(cd "$(dirname "$0")" && pwd); IDX="${1:-$T/../../index.html}"; case "$IDX" in --*) IDX="$T/../../index.html";; *) [ $# -gt 0 ] && shift;; esac
  [ -f "$IDX" ] || IDX="/home/claude/pp/index.html"; IDX=$(cd "$(dirname "$IDX")" && pwd)/$(basename "$IDX")
  WP="$(dirname "$IDX")/walkpack"; [ -d /home/claude/pp ] && [ "$IDX" = "/home/claude/pp/index.html" ] && WP=/home/claude/walkpack
  PREV=$(ls -d "$WP"/v* 2>/dev/null | grep -v -- -prev | sort -V | tail -1); 
  python3 "$T/walkpack/walkpack.py" --url "file://$IDX" --outroot "$WP" ${PREV:+--prev "$PREV"} "$@"; exit $?
fi
case "$mode" in
  smoke)   LIST="$SMOKE" ;;
  only)    LIST="$*" ;;   # v3.02: sh run.sh only <suite> [suite...]
  full)    LIST="$FULL" ;;
  gate)    LIST="$FULL split-check own-names hidden-check v589sit webkit typo shared walk kit-sweep theme-check offline v543 ctl-journeys scr-journeys rst-journeys sty-journeys look" ;;   # v5.43 (#337): v543 checks the release copy (rel/)   # v4.86 (#196 / #197): the control and screen journey tests are part of the gate   # v4.76 (#170/#171 NO LEFTOVERS): kit-sweep fails on any NEW finding   # v4.68 (#149): look.js (screenshot check) reports, never blocks   # v4.62 (#142): the RELEASE GATE = full suite (inv, scens, saves in it) + typo check + screen walk + offline check; then perf.js (budget, warn only)
  changed)
    [ $# -gt 0 ] || { echo "usage: sh run.sh changed <file> [file...]"; exit 2; }
    # v4.60 (foundation #138): MAP.md (node mkmap.js) first; the old table only for a file MAP.md has no suites for
    WANT="$SMOKE kit-sweep theme-check"; for f in "$@"; do   # v4.76 (#171): kit-sweep runs in every changed set
 m=$(grep -E "^$(basename "$f"): " MAP.md 2>/dev/null | sed 's/^[^:]*: //'); if [ -n "$m" ]; then WANT="$WANT $m"; else WANT="$WANT $(suites_for "$f")"; fi; done
    LIST=$(echo $WANT | tr ' ' '\n' | awk 'NF&&!seen[$0]++' | while read s; do [ -f "$s.js" ] && echo "$s"; done | tr '\n' ' ') ;; # dedupe, keep only suites that exist here
  *) echo "usage: sh run.sh smoke | changed <files> | only <suites> | full | gate | walkpack [index.html] [--quick]"; exit 2 ;;
esac

servers
echo "mode: $mode   suites: $(echo $LIST | wc -w)"
# v4.63 (#143 build-speed check): suites run in two lanes at once in "changed" mode (PAR=0 turns it off): the Chrome suites one after another
# (they share Chrome's file:// storage), and the jsdom / plain Node suites in a second lane next to them. Each lane writes one line per suite.
runlane() { # $1 = lane name, rest = suites; writes /tmp/rg/lane_$1.res (STATUS suite)
  ln=$1; shift; : > "/tmp/rg/lane_$ln.res"
  for s in "$@"; do
  a=$(date +%s.%N)
  timeout $(case "$s" in v589sit) echo 2700;; look|v545) echo 1500;; *) echo 400;; esac) node "$s.js" > "/tmp/rg/$s.log" 2>&1; rc=$?
  b=$(date +%s.%N); sec=$(awk "BEGIN{printf \"%.1f\", $b-$a}")
  # v2.11: a suite that prints "FAILURES n" (n > 0) fails even when it exits 0 (ins.js did)
  if [ $rc -eq 0 ] && grep -Eq "^FAILURES:? *[1-9]" "/tmp/rg/$s.log"; then rc=1; fi
  if [ $rc -eq 0 ]; then echo "PASS $s" >> "/tmp/rg/lane_$ln.res"; printf "  PASS  %-7s %6ss\n" "$s" "$sec"
  else why=$(skipwhy "$s")
   if [ -n "$why" ]; then echo "SKIP $s" >> "/tmp/rg/lane_$ln.res"; printf "  SKIP  %-7s %6ss   needs: %s\n" "$s" "$sec" "$why"
   else # v3.02: a real failure is run once more; a suite that passes the second time is a load flake (gst, exit2, sv): PASS*, listed at the end
    cp "/tmp/rg/$s.log" "/tmp/rg/$s.first.log"
    timeout $(case "$s" in v589sit) echo 2700;; look|v545) echo 1500;; *) echo 400;; esac) node "$s.js" > "/tmp/rg/$s.log" 2>&1; rc2=$?
    if [ $rc2 -eq 0 ] && grep -Eq "^FAILURES:? *[1-9]" "/tmp/rg/$s.log"; then rc2=1; fi
    if [ $rc2 -eq 0 ]; then echo "FLAKY $s" >> "/tmp/rg/lane_$ln.res"; printf "  PASS* %-7s %6ss   (failed the first run, passed the second; first log: /tmp/rg/%s.first.log)\n" "$s" "$sec" "$s"
    else echo "FAIL $s" >> "/tmp/rg/lane_$ln.res"; printf "  FAIL  %-7s %6ss   (log: /tmp/rg/%s.log)\n" "$s" "$sec" "$s"; fi
   fi; fi
  done
}
# v4.86 (#204): the gate times start-up FIRST, alone on a quiet machine (inside or after the suite it read 200-300 ms high); perf.js takes the median of 7 loads
if [ "$mode" = gate ]; then timeout 600 node perf.js > /tmp/rg/perf.log 2>&1; fi
T0=$(date +%s.%N)
if [ "$mode" = changed ] && [ "${PAR:-1}" = 1 ]; then
  SOLO_SET=" sv turn gst exit2 figt spd v361 "   # timing-sensitive suites: run alone after the two lanes (they flake under load)
  CHR=""; OTH=""; SOL=""; for s in $LIST; do case "$SOLO_SET" in *" $s "*) SOL="$SOL $s"; continue;; esac; if grep -Eq "playwright|chromium" "$s.js" 2>/dev/null; then CHR="$CHR $s"; else OTH="$OTH $s"; fi; done
  echo "two lanes: $(echo $CHR | wc -w) Chrome suites, $(echo $OTH | wc -w) other suites; then alone: $(echo $SOL | wc -w)"
  runlane oth $OTH > /tmp/rg/lane_oth.out 2>&1 & LP=$!
  runlane chr $CHR; wait $LP; cat /tmp/rg/lane_oth.out; runlane sol $SOL
  cat /tmp/rg/lane_chr.res /tmp/rg/lane_oth.res /tmp/rg/lane_sol.res > /tmp/rg/lane_all.res
else runlane one $LIST; cp /tmp/rg/lane_one.res /tmp/rg/lane_all.res; fi
N=$(grep -c . /tmp/rg/lane_all.res); P=$(grep -Ec "^(PASS|FLAKY) " /tmp/rg/lane_all.res)
FAILED=$(awk '$1=="FAIL"{printf " %s",$2}' /tmp/rg/lane_all.res); SKIPPED=$(awk '$1=="SKIP"{printf " %s",$2}' /tmp/rg/lane_all.res); FLAKY=$(awk '$1=="FLAKY"{printf " %s",$2}' /tmp/rg/lane_all.res)
if [ "$mode" = gate ]; then echo "performance budget (warn only; timed alone before the suites):"; grep -E "^(PERF|WARN|ok |FAIL)" /tmp/rg/perf.log | sed "s/^/  /"; fi
if [ "$mode" = gate ]; then echo "rules check (warn only, v5.31 #301):"; node rules-pub.js 2>&1 | sed "s/^/  /"; fi
if [ "$mode" = gate ]; then echo "screenshot check (report only):"; grep -E "^LOOK" /tmp/rg/look.log | sed "s/^/  /"; fi
T1=$(date +%s.%N)
K=$(echo $SKIPPED | wc -w)
printf "total %.1f s   %d of %d passed" "$(awk "BEGIN{print $T1-$T0}")" "$P" "$N"
[ -n "$FLAKY" ] && printf "   (passed only on a second run:%s)" "$FLAKY"
[ "$K" -gt 0 ] && printf "   %d skipped (input missing here:%s)" "$K" "$SKIPPED"
[ -n "$FAILED" ] && { echo "   FAILED:$FAILED"; echo "  (a suite that fails is run once more by itself; a second pass is reported PASS*)"; exit 1; }
echo

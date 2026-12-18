#!/bin/sh
# v5.26 (#291): start local Firebase emulators (Firestore 8085, Auth 9199) for the signed-in walk: sh emu.sh <rules file> [stop]
# Needs Java 21+, and firebase-tools 13 (npm i firebase-tools@13; newer versions need Java 25). The Firestore emulator jar must already be in
# ~/.cache/firebase/emulators/ (cloud-firestore-emulator-v1.19.8.jar; a sandbox that can't download it copies it from a PC's same folder).
# Rules: firestore.rules.friends-candidate (the rules file with friends, invites and rooms). Nothing here touches the real project.
set -e
if [ "$2" = stop ] || [ "$1" = stop ]; then pkill -f "emulators:start" || true; echo "emulators stopped"; exit 0; fi
R=${1:?usage: sh emu.sh <rules file> | sh emu.sh stop}
D=$(mktemp -d /tmp/ppemu.XXXX)
cp "$R" "$D/firestore.rules"
cat > "$D/firebase.json" <<J
{"firestore":{"rules":"firestore.rules"},"emulators":{"firestore":{"host":"127.0.0.1","port":8085},"auth":{"host":"127.0.0.1","port":9199},"ui":{"enabled":false},"singleProjectMode":true}}
J
FB=${FIREBASE:-firebase}
command -v "$FB" >/dev/null 2>&1 || FB="npx -y firebase-tools@13"
(cd "$D" && setsid nohup $FB emulators:start --only firestore,auth --project pixel-pigskin > "$D/emu.log" 2>&1 < /dev/null &)
for i in $(seq 1 60); do grep -q "All emulators ready" "$D/emu.log" 2>/dev/null && { echo "emulators ready (log $D/emu.log): use --emu 8085:9199"; exit 0; }; sleep 1; done
echo "emulators did not start; see $D/emu.log"; tail -5 "$D/emu.log"; exit 1

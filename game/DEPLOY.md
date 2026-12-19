# Pixel Pigskin: Firestore rules (v5.31, bulletin #301)

ONE rules file. Nothing else in this folder is a rules text.

- `firestore.rules`: the rules. A rules change edits this file AND `rules.test.mjs` in the same job, and its update note says "owner to publish".
- `firestore.rules.published`: a copy of what the owner last published. Build copies `firestore.rules` over it in the job that hears "published".
  The release gate (src/tests/rules-pub.js) warns while the two differ.
- `rules.test.mjs`: every rules check, one describe block per area, run on the Firestore emulator.
- `run-rules-test.cmd`: double-click on the PC; writes `rules-test-out.txt` (0 = all passed).
- In Build's workspace: `npx -y firebase-tools@13 emulators:exec --only firestore --project demo-pixel-pigskin "node --test rules.test.mjs"`.

## Publish (the owner, PowerShell)
    cd D:\Pigskin; npx -y firebase-tools deploy --only firestore:rules

(Never a bare `firebase deploy`: that would also try hosting and anything else in firebase.json.)
Then tell the Build chat "published", so firestore.rules.published is brought up to date.

`hq-emulator.test.mjs` (HQ's cloud layer) and `src/tests/lk/lk-emulator.test.mjs` (the game's linked-league side) also read `firestore.rules`.

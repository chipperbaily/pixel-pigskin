# Pixel Pigskin cloud save test: how to run it

Files: `cloud-test.html` (the test page), `firestore.rules`, `rules.test.mjs` (rules tests),
`firebase.json`, `.firebaserc`, `package.json`. Nothing here touches the game.

## 0. One-time console setup (project: pixel-pigskin)
1. Firebase console > Build > Firestore Database > Create database (production mode; the rules below replace the defaults).
2. Build > Authentication > Get started > Sign-in method > turn ON **Anonymous**.
3. Authentication > Settings > Authorized domains: `localhost` is already there. When you later host the page
   (for example chipperbaily.github.io) add that domain too.

## 1. Run the rules tests FIRST (needs Node 18+, Java, and the Firebase CLI from npm)
    cd <this folder>
    npm install
    npm test
`npm test` starts the Firestore emulator, loads `firestore.rules`, runs every check (a to g plus extras) and prints
pass/fail. **Deploy only if every test passes.** If the CLI complains about the Java version, install the one it asks for
(recent firebase-tools wants a current JDK, 21 or newer).

## 2. Deploy the rules
Either:
    npx firebase login
    npx firebase deploy --only firestore:rules --project pixel-pigskin
or paste the whole of `firestore.rules` into Firebase console > Firestore Database > Rules tab > Publish.

## 3. Open the test page from a local server
ES modules do not load from `file://`, so serve the folder:
    python3 -m http.server 8000
then open http://localhost:8000/cloud-test.html
(The web config is already pasted into FIREBASE_CONFIG at the top of the file.)
Order: wait for "Signed in anonymously" > paste a real PPSAVE1 code and CREATE > copy the code > RESTORE it (try a wrong
code too) > UPDATE > TEST A RACE > RUN CHECKS. Every line of RUN CHECKS must say PASS.

## 4. Optional: run the page against the local emulators instead of the cloud
    npm run emulators          (second terminal)
then open http://localhost:8000/cloud-test.html?emulator

## Cleaning up
Clients cannot delete (by design). RUN CHECKS and TEST A RACE each leave one document with flag `rules-check`;
the page lists their codes. Delete them in Firebase console > Firestore > leagues. The same place is where you delete an old
league record after a code is reissued.

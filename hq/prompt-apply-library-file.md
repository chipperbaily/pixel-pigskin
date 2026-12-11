# Prompt for the Build chat: applying a library file from the admin LIBRARY tab

The owner can now edit the standard offense library on pigskin-admin.html (LIBRARY tab) and save a file, pixel-pigskin-library.js. The page writes nothing to the game or the cloud.

When the owner gives you that file:
1. Open it. It is `const NFLC=[ mkPlay('NAME',[entries]), ... ];` with a comment on top listing ADDED / REMOVED / CHANGED / ORDER CHANGED against the library the page started from (the game's 35 plays).
2. Replace the NFLC block in src\pd.js with it, byte for byte. Check that mkPlay and the route types in the file exist in pd.js (entry = 'type' or ['type',depth,flip] or 'block').
3. Raise libv. Say in one line how the phone should treat players' existing books: (a) add new library plays by name only (what fixPlays does now); (b) also pick up CHANGED plays for books that still have the old unedited copy; (c) leave existing books alone. Guess one, say it, move on. Removed plays are not deleted from books.
4. NFLC also feeds the computer's RANDOM call, so a changed library changes what the CPU can pick. Re-run the light play-call test.
5. Do not edit the game's library from anywhere but pd.js. HQ stays look only.

// Runs rules.test.mjs (the old suite plus the linked-league tests) against the CANDIDATE rules text.
// npm run test:linked
process.env.RULES_FILE = 'firestore.rules.linked-candidate';
await import('./rules.test.mjs');

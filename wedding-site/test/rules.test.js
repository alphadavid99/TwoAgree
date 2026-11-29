// Firestore rules tests. Run with `npm test` (starts the Firestore emulator).
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const { initializeTestEnvironment, assertSucceeds, assertFails } = require("@firebase/rules-unit-testing");

let env;
before(async () => {
  env = await initializeTestEnvironment({
    projectId: "demo-wedding",
    firestore: { rules: fs.readFileSync(path.join(__dirname, "../firestore.rules"), "utf8") },
  });
});
after(() => env.cleanup());
beforeEach(() => env.clearFirestore());

const visitor = () => env.authenticatedContext("anon-1", { firebase: { sign_in_provider: "anonymous" } }).firestore();
const stranger = () => env.unauthenticatedContext().firestore();

test("no token: reads and writes nothing", async () => {
  const db = stranger();
  await assertFails(db.doc("picks/dave").get());
  await assertFails(db.collection("picks").get());
  await assertFails(db.doc("picks/dave").set({ c: { a: "yes" } }, { merge: true }));
  await assertFails(db.collection("items").get());
  await assertFails(db.doc("items/x").set({ title: "x" }));
});

test("signed-in visitor: reads and writes both people's picks and items", async () => {
  const db = visitor();
  await assertSucceeds(db.doc("picks/dave").set({ c: { a: "yes" }, at: "t" }, { merge: true }));
  await assertSucceeds(db.doc("picks/marilou").set({ n: { a: "note" }, at: "t" }, { merge: true }));
  await assertSucceeds(db.doc("picks/dave").set({ c: { b: "no" } }, { merge: true }));
  await assertSucceeds(db.collection("picks").get());
  await assertSucceeds(db.doc("items/x").set({ title: "x", group: "g", by: "dave", custom: true, at: "t" }));
  await assertSucceeds(db.collection("items").get());
  await assertSucceeds(db.doc("items/x").delete());
});

test("nobody: writes another picks doc, deletes picks, or touches anything else", async () => {
  const db = visitor();
  await db.doc("picks/dave").set({ c: { a: "yes" } });
  await assertFails(db.doc("picks/someone").set({ c: { a: "yes" } }));
  await assertFails(db.doc("picks/dave").delete());
  await assertFails(db.doc("_pinAttempts/_all").get());
  await assertFails(db.doc("_pinAttempts/anon-1").set({ count: 0 }));
  await assertFails(db.doc("other/thing").set({ a: 1 }));
  await assertFails(db.doc("other/thing").get());
});

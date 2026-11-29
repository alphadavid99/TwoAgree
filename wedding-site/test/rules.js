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

const anyone = () => env.unauthenticatedContext().firestore();

test("anyone with the link reads and writes both people's picks and items", async () => {
  const db = anyone();
  await assertSucceeds(db.doc("picks/dave").set({ c: { a: "yes" }, at: "t" }, { merge: true }));
  await assertSucceeds(db.doc("picks/marilou").set({ n: { a: "note" }, at: "t" }, { merge: true }));
  await assertSucceeds(db.doc("picks/dave").set({ c: { b: "no" } }, { merge: true }));
  await assertSucceeds(db.collection("picks").get());
  await assertSucceeds(db.doc("items/x").set({ title: "x", group: "g", by: "dave", custom: true, at: "t" }));
  await assertSucceeds(db.collection("items").get());
  await assertSucceeds(db.doc("items/x").delete());
});

test("picks: no other person, no deleting, no stray fields", async () => {
  const db = anyone();
  await db.doc("picks/dave").set({ c: { a: "yes" } });
  await assertFails(db.doc("picks/someone").set({ c: { a: "yes" } }));
  await assertFails(db.doc("picks/dave").delete());
  await assertFails(db.doc("picks/dave").set({ junk: "x" }, { merge: true }));
});

test("items: only the list's own shape", async () => {
  const db = anyone();
  await assertFails(db.doc("items/x").set({ title: "x", blob: "y" }));
  await assertFails(db.doc("items/x").set({ title: "x".repeat(201) }));
  await assertFails(db.doc("items/x").set({ title: 5 }));
});

test("everything else is closed", async () => {
  const db = anyone();
  await assertFails(db.doc("other/thing").set({ a: 1 }));
  await assertFails(db.doc("other/thing").get());
  await assertFails(db.doc("users/abc").get());
  await assertFails(db.doc("picks/dave/sub/x").set({ a: 1 }));
});

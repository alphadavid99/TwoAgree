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

test("photos: small inline images only", async () => {
  const db = anyone();
  const img = "data:image/jpeg;base64," + "QUJD".repeat(1000);
  await assertSucceeds(db.doc("photos/proposal").set({ data: img, by: "dave", at: "t" }));
  await assertSucceeds(db.doc("photos/proposal").get());
  await assertSucceeds(db.doc("photos/proposal").delete());
  await assertFails(db.doc("photos/p").set({ data: "https://example.com/x.jpg" }));
  await assertFails(db.doc("photos/p").set({ data: "data:text/html;base64,QUJD" }));
  await assertFails(db.doc("photos/p").set({ data: img, extra: 1 }));
  await assertFails(db.doc("photos/p").set({ data: "data:image/jpeg;base64," + "A".repeat(900001) }));
});

test("everything else is closed", async () => {
  const db = anyone();
  await assertFails(db.doc("other/thing").set({ a: 1 }));
  await assertFails(db.doc("other/thing").get());
  await assertFails(db.doc("users/abc").get());
  await assertFails(db.doc("picks/dave/sub/x").set({ a: 1 }));
});

test("planner: to-dos, costs, guests, timeline and settings accept their own shape", async () => {
  const db = anyone();
  await assertSucceeds(db.doc("tasks/w-photographer").set({ done: true, at: "t" }, { merge: true }));
  await assertSucceeds(db.doc("tasks/w-photographer").set({ who: "dave", due: "2027-01-10", note: "n", gone: false }, { merge: true }));
  await assertSucceeds(db.doc("tasks/abc").set({ title: "Call the florist", custom: true, done: false, due: "", who: "both", note: "", by: "marilou", at: "t" }));
  await assertSucceeds(db.doc("tasks/abc").delete());
  await assertSucceeds(db.doc("costs/c1").set({ title: "Photographer", cat: "photo", status: "booked", est: 2000, cost: 2200, paid: 500, due: "2027-02-01", contact: "", note: "", at: "t" }));
  await assertSucceeds(db.doc("guests/g1").set({ name: "Ana", side: "marilou", rsvp: "yes", plus: true, kid: false, stay: "villa", diet: "vegetarian", note: "", at: "t" }));
  await assertSucceeds(db.doc("timeline/s1").set({ day: "2027-04-17", time: "16:00", what: "Ceremony", where: "Garden", who: "", note: "", at: "t" }));
  await assertSucceeds(db.doc("plan/settings").set({ budget: 25000, cur: "EUR", at: "t" }, { merge: true }));
  await assertSucceeds(db.collection("guests").get());
  await assertSucceeds(db.doc("guests/g1").delete());
});

test("planner: rejects stray fields, wrong types and oversize text", async () => {
  const db = anyone();
  await assertFails(db.doc("tasks/x").set({ title: "x", email: "a@b.c" }));
  await assertFails(db.doc("tasks/x").set({ done: "yes" }));
  await assertFails(db.doc("tasks/x").set({ title: "x".repeat(201) }));
  await assertFails(db.doc("costs/x").set({ title: "x", est: -5 }));
  await assertFails(db.doc("costs/x").set({ title: "x", est: "500" }));
  await assertFails(db.doc("guests/x").set({ name: "x", phone: "0123" }));
  await assertFails(db.doc("guests/x").set({ name: "x".repeat(121) }));
  await assertFails(db.doc("timeline/x").set({ what: "x", time: "16:00:00" }));
  await assertFails(db.doc("plan/other").set({ budget: 1 }));
  await assertFails(db.doc("plan/settings").set({ budget: 1, colour: "blue" }));
  await assertFails(db.doc("plan/settings").delete());
});

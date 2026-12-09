// Firestore rules tests. Run with `npm test` (starts the Firestore emulator).
const { test, before, after, beforeEach } = require("node:test");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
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
const sha = s => crypto.createHash("sha256").update(s).digest("hex");
// h^n(seed), the way the Planner works it out
const chain = (seed, n) => { let v = seed; for (let i = 0; i < n; i++) v = sha(v); return v; };

const KEY = "k7m2x-9qp4r-tz8wd-3hc6v", WRONG = "aaaaa-bbbbb-ccccc-ddddd";
async function lock(db) { await db.doc("lock/main").set({ h: sha(KEY), at: "t" }); }
const v = (k, p) => "vault/" + k + "/" + p;

test("the lock: made once, never changed, readable", async () => {
  const db = anyone();
  await assertFails(db.doc("lock/main").set({ h: "not-a-hash" }));
  await assertSucceeds(db.doc("lock/main").set({ h: sha(KEY), at: "t" }));
  await assertSucceeds(db.doc("lock/main").get());
  await assertFails(db.doc("lock/main").set({ h: sha(WRONG), at: "t" }));
  await assertFails(db.doc("lock/main").delete());
  await assertFails(db.doc("lock/other").set({ h: sha(WRONG) }));
});

test("the vault opens with the key only", async () => {
  const db = anyone();
  await assertFails(db.doc(v(KEY, "tasks/a")).set({ title: "x", at: "t" }));       // no lock yet
  await lock(db);
  await assertSucceeds(db.doc(v(KEY, "tasks/a")).set({ title: "x", at: "t", by: "dave" }));
  await assertSucceeds(db.collection(v(KEY, "tasks")).get());
  await assertFails(db.collection(v(WRONG, "tasks")).get());
  await assertFails(db.doc(v(WRONG, "tasks/a")).set({ title: "x" }));
  await assertSucceeds(db.doc(v(KEY, "picks/dave")).set({ c: { a: "yes" }, at: "t" }, { merge: true }));
  await assertFails(db.doc(v(KEY, "picks/someone")).set({ c: {} }));
  await assertFails(db.doc(v(KEY, "picks/dave")).delete());
  await assertSucceeds(db.doc(v(KEY, "items/x")).set({ title: "x", group: "g", by: "dave", custom: true, at: "t" }));
  await assertSucceeds(db.doc(v(KEY, "plan/settings")).set({ budget: 1000, cur: "EUR", at: "t", by: "dave" }));
  await assertFails(db.doc(v(KEY, "plan/other")).set({ budget: 1 }));
  await assertSucceeds(db.doc(v(KEY, "guests/g")).set({ name: "Tom", side: "dave", rsvp: "yes", hh: "abcdefghij", days: "fri,sat", at: "t", by: "" }));
  await assertSucceeds(db.doc(v(KEY, "households/abcdefghij")).set({ names: ["Tom", "Anna"], gids: { Tom: "g" }, stay: "villa", side: "dave", open: false, at: "t", by: "dave" }));
  await assertFails(db.doc(v(KEY, "households/abcdefghij")).set({ names: ["a"], junk: 1 }));
  await assertFails(db.doc(v(KEY, "secrets/x")).set({ a: 1 }));
});

test("planner shapes: stray fields, wrong types and oversize text are refused", async () => {
  const db = anyone(); await lock(db);
  await assertFails(db.doc(v(KEY, "tasks/a")).set({ title: "x", junk: 1 }));
  await assertFails(db.doc(v(KEY, "tasks/a")).set({ title: "x".repeat(201) }));
  await assertFails(db.doc(v(KEY, "costs/a")).set({ title: "x", est: -1 }));
  await assertFails(db.doc(v(KEY, "guests/a")).set({ name: "x", plus: "yes" }));
  await assertFails(db.doc(v(KEY, "timeline/a")).set({ what: "x", time: "123456" }));
});

const INV = "inv/k7m2x9qpab";
function invite(n = 50, extra = {}) { return Object.assign({ names: ["Tom", "Anna"], stay: "villa", open: false, n, nx: chain("seed", n), at: "t" }, extra); }

test("invitations: read by link, never listed; changed by the Planner with its proof", async () => {
  const db = anyone();
  await assertFails(db.doc("inv/short").set(invite()));
  await assertFails(db.doc(INV).set(invite(50, { rsvp: {} })));
  await assertFails(db.doc(INV).set(invite(50, { stay: "castle" })));
  await assertFails(db.doc(INV).set(invite(50, { place: "castle" })));
  await assertSucceeds(db.doc(INV).set(invite(50, { place: "v2" })));
  await assertSucceeds(db.doc(INV).get());
  await assertFails(db.collection("inv").get());
  // the Planner reveals the value before nx
  await assertSucceeds(db.doc(INV).set(invite(49, { names: ["Tom"], stay: "hotel" })));
  // replaying an old value, or skipping, fails
  await assertFails(db.doc(INV).set(invite(49, { names: ["Eve"] })));
  await assertFails(db.doc(INV).set(invite(47, { names: ["Eve"] })));
  await assertFails(db.doc(INV).update({ names: ["Eve"] }));
  await assertFails(db.doc(INV).update({ stay: "hotel", n: 48, nx: "0".repeat(64) }));
  await assertFails(db.doc(INV).delete());
});

test("invitations: a guest may send and change their reply, and nothing else", async () => {
  const db = anyone();
  await db.doc(INV).set(invite());
  const reply = { att: { Tom: "yes", Anna: "no" }, days: { fri: true, sat: true, sun: false }, stay: "villa",
    food: { Tom: "Vegetarian" }, fun: { dancer: 1 }, song: "September", msg: "See you there", lang: "en", at: "2026-12-04T12:00:00Z" };
  await assertSucceeds(db.doc(INV).update({ rsvp: reply }));
  await assertSucceeds(db.doc(INV).update({ rsvp: Object.assign({}, reply, { msg: "Changed" }) }));
  await assertFails(db.doc(INV).update({ rsvp: reply, stay: "hotel" }));
  await assertFails(db.doc(INV).update({ rsvp: Object.assign({}, reply, { junk: 1 }) }));
  await assertFails(db.doc(INV).update({ rsvp: Object.assign({}, reply, { msg: "x".repeat(1501) }) }));
  await assertFails(db.doc(INV).update({ rsvp: "yes" }));
  // a withdrawn invitation takes no more replies
  await assertSucceeds(db.doc(INV).set(invite(49, { gone: true, rsvp: reply })));
  await assertFails(db.doc(INV).update({ rsvp: reply }));
});

const img = "data:image/jpeg;base64," + "QUJD".repeat(1000);
test("photos: anyone reads; only the Planner's proof changes them", async () => {
  const db = anyone();
  await assertSucceeds(db.doc("photos/proposal").set({ data: img, n: 20, nx: chain("p", 20), at: "t", by: "dave" }));
  await assertSucceeds(db.doc("photos/proposal").get());
  await assertFails(db.doc("photos/proposal").set({ data: img, n: 19, nx: chain("x", 19) }));
  await assertSucceeds(db.doc("photos/proposal").set({ data: img, n: 19, nx: chain("p", 19), at: "t", by: "dave" }));
  await assertFails(db.doc("photos/proposal").delete());
  await assertFails(db.doc("photos/p").set({ data: "https://example.com/x.jpg", n: 1, nx: chain("p", 1) }));
  await assertFails(db.doc("photos/p").set({ data: "data:image/jpeg;base64," + "A".repeat(900001), n: 1, nx: chain("p", 1) }));
  await assertFails(db.doc("photos/p").set({ data: img }));
});

test("photos with no proof cannot be changed", async () => {
  await env.withSecurityRulesDisabled(c => c.firestore().doc("photos/dave-young").set({ data: img, at: "t", by: "dave" }));
  await assertFails(anyone().doc("photos/dave-young").set({ data: img, n: 30, nx: chain("d", 30), at: "t", by: "dave" }));
});

test("slides: anyone reads; only the Planner adds or removes them", async () => {
  const db = anyone();
  await assertSucceeds(db.doc("slides/s1").set({ data: img, n: 9, nx: chain("s", 9), at: "t", by: "dave" }));
  await assertSucceeds(db.collection("slides").get());
  await assertFails(db.doc("slides/s1").set({ data: img, n: 8, nx: chain("x", 8), at: "t" }));
  await assertFails(db.doc("slides/s1").update({ gone: true }));
  await assertFails(db.doc("slides/s1").delete());
  await assertFails(db.doc("slides/s1").set({ gone: true, data: img, n: 8, nx: chain("s", 8) }));
  await assertSucceeds(db.doc("slides/s1").set({ gone: true, n: 8, nx: chain("s", 8), at: "t", by: "dave" }));
  await assertFails(db.doc("slides/s2").set({ data: "https://x/y.jpg", n: 3, nx: chain("s", 3) }));
});

test("updates: one document anyone reads, only the Planner's proof writes; a guest may mark them read", async () => {
  const db = anyone(), item = { id: "n1", en: "Shuttle at 3pm", to: "all", at: "2026-12-06T10:00:00Z" };
  await assertFails(db.doc("news/other").set({ items: [item], n: 9, nx: chain("nw", 9) }));
  await assertFails(db.doc("news/main").set({ items: "x", n: 9, nx: chain("nw", 9) }));
  await assertSucceeds(db.doc("news/main").set({ items: [item], n: 9, nx: chain("nw", 9), at: "t", by: "dave" }));
  await assertSucceeds(db.doc("news/main").get());
  await assertFails(db.collection("news").get());
  await assertFails(db.doc("news/main").set({ items: [], n: 8, nx: chain("x", 8) }));
  await assertFails(db.doc("news/main").update({ items: [] }));
  await assertSucceeds(db.doc("news/main").set({ items: [], n: 8, nx: chain("nw", 8), at: "t" }));
  await assertFails(db.doc("news/main").set({ items: [], venue: "x", n: 7, nx: chain("nw", 7) }));
  await assertSucceeds(db.doc("news/main").set({ items: [], venue: { park: { en: "On the lane" } }, n: 7, nx: chain("nw", 7), at: "t" }));
  await assertFails(db.doc("news/main").delete());
  // the guest's side: when they last read, kept on their invitation
  await db.doc(INV).set(invite());
  await assertSucceeds(db.doc(INV).update({ seen: "2026-12-06T11:00:00Z" }));
  await assertFails(db.doc(INV).update({ seen: "x".repeat(41) }));
  await assertFails(db.doc(INV).update({ seen: 5 }));
  await assertFails(db.doc(INV).update({ seen: "t", names: ["Eve"] }));
  // the Planner's change keeps it
  await assertSucceeds(db.doc(INV).set(invite(49, { seen: "2026-12-06T11:00:00Z" })));
  await assertSucceeds(db.doc(INV).set(invite(48, { gone: true, seen: "t" })));
  await assertFails(db.doc(INV).update({ seen: "later" }));
});

test("media: anyone reads; only the Planner's proof writes the slot and its parts", async () => {
  const db = anyone();
  await assertSucceeds(db.doc("media/fun-cash").set({ type: "image/gif", parts: 2, size: 1200000, n: 9, nx: chain("m", 9), at: "t", by: "dave" }));
  await assertSucceeds(db.doc("media/fun-cash/p/0").set({ data: "R0lGODlh".repeat(1000), n: 9, nx: chain("p0", 9) }));
  await assertSucceeds(db.doc("media/fun-cash/p/0").get());
  await assertSucceeds(db.doc("media/fun-cash").get());
  await assertFails(db.doc("media/fun-cash/p/0").set({ data: "R0lG", n: 8, nx: chain("x", 8) }));
  await assertSucceeds(db.doc("media/fun-cash/p/0").set({ data: "R0lG", n: 8, nx: chain("p0", 8) }));
  await assertFails(db.doc("media/fun-cash").set({ type: "image/gif", parts: 0, size: 0, n: 8, nx: chain("x", 8) }));
  await assertSucceeds(db.doc("media/fun-cash").set({ type: "image/gif", parts: 0, size: 0, n: 8, nx: chain("m", 8) }));
  await assertFails(db.doc("media/fun-cash").delete());
  await assertFails(db.doc("media/x").set({ type: "text/html", parts: 1, size: 9, n: 3, nx: chain("x", 3) }));
  await assertFails(db.doc("media/x").set({ type: "video/mp4", parts: 21, size: 9, n: 3, nx: chain("x", 3) }));
  await assertFails(db.doc("media/x/p/0").set({ data: "<script>", n: 3, nx: chain("x", 3) }));
  await assertFails(db.doc("media/x/p/0").set({ data: "A".repeat(900001), n: 3, nx: chain("x", 3) }));
});

test("the old planner data is closed", async () => {
  await env.withSecurityRulesDisabled(c => c.firestore().doc("tasks/a").set({ title: "x" }));
  const db = anyone();
  await assertFails(db.collection("tasks").get());
  await assertFails(db.doc("tasks/a").delete());
  await assertFails(db.collection("vault").get());
  await assertFails(db.doc("anything/else").set({ a: 1 }));
});

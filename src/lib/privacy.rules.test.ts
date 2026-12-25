// "Your answers stay private until you've both finished a part" — proven
// end to end against the RTDB emulator (design refresh, recommendation 5).
//
// Two partners and an outsider. Clients go through database.rules.json exactly
// as the app does; publishing runs the REAL publishPart Cloud Function code
// (functions/src/index.ts) with the admin SDK pointed at the same emulator, so
// what's proven is the code that ships, not a re-implementation of it.
//
// Requires the emulator on :9000 — `npm run test:rules` starts one.
import { readFileSync } from "node:fs";
import { beforeAll, afterAll, beforeEach, describe, it, expect } from "vitest";
import {
  assertFails,
  assertSucceeds,
  initializeTestEnvironment,
  type RulesTestEnvironment,
} from "@firebase/rules-unit-testing";
import { ref, get, set, update } from "firebase/database";
import { lvlQs as partQs } from "./leveling";
import { storeOf } from "./questions";
import { PATHS } from "../data/path.generated";
import { mergePrivate } from "./privacy";
import type { Session } from "../types";
import { overall, knowScore, jointQuestions, type DeckData } from "./scoring";

const PROJECT = "twoagree-privacy-test";
const HOST = "sarah-uid";
const GUEST = "judah-uid";
const OUTSIDER = "outsider-uid";
const CODE = "PRIV";
// A topic whose first part mixes questions from the old bank (stored under the
// deck they were in then) with new ones (stored under the topic).
const SLUG = "work-money";
const AUD = { stage: "relationship" } as const;
const lvlQs = (slug: string, level: number) => partQs(slug, level, AUD);
const under = (kind: string, qid: string) => `decks/${storeOf(qid)}/${kind}/${qid}`;

// Point the admin SDK (used by the function code) at the emulator BEFORE the
// functions module initialises its app.
process.env.FIREBASE_DATABASE_EMULATOR_HOST = "127.0.0.1:9000";
process.env.FIREBASE_AUTH_EMULATOR_HOST = "127.0.0.1:9099";
process.env.GCLOUD_PROJECT = PROJECT;
process.env.FIREBASE_CONFIG = JSON.stringify({
  projectId: PROJECT,
  databaseURL: `http://127.0.0.1:9000/?ns=${PROJECT}`,
});

type Callable = { run: (req: unknown) => Promise<unknown> };
let publishPart: Callable;
let generatePath: Callable;
let exportMyData: Callable;
let deleteMyAccount: Callable;
let env: RulesTestEnvironment;

const asUser = (uid: string) => env.authenticatedContext(uid).database();
const call = (uid: string, data: Record<string, unknown>) =>
  publishPart.run({ auth: { uid }, data, rawRequest: {} });

beforeAll(async () => {
  env = await initializeTestEnvironment({
    projectId: PROJECT,
    database: {
      host: "127.0.0.1",
      port: 9000,
      rules: readFileSync("database.rules.json", "utf8"),
    },
  });
  const fns = await import("../../functions/src/index");
  publishPart = fns.publishPart as unknown as Callable;
  generatePath = fns.generatePath as unknown as Callable;
  exportMyData = fns.exportMyData as unknown as Callable;
  deleteMyAccount = fns.deleteMyAccount as unknown as Callable;
});

afterAll(async () => await env.cleanup());

beforeEach(async () => {
  await env.clearDatabase();
  await env.withSecurityRulesDisabled(async (ctx) => {
    await set(ref(ctx.database(), `sessions/${CODE}`), {
      created: 1,
      members: {
        host: { name: "Sarah", uid: HOST },
        guest: { name: "Judah", uid: GUEST },
      },
      uids: { [HOST]: true, [GUEST]: true },
    });
  });
});

const part0 = lvlQs(SLUG, 0);
const part1 = lvlQs(SLUG, 1);
// What each of them answers, guesses and rates. Values differ on purpose so a
// mix-up between roles would show.
const answerOf = (role: "host" | "guest", i: number) =>
  role === "host" ? i % 2 : (i + 1) % 2;

/** A topic's answers as the app shows them, whatever deck they're stored in. */
const deckIn = (s: unknown): DeckData => mergePrivate(s as Session, null, "host")?.decks?.[SLUG] ?? {};
const deckSeenBy = async (uid: string) => deckIn((await get(ref(asUser(uid), `sessions/${CODE}`))).val());

/** Everything one partner does in a part, through the client rules. */
async function playPart(uid: string, role: "host" | "guest", level: number, finish: boolean) {
  const db = asUser(uid);
  const qs = lvlQs(SLUG, level);
  for (const [i, q] of qs.entries()) {
    const value = q.type === "open" ? `Written by ${role} ${i}` : answerOf(role, i);
    await assertSucceeds(
      update(ref(db), {
        [`private/${uid}/${CODE}/${under("answers", q.id)}`]: value,
        [`sessions/${CODE}/decks/${SLUG}/started/${level}/${role}`]: true,
      }),
    );
    if (q.guessable) {
      await assertSucceeds(
        set(ref(db, `private/${uid}/${CODE}/${under("guesses", q.id)}`), answerOf(role, i + 1)),
      );
      // Where you expect your partner to put you: yours alone, like a guess.
      await assertSucceeds(set(ref(db, `private/${uid}/${CODE}/${under("expects", q.id)}`), 3));
    }
    await assertSucceeds(
      set(ref(db, `private/${uid}/${CODE}/${under("importance", q.id)}`), 3),
    );
  }
  if (finish) {
    await assertSucceeds(set(ref(db, `sessions/${CODE}/decks/${SLUG}/done/${level}/${role}`), true));
  }
}

/** Every route a client has to someone else's answers. */
async function assertCannotSee(readerUid: string, authorUid: string, authorRole: "host" | "guest", level: number) {
  const db = asUser(readerUid);
  await assertFails(get(ref(db, `private/${authorUid}`)));
  await assertFails(get(ref(db, `private/${authorUid}/${CODE}`)));
  await assertFails(get(ref(db, `private/${authorUid}/${CODE}/decks/${SLUG}`)));
  for (const q of lvlQs(SLUG, level)) {
    await assertFails(get(ref(db, `private/${authorUid}/${CODE}/${under("answers", q.id)}`)));
    await assertFails(get(ref(db, `private/${authorUid}/${CODE}/${under("guesses", q.id)}`)));
    await assertFails(get(ref(db, `private/${authorUid}/${CODE}/${under("importance", q.id)}`)));
  }
  // The shared session is readable to a member, and holds nothing of the
  // author's for this part.
  const deck = await deckSeenBy(readerUid);
  for (const q of lvlQs(SLUG, level)) {
    expect(deck.answers?.[q.id]?.[authorRole]).toBeUndefined();
    expect(deck.guesses?.[q.id]?.[authorRole]).toBeUndefined();
    expect(deck.importance?.[q.id]?.[authorRole]).toBeUndefined();
  }
}

describe("an unopened part: nobody reads the other's answers", () => {
  it("hides Sarah's finished part from Judah while he is still answering", async () => {
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, false);
    await assertCannotSee(GUEST, HOST, "host", 0);
    await assertCannotSee(HOST, GUEST, "guest", 0);
  });

  it("partner status still works: started and done flags are shared", async () => {
    await playPart(HOST, "host", 0, true);
    const snap = await get(ref(asUser(GUEST), `sessions/${CODE}/decks/${SLUG}`));
    expect(snap.val().started[0].host).toBe(true);
    expect(snap.val().done[0].host).toBe(true);
  });

  it("asking the server to publish early does nothing", async () => {
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, false);
    // Either partner can ask; the server refuses until both are done.
    expect(await call(GUEST, { code: CODE, slug: SLUG, level: 0 })).toEqual({
      status: "waiting",
      reason: "not-both-done",
    });
    expect(await call(HOST, { code: CODE, slug: SLUG, level: 0 })).toMatchObject({ status: "waiting" });
    await assertCannotSee(GUEST, HOST, "host", 0);
  });

  it("Judah can't forge Sarah's done flag, or his own way into the shared answers", async () => {
    await playPart(HOST, "host", 0, false);
    const db = asUser(GUEST);
    const q = part0[0].id;
    await assertFails(set(ref(db, `sessions/${CODE}/decks/${SLUG}/done/0/host`), true));
    await assertFails(set(ref(db, `sessions/${CODE}/decks/${SLUG}/started/0/host`), true));
    await assertFails(set(ref(db, `sessions/${CODE}/${under("answers", q)}/guest`), 1));
    await assertFails(set(ref(db, `sessions/${CODE}/${under("answers", q)}/host`), 1));
    await assertFails(set(ref(db, `sessions/${CODE}/decks/${SLUG}/published/0`), true));
    await assertFails(set(ref(db, `sessions/${CODE}/pathPublished/0`), true));
    // Nor write into Sarah's private space.
    await assertFails(set(ref(db, `private/${HOST}/${CODE}/${under("answers", part0[1].id)}`), 1));
  });

  it("you can revise your own answer until the part opens, only in a session you're in, only as a value", async () => {
    // The guess screen's "change" (item 12): before the part opens, your
    // private answer is yours to correct.
    await playPart(HOST, "host", 0, false);
    const db = asUser(HOST);
    const q = part0[0].id;
    await assertSucceeds(set(ref(db, `private/${HOST}/${CODE}/${under("answers", q)}`), 4));
    await assertFails(set(ref(db, `private/${HOST}/ELSE/${under("answers", q)}`), 1));
    await assertFails(set(ref(db, `private/${HOST}/${CODE}/decks/${SLUG}/notes/${q}`), 1));
    await assertFails(set(ref(db, `private/${HOST}/${CODE}/${under("answers", part1[0].id)}`), { x: 1 }));
    // Still nobody else's to read.
    await assertCannotSee(GUEST, HOST, "host", 0);
  });

  it("once a part opens, a shared answer never changes, whatever the private copy says", async () => {
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, true);
    await call(GUEST, { code: CODE, slug: SLUG, level: 0 });
    const q = part0.find((x) => x.type !== "open")!.id;
    const before = (await get(ref(asUser(GUEST), `sessions/${CODE}/${under("answers", q)}`))).val();
    // Sarah revises her private copy after the reveal and asks to publish again.
    await assertSucceeds(set(ref(asUser(HOST), `private/${HOST}/${CODE}/${under("answers", q)}`), 4));
    expect(await call(HOST, { code: CODE, slug: SLUG, level: 0 })).toEqual({ status: "published" });
    const after = (await get(ref(asUser(GUEST), `sessions/${CODE}/${under("answers", q)}`))).val();
    expect(after).toEqual(before);
    // Nor can the shared copy be changed without saying it was.
    await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/${under("answers", q)}/host`), 4));
  });

  // "Change my answer" on the answers screen (lib/session.ts changeOpenAnswer).
  describe("changing an answer you've both seen", () => {
    const q = part0.find((x) => x.type !== "open")!.id;
    const change = (uid: string, role: "host" | "guest", qid: string, value: unknown, more: Record<string, unknown> = {}) =>
      update(ref(asUser(uid)), {
        [`private/${uid}/${CODE}/${under("answers", qid)}`]: value,
        [`sessions/${CODE}/${under("answers", qid)}/${role}`]: value,
        [`sessions/${CODE}/${under("changed", qid)}/${role}`]: true,
        ...more,
      });
    const rate = (uid: string, role: "host" | "guest", qid: string, v: number | null) => ({
      [`private/${uid}/${CODE}/${under("importance", qid)}`]: v,
      [`sessions/${CODE}/${under("importance", qid)}/${role}`]: v,
    });
    const openPart0 = async () => {
      await playPart(HOST, "host", 0, true);
      await playPart(GUEST, "guest", 0, true);
      await call(GUEST, { code: CODE, slug: SLUG, level: 0 });
    };

    it("moves it for both, with its rating, and asking to publish again leaves it", async () => {
      await openPart0();
      await assertSucceeds(change(HOST, "host", q, 4, rate(HOST, "host", q, 5)));
      await call(GUEST, { code: CODE, slug: SLUG, level: 0 });
      const seen = await deckSeenBy(GUEST);
      expect(seen.answers![q].host).toBe(4);
      expect(seen.importance![q].host).toBe(5);
      expect(seen.changed![q]).toEqual({ host: true });
      // Hers is hers again next time it comes up, with nothing waiting to open.
      const mine = (await get(ref(asUser(HOST), `private/${HOST}/${CODE}`))).val();
      const merged = mergePrivate((await get(ref(asUser(HOST), `sessions/${CODE}`))).val(), mine, "host")!;
      expect(merged.decks![SLUG].mine).toEqual({});
      // The rating can come off again; the answer can't be taken away.
      await assertSucceeds(update(ref(asUser(HOST)), rate(HOST, "host", q, null)));
      await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/${under("answers", q)}/host`), null));
    });

    it("never before it's open to you both, whatever else is", async () => {
      await playPart(HOST, "host", 0, true);
      await playPart(GUEST, "guest", 0, false);
      await assertFails(change(HOST, "host", q, 4));
      await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/${under("changed", q)}/host`), true));
      await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/${under("importance", q)}/host`), 5));
      await assertSucceeds(set(ref(asUser(GUEST), `sessions/${CODE}/decks/${SLUG}/done/0/guest`), true));
      await call(GUEST, { code: CODE, slug: SLUG, level: 0 });
      await assertSucceeds(change(HOST, "host", q, 4));
      await assertFails(change(HOST, "host", part1[0].id, 1));
      // One from an older version that only one of you has in the session.
      await env.withSecurityRulesDisabled((ctx) =>
        set(ref(ctx.database(), `sessions/${CODE}/${under("answers", part1[0].id)}/host`), 1),
      );
      await assertFails(change(HOST, "host", part1[0].id, 2));
      await assertFails(change(GUEST, "guest", part1[0].id, 2));
    });

    it("only your own, only as an answer, and never a guess", async () => {
      await openPart0();
      const at = (kind: string, role: string) => `sessions/${CODE}/${under(kind, q)}/${role}`;
      for (const uid of [GUEST, OUTSIDER]) {
        await assertFails(update(ref(asUser(uid)), { [at("answers", "host")]: 4, [at("changed", "host")]: true }));
        await assertFails(set(ref(asUser(uid), at("importance", "host")), 1));
      }
      await assertFails(change(HOST, "host", q, { x: 1 }));
      await assertFails(change(HOST, "host", q, true));
      await assertFails(set(ref(asUser(HOST), at("importance", "host")), 9));
      await assertFails(set(ref(asUser(HOST), at("changed", "host")), "yes"));
      await assertFails(set(ref(asUser(HOST), at("guesses", "host")), 1));
      await assertFails(set(ref(asUser(HOST), at("expects", "host")), 1));
      await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/${under("answers", q)}`), { host: 1, guest: 1 }));
    });
  });

  it("a new session can't be created with answers, flags or a guest already in it", async () => {
    const db = asUser(HOST);
    const base = { created: 1, "members/host/name": "Sarah", "members/host/uid": HOST, [`uids/${HOST}`]: true };
    await assertSucceeds(update(ref(db, "sessions/NEW1"), base));
    await assertFails(update(ref(db, "sessions/NEW2"), { ...base, [`${under("answers", part0[0].id)}/guest`]: 1 }));
    await assertFails(update(ref(db, "sessions/NEW3"), { ...base, [`decks/${SLUG}/done/0/guest`]: true }));
    await assertFails(update(ref(db, "sessions/NEW4"), { ...base, "members/guest/uid": GUEST }));
    await assertFails(update(ref(db, "sessions/NEW5"), { ...base, "pathDone/0/guest": true }));
    await assertFails(update(ref(db, "sessions/NEW6"), { ...base, "members/host/uid": GUEST }));
  });
});

describe("a published part: both read it, the outsider reads nothing", () => {
  it("opens the part to both once the second 'done' lands, and only that part", async () => {
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, true);
    // Sarah has started part 2 as well; that must stay hers.
    await playPart(HOST, "host", 1, false);

    expect(await call(GUEST, { code: CODE, slug: SLUG, level: 0 })).toEqual({ status: "published" });

    for (const uid of [HOST, GUEST]) {
      const deck = await deckSeenBy(uid);
      expect(deck.published?.[0]).toBe(true);
      for (const [i, q] of part0.entries()) {
        const want = (role: "host" | "guest") =>
          q.type === "open" ? `Written by ${role} ${i}` : answerOf(role, i);
        expect(deck.answers?.[q.id]).toEqual({ host: want("host"), guest: want("guest") });
        expect(deck.importance?.[q.id]).toEqual({ host: 3, guest: 3 });
        if (q.guessable) {
          expect(deck.guesses?.[q.id]).toEqual({ host: answerOf("host", i + 1), guest: answerOf("guest", i + 1) });
        }
      }
    }
    // Part 2 is still unopened: Judah can't see Sarah's answers there.
    await assertCannotSee(GUEST, HOST, "host", 1);
  });

  it("the outsider reads nothing, before or after, and can't ask to publish", async () => {
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, true);
    const out = asUser(OUTSIDER);
    const routes = [
      `sessions/${CODE}`,
      `sessions/${CODE}/decks`,
      `sessions/${CODE}/decks/${SLUG}/answers`,
      `private/${HOST}`,
      `private/${GUEST}`,
      `private/${HOST}/${CODE}`,
      `private/${GUEST}/${CODE}`,
    ];
    for (const p of routes) await assertFails(get(ref(out, p)));
    await expect(call(OUTSIDER, { code: CODE, slug: SLUG, level: 0 })).rejects.toThrow(/not in this session/);
    await call(HOST, { code: CODE, slug: SLUG, level: 0 });
    for (const p of routes) await assertFails(get(ref(out, p)));
    // A signed-out visitor too.
    const anon = env.unauthenticatedContext().database();
    for (const p of routes) await assertFails(get(ref(anon, p)));
  });

  it("publishing is idempotent and the reveal's scores come out exactly as before", async () => {
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, true);
    await call(HOST, { code: CODE, slug: SLUG, level: 0 });
    await call(GUEST, { code: CODE, slug: SLUG, level: 0 });

    // The same answers laid out the way the shared session always held them.
    const expected: DeckData = { answers: {}, guesses: {}, importance: {}, done: { 0: { host: true, guest: true } } };
    for (const [i, q] of part0.entries()) {
      const val = (r: "host" | "guest") => (q.type === "open" ? `Written by ${r} ${i}` : answerOf(r, i));
      expected.answers![q.id] = { host: val("host"), guest: val("guest") };
      expected.importance![q.id] = { host: 3, guest: 3 };
      if (q.guessable) expected.guesses![q.id] = { host: answerOf("host", i + 1), guest: answerOf("guest", i + 1) };
    }
    const deck = await deckSeenBy(GUEST);
    for (const role of ["host", "guest"] as const) {
      const qs = jointQuestions(part0, deck);
      expect(qs.length).toBe(jointQuestions(part0, expected).length);
      expect(overall(qs, deck, role)).toBe(overall(jointQuestions(part0, expected), expected, role));
      expect(knowScore(part0, deck, role)).toEqual(knowScore(part0, expected, role));
    }
  });
});

describe("the path: laid by the server, opened step by step", () => {
  const stage = (v: string) =>
    env.withSecurityRulesDisabled((ctx) => set(ref(ctx.database(), `sessions/${CODE}/stage`), v));
  const lay = (uid: string) => generatePath.run({ auth: { uid }, data: { code: CODE }, rawRequest: {} });
  const session = async () => (await get(ref(asUser(HOST), `sessions/${CODE}`))).val();
  const step0 = PATHS.relationship[0];
  const ids = [...step0.qids, step0.bonus];
  const walk = async (uid: string, role: "host" | "guest", skip: string[] = []) => {
    for (const [i, qid] of ids.entries()) {
      if (skip.includes(qid)) continue;
      await assertSucceeds(
        update(ref(asUser(uid)), {
          [`private/${uid}/${CODE}/${under("answers", qid)}`]: qid === step0.bonus ? `Written by ${role}` : answerOf(role, i),
          [`private/${uid}/${CODE}/${under("via", qid)}`]: "path",
        }),
      );
    }
    await assertSucceeds(set(ref(asUser(uid), `sessions/${CODE}/pathDone/0/${role}`), true));
  };

  it("lays every step for the couple's stage, once, and no client can", async () => {
    expect(await lay(HOST)).toMatchObject({ status: "waiting" });
    await stage("friends");
    expect(await lay(HOST)).toMatchObject({ status: "waiting" });
    await stage("relationship");
    await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/path/steps/0/key`), "money"));
    await Promise.all([lay(HOST), lay(GUEST)]);
    const s = await session();
    expect(Object.values(s.path.steps).map((x) => (x as { key: string }).key)).toEqual(PATHS.relationship.map((x) => x.key));
    expect(s.path.steps[0].qids).toEqual(ids);
    expect(await lay(GUEST)).toEqual({ status: "ready" });
    expect((await session()).path).toEqual(s.path);
    await expect(lay(OUTSIDER)).rejects.toThrow(/not in this session/);
    await assertFails(get(ref(asUser(OUTSIDER), `sessions/${CODE}/path`)));
  });

  it("moves a couple on the old path to the new one, keeping where they'd got to and every answer", async () => {
    await stage("dating");
    const qid = part0[0].id;
    await env.withSecurityRulesDisabled((ctx) =>
      update(ref(ctx.database(), `sessions/${CODE}`), {
        path: { generatedAt: 1, version: 1, steps: { 0: { key: "trailhead", mechanic: "guess", qids: [qid] } } },
        "pathDone/0": { host: true, guest: true },
        "pathLamps/0": true,
        [under("answers", qid)]: { host: 0, guest: 1 },
      }),
    );
    expect(await lay(HOST)).toEqual({ status: "ready" });
    const s = await session();
    expect(s.path.version).toBe(2);
    expect(s.pathDone).toBeUndefined();
    expect(s.pathLamps).toBeUndefined();
    const [before] = Object.values(s.pathBefore) as Record<string, unknown>[];
    expect(before.pathDone).toEqual([{ host: true, guest: true }]);
    expect(s.decks[storeOf(qid)].answers[qid]).toEqual({ host: 0, guest: 1 });
    await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/pathBefore`), null));
  });

  it("keeps a step private until both have finished it, then opens it to both", async () => {
    await stage("relationship");
    await lay(HOST);
    await walk(HOST, "host");
    expect(await call(HOST, { code: CODE, step: 0 })).toMatchObject({ status: "waiting" });
    expect((await session()).decks).toBeUndefined();
    await assertFails(get(ref(asUser(GUEST), `private/${HOST}/${CODE}`)));
    await assertFails(set(ref(asUser(GUEST), `sessions/${CODE}/pathDone/0/host`), true));
    await walk(GUEST, "guest");
    expect(await call(GUEST, { code: CODE, step: 0 })).toEqual({ status: "published" });
    const s = await session();
    expect(s.pathPublished[0]).toBe(true);
    for (const [i, qid] of ids.entries())
      expect(s.decks[storeOf(qid)].answers[qid]).toEqual(
        qid === step0.bonus
          ? { host: "Written by host", guest: "Written by guest" }
          : { host: answerOf("host", i), guest: answerOf("guest", i) },
      );
  });

  it("a question one of you passed stays closed, and nothing shared says who passed", async () => {
    await stage("relationship");
    await lay(HOST);
    const passed = ids[2];
    await walk(HOST, "host");
    await walk(GUEST, "guest", [passed]);
    await call(GUEST, { code: CODE, step: 0 });
    expect(JSON.stringify(await session()).split(passed)).toHaveLength(2); // in the step's list, and nowhere else
  });
});

describe("where the two of you are, and what's asked again", () => {
  it("a stage is written once, then only the server puts it right, until a step is finished; only a member can; children is a yes or no", async () => {
    await assertFails(set(ref(asUser(OUTSIDER), `sessions/${CODE}/stage`), "engaged"));
    await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/stage`), "separated"));
    await assertSucceeds(set(ref(asUser(GUEST), `sessions/${CODE}/stage`), "engaged"));
    await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/stage`), "married"));
    const right = (uid: string, to: string) =>
      generatePath.run({ auth: { uid }, data: { code: CODE, stage: to }, rawRequest: {} });
    await expect(right(OUTSIDER, "married")).rejects.toThrow();
    await expect(right(GUEST, "separated")).rejects.toThrow();
    expect(await right(GUEST, "married")).toEqual({ status: "ready" });
    const s = (await get(ref(asUser(GUEST), `sessions/${CODE}`))).val() as Session;
    expect([s.stage, s.path?.stage]).toEqual(["married", "married"]);
    await assertFails(set(ref(asUser(OUTSIDER), `sessions/${CODE}/stage`), "friends"));
    await env.withSecurityRulesDisabled((ctx) => set(ref(ctx.database(), `sessions/${CODE}/pathDone/0/host`), true));
    expect(await right(GUEST, "engaged")).toEqual({ status: "locked" });
    // The steps you've opened are yours alone.
    await assertSucceeds(update(ref(asUser(HOST), `private/${HOST}/${CODE}/pathLamps`), { 0: true }));
    await assertFails(get(ref(asUser(GUEST), `private/${HOST}/${CODE}/pathLamps`)));
    await assertFails(update(ref(asUser(GUEST), `private/${HOST}/${CODE}/pathLamps`), { 0: true }));
    await assertFails(update(ref(asUser(HOST), `private/${HOST}/${CODE}/pathLamps`), { 0: "yes" }));
    await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/children`), "two"));
    await assertFails(set(ref(asUser(OUTSIDER), `sessions/${CODE}/children`), true));
    await assertSucceeds(set(ref(asUser(HOST), `sessions/${CODE}/children`), true));
  });

  it("where you met a question is yours alone, and only one of three words", async () => {
    const at = `private/${HOST}/${CODE}/${under("via", part0[0].id)}`;
    await assertSucceeds(set(ref(asUser(HOST), at), "path"));
    await assertFails(set(ref(asUser(HOST), at), "elsewhere"));
    await assertFails(get(ref(asUser(GUEST), at)));
  });

  it("a check-in part can be answered again after three months, not before, and no answer is lost", async () => {
    const NOW = "right-now";
    const qs = lvlQs(NOW, 0);
    const answer = async (uid: string, role: "host" | "guest", v: number) => {
      for (const q of qs)
        await set(ref(asUser(uid), `private/${uid}/${CODE}/${under("answers", q.id)}`), q.type === "open" ? "x" : v);
      await assertSucceeds(set(ref(asUser(uid), `sessions/${CODE}/decks/${NOW}/done/0/${role}`), true));
    };
    await answer(HOST, "host", 1);
    await answer(GUEST, "guest", 1);
    await call(HOST, { code: CODE, slug: NOW, level: 0 });
    expect(await call(HOST, { code: CODE, slug: NOW, level: 0, again: true })).toMatchObject({ status: "too-soon" });
    await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/decks/${NOW}/publishedAt/0`), 1));
    await env.withSecurityRulesDisabled((ctx) =>
      set(ref(ctx.database(), `sessions/${CODE}/decks/${NOW}/publishedAt/0`), Date.now() - 91 * 86_400_000),
    );
    expect(await call(GUEST, { code: CODE, slug: NOW, level: 0, again: true })).toEqual({ status: "reopened" });
    const q = qs.find((x) => x.type !== "open")!.id;
    const open = async () => (await get(ref(asUser(GUEST), `sessions/${CODE}/${under("answers", q)}`))).val();
    expect(await open()).toEqual({ host: 1, guest: 1 });
    // Sarah changes hers; Judah still sees the old one until he's finished too.
    await answer(HOST, "host", 2);
    expect(await open()).toEqual({ host: 1, guest: 1 });
    await answer(GUEST, "guest", 1);
    expect(await call(GUEST, { code: CODE, slug: NOW, level: 0 })).toEqual({ status: "published" });
    expect(await open()).toEqual({ host: 2, guest: 1 });
  });
});

describe("export and delete cover the private space", () => {
  it("your export includes your unpublished answers and never your partner's", async () => {
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, false);
    const out = (await exportMyData.run({ auth: { uid: GUEST }, data: null, rawRequest: {} })) as {
      sessions: Record<string, { decks: Record<string, { answers?: Record<string, unknown> }> }>;
    };
    const answers = Object.assign({}, ...Object.values(out.sessions[CODE].decks).map((d) => d.answers)) as Record<string, unknown>;
    for (const [i, q] of part0.entries()) {
      const want = q.type === "open" ? `Written by guest ${i}` : answerOf("guest", i);
      expect(answers[q.id]).toEqual(want);
    }
    expect(JSON.stringify(out)).not.toContain("Written by host");
  });

  it("deleting your account removes your private space, and your partner's stays", async () => {
    const { getAuth } = await import("../../functions/node_modules/firebase-admin/lib/auth/index.js");
    await getAuth().createUser({ uid: GUEST }).catch(() => {});
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, false);
    await deleteMyAccount.run({ auth: { uid: GUEST }, data: null, rawRequest: {} });
    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.database();
      expect((await get(ref(db, `private/${GUEST}`))).val()).toBeNull();
      expect((await get(ref(db, `private/${HOST}/${CODE}`))).val()).not.toBeNull();
      const s = (await get(ref(db, `sessions/${CODE}`))).val();
      expect(s.uids[GUEST]).toBeUndefined();
      expect(s.decks[SLUG].started[0].guest).toBeUndefined();
    });
  });
});

describe("the one-off fresh start for the Oct 2026 bank", () => {
  it("clears every answer, the Path and both private spaces, keeps the couple, and they start again", async () => {
    const { migrateFreshAll } = await import("../../functions/src/migrateFresh");
    const { getDatabase } = await import("../../functions/node_modules/firebase-admin/lib/database/index.js");
    // Mid-way through the old bank: part 1 published, Sarah half-way through
    // part 2 in her private space, a Path laid, and a date set to meet.
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, true);
    expect(await call(GUEST, { code: CODE, slug: SLUG, level: 0 })).toEqual({ status: "published" });
    await playPart(HOST, "host", 1, false);
    await env.withSecurityRulesDisabled(async (ctx) => {
      await update(ref(ctx.database(), `sessions/${CODE}`), {
        path: { generatedAt: 1, version: 1, steps: { 0: { key: "trailhead", qids: [part0[0].id] } } },
        "pathDone/0": { host: true },
        "pathLamps/0": true,
        meetAt: 1234,
      });
      await set(ref(ctx.database(), `intake/${HOST}/stage`), 1);
    });

    const dry = await migrateFreshAll(getDatabase() as never, { apply: false });
    expect(dry.find((r) => r.code === CODE)!.writes).toBeGreaterThan(0);
    // A dry run writes nothing.
    expect((await get(ref(asUser(HOST), `private/${HOST}/${CODE}`))).val()).not.toBeNull();

    await migrateFreshAll(getDatabase() as never, { apply: true });

    const s = (await get(ref(asUser(GUEST), `sessions/${CODE}`))).val();
    expect(s.decks).toBeUndefined();
    expect(s.path).toBeUndefined();
    expect(s.pathDone).toBeUndefined();
    expect(s.pathLamps).toBeUndefined();
    expect(s.members.host).toEqual({ name: "Sarah", uid: HOST });
    expect(s.uids).toEqual({ [HOST]: true, [GUEST]: true });
    expect(s.meetAt).toBe(1234);
    expect((await get(ref(asUser(HOST), `private/${HOST}/${CODE}`))).val()).toBeNull();
    expect((await get(ref(asUser(GUEST), `private/${GUEST}/${CODE}`))).val()).toBeNull();
    expect((await get(ref(asUser(HOST), `intake/${HOST}/stage`))).val()).toBe(1);

    // Running it again changes nothing.
    const again = await migrateFreshAll(getDatabase() as never, { apply: true });
    expect(again.find((r) => r.code === CODE)!.writes).toBe(0);

    // They start the new bank from part 1, and it opens as normal.
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, true);
    expect(await call(HOST, { code: CODE, slug: SLUG, level: 0 })).toEqual({ status: "published" });
    const after = (await deckSeenBy(GUEST)).answers! as Record<string, { host: unknown }>;
    part0.forEach((q, i) => expect(after[q.id].host).toBe(q.type === "open" ? `Written by host ${i}` : answerOf("host", i)));
  });
});

describe("the reveal's line and verse", () => {
  it("is picked once when a part opens, the same for both, and never the couple's last pick", async () => {
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, true);
    await call(GUEST, { code: CODE, slug: SLUG, level: 0 });
    const a = (await get(ref(asUser(HOST), `sessions/${CODE}/decks/${SLUG}/pick/0`))).val();
    const b = (await get(ref(asUser(GUEST), `sessions/${CODE}/decks/${SLUG}/pick/0`))).val();
    expect(a).toEqual(b);
    expect(a.line).toBeGreaterThanOrEqual(0);
    // Publishing again never re-picks.
    await call(HOST, { code: CODE, slug: SLUG, level: 0 });
    expect((await get(ref(asUser(HOST), `sessions/${CODE}/decks/${SLUG}/pick/0`))).val()).toEqual(a);
    // The next part to open avoids the previous line and verse.
    await playPart(HOST, "host", 1, true);
    await playPart(GUEST, "guest", 1, true);
    await call(HOST, { code: CODE, slug: SLUG, level: 1 });
    const next = (await get(ref(asUser(GUEST), `sessions/${CODE}/decks/${SLUG}/pick/1`))).val();
    expect(next.line).not.toBe(a.line);
    expect(next.verse).not.toBe(a.verse);
    // Nobody can choose their own.
    await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/decks/${SLUG}/pick/1`), { line: 0, verse: 0 }));
    await assertFails(set(ref(asUser(HOST), `sessions/${CODE}/lastPick`), { line: 0, verse: 0 }));
  });
});

describe("Talk it through: the shared note and the date you talked", () => {
  const QID = part0[0].id;
  const base = `sessions/${CODE}/${under("talks", QID)}`;
  const tick = (uid: string, role: "host" | "guest", note?: string) =>
    update(ref(asUser(uid)), {
      [`${base}/talked/${role}`]: true,
      [`${base}/at/${role}`]: { ".sv": "timestamp" },
      ...(note ? { [`${base}/note/${role}`]: note } : {}),
    });

  it("each of you writes your own tick and note; both read them; nobody writes the other's", async () => {
    await assertSucceeds(tick(HOST, "host", "One joint account for bills"));
    await assertSucceeds(tick(GUEST, "guest"));
    const seen = (await get(ref(asUser(GUEST), base))).val();
    expect(seen.note.host).toBe("One joint account for bills");
    expect(seen.talked).toEqual({ host: true, guest: true });
    expect(typeof seen.at.host).toBe("number");
    await assertFails(set(ref(asUser(GUEST), `${base}/note/host`), "Not what Sarah wrote"));
    await assertFails(set(ref(asUser(HOST), `${base}/at/guest`), 1));
  });

  it("the outsider can neither read nor write it; a long note or a future date is refused", async () => {
    await assertSucceeds(tick(HOST, "host", "Ours"));
    await assertFails(get(ref(asUser(OUTSIDER), base)));
    await assertFails(set(ref(asUser(OUTSIDER), `${base}/note/host`), "x"));
    await assertFails(set(ref(asUser(HOST), `${base}/note/host`), "x".repeat(281)));
    await assertFails(set(ref(asUser(HOST), `${base}/note/host`), ""));
    await assertFails(set(ref(asUser(HOST), `${base}/at/host`), Date.now() + 86_400_000));
    await assertFails(set(ref(asUser(HOST), `${base}/other/host`), true));
  });

  it("your export includes your note and not your partner's; delete removes yours and moves theirs to their own space", async () => {
    const { getAuth } = await import("../../functions/node_modules/firebase-admin/lib/auth/index.js");
    await getAuth().createUser({ uid: GUEST }).catch(() => {});
    await assertSucceeds(tick(HOST, "host", "Sarah's idea"));
    await assertSucceeds(tick(GUEST, "guest", "Judah's idea"));
    await assertSucceeds(set(ref(asUser(GUEST), `${base}/pinned/guest`), true));

    const out = (await exportMyData.run({ auth: { uid: GUEST }, data: null, rawRequest: {} })) as {
      sessions: Record<string, { decks: Record<string, { talks?: Record<string, { note?: string; at?: number }> }> }>;
    };
    const mine = out.sessions[CODE].decks[storeOf(QID)].talks![QID];
    expect(mine.note).toBe("Judah's idea");
    expect(typeof mine.at).toBe("number");
    expect(JSON.stringify(out)).not.toContain("Sarah's idea");

    await deleteMyAccount.run({ auth: { uid: GUEST }, data: null, rawRequest: {} });
    await env.withSecurityRulesDisabled(async (ctx) => {
      expect((await get(ref(ctx.database(), base))).val()).toBeNull();
      // Out of sight of whoever joins next, still Sarah's to download.
      const [kept] = Object.values((await get(ref(ctx.database(), `private/${HOST}/${CODE}/before`))).val()) as Record<string, { talks: Record<string, { note: string; talked: boolean }> }>[];
      expect(kept[storeOf(QID)].talks[QID]).toMatchObject({ note: "Sarah's idea", talked: true });
    });
    const hers = await exportMyData.run({ auth: { uid: HOST }, data: null, rawRequest: {} });
    expect(JSON.stringify(hers)).toContain("Sarah's idea");
    await env.withSecurityRulesDisabled(async () => {
    });
  });
});

describe("the You screen's Download and Delete do exactly what they say (item 15)", () => {
  it("Download: profile, every answer, guess and note you gave, path questions and consent; never your partner's", async () => {
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, true);
    await call(GUEST, { code: CODE, slug: SLUG, level: 0 });
    await assertSucceeds(set(ref(asUser(GUEST), `users/${GUEST}`), { name: "Judah", bio: "Judah's line" }));
    await assertSucceeds(set(ref(asUser(GUEST), `intake/${GUEST}`), { updated: 1, answers: { depth: 1 } }));
    await assertSucceeds(set(ref(asUser(GUEST), `consents/${GUEST}`), { at: 1, version: "v1" }));
    await assertSucceeds(
      update(ref(asUser(GUEST)), {
        [`sessions/${CODE}/${under("talks", part0[0].id)}/talked/guest`]: true,
        [`sessions/${CODE}/${under("talks", part0[0].id)}/note/guest`]: "Judah's note",
      }),
    );
    const out = (await exportMyData.run({ auth: { uid: GUEST }, data: null, rawRequest: {} })) as {
      profile: { bio: string };
      intake: unknown;
      consent: unknown;
      sessions: Record<string, { decks: Record<string, { answers?: object; guesses?: object; talks?: Record<string, { note?: string }> }> }>;
    };
    expect(out.profile.bio).toBe("Judah's line");
    expect(out.intake).not.toBeNull();
    expect(out.consent).not.toBeNull();
    const all = Object.values(out.sessions[CODE].decks);
    expect(all.flatMap((d) => Object.keys(d.answers ?? {}))).toHaveLength(part0.length);
    expect(all.flatMap((d) => Object.keys(d.guesses ?? {})).length).toBeGreaterThan(0);
    expect(out.sessions[CODE].decks[storeOf(part0[0].id)].talks?.[part0[0].id]?.note).toBe("Judah's note");
    expect(JSON.stringify(out)).not.toContain("Written by host");
  });

  it("Delete: every promise on the screen, and the consent record kept", async () => {
    const { getAuth } = await import("../../functions/node_modules/firebase-admin/lib/auth/index.js");
    await getAuth().createUser({ uid: GUEST }).catch(() => {});
    await playPart(HOST, "host", 0, true);
    await playPart(GUEST, "guest", 0, true);
    await call(GUEST, { code: CODE, slug: SLUG, level: 0 });
    // A second session Judah is in on their own.
    await env.withSecurityRulesDisabled(async (ctx) => {
      await set(ref(ctx.database(), "sessions/SOLO"), {
        created: 1,
        members: { host: { name: "Judah", uid: GUEST } },
        uids: { [GUEST]: true },
      });
      await set(ref(ctx.database(), `users/${GUEST}`), { name: "Judah", photo: "data:image/jpeg;base64,x" });
      await set(ref(ctx.database(), `intake/${GUEST}`), { updated: 1 });
      await set(ref(ctx.database(), `consents/${GUEST}`), { at: 1 });
    });

    await deleteMyAccount.run({ auth: { uid: GUEST }, data: null, rawRequest: {} });

    await env.withSecurityRulesDisabled(async (ctx) => {
      const db = ctx.database();
      // "Your profile, photo and path questions are deleted."
      expect((await get(ref(db, `users/${GUEST}`))).val()).toBeNull();
      expect((await get(ref(db, `intake/${GUEST}`))).val()).toBeNull();
      // "Every answer, guess and rating you gave is removed from every session."
      const deck = deckIn((await get(ref(db, `sessions/${CODE}`))).val());
      for (const q of part0) {
        expect(deck.answers?.[q.id]?.guest).toBeUndefined();
        expect(deck.guesses?.[q.id]?.guest).toBeUndefined();
        expect(deck.importance?.[q.id]?.guest).toBeUndefined();
        // "Your partner keeps their own answers.": theirs alone again, so a new
        // partner here can't see them before they've answered too.
        expect(deck.answers?.[q.id]?.host).toBeUndefined();
        expect((await get(ref(db, `private/${HOST}/${CODE}/decks/${storeOf(q.id)}/answers/${q.id}`))).val()).not.toBeNull();
      }
      expect((await get(ref(db, `sessions/${CODE}/decks/${SLUG}/published`))).val()).toBeNull();
      // "A session with no one else in it is removed entirely."
      expect((await get(ref(db, "sessions/SOLO"))).val()).toBeNull();
      // "What we keep: your consent record."
      expect((await get(ref(db, `consents/${GUEST}`))).val()).not.toBeNull();
    });
  });
});

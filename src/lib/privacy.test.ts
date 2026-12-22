import { describe, it, expect } from "vitest";
import { mergePrivate, myAnswer, unpublished, startedLevel } from "./privacy";
import { lvlQs } from "./leveling";
import { levelComplete, metIn, revealedQs } from "./progress";
import { DECKS, RETIRED, deckOf, storeOf } from "./questions";
import type { Session } from "../types";

const SLUG = "fun";
const REL = { stage: "relationship" } as const;
const [q0, q1] = lvlQs(SLUG, 0, REL).map((q) => q.id);
const base = (decks: Session["decks"], extra: Partial<Session> = {}): Session => ({
  members: { host: { name: "Sarah", uid: "s" }, guest: { name: "Judah", uid: "j" } },
  decks,
  ...extra,
});

describe("mergePrivate", () => {
  it("lays your own unpublished answers under your role", () => {
    const shared = base({ [SLUG]: { started: { 0: { host: true } } } });
    const m = mergePrivate(shared, { decks: { [SLUG]: { answers: { [q0]: 2 }, guesses: { [q0]: 1 } } } }, "host")!;
    expect(m.decks![SLUG].answers![q0]).toEqual({ host: 2 });
    expect(m.decks![SLUG].guesses![q0]).toEqual({ host: 1 });
    expect(m.decks![SLUG].started).toEqual({ 0: { host: true } });
  });

  it("keeps published answers from both of you, over any later private revision", () => {
    const shared = base({ [SLUG]: { answers: { [q0]: { host: 2, guest: 3 } }, done: { 0: { host: true, guest: true } }, published: { 0: true } } });
    // Judah's private copy says 2, but 3 is what was shared: that's what both see.
    const m = mergePrivate(shared, { decks: { [SLUG]: { answers: { [q0]: 2, [q1]: 0 } } } }, "guest")!;
    expect(m.decks![SLUG].answers![q0]).toEqual({ host: 2, guest: 3 });
    expect(m.decks![SLUG].answers![q1]).toEqual({ guest: 0 });
    expect(levelComplete(m.decks![SLUG], 0, "guest")).toBe(true);
  });

  it("never shows an answer an older version shared from one of you alone", () => {
    const shared = base({ [SLUG]: { answers: { [q0]: { host: 2 } }, guesses: { [q0]: { host: 1 } }, importance: { [q0]: { host: 5 } }, published: { 0: true }, done: { 0: { host: true, guest: true } } } });
    // Judah has answered it now, in a part neither has finished.
    const his = mergePrivate(shared, { decks: { [SLUG]: { answers: { [q0]: 3 } } } }, "guest")!.decks![SLUG];
    expect(his.answers![q0]).toEqual({ guest: 3 });
    expect(his.guesses?.[q0]).toBeUndefined();
    expect(his.importance?.[q0]).toBeUndefined();
    expect(revealedQs(SLUG, his, "guest", REL).map((q) => q.id)).not.toContain(q0);
    // Sarah still has her own.
    expect(mergePrivate(shared, null, "host")!.decks![SLUG].answers![q0]).toEqual({ host: 2 });
  });

  it("keeps the steps you've opened to you: your partner's opening isn't yours", () => {
    expect(mergePrivate(base({}, { pathLamps: { 0: true } }), null, "guest")!.pathLamps).toBeUndefined();
    expect(mergePrivate(base({}), { pathLamps: { 0: true } }, "host")!.pathLamps).toEqual({ 0: true });
  });

  it("a rating you took off when you answered again reads as none", () => {
    const shared = base({ [SLUG]: { answers: { [q0]: { host: 2, guest: 3 } }, importance: { [q0]: { host: 5 } } } });
    const own = (o: object) => mergePrivate(shared, { decks: { [SLUG]: { answers: { [q0]: 1 }, ...o } } }, "host")!.decks![SLUG];
    expect(own({}).mineImportance).toEqual({ [q0]: 0 });
    expect(own({ importance: { [q0]: 1 } }).mineImportance).toEqual({ [q0]: 1 });
    expect(own({ importance: { [q0]: 5 } }).mineImportance).toBeUndefined();
  });

  it("treats a part both finished but not yet published as not open", () => {
    const shared = base({ [SLUG]: { done: { 0: { host: true, guest: true } } } });
    const m = mergePrivate(shared, null, "host")!;
    expect(levelComplete(m.decks![SLUG], 0, "host")).toBe(false);
    expect(m.decks![SLUG].done![0]).toEqual({ host: true });
    expect(shared.decks![SLUG].done![0]).toEqual({ host: true, guest: true }); // input untouched
  });

  it("shows a changed answer as yours only, until it's opened", () => {
    const open = { answers: { [q0]: { host: 2, guest: 3 } }, done: { 0: { host: true, guest: true } }, published: { 0: true } };
    const before = mergePrivate(base({ [SLUG]: open }), { decks: { [SLUG]: { answers: { [q0]: 1 } } } }, "guest")!.decks![SLUG];
    expect(before.answers![q0]).toEqual({ host: 2, guest: 3 });
    expect(before.mine).toEqual({ [q0]: 1 });
    expect(myAnswer(before, q0, "guest")).toBe(1);
    // Sarah's own view has nothing of it.
    const hers = mergePrivate(base({ [SLUG]: open }), { decks: { [SLUG]: { answers: { [q0]: 2 } } } }, "host")!.decks![SLUG];
    expect(hers.answers![q0]).toEqual({ host: 2, guest: 3 });
    expect(hers.mine).toEqual({});
    // Once opened, it's simply the answer.
    const opened = { ...open, answers: { [q0]: { host: 2, guest: 1 } }, changed: { [q0]: { guest: true } } };
    const after = mergePrivate(base({ [SLUG]: opened }), { decks: { [SLUG]: { answers: { [q0]: 1 } } } }, "guest")!.decks![SLUG];
    expect(after.mine).toEqual({});
    expect(after.changed).toEqual({ [q0]: { guest: true } });
    expect(myAnswer(after, q0, "guest")).toBe(1);
  });

  it("returns the shared session unchanged when you have no seat", () => {
    const shared = base({});
    expect(mergePrivate(shared, { decks: { [SLUG]: { answers: { [q0]: 1 } } } }, null)).toBe(shared);
    expect(mergePrivate(null, null, "host")).toBeNull();
  });
});

// A question older than the topics keeps its answers under the deck it was in.
describe("mergePrivate, across the old decks", () => {
  // Two questions of one topic, kept under two different old decks.
  const topic = Object.keys(DECKS).find((s) => new Set(DECKS[s].questions.flatMap((q) => q.store ?? [])).size >= 2)!;
  const a = DECKS[topic].questions.find((q) => q.store && !q.stages && !q.showIf)!;
  const b = DECKS[topic].questions.find((q) => q.store && q.store !== a.store && !q.stages && !q.showIf)!;
  const [storeA, storeB] = [storeOf(a.id)!, storeOf(b.id)!];

  it("gathers a topic's answers from wherever they're kept", () => {
    expect(DECKS[storeA]).toBeUndefined();
    const shared = base({
      [storeA]: { answers: { [a.id]: { host: 1, guest: 2 } }, talks: { [a.id]: { pinned: { host: true } } } },
      [topic]: { done: { 0: { host: true } } },
    });
    const mine = { decks: { [storeB]: { answers: { [b.id]: 1 }, guesses: { [b.id]: 2 }, via: { [b.id]: "path" as const } } } };
    const m = mergePrivate(shared, mine, "host")!;
    expect(Object.keys(m.decks!)).toEqual([topic]);
    const deck = m.decks![topic];
    expect(deck.answers).toEqual({ [a.id]: { host: 1, guest: 2 }, [b.id]: { host: 1 } });
    expect(deck.guesses).toEqual({ [b.id]: { host: 2 } });
    expect(deck.talks).toEqual({ [a.id]: { pinned: { host: true } } });
    expect(deck.done).toEqual({ 0: { host: true } });
    expect(revealedQs(topic, deck, "host", REL).map((q) => q.id)).toEqual([a.id]);
    expect(metIn(deck, b.id, "host", "path")).toBe(true);
    expect(metIn(deck, b.id, "host", "talk")).toBe(false);
  });

  it("doesn't read an old deck's finished parts as the topic's", () => {
    const both = { host: true, guest: true };
    const m = mergePrivate(
      base({ [storeA]: { answers: { [a.id]: { host: 1, guest: 2 } }, done: { 0: both }, published: { 0: true } } }),
      null,
      "host",
    )!;
    expect(m.decks![topic].done).toBeUndefined();
    expect(levelComplete(m.decks![topic], 0, "host")).toBe(false);
  });

  it("leaves out questions no longer asked, in both spaces", () => {
    const gone = Object.values(RETIRED)[0];
    expect(deckOf(gone.id)).toBeUndefined();
    const shared = base({ [storeA]: { answers: { [gone.id]: { host: 1, guest: 1 } }, talks: { [gone.id]: { pinned: { host: true } } } } });
    const m = mergePrivate(shared, { decks: { [storeA]: { answers: { [gone.id]: 2 }, via: { [gone.id]: "talk" } } } }, "host")!;
    expect(m.decks).toEqual({});
    // Out of the app, still in the session.
    expect(shared.decks![storeA].answers![gone.id]).toEqual({ host: 1, guest: 1 });
  });
});

describe("unpublished", () => {
  it("lists parts and Path steps both finished that the server hasn't published", () => {
    const s = base(
      {
        [SLUG]: { done: { 0: { host: true, guest: true }, 1: { host: true, guest: true }, 2: { host: true } }, published: { 1: true } },
        "at-table": { done: { 0: { host: true, guest: true } } },
      },
      { pathDone: { 0: { host: true, guest: true }, 1: { host: true } }, pathPublished: {} },
    );
    expect(unpublished(s)).toEqual([{ slug: SLUG, level: 0 }, { step: 0 }]);
  });

  it("never asks for a part that doesn't exist (an old deck, or past the topic's last)", () => {
    const done = { host: true, guest: true };
    const s = base({ "fun-icebreakers": { done: { 0: done } }, [SLUG]: { done: { [DECKS[SLUG].parts.length]: done } } });
    expect(unpublished(s)).toEqual([]);
  });
});

describe("startedLevel", () => {
  it("reads the shared started and done flags", () => {
    expect(startedLevel({ started: { 0: { guest: true } } }, 0, "guest")).toBe(true);
    expect(startedLevel({ done: { 1: { guest: true } } }, 1, "guest")).toBe(true);
    expect(startedLevel({ started: { 0: { host: true } } }, 0, "guest")).toBe(false);
    expect(startedLevel(undefined, 0, "guest")).toBe(false);
  });
});

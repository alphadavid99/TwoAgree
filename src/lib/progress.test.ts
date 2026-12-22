import { describe, it, expect } from "vitest";
import {
  catComplete,
  completedLevels,
  curLevel,
  doneInLevel,
  levelComplete,
  metIn,
  readyReveals,
  revealedQs,
  revealKey,
} from "./progress";
import { levelList, lvlQs, topicsFor } from "./leveling";
import { DECKS } from "./questions";
import type { Aud } from "./aud";
import type { DeckData } from "./scoring";

const REL: Aud = { stage: "relationship" };
const FRIENDS: Aud = { stage: "friends" };
const both = { host: true, guest: true };
const [slug, slugB] = topicsFor(REL).filter((s) => levelList(s, REL).length > 2);

/** Everything in these questions, answered by both and open to both. */
const answered = (qs: { id: string }[]): DeckData["answers"] =>
  Object.fromEntries(qs.map((q) => [q.id, { host: 1, guest: 1 }]));

describe("parts you've both finished", () => {
  it("counts only mutually-finished parts", () => {
    const deck: DeckData = {
      done: {
        0: both, // open
        1: { host: true }, // partner not done: gated
      },
    };
    expect(completedLevels(slug, deck, "host", REL)).toEqual([0]);
    expect(completedLevels(slug, deck, "guest", REL)).toEqual([0]);
  });

  it("is empty when nothing is mutually finished", () => {
    expect(completedLevels(slug, { done: { 0: { host: true } } }, "host", REL)).toEqual([]);
    expect(completedLevels(slug, undefined, "host", REL)).toEqual([]);
  });

  it("opens at the first part you haven't finished, and at the last once all are", () => {
    const ls = levelList(slug, REL);
    expect(curLevel(slug, undefined, "host", REL)).toBe(ls[0]);
    expect(curLevel(slug, { done: { [ls[0]]: { host: true } } }, "host", REL)).toBe(ls[1]);
    const all: DeckData = { done: Object.fromEntries(ls.map((l) => [l, { host: true }])) };
    expect(curLevel(slug, all, "host", REL)).toBe(ls[ls.length - 1]);
  });
});

describe("revealedQs", () => {
  it("holds the questions you've both answered and opened, and no others", () => {
    const [a, b, ...rest] = lvlQs(slug, 0, REL);
    const deck: DeckData = {
      answers: { ...answered(rest), [a.id]: { host: 1 }, [b.id]: { guest: 1 } },
      done: { 0: { host: true } },
    };
    expect(revealedQs(slug, deck, "host", REL)).toEqual(rest);
    expect(revealedQs(slug, deck, "guest", REL)).toEqual(rest);
  });

  it("includes what your path opened, with no part of the conversation finished", () => {
    const q = lvlQs(slug, 1, REL)[0];
    expect(revealedQs(slug, { answers: answered([q]) }, "host", REL)).toEqual([q]);
  });

  it("is empty when nothing is open", () => {
    expect(revealedQs(slug, undefined, "host", REL)).toEqual([]);
    expect(revealedQs(slug, { done: { 0: both } }, "host", REL)).toEqual([]);
    expect(revealedQs("not-a-topic", { answers: { X: { host: 1, guest: 1 } } }, "host", REL)).toEqual([]);
  });
});

describe("readyReveals", () => {
  it("ignores decks that aren't topics in the bank (an old deck, the old at-table)", () => {
    const old = { "at-table": { done: { 0: both } }, "in-the-home": { done: { 0: both } } };
    expect(readyReveals(old, "host", REL)).toEqual([]);
  });

  it("lists only parts both partners have finished", () => {
    const decks: Record<string, DeckData> = {
      [slug]: { done: { 0: both, 1: { host: true } } },
      [slugB]: { done: { 0: { guest: true } } },
    };
    expect(readyReveals(decks, "host", REL)).toEqual([{ slug, level: 0 }]);
  });

  it("reads the same for either partner: a reveal is mutual or it isn't", () => {
    const decks = { [slug]: { done: { 0: both } } };
    expect(readyReveals(decks, "guest", REL)).toEqual(readyReveals(decks, "host", REL));
    expect(readyReveals(decks, "guest", REL)).toHaveLength(1);
  });

  it("is empty when nothing is finished", () => {
    expect(readyReveals({ [slug]: { done: { 0: { host: true } } } }, "host", REL)).toEqual([]);
    expect(readyReveals(undefined, "host", REL)).toEqual([]);
  });

  it("keys a reveal stably so 'already seen' survives a reload", () => {
    expect(revealKey("everyday-life", 2)).toBe("everyday-life#2");
    // Answered again and opened again: a new reveal to see.
    expect(revealKey("right-now", 0, { publishedAt: { 0: 5 } })).toBe("right-now#0@5");
    expect(revealKey("right-now", 1, { publishedAt: { 0: 5 } })).toBe("right-now#1");
  });
});

// A part keeps its place for everyone: friends skip some, and what they've
// finished must still be the same part when they become a couple.
describe("parts hidden at a stage", () => {
  // A topic where friends skip a part and see a later one.
  const gapped = topicsFor(FRIENDS).find((s) => {
    const seen = levelList(s, FRIENDS);
    return levelList(s, REL).some((l) => !seen.includes(l) && l < seen[seen.length - 1]);
  })!;
  const seen = levelList(gapped, FRIENDS);
  const hidden = levelList(gapped, REL).filter((l) => !seen.includes(l));
  const seenDone: DeckData = { done: Object.fromEntries(seen.map((l) => [l, both])) };

  it("are left out of what's finished, without moving the parts after them", () => {
    const last = seen[seen.length - 1];
    const deck: DeckData = { done: { [last]: both } };
    expect(levelComplete(deck, last, "host")).toBe(true);
    expect(levelComplete(deck, last - 1, "host")).toBe(false);
    expect(completedLevels(gapped, deck, "host", FRIENDS)).toEqual([last]);
    expect(completedLevels(gapped, deck, "host", REL)).toEqual([last]);
  });

  it("don't hold a topic back from being complete, until your stage shows them", () => {
    expect(catComplete(gapped, seenDone, "host", FRIENDS)).toBe(true);
    expect(catComplete(gapped, seenDone, "host", REL)).toBe(false);
    expect(curLevel(gapped, seenDone, "host", REL)).toBe(hidden[0]);
  });

  it("offer no reveal, even if one was finished at another stage", () => {
    const deck: DeckData = { done: { [hidden[0]]: both } };
    expect(completedLevels(gapped, deck, "host", FRIENDS)).toEqual([]);
    expect(readyReveals({ [gapped]: deck }, "host", FRIENDS)).toEqual([]);
    expect(readyReveals({ [gapped]: deck }, "host", REL)).toEqual([{ slug: gapped, level: hidden[0] }]);
  });

  it("a topic with nothing for this stage is never complete", () => {
    const none = Object.keys(DECKS).find((s) => !levelList(s, FRIENDS).length)!;
    expect(catComplete(none, { done: { 0: both } }, "host", FRIENDS)).toBe(false);
  });
});

// Answered once, met twice: the second place asks you to keep or change it.
describe("where you've met a question", () => {
  const [q, q2] = lvlQs(slug, 0, REL);

  it("answered on your path, it's still to come in the conversation", () => {
    const deck: DeckData = { answers: { [q.id]: { host: 1 } }, via: { [q.id]: "path" } };
    expect(metIn(deck, q.id, "host", "path")).toBe(true);
    expect(metIn(deck, q.id, "host", "talk")).toBe(false);
    expect(doneInLevel(slug, 0, deck, "host", REL)).toBe(0);
  });

  it("answered in a conversation, it's still to come on your path", () => {
    const deck: DeckData = { answers: { [q.id]: { host: 1 } }, via: { [q.id]: "talk" } };
    expect(metIn(deck, q.id, "host", "talk")).toBe(true);
    expect(metIn(deck, q.id, "host", "path")).toBe(false);
    expect(doneInLevel(slug, 0, deck, "host", REL)).toBe(1);
  });

  it("kept in the second place, it's done in both", () => {
    const deck: DeckData = {
      answers: { [q.id]: { host: 1 }, [q2.id]: { host: 1 } },
      via: { [q.id]: "both", [q2.id]: "path" },
    };
    expect(metIn(deck, q.id, "host", "path")).toBe(true);
    expect(metIn(deck, q.id, "host", "talk")).toBe(true);
    expect(doneInLevel(slug, 0, deck, "host", REL)).toBe(1);
  });

  it("without an answer of yours, it's not met anywhere", () => {
    const deck: DeckData = { answers: { [q.id]: { guest: 1 } }, via: { [q.id]: "both" } };
    expect(metIn(deck, q.id, "host", "talk")).toBe(false);
    expect(metIn(undefined, q.id, "host", "path")).toBe(false);
  });

  it("answered but with no place recorded, you're shown it to keep or change", () => {
    expect(metIn({ answers: { [q.id]: { host: 1 } }, via: {} }, q.id, "host", "talk")).toBe(false);
    // A preview keeps no places at all: there an answer is enough.
    expect(metIn({ answers: { [q.id]: { host: 1 } } }, q.id, "host", "talk")).toBe(true);
  });
});

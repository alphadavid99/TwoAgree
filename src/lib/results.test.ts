import { describe, it, expect } from "vitest";
import { answersWaiting, revealedRows } from "./results";
import { levelList, nLevels, levelsOf, topicsFor } from "./leveling";
import type { Aud } from "./aud";
import type { Question } from "./questions";
import type { DeckData } from "./scoring";
import type { Session } from "../types";

const REL: Aud = { stage: "relationship" };
const asked = (slug: string): Question[] => levelsOf(slug, REL).flat();
// Pick-one questions that count towards Agree, all of one depth so that each
// weighs the same.
const counts = (slug: string) =>
  asked(slug).filter((q) => q.type === "mc" && !q.who && q.matters && q.guessable && q.depth === 3);
const [A, B] = topicsFor(REL).filter((s) => counts(s).length >= 3);
const same = { host: 0, guest: 0 };
const apart = { host: 0, guest: 1 };

describe("where you landed", () => {
  it("counts only what you've both answered, where it matters that you agree", () => {
    const [q1, q2, q3] = counts(A);
    const extra = asked(A).find((q) => q.type === "mc" && !q.who && !q.matters)!;
    const decks: Session["decks"] = {
      [A]: { answers: { [q1.id]: same, [q2.id]: { host: 0 }, [q3.id]: { guest: 0 }, [extra.id]: apart } },
    };
    const r = revealedRows(decks, "host", REL);
    expect(r.rows.map((x) => x.slug)).toEqual([A]);
    expect(r.rows[0]).toMatchObject({ pct: 100, basis: 1 });
    expect(r).toMatchObject({ overallPct: 100, basis: 1 });
  });

  it("says nothing about agreement when nothing open counts towards it", () => {
    const slug = topicsFor(REL).find((s) => asked(s).some((q) => q.type === "mc" && !q.who && !q.matters))!;
    const q = asked(slug).find((x) => x.type === "mc" && !x.who && !x.matters)!;
    const r = revealedRows({ [slug]: { answers: { [q.id]: apart } } }, "host", REL);
    // The topic is there to read; it just has no score, never a 0.
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0]).toMatchObject({ slug, pct: null, basis: 0 });
    expect(r).toMatchObject({ overallPct: null, basis: 0 });
  });

  it("is a mean over questions, not an average of the topics' averages", () => {
    const [q1, q2, q3] = counts(A);
    const decks: Session["decks"] = {
      [A]: { answers: { [q1.id]: same, [q2.id]: same, [q3.id]: same } }, // 100 over 3
      [B]: { answers: { [counts(B)[0].id]: apart } }, // 0 over 1
    };
    const r = revealedRows(decks, "host", REL);
    expect(r.rows.map((x) => x.pct)).toEqual([100, 0]);
    expect(r).toMatchObject({ overallPct: 75, basis: 4 });
    expect(revealedRows(decks, "guest", REL).overallPct).toBe(75);
  });

  it("pools both partners' guesses the same way", () => {
    const [q1, q2] = counts(A);
    const [q3] = counts(B);
    const decks: Session["decks"] = {
      [A]: {
        answers: { [q1.id]: same, [q2.id]: apart },
        guesses: { [q1.id]: { host: 0, guest: 0 }, [q2.id]: { host: 1 } }, // 3 of 3
      },
      [B]: { answers: { [q3.id]: apart }, guesses: { [q3.id]: { host: 0 } } }, // 0 of 1
    };
    const r = revealedRows(decks, "host", REL);
    expect(r.rows.map((x) => x.known)).toEqual([100, 0]);
    expect(r).toMatchObject({ knownPct: 75, right: 3, made: 4 });
  });

  it("leaves a topic with no guesses without a Known figure", () => {
    const r = revealedRows({ [A]: { answers: { [counts(A)[0].id]: same } } }, "host", REL);
    expect(r.rows[0].known).toBeNull();
    expect(r.knownPct).toBeNull();
  });

  it("shows what your path opened before any part is finished, and counts parts for your stage", () => {
    const deck: DeckData = { answers: { [counts(A)[0].id]: same } };
    expect(revealedRows({ [A]: deck }, "host", REL).rows[0]).toMatchObject({ lvls: 0, of: nLevels(A, REL) });
    const done = { [levelList(A, REL)[0]]: { host: true, guest: true } };
    expect(revealedRows({ [A]: { ...deck, done } }, "host", REL).rows[0].lvls).toBe(1);
  });

  it("is empty before anything opens", () => {
    const mine = { [A]: { answers: { [counts(A)[0].id]: { host: 0 } } } };
    for (const decks of [undefined, {}, mine])
      expect(revealedRows(decks, "host", REL)).toMatchObject({ rows: [], overallPct: null, knownPct: null, basis: 0 });
  });
});

// Solo-first: the count behind "N answers waiting for Judah" (brief §6).
describe("answersWaiting", () => {
  const decks: Session["decks"] = {
    a: {
      answers: {
        "A-1": { host: 3 }, // waiting (guest hasn't)
        "A-2": { host: 2, guest: 4 }, // both in — not waiting
        "A-3": { guest: 1 }, // only guest — not mine
      },
    },
    b: {
      answers: {
        "B-1": { host: 0 }, // waiting
      },
    },
  };

  it("counts my answers the partner hasn't matched", () => {
    expect(answersWaiting(decks, "host")).toBe(2); // A-1, B-1
  });

  it("is symmetric to the role", () => {
    expect(answersWaiting(decks, "guest")).toBe(1); // A-3 only
  });

  it("is zero for an empty session", () => {
    expect(answersWaiting(undefined, "host")).toBe(0);
    expect(answersWaiting({}, "host")).toBe(0);
  });
});

import { describe, it, expect } from "vitest";
import { levelSlots, stepSlots, publishUpdates, reopenUpdates, isCheckIn } from "./publish.js";
import { BANK, LEVELS } from "./questionBank.generated.js";

const slug = "everyday-life";
const [l0, l1] = LEVELS[slug];
const storeOf = (qid: string) => BANK[qid].store;

describe("levelSlots", () => {
  it("names exactly one part's questions, each where its answers are kept", () => {
    expect(levelSlots(slug, 0)!.map((s) => s.qid)).toEqual(l0);
    for (const s of levelSlots(slug, 0)!) expect(s.store).toBe(storeOf(s.qid));
  });
  it("is null for a part or topic that doesn't exist", () => {
    expect(levelSlots(slug, 99)).toBeNull();
    expect(levelSlots("no-such-deck", 0)).toBeNull();
  });
  it("covers every question in the bank exactly once", () => {
    const seen = Object.values(LEVELS).flat(2);
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen.length).toBe(Object.keys(BANK).length);
  });
  it("keeps a question from before the topics under its old deck", () => {
    expect(storeOf("HOME-006")).toBe("in-the-home");
    expect(storeOf("NEW-111")).toBe("everyday-life");
  });
});

describe("stepSlots", () => {
  it("sends each question to where its answers are kept, and drops unknown ones", () => {
    expect(stepSlots({ qids: [l0[0], "NOPE-999"] })).toEqual([{ store: storeOf(l0[0]), qid: l0[0] }]);
  });
});

describe("publishUpdates", () => {
  const priv = (decks: Record<string, unknown>) => ({ decks }) as never;
  const q = l0[0];
  const store = storeOf(q);
  const at = `sessions/ABCD/decks/${store}`;
  const slots = levelSlots(slug, 0)!;

  it("copies both partners' answers, guesses and importance for the part", () => {
    const u = publishUpdates("ABCD", slots, {
      host: priv({ [store]: { answers: { [q]: 2 }, guesses: { [q]: 1 }, importance: { [q]: 5 } } }),
      guest: priv({ [store]: { answers: { [q]: "__not_yet__" } } }),
    });
    expect(u).toEqual({
      [`${at}/answers/${q}/host`]: 2,
      [`${at}/guesses/${q}/host`]: 1,
      [`${at}/importance/${q}/host`]: 5,
      [`${at}/answers/${q}/guest`]: "__not_yet__",
    });
  });

  it("never copies answers from another part", () => {
    const o = l1[0];
    const u = publishUpdates("ABCD", slots, {
      host: priv({ [storeOf(o)]: { answers: { [o]: 3 } } }),
      guest: priv({ [storeOf(o)]: { answers: { [o]: 4 } } }),
    });
    expect(u).toEqual({});
  });

  it("leaves an answer private when the other one passed, and says nothing about it", () => {
    const u = publishUpdates("ABCD", slots, {
      host: priv({ [store]: { answers: { [q]: 3 }, guesses: { [q]: 1 } } }),
      guest: priv({}),
    });
    expect(u).toEqual({});
  });

  it("skips missing spaces and never writes null or object leaves", () => {
    const u = publishUpdates("ABCD", slots, {
      host: null,
      guest: priv({ [store]: { answers: { [q]: { nested: 1 } }, guesses: { [q]: null } } }),
    });
    expect(u).toEqual({});
  });

  describe("a question already open from the path", () => {
    const shared = { [store]: { answers: { [q]: { host: 2, guest: 4 } }, guesses: { [q]: { host: 4 } } } };
    it("writes nothing when both kept their answers", () => {
      const u = publishUpdates("ABCD", slots, {
        host: priv({ [store]: { answers: { [q]: 2 }, guesses: { [q]: 1 } } }),
        guest: priv({ [store]: { answers: { [q]: 4 } } }),
      }, shared);
      expect(u).toEqual({});
    });
    it("opens a changed answer and marks it changed", () => {
      const u = publishUpdates("ABCD", slots, {
        host: priv({ [store]: { answers: { [q]: 5 } } }),
        guest: priv({ [store]: { answers: { [q]: 4 } } }),
      }, shared);
      expect(u).toEqual({ [`${at}/answers/${q}/host`]: 5, [`${at}/changed/${q}/host`]: true });
    });
  });
});

describe("answering a check-in part again", () => {
  it("is only for Life right now", () => {
    for (const [s, parts] of Object.entries(LEVELS))
      parts.forEach((_, i) => expect(isCheckIn(s, i)).toBe(s === "right-now"));
    expect(isCheckIn("right-now", 99)).toBe(false);
  });
  it("closes the part, asks each of you again, and removes no answer", () => {
    const u = reopenUpdates("ABCD", "right-now", 0, ["u1", "u2"]);
    expect(u["sessions/ABCD/decks/right-now/done/0"]).toBeNull();
    expect(u["sessions/ABCD/decks/right-now/published/0"]).toBeNull();
    const first = LEVELS["right-now"][0][0];
    expect(u[`private/u1/ABCD/decks/${storeOf(first)}/via/${first}`]).toBeNull();
    expect(Object.keys(u).some((k) => k.includes("/answers/"))).toBe(false);
  });
});

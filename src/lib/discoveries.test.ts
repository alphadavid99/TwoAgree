import { describe, it, expect } from "vitest";
import { discoveries, answerText } from "./discoveries";
import { DECKS } from "./questions";
import { lvlQs } from "./leveling";
import { mergePrivate } from "./privacy";
import type { Aud } from "./aud";
import type { DeckData } from "./scoring";

const REL: Aud = { stage: "relationship" };
const SLUG = "everyday-life";
const L0 = lvlQs(SLUG, 0, REL);
const mc = L0.find((q) => q.type === "mc" && q.guessable && !q.who)!;
const scale = DECKS[SLUG].questions.find((q) => q.type === "scale")!;

// An opened part: both answers are in the session.
const revealed = (extra: Partial<DeckData>): Record<string, DeckData> => ({
  [SLUG]: { done: { 0: { host: true, guest: true } }, ...extra },
});

describe("discoveries", () => {
  it("surfaces a guess you got wrong as something you learned", () => {
    const out = discoveries(
      revealed({
        answers: { [mc.id]: { host: 0, guest: 1 } },
        guesses: { [mc.id]: { host: 0 } }, // host guessed guest would say 0
      }),
      "host",
      REL,
    );
    expect(out).toHaveLength(1);
    expect(out[0].theirAnswer).toBe(1);
    expect(out[0].yourGuess).toBe(0);
  });

  it("ignores guesses you got right — nothing was learned", () => {
    const out = discoveries(
      revealed({
        answers: { [mc.id]: { host: 0, guest: 1 } },
        guesses: { [mc.id]: { host: 1 } },
      }),
      "host",
      REL,
    );
    expect(out).toEqual([]);
  });

  it("is yours alone — your partner's wrong guess is their discovery", () => {
    const decks = revealed({
      answers: { [mc.id]: { host: 0, guest: 1 } },
      // Only the guest guessed, and wrongly: host said 0, guest predicted 1.
      guesses: { [mc.id]: { guest: 1 } },
    });
    expect(discoveries(decks, "host", REL)).toEqual([]);
    expect(discoveries(decks, "guest", REL)).toHaveLength(1);
  });

  // Your partner's answer reaches the session only when a part opens.
  it("stays out of parts that haven't opened for you both", () => {
    const mine = { decks: { [SLUG]: { answers: { [mc.id]: 0 }, guesses: { [mc.id]: 0 } } } };
    for (const done of [{ host: true }, { host: true, guest: true }]) {
      const m = mergePrivate({ decks: { [SLUG]: { done: { 0: done } } } }, mine, "host")!;
      expect(m.decks![SLUG].guesses![mc.id]).toEqual({ host: 0 });
      expect(discoveries(m.decks, "host", REL)).toEqual([]);
    }
  });

  it("counts one your path opened, with no part finished", () => {
    const deck = { answers: { [mc.id]: { host: 0, guest: 1 } }, guesses: { [mc.id]: { host: 0 } } };
    expect(discoveries({ [SLUG]: deck }, "host", REL).map((d) => d.q.id)).toEqual([mc.id]);
  });

  it("reads a guess against the answer they've since changed to", () => {
    const at = (guess: number) => revealed({
      answers: { [mc.id]: { host: 0, guest: 1 } },
      guesses: { [mc.id]: { host: guess } },
      changed: { [mc.id]: { guest: true } },
    });
    expect(discoveries(at(0), "host", REL).map((d) => d.theirAnswer)).toEqual([1]);
    expect(discoveries(at(1), "host", REL)).toEqual([]);
  });

  it("drops a guess that can't be shown as words (sentinel or retired option)", () => {
    const out = discoveries(
      revealed({
        answers: { [mc.id]: { host: 0, guest: 1 } },
        guesses: { [mc.id]: { host: 99 } }, // no such option
      }),
      "host",
      REL,
    );
    expect(out).toEqual([]);
  });

  it("is empty with nothing played", () => {
    expect(discoveries(undefined, "host", REL)).toEqual([]);
  });
});

describe("answerText", () => {
  it("names the end a scale answer leans toward instead of printing '4 / 5'", () => {
    expect(answerText(scale, 5)).toBe(scale.hi);
    expect(answerText(scale, 1)).toBe(scale.lo);
    expect(answerText(scale, 3)).toBe("somewhere in the middle");
  });

  it("uses the chosen option's own words for a multiple choice", () => {
    expect(answerText(mc, 1)).toBe(mc.opts![1]);
  });
});

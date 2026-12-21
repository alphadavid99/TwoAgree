import { describe, it, expect } from "vitest";
import { shareTopic, SENSITIVE_DECKS, SENSITIVE_STEPS } from "./shareTopic";
import { DECKS, ORDER } from "./questions";
import { PATH_STEPS } from "../data/path.generated";
import { levelList, topicsFor } from "./leveling";
import type { Aud } from "./aud";

const GENERIC = { en: "A TwoAgree conversation", fr: "Une conversation TwoAgree" };

describe("shareTopic — what a shared card says about the topic", () => {
  it("never names sex, feelings, the two of you or a contested issue", () => {
    for (const slug of ["love-sex", "feelings-stress", "big-issues", "us", "right-now"]) {
      expect(SENSITIVE_DECKS.has(slug), slug).toBe(true);
    }
    for (const slug of SENSITIVE_DECKS) {
      expect(ORDER, `${slug} is a topic`).toContain(slug);
      for (const lang of ["en", "fr"] as const) expect(shareTopic(slug, lang, 0)).toBe(GENERIC[lang]);
    }
  });

  it("nor the path steps that go through them", () => {
    for (const step of ["us", "conflict", "big-issues", "trust", "sex", "sharing"]) {
      expect(SENSITIVE_STEPS.has(step), step).toBe(true);
    }
    for (const step of SENSITIVE_STEPS) {
      expect(PATH_STEPS.map((s) => s.key), `${step} is a step`).toContain(step);
      expect(shareTopic(step, "en")).toBe(GENERIC.en);
      expect(shareTopic(step, "fr")).toBe(GENERIC.fr);
    }
  });

  it("names everything else, with the part when there are several", () => {
    expect(shareTopic("fun", "en", 0)).toBe("Fun · Part 1");
    expect(shareTopic("work-money", "en")).toBe(DECKS["work-money"].name);
    expect(shareTopic("work-money", "en", 1)).toBe(`${DECKS["work-money"].name} · Part 2`);
    expect(shareTopic("work-money", "fr", 1)).toMatch(/ · Partie 2$/);
    expect(shareTopic("money", "en", undefined, undefined, true)).toBe("Money");
  });

  it("calls a path step by the step's name, even when a topic has the same key", () => {
    const wrong = PATH_STEPS.filter((s) => !SENSITIVE_STEPS.has(s.key))
      .map((s) => [s.name, shareTopic(s.key, "en", undefined, undefined, true)])
      .filter(([step, label]) => step !== label);
    expect(wrong).toEqual([]);
  });

  it("numbers the part as the couple sees it, not by its place in the bank", () => {
    // Friends don't see every part, so a later part's number moves down.
    const friends: Aud = { stage: "friends" };
    const slug = topicsFor(friends).find(
      (s) => !SENSITIVE_DECKS.has(s) && levelList(s, friends).some((l, i) => l !== i),
    )!;
    expect(slug).toBeTruthy();
    levelList(slug, friends).forEach((lvl, i) => {
      expect(shareTopic(slug, "en", lvl, friends)).toBe(`${DECKS[slug].name} · Part ${i + 1}`);
    });
  });

  it("says nothing about a topic it doesn't know, like one from before", () => {
    expect(shareTopic("fun-icebreakers", "en", 0)).toBe(GENERIC.en);
  });
});

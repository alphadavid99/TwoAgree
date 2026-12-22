import { describe, it, expect } from "vitest";
import {
  asTheirs,
  firstName,
  forGuess,
  isLegacyWho,
  isUnnamed,
  isWho,
  namesFor,
  optIndex,
  optText,
  optValue,
  withNames,
} from "./who";
import { scoreQ } from "./scoring";
import { DECKS, ORDER, questionOf, type Question } from "./questions";
import { STAGE_KEYS, forStage, isAsked } from "./aud";

const ALL = ORDER.flatMap((s) => DECKS[s].questions);
/** Every question as each stage words it. */
const WORDED = STAGE_KEYS.flatMap((stage) =>
  ALL.filter((q) => isAsked(q, { stage, children: true })).map((q) => ({ stage, q: forStage(q, stage) })),
);
const textOf = (q: Question) => [q.q, q.qGuess, ...(q.opts ?? []), q.lo, q.hi, ...(q.steps ?? [])].filter((x): x is string => !!x);

const cooking = questionOf("HOME-012")!;
const names = { host: "Sarah Placeholder", guest: "Judah" };

describe("which-of-you questions", () => {
  it("show both names, in the same order, whoever is looking", () => {
    // Both phones build the options from the session's host and guest, never
    // from "me" and "them", so Sarah and Judah see one list.
    const list = [
      "Mostly Sarah",
      "Mostly Judah",
      "Split roughly equally",
      "Whoever enjoys it or is better at it",
      "Whoever has more time",
    ];
    expect(withNames(cooking, names).opts).toEqual(list);
    for (const me of ["host", "guest"] as const) {
      const q = withNames(cooking, { ...names, me });
      expect(q.opts).toEqual(list);
      expect(asTheirs(q).opts).toEqual(list);
    }
  });

  it("store who was picked, not the position", () => {
    expect(optValue(cooking, 0)).toBe("host");
    expect(optValue(cooking, 1)).toBe("guest");
    expect(optValue(cooking, 2)).toBe(2);
    expect(optIndex(cooking, "guest")).toBe(1);
    expect(optText(withNames(cooking, names), "host")).toBe("Mostly Sarah");
  });

  it("matching answers score as agreed, from both sides", () => {
    const deck = { answers: { [cooking.id]: { host: "host" as const, guest: "host" as const } } };
    expect(scoreQ(cooking, deck, "host").verdict).toBe("Agreed");
    expect(scoreQ(cooking, deck, "guest").verdict).toBe("Agreed");
    const differ = { answers: { [cooking.id]: { host: "host" as const, guest: "guest" as const } } };
    expect(scoreQ(cooking, differ, "guest").verdict).toBe("Worth a chat");
  });

  it("an answer to the old Him / Her wording can't be read, and is flagged to re-ask", () => {
    expect(optIndex(cooking, 0)).toBeNull();
    expect(optText(cooking, 1)).toBeUndefined();
    expect(isLegacyWho(cooking, 0)).toBe(true);
    expect(isLegacyWho(cooking, 2)).toBe(false);
    expect(isLegacyWho(cooking, "host")).toBe(false);
  });

  it("leaves every other question alone, including husband/wife roles", () => {
    const roles = ALL.find((q) => !q.who && q.opts?.[0] === "The husband")!;
    const named = withNames(roles, names);
    expect(named.q).toBe(roles.q);
    expect(named.opts).toEqual(roles.opts);
    expect(optValue(roles, 0)).toBe(0);
    expect(isLegacyWho(roles, 0)).toBe(false);
  });

  it("are exactly the ones that name the two of you, at every stage, and no Him / Her is left", () => {
    expect(ALL.filter(isWho).length).toBeGreaterThan(0);
    for (const { stage, q } of WORDED) {
      const at = `${q.id}, ${stage}`;
      expect(/\{[AB]\}/.test(JSON.stringify(textOf(q))), at).toBe(isWho(q));
      if (isWho(q)) {
        // The first two choices are stored by person, so they must stay these two.
        expect(q.opts![0], at).toContain("{A}");
        expect(q.opts![1], at).toContain("{B}");
        expect(q.opts!.slice(2).some((o) => /\{[AB]\}/.test(o)), at).toBe(false);
      }
      // "Him" for God and "her role" in a belief about roles are fine; an option
      // that just names Him or Her as one of you is not.
      expect((q.opts ?? []).some((o) => /^(mostly |mainly )?(him|her)$/i.test(o.trim())), at).toBe(false);
    }
  });
});

describe("who's speaking: the partner is named, never 'me'", () => {
  const names = { host: "Sarah Placeholder", guest: "Judah", me: "host" as const };
  const chosen = questionOf("NEW-168")!;

  it("names your partner in the question, and in your own choices", () => {
    const q = withNames(chosen, names);
    expect(q.q).toBe("What makes you feel most emotionally chosen by Judah?");
    expect(q.opts?.[0]).toBe("When Judah prioritises time with me");
  });

  it("shows your partner's answer in their words", () => {
    const q = withNames(chosen, names);
    expect(asTheirs(q).opts?.[0]).toBe("When Sarah prioritises time with me");
    expect(asTheirs(q).q).toBe(q.q);
  });

  it("asks the guess about your partner, with their choices", () => {
    const g = forGuess(withNames(chosen, names));
    expect(g.q).toBe("What makes Judah feel most emotionally chosen by you?");
    expect(g.opts?.[0]).toBe("When Sarah prioritises time with me");
  });

  it("reads the same from the other phone", () => {
    const q = withNames(questionOf("CONF-036")!, { ...names, me: "guest" });
    expect(q.q).toBe("How readily would you ask Sarah for help?");
    expect(forGuess(q).q).toBe("How readily would Sarah ask you for help?");
  });

  it("names people in a stage's own wording too", () => {
    const q: Question = {
      id: "X-001", type: "mc", depth: 1, guessable: true, opts: ["With {P}", "Alone"],
      q: "Where would you go with {P}?", qGuess: "Where would {P} go with you?",
      stageWording: { friends: { q: "Where would you meet {P}?", qGuess: "Where would {P} meet you?" } },
    };
    const shown = withNames(forStage(q, "friends"), names);
    expect(shown.q).toBe("Where would you meet Judah?");
    expect(forGuess(shown).q).toBe("Where would Judah meet you?");
    expect(asTheirs(shown).opts?.[0]).toBe("With Sarah");
  });

  it("falls back to the question itself on the guess screen when a stage gives no guess wording", () => {
    const q: Question = {
      id: "X-002", type: "scale", depth: 1, guessable: true, lo: "No", hi: "Yes",
      q: "Would you move for {P}?", qGuess: "Would {P} move for you?",
      stageWording: { friends: { q: "Would you move for the person you marry?" } },
    };
    expect(forGuess(withNames(forStage(q, "friends"), names)).q).toBe("Would you move for the person you marry?");
  });

  it("leaves no question in the bank speaking as I or me, at any stage", () => {
    for (const { stage, q } of WORDED) {
      const at = `${q.id}, ${stage}`;
      expect(/\b(I|me|my|mine)\b/.test(q.q), at).toBe(false);
      expect(/\b(I|me|my|mine)\b/.test(q.qGuess ?? ""), at).toBe(false);
      if (q.guessable && q.q.includes("{P}")) expect(q.qGuess, at).toBeTruthy();
    }
  });

  it("leaves no placeholder on screen, from either phone, on any screen", () => {
    for (const { stage, q } of WORDED) {
      for (const me of ["host", "guest"] as const) {
        const mine = withNames(q, { ...names, me });
        for (const shown of [mine, asTheirs(mine), forGuess(mine)]) {
          expect(textOf(shown).filter((x) => /[{}]/.test(x)), `${q.id}, ${stage}, ${me}`).toEqual([]);
        }
      }
    }
  });
});

describe("names before your partner has joined", () => {
  it("a fallback isn't a name, for a couple or for friends", () => {
    for (const n of ["your partner", "Your friend", "votre partenaire", "votre ami"]) {
      expect(isUnnamed(n), n).toBe(true);
      expect(firstName(n)).toBe(n);
    }
    expect(isUnnamed("Judah")).toBe(false);
    expect(firstName("Sarah Placeholder")).toBe("Sarah");
  });

  it("the session's own names win over what this phone has", () => {
    expect(namesFor({ guest: { name: "Judah" } }, "host", "Sarah", "your partner")).toEqual({
      host: "Sarah",
      guest: "Judah",
      me: "host",
    });
    expect(namesFor(undefined, "guest", "Judah", "your friend")).toEqual({ host: "your friend", guest: "Judah", me: "guest" });
  });

  it("an unnamed partner reads whole in a question, never just 'your'", () => {
    const q: Question = { id: "X-003", type: "open", depth: 1, q: "What about {P} makes you proud?" };
    for (const n of ["your partner", "your friend"]) {
      expect(withNames(q, { host: "Sarah", guest: n, me: "host" }).q).toBe(`What about ${n} makes you proud?`);
    }
  });
});

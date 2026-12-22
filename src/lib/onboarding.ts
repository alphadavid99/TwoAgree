// Onboarding config (brief 2 Part B). Screen order and copy live here, not
// hardcoded in components — this flow WILL change, and §9 requires it be config.
import { DECKS, type Stage } from "./questions";
import { deckDepth, deckDepthWord, levelsOf } from "./leveling";
import type { Aud } from "./aud";

export type OnbStage = Stage;

// Onboarding warm-ups — the "how well do you know each other?" hook. Each is
// answered, then guessed for the other person, so they must all be guessable,
// and asked at every stage.
//
// CONSTRAINT: together they are exactly the first part of Fun, in its order
// (data/decks.json). Onboarding marks that part finished, and its reveal shows
// that part; a question outside it would be answered and never shown.
export const STARTER_QIDS = DECKS.fun.parts[0].qids;

// The four stages (docs/split/DECISIONS.md), chosen when you start and kept on
// the session.
export const ONB_STAGES: { key: OnbStage; en: string; fr: string }[] = [
  { key: "friends", en: "Friends", fr: "Amis" },
  { key: "relationship", en: "In a relationship", fr: "En couple" },
  { key: "engaged", en: "Engaged", fr: "Fiancés" },
  { key: "married", en: "Married", fr: "Mariés" },
];

// A7 — five stage-keyed conversations (§A7). Each is a suggestion, never a gate;
// "See all" is one tap away.
const A7_SETS: Record<OnbStage, string[]> = {
  friends: ["fun", "faith", "character", "hopes", "big-issues"],
  relationship: ["fun", "faith", "character", "us", "hopes"],
  engaged: ["everyday-life", "family", "work-money", "marriage-roles", "love-sex"],
  married: ["fun", "feelings-stress", "work-money", "right-now", "love-sex"],
};

export interface A7Card {
  slug: string;
  name: string;
  depth: [string, string]; // depth word [en, fr]
  hook: string; // live question text, resolved at build time
  count: number;
}

// The five cards for a stage, ordered Warm-up → Hardest, each carrying its hook
// question from the bank in that stage's words (never hand-copied).
export function a7Cards(stage: OnbStage): A7Card[] {
  const aud: Aud = { stage };
  return [...A7_SETS[stage]]
    .sort((a, b) => deckDepth(a, aud) - deckDepth(b, aud))
    .map((slug) => {
      const d = DECKS[slug];
      const qs = levelsOf(slug, aud).flat();
      const hook = qs.find((q) => q.id === d.hook?.id) ?? qs[0];
      return {
        slug,
        name: d.name,
        depth: deckDepthWord(slug, aud),
        // A teaser, before anyone's named: {P} reads "your partner".
        hook: hook.q.replaceAll("{P}", stage === "friends" ? "your friend" : "your partner"),
        count: qs.length,
      };
    });
}

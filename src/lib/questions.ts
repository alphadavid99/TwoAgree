// The TwoAgree question bank — the app's stable import surface.
//
// The bank is NOT authored here. The single source of truth is the repo-owned
// JSON in `data/questions.json` (+ `data/decks.json` for the topics and their
// parts); the typed data below is regenerated from it by
// `npm run build:questions`, which validates the bank and writes
// `src/data/questions.generated.ts`. See CLAUDE.md §9.
//
// A topic is a "deck" in code. Where a question's answers are KEPT can differ
// from the topic it is in: a question that was in the bank before the topics
// keeps its answers under its old deck (`store`), so nobody's answers moved.
import { DECKS, ORDER, RETIRED, type Question } from "../data/questions.generated";
import { forStage, type Aud } from "./aud";

export type { QuestionType, Question, Deck, Stage, StageWording } from "../data/questions.generated";
export { ORDER, DECKS, RETIRED };

const BY_ID = new Map<string, { q: Question; slug: string }>();
for (const slug of Object.keys(DECKS)) for (const q of DECKS[slug].questions) BY_ID.set(q.id, { q, slug });

/** A live question by id, in a stage's words when `aud` is given. */
export function questionOf(qid: string, aud?: Aud): Question | undefined {
  const q = BY_ID.get(qid)?.q;
  return q && aud ? forStage(q, aud.stage) : q;
}

/** The topic a question is in. */
export const deckOf = (qid: string): string | undefined => BY_ID.get(qid)?.slug;

/** The deck a question's answers are kept under, in the database. */
export function storeOf(qid: string): string | undefined {
  const e = BY_ID.get(qid);
  return e && (e.q.store ?? e.slug);
}

/**
 * A two-ended scale or a rating (`format`) is asked about you, then about your
 * partner. A third step, "where would your partner put you?", was tried and
 * found confusing (Dave and MRL, 25 Dec 2026); it is switched off here. What
 * was answered then is kept, and shown nowhere.
 */
export const ASKS_HOW_SEEN: boolean = false;

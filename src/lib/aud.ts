// Who is asking and answering: the couple's stage, and whether either of them
// already has children. Both are kept on the session (docs/split/DECISIONS.md),
// and together they decide which questions are asked and in what words:
//
//  - a question lists the stages it is asked at (none listed means all four);
//  - `showIf: "hasChildren"` keeps a question back until they've said so;
//  - `stageWording` gives a stage its own words. It never changes how many
//    choices there are, their order or what they mean, so an answer given at
//    one stage still holds at the next.
import type { Question, Stage } from "../data/questions.generated";
import type { Session } from "../types";

export interface Aud {
  stage: Stage;
  /** Either of you already has children. */
  children?: boolean;
}

export const STAGE_KEYS: Stage[] = ["friends", "relationship", "engaged", "married"];

/** Before a couple exists (previews), or when their stage was never asked. */
export const DEFAULT_AUD: Aud = { stage: "relationship" };

/** A stored stage as one of the four. Sessions from before Dec 2026 may hold
 *  "dating" (now "relationship") or "blended" (a married couple). */
export function toStage(v: unknown): Stage | null {
  if (v === "dating") return "relationship";
  if (v === "blended") return "married";
  return STAGE_KEYS.includes(v as Stage) ? (v as Stage) : null;
}

export function audOf(s: Pick<Session, "stage" | "children"> | null | undefined): Aud {
  return { stage: toStage(s?.stage) ?? DEFAULT_AUD.stage, children: s?.children === true };
}

export const audKey = (a: Aud): string => `${a.stage}${a.children ? "+" : ""}`;

/** Is this question asked of these two? */
export function isAsked(q: Question, a: Aud): boolean {
  if (q.stages && !q.stages.includes(a.stage)) return false;
  return q.showIf !== "hasChildren" || a.children === true;
}

/** A question in one stage's own words. `worded` marks that its text isn't
 *  the usual one, so a translation of the usual one doesn't apply. */
export type Worded = Question & { worded?: true };

const cache = new Map<string, Worded>();

export function forStage(q: Question, stage: Stage): Worded {
  const w = q.stageWording?.[stage];
  if (!w) return q;
  const key = `${q.id}|${stage}`;
  const hit = cache.get(key);
  if (hit) return hit;
  const { steps, qGuess, ...rest } = q;
  const out: Worded = { ...rest, ...w, worded: true };
  // The usual guess wording belongs to the usual question. Where a stage words
  // the question its own way and gives no guess wording, the guess screen
  // shows the question your partner was asked.
  if (qGuess && !w.q) out.qGuess ??= qGuess;
  // What each point of a scale means, unless the ends changed or it still
  // speaks of the two of you as a couple.
  const speaksOfUs = w.q && steps?.some((s) => /\b(us|our|we)\b/i.test(s));
  if (steps && !w.lo && !w.hi && !speaksOfUs) out.steps = steps;
  cache.set(key, out);
  return out;
}

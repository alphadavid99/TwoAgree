// The path — client-side helpers. The path is a SEQUENCER over the question
// bank: it never stores answers in a shape of its own. Each step is seven
// questions and then an open bonus one, fixed for the couple's stage
// (data/path.json, docs/split/DECISIONS.md); its answers are kept with the
// question, so one answered here is never asked cold in a conversation.
//
// The steps the couple are on come from their session (sessions/{code}/path,
// laid by generatePath), so a change to the bank never moves a path under them.
// Only a question no longer asked is replaced, in steps neither has finished.
import { questionOf, deckOf, type Question } from "./questions";
import type { DeckData, Role } from "./scoring";
import { agreeQuestions, knowScore, scoreQ, isNotYet, type Verdict } from "./scoring";
import { audOf } from "./aud";
import type { Session, PathStepData } from "../types";
import { PATH_STEPS, type PathStepMeta } from "../data/path.generated";

export { questionOf, deckOf };

/** The path's shape. Steps of an older one are replaced by generatePath. */
export const PATH_VERSION = 2;

/** Questions in a step before its bonus one. */
export const PER_STEP = 7;

/** Friends have conversations only. */
export const hasPath = (session: Session | null | undefined): boolean => audOf(session).stage !== "friends";

export const pathReady = (session: Session | null): boolean =>
  session?.path?.version === PATH_VERSION &&
  Object.keys(session.path.steps ?? {}).length > 0 &&
  // The stage was put right before either of you had finished a step: the
  // server lays the right one (functions/src/layPath.ts needsPath).
  (session.path.stage === undefined || session.path.stage === audOf(session).stage || !!session.pathDone);

/** A step ahead of you both holds a question that has been replaced: the server
 *  puts the new one in (functions/src/layPath.ts). */
export const pathStale = (session: Session | null): boolean =>
  !!session &&
  pathReady(session) &&
  orderedSteps(session).some(({ index, data }) => !session.pathDone?.[String(index)] && data.qids.some((id) => !questionOf(id)));

// Step display metadata (name, glyph, verse, what it's about), keyed by key.
export const stepMeta = (key: string): PathStepMeta | undefined => PATH_STEPS.find((s) => s.key === key);

export const LOOKOUT = "lookout";

/** A step's questions in order, in the couple's stage's words, bonus last. */
export function stepQuestions(session: Session, step: PathStepData): Question[] {
  const aud = audOf(session);
  return step.qids.map((id) => questionOf(id, aud)).filter((q): q is Question => !!q);
}

/** The step's bonus: the open question after its seven, never scored. */
export const bonusOf = (step: PathStepData): string | undefined => step.qids[PER_STEP];

/** Things to share: nothing in it is scored or guessed. */
export const isShareStep = (step: PathStepData): boolean => step.mechanic === "noguess";

// The answers behind a step's questions, gathered from their topics into one
// DeckData. This is what feeds the reveal and the scoring.
export function stepDeckData(session: Session, step: PathStepData): DeckData {
  const out: DeckData = {};
  for (const qid of step.qids) {
    const d = session.decks?.[deckOf(qid) ?? ""];
    if (!d) continue;
    for (const kind of ["answers", "guesses", "expects", "importance", "changed", "talks", "mine", "mineImportance", "via"] as const) {
      const v = d[kind]?.[qid];
      if (v != null) (((out as Record<string, Record<string, unknown>>)[kind] ??= {})[qid] = v);
    }
  }
  // Always there, so "have you met this here?" is answered from it.
  out.via ??= {};
  return out;
}

export const stepDoneBy = (session: Session, index: number, role: Role): boolean =>
  session.pathDone?.[String(index)]?.[role] === true;

// A step opens once you've both finished it and the server has opened it.
export const stepRevealable = (session: Session, index: number): boolean =>
  session.pathPublished?.[String(index)] === true;

// You've opened it, so its lamp is lit on your map. Each of you opens a step
// for yourself: your partner seeing it first doesn't take the moment from you
// (it comes from your private space, lib/privacy.ts mergePrivate).
export const lampLit = (session: Session, index: number): boolean =>
  session.pathLamps?.[String(index)] === true;

// The step list, ordered, as {index, data}. The Lookout has no data node.
export function orderedSteps(session: Session): { index: number; data: PathStepData }[] {
  const steps = session.path?.steps ?? {};
  return Object.keys(steps)
    .map(Number)
    .filter((i) => steps[String(i)])
    .sort((a, b) => a - b)
    .map((index) => ({ index, data: steps[String(index)] }));
}

/** The keys along the path, the Lookout last: what the map draws. */
export const pathKeys = (session: Session): string[] => [...orderedSteps(session).map((s) => s.data.key), LOOKOUT];

// The first step you haven't opened yet: where you are.
// The step count (all done → at the Lookout) when the whole path is behind them.
export function currentIndex(session: Session): number {
  const steps = orderedSteps(session);
  for (const { index } of steps) if (!lampLit(session, index)) return index;
  return steps.length;
}

// ---- The whole path (the Lookout) ------------------------------------------
// The steps added up, as counts, with the questions they saw differently
// listed: never one percentage over the lot.

export type Waypoint = {
  index: number;
  key: string;
  name: string;
  glyph: string;
  /** Of the questions here where agreement matters: how many you agreed on. */
  agreed: number;
  counted: number;
  /** The rest of them. */
  different: { q: Question; verdict: Verdict }[];
};

export type JourneyStats = {
  agreed: number;
  counted: number;
  /** Guesses right, over guesses made. */
  right: number;
  guesses: number;
  walked: number;
  total: number;
  steps: Waypoint[];
};

/** Every finished step's questions and answers as one deck. */
export function journeyDeck(session: Session): { deck: DeckData; qs: Question[] } {
  const deck: DeckData = {};
  const qs: Question[] = [];
  for (const { index, data } of orderedSteps(session)) {
    if (!lampLit(session, index)) continue;
    for (const [kind, v] of Object.entries(stepDeckData(session, data)))
      Object.assign(((deck as Record<string, object>)[kind] ??= {}), v);
    const own = stepQuestions(session, data);
    // Things to share stays unscored here too, whatever the question is worth
    // in a conversation.
    qs.push(...(isShareStep(data) ? own.map((q) => ({ ...q, matters: false, guessable: false, disclosure: true })) : own));
  }
  return { deck, qs };
}

export function journeyStats(session: Session, role: Role): JourneyStats {
  const all = orderedSteps(session);
  const steps: Waypoint[] = [];
  let right = 0;
  let guesses = 0;
  for (const { index, data } of all) {
    if (!lampLit(session, index)) continue;
    const meta = stepMeta(data.key);
    if (!meta || isShareStep(data)) continue;
    const deck = stepDeckData(session, data);
    const qs = stepQuestions(session, data);
    const know = knowScore(qs, deck, role);
    right += know.right;
    guesses += know.made;
    const scored = agreeQuestions(qs, deck).map((q) => ({ q, verdict: scoreQ(q, deck, role).verdict }));
    if (!scored.length) continue;
    const different = scored.filter((x) => !sameSide(x.verdict));
    steps.push({
      index,
      key: data.key,
      name: meta.name,
      glyph: meta.glyph,
      agreed: scored.length - different.length,
      counted: scored.length,
      different,
    });
  }
  return {
    agreed: steps.reduce((n, s) => n + s.agreed, 0),
    counted: steps.reduce((n, s) => n + s.counted, 0),
    right,
    guesses,
    walked: all.filter((s) => lampLit(session, s.index)).length,
    total: all.length,
    steps,
  };
}

const sameSide = (v: Verdict) => v === "Agreed" || v === "Complementary";

/** Did the two of you both answer anything here? */
export const anyJoint = (qs: Question[], deck: DeckData): boolean =>
  qs.some((q) => {
    const a = deck.answers?.[q.id];
    return a?.host != null && a?.guest != null && !isNotYet(a.host) && !isNotYet(a.guest);
  });

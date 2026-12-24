/**
 * The couple's path (docs/split/DECISIONS.md): one fixed set of steps per
 * stage, the same for every couple at that stage. Each step is seven questions
 * and an open bonus one, last. Which questions, and their order, come from the
 * bank (path.generated.ts); this only writes them out for one session, so a
 * later change to the bank never moves a path a couple are already on. The one
 * exception: a question that is no longer asked is replaced in any step neither
 * of them has finished (retiredSteps), or the step would be a question short.
 *
 * Pure, so it can be tested without the admin SDK.
 */
import { PATHS, SHARE_STEPS, type PathStage } from "./path.generated.js";
import { BANK, LEVELS } from "./questionBank.generated.js";

export const PATH_VERSION = 2;

export interface PathStep {
  key: string;
  /** "noguess": nothing in the step is scored or guessed (Things to share). */
  mechanic: "guess" | "noguess";
  qids: string[];
}

export interface Path {
  version: number;
  stage: PathStage;
  steps: Record<number, PathStep>;
}

/** The path a stored stage walks, or why there isn't one. Sessions from before
 *  Dec 2026 can hold "dating" or "blended" (mirrors src/lib/aud.ts toStage). */
export function pathStage(stage: unknown): PathStage | "friends" | null {
  if (stage === "dating") return "relationship";
  if (stage === "blended") return "married";
  return stage === "friends" || stage === "relationship" || stage === "engaged" || stage === "married" ? stage : null;
}

export function layPath(stage: PathStage): Path {
  return {
    version: PATH_VERSION,
    stage,
    steps: Object.fromEntries(
      PATHS[stage].map((s, i) => [
        i,
        { key: s.key, mechanic: SHARE_STEPS.includes(s.key) ? "noguess" : "guess", qids: [...s.qids, s.bonus] },
      ]),
    ) as Record<number, PathStep>,
  };
}

// Everything in the session that belongs to the path it was on.
const PATH_NODES = ["path", "pathDone", "pathLamps", "pathPublished", "pathPick"] as const;

type PathNodes = Partial<Record<(typeof PATH_NODES)[number], unknown>> & { pathBefore?: Record<string, unknown> };

type LaidPath = { version?: number; stage?: string; steps?: Record<string, { key?: string; qids?: string[] } | null> };

/** The steps still ahead of them both that hold a question no longer asked. */
function retiredSteps(session: PathNodes): string[] {
  const p = session.path as LaidPath | null | undefined;
  const done = session.pathDone as Record<string, unknown> | null | undefined;
  return Object.entries(p?.steps ?? {}).flatMap(([i, step]) =>
    step && done?.[i] == null && step.qids?.some((qid) => !BANK[qid]) ? [i] : [],
  );
}

/** Is there a path to lay: none yet, an older one, or one for another stage
 *  that neither of you has finished a step of (the stage was put right)? Or a
 *  step ahead with a question that has been replaced? */
export function needsPath(session: PathNodes, stage: PathStage): boolean {
  const p = session.path as { version?: number; stage?: string } | null | undefined;
  return (
    p?.version !== PATH_VERSION ||
    (p.stage != null && p.stage !== stage && session.pathDone == null) ||
    retiredSteps(session).length > 0
  );
}

/**
 * The session with a new path laid, for one transaction over it (both of you
 * can ask at the same moment). A couple on an older path move to the new
 * steps: where they'd got to is kept under pathBefore, never deleted, and
 * every answer they gave stays with its question, so the new path shows it
 * and asks them to keep or change it. Undefined when there's nothing to do.
 */
export function withPath<S extends PathNodes>(session: S, stage: PathStage, now: number): S | undefined {
  if (!needsPath(session, stage)) return undefined;
  const laid = session.path as LaidPath | null | undefined;
  // The path is right but for replaced questions: only those steps change.
  if (laid?.version === PATH_VERSION && (laid.stage == null || laid.stage === stage || session.pathDone != null)) {
    const specs = PATHS[(laid.stage as PathStage | undefined) ?? stage] ?? [];
    const steps = { ...laid.steps };
    for (const i of retiredSteps(session)) {
      const spec = specs.find((x) => x.key === steps[i]?.key);
      if (spec) steps[i] = { ...steps[i], qids: [...spec.qids, spec.bonus] };
    }
    return { ...session, path: { ...laid, steps } };
  }
  const out: PathNodes = { ...session };
  if (session.path && (session.path as { version?: number }).version !== PATH_VERSION) {
    const before: Record<string, unknown> = {};
    for (const node of PATH_NODES) {
      if (session[node] != null) before[node] = session[node];
      delete out[node];
    }
    out.pathBefore = { ...session.pathBefore, [now]: before };
  }
  out.path = { generatedAt: now, ...layPath(stage) };
  return out as S;
}

type DeckFlags = { done?: Record<string, unknown>; published?: Record<string, unknown> };

/** Does this part ask something at `to` that it didn't at `from`? */
const grows = (slug: string, level: string, from: string, to: string): boolean =>
  (LEVELS[slug]?.[Number(level)] ?? []).some((qid) => {
    const at = BANK[qid]?.stages;
    return !!at && at.includes(to) && !at.includes(from);
  });

/**
 * The session with its stage put right: the person who joins confirms what
 * their partner chose, or changes it. Undefined once either of you has
 * finished a step of the path, because its steps are the stage's (one on an
 * older path doesn't count: that path is replaced anyway). A part one
 * of you had finished that has more questions at the new stage is open to them
 * again, or the new ones would never be asked; the answers they gave are kept.
 */
export function withStage<
  S extends { stage?: unknown; decks?: Record<string, DeckFlags>; path?: unknown; pathDone?: unknown },
>(
  session: S,
  stage: PathStage | "friends",
): S | undefined {
  const from = pathStage(session.stage);
  if (from === stage) return session;
  const current = (session.path as { version?: number } | null | undefined)?.version === PATH_VERSION;
  if (from && current && session.pathDone != null) return undefined;
  // With no stage yet, they were asked a couple in a relationship's questions
  // (DEFAULT_AUD in src/lib/aud.ts).
  const askedAt = from ?? "relationship";
  const decks = Object.fromEntries(
    Object.entries(session.decks ?? {}).map(([slug, deck]) => {
      if (!deck?.done) return [slug, deck];
      const done = Object.entries(deck.done).filter(([l]) => !!deck.published?.[l] || !grows(slug, l, askedAt, stage));
      return [slug, { ...deck, done: Object.fromEntries(done) }];
    }),
  );
  return { ...session, stage, ...(session.decks ? { decks } : {}) };
}

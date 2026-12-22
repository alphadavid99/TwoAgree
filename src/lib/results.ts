// Shared "where you landed" maths — used by both the Results tab and the
// Home stat tiles / recent-reveals rows so the numbers can never disagree.
import { ORDER } from "./questions";
import { completedLevels, revealedQs } from "./progress";
import { agreeBasis, overall, weightedStats, knowScore, other, type DeckData, type Role } from "./scoring";
import { nLevels } from "./leveling";
import type { Aud } from "./aud";
import type { Session } from "../types";

// Solo-first (brief §6): how many questions you've answered that your partner
// hasn't yet — the count behind "N answers waiting for Judah". Works before the
// partner has even joined (all your answers are then waiting), and is honest
// progress, never a nag. Iterates the stored answers directly, no bank needed.
export function answersWaiting(decks: Session["decks"], role: Role): number {
  const o = other(role);
  let n = 0;
  for (const slug in decks) {
    const answers = decks[slug]?.answers ?? {};
    for (const qid in answers) {
      const a = answers[qid];
      if (a?.[role] != null && a[o] == null) n++;
    }
  }
  return n;
}

export type DeckRow = {
  slug: string;
  /** How far you agree; null when nothing opened here counts towards it. */
  pct: number | null;
  known: number | null; // guess-accuracy % for this topic (null = no guesses yet)
  lvls: number; // parts you've both finished
  of: number; // parts in the topic
  /** Questions behind pct. */
  basis: number;
};

/** The questions of each path step you've both opened, on this path or an
 *  earlier one (functions/src/layPath.ts pathBefore). */
export const openedSteps = (session: Session): string[][] =>
  [session, ...Object.values(session.pathBefore ?? {})].flatMap((p) =>
    Object.entries(p.path?.steps ?? {}).flatMap(([i, s]) => (p.pathPublished?.[i] ? [s?.qids ?? []] : [])),
  );

/**
 * Is this a conversation you've had, or a topic your path has only touched?
 * What you opened before the topics were regrouped (Dec 2026) has no finished
 * part here, so it's the questions that tell: any that no step of your path
 * opened came from talking.
 */
export function hadConversation(session: Session, slug: string, role: Role, aud: Aud): boolean {
  const deck = session.decks?.[slug];
  if (completedLevels(slug, deck, role, aud).length) return true;
  const walked = new Set(openedSteps(session).flat());
  return revealedQs(slug, deck, role, aud).some((q) => !walked.has(q.id));
}

// One row per topic with something you've both answered and opened, from a
// conversation or from your path, plus the two figures over all of them:
// overallPct (agreement) and knownPct (guess accuracy). overallPct is a
// weighted mean over every question that counts, across all topics, so it's a
// true question-level mean, not an average of averages. knownPct is the same
// idea over guesses (total right / total made).
export function revealedRows(
  decks: Session["decks"],
  role: Role,
  aud: Aud,
): {
  rows: DeckRow[];
  overallPct: number | null;
  knownPct: number | null;
  /** Questions behind overallPct; guesses behind knownPct (scoring v2 counts). */
  basis: number;
  right: number;
  made: number;
} {
  let basis = 0;
  let weightedSum = 0;
  let weightSum = 0;
  let rightSum = 0;
  let madeSum = 0;
  const rows: DeckRow[] = [];
  for (const slug of ORDER) {
    const deck: DeckData = decks?.[slug] ?? {};
    const qs = revealedQs(slug, deck, role, aud);
    if (!qs.length) continue;
    const { weighted, weight } = weightedStats(qs, deck, role);
    const know = knowScore(qs, deck, role);
    const n = agreeBasis(qs, deck);
    rows.push({
      slug,
      pct: overall(qs, deck, role),
      known: know.pct,
      lvls: completedLevels(slug, deck, role, aud).length,
      of: nLevels(slug, aud),
      basis: n,
    });
    basis += n;
    weightedSum += weighted;
    weightSum += weight;
    rightSum += know.right;
    madeSum += know.made;
  }
  return {
    rows,
    overallPct: weightSum ? Math.round((weightedSum / weightSum) * 100) : null,
    knownPct: madeSum ? Math.round((rightSum / madeSum) * 100) : null,
    basis,
    right: rightSum,
    made: madeSum,
  };
}

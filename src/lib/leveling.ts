// A topic's parts ("levels" in code). They are fixed in the bank: each part is
// a name plus its question ids in data/decks.json, so adding a question never
// shifts anyone's progress. Pure + cached.
//
// A part keeps its place (its index) for everyone, because that is how
// progress is stored. What a couple sees depends on their stage (lib/aud.ts):
// a part whose questions aren't asked at their stage is left out, and
// partNo() numbers only the ones they see.
import { DECKS, ORDER, type Question } from "./questions";
import { audKey, forStage, isAsked, type Aud } from "./aud";

const cache: Record<string, Question[][]> = {};

/** Every part's questions, in place; a part this couple doesn't see is []. */
export function levelsOf(slug: string, aud: Aud): Question[][] {
  const key = `${slug}|${audKey(aud)}`;
  if (cache[key]) return cache[key];
  const byId = new Map(DECKS[slug].questions.map((q) => [q.id, q]));
  const out = DECKS[slug].parts.map((p) =>
    p.qids
      .map((id) => byId.get(id)!)
      .filter((q) => isAsked(q, aud))
      .map((q) => forStage(q, aud.stage)),
  );
  cache[key] = out;
  return out;
}

/** The parts this couple sees, as indexes. */
export const levelList = (slug: string, aud: Aud): number[] =>
  levelsOf(slug, aud).flatMap((qs, i) => (qs.length ? [i] : []));

/** How many parts this couple sees. */
export const nLevels = (slug: string, aud: Aud): number => levelList(slug, aud).length;

/** Which part this is for this couple, counted from 1. */
export const partNo = (slug: string, lvl: number, aud: Aud): number =>
  levelList(slug, aud).filter((l) => l < lvl).length + 1;

/** The topics this couple can talk through, in display order. */
export const topicsFor = (aud: Aud): string[] => ORDER.filter((s) => nLevels(s, aud) > 0);

/** A part's approved name ("Who does what"), never "Part 2". */
export const partName = (slug: string, lvl: number): string =>
  DECKS[slug]?.parts[lvl]?.name ?? "";

export const lvlQs = (slug: string, lvl: number, aud: Aud): Question[] =>
  (DECKS[slug] ? levelsOf(slug, aud)[lvl] : undefined) ?? [];

// Depth as words, never numbers (brief 2 §A7c). Dave's own labels; "Hot-button"
// renamed to "Hardest". Index 1–5; [en, fr] so call sites can localise.
const DEPTH_EN = ["", "Warm-up", "Everyday", "Deeper", "Vulnerable", "Hardest"];
const DEPTH_FR = ["", "Échauffement", "Quotidien", "Plus profond", "Vulnérable", "Le plus dur"];
const clampDepth = (d: number): number => Math.min(5, Math.max(1, Math.round(d)));
export const depthWord = (d: number): [string, string] => {
  const i = clampDepth(d);
  return [DEPTH_EN[i], DEPTH_FR[i]];
};

/** A topic's median depth, as this couple sees it. */
export function deckDepth(slug: string, aud: Aud): number {
  const ds = levelsOf(slug, aud).flat().map((q) => q.depth).sort((a, b) => a - b);
  if (!ds.length) return 3;
  const mid = Math.floor(ds.length / 2);
  return ds.length % 2 ? ds[mid] : (ds[mid - 1] + ds[mid]) / 2;
}

// Topic card label = "what this is like" = word for the MEDIAN depth.
export const deckDepthWord = (slug: string, aud: Aud): [string, string] => depthWord(deckDepth(slug, aud));

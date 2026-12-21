// Where each of you is in a topic's parts, first ported from legacy/index.html
// (levelDone / levelComplete / catComplete / curLevel). Pure: works on the
// merged view of the session (lib/privacy.ts), which holds each topic's
// answers together wherever they are stored.
import { type Role, other, type DeckData } from "./scoring";
import { levelList, levelsOf, lvlQs } from "./leveling";
import { DECKS, type Question } from "./questions";
import type { Aud } from "./aud";

export function levelDone(deck: DeckData | undefined, lvl: number, who: Role): boolean {
  return !!deck?.done?.[lvl]?.[who];
}

export function levelComplete(deck: DeckData | undefined, lvl: number, role: Role): boolean {
  return levelDone(deck, lvl, role) && levelDone(deck, lvl, other(role));
}

export function catComplete(slug: string, deck: DeckData | undefined, role: Role, aud: Aud): boolean {
  const ls = levelList(slug, aud);
  return ls.length > 0 && ls.every((l) => levelComplete(deck, l, role));
}

/** The first part you haven't finished (the last one when you've done all). */
export function curLevel(slug: string, deck: DeckData | undefined, role: Role, aud: Aud): number {
  const ls = levelList(slug, aud);
  return ls.find((l) => !levelDone(deck, l, role)) ?? ls[ls.length - 1] ?? 0;
}

// Parts both partners have finished.
export function completedLevels(slug: string, deck: DeckData | undefined, role: Role, aud: Aud): number[] {
  return levelList(slug, aud).filter((l) => levelComplete(deck, l, role));
}

/**
 * The questions of a topic you've both answered and both seen. An answer opens
 * for you both when a part of a conversation, or a step of your path, does, so
 * this holds what came from either. Your partner's answer is only ever in the
 * session once it's been opened (functions/src/publish.ts): that is the gate.
 */
export function revealedQs(slug: string, deck: DeckData | undefined, role: Role, aud: Aud): Question[] {
  if (!DECKS[slug] || !deck?.answers) return [];
  return levelsOf(slug, aud)
    .flat()
    .filter((q) => deck.answers![q.id]?.[role] != null && deck.answers![q.id]?.[other(role)] != null);
}

// Every part the two of them have both finished, across the whole bank — the
// reveals that are ready to open.
export function readyReveals(
  decks: Record<string, DeckData> | undefined,
  role: Role,
  aud: Aud,
): { slug: string; level: number }[] {
  return Object.keys(decks ?? {})
    .filter((slug) => DECKS[slug])
    .flatMap((slug) => completedLevels(slug, decks![slug], role, aud).map((level) => ({ slug, level })));
}

// A stable key for "this couple has opened that reveal" (stored per device).
// A part that has been answered again is a new reveal, so its opening date is
// in the key; one opened before the date was kept has none.
export const revealKey = (slug: string, level: number, deck?: DeckData) => {
  const at = deck?.publishedAt?.[level];
  return at ? `${slug}#${level}@${at}` : `${slug}#${level}`;
};

/**
 * Have you been through this question here? A question can be met twice, in
 * your path and in a conversation, and it is only asked cold once: the second
 * time you're shown your answer and asked to keep or change it. `via` says
 * where you've met it so far. Without it (a preview), an answer is enough.
 */
export type Place = "path" | "talk";
export function metIn(deck: DeckData | undefined, qid: string, who: Role, place: Place): boolean {
  if (deck?.answers?.[qid]?.[who] == null) return false;
  const via = deck.via;
  return !via || via[qid] === place || via[qid] === "both";
}

/** How many of a part's questions you've been through in this conversation. */
export function doneInLevel(slug: string, lvl: number, deck: DeckData | undefined, me: Role, aud: Aud): number {
  return lvlQs(slug, lvl, aud).filter((q) => metIn(deck, q.id, me, "talk")).length;
}

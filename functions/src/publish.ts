/**
 * Opening a finished part — the server half of "your answers stay private
 * until you've both finished a part" (design refresh, recommendation 5).
 *
 * Each partner's answers, guesses and importance ratings are written to their
 * own private space, private/{uid}/{code}/decks/{store}/{kind}/{qid}, which
 * only they can read. The shared session holds no answers until BOTH partners
 * have marked the part done; then this copies exactly that part's entries, for
 * both roles, into sessions/{code}/decks/{store}/{kind}/{qid}/{role} — the
 * shape the reveal, scoring and Together read — and stamps it published.
 *
 * `store` is where a question's answers are kept: its topic, or for a question
 * older than the topics the deck it was in then (questionBank.generated.ts).
 *
 * Pure: it turns what was read into one multi-path update. index.ts does the
 * reading, the both-done check and the write.
 */
import { BANK, LEVELS } from "./questionBank.generated.js";

export type Role = "host" | "guest";
export const KINDS = ["answers", "guesses", "importance"] as const;
export type Kind = (typeof KINDS)[number];

/** private/{uid}/{code} — one person's unpublished entries for one session. */
export interface PrivateSpace {
  decks?: Record<string, Partial<Record<Kind, Record<string, unknown>>>>;
}

/** sessions/{code}/decks as read before publishing. */
export type SharedDecks = Record<string, Partial<Record<Kind | "changed", Record<string, Partial<Record<Role, unknown>>>>>>;

/** One question's place: the deck its answers are kept under, and its id. */
export interface Slot {
  store: string;
  qid: string;
}

const slotsOf = (ids: string[]): Slot[] =>
  // Unknown ids (no longer asked) are dropped, never guessed at.
  ids.flatMap((qid) => (BANK[qid] ? [{ store: BANK[qid].store, qid }] : []));

/** The questions of one deck part, or null when there is no such part. */
export function levelSlots(slug: string, level: number): Slot[] | null {
  const ids = LEVELS[slug]?.[level];
  return ids ? slotsOf(ids) : null;
}

/** The questions of one path step, its bonus question included. */
export const stepSlots = (step: { qids?: string[] }): Slot[] => slotsOf(step.qids ?? []);

/** Is this whole part about today, so it can be answered again later? */
export const isCheckIn = (slug: string, level: number): boolean => {
  const ids = LEVELS[slug]?.[level];
  return !!ids?.length && ids.every((qid) => BANK[qid]?.checkIn === true);
};

/** How long after a check-in part opened it can be answered again: 90 days. */
export const AGAIN_AFTER_MS = 90 * 24 * 60 * 60 * 1000;

/**
 * The multi-path update that opens `slots` for both partners. Paths are
 * relative to the database root; only scalars that exist are copied (never a
 * null or {} leaf, CLAUDE.md §6), and only for the slots named, so a private
 * space holding answers to other parts keeps them.
 *
 *  - A question opens only if you BOTH answered it. If one of you passed, the
 *    other's answer stays private, and nothing in the session says who passed.
 *  - A question can already be open: you answered it in your path, and it came
 *    up again in a conversation (or the other way round). Finishing the second
 *    part is what opens a changed answer, and `changed/{qid}/{role}` records
 *    it, because a guess made about the old answer no longer counts.
 */
export function publishUpdates(
  code: string,
  slots: Slot[],
  spaces: Partial<Record<Role, PrivateSpace | null>>,
  shared?: SharedDecks,
): Record<string, unknown> {
  const updates: Record<string, unknown> = {};
  const own = (role: Role, { store, qid }: Slot, kind: Kind) => {
    const v = spaces[role]?.decks?.[store]?.[kind]?.[qid];
    return v === undefined || v === null || typeof v === "object" ? undefined : v;
  };
  const open = (role: Role, { store, qid }: Slot, kind: Kind) => shared?.[store]?.[kind]?.[qid]?.[role] ?? undefined;
  for (const slot of slots) {
    const answered = (role: Role) => own(role, slot, "answers") ?? open(role, slot, "answers");
    if (answered("host") === undefined || answered("guest") === undefined) continue;
    const base = `sessions/${code}/decks/${slot.store}`;
    for (const role of ["host", "guest"] as Role[]) {
      for (const kind of KINDS) {
        const v = own(role, slot, kind);
        const was = open(role, slot, kind);
        if (v === undefined || v === was) continue;
        // A guess is about an answer you hadn't seen. Once made it stands.
        if (kind === "guesses" && was !== undefined) continue;
        updates[`${base}/${kind}/${slot.qid}/${role}`] = v;
        if (kind === "answers" && was !== undefined) updates[`${base}/changed/${slot.qid}/${role}`] = true;
      }
    }
  }
  return updates;
}

/**
 * The update that closes a check-in part so you can both answer it again.
 * Nobody's answers are removed: the ones you gave stay as they were, and each
 * of you is asked to keep or change them (clearing `via` is what asks).
 */
export function reopenUpdates(
  code: string,
  slug: string,
  level: number,
  uids: string[],
): Record<string, null> {
  const updates: Record<string, null> = {};
  for (const leaf of ["done", "started", "published", "pick", "publishedAt"])
    updates[`sessions/${code}/decks/${slug}/${leaf}/${level}`] = null;
  for (const { store, qid } of levelSlots(slug, level) ?? [])
    for (const uid of uids) updates[`private/${uid}/${code}/decks/${store}/via/${qid}`] = null;
  return updates;
}

/**
 * The reveal's encouragement line and verse (design refresh, item 2) are
 * picked here, once, when a part opens: random, the same for both partners
 * (they read it from the session), and never the same as the couple's previous
 * reveal. Indices, not text: the app maps them into the range the Agree score
 * lands in (7 lines and 3 verses per range).
 */
export const LINES_PER_RANGE = 7;
export const VERSES_PER_RANGE = 3;
export interface Pick {
  line: number;
  verse: number;
}
export function choosePick(last: Pick | null | undefined, rand: () => number = Math.random): Pick {
  const draw = (n: number, avoid: number | undefined) => {
    const options = Array.from({ length: n }, (_, i) => i).filter((i) => i !== avoid);
    return options[Math.min(options.length - 1, Math.floor(rand() * options.length))];
  };
  return { line: draw(LINES_PER_RANGE, last?.line), verse: draw(VERSES_PER_RANGE, last?.verse) };
}

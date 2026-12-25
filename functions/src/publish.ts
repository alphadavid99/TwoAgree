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
export const KINDS = ["answers", "guesses", "expects", "importance"] as const;
export type Kind = (typeof KINDS)[number];

/** private/{uid}/{code} — one person's unpublished entries for one session. */
export interface PrivateSpace {
  decks?: Record<string, Partial<Record<Kind | "via", Record<string, unknown>>>>;
}

/** Where a question is met: a part of a conversation, or a step of the path. */
export type Place = "talk" | "path";

/** sessions/{code}/decks as read before publishing. */
export type SharedDecks = Record<
  string,
  Partial<Record<Kind | "changed", Record<string, Partial<Record<Role, unknown>>>>> & { talks?: Record<string, Record<string, Partial<Record<Role, unknown>> | undefined>> }
>;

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

/** The ones a couple at this stage are asked. A part can hold questions for
 *  other stages: they were never put to these two here, so nothing opens. */
export const askedAt = (slots: Slot[], stage: string): Slot[] =>
  slots.filter(({ qid }) => BANK[qid].stages?.includes(stage) ?? true);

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
 *  - A question opens only if you BOTH answered it here. If one of you passed,
 *    the other's answer stays private, and nothing in the session says who
 *    passed. An answer given only in the other place (`via`) waits for that
 *    place: finishing a conversation never opens what you wrote in a step you
 *    haven't finished, or one you passed on in the conversation itself.
 *  - A question can already be open: you answered it in your path, and it came
 *    up again in a conversation (or the other way round). Finishing the second
 *    part is what opens a changed answer, and `changed/{qid}/{role}` records
 *    it, because a guess made about the old answer no longer counts.
 */
export function publishUpdates(
  code: string,
  slots: Slot[],
  spaces: Partial<Record<Role, PrivateSpace | null>>,
  shared: SharedDecks | undefined,
  place: Place,
): Record<string, unknown> {
  const updates: Record<string, unknown> = {};
  const roles: Role[] = ["host", "guest"];
  for (const { store, qid } of slots) {
    const via = (role: Role) => spaces[role]?.decks?.[store]?.via?.[qid];
    const metHere = (role: Role) => via(role) === place || via(role) === "both";
    const own = (role: Role, kind: Kind) => {
      // No `via` at all: an answer from before it was kept, so it counts.
      if (via(role) != null && !metHere(role)) return undefined;
      const v = spaces[role]?.decks?.[store]?.[kind]?.[qid];
      return v === undefined || v === null || typeof v === "object" ? undefined : v;
    };
    const open = (role: Role, kind: Kind) => shared?.[store]?.[kind]?.[qid]?.[role] ?? undefined;
    const bothOpen = roles.every((r) => open(r, "answers") !== undefined);
    // An answer an older version shared on its own stands only if its owner
    // kept it here; passing takes it out of the running.
    const answered = (role: Role) =>
      own(role, "answers") ?? (bothOpen || metHere(role) ? open(role, "answers") : undefined);
    if (!roles.every((r) => answered(r) !== undefined)) continue;
    const base = `sessions/${code}/decks/${store}`;
    for (const role of roles) {
      for (const kind of KINDS) {
        const v = own(role, kind);
        const was = open(role, kind);
        // You answered again and took your rating off: it goes here too.
        if (kind === "importance" && v === undefined && was !== undefined && own(role, "answers") !== undefined)
          updates[`${base}/${kind}/${qid}/${role}`] = null;
        if (v === undefined || v === was) continue;
        // A guess is about an answer you hadn't seen, and so is where you
        // expected your partner to put you. Once made they stand.
        if ((kind === "guesses" || kind === "expects") && was !== undefined) continue;
        updates[`${base}/${kind}/${qid}/${role}`] = v;
        if (kind === "answers" && was !== undefined) updates[`${base}/changed/${qid}/${role}`] = true;
      }
    }
  }
  return updates;
}

/**
 * When one of you deletes their account: closes everything the two of you had
 * opened, so a new partner in this session starts with nothing open. The one
 * who stays keeps all their own answers, moved back to their private space
 * (where theirs already are, the newest copy wins), and their "done" flags.
 * What was between the two of you (their guesses, where they expected to be put, their side of the talk list
 * with its notes) is kept for them too, in their private space under `before`
 * and in their export, but out of the session: it isn't about a new partner.
 */
export function closeForOneUpdates(
  code: string,
  stays: Role,
  uid: string,
  shared: SharedDecks | undefined,
  own: PrivateSpace | null,
  now: number,
): Record<string, unknown> {
  const updates: Record<string, unknown> = {};
  const mine = `private/${uid}/${code}`;
  const before = `${mine}/before/${now}`;
  for (const [store, deck] of Object.entries(shared ?? {})) {
    const base = `sessions/${code}/decks/${store}`;
    const kept = own?.decks?.[store];
    for (const kind of KINDS)
      for (const [qid, byRole] of Object.entries(deck?.[kind] ?? {})) {
        const v = byRole?.[stays];
        if (v === undefined || v === null) continue;
        updates[`${base}/${kind}/${qid}/${stays}`] = null;
        if (kind === "guesses" || kind === "expects") updates[`${before}/${store}/${kind}/${qid}`] = v;
        // An answer they changed since already has its own rating, or none.
        else if (kept?.[kind]?.[qid] == null && kept?.answers?.[qid] == null && typeof v !== "object")
          updates[`${mine}/decks/${store}/${kind}/${qid}`] = v;
      }
    for (const qid of Object.keys(deck?.changed ?? {})) updates[`${base}/changed/${qid}/${stays}`] = null;
    for (const [qid, talk] of Object.entries(deck?.talks ?? {}))
      for (const leaf of ["pinned", "talked", "at", "note"]) {
        const v = talk?.[leaf]?.[stays];
        if (v === undefined || v === null) continue;
        updates[`${before}/${store}/talks/${qid}/${leaf}`] = v;
        updates[`${base}/talks/${qid}/${leaf}/${stays}`] = null;
      }
    for (const leaf of ["published", "publishedAt", "pick"]) updates[`${base}/${leaf}`] = null;
  }
  for (const [store, kept] of Object.entries(own?.decks ?? {})) {
    for (const kind of ["guesses", "expects"] as const) {
      for (const [qid, v] of Object.entries(kept?.[kind] ?? {})) updates[`${before}/${store}/${kind}/${qid}`] ??= v;
      if (kind === "guesses" || kept?.[kind]) updates[`${mine}/decks/${store}/${kind}`] = null;
    }
  }
  for (const node of ["pathPublished", "pathPick", "pathLamps", "invites"]) updates[`sessions/${code}/${node}`] = null;
  updates[`${mine}/pathLamps`] = null;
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

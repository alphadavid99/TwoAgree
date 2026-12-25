// Answers private until you've both finished a part (design refresh,
// recommendation 5). Your answers, guesses and importance ratings are written
// to private/{uid}/{code}, which only you can read; the server copies a part
// into the shared session once you've both marked it done (publishPart, in
// functions/). This module is the client half, and is pure:
//
//  - mergePrivate lays your own entries over the shared session and gathers
//    each topic's questions together, so every screen finds a question's
//    answers under its topic, wherever they are stored (lib/questions.ts
//    storeOf). Your answers show under your role, your partner's only once
//    they've been opened.
//  - A part both of you have finished but the server hasn't opened yet is
//    shown as not finished by your partner, so no screen opens a reveal with
//    half its answers missing. unpublished() lists those parts so the app can
//    ask the server to open them (a self-heal if a phone went offline).
import type { AnswerValue, DeckData, Role } from "./scoring";
import { other } from "./scoring";
import { DECKS, deckOf } from "./questions";
import type { Session } from "../types";

export const PRIVATE_KINDS = ["answers", "guesses", "expects", "importance"] as const;
export type PrivateKind = (typeof PRIVATE_KINDS)[number];
export type Via = "path" | "talk" | "both";

/** private/{uid}/{code}: one person's own entries for one session. `via` says
 *  where they've met each question (their path, a conversation); it is never
 *  shared. */
export interface PrivateSpace {
  decks?: Record<
    string,
    Partial<Record<PrivateKind, Record<string, number | string>>> & { via?: Record<string, Via> }
  >;
  /** The path steps you've opened. Yours alone: your partner opens each one
   *  for themselves. */
  pathLamps?: Record<string, boolean>;
}

export type Unpublished = { slug: string; level: number } | { step: number };

const bothDone = (flags: Partial<Record<Role, boolean>> | undefined) =>
  flags?.host === true && flags?.guest === true;

// Kept per question, under the deck it is stored in.
const BY_QUESTION = ["answers", "guesses", "expects", "importance", "talks", "changed"] as const;
// Kept per part, under the topic.
const BY_PART = ["done", "started", "published", "pick", "publishedAt"] as const;

export function mergePrivate(
  shared: Session | null,
  mine: PrivateSpace | null,
  role: Role | null,
): Session | null {
  if (!shared) return null;
  if (!role) return shared;
  const them = other(role);
  const decks: Record<string, DeckData> = {};
  const topic = (slug: string): DeckData => (decks[slug] ??= { mine: {}, via: {} });
  const put = (slug: string, kind: string, qid: string, v: unknown) => {
    const d = topic(slug) as Record<string, Record<string, unknown>>;
    (d[kind] ??= {})[qid] = v;
  };

  // An older version shared whatever each of you had when a part opened, so the
  // session can hold an answer from one of you alone. It never showed that to
  // the other, and neither do we: it isn't open until both of yours are.
  const PRIVATE = new Set<string>(PRIVATE_KINDS);
  const alone = (d: DeckData, kind: string, qid: string) =>
    PRIVATE.has(kind) && (d.answers?.[qid]?.host == null || d.answers[qid].guest == null);

  for (const [store, d] of Object.entries(shared.decks ?? {})) {
    if (DECKS[store])
      for (const kind of BY_PART) if (d[kind]) (topic(store) as Record<string, unknown>)[kind] = d[kind];
    for (const kind of BY_QUESTION)
      for (const [qid, v] of Object.entries(d[kind] ?? {})) {
        // A question no longer asked has no topic: it stays in the database
        // (and in your export) and out of the app.
        const slug = deckOf(qid);
        if (!slug) continue;
        if (!alone(d, kind, qid)) put(slug, kind, qid, v);
        else if ((v as Partial<Record<Role, unknown>>)?.[role] != null)
          put(slug, kind, qid, { [role]: (v as Partial<Record<Role, unknown>>)[role] });
      }
  }

  for (const own of Object.values(mine?.decks ?? {})) {
    for (const kind of PRIVATE_KINDS)
      for (const [qid, v] of Object.entries(own?.[kind] ?? {})) {
        const slug = deckOf(qid);
        if (!slug) continue;
        const was = (topic(slug)[kind] as Record<string, Partial<Record<Role, unknown>>> | undefined)?.[qid];
        if (was?.[role] == null) put(slug, kind, qid, { ...was, [role]: v });
        // Already opened: you both go on seeing the one that was opened until
        // a part you finish opens the new one.
        else if (kind === "answers" && was[role] !== v) topic(slug).mine![qid] = v as AnswerValue;
        else if (kind === "importance" && was[role] !== v) (topic(slug).mineImportance ??= {})[qid] = v as number;
      }
    // Answered again with the rating taken off: 0, over the one that's open.
    for (const qid of Object.keys(own?.answers ?? {})) {
      const slug = deckOf(qid);
      if (!slug || own?.importance?.[qid] != null) continue;
      if (decks[slug]?.importance?.[qid]?.[role] != null) (topic(slug).mineImportance ??= {})[qid] = 0;
    }
    for (const [qid, v] of Object.entries(own?.via ?? {})) {
      const slug = deckOf(qid);
      if (slug) topic(slug).via![qid] = v;
    }
  }

  // Both finished, not yet opened: your partner reads as still going.
  for (const [slug, d] of Object.entries(decks)) {
    const done = d.done;
    if (!done) continue;
    let copy: DeckData["done"] | null = null;
    for (const lvl of Object.keys(done)) {
      if (bothDone(done[lvl]) && d.published?.[lvl] !== true) {
        copy ??= { ...done };
        const { [them]: _hidden, ...rest } = done[lvl]!;
        void _hidden;
        copy[lvl] = rest;
      }
    }
    if (copy) decks[slug] = { ...d, done: copy };
  }

  return { ...shared, decks, pathLamps: mine?.pathLamps };
}

/** Parts and path steps both of you have finished that aren't open yet. */
export function unpublished(shared: Session | null): Unpublished[] {
  const out: Unpublished[] = [];
  for (const [slug, d] of Object.entries(shared?.decks ?? {})) {
    if (!DECKS[slug]) continue;
    for (const lvl of Object.keys(d.done ?? {})) {
      const level = Number(lvl);
      if (level >= DECKS[slug].parts.length) continue;
      if (bothDone(d.done![lvl]) && d.published?.[lvl] !== true) out.push({ slug, level });
    }
  }
  for (const [idx, flags] of Object.entries(shared?.pathDone ?? {})) {
    if (bothDone(flags) && shared?.pathPublished?.[idx] !== true) out.push({ step: Number(idx) });
  }
  return out;
}

/** Has `who` begun this part? Shared flags only — never the other's answers. */
export function startedLevel(deck: DeckData | undefined, lvl: number, who: Role): boolean {
  return deck?.started?.[lvl]?.[who] === true || deck?.done?.[lvl]?.[who] === true;
}

/** Your answer as it stands now: a change you haven't opened yet, else the one stored. */
export const myAnswer = (deck: DeckData | undefined, qid: string, role: Role): AnswerValue | null =>
  deck?.mine?.[qid] ?? deck?.answers?.[qid]?.[role] ?? null;

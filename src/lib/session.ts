// Session service — create/join and the answer/guess/done writes.
// The account graft (CLAUDE.md §6): a signed-in user's uid + profile name are
// written into the host/guest member slot so the host/guest scoring layer is
// untouched. Every write is a scalar leaf (never {}) so RTDB auto-creates
// intermediates — the hard-won gotcha in §6.
import { ref, set, update, serverTimestamp } from "firebase/database";
import { auth, db } from "../firebase";
import type { Role, AnswerValue } from "./scoring";
import type { Stage } from "../types";
import { track } from "./observability";
import { DECKS, deckOf, storeOf } from "./questions";
import type { PrivateKind, Via } from "./privacy";
import type { Place } from "./progress";
import { generatePath, publishPart } from "./functions";

const CODE_CHARS = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";

function randCode(): string {
  let s = "";
  for (let i = 0; i < 4; i++)
    s += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return s;
}

// Host creates a session. Rules allow a write only to a brand-new code (or by a
// member), and deny reads of codes we're not in — so we can't pre-check. We
// just attempt the write and, on the rare collision with a live session (write
// denied), retry with a fresh code.
export async function createSession(
  uid: string,
  name: string,
  stage?: Stage,
  /** Either of you already has children: only when they chose to say. */
  children?: boolean,
): Promise<string> {
  for (let tries = 0; tries < 6; tries++) {
    const code = randCode();
    try {
      await update(ref(db, `sessions/${code}`), {
        created: Date.now(),
        // Only write stage when chosen — never a nullish leaf (RTDB gotcha §6).
        ...(stage ? { stage } : {}),
        ...(children != null ? { children } : {}),
        "members/host/name": name,
        "members/host/uid": uid,
        [`uids/${uid}`]: true,
      });
      track("session created");
      return code;
    } catch {
      // code already taken by someone else's session — try another
    }
  }
  throw new Error("Couldn’t start a session: please try again.");
}

/** Set the stage, or put it right. The server does it, because the path and
 *  the parts you've finished move with it (functions/src/layPath.ts withStage).
 *  False once either of you has finished a step of the path. */
export const writeStage = async (code: string, stage: Stage): Promise<boolean> =>
  (await generatePath({ code, stage })).data.status !== "locked";

/** Whether either of you already has children. */
export const writeChildren = (code: string, children: boolean): Promise<void> =>
  set(ref(db, `sessions/${code}/children`), children);

// Guest join is server-side now (joinByCode / redeemInvite callables) so the
// sessions write rule can stay locked to members. See src/lib/functions.ts.

// Article 9 consent (onboarding spec v2 §2). Its OWN node — never nested with
// anything else, so the faith-data consent is an unbundled, demonstrable record.
// Bump the version whenever the wording the person ticks changes.
export const CONSENT_VERSION = "2026-07-15";
export function recordConsent(uid: string): Promise<void> {
  return update(ref(db, `consents/${uid}`), {
    "article9/granted": true,
    "article9/version": CONSENT_VERSION,
    "article9/timestampMs": Date.now(),
  });
}

// Profile write — name at consent/sign-up; email + photo when the account is
// created at the invite gate (spec v2 §2, §7.4). Only scalar leaves, never {}.
export function writeProfile(
  uid: string,
  data: { name?: string; email?: string; photo?: string },
): Promise<void> {
  const patch: Record<string, string | number> = {};
  if (data.name != null) patch.name = data.name;
  if (data.email != null) patch.email = data.email;
  if (data.photo != null) patch.photo = data.photo;
  patch.updated = Date.now();
  return update(ref(db, `users/${uid}`), patch);
}

// Implementation intention (spec v2 §A6) — when the couple will sit down.
// Stored on the session (the couple), skippable, never nagged.
export function writeMeetAt(code: string, whenMs: number): Promise<void> {
  return update(ref(db, `sessions/${code}`), { meetAt: whenMs });
}

// ---- Answers, guesses, importance: private until the part opens ----------
// Each goes to the author's own private space (private/{uid}/{code}), which
// only they can read — not into the shared session, where the partner could
// read it early by going around the app. The server publishes a part into the
// shared session once both have finished it (see publishPart below and
// src/lib/privacy.ts). The "started" flag is shared so partner status
// ("Judah hasn't started this part yet") keeps working without any answers.

// qid → its topic's part.
const PART_OF: Record<string, number> = {};
for (const slug of Object.keys(DECKS))
  DECKS[slug].parts.forEach((p, l) => p.qids.forEach((id) => (PART_OF[id] = l)));

function myUid(): string {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error("You're signed out: sign in again to save your answer.");
  return uid;
}

// Where a question's answers are kept: its own deck in the database, which for
// a question older than the topics isn't its topic (lib/questions.ts).
function storeFor(qid: string): string {
  const store = storeOf(qid);
  if (!store) throw new Error(`Unknown question ${qid}`);
  return store;
}

const mineAt = (code: string, kind: PrivateKind | "via", qid: string) =>
  `private/${myUid()}/${code}/decks/${storeFor(qid)}/${kind}/${qid}`;

/** You've now met this question here: in your path, or in a conversation. */
function met(code: string, qid: string, role: Role, place: Place, before?: Via): Record<string, string | boolean> {
  const via: Via = before && before !== place ? "both" : place;
  return {
    [mineAt(code, "via", qid)]: via,
    // Shared, and only for conversations: that you've begun this part.
    ...(place === "talk" ? { [`sessions/${code}/decks/${deckOf(qid)}/started/${PART_OF[qid]}/${role}`]: true } : {}),
  };
}

export function writeAnswer(
  code: string,
  qid: string,
  role: Role,
  value: AnswerValue,
  place: Place,
  /** Where you'd met it before, from your merged view (DeckData.via). */
  before?: Via,
): Promise<void> {
  return update(ref(db), { [mineAt(code, "answers", qid)]: value, ...met(code, qid, role, place, before) });
}

/**
 * Change an answer you've both already seen (from the answers screen, once
 * you've talked). It moves for both of you at once, and so does the score:
 * your own copy and the open one, in one write. The rules allow it only for
 * your own answer, and only once both of yours are open. `changed` marks it,
 * because a guess about your old answer says nothing about the new one.
 */
export function changeOpenAnswer(
  code: string,
  qid: string,
  role: Role,
  value: AnswerValue,
  /** Is this a different answer, or only a different rating? */
  moved: boolean,
  /** How much it matters to you now; left as it is when it isn't asked. */
  imp?: number | null,
): Promise<void> {
  track("open answer changed");
  const open = `sessions/${code}/decks/${storeFor(qid)}`;
  return update(ref(db), {
    // Only a rating: a newer answer you've given elsewhere, still waiting to
    // open, is left alone.
    ...(moved
      ? {
          [mineAt(code, "answers", qid)]: value,
          [`${open}/answers/${qid}/${role}`]: value,
          [`${open}/changed/${qid}/${role}`]: true,
        }
      : {}),
    ...(imp !== undefined
      ? { [mineAt(code, "importance", qid)]: imp, [`${open}/importance/${qid}/${role}`]: imp }
      : {}),
  });
}

/** Pass on a question you'd answered: your answer goes, and so does
 *  your rating. Only ever your own space, so nobody can tell. */
export function withdrawAnswer(code: string, qid: string): Promise<void> {
  return update(ref(db), {
    [mineAt(code, "answers", qid)]: null,
    [mineAt(code, "importance", qid)]: null,
    [mineAt(code, "via", qid)]: null,
  });
}

/** Pass on a question here that you'd answered in the other place: your answer
 *  stays there, as you gave it, and won't open from here. */
export function leaveAnswer(code: string, qid: string, value: AnswerValue, imp: number | null, at: Place): Promise<void> {
  return update(ref(db), {
    [mineAt(code, "answers", qid)]: value,
    [mineAt(code, "importance", qid)]: imp,
    [mineAt(code, "via", qid)]: at,
  });
}

/** "Keep my answer": nothing about the answer changes, only that you've met it here too. */
export function keepAnswer(code: string, qid: string, role: Role, place: Place, before?: Via): Promise<void> {
  return update(ref(db), met(code, qid, role, place, before));
}

export function writeGuess(code: string, qid: string, value: AnswerValue): Promise<void> {
  return update(ref(db), { [mineAt(code, "guesses", qid)]: value });
}

/** The third step of a two-ended scale or a rating: where you expect your
 *  partner put you. Kept and opened like a guess; never scored. */
export function writeExpect(code: string, qid: string, value: AnswerValue): Promise<void> {
  return update(ref(db), { [mineAt(code, "expects", qid)]: value });
}

// Importance rating (1..5) for the weighting layer. Asked only on the deeper
// questions that count towards agreement (brief §2b).
export function writeImportance(code: string, qid: string, value: number): Promise<void> {
  return update(ref(db), { [mineAt(code, "importance", qid)]: value });
}

// Your name in a session follows your profile (feedback: a partner who joined
// as "Guest" and then set her name stayed "Guest"). Rules let you write only
// your own name.
export function renameInSession(code: string, role: Role, name: string): Promise<void> {
  return set(ref(db, `sessions/${code}/members/${role}/name`), name);
}

// Your photo in the session follows your profile, so your partner sees it
// (their phone can't read your profile). null takes it away.
export function setPhotoInSession(code: string, role: Role, photo: string | null): Promise<void> {
  return set(ref(db, `sessions/${code}/members/${role}/photo`), photo);
}

// Take an importance rating back off, so a cleared choice is really gone
// rather than lingering from an earlier visit.
export function clearImportance(code: string, qid: string): Promise<void> {
  return update(ref(db), { [mineAt(code, "importance", qid)]: null });
}

// Ask the server to publish a part (or Path step) both of you have finished.
// Safe to call any time: it publishes only when both "done" flags are in, and
// re-publishing is a no-op. Never throws — a failure leaves the part
// unpublished, and the app asks again next time it sees it (useSession).
export async function requestPublish(
  code: string,
  part: { slug: string; level: number } | { step: number },
): Promise<boolean> {
  try {
    const res = await publishPart({ code, ...part });
    return res.data.status === "published";
  } catch {
    return false;
  }
}

// Life right now describes today, so a part of it can be answered again a few
// months after it opened. The server checks the date and closes the part for
// you both; your answers stay, and each of you is asked to keep or change them.
export async function askAgain(code: string, slug: string, level: number): Promise<boolean> {
  const res = await publishPart({ code, slug, level, again: true });
  return res.data.status === "reopened";
}

// The talk loop (UX review §6). Pinning is per-partner but the LIST is shared:
// either of them flagging a question puts it on the couple's agenda. Closure
// needs both — one person deciding a conversation happened isn't the same as
// having had it. Scalar leaves only, per the RTDB gotcha in §6.
export function writeTalkPin(
  code: string,
  qid: string,
  role: Role,
  on: boolean,
): Promise<void> {
  return update(ref(db, `sessions/${code}/decks/${storeFor(qid)}/talks/${qid}/pinned`), {
    [role]: on,
  });
}

export function writeTalked(
  code: string,
  qid: string,
  role: Role,
  on: boolean,
  /** "One thing we'll try" (item 13): optional, shared with your partner. */
  note?: string,
): Promise<void> {
  const base = `sessions/${code}/decks/${storeFor(qid)}/talks/${qid}`;
  const text = note?.trim().slice(0, NOTE_MAX);
  return update(ref(db), {
    [`${base}/talked/${role}`]: on,
    // When you ticked: "Talked about together" shows the later of the two.
    [`${base}/at/${role}`]: on ? serverTimestamp() : null,
    ...(text ? { [`${base}/note/${role}`]: text } : {}),
  });
}

/** The shared note's limit, matched by database.rules.json. */
export const NOTE_MAX = 280;

// Finishing a part is when you agree to share it (recommendation 6). If your
// partner has already finished, this is the second "done": the part opens.
// `wait: false` returns once the flag is saved and publishes in the background
// (the question flow moves on at once; useSession re-asks if it didn't land).
export async function markLevelDone(
  code: string,
  slug: string,
  lvl: number,
  role: Role,
  { wait = true }: { wait?: boolean } = {},
): Promise<void> {
  track("part finished", { deck: slug, part: lvl + 1 });
  // Started as well as done, so a part someone passed all the way through
  // looks the same as any other.
  await update(ref(db, `sessions/${code}/decks/${slug}`), {
    [`started/${lvl}/${role}`]: true,
    [`done/${lvl}/${role}`]: true,
  });
  const published = requestPublish(code, { slug, level: lvl });
  if (wait) await published;
}

// The path's equivalent: you've been through every question of step `index`.
export async function markStepDone(
  code: string,
  index: number,
  role: Role,
  { wait = true }: { wait?: boolean } = {},
): Promise<void> {
  track("path step finished", { step: index + 1 });
  await update(ref(db, `sessions/${code}/pathDone/${index}`), { [role]: true });
  const published = requestPublish(code, { step: index });
  if (wait) await published;
}

// ---- The Path -------------------------------------------------------------
// Each partner's intake is private (intake/{uid}, author-only rules). Scalar
// leaves only, never {} (RTDB gotcha §6). `answers` is keyed by intake question
// id; single-select is a number, multi-select a number[] of option indices.
export function writeIntake(
  uid: string,
  answers: Record<string, number | number[]>,
): Promise<void> {
  // The event, never the answers — the intake is the most private thing here.
  track("path intake done");
  return update(ref(db, `intake/${uid}`), {
    updated: Date.now(),
    ...Object.fromEntries(
      Object.entries(answers).map(([k, v]) => [`answers/${k}`, v]),
    ),
  });
}

// Light a step's lamp on your own map: you've opened it. Your partner's lights
// when they open it.
export function lightLamp(code: string, stepIndex: number): Promise<void> {
  track("lamp lit", { step: stepIndex + 1 });
  return update(ref(db, `private/${myUid()}/${code}/pathLamps`), { [stepIndex]: true });
}

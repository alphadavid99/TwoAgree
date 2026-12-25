/**
 * Cloud Functions for TwoAgree — region-pinned to europe-west1.
 *
 * These are the operations the client cannot be trusted with (GDPR §8): a full
 * account delete must cascade across the partner's session data, which the
 * security rules correctly forbid a client from touching. So they run here with
 * the admin SDK.
 */
import { setGlobalOptions } from "firebase-functions/v2";
import { defineSecret } from "firebase-functions/params";
import { onValueWritten } from "firebase-functions/v2/database";
import { onRequest, onCall, HttpsError } from "firebase-functions/v2/https";
import * as logger from "firebase-functions/logger";
import { initializeApp } from "firebase-admin/app";
import { getDatabase } from "firebase-admin/database";
import { getAuth } from "firebase-admin/auth";
import { randomUUID } from "node:crypto";
import { needsPath, withStage, withPath, pathStage } from "./layPath.js";
import { redactSessionForSubject, withUnpublished, type RawSession } from "./redact.js";
import { shouldNotify, revealReadyEmail, type Role as NotifyRole } from "./notify.js";
import {
  levelSlots,
  askedAt,
  stepSlots,
  publishUpdates,
  closeForOneUpdates,
  reopenUpdates,
  isCheckIn,
  AGAIN_AFTER_MS,
  type PrivateSpace,
  type SharedDecks,
  type Slot,
  type Place,
  type Pick,
  choosePick,
} from "./publish.js";

setGlobalOptions({ region: "europe-west1" });
initializeApp();

export const healthcheck = onRequest((_req, res) => {
  res.json({ ok: true, service: "twoagree-functions", region: "europe-west1" });
});

interface SessionMember {
  name?: string;
  uid?: string;
}
interface SessionNode {
  members?: { host?: SessionMember; guest?: SessionMember };
  uids?: Record<string, boolean>;
  decks?: Record<
    string,
    {
      answers?: Record<string, Record<string, unknown>>;
      guesses?: Record<string, Record<string, unknown>>;
      expects?: Record<string, Record<string, unknown>>;
      done?: Record<string, Record<string, unknown>>;
      started?: Record<string, Record<string, unknown>>;
      importance?: Record<string, Record<string, unknown>>;
      published?: Record<string, unknown>;
      pick?: Record<string, Pick>;
      publishedAt?: Record<string, number>;
      changed?: Record<string, Record<string, unknown>>;
      talks?: Record<string, Record<string, Record<string, unknown> | undefined>>;
    }
  >;
  stage?: string;
  path?: { version?: number; steps?: Record<string, { key?: string; qids?: string[] }> };
  pathDone?: Record<string, Record<string, unknown>>;
  pathPublished?: Record<string, unknown>;
  pathLamps?: Record<string, unknown>;
  /** Where they'd got to on an older path (layPath.ts), by when it was replaced. */
  pathBefore?: Record<string, { pathDone?: Record<string, Record<string, unknown>> }>;
  pathPick?: Record<string, Pick>;
  lastPick?: Pick;
}

function requireUid(auth: { uid: string } | undefined): string {
  if (!auth?.uid) {
    throw new HttpsError("unauthenticated", "You must be signed in.");
  }
  return auth.uid;
}

// Return every session the user is a member of, keyed by code.
async function sessionsForUser(uid: string) {
  const snap = await getDatabase().ref("sessions").once("value");
  const all = (snap.val() as Record<string, SessionNode> | null) ?? {};
  return Object.entries(all).filter(([, s]) => s?.uids?.[uid]);
}

/**
 * exportMyData — GDPR access/portability. Returns the caller's profile plus the
 * sessions they participate in, as JSON.
 */
export const exportMyData = onCall(async (request) => {
  const uid = requireUid(request.auth);
  const db = getDatabase();
  const profileSnap = await db.ref(`users/${uid}`).once("value");
  // The Path intake is special-category data held privately per author — it must
  // travel with the GDPR export (brief §2.5).
  const intakeSnap = await db.ref(`intake/${uid}`).once("value");
  // The Article 9 consent record is deliberately RETAINED past account deletion
  // (it is our evidence we were permitted to hold the data). Because it outlives
  // erasure, the subject must at least be able to see it — so it travels with
  // the export.
  const consentSnap = await db.ref(`consents/${uid}`).once("value");
  const sessions = await sessionsForUser(uid);
  // Answers not yet published (a part your partner hasn't finished) live only
  // in your private space — still your data, so they travel with the export.
  const privateAll = ((await db.ref(`private/${uid}`).once("value")).val() ?? {}) as Record<
    string,
    Parameters<typeof withUnpublished>[1]
  >;

  return {
    exportedAt: new Date().toISOString(),
    uid,
    profile: profileSnap.val() ?? null,
    intake: intakeSnap.val() ?? null,
    consent: consentSnap.val() ?? null,
    // Narrowed to the caller's own answers. A session node holds BOTH partners
    // under host/guest, so returning it whole handed the other person's
    // Article 9 answers to someone who never should have received them — see
    // redact.ts for the reasoning.
    sessions: Object.fromEntries(
      sessions.map(([code, s]) => [
        code,
        withUnpublished(redactSessionForSubject(s as RawSession, uid), privateAll[code] ?? null),
      ]),
    ),
  };
});

/**
 * deleteMyAccount — GDPR erasure. Cascades across every session the user is in:
 * removes their member slot, their uid from the membership set, and their
 * answers/guesses/done, talk ticks and notes for their role in each deck. If they were the only
 * member left, the whole session is removed. Then deletes the profile and the
 * Firebase Auth user.
 */
export const deleteMyAccount = onCall(async (request) => {
  const uid = requireUid(request.auth);
  const db = getDatabase();
  const sessions = await sessionsForUser(uid);

  let sessionsUpdated = 0;
  let sessionsDeleted = 0;

  for (const [code, s] of sessions) {
    const role =
      s.members?.host?.uid === uid
        ? "host"
        : s.members?.guest?.uid === uid
          ? "guest"
          : null;
    const otherRole = role === "host" ? "guest" : "host";
    const otherPresent = role ? !!s.members?.[otherRole]?.uid : false;

    if (!otherPresent) {
      // We're the only one left — remove the whole session.
      await db.ref(`sessions/${code}`).remove();
      sessionsDeleted++;
      continue;
    }

    // Partner remains — surgically remove only our contributions.
    const updates: Record<string, null> = {
      [`sessions/${code}/uids/${uid}`]: null,
    };
    if (role) updates[`sessions/${code}/members/${role}`] = null;
    if (role && s.decks) {
      for (const [slug, deck] of Object.entries(s.decks)) {
        for (const qid of Object.keys(deck.answers ?? {}))
          updates[`sessions/${code}/decks/${slug}/answers/${qid}/${role}`] = null;
        for (const qid of Object.keys(deck.guesses ?? {}))
          updates[`sessions/${code}/decks/${slug}/guesses/${qid}/${role}`] = null;
        for (const qid of Object.keys(deck.importance ?? {}))
          updates[`sessions/${code}/decks/${slug}/importance/${qid}/${role}`] = null;
        for (const qid of Object.keys(deck.expects ?? {}))
          updates[`sessions/${code}/decks/${slug}/expects/${qid}/${role}`] = null;
        for (const qid of Object.keys(deck.changed ?? {}))
          updates[`sessions/${code}/decks/${slug}/changed/${qid}/${role}`] = null;
        for (const lvl of Object.keys(deck.done ?? {}))
          updates[`sessions/${code}/decks/${slug}/done/${lvl}/${role}`] = null;
        for (const lvl of Object.keys(deck.started ?? {}))
          updates[`sessions/${code}/decks/${slug}/started/${lvl}/${role}`] = null;
        // Your talk-list ticks, the date you ticked and your shared note.
        for (const qid of Object.keys(deck.talks ?? {}))
          for (const leaf of ["pinned", "talked", "at", "note"])
            updates[`sessions/${code}/decks/${slug}/talks/${qid}/${leaf}/${role}`] = null;
      }
    }
    if (role) {
      for (const step of Object.keys(s.pathDone ?? {}))
        updates[`sessions/${code}/pathDone/${step}/${role}`] = null;
      for (const [when, before] of Object.entries(s.pathBefore ?? {}))
        for (const step of Object.keys(before?.pathDone ?? {}))
          updates[`sessions/${code}/pathBefore/${when}/pathDone/${step}/${role}`] = null;
    }
    // Your partner keeps their own answers, but nothing stays open: whoever
    // they do this with next hasn't answered yet.
    const stayUid = role ? s.members?.[otherRole]?.uid : undefined;
    const closed = stayUid
      ? closeForOneUpdates(
          code,
          otherRole,
          stayUid,
          s.decks as SharedDecks | undefined,
          (await db.ref(`private/${stayUid}/${code}`).once("value")).val() as PrivateSpace | null,
          Date.now(),
        )
      : {};
    await db.ref().update({ ...updates, ...closed });
    sessionsUpdated++;
  }

  await db.ref(`users/${uid}`).remove();
  // The Path intake is author-only private data; erasure must purge it too.
  await db.ref(`intake/${uid}`).remove();
  // So are answers not yet published (parts the partner hasn't finished).
  await db.ref(`private/${uid}`).remove();
  await getAuth().deleteUser(uid);

  logger.info("account deleted", { uid, sessionsUpdated, sessionsDeleted });
  return { ok: true, sessionsUpdated, sessionsDeleted };
});

// ---- Joining a session (server-side) ---------------------------------------
// Join moved off the client so the sessions write rule can be locked to members
// only. Both paths run with admin rights and enforce: a host exists, and the
// guest slot is empty. The joiner's profile name rides into the guest slot.

async function seatGuest(uid: string, code: string): Promise<string> {
  const db = getDatabase();
  const ref = db.ref(`sessions/${code}`);
  const s = (await ref.once("value")).val() as SessionNode | null;
  if (!s || !s.members?.host?.uid) {
    throw new HttpsError("not-found", "No session with that code.");
  }
  if (s.uids?.[uid]) return code; // already a member — idempotent
  if (s.members?.guest?.uid) {
    throw new HttpsError("failed-precondition", "That session is already full.");
  }
  const name =
    ((await db.ref(`users/${uid}/name`).once("value")).val() as string) ||
    "Guest";
  await ref.update({
    "members/guest/name": name,
    "members/guest/uid": uid,
    [`uids/${uid}`]: true,
  });
  return code;
}

/** Join by typing the 4-character code the host shared. */
export const joinByCode = onCall(async (request) => {
  const uid = requireUid(request.auth);
  // Accept the code however it was typed: any case, spaces or dashes.
  const code = String((request.data as { code?: string })?.code ?? "")
    .toUpperCase()
    .replace(/[\s\-–—_.]/g, "");
  if (code.length < 4) {
    throw new HttpsError("invalid-argument", "Enter the 4-character code.");
  }
  return { code: await seatGuest(uid, code) };
});

/** Host mints a single-use invite link; returns the token. */
export const createInvite = onCall(async (request) => {
  const uid = requireUid(request.auth);
  const code = String((request.data as { code?: string })?.code ?? "")
    .trim()
    .toUpperCase();
  const db = getDatabase();
  const s = (await db.ref(`sessions/${code}`).once("value")).val() as
    | SessionNode
    | null;
  if (!s) throw new HttpsError("not-found", "No such session.");
  if (s.members?.host?.uid !== uid) {
    throw new HttpsError("permission-denied", "Only the host can invite.");
  }
  const token = randomUUID();
  const expires = Date.now() + 7 * 24 * 60 * 60 * 1000; // 7 days
  await db.ref(`invites/${token}`).set({ code, createdBy: uid, expires });
  return { token };
});

/** Redeem an invite link: seat the caller as guest, then burn the token. */
export const redeemInvite = onCall(async (request) => {
  const uid = requireUid(request.auth);
  const token = String((request.data as { token?: string })?.token ?? "");
  const db = getDatabase();
  const invRef = db.ref(`invites/${token}`);
  const inv = (await invRef.once("value")).val() as
    | { code: string; expires: number }
    | null;
  if (!inv) {
    throw new HttpsError(
      "not-found",
      "This invite link is invalid or already used.",
    );
  }
  if (inv.expires < Date.now()) {
    await invRef.remove();
    throw new HttpsError("deadline-exceeded", "This invite link has expired.");
  }
  const code = await seatGuest(uid, inv.code);
  await invRef.remove();
  return { code };
});

/**
 * generatePath — lays the couple's path: the fixed steps for their stage
 * (layPath.ts). Runs here so a client can never rewrite the path they share.
 * Safe to call any time: a session already on this shape of path is left as it
 * is. "waiting" when the session has no stage yet, or they're friends, who
 * have conversations only.
 */
export const generatePath = onCall(async (request) => {
  const uid = requireUid(request.auth);
  const code = String((request.data as { code?: string } | null)?.code ?? "").trim().toUpperCase();
  if (code.length < 4) {
    throw new HttpsError("invalid-argument", "A valid session code is required.");
  }
  const db = getDatabase();
  const s = (await db.ref(`sessions/${code}`).once("value")).val() as SessionNode | null;
  if (!s) throw new HttpsError("not-found", "No such session.");
  if (!s.uids?.[uid]) {
    throw new HttpsError("permission-denied", "You are not in this session.");
  }

  // The person who joined puts the stage right (StageCheck). It's on this
  // callable because CI can't make a new one public (docs/DEPLOY.md), and it's
  // here, not a client write, so the stage and the parts it changes move as one.
  const asked = (request.data as { stage?: unknown } | null)?.stage;
  let stage = pathStage(s.stage);
  if (asked !== undefined) {
    const to = asked === "dating" || asked === "blended" ? null : pathStage(asked);
    if (!to) throw new HttpsError("invalid-argument", "That isn't a stage.");
    let locked = false;
    await db.ref(`sessions/${code}`).transaction((cur: SessionNode | null) => {
      if (!cur) return cur;
      const next = withStage(cur, to);
      locked = !next;
      return next;
    });
    if (locked) return { status: "locked" as const };
    stage = to;
    logger.info("stage put right", { code, uid, stage });
  }
  if (!stage) return { status: "waiting" as const, reason: "stage-missing" as const };
  if (stage === "friends") return { status: "waiting" as const, reason: "no-path" as const };

  if (!needsPath(s, stage)) return { status: "ready" as const };

  // One transaction, so if both of you land here at once it is laid once.
  const now = Date.now();
  await db.ref(`sessions/${code}`).transaction((cur: SessionNode | null) => (cur ? withPath(cur, stage, now) : cur));
  logger.info("path laid", { code, uid, stage, replaced: !!s.path });
  return { status: "ready" as const };
});

// ---- Publishing a finished part ---------------------------------------------
// Answers live in each author's private space until both partners have
// finished a part; then the server copies that part into the shared session
// (see publish.ts). Two routes run the same code: the publishPart callable,
// which the app calls right after it writes a "done" flag and again whenever it
// sees a part both have finished that isn't published yet; and the reveal-email
// trigger below, once that is deployed. The callable is what makes reveals work
// without the trigger: an Eventarc trigger can't be deployed in this project
// until the IAM roles in docs/DEPLOY.md are granted.

type PublishResult =
  | { status: "published" }
  | { status: "waiting"; reason: "not-both-done" | "partner-missing" }
  /** A check-in part, closed so you can both answer it again. */
  | { status: "reopened" }
  | { status: "too-soon" };

async function publishSlots(
  code: string,
  s: SessionNode,
  slots: Slot[],
  marker: string,
  pick: { path: string; existing?: Pick },
  already: boolean,
  place: Place,
  stamp?: string,
): Promise<PublishResult> {
  // Opened once, by whichever phone asks first. After that an answer moves only
  // when its owner changes the open one itself (changeOpenAnswer in the app's
  // lib/session.ts), so both of you always see the same answers.
  if (already) return { status: "published" };
  const db = getDatabase();
  const hostUid = s.members?.host?.uid;
  const guestUid = s.members?.guest?.uid;
  if (!hostUid || !guestUid) return { status: "waiting", reason: "partner-missing" };
  const [hostSnap, guestSnap] = await Promise.all([
    db.ref(`private/${hostUid}/${code}`).once("value"),
    db.ref(`private/${guestUid}/${code}`).once("value"),
  ]);
  const updates = publishUpdates(
    code,
    slots,
    {
      host: hostSnap.val() as PrivateSpace | null,
      guest: guestSnap.val() as PrivateSpace | null,
    },
    s.decks as SharedDecks | undefined,
    place,
  );
  // The marker lands in the same atomic update as the answers it vouches for.
  updates[marker] = true;
  if (stamp) updates[stamp] = Date.now();
  // The reveal's line and verse, chosen once per part (publish.ts choosePick).
  if (!pick.existing) {
    const chosen = choosePick(s.lastPick);
    updates[pick.path] = chosen;
    updates[`sessions/${code}/lastPick`] = chosen;
  }
  await db.ref().update(updates);
  return { status: "published" };
}

/** Publish deck part `level` of `slug`, if both partners have marked it done. */
export async function publishLevel(
  code: string,
  slug: string,
  level: number,
  known?: SessionNode,
): Promise<PublishResult> {
  const s =
    known ??
    ((await getDatabase().ref(`sessions/${code}`).once("value")).val() as SessionNode | null);
  const slots = levelSlots(slug, level);
  if (!s || !slots) throw new HttpsError("not-found", "No such part.");
  const done = s.decks?.[slug]?.done?.[level];
  if (done?.host !== true || done?.guest !== true) {
    return { status: "waiting", reason: "not-both-done" };
  }
  // No stage yet: they're asked what a couple in a relationship is (src/lib/aud.ts).
  const asked = askedAt(slots, pathStage(s.stage) ?? "relationship");
  return publishSlots(code, s, asked, `sessions/${code}/decks/${slug}/published/${level}`, {
    path: `sessions/${code}/decks/${slug}/pick/${level}`,
    existing: s.decks?.[slug]?.pick?.[level],
  }, s.decks?.[slug]?.published?.[level] === true, "talk", `sessions/${code}/decks/${slug}/publishedAt/${level}`);
}

/** Publish Path step `index`, if both partners have marked it done. */
async function publishStep(code: string, index: number, s: SessionNode): Promise<PublishResult> {
  const step = s.path?.steps?.[String(index)];
  if (!step) throw new HttpsError("not-found", "No such step.");
  const done = s.pathDone?.[String(index)];
  if (done?.host !== true || done?.guest !== true) {
    return { status: "waiting", reason: "not-both-done" };
  }
  return publishSlots(code, s, stepSlots(step), `sessions/${code}/pathPublished/${index}`, {
    path: `sessions/${code}/pathPick/${index}`,
    existing: s.pathPick?.[String(index)],
  }, s.pathPublished?.[String(index)] === true, "path");
}

/** Close a check-in part both of you finished at least three months ago, so
 *  you can answer it again (publish.ts reopenUpdates). */
async function reopenLevel(code: string, slug: string, level: number, s: SessionNode): Promise<PublishResult> {
  if (!isCheckIn(slug, level)) throw new HttpsError("invalid-argument", "This part isn’t one to answer again.");
  const deck = s.decks?.[slug];
  if (deck?.published?.[level] !== true) return { status: "waiting", reason: "not-both-done" };
  const at = deck.publishedAt?.[level];
  if (typeof at !== "number" || Date.now() - at < AGAIN_AFTER_MS) return { status: "too-soon" };
  const uids = [s.members?.host?.uid, s.members?.guest?.uid].filter((u): u is string => !!u);
  await getDatabase().ref().update(reopenUpdates(code, slug, level, uids));
  return { status: "reopened" };
}

/**
 * publishPart({ code, slug, level }) or publishPart({ code, step }), and
 * publishPart({ code, slug, level, again: true }) to answer a check-in part
 * again (on this callable because CI can't make a new one public). Any member
 * may call it; it only ever publishes a part BOTH members have marked done, and
 * a member can only mark their own role done (database.rules.json), so neither
 * partner can make the other's answers public early.
 */
export const publishPart = onCall(async (request) => {
  const uid = requireUid(request.auth);
  const data = (request.data ?? {}) as {
    code?: string;
    slug?: string;
    level?: number;
    step?: number;
    again?: boolean;
  };
  const code = String(data.code ?? "").trim().toUpperCase();
  if (code.length < 4) {
    throw new HttpsError("invalid-argument", "A valid session code is required.");
  }
  const s = (await getDatabase().ref(`sessions/${code}`).once("value")).val() as
    | SessionNode
    | null;
  if (!s) throw new HttpsError("not-found", "No such session.");
  if (!s.uids?.[uid]) {
    throw new HttpsError("permission-denied", "You are not in this session.");
  }
  if (Number.isInteger(data.step) && (data.step as number) >= 0) {
    return publishStep(code, data.step as number, s);
  }
  if (typeof data.slug === "string" && Number.isInteger(data.level) && (data.level as number) >= 0) {
    return data.again === true
      ? reopenLevel(code, data.slug, data.level as number, s)
      : publishLevel(code, data.slug, data.level as number, s);
  }
  throw new HttpsError("invalid-argument", "Name a part (slug and level) or a step.");
});

// ---- "Your reveal is ready" -------------------------------------------------
// The one notification the app sends. See notify.ts for why this moment and no
// other. Everything is gated: no RESEND_API_KEY secret → the trigger runs,
// decides, logs and sends nothing, so main stays deployable before Dave has an
// account. Recipients must have opted in explicitly (users/{uid}/notify).

// Binding a secret that does not yet exist in Secret Manager makes
// `firebase deploy --non-interactive` fail outright — and Functions deploy
// BEFORE Hosting, so that failure would stop the whole site from updating
// while CI still went green. The binding is therefore opt-in: set the repo
// variable NOTIFY_EMAIL_ENABLED=true at the same time as creating the secret.
// With it off, nothing here touches Secret Manager and the trigger deploys
// happily in its "decide, log, send nothing" state.
const EMAIL_ENABLED = process.env.NOTIFY_EMAIL_ENABLED === "true";
const RESEND_API_KEY = EMAIL_ENABLED ? defineSecret("RESEND_API_KEY") : null;
// Plain constants with an env override, NOT defineString: a declared param
// makes `firebase deploy --non-interactive` demand a value even when the
// declaration carries a default, which failed the deploy and skipped Hosting
// entirely. Neither of these is a secret, so a constant is the honest shape.
// Verified sender for the Resend domain, once that domain is verified.
const MAIL_FROM = process.env.MAIL_FROM || "TwoAgree <onboarding@resend.dev>";
const APP_URL = process.env.APP_URL || "https://twoagree.app";

async function sendViaResend(
  key: string,
  to: string,
  copy: { subject: string; text: string; html: string },
): Promise<void> {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: MAIL_FROM, to, ...copy }),
  });
  if (!res.ok) {
    throw new Error(`resend ${res.status}: ${(await res.text()).slice(0, 200)}`);
  }
}

// Gated on NOTIFY_EMAIL_ENABLED in full, not just its secret. This is an
// Eventarc-backed trigger, and deploying the FIRST Eventarc function in a
// project needs three IAM roles granted to Google's own service agents. The
// deploy service account is not a project owner, so it cannot grant them and
// the whole deploy fails — taking Hosting with it, since Functions deploy
// first. Until those roles exist the trigger simply isn't deployed; everything
// else in the codebase deploys exactly as it did before. See docs/DEPLOY.md.
export const onLevelDone = !EMAIL_ENABLED ? undefined : onValueWritten(
  {
    ref: "/sessions/{code}/decks/{slug}/done/{level}/{role}",
    ...(RESEND_API_KEY ? { secrets: [RESEND_API_KEY] } : {}),
  },
  async (event) => {
    // Only a fresh completion is news; deletions and re-writes are not.
    if (event.data.before.exists() || event.data.after.val() !== true) return;

    const { code, slug, level, role } = event.params as Record<string, string>;
    if (role !== "host" && role !== "guest") return;
    const finisher = role as NotifyRole;
    const other: NotifyRole = finisher === "host" ? "guest" : "host";

    const db = getDatabase();
    const otherDone =
      (await db
        .ref(`sessions/${code}/decks/${slug}/done/${level}/${other}`)
        .once("value")).val() === true;

    // The second "done" is the moment the part opens: publish it server-side,
    // so it opens even if the finisher's phone went offline before it could
    // call publishPart. Never let a publish failure stop the email decision.
    if (otherDone) {
      try {
        await publishLevel(code, slug, Number(level));
      } catch (e) {
        logger.error("publish on done failed", { code, slug, level, err: String(e) });
      }
    }

    const recipientUid = (
      await db.ref(`sessions/${code}/members/${other}/uid`).once("value")
    ).val() as string | null;
    if (!recipientUid) return;

    const [emailSnap, notifySnap, lastSnap, finisherNameSnap] = await Promise.all([
      db.ref(`users/${recipientUid}/email`).once("value"),
      db.ref(`users/${recipientUid}/notify`).once("value"),
      db.ref(`users/${recipientUid}/notifiedAt`).once("value"),
      db.ref(`sessions/${code}/members/${finisher}/name`).once("value"),
    ]);

    const decision = shouldNotify({
      finisher,
      otherAlreadyDone: otherDone,
      recipientOptedIn: notifySnap.val() === true,
      recipientEmail: emailSnap.val() as string | null,
      lastNotifiedMs: lastSnap.val() as number | null,
      nowMs: Date.now(),
    });

    if (!decision.send) {
      logger.debug("reveal-ready email skipped", { code, reason: decision.reason });
      return;
    }

    const key = RESEND_API_KEY?.value();
    if (!key) {
      // Expected until the secret exists — the app is otherwise complete, and
      // this line is the proof the decision path ran and chose to send.
      logger.info("reveal-ready email would send, but no RESEND_API_KEY", { code });
      return;
    }

    const copy = revealReadyEmail({
      partnerName: (finisherNameSnap.val() as string) || "Your partner",
      appUrl: APP_URL,
    });
    try {
      await sendViaResend(key, decision.to, copy);
      // Stamped only on success, so a provider outage doesn't silently consume
      // the recipient's one email for the next six hours.
      await db.ref(`users/${recipientUid}/notifiedAt`).set(Date.now());
      logger.info("reveal-ready email sent", { code, slug, level });
    } catch (e) {
      logger.error("reveal-ready email failed", { code, err: String(e) });
    }
  },
);

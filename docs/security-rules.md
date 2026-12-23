# Security rules — status & verification

`database.rules.json` implements the write side of the onboarding spec v2 §9.
**These rules do not auto-deploy** (the GitHub Action deploys Hosting only). They
take effect only when someone runs `firebase deploy --only database`, so this
change is safe to merge — production keeps its current rules until you deploy.

Per CLAUDE.md §7 and spec v2 §9, **verify on a dev target with two test accounts
before deploying.**

## What's enforced now (deployable)

- **Answers are private until they open, then only yours to change.** See
  "Answers private" and "Changing an open answer" below.
- **Role integrity.** A member can only write their *own* role's leaf — you
  can't write your partner's answer. Enforced by matching
  `members/{role}/uid === auth.uid`.
- **Create-once sessions.** `sessions/{code}` is writable only when it doesn't
  exist yet (the host skeleton); all subsequent member writes go through the leaf
  rules above. Guest join stays server-side (the `joinByCode` / `redeemInvite`
  Cloud Functions run with admin and bypass rules).
- **Consent node.** `consents/{uid}` — own read/write only (unbundled per §2).

### The two manual checks before `firebase deploy --only database`
1. A write to a shared answer that hasn't opened yet is **rejected**.
2. A member cannot write the other role's answer leaf.
Plus a regression pass: create a session, join by code, answer, mark a part done,
reveal — all still work.

## Answers private until you've both finished a part (design refresh, item 5)

Built and emulator-tested (`npm run test:rules`, `src/lib/privacy.rules.test.ts`).
This replaces the per-answer read gate that used to be staged here.

- **Your answers, guesses and importance ratings** are written to
  `private/{uid}/{code}/decks/{store}/{answers|guesses|importance}/{qid}`.
  `store` is the topic, or for a question older than the topics (Dec 2026) the
  deck it was in then, so nobody's answers had to be moved
  (`src/lib/questions.ts` `storeOf`). `via/{qid}` ("path", "talk" or "both")
  sits beside them: where you've met the question. It is yours alone.
  Only you can read or write it; entries are scalars, only for a session
  you're a member of, and you can revise them until the part opens (the guess
  screen's "change").
- **The shared session holds no answers until a part opens.** No client can
  write `sessions/{code}/decks/{slug}/guesses` at all, nor `answers`,
  `importance` or `changed` for a question that isn't open to you both, nor
  the `published` / `pathPublished` stamps, nor create a session that already
  carries answers, flags, a path or a guest.
- **A part opens when both "done" flags are in.** The `publishPart` callable
  (and the reveal-email trigger, once that's deployed) copies exactly that
  part's entries for both partners into the shared session and stamps it
  published, in one atomic update. A question opens only if you both answered
  it there, so nothing shared says who passed. An answer given only in the
  other place (`via`) waits for that place to be finished. A part opens once: asking again
  changes nothing. A question can come up a second time (in your path, then in
  a conversation); if one of you changes their answer there, finishing that
  second part is what opens the new one, and `changed/{qid}/{role}` marks it.
  Each partner can only write their own role's
  `done` / `started` / `pathDone` flag, so neither can open the other's answers
  early. Path steps use `pathDone/{step}/{role}` and `pathPublished/{step}`.
- **Changing an open answer** (Dec 2026, Dave's ask): from the answers screen,
  once you've talked, you can change your own answer and how much it matters.
  One write moves your private copy and the open one
  (`changeOpenAnswer` in `src/lib/session.ts`), so the score moves on both
  phones at once. The rules allow it only on your own role's leaf, only while
  the session holds an answer from **both** of you to that question, and only
  if `changed/{qid}/{role}` is set with it, so it can never happen unseen. It
  can't be used to share an answer early or to take an open one away.
  Emulator-tested.
- **Partner status** ("Judah hasn't started this part yet") reads only the
  shared `started` and `done` flags.
- **Export and delete** include and purge the private space. When one of you
  deletes their account, everything the two of you had opened is closed: the one
  who stays keeps their own answers, back in their private space, and a new
  partner in the session starts with nothing open. Their guesses and talk notes
  from before are kept for them too (`private/{uid}/{code}/before`, in their
  export), out of the session.
- **Talk it through** (item 13): `decks/{slug}/talks/{qid}/{pinned|talked|at|note}/{role}`.
  Each partner writes only their own role. `at` is a timestamp no later than
  now; `note` ("One thing we'll try") is a 1–280 character string, readable by
  both members, never by an outsider. Export returns only your own; delete
  removes yours and moves your partner's to their private space (`before`).
  Emulator-tested.
- **`stage` and `children`** (Dec 2026): the stage is set, and put right,
  through the server (`generatePath({ stage })`) until one of you has finished a
  step of the current path (`pathDone`). A client can only write it where there
  is none. The person joining is asked to confirm it. A finished part that has more questions at the
  new stage opens to whoever finished it again. `children` is
  a yes or no either member can set.
- **The path** is laid by `generatePath` and can't be written by a client. Which
  steps you've opened (`private/{uid}/{code}/pathLamps`) is yours alone, so each
  of you gets the reveal for yourself. A
  couple on an older path move to the new steps; where they'd got to is kept
  under `pathBefore`, and every answer stays with its question.
- **Life right now** (check-in parts) can be answered again 90 days after it
  opened: `publishPart({ slug, level, again: true })` closes the part. The
  answers stay as they were until you've both finished it again.

### Deploy order (Dave)

1. `firebase deploy --only functions` (adds `publishPart`).
2. `firebase deploy --only database` (the new rules).
3. Deploy Hosting (the client that writes to the private space).

That was the first release of the private space. CI now deploys the rules, then
the functions, then the site, and stops at the first one that fails.
Between 2 and 3, a client still on the old build cannot save answers (the old
write path is closed), so do 2 and 3 back to back.

## Superseded: the both-answered READ gate (kept for history)


The spec also wants a partner's answer to be **unreadable until both roles have
answered it** — enforced server-side, not in the client. That is intentionally
**not active** in this file, because it cannot ship without a client change:

- RTDB read rules cascade — a `.read` granted at `sessions/{code}` grants read to
  the whole subtree, so a per-answer gate can only work if the session-level read
  is **removed** and reads move to the leaves.
- The current client (`useSession`) reads the whole session in one `onValue`.
  Under a leaf-level read gate that call is denied outright, so the client must be
  reworked to read metadata + per-answer paths.

Target read rule (enable together with the `useSession` rework, then re-verify):

```
sessions/{code}/decks/{slug}/answers/{qid}
  ".read": "member && (data.numChildren() >= 2
             || data.child(<my role>).exists())"
```

with the session-level `.read` narrowed to metadata only. This is the one
remaining piece of §9 and should be built and verified against a dev target with
two accounts, not shipped blind — it reworks the live reveal read path.

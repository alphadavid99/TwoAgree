// Typed, obviously-fictional fixture data. Every person here is a placeholder
// ("Sarah Placeholder", "Judah Placeholder"), every address is @example.invalid
// (a reserved TLD that can never resolve), and every free-text answer says it
// is a sample. No value is derived from a real account or a real session.
import type { User } from 'firebase/auth'
import { DECKS, questionOf, type Question } from '../lib/questions'
import { levelList, lvlQs, nLevels as nLevelsFor, topicsFor } from '../lib/leveling'
import type { Aud } from '../lib/aud'
import { PATHS, PATH_STEPS } from '../data/path.generated'
import type { DeckData, AnswerValue } from '../lib/scoring'
import { STARTER_QIDS } from '../lib/onboarding'
import { optValue } from '../lib/who'
import type { Profile, Session, Stage } from '../types'

export const HOST_NAME = 'Sarah Placeholder'
export const GUEST_NAME = 'Judah Placeholder'
export const HOST_EMAIL = 'sarah.placeholder@example.invalid'
export const GUEST_EMAIL = 'judah.placeholder@example.invalid'

export const fixtureUser = (
  uid: string,
  o: { anonymous?: boolean; name?: string; email?: string } = {},
): User =>
  ({
    uid,
    isAnonymous: !!o.anonymous,
    displayName: o.anonymous ? null : (o.name ?? HOST_NAME),
    email: o.anonymous ? null : (o.email ?? HOST_EMAIL),
    photoURL: null,
  }) as unknown as User

export const profileOf = (name: string, email: string): Profile => ({
  name,
  email,
  bio: 'Sample bio (fixture): coffee, long walks and a standing Sunday call with my sister.',
  created: 1_700_000_000_000,
  updated: 1_700_000_000_000,
})

// ---- Decks the gallery leans on --------------------------------------------
// The couple every frame shares, unless it says otherwise: in a relationship.
export const AUD: Aud = { stage: 'relationship' }
const ORDER = topicsFor(AUD)
export const TOPICS = ORDER
export const nLevels = (slug: string) => nLevelsFor(slug, AUD)
export const MULTI = ORDER.find((s) => nLevels(s) >= 3) ?? ORDER[0] // mid-deck, several parts
export const FULL = 'marriage-roles' // fully answered by both
export const FIRST = ORDER[0]
export const SINGLE = ORDER.find((s) => nLevels(s) === 1 && s !== FULL) ?? ORDER[2]
export const STARTER_SLUG = 'fun'

// ---- Answer builders (host and guest deliberately differ a little) ---------
const SAMPLE_OPEN: Record<'host' | 'guest', string> = {
  host: 'Sample answer (fixture): a shared rhythm of prayer matters to me.',
  guest: 'Sample answer (fixture): I want us to keep a weekly habit of reading together.',
}

// An mc pick stored the way the app stores it: positions, except the two
// people in a "which of you" question, stored as "host" / "guest" (lib/who.ts).
const mcValue = (q: Pick<Question, 'type' | 'opts' | 'who'>, i: number): AnswerValue =>
  optValue(q as Question, i)

export function answerFor(
  q: Pick<Question, 'type' | 'opts' | 'who'>,
  who: 'host' | 'guest',
  i: number,
): AnswerValue {
  if (q.type === 'scale') return who === 'host' ? 4 : i % 3 === 0 ? 4 : 5
  if (q.type === 'mc')
    return mcValue(q, who === 'host' ? 0 : i % 2 === 0 ? 0 : Math.min(1, (q.opts?.length ?? 1) - 1))
  if (q.type === 'rank') {
    const n = q.opts?.length ?? 3
    const base = Array.from({ length: n }, (_, k) => k)
    if (who === 'guest' && n > 1) [base[0], base[1]] = [base[1], base[0]]
    return base.join(',')
  }
  return SAMPLE_OPEN[who]
}

/** `levels` parts fully answered by both; optionally the host part-way into the next. */
export function fakeDeck(
  slug: string,
  levels: number,
  hostPartialNext = 0,
  perfect = false,
): DeckData {
  const deck: Required<Pick<DeckData, 'answers' | 'guesses' | 'done'>> = {
    answers: {},
    guesses: {},
    done: {},
  }
  const parts = levelList(slug, AUD)
  for (const l of parts.slice(0, levels)) {
    lvlQs(slug, l, AUD).forEach((q, i) => {
      const host = answerFor(q, 'host', i)
      deck.answers[q.id] = { host, guest: perfect ? host : answerFor(q, 'guest', i) }
      if (q.guessable && q.type !== 'rank' && i % 2 === 0) {
        deck.guesses[q.id] = {
          host: deck.answers[q.id].guest!,
          guest: i % 4 === 0 ? deck.answers[q.id].host! : 99,
        }
      }
    })
    deck.done[l] = { host: true, guest: true }
  }
  if (hostPartialNext > 0 && levels < parts.length) {
    lvlQs(slug, parts[levels], AUD)
      .slice(0, hostPartialNext)
      .forEach((q, i) => {
        deck.answers[q.id] = { host: answerFor(q, 'host', i) }
      })
  }
  return deck
}

/** Host finished part 1 of a deck; the guest answered nothing. */
export function hostOnlyDeck(slug: string, level = 0): DeckData {
  const deck: Required<Pick<DeckData, 'answers' | 'done'>> = { answers: {}, done: {} }
  lvlQs(slug, level, AUD).forEach((q, i) => {
    deck.answers[q.id] = { host: answerFor(q, 'host', i) }
  })
  deck.done[level] = { host: true }
  return deck
}

/** Shows every flag shape: mutual blind spot, one-sided, and uneven stakes. */
export function flagDeck(slug: string): DeckData {
  const qs0 = lvlQs(slug, 0, AUD)
  const mcqs = qs0.filter((q) => q.type === 'mc')
  const scaleqs = qs0.filter((q) => q.type === 'scale')
  const answers: NonNullable<DeckData['answers']> = {}
  const guesses: NonNullable<DeckData['guesses']> = {}
  const importance: NonNullable<DeckData['importance']> = {}
  if (scaleqs[0]) {
    answers[scaleqs[0].id] = { host: 3, guest: 3 }
    importance[scaleqs[0].id] = { host: 5, guest: 1 }
  }
  if (mcqs[0]) {
    const [a, b] = [mcValue(mcqs[0], 0), mcValue(mcqs[0], 1)]
    answers[mcqs[0].id] = { host: a, guest: b }
    guesses[mcqs[0].id] = { host: a, guest: b }
  }
  if (mcqs[1]) {
    const [a, b] = [mcValue(mcqs[1], 0), mcValue(mcqs[1], 1)]
    answers[mcqs[1].id] = { host: a, guest: b }
    guesses[mcqs[1].id] = { host: a }
  }
  qs0.forEach((q) => {
    if (answers[q.id]) return
    const v = q.type === 'scale' ? 3 : q.type === 'rank' ? q.opts!.map((_, i) => i).join(',') : mcValue(q, 0)
    answers[q.id] = { host: v, guest: v }
  })
  return { answers, guesses, importance, done: { 0: { host: true, guest: true } } }
}

/** A part pinned to ≈`hit`% agreement, for each rung of the celebration ladder. */
export function tunedReveal(slug: string, hit: number): { deck: DeckData; qs: Question[] } {
  // Only what counts towards Agree, or the percentage wouldn't be `hit`.
  const qs = levelList(slug, AUD).flatMap((l) => lvlQs(slug, l, AUD)).filter((q) => q.type === 'mc' && q.matters)
  const answers: NonNullable<DeckData['answers']> = {}
  qs.forEach((q, i) => {
    const last = (q.opts?.length ?? 2) - 1
    const match = i < Math.round((hit / 100) * qs.length)
    answers[q.id] = { host: mcValue(q, 0), guest: mcValue(q, match ? 0 : Math.min(1, last)) }
  })
  return { deck: { answers, done: { 0: { host: true, guest: true } } }, qs }
}

/** The starter set both partners answer in onboarding (and see revealed). */
export function starterDeck(): DeckData {
  const answers: NonNullable<DeckData['answers']> = {}
  const guesses: NonNullable<DeckData['guesses']> = {}
  STARTER_QIDS.forEach((id, i) => {
    const q = questionOf(id, AUD)
    if (!q || (q.type !== 'mc' && q.type !== 'scale')) return
    const host = answerFor(q, 'host', i)
    answers[id] = { host, guest: answerFor(q, 'guest', i) }
    guesses[id] = { host: answers[id].guest!, guest: host }
  })
  return { answers, guesses, done: { 0: { host: true, guest: true } } }
}

/** A deck with the talk loop populated (one open, one half-closed, one closed). */
// The talk list: one question you pinned, one your partner has ticked (so you're
// asked, "Have you talked this through yet?"), one you've both ticked, with the
// dates and a note. `ticked`: you've ticked the first one and are waiting.
export function talkDeck(slug: string, mode: 'asked' | 'ticked' = 'asked'): DeckData {
  const d = fakeDeck(slug, nLevels(slug))
  const mcs = DECKS[slug].questions.filter((q) => q.type === 'mc' && q.matters && d.answers?.[q.id]).slice(0, 3)
  return {
    ...d,
    talks: {
      [mcs[0].id]: { pinned: { host: true }, ...(mode === 'ticked' ? { talked: { host: true }, at: { host: Date.UTC(2026, 9, 20) } } : {}) },
      ...(mode === 'ticked' ? {} : { [mcs[1].id]: { pinned: { guest: true }, talked: { guest: true }, at: { guest: Date.UTC(2026, 9, 20) } } }),
      [mcs[2].id]: {
        pinned: { host: true },
        talked: { host: true, guest: true },
        at: { host: Date.UTC(2026, 9, 12), guest: Date.UTC(2026, 9, 14) },
        note: { host: 'One joint account for bills, our own for the rest' },
      },
    },
  }
}

// ---- The Path ---------------------------------------------------------------
export const pathOf = (stage: 'relationship' | 'engaged' | 'married' = 'relationship'): NonNullable<Session['path']> => ({
  generatedAt: 1,
  version: 2,
  stage,
  steps: Object.fromEntries(
    PATHS[stage].map((x, i) => [
      i,
      { key: x.key, mechanic: PATH_STEPS.find((m) => m.key === x.key)!.mechanic as 'guess' | 'noguess', qids: [...x.qids, x.bonus] },
    ]),
  ),
})

/** A path with its first `walked` steps finished together, answers and all.
 *  They agree on most of it, less so further along. */
export function walkedPath(walked: number): Pick<Session, 'path' | 'pathLamps' | 'pathDone' | 'pathPublished' | 'decks'> {
  const path = pathOf()
  const decks: Record<string, DeckData> = {}
  const on: Record<string, true> = {}
  const done: Record<string, { host: true; guest: true }> = {}
  for (let i = 0; i < walked; i++) {
    const { qids } = path.steps![String(i)]
    qids.forEach((id, n) => {
      const q = questionOf(id, AUD)
      if (!q) return
      const slug = STORE
      const d = (decks[slug] ??= { answers: {}, guesses: {} })
      const host = answerFor(q, 'host', n)
      const apart = n < 1 + Math.floor(i / 4)
      const other = q.type === 'scale' ? 1 : q.type === 'mc' ? mcValue(q, (q.opts?.length ?? 2) - 1) : answerFor(q, 'guest', 0)
      d.answers![id] = { host, guest: apart || q.type === 'open' ? other : host }
      if (q.guessable && q.type !== 'rank' && q.type !== 'open') d.guesses![id] = { host, guest: host }
    })
    on[i] = true
    done[i] = { host: true, guest: true }
  }
  return { path, pathLamps: on, pathDone: done, pathPublished: on, decks }
}
// Answers are gathered by question (lib/privacy.ts mergePrivate), so where a
// fixture keeps them doesn't matter as long as it goes through that.
const STORE = 'us'

// ---- Sessions ---------------------------------------------------------------
export type Seat = { host: string; guest?: string }

export function sessionOf(
  seat: Seat,
  o: { stage?: Stage; decks?: Record<string, DeckData>; path?: boolean; lamps?: number } = {},
): Session {
  const s: Session = {
    created: 1_700_000_000_000,
    stage: o.stage ?? 'relationship',
    members: {
      host: { name: HOST_NAME, uid: seat.host },
      ...(seat.guest ? { guest: { name: GUEST_NAME, uid: seat.guest } } : {}),
    },
    uids: { [seat.host]: true, ...(seat.guest ? { [seat.guest]: true } : {}) },
    decks: o.decks ?? {},
  }
  if (o.path) {
    const { decks, ...rest } = walkedPath(o.lamps ?? 3)
    Object.assign(s, rest)
    for (const [slug, d] of Object.entries(decks ?? {})) {
      const was = s.decks![slug]
      s.decks![slug] = {
        ...was,
        answers: { ...d.answers, ...was?.answers },
        guesses: { ...d.guesses, ...was?.guesses },
      }
    }
  }
  return s
}

// ---- Default callable behaviour ---------------------------------------------
export const exportFixture = (uid: string) => ({
  exportedAt: '2026-01-01T00:00:00.000Z',
  uid,
  profile: { name: HOST_NAME, email: HOST_EMAIL, bio: 'Sample bio (fixture)', created: 1_700_000_000_000 },
  intake: null,
  consent: null,
  sessions: {},
})

// The frame catalogue: every routed screen and major state, in user-journey
// order. Most frames mount the app's REAL top-level components (App,
// SessionApp, Onboarding…) against a fixture database, then script the same
// taps a person would make to reach the state — so what's reviewed is what
// ships, not a redrawn imitation.
import { StageCheck } from '../components/StageCheck'
import { Wordmark } from '../brand/Wordmark'
import { Flux } from '../components/Flux'
import type { ReactNode } from 'react'
import App from '../App'
import Onboarding from '../screens/Onboarding'
import RevealScreen from '../screens/RevealScreen'
import PlayScreen from '../screens/PlayScreen'
import PathStep, { WalkedScreen } from '../screens/PathStep'
import { PathFlow } from '../screens/PathScreen'
import SessionApp from '../screens/SessionApp'
import { ErrorBoundary } from '../components/ErrorBoundary'
import { DECKS, deckOf, questionOf, type Question } from '../lib/questions'
import { PATHS } from '../data/path.generated'
import { mergePrivate } from '../lib/privacy'
import { stepMeta } from '../lib/path'
import { levelList, lvlQs, partName } from '../lib/leveling'
import { deckName } from '../lib/questions.fr'
import { revealKey } from '../lib/progress'
import { NOT_YET, asksImportance } from '../lib/scoring'
import { PathScene, SCENE_KEYS } from '../components/PathScene'
import { KitSheet } from './KitSheet'
import type { DeckData } from '../lib/scoring'
import {
  markRevealSeen,
  setActiveCode,
  setLastDeck,
  setOnbCheckpoint,
  setSeenPathIntro,
  type OnbCheckpoint,
} from '../lib/local'
import type { Session } from '../types'
import type { Step } from './actions'
import type { Ctx, FrameDef } from './Frame'
import { CODE } from './Frame'
import type { FrameRuntime } from './mock/runtime'
import {
  AUD, FIRST, FULL, GUEST_EMAIL, GUEST_NAME, HOST_EMAIL, HOST_NAME, MULTI, SINGLE,
  STARTER_SLUG, TOPICS, answerFor, fakeDeck, flagDeck, hostOnlyDeck, nLevels, pathOf, profileOf, sessionOf,
  starterDeck, talkDeck, tunedReveal,
} from './fixtures'

const never = () => new Promise<never>(() => {})
const fail = (code: string, message = code) => () => {
  throw Object.assign(new Error(message), { code })
}

// ---- database helpers -------------------------------------------------------
const people = (c: Ctx) => ({
  [c.uid]: profileOf(HOST_NAME, HOST_EMAIL),
  [c.partnerUid]: profileOf(GUEST_NAME, GUEST_EMAIL),
})
const seat = (c: Ctx) => ({ host: c.uid, guest: c.partnerUid })
const dbWith =
  (mk: (c: Ctx) => Session | null, extra?: (c: Ctx) => Record<string, unknown>) =>
  (c: Ctx) => ({
    users: people(c),
    ...(mk(c) ? { sessions: { [c.code]: mk(c) } } : {}),
    ...extra?.(c),
  })

// A joined couple part-way through: one deck mid-way, one finished, one part in.
// For you: Judah's invite kept for later, a part he's finished, one under way,
// and Sarah's own invite he hasn't started.
const forYouSession = (c: Ctx): Session => {
  const [a, b, d] = TOPICS.filter((x) => nLevels(x) > 1 && ![MULTI, FULL, FIRST, SINGLE].includes(x))
  return {
    ...couple(c),
    invites: {
      [`${a}~0`]: { from: 'guest', slug: a, level: 0, status: 'later', at: Date.now() - 3_600_000 },
      [`${d}~0`]: { from: 'host', slug: d, level: 0, status: 'asked', at: Date.now() - 600_000 },
    },
    decks: {
      ...couple(c).decks,
      [b]: { started: { 0: { guest: true }, 1: { guest: true } }, done: { 0: { guest: true } } },
    },
  }
}
const couple = (c: Ctx, o: Parameters<typeof sessionOf>[1] = {}) =>
  sessionOf(seat(c), {
    decks: { [MULTI]: fakeDeck(MULTI, 1, 4), [FULL]: fakeDeck(FULL, nLevels(FULL)), [FIRST]: fakeDeck(FIRST, 1) },
    ...o,
  })

// A multi-part conversation neither of the couple has started.
const FRESH = TOPICS.find((x) => nLevels(x) > 1 && ![MULTI, FULL, FIRST, SINGLE].includes(x))!

// ---- App-hosted frames (signed in, in a session) ----------------------------
type AppOpts = Partial<Omit<FrameDef, 'render' | 'bare' | 'db'>> & {
  id: string
  title: string
  flow: string
  session?: (c: Ctx) => Session | null
  tab?: 'Talk' | 'Together' | 'You' | 'Path'
  /** Reveals not marked "seen" show the herald card on Home. */
  heraldFor?: boolean
  extraDb?: (c: Ctx) => Record<string, unknown>
  openSlug?: string
  lastDeck?: string
}

function inSession(o: AppOpts): FrameDef {
  const { session, tab, heraldFor, extraDb, openSlug, lastDeck, steps, seed, ...rest } = o
  return {
    ...rest,
    db: dbWith((c) => (session ? session(c) : couple(c)), extraDb),
    seed: (c) => {
      setActiveCode(c.uid, c.code)
      if (lastDeck) setLastDeck(c.uid, c.code, lastDeck)
      if (!heraldFor)
        for (const slug of TOPICS)
          for (const l of levelList(slug, AUD)) markRevealSeen(c.uid, c.code, revealKey(slug, l))
      seed?.(c)
    },
    steps: [...(tab ? ([{ wait: 150 }, { click: tab }] as Step[]) : []), ...(steps ?? [])],
    // Bare either way: App brings its own phone frame, and the openSlug case
    // builds one here (wrapping it twice set its top row lower).
    bare: true,
    render: (c) =>
      openSlug ? (
        <div className="phone">
          <Flux />
          <SessionApp code={c.code} user={c.user!} onLeave={() => {}} openSlug={openSlug} />
        </div>
      ) : (
        <App />
      ),
  }
}

// ---- Onboarding-hosted frames -------------------------------------------------
const cp = (o: Partial<OnbCheckpoint> & Pick<OnbCheckpoint, 'flow' | 'step'>) => (c: Ctx) =>
  setOnbCheckpoint(c.uid, {
    code: c.code,
    role: o.flow === 'a' ? 'host' : 'guest',
    myName: o.flow === 'a' ? 'Sarah' : 'Judah',
    partnerName: o.flow === 'a' ? 'Judah' : 'Sarah',
    initiatorName: o.flow === 'b' ? 'Sarah' : undefined,
    stage: 'relationship',
    ...o,
  })

const INVITE = { kind: 'token', value: 'FIXTURE-TOKEN', from: 'Sarah' } as const
const starterDb = (c: Ctx) => ({
  users: people(c),
  sessions: {
    [c.code]: sessionOf(seat(c), { decks: { [STARTER_SLUG]: starterDeck() } }),
  },
})
const onboarding = (invite: boolean, extra: Partial<FrameDef> & Pick<FrameDef, 'id' | 'title'> & { flow?: string }): FrameDef => ({
  flow: invite ? 'join' : 'welcome',
  user: 'anon',
  db: starterDb,
  render: () => <Onboarding invite={invite ? INVITE : null} onDone={() => {}} />,
  ...extra,
})

const toConsent: Step[] = [
  { click: /^Start$/ },
  { type: '#me', value: 'Sarah' },
  { type: '#them', value: 'Judah' },
  { click: /In a relationship/ },
  { click: /^Continue/ },
]
const tick: Step[] = [{ sel: 'input[type=checkbox]', nth: 0 }, { sel: 'input[type=checkbox]', nth: 1 }]

// Find the first question matching a predicate, then answer everything before it
// so a PlayScreen opens exactly there.
function playAt(pred: (q: Question) => boolean): { slug: string; level: number; deck: DeckData } | null {
  for (const slug of TOPICS)
    for (const level of levelList(slug, AUD)) {
      const qs = lvlQs(slug, level, AUD)
      const i = qs.findIndex(pred)
      if (i < 0) continue
      // Earlier questions are fully done (answer + guess) so the screen opens
      // on this one rather than resuming into a half-finished guess.
      const answers: NonNullable<DeckData['answers']> = {}
      const guesses: NonNullable<DeckData['guesses']> = {}
      const expects: NonNullable<DeckData['expects']> = {}
      qs.slice(0, i).forEach((q, n) => {
        answers[q.id] = { host: answerFor(q, 'host', n) }
        if (q.guessable && q.type !== 'open') guesses[q.id] = { host: answerFor(q, 'guest', n) }
        if (q.format) expects[q.id] = { host: 3 }
      })
      return { slug, level, deck: { answers, guesses, expects } }
    }
  return null
}
// Open the last question of the first part that ends on a question matching
// `pred`, with everything before it answered.
function playLast(pred: (q: Question) => boolean): { slug: string; level: number; deck: DeckData } | null {
  for (const slug of TOPICS)
    for (const level of levelList(slug, AUD)) {
      const qs = lvlQs(slug, level, AUD)
      if (!pred(qs[qs.length - 1])) continue
      const answers: NonNullable<DeckData['answers']> = {}
      const guesses: NonNullable<DeckData['guesses']> = {}
      qs.slice(0, -1).forEach((q, n) => {
        answers[q.id] = { host: answerFor(q, 'host', n) }
        if (q.guessable && q.type !== 'open') guesses[q.id] = { host: answerFor(q, 'guest', n) }
      })
      return { slug, level, deck: { answers, guesses } }
    }
  return null
}
const playFrame = (
  id: string,
  title: string,
  at: ReturnType<typeof playAt>,
  steps: Step[] = [],
  note?: string,
  extra: Partial<FrameDef> = {},
): FrameDef =>
  at
    ? {
        id, flow: 'play', title, note, steps, ...extra,
        db: dbWith((c) => sessionOf(seat(c))),
        render: (c) => (
          <PlayScreen code={c.code} slug={at.slug} level={at.level} role="host" deck={at.deck}
            partnerName="Judah" names={{ host: HOST_NAME, guest: GUEST_NAME, me: "host" }} onFinish={() => {}} onExit={() => {}} />
        ),
      }
    : { id, flow: 'play', title, render: () => null, unrenderable: 'No such question type in the bank.' }

// A deck just finished by the host, partner not yet: the waiting screen.
const partnerFinishes = (slug: string) => (rt: FrameRuntime) => {
  const s = (rt.db.sessions as Record<string, Session>)[CODE]
  const d = fakeDeck(slug, nLevels(slug))
  // ...and the server publishes it (functions/src/publish.ts).
  d.published = Object.fromEntries(levelList(slug, AUD).map((l) => [l, true]))
  s.decks![slug] = d
  rt.listeners.forEach((fn) => fn())
}
// A part's row, by its name.
const partLabel = (slug: string, level: number) => new RegExp(partName(slug, level).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
const deckLabel = (slug: string) => new RegExp(DECKS[slug].name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))

// ---- Reveal ladder ------------------------------------------------------------
// A stand-in profile photo for the gallery: a soft portrait shape drawn on a
// canvas (no real person), as the small JPEG the app stores.
const fakePhoto = (hue: number): string => {
  const cv = document.createElement('canvas')
  cv.width = cv.height = 256
  const g = cv.getContext('2d')!
  const bg = g.createLinearGradient(0, 0, 256, 256)
  bg.addColorStop(0, `hsl(${hue} 45% 78%)`)
  bg.addColorStop(1, `hsl(${hue + 30} 40% 62%)`)
  g.fillStyle = bg
  g.fillRect(0, 0, 256, 256)
  g.fillStyle = `hsl(${hue} 30% 38%)`
  g.beginPath(); g.arc(128, 104, 46, 0, Math.PI * 2); g.fill()
  g.beginPath(); g.ellipse(128, 262, 96, 92, 0, Math.PI, 0); g.fill()
  return cv.toDataURL('image/jpeg', 0.82)
}

const revealTier = (id: string, title: string, hit: number, note: string, more: Step[] = [], photos = false): FrameDef => {
  const tuned = tunedReveal('work-money', hit)
  return {
    id, flow: 'reveal', title, note,
    db: dbWith((c) => sessionOf(seat(c))),
    // A tap skips ahead: once to the card, once to land the count. Then let
    // the celebration play behind the settled card.
    steps: [{ wait: 600 }, { sel: '.rc' }, { wait: 300 }, { sel: '.rc' }, { wait: 2600 }, ...more],
    render: (c) => (
      <RevealScreen slug="work-money" level={0} role="host" deck={tuned.deck} myName="Sarah"
        partnerName="Judah" questions={tuned.qs} code={c.code} pick={{ line: 0, verse: 0 }} onDone={() => {}}
        myPhoto={photos ? fakePhoto(330) : undefined} partnerPhoto={photos ? fakePhoto(30) : undefined} />
    ),
  }
}

const pathSession = (c: Ctx, walked = 3): Session => sessionOf(seat(c), { path: true, lamps: walked })
// PathStep and the Lookout are mounted on their own here, so they get the
// session as useSession hands it to the app.
const asSeen = (x: Session): Session => mergePrivate(x, null, 'host')!
const STEP = (i: number) => pathOf().steps![String(i)]
// One step finished by Sarah only.
const stepWaiting = (c: Ctx, i: number): Session => ({ ...pathSession(c, i), pathDone: { ...pathSession(c, i).pathDone, [i]: { host: true } } })
const LAST = PATHS.relationship.length
const SHARE = PATHS.relationship.findIndex((x) => stepMeta(x.key)?.mechanic === 'noguess')
const seenIntro = (c: Ctx) => setSeenPathIntro(c.uid)

const FLOW_TITLES: [string, string][] = [
  ['kit', '0 · The kit (design system)'],
  ['boot', '1 · Boot & errors'],
  ['welcome', '2 · Welcome & onboarding (the person who arrives first)'],
  ['join', '3 · Joining by invite (the person they bring)'],
  ['auth', '4 · Sign in & account'],
  ['start', '5 · Signed in, no session yet'],
  ['sessionstate', '6 · Session loading & access'],
  ['home', '7 · Home'],
  ['talk', '8 · Talk (conversations)'],
  ['play', '9 · Answering'],
  ['wait', '10 · Waiting & unlocking'],
  ['reveal', '11 · Reveal'],
  ['together', '12 · Together (results)'],
  ['path', '13 · The Path'],
  ['profile', '14 · Profile & settings'],
]
export const FLOWS = FLOW_TITLES.map(([id, title]) => ({ id, title }))

const Boom = (): ReactNode => {
  throw new Error('Fixture render error (intentional, to show the fallback screen)')
}

export const FRAMES: FrameDef[] = [
  // ============ 0 · The kit ============
  { id: 'kit-sheet', flow: 'kit', title: 'Every kit piece', note: 'docs/design-system.md. Pressing a button drops its base.', render: () => <KitSheet /> },
  {
    id: 'kit-scenes', flow: 'kit', title: 'The Path: every code-drawn landmark', note: 'One per step, the lamps lit so far. Illustrated versions drop into the same spot later.',
    render: () => (
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, padding: 12 }}>
        {SCENE_KEYS.map((k, i) => <PathScene key={k} stepKey={k} lit={i} label={k} className="scene-thumb" />)}
      </div>
    ),
  },

  // ============ 1 · Boot & errors ============
  { id: 'boot-checking', flow: 'boot', title: 'Checking your account', authPending: true, bare: true, render: () => <App /> },
  {
    id: 'boot-crash', flow: 'boot', title: 'Render-error fallback (ErrorBoundary)',
    note: 'The app’s last line of defence. console.error is expected here.',
    render: () => (<ErrorBoundary><Boom /></ErrorBoundary>),
  },

  // ============ 2 · Welcome & onboarding (initiator) ============
  onboarding(false, { id: 'onb-welcome', title: 'Welcome', user: null }),
  onboarding(false, { id: 'onb-names', title: 'Names and stage, one screen', steps: [{ click: /^Start$/ }] }),
  onboarding(false, { id: 'onb-stage', title: 'Names and stage, filled in', steps: [{ click: /^Start$/ }, { type: '#me', value: 'Sarah' }, { type: '#them', value: 'Judah' }, { click: /In a relationship/ }] }),
  onboarding(false, { id: 'onb-consent', title: 'Consent (two ticks)', steps: toConsent }),
  onboarding(false, { id: 'onb-consent-ticked', title: 'Consent, both ticked', steps: [...toConsent, ...tick] }),
  onboarding(false, {
    id: 'onb-consent-error', title: 'Consent: save failed',
    note: 'Database write denied → friendly error.',
    denyWrites: ['consents'], steps: [...toConsent, ...tick, { click: /Start →/ }, { wait: 150 }],
  }),
  onboarding(false, { id: 'onb-q-answer', title: 'Starter question: answer', seed: cp({ flow: 'a', step: 'questions' }), steps: [{ sel: '.opt' }] }),
  onboarding(false, { id: 'onb-q-guess', title: 'Starter question: guess your partner', seed: cp({ flow: 'a', step: 'questions' }), steps: [{ sel: '.opt' }, { click: /Next/ }, { wait: 200 }, { sel: '.opt', nth: 1 }] }),
  onboarding(false, { id: 'onb-profile', title: 'Create your profile (account)', seed: cp({ flow: 'a', step: 'profile' }) }),
  onboarding(false, {
    id: 'onb-profile-error', title: 'Create your profile: email taken',
    seed: cp({ flow: 'a', step: 'profile' }), authError: 'auth/email-already-in-use',
    steps: [{ type: '#oe', value: 'sarah.placeholder@example.invalid' }, { type: '#op', value: 'fixture-password' }, { click: /Create account/ }, { wait: 150 }],
  }),
  onboarding(false, { id: 'onb-invite', title: 'Invite your partner', seed: cp({ flow: 'a', step: 'invite' }) }),
  onboarding(false, { id: 'onb-menu', title: 'Where would you like to start?', seed: cp({ flow: 'a', step: 'menu' }) }),

  // ============ 3 · Joining by invite ============
  onboarding(true, { id: 'join-arrive', title: 'You’ve been invited' }),
  {
    id: 'join-stage', flow: 'join', title: 'Is this where you are? (stage)', note: 'Sarah set it; Judah says it’s right, or changes it.',
    db: dbWith((c) => sessionOf({ host: c.partnerUid, guest: c.uid }, { stage: 'engaged' })),
    render: (c) => (<section className="screen-enter"><div className="brandhead"><Wordmark size={32} /></div><StageCheck code={c.code} onDone={() => {}} /></section>),
  },
  {
    id: 'join-stage-change', flow: 'join', title: 'Is this where you are? Changing it',
    db: dbWith((c) => sessionOf({ host: c.partnerUid, guest: c.uid }, { stage: 'engaged' })),
    steps: [{ wait: 200 }, { click: 'Change it' }, { click: 'Married' }],
    render: (c) => (<section className="screen-enter"><div className="brandhead"><Wordmark size={32} /></div><StageCheck code={c.code} onDone={() => {}} /></section>),
  },
  {
    id: 'join-stage-locked', flow: 'join', title: 'Is this where you are? Too late to change', note: 'Sarah has already finished a step of the path.',
    db: dbWith((c) => ({ ...sessionOf({ host: c.partnerUid, guest: c.uid }, { stage: 'engaged' }), path: pathOf('engaged'), pathDone: { 0: { host: true } } })),
    render: (c) => (<section className="screen-enter"><div className="brandhead"><Wordmark size={32} /></div><StageCheck code={c.code} onDone={() => {}} /></section>),
  },
  onboarding(true, { id: 'join-about', title: 'What is TwoAgree?', note: 'Opened from the invitation; Back returns to it.', steps: [{ click: /What is TwoAgree/ }] }),
  onboarding(true, { id: 'join-name', title: 'Your name', steps: [{ click: /^Join Sarah/ }] }),
  onboarding(true, { id: 'join-consent', title: 'Consent', steps: [{ click: /^Join Sarah/ }, { type: '#nm', value: 'Judah' }, { click: /^Continue/ }] }),
  onboarding(true, { id: 'join-questions', title: 'Their turn to answer', seed: cp({ flow: 'b', step: 'questions' }) }),
  onboarding(true, { id: 'join-reveal', title: 'First reveal', note: 'The warm-up reveal the invitee sees before making an account.', seed: cp({ flow: 'b', step: 'reveal' }), steps: [{ wait: 3800 }] }),
  onboarding(true, { id: 'join-saved', title: 'Your answers are saved', note: 'Sarah hasn’t answered these yet, so there’s nothing to open.', db: dbWith((c) => sessionOf(seat(c))), seed: cp({ flow: 'b', step: 'reveal' }) }),
  onboarding(true, { id: 'join-account', title: 'Make it yours (account)', seed: cp({ flow: 'b', step: 'account' }) }),
  onboarding(true, { id: 'join-menu', title: 'Where would you like to start?', seed: cp({ flow: 'b', step: 'path' }) }),
  {
    id: 'join-redeeming', flow: 'join', title: 'Joining your partner’s session…',
    render: () => null,
    unrenderable: 'Driven by the invite link in the page URL, which is module-level state shared by every frame (src/lib/invite.ts). Showing it here would put every other frame in "joining" too.',
  },
  {
    id: 'join-invite-failed', flow: 'join', title: 'Invite link failed (banner)',
    render: () => null,
    unrenderable: 'Same cause as the frame above: it needs a real ?t= link on the page URL.',
  },

  // ============ 4 · Sign in & account ============
  ...(
    [
      ['auth-signup', 'Create account', false, [{ click: /Create one/ }], undefined],
      ['auth-signup-validation', 'Create account: validation', false, [{ click: /Create one/ }, { click: /Create account →/ }], undefined],
      ['auth-signin', 'Sign in (a phone that has never signed in)', false, [], undefined],
      ['auth-signin-error', 'Sign in: wrong password', true, [{ type: '#email', value: 'sarah.placeholder@example.invalid' }, { type: '#pw', value: 'fixture-wrong' }, { click: /Sign in →/ }, { wait: 150 }], { authError: 'auth/invalid-credential' }],
      ['auth-signin-busy', 'Sign in: waiting on the server', true, [{ type: '#email', value: 'sarah.placeholder@example.invalid' }, { type: '#pw', value: 'fixture-password' }, { click: /Sign in →/ }], { authHang: true }],
      ['auth-signup-fields', 'Create account: errors under each field', false, [{ click: /Create one/ }, { type: '#email', value: 'sarah@' }, { type: '#pw', value: 'abc' }, { click: /Create account →/ }], undefined],
      ['auth-signup-taken', 'Create account: email already has an account', false, [{ click: /Create one/ }, { sel: 'input[type=checkbox]', nth: 0 }, { type: '#email', value: 'sarah.placeholder@example.invalid' }, { type: '#pw', value: 'fixture-password' }, { click: /Create account →/ }, { wait: 150 }], { authError: 'auth/email-already-in-use' }],
      ['auth-signin-shown', 'Sign in: password shown', true, [{ type: '#email', value: 'sarah.placeholder@example.invalid' }, { type: '#pw', value: 'fixture-password' }, { click: /Show password/ }], undefined],
      ['auth-reset', 'Password reset sent: Check your email', true, [{ type: '#email', value: 'sarah.placeholder@example.invalid' }, { click: /Forgot password/ }, { wait: 150 }], undefined],
    ] as [string, string, boolean, Step[], Partial<FrameDef> | undefined][]
  ).map(([id, title, returning, steps, extra]): FrameDef => ({
    id, flow: 'auth', title, user: null,
    note: id === 'auth-signup' ? 'Reached via “Already have an account? Sign in” on Welcome, then “Create one”.' : undefined,
    // "Sign in" opens sign-in whatever the device's history; the returning
    // flag is still set per frame so both kinds of phone are exercised.
    steps: [
      [
        { run: () => (returning ? localStorage.setItem('aligned_returning', '1') : localStorage.removeItem('aligned_returning')) },
        { click: /Already have an account/ },
      ],
      ...steps,
    ],
    render: () => <Onboarding invite={null} onDone={() => {}} />,
    ...extra,
  })),

  // ============ 5 · Signed in, no session yet ============
  { id: 'start-profile-loading', flow: 'start', title: 'Loading your profile', pending: (c) => [`users/${c.uid}`], db: dbWith(() => null), bare: true, render: () => <App /> },
  { id: 'start-firstrun', flow: 'start', title: 'First run: set up your profile', db: () => ({}), bare: true, render: () => <App /> },
  { id: 'start-choose', flow: 'start', title: 'Start a session', db: dbWith(() => null), bare: true, render: () => <App /> },
  { id: 'start-stage', flow: 'start', title: 'Start a session: stage picked', db: dbWith(() => null), steps: [{ wait: 150 }, { click: /In a relationship|Engaged|Married/ }], bare: true, render: () => <App /> },
  { id: 'start-join', flow: 'start', title: 'Join with a code', db: dbWith(() => null), steps: [{ wait: 150 }, { click: /I have a code/ }], bare: true, render: () => <App /> },
  { id: 'start-join-tidy', flow: 'start', title: 'Join with a code: typed messily', note: 'Any case, spaces or dashes; it says how it read it.', db: dbWith(() => null), steps: [{ wait: 150 }, { click: /I have a code/ }, { type: '#code', value: 'ab-cd' }], bare: true, render: () => <App /> },
  { id: 'start-join-link', flow: 'start', title: 'Join with a code: a pasted link', db: dbWith(() => null), steps: [{ wait: 150 }, { click: /I have a code/ }, { type: '#code', value: 'https://twoagree.app/?c=abcd&n=Sarah' }], bare: true, render: () => <App /> },
  {
    id: 'start-join-error', flow: 'start', title: 'Join with a code: not found',
    db: dbWith(() => null), callables: { joinByCode: fail('functions/not-found', 'No session with that code.') },
    steps: [{ wait: 150 }, { click: /I have a code/ }, { type: '#code', value: 'ZZZZ' }, { click: /Join →/ }, { wait: 150 }],
    bare: true, render: () => <App />,
  },
  { id: 'start-settings', flow: 'start', title: 'Settings from the landing screen', db: dbWith(() => null), steps: [{ wait: 150 }, { click: /Settings/ }], bare: true, render: () => <App /> },

  // ============ 6 · Session loading & access ============
  inSession({ id: 'session-loading', flow: 'sessionstate', title: 'Opening your session', note: 'The outline of Home, not a spinner.', pending: ['sessions'] }),
  inSession({ id: 'session-loading-still', flow: 'sessionstate', title: 'Opening your session: after 5 seconds', pending: ['sessions'], steps: [{ wait: 5300 }] }),
  inSession({ id: 'session-loading-slow', flow: 'sessionstate', title: 'Opening your session: after 10 seconds', note: 'Try again, and a way back.', pending: ['sessions'], steps: [{ wait: 10300 }] }),
  inSession({ id: 'session-denied', flow: 'sessionstate', title: 'Session unavailable', denied: ['sessions'], note: 'Wrong code, closed session, or not a member.' }),

  // ============ 7 · Home ============
  inSession({ id: 'home-new', flow: 'home', title: 'Partner not yet joined', session: (c) => sessionOf({ host: c.uid }) }),
  inSession({
    id: 'home-invite-busy', flow: 'home', title: 'Partner not yet joined: creating invite link',
    session: (c) => sessionOf({ host: c.uid }), callables: { createInvite: never },
    steps: [{ click: /Send an invite link/ }],
  }),
  inSession({
    id: 'home-solo', flow: 'home', title: 'Partner not yet joined: answers banked',
    session: (c) => sessionOf({ host: c.uid }, { decks: { [FIRST]: hostOnlyDeck(FIRST) } }), lastDeck: FIRST,
  }),
  inSession({ id: 'home-joined', flow: 'home', title: 'Both joined, mid-way', lastDeck: MULTI }),
  inSession({ id: 'home-herald', flow: 'home', title: 'A reveal is ready (herald card)', heraldFor: true, lastDeck: MULTI }),
  inSession({ id: 'home-path', flow: 'home', title: 'Home with the Path card', session: (c) => couple(c, { path: true, lamps: 3 }), lastDeck: MULTI }),

  // ============ 8 · Talk ============
  inSession({ id: 'talk-decks', flow: 'talk', title: 'Conversations: pick up where you left off, then by subject', tab: 'Talk', lastDeck: MULTI }),
  inSession({
    id: 'talk-pickup', flow: 'talk', title: 'Conversations: pick up a part you are part way through', tab: 'Talk',
    session: (c) => sessionOf(seat(c), { decks: { [FRESH]: fakeDeck(FRESH, 1, 3) } }), lastDeck: FRESH,
  }),
  inSession({ id: 'talk-decks-deeper', flow: 'talk', title: 'Conversations: further down, Deeper and honest', tab: 'Talk', steps: [{ wait: 200 }, { scrollToText: /Deeper and honest/ }] }),
  inSession({
    id: 'talk-picker', flow: 'talk', title: 'Choose a part: named parts, both of you on each', note: 'Known and what surprised you sit underneath once a part is open.',
    session: (c) => sessionOf(seat(c), { decks: { [MULTI]: { ...fakeDeck(MULTI, 1), done: { 0: { host: true, guest: true }, 1: { host: true } } } } }),
    openSlug: MULTI,
  }),

  inSession({
    id: 'talk-again', flow: 'talk', title: 'Life right now, three months on: answer it again', note: 'An offer on the conversation’s own page. Nothing reminds you.',
    session: (c) => { const d = fakeDeck('right-now', nLevels('right-now')); d.publishedAt = Object.fromEntries(Object.keys(d.done!).map((l) => [l, Date.now() - 100 * 86_400_000])); return sessionOf(seat(c), { decks: { 'right-now': d } }) },
    tab: 'Talk', lastDeck: 'right-now',
  }),
  inSession({ id: 'talk-children', flow: 'talk', title: 'Children: do either of you already have any?', session: (c) => couple(c), openSlug: 'children' }),
  inSession({ id: 'home-friends', flow: 'home', title: 'Friends: conversations only, no path', session: (c) => sessionOf(seat(c), { stage: 'friends', decks: { fun: fakeDeck('fun', 1) } }), lastDeck: 'fun' }),
  inSession({ id: 'talk-friends', flow: 'talk', title: 'Friends: the conversations they have', session: (c) => sessionOf(seat(c), { stage: 'friends', decks: { fun: fakeDeck('fun', 1) } }), tab: 'Talk', lastDeck: 'fun' }),

  // Doing a part together, now (feedback 23).
  inSession({
    id: 'live-choose', flow: 'talk', title: 'Starting a part: with Judah now, or on my own',
    session: (c) => couple(c), openSlug: FRESH,
    steps: [{ wait: 300 }, { sel: '.pp-row', nth: 0 }, { wait: 400 }],
  }),
  inSession({
    id: 'live-asking', flow: 'talk', title: 'Asking Judah to start it now',
    note: 'Judah gets the request in the app; the link is for when the app isn’t open.',
    session: (c) => couple(c), openSlug: FRESH,
    steps: [{ wait: 300 }, { sel: '.pp-row', nth: 0 }, { wait: 300 }, { click: /Do it with Judah now/ }, { wait: 500 }],
  }),
  inSession({
    id: 'live-request', flow: 'talk', title: 'Judah’s invite, as Sarah sees it',
    note: 'Over whatever screen is open. Not right now keeps it in For you.',
    session: (c) => ({ ...couple(c), invites: { [`${FRESH}~0`]: { from: 'guest', slug: FRESH, level: 0, status: 'asked', at: Date.now() } } }),
    steps: [{ wait: 500 }],
  }),
  inSession({
    id: 'live-later', flow: 'talk', title: 'Judah will do it later',
    session: (c) => couple(c), openSlug: FRESH,
    steps: [
      { wait: 300 }, { sel: '.pp-row', nth: 0 }, { wait: 300 }, { click: /Do it with Judah now/ }, { wait: 300 },
      { run: (rt) => { const s = (rt.db.sessions as Record<string, Session>)[CODE]; const k = `${FRESH}~0`; if (s.invites?.[k]) s.invites[k] = { ...s.invites[k], status: 'later' }; rt.listeners.forEach((fn) => fn()) } },
      { wait: 400 },
    ],
  }),

  // For you (feedback 28): invites kept for later, and what Judah has started.
  inSession({
    id: 'foryou-talk', flow: 'talk', title: 'Talk: For you, at the top', tab: 'Talk',
    note: 'An invite Sarah kept for later, a part Judah finished, one he is part way through.',
    session: (c) => forYouSession(c),
  }),
  inSession({
    id: 'foryou-sheet', flow: 'talk', title: 'The bell: For you',
    note: 'The dot shows for anything new on this phone; opening the list clears it.',
    session: (c) => forYouSession(c),
    steps: [{ wait: 300 }, { sel: '.fy-bell' }, { wait: 400 }],
  }),

  // ============ 9 · Answering ============
  playFrame('play-scale', 'Scale question', playAt((q) => q.type === 'scale' && !q.guessable) ?? playAt((q) => q.type === 'scale'), [{ sel: '.orb', nth: 3 }]),
  playFrame('play-mc', 'Multiple choice: which of you, by name', playAt((q) => q.type === 'mc' && !!q.who && !asksImportance(q)), [{ sel: '.opt', nth: 0 }]),
  playFrame('play-mc-saved', 'After Next: the guess at once, ✓ Saved', playAt((q) => q.type === 'mc' && !asksImportance(q)), [{ sel: '.opt', nth: 0 }, { click: /Next/ }, { wait: 250 }]),
  playFrame('play-save-failed', 'An answer didn’t save', playAt((q) => q.type === 'mc' && !asksImportance(q)), [{ sel: '.opt', nth: 0 }, { click: /Next/ }, { wait: 250 }], 'Write denied: you can keep going; Try again resends it.', { denyWrites: ['private'] }),
  playFrame('play-guess', 'Guess your partner', playAt((q) => q.type === 'mc' && !!q.guessable && !asksImportance(q)), [{ sel: '.opt', nth: 0 }, { click: /Next/ }, { wait: 250 }, { sel: '.opt', nth: 1 }]),
  playFrame('play-named', 'Your partner by name, never "me"', playAt((q) => q.id === 'US-054' || (q.type === 'mc' && !!q.qGuess && q.q.includes('{P}'))), [{ sel: '.opt', nth: 0 }],
    'The app asks, so Judah is named. In the choices, "I" is you.'),
  playFrame('play-named-guess', 'The guess, about Judah, in Judah’s words', playAt((q) => q.id === 'US-054' || (q.type === 'mc' && !!q.qGuess && q.q.includes('{P}'))), [{ sel: '.opt', nth: 0 }, { click: /Next/ }, { wait: 250 }, { sel: '.opt', nth: 1 }],
    'The question turns to Judah and the choices read as he would say them.'),
  playFrame('play-was-asked', 'Guessing a plain question: Judah was asked', playAt((q) => q.type === 'mc' && !!q.guessable && !q.qGuess && !asksImportance(q)), [{ sel: '.opt', nth: 0 }, { click: /Next/ }, { wait: 250 }]),
  playFrame('play-rank', 'Rank question', playAt((q) => q.type === 'rank')),
  playFrame('play-rank-moved', 'Rank: two tapped, numbered in order', playAt((q) => q.type === 'rank'), [{ sel: '.rankpick', nth: 2 }, { sel: '.rankpick', nth: 0 }]),
  playFrame('play-last', 'Last question of a part', playLast((q) => q.type === 'mc' && asksImportance(q)) ?? playLast((q) => q.type === 'mc'), [{ sel: '.opt', nth: 0 }, { click: /^Somewhat$/ }]),
  playFrame('play-open', 'Open question', playAt((q) => q.type === 'open'), [{ sel: 'textarea', nth: 0 }].slice(0, 0)),
  playFrame('play-importance', 'Answer + importance (tier-3 / deal-breaker)', playAt(asksImportance), [{ sel: '.opt', nth: 0 }]),
  playFrame('play-long-scale', 'A long question: short ends, the full words under the pick', playAt((q) => q.id === 'FAITH-047'), [{ sel: '.orb', nth: 3 }], 'The ends show the part before the colon; picking shows what that point means. Importance glides up into view.'),
  playFrame('play-more-below', 'More answers below the button', playAt((q) => q.type === 'mc' && (q.opts?.length ?? 0) >= 5 && q.q.length > 90), [], '“More below” says the card runs on under the pinned button.'),
  // Two-ended scales and ratings (Dec 2026): three steps, five rings all alike.
  playFrame('play-spectrum-1', 'Two-ended scale, 1 of 3: about you', playAt((q) => q.id === 'NEW-268'), [{ sel: '.orb', nth: 1 }]),
  playFrame('play-spectrum-2', 'Two-ended scale, 2 of 3: about Judah', playAt((q) => q.id === 'NEW-268'), [{ sel: '.orb', nth: 1 }, { click: /Next/ }, { wait: 250 }, { sel: '.orb', nth: 3 }]),
  playFrame('play-spectrum-3', 'Two-ended scale, 3 of 3: how Judah sees you', playAt((q) => q.id === 'NEW-268'), [{ sel: '.orb', nth: 1 }, { click: /Next/ }, { wait: 250 }, { sel: '.orb', nth: 3 }, { click: /Next/ }, { wait: 250 }, { sel: '.orb', nth: 2 }], 'Your own answer is marked softly, so you can see where you put yourself.'),
  playFrame('play-rating-1', 'Rating, 1 of 3: about you', playAt((q) => q.format === 'rating'), [{ sel: '.orb', nth: 3 }]),
  playFrame('play-rating-3', 'Rating, 3 of 3: how Judah would rate you', playAt((q) => q.format === 'rating'), [{ sel: '.orb', nth: 3 }, { click: /Next/ }, { wait: 250 }, { sel: '.orb', nth: 4 }, { click: /Next/ }, { wait: 250 }, { sel: '.orb', nth: 2 }]),
  playFrame('play-scale-end', 'Scale: short ends, the bubble sized to its words', playAt((q) => q.id === 'US-029'), [{ sel: '.orb', nth: 0 }]),
  playFrame('play-scale-say', 'Scale: one line for the chosen point', playAt((q) => q.id === 'ROLE-015'), [{ sel: '.orb', nth: 0 }]),
  playFrame('play-back', 'Back: the previous question with its answer still picked', playAt((q) => q.type === 'mc' && !q.who && !asksImportance(q) && !q.guessable), [{ sel: '.opt', nth: 1 }, { click: /Next/ }, { wait: 300 }, { click: /Back to the previous question/ }, { wait: 300 }]),
  playFrame('play-importance-on', 'Importance chosen', playAt(asksImportance), [{ sel: '.opt', nth: 0 }, { wait: 500 }, { click: /^Somewhat$/ }, { wait: 500 }]),

  // ============ 10 · Waiting & unlocking ============
  inSession({
    id: 'wait-partner', flow: 'wait', title: 'Your answers are saved (waiting on partner)',
    session: (c) => sessionOf(seat(c), { decks: { [SINGLE]: hostOnlyDeck(SINGLE) } }), openSlug: SINGLE,
    // Every conversation has parts now: open the first, the one you've done.
    steps: [{ wait: 300 }, { click: partLabel(SINGLE, 0) }, { wait: 400 }],
  }),
  inSession({
    id: 'wait-unlock', flow: 'wait', title: 'Ready to open (you’ve both finished)',
    note: 'Scripted: open the deck, wait, then the fixture partner finishes live.',
    session: (c) => sessionOf(seat(c), { decks: { [SINGLE]: hostOnlyDeck(SINGLE) } }),
    steps: [{ click: 'Talk' }, { wait: 200 }, { click: deckLabel(SINGLE) }, { wait: 300 }, { click: partLabel(SINGLE, 0) }, { wait: 300 }, { run: partnerFinishes(SINGLE) }, { wait: 300 }],
  }),

  // ============ 11 · Reveal ============
  revealTier('reveal-t0', 'Reveal: 0–40%, lanterns', 27, 'Claret room, lanterns rising behind the bright-milk card.'),
  revealTier('reveal-t1', 'Reveal: 41–60%, embers', 50, 'Sparks, a ripple of light and shooting stars.'),
  revealTier('reveal-t2', 'Reveal: 61–80%, daybreak', 77, 'Rays, confetti and the first fireworks, all behind the card.'),
  revealTier('reveal-t3', 'Reveal: 81–99%, lift-off', 95, 'From 90% the face-down card rockets in before it flips.'),
  revealTier('reveal-t4', 'Reveal: 100%, glory', 100, 'The gold-line card, dawn and the long finale. Sharing offers three cards.'),
  revealTier('reveal-share', 'Share your score: the preview', 77, 'Names are off until switched on.', [{ click: /Share your score/ }, { wait: 600 }]),
  revealTier('reveal-share-names', 'Share your score: names on', 77, '', [{ click: /Share your score/ }, { wait: 300 }, { click: /Include our names/ }, { wait: 600 }]),
  revealTier('reveal-photos', 'Reveal: with both of your photos', 77, 'Each circle shows that person’s photo when they have one.', [], true),
  inSession({
    id: 'reveal-notyet', flow: 'reveal', title: 'A “Not yet” answer, shown and unscored',
    session: (c) => {
      const slug = TOPICS.find((sl) => levelList(sl, AUD).some((l) => lvlQs(sl, l, AUD).some((q) => q.notYet)))!
      const deck = fakeDeck(slug, nLevels(slug))
      const q = levelList(slug, AUD).flatMap((l) => lvlQs(slug, l, AUD)).find((x) => x.notYet)!
      deck.answers![q.id] = { host: q.type === 'scale' ? 3 : deck.answers![q.id].host!, guest: NOT_YET }
      return sessionOf(seat(c), { decks: { [slug]: deck } })
    },
    openSlug: TOPICS.find((sl) => levelList(sl, AUD).some((l) => lvlQs(sl, l, AUD).some((q) => q.notYet))),
    steps: [{ wait: 500 }, { click: /See all the questions/ }, { wait: 400 }, { click: /Not yet$/ }, { wait: 700 }],
  }),
  inSession({ id: 'reveal-answers', flow: 'reveal', title: 'Your answers, one question at a time (review)', session: (c) => sessionOf(seat(c), { decks: { [FULL]: fakeDeck(FULL, nLevels(FULL)) } }), openSlug: FULL, steps: [{ wait: 500 }] }),
  {
    id: 'reveal-known', flow: 'reveal', title: 'Too few questions to agree on: Known on its own', note: 'About a third of parts. No empty Agree ring.',
    db: dbWith((c) => sessionOf(seat(c))),
    render: (c) => {
      const all = TOPICS.flatMap((sl) => levelList(sl, AUD).map((l) => ({ sl, l, qs: lvlQs(sl, l, AUD) })))
      const { sl, l, qs } = all.find((x) => !x.qs.some((q) => q.matters) && x.qs.filter((q) => q.guessable && q.type !== 'rank').length >= 4)!
      return (
        <RevealScreen slug={sl} level={l} role="host" deck={fakeDeck(sl, nLevels(sl))} myName="Sarah" partnerName="Judah"
          questions={qs} title={`${deckName(sl, 'en')} · ${partName(sl, l)}`} review code={c.code} onDone={() => {}} />
      )
    },
  },
  {
    id: 'reveal-flags', flow: 'reveal', title: 'Your answers: why one is worth a closer look', note: 'One small line under your two answers.',
    db: dbWith((c) => sessionOf(seat(c))),
    render: (c) => (
      <RevealScreen slug={FULL} level={0} role="host" deck={flagDeck(FULL)} myName="Sarah" partnerName="Judah"
        questions={lvlQs(FULL, 0, AUD)} review code={c.code} onDone={() => {}} />
    ),
  },

  {
    id: 'reveal-longest', flow: 'reveal', title: 'Your answers: the longest questions, seen by the one who joined', note: 'A line, a choice, a ranking, the same point and written answers, at their longest, with photos.',
    db: dbWith((c) => sessionOf(seat(c))),
    render: (c) => {
      const all = TOPICS.flatMap((sl) => levelList(sl, AUD).flatMap((l) => lvlQs(sl, l, AUD)))
      const size = (q: Question) => q.q.length + Math.max(...(q.steps ?? q.opts ?? ['']).map((x) => x.length))
      const longest = (type: string, want: (q: Question) => boolean = () => true) =>
        all.filter((q) => q.type === type && want(q)).sort((a, b) => size(b) - size(a))[0]
      const scale = longest('scale', (q) => !!q.steps && !!q.guessable)
      const same = longest('scale', (q) => !!q.steps && q.id !== scale.id)
      const mc = longest('mc', (q) => !q.who)
      const rank = longest('rank')
      const open = longest('open')
      const by = (q: Question) => q.opts!.map((_, i) => ({ i, n: q.opts![i].length })).sort((a, b) => b.n - a.n).map((x) => x.i)
      const order = rank.opts!.map((_, i) => i)
      const words = 'I would love us to keep one evening a week for the two of us, even when work is busy and the days get away from us.'
      return (
        <RevealScreen slug={deckOf(scale.id)!} level={0} role="guest" myName="Judah" partnerName="Sarah" questions={[scale, mc, rank, same, open]}
          deck={{
            answers: {
              [scale.id]: { host: 5, guest: 2 }, [mc.id]: { host: by(mc)[0], guest: by(mc)[1] },
              [rank.id]: { host: order.join(','), guest: [...order].reverse().join(',') },
              [same.id]: { host: 5, guest: 5 }, [open.id]: { host: words, guest: words },
            },
            guesses: { [scale.id]: { host: 4, guest: 1 }, [mc.id]: { host: by(mc)[0], guest: by(mc)[1] } },
            talks: { [mc.id]: { pinned: { host: true } } },
          }}
          myPhoto={fakePhoto(30)} partnerPhoto={fakePhoto(330)} review code={c.code} onDone={() => {}} />
      )
    },
  },
  ...(['spectrum', 'rating'] as const).flatMap((format) =>
    (['me', 'them'] as const).map((about): FrameDef => ({
      id: `reveal-${format}-${about}`, flow: 'reveal',
      title: `Your answers: a ${format === 'spectrum' ? 'two-ended scale' : 'rating'}, about ${about === 'me' ? 'you' : 'Judah'}`,
      note: 'One of you at a time. What you said, what the other said about you, and what you expected. No totals.',
      db: dbWith((c) => sessionOf(seat(c))),
      steps: about === 'them' ? [{ wait: 300 }, { click: /About Judah/ }, { wait: 200 }] : [{ wait: 300 }],
      render: (c) => {
        const q = TOPICS.flatMap((sl) => levelList(sl, AUD).flatMap((l) => lvlQs(sl, l, AUD))).find((x) => x.format === format && !!x.qGuess)!
        return (
          <RevealScreen slug={deckOf(q.id)!} level={0} role="host" myName="Sarah" partnerName="Judah" questions={[q]}
            deck={{ answers: { [q.id]: { host: 2, guest: 4 } }, guesses: { [q.id]: { host: 5, guest: 3 } }, expects: { [q.id]: { host: 2, guest: 5 } } }}
            myPhoto={fakePhoto(30)} partnerPhoto={fakePhoto(330)} review code={c.code} onDone={() => {}} />
        )
      },
    })),
  ),
  {
    id: 'reveal-spectrum-same', flow: 'reveal', title: 'Your answers: a two-ended scale, all on the same point',
    note: 'Judah’s ring sits just outside Sarah’s, and what she expected is the dashed ring inside.',
    db: dbWith((c) => sessionOf(seat(c))),
    steps: [{ wait: 300 }],
    render: (c) => {
      const q = TOPICS.flatMap((sl) => levelList(sl, AUD).flatMap((l) => lvlQs(sl, l, AUD))).find((x) => x.format === 'spectrum' && !!x.qGuess)!
      return (
        <RevealScreen slug={deckOf(q.id)!} level={0} role="host" myName="Sarah" partnerName="Judah" questions={[q]}
          deck={{ answers: { [q.id]: { host: 2, guest: 4 } }, guesses: { [q.id]: { host: 4, guest: 2 } }, expects: { [q.id]: { host: 2, guest: 4 } } }}
          review code={c.code} onDone={() => {}} />
      )
    },
  },
  {
    id: 'reveal-list', flow: 'reveal', title: 'Your answers: all the questions, to jump to one', note: 'Tap the thin line at the top. The filters live here.',
    db: dbWith((c) => sessionOf(seat(c))),
    steps: [{ wait: 300 }, { click: /See all the questions/ }, { wait: 500 }],
    render: (c) => (
      <RevealScreen slug={FULL} level={0} role="host" deck={{ ...flagDeck(FULL), talks: { [lvlQs(FULL, 0, AUD)[1].id]: { pinned: { host: true } } } }}
        myName="Sarah" partnerName="Judah" questions={lvlQs(FULL, 0, AUD)} review code={c.code} onDone={() => {}} />
    ),
  },
  {
    id: 'reveal-change', flow: 'reveal', title: 'Change my answer, once you’ve both seen it', note: 'Opens on the answer you gave, and says Judah will see the new one. A deeper question asks how much it matters too.',
    db: dbWith((c) => sessionOf(seat(c))),
    steps: [{ wait: 300 }, { click: /^Change my answer$/ }, { wait: 500 }],
    render: (c) => {
      const q = TOPICS.flatMap((sl) => levelList(sl, AUD).flatMap((l) => lvlQs(sl, l, AUD))).find((x) => x.matters && x.type === 'scale' && Number(x.depth) >= 4)!
      return (
        <RevealScreen slug={deckOf(q.id)!} level={0} role="host" deck={{ answers: { [q.id]: { host: 2, guest: 5 } }, importance: { [q.id]: { host: 5, guest: 3 } } }}
          questions={[q]} review myName="Sarah" partnerName="Judah" code={c.code} onDone={() => {}} />
      )
    },
  },
  {
    id: 'reveal-changed', flow: 'reveal', title: 'After an answer was changed, by each of you', note: 'Guesses are held against the answer as it stands now.',
    db: dbWith((c) => sessionOf(seat(c))),
    render: (c) => {
      const deck = fakeDeck(FULL, nLevels(FULL))
      const qs = levelList(FULL, AUD).flatMap((l) => lvlQs(FULL, l, AUD))
      const guessed = qs.filter((q) => deck.guesses?.[q.id])
      return (
        <RevealScreen slug={FULL} level={0} role="host" myName="Sarah" partnerName="Judah" questions={guessed.slice(0, 5)}
          deck={{ ...deck, changed: { [guessed[0].id]: { host: true }, [guessed[1].id]: { guest: true }, [guessed[2].id]: { host: true, guest: true } } }}
          review code={c.code} onDone={() => {}} />
      )
    },
  },

  // ============ 12 · Together ============
  inSession({ id: 'together-empty', flow: 'together', title: 'Nothing revealed yet', session: (c) => sessionOf(seat(c)), tab: 'Together' }),
  inSession({ id: 'together-results', flow: 'together', title: 'Four sections: who, where you stand, talk about next, your conversations', note: 'Nothing on the list yet, so Talk about next suggests where you were furthest apart.', tab: 'Together' }),
  inSession({ id: 'together-guide', flow: 'together', title: 'Talk it through: the guide', tab: 'Together', steps: [{ wait: 200 }, { click: 'Talk it through' }] }),
  inSession({ id: 'together-sharecard', flow: 'together', title: 'Progress card, with Agree ticked', note: 'Opened from the share icon. The wordmark; the range line and verse ride only with the Agree score.', tab: 'Together', steps: [{ wait: 200 }, { click: 'Share your card' }, { wait: 300 }, { click: /We agree|agree/i }, { wait: 800 }] }),
  inSession({ id: 'together-howscores', flow: 'together', title: 'How scores work', note: 'Opened from the back of the card; the same sheet opens from every reveal.', tab: 'Together', steps: [{ wait: 200 }, { click: 'Stats' }, { wait: 700 }, { click: /How scores work/ }] }),
  inSession({ id: 'together-stats', flow: 'together', title: 'The card turned over: your stats', note: 'The counts behind the number, and How scores work.', tab: 'Together', steps: [{ wait: 200 }, { click: 'Stats' }, { wait: 800 }] }),
  inSession({ id: 'together-talk', flow: 'together', title: '“Have you talked this through yet?”', note: 'Judah ticked it first. Sarah is asked, never told who ticked.', session: (c) => sessionOf(seat(c), { decks: { [FULL]: talkDeck(FULL), [FIRST]: fakeDeck(FIRST, 1) } }), tab: 'Together' }),
  inSession({ id: 'together-ticked', flow: 'together', title: 'After you tick it', session: (c) => sessionOf(seat(c), { decks: { [FULL]: talkDeck(FULL, 'ticked'), [FIRST]: fakeDeck(FIRST, 1) } }), tab: 'Together' }),
  inSession({ id: 'together-talked', flow: 'together', title: 'Talked about together, with the date and the note', session: (c) => sessionOf(seat(c), { decks: { [FULL]: talkDeck(FULL), [FIRST]: fakeDeck(FIRST, 1) } }), tab: 'Together', steps: [{ wait: 300 }, { scrollToText: /Talked about together/ }] }),

  // ============ 13 · The Path ============
  inSession({ id: 'path-loading', flow: 'path', title: 'Path: checking your progress', pending: (c) => [`intake/${c.uid}`], session: (c) => couple(c), tab: 'Path' }),
  inSession({ id: 'path-stage', flow: 'path', title: 'Path: where are the two of you?', note: 'Only for a couple who started before this was asked.', session: (c) => ({ ...couple(c), stage: undefined }), tab: 'Path' }),
  inSession({ id: 'path-intro', flow: 'path', title: 'Path: what it is, once', session: (c) => sessionOf(seat(c)), tab: 'Path' }),
  inSession({ id: 'path-intake', flow: 'path', title: 'Path: what matters to you (optional)', note: 'Only for you, and it says it doesn’t change the steps.', session: (c) => sessionOf(seat(c)), tab: 'Path', steps: [{ click: /^Begin$/ }] }),
  inSession({ id: 'path-waiting', flow: 'path', title: 'Path: laying your path', note: 'Only for a moment: the server lays every step at once.', session: (c) => sessionOf(seat(c)), seed: seenIntro, tab: 'Path' }),
  inSession({ id: 'path-start', flow: 'path', title: 'Path: at the first step', session: (c) => pathSession(c, 0), seed: seenIntro, tab: 'Path' }),
  inSession({ id: 'path-map', flow: 'path', title: 'Path: the map, opened where you are', session: (c) => pathSession(c, 3), seed: seenIntro, tab: 'Path' }),
  {
    id: 'path-step-arrival', flow: 'path', title: 'Path: arriving at a step', note: 'The step’s scene, what it’s about, what to expect, the verse.',
    db: dbWith((c) => pathSession(c, 1)),
    render: (c) => (
      <PathStep code={c.code} role="host" session={asSeen(pathSession(c, 1))} index={1} step={STEP(1)} myName="Sarah" partnerName="Judah" onExit={() => {}} />
    ),
  },
  {
    id: 'path-step-play', flow: 'path', title: 'Path: a question in a step',
    db: dbWith((c) => pathSession(c, 1)), steps: [{ click: /Start this step/ }],
    render: (c) => (
      <PathStep code={c.code} role="host" session={asSeen(pathSession(c, 1))} index={1} step={STEP(1)} myName="Sarah" partnerName="Judah" onExit={() => {}} />
    ),
  },
  {
    id: 'path-step-keep', flow: 'path', title: 'A question you’ve already answered: keep it or change it',
    note: 'Here it was answered in a conversation first; it works the same the other way round.',
    db: dbWith((c) => pathSession(c, 1)), steps: [{ click: /Start this step/ }, { wait: 300 }],
    render: (c) => {
      const s = asSeen(pathSession(c, 1))
      const id = STEP(1).qids[0]
      const slug = deckOf(id)!
      const q = questionOf(id, AUD)!
      const d = s.decks![slug] ?? {}
      s.decks![slug] = { ...d, answers: { ...d.answers, [id]: { host: answerFor(q, 'host', 0) } }, via: { ...d.via, [id]: 'talk' } }
      return <PathStep code={c.code} role="host" session={s} index={1} step={STEP(1)} myName="Sarah" partnerName="Judah" onExit={() => {}} />
    },
  },
  {
    id: 'path-step-bonus', flow: 'path', title: 'Path: the bonus question, after the seven',
    db: dbWith((c) => pathSession(c, 1)), steps: [{ click: /Carry on/ }, { wait: 300 }],
    render: (c) => {
      const s = asSeen(pathSession(c, 1))
      for (const id of STEP(1).qids.slice(0, 7)) {
        const slug = deckOf(id)!
        const q = questionOf(id, AUD)!
        const d = (s.decks![slug] ??= {})
        d.answers = { ...d.answers, [id]: { host: answerFor(q, 'host', 0) } }
        d.guesses = { ...d.guesses, [id]: { host: answerFor(q, 'host', 0) } }
        d.importance = { ...d.importance, [id]: { host: 3 } }
        d.via = { ...d.via, [id]: 'path' }
      }
      return <PathStep code={c.code} role="host" session={s} index={1} step={STEP(1)} myName="Sarah" partnerName="Judah" onExit={() => {}} />
    },
  },
  {
    id: 'path-step-waiting', flow: 'path', title: 'Path: your part of a step is in',
    db: dbWith((c) => stepWaiting(c, 1)),
    render: (c) => (
      <PathStep code={c.code} role="host" session={asSeen(stepWaiting(c, 1))} index={1} step={STEP(1)} myName="Sarah" partnerName="Judah" onExit={() => {}} />
    ),
  },
  {
    id: 'path-step-reveal', flow: 'path', title: 'Path: looking back at a finished step',
    db: dbWith((c) => pathSession(c, 3)),
    render: (c) => (
      <PathStep code={c.code} role="host" session={asSeen(pathSession(c, 3))} index={1} step={STEP(1)} myName="Sarah" partnerName="Judah" onExit={() => {}} />
    ),
  },
  {
    id: 'path-step-share', flow: 'path', title: 'Path: Things to share, looked back on', note: 'What you each said. No score, no guesses, no verdicts.',
    db: dbWith((c) => pathSession(c, LAST)),
    render: (c) => (
      <PathStep code={c.code} role="host" session={asSeen(pathSession(c, LAST))} index={SHARE} step={STEP(SHARE)} myName="Sarah" partnerName="Judah" onExit={() => {}} />
    ),
  },
  {
    id: 'path-step-walked', flow: 'path', title: 'Path: “You’ve finished Family together”', note: 'In place of “Light the lamp”.',
    db: dbWith((c) => pathSession(c, 4)),
    render: () => (
      <WalkedScreen index={3} stepKey="family" name="Family" lit={4} onDone={() => {}} t={(en) => en} next={{ index: 4, meta: stepMeta('money')! }} />
    ),
  },
  {
    id: 'path-lookout', flow: 'path', title: 'Path: the Lookout', note: 'Counts, not one percentage, with the questions you saw differently under each step.',
    db: dbWith((c) => pathSession(c, LAST)), steps: [{ wait: 200 }, { sel: '.lk-step-top' }],
    render: (c) => (
      <PathFlow code={c.code} role="host" session={asSeen(pathSession(c, LAST))} index={LAST} myName="Sarah" partnerName="Judah" onExit={() => {}} />
    ),
  },

  // ============ 14 · Profile & settings ============
  inSession({
    id: 'profile-loading', flow: 'profile', title: 'Profile: loading',
    note: 'Profile reads stall after the app shell has loaded.',
    steps: [{ wait: 150 }, { run: (rt) => rt.pending.push(`users/${rt.user!.uid}`) }, { click: 'You' }],
  }),
  inSession({ id: 'profile-main', flow: 'profile', title: 'You: a settings list', tab: 'You' }),
  inSession({ id: 'profile-edit', flow: 'profile', title: 'Edit profile, on its own screen', note: 'Says plainly who sees what: Judah sees your name (it follows your profile), never the photo or line.', tab: 'You', steps: [{ click: 'Edit' }] }),
  inSession({ id: 'profile-sees', flow: 'profile', title: 'What Judah sees', tab: 'You', steps: [{ click: /^What Judah sees/ }] }),
  inSession({ id: 'profile-close', flow: 'profile', title: 'Close this session on this device (sheet)', tab: 'You', steps: [{ click: /^Close this session on this device/ }] }),
  inSession({ id: 'profile-data', flow: 'profile', title: 'Download my data', tab: 'You', steps: [{ click: /^Download my data/ }] }),
  inSession({
    id: 'profile-export-error', flow: 'profile', title: 'Download my data: a real error, and Try again',
    note: 'The success state triggers a real file download, so it is not shown.',
    tab: 'You', callables: { exportMyData: fail('auth/network-request-failed') },
    steps: [{ click: /^Download my data/ }, { wait: 150 }, { click: 'Download' }, { wait: 200 }],
  }),
  inSession({ id: 'profile-delete', flow: 'profile', title: 'Delete your account and answers?', tab: 'You', steps: [{ click: 'Delete my account' }] }),
  inSession({ id: 'profile-delete-busy', flow: 'profile', title: 'Deleting: no Cancel once it has started', tab: 'You', callables: { deleteMyAccount: never }, steps: [{ click: 'Delete my account' }, { wait: 150 }, { click: 'Delete my account' }] }),
]

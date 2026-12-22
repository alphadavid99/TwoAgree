// The gallery's stand-in for the publishPart Cloud Function (functions/src/
// publish.ts): once both partners have marked a part done, copy both private
// spaces' entries for that part into the shared session and stamp it
// published. Same rule as the server, over this frame's in-memory database.
import { PRIVATE_KINDS } from '../../lib/privacy'
import { DECKS, deckOf } from '../../lib/questions'
import { get, ref, serverTimestamp, update } from './database'

type Tree = Record<string, any> // eslint-disable-line @typescript-eslint/no-explicit-any
const both = (f: Tree | undefined) => f?.host === true && f?.guest === true

/** Fixtures model parts that are already open: stamp them as the server would. */
export function stampPublished(tree: Tree): Tree {
  for (const [code, s] of Object.entries((tree.sessions ?? {}) as Tree)) {
    // A lit lamp is each person's own (lib/privacy.ts): both have opened these.
    if (s?.pathLamps) {
      for (const m of Object.values((s.members ?? {}) as Tree)) {
        if (!m?.uid) continue
        const mine = ((tree.private ??= {})[m.uid] ??= {})
        mine[code] = { ...mine[code], pathLamps: { ...s.pathLamps } }
      }
      delete s.pathLamps
    }
    for (const d of Object.values((s?.decks ?? {}) as Tree)) {
      for (const [lvl, f] of Object.entries((d?.done ?? {}) as Tree)) {
        if (both(f)) d.published = { ...(d.published ?? {}), [lvl]: true }
      }
    }
    for (const [i, f] of Object.entries((s?.pathDone ?? {}) as Tree)) {
      if (both(f)) s.pathPublished = { ...(s.pathPublished ?? {}), [i]: true }
    }
  }
  return tree
}

export async function publishInFrame(data: { code: string; slug?: string; level?: number; step?: number }) {
  const s = (await get(ref(null, `sessions/${data.code}`))).val() as Tree | null
  if (!s) return { status: 'waiting', reason: 'not-both-done' }
  // Gathered by topic here; the real server uses the deck each is stored in.
  let slots: { slug: string; qid: string }[]
  let marker: string
  if (typeof data.step === 'number') {
    const step = s.path?.steps?.[data.step]
    if (!step || !both(s.pathDone?.[data.step])) return { status: 'waiting', reason: 'not-both-done' }
    slots = (step.qids as string[]).flatMap((qid) => (deckOf(qid) ? [{ slug: deckOf(qid)!, qid }] : []))
    marker = `sessions/${data.code}/pathPublished/${data.step}`
  } else {
    const slug = data.slug!
    if (!DECKS[slug] || !both(s.decks?.[slug]?.done?.[data.level!])) return { status: 'waiting', reason: 'not-both-done' }
    slots = (DECKS[slug].parts[data.level!]?.qids ?? []).map((qid) => ({ slug, qid }))
    marker = `sessions/${data.code}/decks/${slug}/published/${data.level}`
  }
  const patch: Record<string, unknown> = { [marker]: true }
  if (data.slug) patch[`sessions/${data.code}/decks/${data.slug}/publishedAt/${data.level}`] = serverTimestamp()
  const space: Partial<Record<'host' | 'guest', Tree>> = {}
  for (const role of ['host', 'guest'] as const) {
    const uid = s.members?.[role]?.uid
    const v = uid ? ((await get(ref(null, `private/${uid}/${data.code}/decks`))).val() as Tree | null) : null
    // By question, whatever deck it was written under (storeOf).
    const flat: Tree = {}
    for (const d of Object.values(v ?? {}))
      for (const kind of PRIVATE_KINDS) flat[kind] = { ...flat[kind], ...(d as Tree)?.[kind] }
    space[role] = flat
  }
  const open: Tree = {}
  for (const d of Object.values((s.decks ?? {}) as Tree))
    for (const kind of PRIVATE_KINDS) open[kind] = { ...open[kind], ...(d as Tree)?.[kind] }
  for (const { slug, qid } of slots) {
    const has = (r: 'host' | 'guest') => (space[r]?.answers?.[qid] ?? open.answers?.[qid]?.[r]) != null
    if (!has('host') || !has('guest')) continue
    for (const role of ['host', 'guest'] as const)
      for (const kind of PRIVATE_KINDS) {
        const v = space[role]?.[kind]?.[qid]
        if (v != null) patch[`sessions/${data.code}/decks/${slug}/${kind}/${qid}/${role}`] = v
      }
  }
  await update(ref(null, ''), patch)
  return { status: 'published' }
}

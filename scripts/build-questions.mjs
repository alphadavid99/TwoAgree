#!/usr/bin/env node
// Build the typed question bank from the repo-owned JSON source of truth.
//
//   data/questions.json  (flat array, one object per question)  ── the truth
//   data/decks.json      (deck metadata + display order + prefix)
//        │
//        ▼  validate, then group by deck in order
//   src/data/questions.generated.ts   (checked in; imported by the app)
//
// Usage:
//   node scripts/build-questions.mjs           # validate + (re)write the generated file
//   node scripts/build-questions.mjs --check    # validate + fail if the generated file is stale
//
// Every validation failure is collected and reported with the offending ID,
// so a bad paste tells you exactly what to fix. See CLAUDE.md §9.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
// --data <dir> validates another copy of the bank and writes nothing (tests).
const DATA_AT = process.argv.indexOf("--data");
const DATA_DIR = DATA_AT >= 0 ? path.resolve(process.argv[DATA_AT + 1]) : path.join(ROOT, "data");
const VALIDATE_ONLY = DATA_AT >= 0;
const QUESTIONS_PATH = path.join(DATA_DIR, "questions.json");
const DECKS_PATH = path.join(DATA_DIR, "decks.json");
const OUT_PATH = path.join(ROOT, "src", "data", "questions.generated.ts");

const CHECK = process.argv.includes("--check");
const TYPES = new Set(["scale", "mc", "rank", "open"]);

function readJson(p) {
  try {
    return JSON.parse(fs.readFileSync(p, "utf8"));
  } catch (e) {
    fail(`Could not read/parse ${path.relative(ROOT, p)}: ${e.message}`);
  }
}

function fail(msg) {
  console.error(`\n✗ build-questions: ${msg}\n`);
  process.exit(1);
}

// --- load ---------------------------------------------------------------------
const decks = readJson(DECKS_PATH);
const questions = readJson(QUESTIONS_PATH);

if (!Array.isArray(decks) || !decks.length) fail("data/decks.json must be a non-empty array.");
if (!Array.isArray(questions) || !questions.length) fail("data/questions.json must be a non-empty array.");

// --- validate decks -----------------------------------------------------------
const errors = [];
const slugToDeck = new Map();
for (const d of decks) {
  if (!d.slug || !d.name || !d.color || !d.icon) {
    errors.push(`topic "${d.slug || "?"}" is missing one of slug/name/color/icon`);
    continue;
  }
  if (slugToDeck.has(d.slug)) errors.push(`duplicate deck slug: ${d.slug}`);
  slugToDeck.set(d.slug, d);
}
if (errors.length) fail(`deck metadata problems:\n  - ${errors.join("\n  - ")}`);

// --- allocate IDs for freshly pasted questions (write mode only) --------------
// A question may arrive with a `deck` but no `id`: it takes the next free
// NEW-number, counting past the ones that were removed (never reused).
// (--check refuses to mutate; a missing id there is a validation error below.)
const REMOVED_IDS = new Set(["NEW-015", "NEW-058", "NEW-067", "NEW-105", "NEW-122", "NEW-123", "NEW-188", "NEW-210"]);
if (!CHECK && !VALIDATE_ONLY) {
  let next = 1 + Math.max(0, ...questions.map((q) => Number(/^NEW-(\d+)$/.exec(q.id ?? "")?.[1] ?? 0)));
  let allocated = 0;
  for (const q of questions) {
    if (q.id) continue;
    q.id = `NEW-${String(next++).padStart(3, "0")}`;
    allocated++;
    console.log(`  allocated ${q.id} (${q.deck})`);
  }
  if (allocated) {
    fs.writeFileSync(QUESTIONS_PATH, JSON.stringify(questions, null, 2) + "\n");
    console.log(`  wrote ${allocated} new id(s) back to data/questions.json`);
  }
}

// --- validate questions -------------------------------------------------------
// Four stages, in order. The Friends stage has no path (docs/split/DECISIONS.md).
const STAGES = ["friends", "relationship", "engaged", "married"];
const KINDS = new Set(["know", "agree", "disclosure"]);
// What a stage's own wording may change: never the number of choices, their
// order, or what each position means (stored answers are positions).
const WORDING = new Set(["q", "opts", "lo", "hi", "qGuess"]);
const live = questions.filter((q) => q.retired !== true);
const liveIds = new Set(live.map((q) => q.id));
const allIds = new Set(questions.map((q) => q.id));

// A question can count towards the Agree score when agreement matters on it,
// it isn't something to tell each other (a disclosure), and it isn't written.
const countsToAgree = (q) =>
  q.agreementMatters === true && q.type !== "open" && !q.kinds.includes("disclosure");
const canGuess = (q) =>
  q.guessable === true && q.type !== "open" && q.type !== "rank" && !q.kinds.includes("disclosure");

const seen = new Set();
for (const q of questions) {
  const id = q.id || "(no id)";
  const bad = (m) => errors.push(`${id}: ${m}`);

  if (!/^[A-Z]+-\d+$/.test(id)) { bad("id must look like PREFIX-000"); continue; }
  if (seen.has(id)) bad("duplicate id");
  seen.add(id);

  if (REMOVED_IDS.has(id)) bad("this id was removed from the bank and is never used again");
  if (!slugToDeck.has(q.deck)) bad(`topic "${q.deck}" is not in data/decks.json`);
  // `store` is where a question's answers are kept when that isn't its topic:
  // the old deck of a question that was in the bank before the topics.
  if ("store" in q && (typeof q.store !== "string" || !/^[a-z-]+$/.test(q.store) || slugToDeck.has(q.store)))
    bad(`store "${q.store}" must be an old deck slug`);

  if (!TYPES.has(q.type)) bad(`type "${q.type}" must be one of scale/mc/rank/open`);
  // `depth` (1–5) is the single internal sort key + weight; `tier`/`level` are gone.
  if (!Number.isInteger(q.depth) || q.depth < 1 || q.depth > 5) bad(`depth "${q.depth}" must be an integer 1–5`);
  if ("tier" in q || "level" in q) bad("`tier`/`level` are removed — use `depth`");
  if (typeof q.q !== "string" || !q.q.trim()) bad("question text (q) is empty");
  if (q.guessable !== true && q.guessable !== false) bad("guessable must be true or false");

  // A retired question stays in the file so its id is never reused and an
  // export can still name it. Nothing below applies to it.
  if (q.retired === true) {
    if (q.replacedBy && !allIds.has(q.replacedBy)) bad(`replacedBy "${q.replacedBy}" is not in the bank`);
    continue;
  }
  if ("retired" in q) bad("retired must be true or absent");

  if (!Array.isArray(q.kinds) || !q.kinds.length || q.kinds.some((k) => !KINDS.has(k))) bad("kinds must list know, agree and/or disclosure");
  if (q.agreementMatters !== true && q.agreementMatters !== false) bad("agreementMatters must be true or false");
  if (!Array.isArray(q.stages) || !q.stages.length || q.stages.some((x) => !STAGES.includes(x))) bad(`stages must list ${STAGES.join(", ")}`);
  if (q.followsId && !liveIds.has(q.followsId)) bad(`followsId "${q.followsId}" is not a live question`);
  if ("showIf" in q && q.showIf !== "hasChildren") bad(`showIf "${q.showIf}" is not a known condition`);
  if ("checkIn" in q && q.checkIn !== true) bad("checkIn must be true or absent");
  // The three-step formats (Dec 2026): about you, about your partner, how your
  // partner sees you. Both are guessed scales that no stage words its own way.
  if ("format" in q) {
    if (q.format !== "spectrum" && q.format !== "rating") bad(`format "${q.format}" must be spectrum or rating`);
    if (q.type !== "scale" || q.guessable !== true || q.mirror || q.stageWording || q.steps)
      bad("a format question is a guessed scale, with no mirror, steps or stage wording");
  }
  if ("riskOpts" in q && (q.type !== "mc" || !Array.isArray(q.riskOpts) || q.riskOpts.some((i) => !Number.isInteger(i) || !q.opts?.[i])))
    bad("riskOpts must be positions of an mc question's options");
  for (const [stage, w] of Object.entries(q.stageWording ?? {})) {
    const at = `stageWording.${stage}`;
    if (!q.stages?.includes(stage)) bad(`${at}: the question isn't asked at that stage`);
    for (const k of Object.keys(w)) if (!WORDING.has(k)) bad(`${at}: "${k}" can't change with the stage`);
    if (w.opts && w.opts.length !== q.opts?.length) bad(`${at}: must keep the same number of options`);
    if (w.qGuess && q.guessable !== true) bad(`${at}: qGuess is only for guessable questions`);
    if (q.guessable === true && w.q?.includes("{P}") && !w.qGuess) bad(`${at}: a guessable question that names {P} needs its own qGuess`);
  }

  // "Which of you" questions (design refresh, item 12): the first two options
  // are the two of you, {A} the host and {B} the guest, shown as your names in
  // the same order on both phones. Nowhere else may carry a placeholder.
  if (q.who === true) {
    if (q.type !== "mc") bad("who questions must be mc");
    else if (!q.opts?.[0]?.includes("{A}") || !q.opts?.[1]?.includes("{B}")) bad("who: opts[0] needs {A} and opts[1] needs {B}");
    else if (q.opts.slice(2).some((o) => /\{[AB]\}/.test(o)) || q.opts[0].includes("{B}") || q.opts[1].includes("{A}")) bad("who: {A}/{B} only in the first two options");
  } else if ("who" in q) bad("who must be true or absent");
  else if ([q.q, ...(q.opts ?? [])].some((o) => /\{[AB]\}/.test(o ?? ""))) bad("{A}/{B} placeholders need who: true");

  // Who's speaking (feedback, Nov 2026): the app asks, so a question never
  // talks as the partner ("understood by me?"). The partner is {P}, shown as
  // their first name; in a choice, "I" is whoever's answer it is and {P} is
  // their partner. A guessable question that names {P} needs qGuess: the same
  // question about the partner, for the guess screen ("How well does {P} feel
  // you understand them?").
  const asker = /\b(I|me|my|mine|myself)\b|\bI['’](m|ve|d|ll)\b/;
  for (const text of [q.q, ...Object.values(q.stageWording ?? {}).flatMap((w) => [w.q, w.qGuess].filter(Boolean))])
    if (asker.test(text)) bad(`question speaks as "I/me": name the partner with {P} instead`);
  if (q.q.length > 100) bad(`question is ${q.q.length} characters: keep it to 100`);
  if ("qGuess" in q) {
    if (typeof q.qGuess !== "string" || !q.qGuess.trim()) bad("qGuess must be text");
    else if (q.guessable !== true) bad("qGuess is only for guessable questions");
    else if (asker.test(q.qGuess)) bad(`qGuess speaks as "I/me": name the partner with {P} instead`);
  } else if (q.guessable === true && q.q.includes("{P}")) bad("a guessable question that names {P} needs qGuess for the guess screen");
  if (/\{(?![ABP]\})[^}]*\}/.test(JSON.stringify([q.q, q.qGuess, q.opts, q.lo, q.hi, q.steps])))
    bad("unknown placeholder: only {P}, and {A}/{B} on who questions");

  // Mirrored scales: the ends are the two of you ("I give more" … "you give
  // more"), so the same answer from both means opposite things. An mc about
  // the two of you is a who question instead, stored by person.
  if ("mirror" in q) {
    if (q.mirror !== true) bad("mirror must be true or absent");
    else if (q.type !== "scale") bad("mirror is for scale questions (use who for mc)");
    else if (q.complement) bad("mirror and complement can't both be set");
  }

  if (q.type === "mc" || q.type === "rank") {
    if (!Array.isArray(q.opts) || q.opts.length < 2) bad(`${q.type} needs at least 2 options`);
    if (q.lo || q.hi) bad(`${q.type} must not have lo/hi`);
  } else if (q.type === "scale") {
    if (!q.lo || !q.hi) bad("scale needs both lo and hi endpoint labels");
    if (q.opts) bad("scale must not have opts");
    // End labels are short markers for the two ends; the full wording of each
    // point lives in steps (shown when that point is picked).
    for (const e of [q.lo, q.hi])
      if (e && (e.replace("{P}", "X".repeat(12)).length > 40 || /[:(]/.test(e))) bad(`scale end "${e}" must be a short label (40 characters, no colon or brackets); put the full wording in steps`);
    if (q.steps && (!Array.isArray(q.steps) || q.steps.length !== 5 || q.steps.some((x) => typeof x !== "string" || !x.trim())))
      bad("scale steps must be five non-empty labels, lo to hi");
  } else if (q.type === "open") {
    if (q.opts) bad("open must not have opts");
    if (q.lo || q.hi) bad("open must not have lo/hi");
  }
}

// --- validate parts ----------------------------------------------------------
// Each deck's parts are fixed in data/decks.json: a name plus its question ids
// (design refresh, item 11). A name must never drift away from its questions,
// so every question sits in exactly one part of its own deck.
const deckOfId = new Map(live.map((q) => [q.id, q.deck]));
const partOf = new Map();
for (const d of decks) {
  const where = `deck "${d.slug}"`;
  if (!Array.isArray(d.parts) || !d.parts.length) {
    errors.push(`${where}: needs a "parts" list (each { name, qids })`);
    continue;
  }
  d.parts.forEach((p, i) => {
    const at = `${where} part ${i + 1}`;
    if (typeof p.name !== "string" || !p.name.trim()) errors.push(`${at}: needs a name`);
    if (!Array.isArray(p.qids) || !p.qids.length) errors.push(`${at} ("${p.name}"): needs question ids`);
    for (const id of p.qids ?? []) {
      if (!deckOfId.has(id)) errors.push(`${id}: in ${at} but not a live question`);
      else if (deckOfId.get(id) !== d.slug) errors.push(`${id}: in ${at} but belongs to deck "${deckOfId.get(id)}"`);
      if (partOf.has(id)) errors.push(`${id}: in two parts (${partOf.get(id)} and ${at})`);
      else partOf.set(id, at);
    }
  });
}
for (const q of live) {
  if (!partOf.has(q.id)) errors.push(`${q.id}: in no part — add it to a part of "${q.deck}" in data/decks.json`);
}

// A question only some couples are asked (showIf) sits in a part of its own, so
// it can still be reached by a couple who say so after finishing the others.
const byLive = new Map(live.map((q) => [q.id, q]));
const onlyIf = (p) => p.qids?.length > 0 && p.qids.every((id) => byLive.get(id)?.showIf);
for (const d of decks)
  for (const p of d.parts ?? [])
    if (!onlyIf(p) && (p.qids ?? []).some((id) => byLive.get(id)?.showIf))
      errors.push(`topic "${d.slug}" part "${p.name}": a question with showIf needs a part of its own`);

// Reworded for some stages, the parts keep their size: a part a stage can see
// at all shows at least three of its questions there.
for (const d of decks)
  for (const p of d.parts ?? [])
    for (const st of STAGES) {
      const n = (p.qids ?? []).filter((id) => live.find((q) => q.id === id)?.stages?.includes(st)).length;
      if (n > 0 && n < 3 && !onlyIf(p)) errors.push(`topic "${d.slug}" part "${p.name}": only ${n} question(s) for ${st}; a part needs none or at least 3`);
    }

if (errors.length) {
  fail(`${errors.length} problem(s) in the question bank:\n  - ${errors.join("\n  - ")}`);
}

// --- render generated TS ------------------------------------------------------
// Runtime carries only the fields the app uses; authoring-only ones (kinds,
// research, bankNote, note, source, dateAdded) live in the JSON source only.
const byId = new Map(live.map((q) => [q.id, q]));
const order = decks.map((d) => d.slug);
// A topic's questions run in part order, as fixed in data/decks.json.
const byDeck = new Map(
  decks.map((d) => [d.slug, d.parts.flatMap((p) => p.qids.map((id) => byId.get(id)))]),
);

function runtimeQuestion(q) {
  const o = { id: q.id, q: q.q, type: q.type, depth: q.depth };
  if (q.store) o.store = q.store;
  if (q.qGuess) o.qGuess = q.qGuess;
  if (q.ref) o.ref = q.ref;
  if (canGuess(q)) o.guessable = true;
  if (countsToAgree(q)) o.matters = true;
  if (q.kinds.includes("disclosure")) o.disclosure = true;
  if (q.complement === true) o.complement = true;
  if (q.mirror === true) o.mirror = true;
  if (q.format) o.format = q.format;
  if (q.who === true) o.who = true;
  if (q.notYet === true) o.notYet = true;
  if (q.core === true) o.core = true;
  if (q.checkIn === true) o.checkIn = true;
  if (q.showIf) o.showIf = q.showIf;
  if (q.riskOpts?.length) o.riskOpts = q.riskOpts;
  if (q.stages.length < STAGES.length) o.stages = q.stages;
  if (q.stageWording) o.stageWording = q.stageWording;
  if (q.opts) o.opts = q.opts;
  if (q.lo) o.lo = q.lo;
  if (q.hi) o.hi = q.hi;
  if (q.steps) o.steps = q.steps;
  return o;
}

// Resolve each topic's onboarding hook (brief 2 §A7) from a question id to live
// text at build time, so rewording the question moves the hook with it.
const decksLiteral = {};
for (const d of decks) {
  if (d.hook && !byId.has(d.hook)) {
    fail(`topic "${d.slug}" hook "${d.hook}" is not a live question id`);
  }
  decksLiteral[d.slug] = {
    name: d.name,
    color: d.color,
    icon: d.icon,
    ...(d.hook ? { hook: { id: d.hook, q: byId.get(d.hook).q } } : {}),
    parts: d.parts.map((p) => ({ name: p.name, qids: p.qids })),
    questions: byDeck.get(d.slug).map(runtimeQuestion),
  };
}

// Retired questions, for one job only: naming what someone answered before the
// question was retired, in a copy of their data.
const retiredLiteral = Object.fromEntries(
  questions
    .filter((q) => q.retired === true)
    .map((q) => [
      q.id,
      {
        id: q.id,
        q: q.q,
        type: q.type,
        depth: q.depth,
        ...(q.who ? { who: true } : {}),
        // Some retired scales kept both ends in one line: "Not much → A lot".
        ...(q.type === "scale" && !q.lo && q.opts?.length === 1 && q.opts[0].includes(" → ")
          ? { lo: q.opts[0].split(" → ")[0], hi: q.opts[0].split(" → ")[1] }
          : q.opts
            ? { opts: q.opts }
            : {}),
        ...(q.lo ? { lo: q.lo, hi: q.hi } : {}),
        ...(q.steps ? { steps: q.steps } : {}),
      },
    ]),
);

const header = `// AUTO-GENERATED — DO NOT EDIT BY HAND.
// Source of truth: data/questions.json + data/decks.json.
// Regenerate with: npm run build:questions   (see CLAUDE.md §9)
`;

const body = `${header}
export type QuestionType = "scale" | "mc" | "rank" | "open";
export type Stage = "friends" | "relationship" | "engaged" | "married";

/** What a stage may word its own way: never the number, order or meaning of the choices. */
export interface StageWording {
  q?: string;
  opts?: string[];
  lo?: string;
  hi?: string;
  qGuess?: string;
}

export interface Question {
  id: string;
  q: string;
  type: QuestionType;
  /** 1–5 internal sort key + weight. Never rendered as a number (brief 2 §A3). */
  depth: number;
  /** Where its answers are kept, when that isn't its topic: the deck it was in before the topics. */
  store?: string;
  ref?: string;
  /** Supports the predict-your-partner scoring layer. */
  guessable?: boolean;
  /** Counts towards the Agree score. */
  matters?: boolean;
  /** Something to tell each other: never scored, never guessed, always passable. */
  disclosure?: boolean;
  /** Scores as fully aligned even when answers differ (purple "Complementary"). */
  complement?: boolean;
  /** A scale about the two of you ("I give more" … "you give more"): one partner's answer is flipped before comparing. */
  mirror?: boolean;
  /** Answered in three steps: about you, about your partner, how your partner sees you. "spectrum" has two ends; "rating" runs 1 to 5. */
  format?: "spectrum" | "rating";
  /** "Which of you": opts[0]/[1] are {A} (host) and {B} (guest); answered as "host"/"guest". */
  who?: boolean;
  /** Offers a first-class, unscored "Not yet" answer (brief §7). */
  notYet?: boolean;
  /** Part of the fixed Core scoring instrument (brief 2 §C). */
  core?: boolean;
  /** Describes today, so it can be asked again every few months. */
  checkIn?: boolean;
  /** Shown only when this is true of the couple. */
  showIf?: "hasChildren";
  /** Choices where the same answer from both still deserves a talk (option positions). */
  riskOpts?: number[];
  /** The stages it is asked at; absent means all four. */
  stages?: Stage[];
  stageWording?: Partial<Record<Stage, StageWording>>;
  /** The question about your partner, for the guess screen ({P} = partner). */
  qGuess?: string;
  /** Options for mc / rank questions. */
  opts?: string[];
  /** Scale endpoint labels (type === "scale"). */
  lo?: string;
  hi?: string;
  /** Scale only: what each of the five points means, lo to hi (English). */
  steps?: string[];
}

export interface Deck {
  name: string;
  color: string;
  icon: string;
  /** Onboarding hook: a real question from inside, resolved at build time. */
  hook?: { id: string; q: string };
  /** The topic's fixed parts, in order: a name and its question ids. */
  parts: { name: string; qids: string[] }[];
  questions: Question[];
}

/** Topic slugs in display order. */
export const ORDER: string[] = ${JSON.stringify(order, null, 2)};

/** All topics keyed by slug. */
export const DECKS: Record<string, Deck> = ${JSON.stringify(decksLiteral, null, 2)};

/** Questions no longer asked, so an old answer can still be named in an export. */
export const RETIRED: Record<string, Question> = ${JSON.stringify(retiredLiteral, null, 2)};
`;

// --- render the compact bank for the Cloud Functions package ------------------
// Publishing runs server-side, so it needs to know which questions a part
// holds and where each one's answers are kept. The functions package can't
// import from src/, and only functions/ is uploaded at deploy, so we vendor a
// compact map into functions/src, kept in sync by --check (below).
const FN_OUT_PATH = path.join(ROOT, "functions", "src", "questionBank.generated.ts");
const bank = {};
for (const q of live) {
  bank[q.id] = { store: q.store ?? q.deck, ...(q.checkIn ? { checkIn: true } : {}), ...(q.stages ? { stages: q.stages } : {}) };
}
// The parts of each topic, as question ids (data/decks.json). The publish
// function copies exactly one part's answers into the shared session once both
// partners have finished it, so it reads the same fixed parts as the app.
const levels = Object.fromEntries(decks.map((d) => [d.slug, d.parts.map((p) => p.qids)]));
const fnBody = `${header}
// Compact question metadata for the Cloud Functions.
export interface BankEntry {
  /** The deck slug its answers are kept under (sessions/{code}/decks/{store}). */
  store: string;
  /** Describes today, so its part can be opened again after a few months. */
  checkIn?: boolean;
  /** The stages it's asked at; absent means all of them. */
  stages?: string[];
}

/** Every live question, keyed by id. */
export const BANK: Record<string, BankEntry> = ${JSON.stringify(bank, null, 2)};

/** Each topic's parts, in order, as question ids (what one publish releases). */
export const LEVELS: Record<string, string[][]> = ${JSON.stringify(levels, null, 2)};
`;

function checkFile(outPath, expected, label) {
  if (!fs.existsSync(outPath)) {
    fail(`${path.relative(ROOT, outPath)} is missing. Run: npm run build:questions`);
  }
  if (fs.readFileSync(outPath, "utf8") !== expected) {
    fail(`${path.relative(ROOT, outPath)} is stale. Run: npm run build:questions`);
  }
  void label;
}

if (VALIDATE_ONLY) {
  console.log(`✓ question bank valid (${live.length} live questions, ${questions.length - live.length} retired, ${decks.length} topics).`);
} else if (CHECK) {
  checkFile(OUT_PATH, body);
  checkFile(FN_OUT_PATH, fnBody);
  console.log(`✓ question bank valid and up to date (${live.length} live questions, ${questions.length - live.length} retired, ${decks.length} topics).`);
} else {
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, body);
  fs.mkdirSync(path.dirname(FN_OUT_PATH), { recursive: true });
  fs.writeFileSync(FN_OUT_PATH, fnBody);
  console.log(`✓ wrote ${path.relative(ROOT, OUT_PATH)} + ${path.relative(ROOT, FN_OUT_PATH)} (${live.length} live questions, ${questions.length - live.length} retired, ${decks.length} topics).`);
}

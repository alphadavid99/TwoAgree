#!/usr/bin/env node
// Build the Path from data/path.json (its steps, in order, for each stage) and
// data/questions.json (`path` on each question: which step it's in at each
// stage, and its place there).
//
//   src/data/path.generated.ts         steps, wording and question ids (the app)
//   functions/src/path.generated.ts    step keys and question ids (generatePath)
//
// Every step is seven questions, then one open question that is never scored
// (place "bonus"), then the score.
//
// Usage:
//   node scripts/build-path.mjs           # (re)write the generated files
//   node scripts/build-path.mjs --check   # fail if a generated file is stale
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, "..");
const OUT = path.join(ROOT, "src", "data", "path.generated.ts");
const FN_OUT = path.join(ROOT, "functions", "src", "path.generated.ts");
const CHECK = process.argv.includes("--check");

function fail(msg) {
  console.error(`\n✗ build-path: ${msg}\n`);
  process.exit(1);
}
function read(file) {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, "data", file), "utf8"));
  } catch (e) {
    return fail(`could not read/parse data/${file}: ${e.message}`);
  }
}

const data = read("path.json");
const questions = read("questions.json").filter((q) => q.retired !== true);

// --- validate ---------------------------------------------------------------
const STAGES = ["relationship", "engaged", "married"];
const PER_STEP = 7;
const errors = [];
if (!Array.isArray(data.intake) || data.intake.length === 0) errors.push("intake must be a non-empty array");
for (const q of data.intake ?? []) {
  if (!q.id || !q.q || !q.type) errors.push(`intake "${q.id || "?"}" missing id/q/type`);
  if (!["single", "multi"].includes(q.type)) errors.push(`intake "${q.id}" type must be single|multi`);
  if (!Array.isArray(q.opts) || q.opts.length < 2) errors.push(`intake "${q.id}" needs ≥2 opts`);
}
const metas = new Map();
const byName = new Map();
for (const s of data.steps ?? []) {
  for (const f of ["key", "name", "glyph", "verse", "ref", "frame", "mechanic"]) if (!s[f]) errors.push(`step "${s.key || "?"}" missing ${f}`);
  if (!["guess", "noguess", "finale"].includes(s.mechanic)) errors.push(`step "${s.key}" mechanic must be guess|noguess|finale`);
  if (metas.has(s.key)) errors.push(`duplicate step key: ${s.key}`);
  if (byName.has(s.name)) errors.push(`duplicate step name: ${s.name}`);
  metas.set(s.key, s);
  byName.set(s.name, s);
}
if ([...metas.values()].filter((s) => s.mechanic === "finale").length !== 1) errors.push("exactly one step must be the finale");

const paths = {};
for (const stage of STAGES) {
  const keys = data.paths?.[stage];
  if (!Array.isArray(keys) || !keys.length) {
    errors.push(`paths.${stage} must list step keys`);
    continue;
  }
  if (new Set(keys).size !== keys.length) errors.push(`paths.${stage} names a step twice`);
  const inPath = questions.filter((q) => q.path?.[stage]);
  for (const q of inPath) {
    if (!q.stages.includes(stage)) errors.push(`${q.id}: in the ${stage} path but not asked at that stage`);
    const meta = byName.get(q.path[stage].step);
    if (!meta || !keys.includes(meta.key)) errors.push(`${q.id}: step "${q.path[stage].step}" is not in the ${stage} path`);
  }
  paths[stage] = keys.map((key) => {
    const meta = metas.get(key);
    if (!meta || meta.mechanic === "finale") {
      errors.push(`paths.${stage}: "${key}" is not a step`);
      return { key, qids: [], bonus: "" };
    }
    const at = `${stage} path, ${meta.name}`;
    const mine = inPath.filter((q) => q.path[stage].step === meta.name);
    const qids = [];
    for (let n = 1; n <= PER_STEP; n++) {
      const here = mine.filter((q) => q.path[stage].place === n);
      if (here.length !== 1) errors.push(`${at}: place ${n} holds ${here.length} questions`);
      else qids.push(here[0].id);
    }
    const bonus = mine.filter((q) => q.path[stage].place === "bonus");
    if (bonus.length !== 1) errors.push(`${at}: needs exactly one bonus question, has ${bonus.length}`);
    else if (bonus[0].type !== "open") errors.push(`${bonus[0].id}: a bonus question must be open`);
    if (mine.length !== PER_STEP + 1) errors.push(`${at}: has ${mine.length} questions, needs ${PER_STEP} and a bonus`);
    if (meta.mechanic === "noguess")
      for (const q of mine) if (q.agreementMatters) errors.push(`${q.id}: in ${at}, where nothing is scored, but agreementMatters is true`);
    return { key, qids, bonus: bonus[0]?.id ?? "" };
  });
}
if (errors.length) fail(`problems in the path:\n  - ${errors.join("\n  - ")}`);

// --- render -----------------------------------------------------------------
const header = `// AUTO-GENERATED — DO NOT EDIT BY HAND.
// Source of truth: data/path.json + data/questions.json. Regenerate with: npm run build:path
`;
const pathTypes = `/** Friends have no path. */
export type PathStage = "relationship" | "engaged" | "married";
/** One step: seven questions, then an open one that is never scored. */
export interface PathStepSpec {
  key: string;
  qids: string[];
  bonus: string;
}
`;
const body = `${header}
export type IntakeType = "single" | "multi";
export interface IntakeQuestion {
  id: string;
  q: string;
  hint?: string;
  type: IntakeType;
  cap?: number;
  excl?: string;
  opts: string[];
}

export type StepMechanic = "guess" | "noguess" | "finale";
export interface PathStepMeta {
  key: string;
  name: string;
  glyph: string;
  verse: string;
  ref: string;
  /** What the step is about, in one line. */
  frame: string;
  /** "noguess" is Things to share: nothing in it is scored or guessed. */
  mechanic: StepMechanic;
}

${pathTypes}
export const INTAKE: IntakeQuestion[] = ${JSON.stringify(data.intake, null, 2)};

export const PATH_STEPS: PathStepMeta[] = ${JSON.stringify(data.steps, null, 2)};

/** Each stage's steps, in order. The Lookout comes after the last one. */
export const PATHS: Record<PathStage, PathStepSpec[]> = ${JSON.stringify(paths, null, 2)};
`;
const fnBody = `${header}
${pathTypes}
/** Each stage's steps, in order. */
export const PATHS: Record<PathStage, PathStepSpec[]> = ${JSON.stringify(paths, null, 2)};

/** Steps where nothing is scored or guessed. */
export const SHARE_STEPS: string[] = ${JSON.stringify(data.steps.filter((s) => s.mechanic === "noguess").map((s) => s.key))};
`;

const summary = STAGES.map((s) => `${s} ${paths[s].length}`).join(", ");
for (const [file, text] of [
  [OUT, body],
  [FN_OUT, fnBody],
]) {
  const rel = path.relative(ROOT, file);
  if (CHECK) {
    if (!fs.existsSync(file)) fail(`${rel} is missing. Run: npm run build:path`);
    if (fs.readFileSync(file, "utf8") !== text) fail(`${rel} is stale. Run: npm run build:path`);
  } else {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, text);
  }
}
console.log(`✓ path ${CHECK ? "valid and up to date" : "written"} (steps: ${summary}).`);

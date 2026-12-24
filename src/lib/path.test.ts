import { describe, it, expect } from "vitest";
import {
  PATH_VERSION,
  PER_STEP,
  bonusOf,
  currentIndex,
  hasPath,
  isShareStep,
  journeyDeck,
  journeyStats,
  orderedSteps,
  pathKeys,
  pathReady,
  pathStale,
  stepDeckData,
  stepMeta,
  stepQuestions,
} from "./path";
import { DECKS, ORDER, RETIRED, deckOf, questionOf, storeOf, type Question } from "./questions";
import { isAsked, type Aud } from "./aud";
import { mergePrivate } from "./privacy";
import { PATHS, type PathStage } from "../data/path.generated";
import { pathOf } from "../gallery/fixtures";
import type { Session, PathStepData } from "../types";

const STAGES = Object.keys(PATHS) as PathStage[];

// Four real, guessable scales where agreement matters, from two topics, so the
// fixtures exercise the same "pull each question from its own topic" routing
// the live path uses.
const scalesIn = (slug: string) =>
  DECKS[slug].questions.filter((q) => q.type === "scale" && q.guessable && q.matters && !q.mirror);
const [topicA, topicB] = ORDER.filter((s) => scalesIn(s).length >= 2);
const [a1, a2] = scalesIn(topicA);
const [b1, b2] = scalesIn(topicB);

type Ans = { host: number | string; guest: number | string };
type Part = { qs: Question[]; ans: Ans[]; guesses?: Ans[]; key?: string; mechanic?: PathStepData["mechanic"] };

// A session with these steps, laid out by topic as the screens see it. Both
// have finished every step unless `lamps` says otherwise.
function build(parts: Part[], lamps?: Record<string, true>): Session {
  const decks: NonNullable<Session["decks"]> = {};
  for (const part of parts)
    part.qs.forEach((q, i) => {
      const d = (decks[deckOf(q.id)!] ??= { answers: {}, guesses: {} });
      d.answers![q.id] = part.ans[i];
      if (part.guesses?.[i]) d.guesses![q.id] = part.guesses[i];
    });
  // Real step keys so stepMeta() resolves the step's name and glyph.
  const keys = PATHS.relationship.map((s) => s.key);
  return {
    stage: "relationship",
    decks,
    path: {
      generatedAt: 1,
      version: PATH_VERSION,
      stage: "relationship",
      steps: Object.fromEntries(
        parts.map((p, i) => [i, { key: p.key ?? keys[i], mechanic: p.mechanic ?? "guess", qids: p.qs.map((q) => q.id) }]),
      ),
    },
    pathLamps: lamps ?? Object.fromEntries(parts.map((_, i) => [i, true])),
  };
}

// The first step fully agreed, the second not at all.
const same: Part = { qs: [a1, a2], ans: [{ host: 3, guest: 3 }, { host: 4, guest: 4 }] };
const apart: Part = { qs: [b1, b2], ans: [{ host: 1, guest: 5 }, { host: 2, guest: 5 }] };
const split = build([same, apart]);

// A whole path of one stage, every question answered: the same answer from
// both of you, and every guess right.
function answered(stage: PathStage): Session {
  const decks: NonNullable<Session["decks"]> = {};
  for (const s of PATHS[stage])
    for (const id of [...s.qids, s.bonus]) {
      const q = questionOf(id)!;
      const v = q.type === "scale" ? 3 : q.type === "mc" ? (q.who ? "host" : 0) : q.type === "rank" ? q.opts!.map((_, i) => i).join(",") : "Same";
      const d = (decks[deckOf(id)!] ??= { answers: {}, guesses: {} });
      d.answers![id] = { host: v, guest: v };
      d.guesses![id] = { host: v, guest: v };
    }
  return {
    stage,
    decks,
    path: pathOf(stage),
    pathLamps: Object.fromEntries(PATHS[stage].map((_, i) => [i, true])),
  };
}

describe("the steps", () => {
  it("are 12 in a relationship, 14 engaged and 15 married", () => {
    expect(Object.fromEntries(STAGES.map((s) => [s, PATHS[s].length]))).toEqual({
      relationship: 12,
      engaged: 14,
      married: 15,
    });
  });

  it("don't exist for friends, who have conversations only", () => {
    expect(PATHS).not.toHaveProperty("friends");
    expect(hasPath({ stage: "friends" })).toBe(false);
    for (const stage of STAGES) expect(hasPath({ stage })).toBe(true);
    // The old stored stages still have the path of what they became.
    expect(hasPath({ stage: "dating" })).toBe(true);
    expect(hasPath({ stage: "blended" })).toBe(true);
  });

  it.each(STAGES)("%s: seven questions each, then an open bonus, none asked twice", (stage) => {
    const aud: Aud = { stage };
    for (const s of PATHS[stage]) {
      expect(s.qids, s.key).toHaveLength(PER_STEP);
      expect(stepMeta(s.key)?.name, s.key).toBeTruthy();
      const bonus = questionOf(s.bonus)!;
      expect(bonus.type, s.bonus).toBe("open");
      for (const id of [...s.qids, s.bonus]) {
        expect(RETIRED[id], id).toBeUndefined();
        // Without children said yet, too: a step can't come up short.
        expect(isAsked(questionOf(id)!, aud), id).toBe(true);
      }
    }
    const all = PATHS[stage].flatMap((s) => [...s.qids, s.bonus]);
    expect(new Set(all).size).toBe(all.length);
  });

  it.each(STAGES)("%s: what a couple walk has the bonus last, and ends at the Lookout", (stage) => {
    const s: Session = { stage, path: pathOf(stage) };
    for (const { data } of orderedSteps(s)) {
      const qs = stepQuestions(s, data);
      expect(qs).toHaveLength(PER_STEP + 1);
      expect(qs.at(-1)!.id).toBe(bonusOf(data));
    }
    expect(pathKeys(s)).toEqual([...PATHS[stage].map((x) => x.key), "lookout"]);
  });

  it("ask each question in the couple's stage's words", () => {
    const reworded = STAGES.flatMap((stage) =>
      PATHS[stage].flatMap((s, i) => s.qids.map((id) => ({ stage, i, id, w: questionOf(id)!.stageWording?.[stage]?.q }))),
    ).find((x) => x.w)!;
    const s: Session = { stage: reworded.stage, path: pathOf(reworded.stage) };
    const q = stepQuestions(s, s.path!.steps![reworded.i]).find((x) => x.id === reworded.id)!;
    expect(q.q).toBe(reworded.w);
  });
});

describe("pathReady", () => {
  const steps = { 0: { key: "conflict", mechanic: "guess" as const, qids: [a1.id, a2.id] } };

  it("is only true of a path in the current shape", () => {
    expect(pathReady({ stage: "married", path: pathOf("married") })).toBe(true);
    // Laid for another stage: waits for the right one, unless you've begun it.
    expect(pathReady({ stage: "engaged", path: pathOf("married") })).toBe(false);
    expect(pathReady({ stage: "engaged", path: pathOf("married"), pathDone: { 0: { host: true } } })).toBe(true);
    // An old path has steps, but they are replaced before anyone walks them.
    expect(pathReady({ path: { generatedAt: 1, version: 1, steps } })).toBe(false);
    expect(pathReady({ path: { generatedAt: 1, steps } })).toBe(false);
  });

  it("is false with no steps, no path or no session", () => {
    expect(pathReady({ path: { version: PATH_VERSION, steps: {} } })).toBe(false);
    expect(pathReady({})).toBe(false);
    expect(pathReady(null)).toBe(false);
  });
});

describe("currentIndex", () => {
  it("is the first step you haven't both finished, then the Lookout", () => {
    const at = (lamps: number) =>
      currentIndex({ path: pathOf("engaged"), pathLamps: Object.fromEntries(Array.from({ length: lamps }, (_, i) => [i, true])) });
    expect(at(0)).toBe(0);
    expect(at(3)).toBe(3);
    expect(at(14)).toBe(14);
  });
});

describe("journeyStats", () => {
  it("adds up the whole path, not one step", () => {
    expect(journeyStats(split, "host")).toMatchObject({ agreed: 2, counted: 4, walked: 2, total: 2 });
  });

  it("gives each step its own count, and lists what you saw differently", () => {
    const [first, second] = journeyStats(split, "host").steps;
    expect(first).toMatchObject({ index: 0, agreed: 2, counted: 2, different: [] });
    expect(first.name).toBe(stepMeta(first.key)!.name);
    expect(second).toMatchObject({ index: 1, agreed: 0, counted: 2 });
    expect(second.different.map((d) => d.q.id)).toEqual([b1.id, b2.id]);
  });

  it("lists a close answer as different, as the step's own reveal does", () => {
    const close = build([{ qs: [a1, a2], ans: [{ host: 3, guest: 4 }, { host: 4, guest: 4 }] }]);
    const [step] = journeyStats(close, "host").steps;
    expect(step).toMatchObject({ agreed: 1, counted: 2 });
    expect(step.different).toMatchObject([{ q: { id: a1.id }, verdict: "Close" }]);
  });

  it("reads the same from either side of the couple", () => {
    expect(journeyStats(split, "guest")).toEqual(journeyStats(split, "host"));
  });

  it("counts only finished steps: an unlit one is not in the number", () => {
    const j = journeyStats(build([same, apart], { 0: true }), "host");
    expect(j).toMatchObject({ walked: 1, total: 2, agreed: 2, counted: 2 });
    expect(j.steps.map((s) => s.index)).toEqual([0]);
  });

  it("counts guesses over the ones actually made, not questions asked", () => {
    // The host is right on the first and wrong on the second; the guest is
    // right on both.
    const j = journeyStats(build([{ ...same, guesses: [{ host: 3, guest: 3 }, { host: 1, guest: 4 }] }, apart]), "host");
    expect(j).toMatchObject({ guesses: 4, right: 3 });
  });

  it("leaves out questions where agreeing doesn't matter", () => {
    const plain = ORDER.flatMap((s) => DECKS[s].questions).find((q) => q.type === "scale" && !q.matters && !q.disclosure)!;
    const j = journeyStats(build([{ qs: [a1, plain], ans: [{ host: 3, guest: 3 }, { host: 1, guest: 5 }] }]), "host");
    expect(j).toMatchObject({ agreed: 1, counted: 1 });
    expect(j.steps[0].different).toEqual([]);
  });

  it.each(STAGES)("%s: the bonus and Things to share never count", (stage) => {
    const s = answered(stage);
    const steps = orderedSteps(s);
    expect(steps.filter((x) => isShareStep(x.data)).map((x) => x.data.key)).toEqual(["sharing"]);
    // Only the seven of the other steps, and only the ones that matter.
    const seven = PATHS[stage].filter((x) => x.key !== "sharing").flatMap((x) => x.qids.map((id) => questionOf(id)!));
    const counted = seven.filter((q) => q.matters).length;
    const guessed = seven.filter((q) => q.guessable && q.type !== "rank").length;
    const j = journeyStats(s, "host");
    expect(j).toMatchObject({ counted, agreed: counted, guesses: guessed * 2, right: guessed * 2 });
    expect(j.steps.map((x) => x.key)).not.toContain("sharing");
    // It is still a step you've finished together.
    expect(j).toMatchObject({ walked: steps.length, total: steps.length });
  });

  it("keeps a question that would count out of the number when it is in Things to share", () => {
    const j = journeyStats(
      build([same, { ...apart, key: "sharing", mechanic: "noguess", guesses: [{ host: 5, guest: 1 }, { host: 5, guest: 2 }] }]),
      "host",
    );
    expect(j).toMatchObject({ agreed: 2, counted: 2, guesses: 0, walked: 2 });
    expect(j.steps.map((s) => s.index)).toEqual([0]);
  });

  it("survives an empty path rather than throwing at the end", () => {
    expect(journeyStats({ decks: {} }, "host")).toEqual({
      agreed: 0,
      counted: 0,
      right: 0,
      guesses: 0,
      walked: 0,
      total: 0,
      steps: [],
    });
  });
});

describe("journeyDeck", () => {
  it("holds every finished step's questions and answers, in order", () => {
    const { deck, qs } = journeyDeck(split);
    expect(qs.map((q) => q.id)).toEqual([a1.id, a2.id, b1.id, b2.id]);
    expect(Object.keys(deck.answers!).sort()).toEqual([a1.id, a2.id, b1.id, b2.id].sort());
    expect(journeyDeck(build([same, apart], { 0: true })).qs.map((q) => q.id)).toEqual([a1.id, a2.id]);
  });
});

describe("stepDeckData", () => {
  it("gathers a step's questions out of their topics", () => {
    const merged = stepDeckData(split, { key: "conflict", mechanic: "guess", qids: [a1.id, b1.id] });
    // a1 and b1 are in different topics; the step sees both as one DeckData,
    // and nothing else from either.
    expect(Object.keys(merged.answers!).sort()).toEqual([a1.id, b1.id].sort());
  });

  it("finds answers stored under a question's old deck, and where you met it", () => {
    const step = pathOf("relationship").steps![0];
    const moved = step.qids.find((id) => storeOf(id) !== deckOf(id))!;
    const mine = step.qids.find((id) => id !== moved)!;
    const s = mergePrivate(
      { stage: "relationship", decks: { [storeOf(moved)!]: { answers: { [moved]: { host: 1, guest: 2 } } } } },
      { decks: { [storeOf(mine)!]: { answers: { [mine]: 0 }, via: { [mine]: "path" } } } },
      "host",
    )!;
    const d = stepDeckData(s, step);
    expect(d.answers).toEqual({ [moved]: { host: 1, guest: 2 }, [mine]: { host: 0 } });
    expect(d.via).toEqual({ [mine]: "path" });
  });
});

describe("a question replaced after the path was laid", () => {
  // PAR-015 became NEW-211 in Raising children (Dec 2026).
  const at = PATHS.engaged.findIndex((s) => s.qids.includes("NEW-211"));
  const laid = (qid: string, extra: Partial<Session> = {}) =>
    ({
      stage: "engaged",
      path: {
        version: PATH_VERSION,
        stage: "engaged",
        steps: Object.fromEntries(
          PATHS.engaged.map((s, i) => [i, { key: s.key, mechanic: "guess", qids: [...s.qids, s.bonus].map((q) => (q === "NEW-211" ? qid : q)) }]),
        ),
      },
      ...extra,
    }) as unknown as Session;
  it("is put right in a step ahead of you both, and only there", () => {
    expect(pathStale(laid("PAR-015"))).toBe(true);
    expect(pathStale(laid("NEW-211"))).toBe(false);
    expect(pathStale(laid("PAR-015", { pathDone: { [at]: { host: true } } } as Partial<Session>))).toBe(false);
    expect(pathStale(null)).toBe(false);
  });
});

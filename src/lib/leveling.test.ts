import { describe, it, expect } from "vitest";
import {
  levelsOf,
  levelList,
  nLevels,
  lvlQs,
  partName,
  partNo,
  topicsFor,
  depthWord,
  deckDepth,
  deckDepthWord,
} from "./leveling";
import { STAGE_KEYS, audOf, forStage, isAsked, type Aud } from "./aud";
import { DECKS, ORDER, RETIRED, questionOf, type Question } from "./questions";
import RAW from "../../data/questions.json";

const BANK = RAW as unknown as { id: string; deck: string; retired?: boolean; replacedBy?: string; followsId?: string }[];
const LIVE = ORDER.flatMap((s) => DECKS[s].questions);
const PARTS = ORDER.flatMap((slug) => DECKS[slug].parts.map((p, l) => ({ slug, l, ...p })));
/** Every couple the app can meet. */
const AUDS: Aud[] = STAGE_KEYS.flatMap((stage) => [{ stage }, { stage, children: true }]);
const at = (a: Aud) => `${a.stage}${a.children ? " with children" : ""}`;
const asked = (a: Aud): Question[] => ORDER.flatMap((s) => levelsOf(s, a).flat());

describe("question bank integrity", () => {
  it("has 16 topics, 693 live questions and 124 retired (Dec 2026 bank)", () => {
    expect(ORDER).toHaveLength(16);
    expect(LIVE).toHaveLength(693);
    expect(Object.keys(RETIRED)).toHaveLength(124);
    expect(BANK).toHaveLength(693 + 124);
  });

  it("puts every live question in exactly one part, in its own topic", () => {
    const placed = PARTS.flatMap((p) => p.qids.map((id) => `${p.slug} ${id}`));
    const live = BANK.filter((q) => !q.retired).map((q) => `${q.deck} ${q.id}`);
    expect(new Set(placed).size).toBe(placed.length);
    expect([...placed].sort()).toEqual([...live].sort());
  });

  it("puts no retired question in a part, and never offers one", () => {
    const placed = new Set(PARTS.flatMap((p) => p.qids));
    const retired = BANK.filter((q) => q.retired);
    expect(retired.map((q) => q.id).sort()).toEqual(Object.keys(RETIRED).sort());
    for (const q of retired) {
      expect(placed.has(q.id), q.id).toBe(false);
      expect(questionOf(q.id), q.id).toBeUndefined();
      // What took its place is a question we still ask.
      if (q.replacedBy) expect(questionOf(q.replacedBy), `${q.id} -> ${q.replacedBy}`).toBeDefined();
    }
  });

  it("every follow-up is asked straight after its main question, in the same part, at every stage", () => {
    // Follow-ups never split from their main question (Dave, Oct 2026). A
    // follow-up may come after a sibling follow-up of the same main question.
    const follows = new Map(BANK.filter((q) => q.followsId && !q.retired).map((q) => [q.id, q.followsId!]));
    expect(follows.size).toBeGreaterThan(0);
    const root = (id: string): string => (follows.has(id) ? root(follows.get(id)!) : id);
    for (const a of AUDS) {
      for (const slug of ORDER) {
        for (const part of levelsOf(slug, a)) {
          part.forEach((q, i) => {
            if (!follows.has(q.id)) return;
            expect(i, `${q.id} opens a part (${at(a)})`).toBeGreaterThan(0);
            expect(root(part[i - 1].id), `${q.id} is not straight after its main question (${at(a)})`).toBe(root(q.id));
          });
        }
      }
    }
  });
});

describe("levelsOf partitions a topic in order", () => {
  it("the parts hold the topic exactly, less what this couple isn't asked", () => {
    for (const a of AUDS) {
      for (const slug of ORDER) {
        const ids = levelsOf(slug, a).flat().map((q) => q.id);
        const want = DECKS[slug].questions.filter((q) => isAsked(q, a)).map((q) => q.id);
        expect(ids, `${slug}, ${at(a)}`).toEqual(want); // same items, same order
      }
    }
  });

  it("a part keeps its place whatever the couple sees, because progress is stored by it", () => {
    for (const a of AUDS) {
      for (const { slug, l, qids } of PARTS) {
        expect(levelsOf(slug, a)).toHaveLength(DECKS[slug].parts.length);
        for (const q of lvlQs(slug, l, a)) expect(qids, `${q.id}, ${at(a)}`).toContain(q.id);
      }
    }
  });

  it("every part has its own name, never 'Part 2'", () => {
    for (const { slug, l, name } of PARTS) {
      expect(partName(slug, l)).toBe(name);
      expect(name.trim(), `${slug} part ${l + 1}`).not.toBe("");
      expect(/^part(ie)? \d/i.test(name), name).toBe(false);
    }
    const names = PARTS.map((p) => `${p.slug} ${p.name}`);
    expect(new Set(names).size).toBe(names.length);
  });

  it("every part holds 5 to 9 questions, and never fewer than 3 for a couple who sees it", () => {
    for (const { slug, l, qids } of PARTS) {
      // NEW-119 is alone, so it can be reached whenever a couple say they have children.
      if (qids.includes("NEW-119")) {
        expect(qids).toHaveLength(1);
        continue;
      }
      expect(qids.length >= 5 && qids.length <= 9, `${slug} part ${l + 1} has ${qids.length}`).toBe(true);
      for (const a of AUDS) {
        const n = lvlQs(slug, l, a).length;
        expect(n === 0 || n >= 3, `${slug} part ${l + 1} has ${n} (${at(a)})`).toBe(true);
      }
    }
  });
});

describe("what each stage sees", () => {
  it("only questions meant for that stage", () => {
    for (const a of AUDS) {
      const ids = new Set(asked(a).map((q) => q.id));
      for (const q of LIVE) {
        const meant = !q.stages || q.stages.includes(a.stage);
        if (!meant) expect(ids.has(q.id), `${q.id}, ${at(a)}`).toBe(false);
        else if (!q.showIf) expect(ids.has(q.id), `${q.id}, ${at(a)}`).toBe(true);
      }
    }
  });

  it("friends get no topic about being a couple, and married couples none about getting married", () => {
    const friends = topicsFor({ stage: "friends" });
    for (const slug of ["us", "right-now", "getting-married"]) expect(friends).not.toContain(slug);
    expect(friends).toEqual(expect.arrayContaining(["fun", "faith", "character"]));
    expect(topicsFor({ stage: "married" })).not.toContain("getting-married");
    expect(topicsFor({ stage: "engaged" })).toContain("getting-married");
    for (const stage of ["relationship", "engaged", "married"] as const) expect(topicsFor({ stage })).toContain("us");
  });

  it("friends and married couples are asked in their own words", () => {
    for (const stage of ["friends", "married"] as const) {
      const worded = LIVE.filter((q) => q.stageWording?.[stage] && isAsked(q, { stage }));
      expect(worded.length, stage).toBeGreaterThan(0);
      for (const q of worded) {
        const w = q.stageWording![stage]!;
        const shown = asked({ stage }).find((x) => x.id === q.id)!;
        expect(shown.q, q.id).toBe(w.q ?? q.q);
        expect(shown.opts, q.id).toEqual(w.opts ?? q.opts);
        expect(shown).toEqual(questionOf(q.id, { stage }));
      }
    }
  });

  it("a stage with no wording of its own gets the usual question, untouched", () => {
    for (const q of LIVE) for (const stage of STAGE_KEYS) if (!q.stageWording?.[stage]) expect(forStage(q, stage)).toBe(q);
  });

  it("a stage's wording never changes the choices: how many, what kind, or how it is scored", () => {
    for (const q of LIVE) {
      for (const stage of STAGE_KEYS) {
        const s = forStage(q, stage);
        const id = `${q.id}, ${stage}`;
        expect(s.opts?.length, id).toBe(q.opts?.length);
        expect((s.opts ?? []).every((o) => o.trim() !== ""), id).toBe(true);
        expect([!!s.lo, !!s.hi], id).toEqual([!!q.lo, !!q.hi]);
        expect(s.steps == null || s.steps.length === 5, id).toBe(true);
        const fixed = (x: Question) => [x.id, x.type, x.depth, x.matters, x.guessable, x.disclosure, x.who, x.mirror, x.store, x.riskOpts];
        expect(fixed(s), id).toEqual(fixed(q));
      }
    }
  });

  it("a question worded for a stage never keeps the usual question's guess wording", () => {
    const q: Question = {
      id: "X-001", type: "mc", depth: 3, guessable: true, opts: ["a", "b"],
      q: "How often should we call {P}?", qGuess: "How often should {P} call you?",
      stageWording: { friends: { q: "How often should friends call?" }, married: { opts: ["c", "d"] } },
    };
    expect(forStage(q, "friends").qGuess).toBeUndefined();
    expect(forStage(q, "married").qGuess).toBe(q.qGuess);
    expect(forStage(q, "engaged").qGuess).toBe(q.qGuess);
  });

  it("reads a stage saved before Dec 2026, and takes a missing one as in a relationship", () => {
    const stored = (stage?: string) => audOf({ stage } as Parameters<typeof audOf>[0]).stage;
    expect(stored("dating")).toBe("relationship");
    expect(stored("blended")).toBe("married");
    expect(stored("friends")).toBe("friends");
    expect(stored()).toBe("relationship");
    expect(audOf(null)).toEqual({ stage: "relationship", children: false });
  });
});

describe("questions for couples where one already has children", () => {
  const gated = LIVE.filter((q) => q.showIf === "hasChildren");
  it("appear only once they've said so", () => {
    expect(gated.length).toBeGreaterThan(0);
    for (const q of gated) {
      for (const stage of STAGE_KEYS) {
        const has = (a: Aud) => asked(a).some((x) => x.id === q.id);
        expect(has({ stage }), `${q.id}, ${stage}`).toBe(false);
        expect(has({ stage, children: false }), `${q.id}, ${stage}`).toBe(false);
        expect(has({ stage, children: true }), `${q.id}, ${stage} with children`).toBe(!q.stages || q.stages.includes(stage));
      }
    }
  });
  it("are the only thing that changes", () => {
    for (const stage of STAGE_KEYS) {
      const without = asked({ stage }).map((q) => q.id);
      const more = asked({ stage, children: true }).map((q) => q.id).filter((id) => !without.includes(id));
      expect(more.every((id) => gated.some((q) => q.id === id)), stage).toBe(true);
      expect(asked({ stage, children: true })).toHaveLength(without.length + more.length);
    }
  });
});

describe("part numbers", () => {
  it("count 1, 2, 3 over the parts this couple sees, with no gaps", () => {
    let gaps = 0;
    for (const a of AUDS) {
      for (const slug of ORDER) {
        const list = levelList(slug, a);
        expect(nLevels(slug, a)).toBe(list.length);
        expect(list.map((l) => partNo(slug, l, a))).toEqual(list.map((_, i) => i + 1));
        if (list.some((l, i) => l !== i)) gaps++;
      }
    }
    expect(gaps, "some couple skips a part").toBeGreaterThan(0);
  });
  it("an unknown topic or part is empty, not an error", () => {
    expect(lvlQs("fun-icebreakers", 0, { stage: "relationship" })).toEqual([]);
    expect(lvlQs("fun", 99, { stage: "relationship" })).toEqual([]);
    expect(partName("fun-icebreakers", 0)).toBe("");
  });
});

describe("a topic's depth, in words", () => {
  it("has a word for every topic a couple sees, from its median question", () => {
    for (const a of AUDS) {
      for (const slug of topicsFor(a)) {
        const d = deckDepth(slug, a);
        expect(d >= 1 && d <= 5, slug).toBe(true);
        expect(deckDepthWord(slug, a)).toEqual(depthWord(d));
        expect(deckDepthWord(slug, a).every(Boolean), slug).toBe(true);
      }
    }
  });
  it("Fun is lighter than Big issues", () => {
    const a: Aud = { stage: "relationship" };
    expect(deckDepth("fun", a)).toBeLessThan(deckDepth("big-issues", a));
  });
});

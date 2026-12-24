import { describe, it, expect } from "vitest";
import { layPath, needsPath, pathStage, withPath, withStage } from "./layPath.js";
import { BANK, LEVELS } from "./questionBank.generated.js";

describe("the path for each stage", () => {
  it("has the agreed steps, in order", () => {
    const keys = (s: "relationship" | "engaged" | "married") => Object.values(layPath(s).steps).map((x) => x.key);
    expect(keys("relationship")).toEqual(["conflict", "going", "faith", "beliefs", "family", "money", "roles", "children", "big-issues", "trust", "sex", "sharing"]);
    expect(keys("engaged")).toEqual(["conflict", "faith", "beliefs", "family", "money", "roles", "home", "children", "raising", "big-issues", "trust", "sex", "sharing", "ready"]);
    expect(keys("married")).toEqual(["us", "conflict", "faith", "beliefs", "family", "money", "roles", "home", "children", "raising", "big-issues", "trust", "sex", "sharing", "future"]);
  });
  it("gives every step seven questions and a bonus, none asked twice", () => {
    for (const s of ["relationship", "engaged", "married"] as const) {
      const steps = Object.values(layPath(s).steps);
      const all = steps.flatMap((x) => x.qids);
      for (const x of steps) expect(x.qids).toHaveLength(8);
      expect(new Set(all).size).toBe(all.length);
      for (const id of all) expect(BANK[id]).toBeTruthy();
      expect(steps.filter((x) => x.mechanic === "noguess").map((x) => x.key)).toEqual(["sharing"]);
    }
  });
});

describe("pathStage", () => {
  it("reads the four stages and the two old names", () => {
    expect(pathStage("dating")).toBe("relationship");
    expect(pathStage("blended")).toBe("married");
    expect(pathStage("friends")).toBe("friends");
    expect(pathStage(undefined)).toBeNull();
  });
});

describe("withPath", () => {
  it("lays a first path", () => {
    const s = withPath({}, "engaged", 5)!;
    expect(s.path).toMatchObject({ version: 2, stage: "engaged", generatedAt: 5 });
    expect(s.pathBefore).toBeUndefined();
  });
  it("keeps where they'd got to on an older path", () => {
    const old = { path: { version: 1, steps: { 0: { key: "trailhead" } } }, pathDone: { 0: { host: true } }, pathLamps: { 0: true } };
    const s = withPath(old, "married", 9)!;
    expect(s.pathBefore).toEqual({ 9: old });
    expect(s.pathDone).toBeUndefined();
    expect(s.pathLamps).toBeUndefined();
  });
  it("leaves a path of this shape alone", () => {
    expect(withPath({ path: { version: 2 } }, "married", 9)).toBeUndefined();
  });
});

describe("a question replaced after the path was laid", () => {
  // PAR-015 became NEW-211 in Raising children (Dec 2026).
  const raising = Object.entries(layPath("engaged").steps).find(([, s]) => s.key === "raising")!;
  const i = Number(raising[0]);
  const laid = (extra: object = {}) => {
    const p = layPath("engaged");
    p.steps[i] = { ...p.steps[i], qids: p.steps[i].qids.map((q) => (q === "NEW-211" ? "PAR-015" : q)) };
    return { path: { generatedAt: 1, ...p }, ...extra };
  };
  const qidsOf = (s: { path?: unknown }) => (s.path as { steps: Record<number, { qids: string[] }> }).steps[i].qids;
  it("takes its place in a step neither has finished, and nothing else moves", () => {
    const old = laid({ pathDone: { 0: { host: true, guest: true } } });
    expect(needsPath(old, "engaged")).toBe(true);
    const s = withPath(old, "engaged", 9)!;
    expect(s.path).toEqual({ generatedAt: 1, ...layPath("engaged") });
    expect(s.pathDone).toEqual(old.pathDone);
    expect(needsPath(s, "engaged")).toBe(false);
  });
  it("leaves a step either of them has finished as it was", () => {
    const old = laid({ pathDone: { [i]: { guest: true } } });
    expect(needsPath(old, "engaged")).toBe(false);
    expect(qidsOf(old)).toContain("PAR-015");
  });
  it("reads the steps and flags as the database's arrays", () => {
    const old = laid();
    const s = withPath({ path: { ...old.path, steps: Object.values(old.path.steps) }, pathDone: [{ host: true }] }, "engaged", 9)!;
    expect(qidsOf(s)).toContain("NEW-211");
  });
});

describe("putting the stage right", () => {
  const laid = withPath({}, "married", 1)!;
  it("lays the right path while nobody has finished a step", () => {
    expect(needsPath(laid, "married")).toBe(false);
    const s = withPath(laid, "engaged", 2)!;
    expect((s.path as { stage: string }).stage).toBe("engaged");
    expect(Object.keys((s.path as { steps: object }).steps)).toHaveLength(14);
    expect(s.pathBefore).toBeUndefined();
  });
  it("never moves a path you've finished a step of", () => {
    expect(withPath({ ...laid, pathDone: { 0: { host: true } } }, "engaged", 2)).toBeUndefined();
  });

  it("asks what a finished part gains, and leaves the rest finished", () => {
    const gains = (from: string, to: string) => (ids: string[]) =>
      ids.some((q) => BANK[q].stages?.includes(to) && !BANK[q].stages!.includes(from));
    const parts = Object.entries(LEVELS).flatMap(([slug, ls]) => ls.map((ids, l) => ({ slug, l, ids })));
    const more = parts.find((p) => gains("friends", "relationship")(p.ids))!;
    const same = parts.find((p) => p.slug !== more.slug && !gains("friends", "relationship")(p.ids))!;
    const host = { host: true };
    const s = {
      stage: "friends",
      decks: { [more.slug]: { answers: { x: 1 }, done: { [more.l]: host } }, [same.slug]: { done: { [same.l]: host } } },
    };
    const next = withStage(s as never, "relationship") as unknown as typeof s;
    expect(next.stage).toBe("relationship");
    expect(next.decks[more.slug]).toEqual({ answers: { x: 1 }, done: {} });
    expect(next.decks[same.slug].done).toEqual({ [same.l]: host });
    // One you've both opened stays open.
    const open = { ...s, decks: { [more.slug]: { done: { [more.l]: host }, published: { [more.l]: true } } } };
    expect((withStage(open as never, "relationship") as unknown as typeof s).decks[more.slug].done).toEqual({ [more.l]: host });
  });
  it("stands once either of you has finished a step", () => {
    const s = { stage: "married", path: { version: 2 }, pathDone: { 0: { host: true } } };
    expect(withStage(s, "engaged")).toBeUndefined();
    expect(withStage(s, "married")).toBe(s);
  });
  it("an older session: no stage, or a step finished on the old path, never stops it", () => {
    const old = { path: { version: 1 }, pathDone: { 0: { host: true } } };
    for (const s of [old, { ...old, stage: "dating" }]) {
      const next = withStage(s, "engaged")!;
      expect(next.stage).toBe("engaged");
      const laid = withPath(next, "engaged", 5)! as { path: { stage: string }; pathDone?: unknown };
      expect(laid.path.stage).toBe("engaged");
      expect(laid.pathDone).toBeUndefined();
    }
  });
  it("with no stage, a finished part was asked as for a couple in a relationship", () => {
    const [slug, l] = Object.entries(LEVELS).flatMap(([sl, ls]) => ls.map((ids, i) => [sl, i, ids] as const))
      .find(([, , ids]) => ids.some((q) => BANK[q].stages?.includes("married") && !BANK[q].stages!.includes("relationship")))!;
    const s = { decks: { [slug]: { done: { [l]: { host: true } } } } };
    expect(withStage(s as never, "married")).toMatchObject({ stage: "married", decks: { [slug]: { done: {} } } });
    expect(withStage(s as never, "relationship")).toMatchObject({ decks: s.decks });
  });
});

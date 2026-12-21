import { describe, it, expect } from "vitest";
import { layPath, pathStage, withPath } from "./layPath.js";
import { BANK } from "./questionBank.generated.js";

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

import { describe, it, expect } from "vitest";
import { SUBJECTS } from "./subjects";
import { ORDER } from "./questions";

describe("subject groups", () => {
  it("place every topic in exactly one group", () => {
    const all = SUBJECTS.flatMap((g) => g.slugs);
    expect([...all].sort()).toEqual([...ORDER].sort());
    expect(new Set(all).size).toBe(all.length);
  });
  it("have a name each, and no empty group", () => {
    expect(new Set(SUBJECTS.map((g) => g.key)).size).toBe(SUBJECTS.length);
    expect(SUBJECTS.filter((g) => !g.slugs.length)).toEqual([]);
  });
  it("put running a home and family together, and keep sex on its own", () => {
    const group = (slug: string) => SUBJECTS.find((g) => g.slugs.includes(slug))!.slugs;
    expect(group("work-money")).toEqual(expect.arrayContaining(["marriage-roles", "children"]));
    expect(group("love-sex")).toEqual(["love-sex"]);
  });
});

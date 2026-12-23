// @vitest-environment jsdom
//
// The path's map (design refresh, item 14): every step is a real button with a
// spoken name and state, so the map works by keyboard and screen reader as
// well as touch. And the Lookout at its end: counts, and what is left to talk
// about, never one percentage over the lot.
import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Session } from "../types";
import { PATHS, type PathStage } from "../data/path.generated";
import { pathOf } from "../gallery/fixtures";
import { deckOf, questionOf, type Question } from "../lib/questions";
import { stepMeta } from "../lib/path";
import { withNames } from "../lib/who";

vi.mock("../firebase", () => ({ app: {}, auth: { currentUser: null }, db: {}, googleProvider: {} }));
vi.mock("../lib/functions", () => ({ generatePath: vi.fn(), publishPart: vi.fn() }));
vi.mock("../lib/session", () => ({
  writeIntake: vi.fn(),
  writeTalkPin: vi.fn(),
  markStepDone: vi.fn(),
  lightLamp: vi.fn(),
}));

import { PathMap } from "./PathMap";
import { PathFlow } from "./PathScreen";

afterEach(cleanup);
const t = (en: string) => en;

const NAMES = { host: "Sarah", guest: "Judah", me: "host" as const };
const lampsTo = (n: number) => Object.fromEntries(Array.from({ length: n }, (_, i) => [i, true as const]));
const at = (lamps: number, stage: PathStage = "relationship"): Session => ({
  stage,
  members: { host: { name: "Sarah", uid: "u1" }, guest: { name: "Judah", uid: "u2" } },
  path: pathOf(stage),
  pathLamps: lampsTo(lamps),
});
const nameOf = (i: number, stage: PathStage = "relationship") => stepMeta(PATHS[stage][i].key)!.name;
const map = (session: Session, onOpen = vi.fn()) => {
  render(<PathMap session={session} role="host" partnerName="Judah" onOpen={onOpen} t={t} />);
  return onOpen;
};

describe("the path's map", () => {
  it("names every step for a screen reader, with where you are", () => {
    map(at(3));
    const stops = screen.getAllByRole("button", { name: /^Step \d+, / });
    expect(stops).toHaveLength(12);
    const here = stops.find((b) => b.getAttribute("aria-current") === "step")!;
    expect(here.getAttribute("aria-label")).toBe(`Step 4, ${nameOf(3)}: you are here`);
    expect(stops[0].getAttribute("aria-label")).toBe(`Step 1, ${nameOf(0)}: finished`);
    expect(stops[6].getAttribute("aria-label")).toBe(`Step 7, ${nameOf(6)}: not open yet`);
    // The end of the path isn't a step, and says so.
    expect(screen.getByRole("button", { name: "The Lookout: not open yet" })).toBeTruthy();
  });

  it.each([
    ["engaged", 14],
    ["married", 15],
  ] as const)("draws the %s path, %i steps and then the Lookout", (stage, n) => {
    map(at(0, stage));
    const stops = within(screen.getByRole("list")).getAllByRole("button");
    expect(stops).toHaveLength(n + 1);
    expect(stops.map((b) => b.querySelector("b")!.textContent)).toEqual([
      ...PATHS[stage].map((_, i) => nameOf(i, stage)),
      "The Lookout",
    ]);
  });

  it("opens a step from the keyboard, and says why a step ahead isn't open", async () => {
    const onOpen = map(at(3));
    const here = screen.getByRole("button", { name: /you are here/ });
    here.focus();
    await userEvent.keyboard("{Enter}");
    expect(onOpen).toHaveBeenCalledWith(3);
    await userEvent.click(screen.getByRole("button", { name: /^Step 8,/ }));
    expect(screen.getByRole("status").textContent).toMatch(/one step at a time/);
    expect(onOpen).toHaveBeenCalledTimes(1);
    // A finished one can be opened again.
    await userEvent.click(screen.getByRole("button", { name: /^Step 1,/ }));
    expect(onOpen).toHaveBeenLastCalledWith(0);
  });

  it("starts at the first step, whether or not Judah has done anything", async () => {
    const onOpen = map(at(0));
    expect(screen.getByRole("heading", { name: `Step 1 · ${nameOf(0)}` })).toBeTruthy();
    expect(screen.getByText("7 questions, and one more to talk about")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(onOpen).toHaveBeenCalledWith(0);
  });

  it("says who it is waiting for, and when a step is ready to open", () => {
    const s = at(2);
    map({ ...s, pathDone: { 2: { host: true } } });
    expect(screen.getByText("It opens when Judah has finished too")).toBeTruthy();
    cleanup();
    map({ ...s, pathDone: { 2: { guest: true } } });
    expect(screen.getByText("Judah has finished this step")).toBeTruthy();
    cleanup();
    map({ ...s, pathDone: { 2: { host: true, guest: true } }, pathPublished: { 2: true } });
    expect(screen.getByRole("button", { name: "Open it" })).toBeTruthy();
  });

  it("calls Things to share what it is: nothing to guess or score", () => {
    const i = PATHS.relationship.findIndex((s) => s.key === "sharing");
    map(at(i));
    expect(screen.getByText("7 things to tell each other")).toBeTruthy();
  });

  it("reaches the Lookout only once every step is finished", async () => {
    map(at(11));
    expect(screen.getByRole("button", { name: /^The Lookout/ }).getAttribute("aria-label")).toMatch(/not open yet$/);
    cleanup();
    const onOpen = map(at(12));
    expect(screen.getByRole("heading", { name: "The Lookout" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Look back" }));
    expect(onOpen).toHaveBeenCalledWith(12);
  });
});

// ---- The Lookout --------------------------------------------------------------

// Two answers to a question that read as different, whatever its type.
function pair(q: Question): [number | string, number | string] {
  if (q.type === "scale") return [3, 1];
  if (q.type === "mc") return q.who ? ["host", "guest"] : [0, 1];
  if (q.type === "rank") {
    const order = q.opts!.map((_, i) => i);
    return [order.join(","), [...order].reverse().join(",")];
  }
  return ["One thing", "Another thing"];
}
const counting = (stage: PathStage, i: number) => PATHS[stage][i].qids.map((id) => questionOf(id, { stage })!).filter((q) => q.matters);

// A finished path where you answered everything the same, except the first
// `apart[i]` questions that count in step i. The host's guess is right only
// where you agreed.
function finished(stage: PathStage, apart: Record<number, number>): Session {
  const decks: NonNullable<Session["decks"]> = {};
  PATHS[stage].forEach((s, i) => {
    const differ = new Set(counting(stage, i).slice(0, apart[i] ?? 0).map((q) => q.id));
    for (const id of [...s.qids, s.bonus]) {
      const q = questionOf(id)!;
      const [mine, other] = pair(q);
      const d = (decks[deckOf(id)!] ??= { answers: {}, guesses: {} });
      d.answers![id] = { host: mine, guest: differ.has(id) ? other : mine };
      if (q.guessable && q.type !== "rank" && s.key !== "sharing") d.guesses![id] = { host: mine };
    }
  });
  return { ...at(PATHS[stage].length, stage), decks };
}

const lookout = (session: Session, stage: PathStage) =>
  render(
    <PathFlow code="ABCD" role="host" session={session} index={PATHS[stage].length} myName="Sarah" partnerName="Judah" onExit={() => {}} />,
  );

describe("the Lookout", () => {
  const stage = "relationship";
  const apart = { 0: 2, 4: 1 };
  const steps = PATHS[stage].map((s, i) => ({ key: s.key, i, n: counting(stage, i).length })).filter((s) => s.key !== "sharing");
  const counted = steps.reduce((sum, s) => sum + s.n, 0);

  it("adds the path up as counts, never one percentage", () => {
    const { container } = lookout(finished(stage, apart), stage);
    expect(screen.getByText("You’ve finished all 12 steps together.")).toBeTruthy();
    expect(screen.getByText(`You agreed on ${counted - 3} of ${counted} questions`)).toBeTruthy();
    const guessed = steps.flatMap((s) => PATHS[stage][s.i].qids).map((id) => questionOf(id)!).filter((q) => q.guessable && q.type !== "rank");
    const wrong = [0, 4].flatMap((i) => counting(stage, i).slice(0, apart[i as 0 | 4])).filter((q) => q.guessable && q.type !== "rank");
    expect(screen.getByText(`${guessed.length - wrong.length} of ${guessed.length} guesses about each other were right.`)).toBeTruthy();
    expect(container.textContent).not.toMatch(/\d\s?%/);
    // Every step that counts has its own line; Things to share isn't one.
    const lines = [...container.querySelectorAll(".lk-step .irow-val")].map((e) => e.textContent);
    expect(lines).toEqual(steps.map((s) => stepMeta(s.key)!.name));
  });

  it("opens a step to the questions you saw differently, and only those", async () => {
    lookout(finished(stage, apart), stage);
    const n = counting(stage, 0).length;
    const step = screen.getByRole("button", { name: new RegExp(`${nameOf(0)}.*${n - 2} of ${n} agreed.*See 2`) });
    expect(step.getAttribute("aria-expanded")).toBe("false");
    expect(document.querySelector(".lk-diffs")).toBeNull();
    await userEvent.click(step);
    expect(step.getAttribute("aria-expanded")).toBe("true");
    // In your own words for each other: names filled in, no placeholders.
    expect([...document.querySelectorAll(".lk-diffs li")].map((li) => li.textContent)).toEqual(
      counting(stage, 0).slice(0, 2).map((q) => withNames(q, NAMES).q),
    );
    await userEvent.click(step);
    expect(document.querySelector(".lk-diffs")).toBeNull();
    // A step you agreed on all through has nothing to open.
    expect(screen.queryByRole("button", { name: new RegExp(`^${nameOf(5)}`) })).toBeNull();
  });

  // Things to share is never scored, so looking back must not count it either.
  it.each(["relationship", "engaged", "married"] as const)("%s: looking back counts the same questions", async (st) => {
    lookout(finished(st, { 0: 1 }), st);
    const total = PATHS[st].reduce((sum, s, i) => sum + (s.key === "sharing" ? 0 : counting(st, i).length), 0);
    expect(screen.getByText(`You agreed on ${total - 1} of ${total} questions`)).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Look back over your answers" }));
    await userEvent.click(screen.getByRole("button", { name: /See all the questions/ }));
    const filters = screen.getByRole("group", { name: "Show" });
    expect(within(filters).getByRole("button", { name: /^Agreed/ }).textContent).toBe(`Agreed${total - 1}`);
    expect(within(filters).getByRole("button", { name: /^Different/ }).textContent).toBe("Different1");
  });
});

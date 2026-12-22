// @vitest-environment jsdom
//
// Share cards (design refresh, item 2): sensitive topic names never appear on
// a shared image. Checked twice: what the reveal hands the card renderer, and
// every string the renderers actually draw.
import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, render, screen, act } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { levelList, lvlQs, partName } from "../lib/leveling";
import { DECKS, deckOf, questionOf, type Question } from "../lib/questions";
import { deckName } from "../lib/questions.fr";
import { SENSITIVE_DECKS, SENSITIVE_STEPS, shareTopic } from "../lib/shareTopic";
import { bonusOf, orderedSteps, stepMeta } from "../lib/path";
import { MIN_BASIS, type DeckData } from "../lib/scoring";
import { AUD, answerFor, pathOf } from "../gallery/fixtures";
import type { Session } from "../types";

vi.mock("../firebase", () => ({ app: {}, auth: { currentUser: null }, db: {}, googleProvider: {} }));
vi.mock("../lib/functions", () => ({ generatePath: vi.fn(), publishPart: vi.fn() }));
vi.mock("../lib/session", () => ({
  writeTalkPin: vi.fn(),
  writeIntake: vi.fn(),
  markStepDone: vi.fn(),
  lightLamp: vi.fn(),
}));

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

// The first part of a topic with enough in it to score.
const scoredPart = (slug: string) =>
  levelList(slug, AUD).find((l) => lvlQs(slug, l, AUD).filter((q) => q.matters && q.type !== "open").length >= MIN_BASIS);
const SCORED = [...SENSITIVE_DECKS].filter((s) => scoredPart(s) != null);

// The same answer from both of you, or as far apart as it goes.
const both = (q: Question) => ({ host: answerFor(q, "host", 0), guest: answerFor(q, "host", 0) });
const apart = (q: Question) =>
  q.type === "scale" ? { host: 1, guest: 5 } : q.type === "mc" ? { host: q.who ? "host" : 0, guest: q.who ? "guest" : 1 } : both(q);

// As a word of its own: "Us" is a topic, and "just" is not.
const names = (text: string, name: string) =>
  [name, name.toUpperCase()].some((n) => new RegExp(`(^|[^\\p{L}])${n}($|[^\\p{L}])`, "u").test(text));
const settle = () => act(async () => void (await new Promise((r) => setTimeout(r, 50))));

// A tap skips ahead: once to the card, once to land the count. The share
// button only appears with the settled card.
async function shareScore() {
  const ceremony = document.querySelector(".rc") as HTMLElement;
  expect(screen.queryByRole("button", { name: /Share your score/ })).toBeNull();
  await userEvent.click(ceremony);
  await userEvent.click(ceremony);
  await userEvent.click(screen.getByRole("button", { name: /Share your score/ }));
  await settle();
}

// A path both have finished: the same answers all along, except in `differ`.
function walked(differ: (key: string) => boolean = () => false): Session {
  const path = pathOf("relationship");
  const s: Session = {
    stage: "relationship",
    members: { host: { name: "Sarah", uid: "u1" }, guest: { name: "Judah", uid: "u2" } },
    path,
  };
  const decks: Record<string, DeckData> = {};
  const all: Record<string, true> = {};
  for (const { index, data } of orderedSteps(s)) {
    all[index] = true;
    for (const id of data.qids) {
      const q = questionOf(id, AUD)!;
      (decks[deckOf(id)!] ??= { answers: {} }).answers![id] = differ(data.key) && id !== bonusOf(data) ? apart(q) : both(q);
    }
  }
  return {
    ...s,
    decks,
    pathPublished: all,
    pathDone: Object.fromEntries(Object.keys(all).map((i) => [i, { host: true, guest: true }])),
  };
}

// A canvas that records what is drawn on it.
function fakeCanvas() {
  const drawn: string[] = [];
  const ctx = new Proxy(
    {
      fillText: (s: string) => void drawn.push(s),
      measureText: (s: string) => ({ width: s.length * 20 }),
      createLinearGradient: () => ({ addColorStop: () => {} }),
      createRadialGradient: () => ({ addColorStop: () => {} }),
    } as Record<string, unknown>,
    { get: (o, k) => (k in o ? o[k as string] : () => {}), set: () => true },
  );
  const orig = document.createElement.bind(document);
  vi.spyOn(document, "createElement").mockImplementation((tag: string) => {
    const el = orig(tag);
    if (tag === "canvas") {
      (el as HTMLCanvasElement).getContext = (() => ctx) as never;
      (el as HTMLCanvasElement).toBlob = ((cb: (b: Blob) => void) => cb(new Blob())) as never;
    }
    return el;
  });
  (globalThis as { Path2D?: unknown }).Path2D ??= class {};
  return drawn;
}

describe("sensitive topics never reach a shared image", () => {
  // Nothing below is worth much if the list has gone stale.
  it("the list names real topics and steps, sex among them", () => {
    for (const slug of SENSITIVE_DECKS) expect(DECKS[slug], slug).toBeTruthy();
    for (const key of SENSITIVE_STEPS) expect(stepMeta(key), key).toBeTruthy();
    expect(SCORED).toContain("love-sex");
    expect(SENSITIVE_STEPS.has("sex")).toBe(true);
  });

  it.each(SCORED)("the reveal's score card for %s says only 'A TwoAgree conversation'", async (slug) => {
    const drawn = fakeCanvas();
    const level = scoredPart(slug)!;
    const answers = Object.fromEntries(lvlQs(slug, level, AUD).map((q) => [q.id, both(q)]));
    const deck: DeckData = { answers, done: { [level]: { host: true, guest: true } } };
    render(
      <RevealScreen slug={slug} level={level} role="host" deck={deck} myName="Sarah" partnerName="Judah" code="ABCD" onDone={() => {}} />,
    );
    await shareScore();
    const text = drawn.join(" | ");
    expect(text).toContain("A TWOAGREE CONVERSATION");
    expect(names(text, DECKS[slug].name)).toBe(false);
    expect(names(text, partName(slug, level))).toBe(false);
    expect(text).not.toContain("Sarah"); // names are off until switched on
    await userEvent.click(screen.getByRole("switch", { name: /Include our names/ }));
    await settle();
    expect(drawn.join(" | ")).toContain("Sarah & Judah");
  });

  it("a sensitive path step's score card is safe too, and another step is named", async () => {
    const s = walked();
    const steps = orderedSteps(s).map((x) => x.data.key);
    for (const key of ["sex", "trust", "big-issues", "conflict", "money"]) {
      const drawn = fakeCanvas();
      render(
        <PathFlow code="ABCD" role="host" session={s} index={steps.indexOf(key)} myName="Sarah" partnerName="Judah" onExit={() => {}} />,
      );
      await shareScore();
      const text = drawn.join(" | ");
      const name = stepMeta(key)!.name;
      expect(names(text, name), key).toBe(!SENSITIVE_STEPS.has(key));
      expect(text.includes("A TWOAGREE CONVERSATION"), key).toBe(SENSITIVE_STEPS.has(key));
      cleanup();
      vi.restoreAllMocks();
    }
  });

  it("the progress card's 'closest' line is safe too", async () => {
    const { renderShareCard } = await import("../lib/sharecard");
    for (const slug of [...SENSITIVE_DECKS, ...SENSITIVE_STEPS])
      for (const lang of ["en", "fr"] as const) {
        const drawn = fakeCanvas();
        await renderShareCard({
          myName: "Sarah",
          partnerName: "Judah",
          conversationsDone: 3,
          conversationsTotal: 16,
          closest: shareTopic(slug, lang),
        });
        const text = drawn.join(" | ");
        expect(text).toContain(lang === "fr" ? "Une conversation TwoAgree" : "A TwoAgree conversation");
        const name = DECKS[slug] ? deckName(slug, lang) : stepMeta(slug)!.name;
        expect(names(text, name), slug).toBe(false);
        vi.restoreAllMocks();
      }
  });

  it("the path's keepsake never names the sensitive step you were closest on", async () => {
    const drawn = fakeCanvas();
    // Closest on Sex: everything else is as far apart as it goes.
    const s = walked((key) => key !== "sex");
    const n = orderedSteps(s).length;
    render(
      <PathFlow
        code="ABCD"
        role="host"
        session={{ ...s, pathLamps: Object.fromEntries(Array.from({ length: n }, (_, i) => [i, true])) }}
        index={n}
        myName="Sarah"
        partnerName="Judah"
        onExit={() => {}}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Take a keepsake" }));
    await settle();
    const text = drawn.join(" | ");
    expect(text).toContain("Closest on A TwoAgree conversation");
    expect(names(text, "Sex")).toBe(false);
    // Nor a percentage for the whole path, on the card or offered for it.
    expect(text).not.toMatch(/%/);
    expect(screen.queryByRole("button", { name: "How much you agree" })).toBeNull();
  });
});

import RevealScreen from "./RevealScreen";
import { PathFlow } from "./PathScreen";

// @vitest-environment jsdom
// The review screen (design refresh, item 13): answers in words, never "4 / 5"
// or a heart slider; filters that count right; guesses in words.
import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lvlQs, topicsFor } from "../lib/leveling";
import { DEFAULT_AUD } from "../lib/aud";
import type { Question } from "../lib/questions";
import { agreeQuestions, scoreQ, jointQuestions, type DeckData } from "../lib/scoring";
import { asTheirs, optText, optValue, withNames } from "../lib/who";

vi.mock("../firebase", () => ({ app: {}, auth: { currentUser: null }, db: {}, googleProvider: {} }));
vi.mock("../lib/functions", () => ({ publishPart: vi.fn() }));
vi.mock("../lib/session", () => ({ writeTalkPin: vi.fn() }));

import RevealScreen from "./RevealScreen";

afterEach(cleanup);

// A part with scale and choice questions, some that count towards Agree and
// some that don't, half matched, half not, every scale guessed (host right,
// guest wrong).
const slug = topicsFor(DEFAULT_AUD).find((s) => {
  const qs = lvlQs(s, 0, DEFAULT_AUD);
  const some = (type: string, matters: boolean) => qs.some((q) => q.type === type && !!q.matters === matters);
  return some("scale", true) && some("scale", false) && some("mc", true) && some("mc", false);
})!;
const QS = lvlQs(slug, 0, DEFAULT_AUD);
function deck(): DeckData {
  const d: DeckData = { answers: {}, guesses: {}, done: { 0: { host: true, guest: true } } };
  QS.forEach((q, i) => {
    if (q.type === "scale") {
      const g = i % 2 ? 4 : 2;
      d.answers![q.id] = { host: 4, guest: g };
      d.guesses![q.id] = { host: g, guest: 5 };
    } else if (q.type === "mc") {
      d.answers![q.id] = { host: optValue(q, 0), guest: optValue(q, i % 2 ? 0 : 1) };
    } else if (q.type === "rank") {
      const v = q.opts!.map((_, k) => k).join(",");
      d.answers![q.id] = { host: v, guest: v };
    } else {
      d.answers![q.id] = { host: "a", guest: "b" };
    }
  });
  return d;
}

const show = (data: DeckData, as: { review?: boolean; unscored?: boolean } = { review: true }) =>
  render(
    <RevealScreen slug={slug} level={0} role="host" deck={data} myName="Sarah" partnerName="Judah" {...as} onDone={() => {}} />,
  );
const named = (q: Question) => withNames(q, { host: "Sarah", guest: "Judah", me: "host" });
const card = (q: Question) =>
  [...document.querySelectorAll(".qc")].find((c) => c.querySelector(".qc-q")!.textContent === named(q).q)!;

describe("the review screen", () => {
  it("shows answers in words: no heart slider, no “4 / 5”", () => {
    const { container } = show(deck());
    expect(container.textContent).not.toMatch(/\d\s*\/\s*5/);
    expect(container.textContent).not.toContain("♥");
    expect(container.querySelector(".sbar-track")).toBeNull();
    expect(screen.getByRole("heading", { name: "Your answers, side by side" })).toBeTruthy();
  });

  it("filters show the right counts and the right cards", async () => {
    const data = deck();
    show(data);
    // Only questions where agreeing matters are agreed on, or different.
    const rs = agreeQuestions(QS, data).map((q) => scoreQ(q, data, "host"));
    const agreed = rs.filter((r) => r.verdict === "Agreed" || r.verdict === "Complementary").length;
    const pill = (name: RegExp) => screen.getByRole("button", { name });
    expect(pill(/^All/).textContent).toContain(String(jointQuestions(QS, data).length));
    expect(pill(/^Agreed/).textContent).toContain(String(agreed));
    expect(pill(/^Different/).textContent).toContain(String(rs.length - agreed));
    await userEvent.click(pill(/^Agreed/));
    expect(document.querySelectorAll(".qc .kbadge.agreed, .qc .kbadge.comp").length).toBe(agreed);
    expect(document.querySelectorAll(".qc .kbadge.chat, .qc .kbadge.close").length).toBe(0);
    expect(document.querySelectorAll(".qc").length).toBe(agreed);
    await userEvent.click(pill(/^Different/));
    expect(document.querySelectorAll(".qc").length).toBe(rs.length - agreed);
  });

  it("says “The same” or “Different” where agreeing doesn't matter, never a verdict", () => {
    const data = deck();
    show(data);
    const know = QS.filter((q) => !q.matters && q.type !== "open");
    for (const q of know) {
      const same = scoreQ(q, data, "host").score === 1;
      expect(card(q).querySelector(".kbadge")!.textContent).toBe(same ? "The same" : "Different");
    }
    expect(know.some((q) => scoreQ(q, data, "host").score !== 1)).toBe(true);
  });

  it("says guesses in words", () => {
    show(deck());
    expect(screen.getAllByText(/You guessed right/).length).toBeGreaterThan(0);
    expect(screen.getAllByText(/Judah guessed/).length).toBeGreaterThan(0);
  });
});

describe("things to share", () => {
  // The same answers and guesses, on a fresh reveal: scored, they'd fill the
  // screen with a percentage, verdicts and guesses.
  it("shows what you each said, with no percentage, verdict or guess", () => {
    const data = deck();
    expect(agreeQuestions(QS, data).length).toBeGreaterThan(2);
    const { container } = show(data, { unscored: true });
    expect(screen.getByRole("heading", { name: "What you each said" })).toBeTruthy();
    expect(container.querySelector(".rc")).toBeNull(); // no ceremony
    expect(container.querySelector(".srings")).toBeNull();
    expect(container.textContent).not.toMatch(/\d\s*%/);
    expect(container.querySelector(".kbadge")).toBeNull();
    expect(container.querySelector(".qc-look")).toBeNull();
    expect(container.querySelector(".guessrow")).toBeNull();
    expect(container.textContent).not.toMatch(/guessed|How scores work/);
    expect(screen.queryByRole("button", { name: /^(Agreed|Different)/ })).toBeNull();
    // Every answer is still there.
    expect(container.querySelectorAll(".qc")).toHaveLength(QS.length);
    const mc = QS.find((q) => q.type === "mc" && data.answers![q.id].host !== data.answers![q.id].guest)!;
    const { host, guest } = data.answers![mc.id];
    expect(card(mc).textContent).toContain(optText(named(mc), host));
    expect(card(mc).textContent).toContain(optText(asTheirs(named(mc)), guest));
  });
});

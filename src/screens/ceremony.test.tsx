// @vitest-environment jsdom
//
// The reveal ceremony on a fresh reveal (docs/split/DECISIONS.md, "Design"):
// three beats, a tap skips ahead, the card carries the score, and the count and
// "Not a verdict" live on the answers screen, not on the card. The card on the
// reveal never changes; the choice of finish belongs to sharing.
import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lvlQs, topicsFor } from "../lib/leveling";
import { DEFAULT_AUD } from "../lib/aud";
import type { Question } from "../lib/questions";
import { agreeBasis, knowScore, MIN_BASIS, overall, type DeckData } from "../lib/scoring";
import { optValue } from "../lib/who";

vi.mock("../firebase", () => ({ app: {}, auth: { currentUser: null }, db: {}, googleProvider: {} }));
vi.mock("../lib/functions", () => ({ publishPart: vi.fn() }));
// The share sheet's image: record which finish it was asked to draw.
const drawn = vi.hoisted(() => [] as (string | undefined)[]);
vi.mock("../lib/sharecard", () => ({
  renderScoreCard: vi.fn(async (f: { finish?: string }) => {
    drawn.push(f.finish);
    return null;
  }),
  shareCardImage: vi.fn(),
}));

import RevealScreen from "./RevealScreen";

afterEach(() => {
  cleanup();
  drawn.length = 0;
});

// A part with plenty that counts towards Agree, and something that doesn't.
const countable = (q: Question) => !!q.matters && (q.type === "scale" || q.type === "mc");
const SLUG = topicsFor(DEFAULT_AUD).find((s) => {
  const qs = lvlQs(s, 0, DEFAULT_AUD);
  return qs.filter(countable).length >= 5 && qs.some((q) => !q.matters && q.type !== "open");
})!;
const QS = lvlQs(SLUG, 0, DEFAULT_AUD);

// The same answer from both, or two as far apart as they go.
function pairFor(q: Question, apart: boolean) {
  if (q.type === "open") return { host: "x", guest: "y" };
  if (q.type === "scale") return { host: 1, guest: apart ? 5 : 1 };
  if (q.type === "mc") return { host: optValue(q, 0), guest: optValue(q, apart ? 1 : 0) };
  const order = q.opts!.map((_, i) => i);
  return { host: order.join(","), guest: (apart ? [...order].reverse() : order).join(",") };
}

// Both answer everything. `differ` of the questions that count get different
// answers; the ones that don't count always do, which must change nothing.
function deckWith(differ: number): DeckData {
  const deck: DeckData = { answers: {}, done: { 0: { host: true, guest: true } } };
  let left = differ;
  for (const q of QS) deck.answers![q.id] = pairFor(q, !q.matters || (countable(q) && left-- > 0));
  return deck;
}

const open = (deck: DeckData) =>
  render(<RevealScreen slug={SLUG} level={0} role="host" deck={deck} myName="Sarah" partnerName="Judah" code="ABCD" onDone={() => {}} />);

const skipToCard = async () => {
  const el = document.querySelector(".rc") as HTMLElement;
  await userEvent.click(el); // beats 1 and 2 → the card
  await userEvent.click(el); // land the count
};

describe("the reveal ceremony", () => {
  it("opens on the two of you, and a tap skips to the settled card", async () => {
    open(deckWith(2));
    expect(screen.getByText("You've both answered.")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /See your answers/ })).toBeNull();
    await skipToCard();
    expect(screen.getByRole("button", { name: /See your answers/ })).toBeTruthy();
    expect(screen.getByRole("button", { name: /Share your score/ })).toBeTruthy();
  });

  it("keeps the score true to the counts when the other one changes an answer meanwhile", async () => {
    const at = (d: DeckData) => (
      <RevealScreen slug={SLUG} level={0} role="host" deck={d} questions={QS} myName="Sarah" partnerName="Judah" onDone={() => {}} />
    );
    const view = render(at(deckWith(1)));
    const num = () => document.querySelector(".rc-num")!.textContent;
    await skipToCard();
    expect(num()).not.toContain("100");
    view.rerender(at(deckWith(0)));
    expect(num()).toContain("100");
  });

  it("shows the real score, the counts and both names, with the count on the answers screen", async () => {
    const deck = deckWith(2);
    const pct = overall(QS, deck, "host");
    expect(pct).toBeLessThan(100);
    open(deck);
    await skipToCard();
    const card = document.querySelector(".rc-card") as HTMLElement;
    expect(card.querySelector(".rc-num")!.textContent).toBe(`${pct}%`);
    expect(card.textContent).toContain("Sarah & Judah");
    expect(card.textContent).toMatch(/agreed on /);
    expect(card.textContent).not.toMatch(/Based on/);
    const basis = agreeBasis(QS, deck);
    expect(basis).toBeLessThan(QS.length); // the rest are only to get to know each other
    expect(card.textContent).toContain(`${basis - 2} agreed · 2 to talk about`);
    expect(card.className).toContain("milk");
    await userEvent.click(screen.getByRole("button", { name: /See your answers/ }));
    await userEvent.click(screen.getByRole("button", { name: /How scores work/ }));
    expect(screen.getByRole("dialog").textContent).toContain(`on the ${basis} questions you’ve both answered`);
  });

  it("keeps 'a place to start talking' off the card, and says it behind the score", async () => {
    open(deckWith(2));
    await skipToCard();
    expect(screen.queryByText(/a place to start talking/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /See your answers/ }));
    await userEvent.click(screen.getByRole("button", { name: /How scores work/ }));
    expect(screen.getByText(/They’re a place to start talking\./)).toBeTruthy();
  });

  it("gives 100% the gold-line card; the choice of three changes only the shared image", async () => {
    const deck = deckWith(0);
    expect(overall(QS, deck, "host")).toBe(100);
    open(deck);
    await skipToCard();
    const card = document.querySelector(".rc-card") as HTMLElement;
    expect(card.className).toContain("goldline");
    expect(card.textContent).toContain(`All ${agreeBasis(QS, deck)} agreed`);
    await userEvent.click(screen.getByRole("button", { name: /Share your score/ }));
    expect(screen.getByRole("button", { name: /Gold line/ }).getAttribute("aria-pressed")).toBe("true");
    expect(drawn.at(-1)).toBe("goldline");
    await userEvent.click(screen.getByRole("button", { name: /Claret and gold/ }));
    expect(drawn.at(-1)).toBe("claret");
    await userEvent.click(screen.getByRole("button", { name: /Gilded/ }));
    expect(drawn.at(-1)).toBe("gilded");
    // The card on the reveal is still the one that was revealed.
    expect(card.className).toContain("goldline");
    expect(card.className).not.toMatch(/claret|gilded/);
  });

  it("offers no card choice under 100%", async () => {
    open(deckWith(2));
    await skipToCard();
    await userEvent.click(screen.getByRole("button", { name: /Share your score/ }));
    expect(screen.queryByRole("button", { name: /Gilded/ })).toBeNull();
    expect(drawn.at(-1)).toBe("milk");
  });

  it("at 100% the answers screen has no 'Not a verdict' line", async () => {
    open(deckWith(0));
    await skipToCard();
    await userEvent.click(screen.getByRole("button", { name: /See your answers/ }));
    expect(screen.queryByText(/Not a verdict/)).toBeNull();
  });
});

describe("a part with too few questions to say how far you agree", () => {
  // `n` counted questions, all agreed (a tempting 100%), and three guesses made
  // on questions that don't count, two of them right.
  const bank = topicsFor(DEFAULT_AUD).flatMap((s) => lvlQs(s, 0, DEFAULT_AUD));
  const guessy = bank.filter((q) => !q.matters && q.guessable && q.type === "scale").slice(0, 3);
  const counting = bank.filter(countable);
  const show = (n: number, guesses: boolean, made = guessy.length) => {
    const qs = [...counting.slice(0, n), ...guessy];
    const deck: DeckData = {
      answers: Object.fromEntries(qs.map((q) => [q.id, pairFor(q, false)])),
      guesses: guesses ? Object.fromEntries(guessy.slice(0, made).map((q, i) => [q.id, { host: i ? 1 : 5 }])) : {},
    };
    render(
      <RevealScreen slug={SLUG} level={0} role="host" deck={deck} questions={qs} title="A few" myName="Sarah"
        partnerName="Judah" code="ABCD" onDone={() => {}} />,
    );
    return { qs, deck };
  };

  it("counts the guesses instead, with no Agree score to show or share", async () => {
    const { qs, deck } = show(MIN_BASIS - 1, true);
    expect(overall(qs, deck, "host")).toBe(100);
    await skipToCard();
    const card = document.querySelector(".rc-card") as HTMLElement;
    expect(card.querySelector(".rc-num")!.textContent).toBe(`${knowScore(qs, deck, "host").pct}%`);
    expect(card.textContent).toContain("guessed right");
    expect(card.textContent).not.toMatch(/agreed/);
    expect(screen.queryByRole("button", { name: /Share your score/ })).toBeNull();
  });

  it("scores it once there are enough", async () => {
    show(MIN_BASIS, true);
    await skipToCard();
    expect(document.querySelector(".rc-card")!.textContent).toContain("agreed on A few");
  });

  it("has no ceremony when there are too few guesses as well", () => {
    show(MIN_BASIS - 1, false);
    expect(document.querySelector(".rc")).toBeNull();
    expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
  });

  it("shows Known on its own on the answers screen, with no empty Agree score", async () => {
    const { qs, deck } = show(MIN_BASIS - 1, true);
    await skipToCard();
    await userEvent.click(screen.getByRole("button", { name: /See your answers/ }));
    const score = document.querySelector(".rv-score")!.textContent!;
    expect(score).toContain(`${knowScore(qs, deck, "host").pct}% Known`);
    expect(score).not.toContain("Agree");
    // "How scores work" says why, and doesn't explain a score that isn't there.
    await userEvent.click(screen.getByRole("button", { name: /How scores work/ }));
    const how = screen.getByRole("dialog").textContent!;
    expect(how).toContain("There isn’t an Agree score here");
    expect(how).not.toContain("The same answer counts fully");
  });

  it("shows no score at all on fewer than three guesses, and keeps the filters", async () => {
    show(MIN_BASIS - 1, true, MIN_BASIS - 1);
    expect(document.querySelector(".rv-score")).toBeNull();
    expect(screen.queryByText(/%/)).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /See all the questions/ }));
    expect(screen.getByRole("button", { name: /^Agreed/ })).toBeTruthy();
    expect(document.querySelectorAll(".rv-list li").length).toBeGreaterThan(0);
  });

  it("shows Agree on its own when nobody guessed, never an empty Known", async () => {
    show(MIN_BASIS, false);
    await skipToCard();
    await userEvent.click(screen.getByRole("button", { name: /See your answers/ }));
    const score = document.querySelector(".rv-score")!.textContent!;
    expect(score).toMatch(/\d+% Agree/);
    expect(score).not.toContain("Known");
  });

  it("shows both once there are enough to say", async () => {
    show(MIN_BASIS, true);
    await skipToCard();
    await userEvent.click(screen.getByRole("button", { name: /See your answers/ }));
    expect(document.querySelector(".rv-score")!.textContent).toMatch(/\d+% Agree\d+% Known/);
  });
});

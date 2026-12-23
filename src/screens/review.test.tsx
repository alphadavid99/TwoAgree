// @vitest-environment jsdom
// The review screen (design refresh, item 13): answers in words, never "4 / 5"
// or a heart slider; filters that count right; guesses in words.
import { describe, it, expect, vi, afterEach } from "vitest";
import { useState } from "react";
import { cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lvlQs, topicsFor } from "../lib/leveling";
import { DEFAULT_AUD } from "../lib/aud";
import type { Question } from "../lib/questions";
import { NOT_YET, agreeQuestions, scoreQ, jointQuestions, type DeckData } from "../lib/scoring";
import { asTheirs, optText, optValue, withNames } from "../lib/who";

vi.mock("../firebase", () => ({ app: {}, auth: { currentUser: null }, db: {}, googleProvider: {} }));
vi.mock("../lib/functions", () => ({ publishPart: vi.fn() }));
const writes = vi.hoisted(() => ({ writeTalkPin: vi.fn(), changeOpenAnswer: vi.fn() }));
vi.mock("../lib/session", () => writes);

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

describe("changing your answer once you've both seen it", () => {
  // The review as the app shows it: a change lands in the session at once.
  function Live({ data, role = "host", ...as }: { data: DeckData; role?: "host" | "guest"; unscored?: boolean }) {
    const [d, setD] = useState(data);
    writes.changeOpenAnswer.mockImplementation((_c, qid, r: "host" | "guest", value, moved, imp) => {
      setD((x) => ({
        ...x,
        answers: { ...x.answers, [qid]: { ...x.answers![qid], [r]: value } },
        ...(moved ? { changed: { ...x.changed, [qid]: { ...x.changed?.[qid], [r]: true } } } : {}),
        ...(imp != null ? { importance: { ...x.importance, [qid]: { ...x.importance?.[qid], [r]: imp } } } : {}),
      }));
      return outcome();
    });
    return <RevealScreen slug={slug} level={0} role={role} deck={d} myName="Sarah" partnerName="Judah" review={!as.unscored} code="ABCD" onDone={() => {}} {...as} />;
  }
  let outcome: () => Promise<void> = () => Promise.resolve();
  afterEach(() => {
    outcome = () => Promise.resolve();
    writes.changeOpenAnswer.mockReset();
  });
  const change = (q: Question) => within(card(q) as HTMLElement).getByRole("button", { name: "Change my answer" });
  const sheet = () => within(screen.getByRole("dialog"));
  const pct = () => document.querySelector(".sring svg")!.getAttribute("aria-label");
  const mc = () => {
    const d = deck();
    return QS.find((q) => q.type === "mc" && q.matters && d.answers![q.id].host !== d.answers![q.id].guest)!;
  };

  it("opens on the answer you gave, saves a new one, and the score and badge follow", async () => {
    const data = deck();
    const q = mc();
    render(<Live data={data} />);
    const was = pct();
    expect(card(q).querySelector(".kbadge")!.textContent).toBe("Worth a chat");
    await userEvent.click(change(q));
    const opts = named(q).opts!;
    expect(sheet().getByRole("button", { name: opts[0] }).getAttribute("aria-pressed")).toBe("true");
    expect(sheet().getByText(/Judah will see your new answer, and your score will update/)).toBeTruthy();
    // Nothing to save until it's a different answer.
    const save = sheet().getByRole("button", { name: "Save my new answer" }) as HTMLButtonElement;
    expect(save.disabled).toBe(true);
    await userEvent.click(sheet().getByRole("button", { name: opts[1] }));
    await userEvent.click(save);
    expect(writes.changeOpenAnswer.mock.calls[0].slice(0, 5)).toEqual(["ABCD", q.id, "host", optValue(q, 1), true]);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(card(q).querySelector(".kbadge")!.textContent).toBe("Agreed");
    expect(pct()).not.toBe(was);
    expect(card(q).textContent).toMatch(/✓ Saved\. You now agree \d+%\./);
    expect(pct()).toContain(card(q).textContent!.match(/agree (\d+%)/)![1]);
    expect(card(q).textContent).toContain("You’ve changed your answer");
  });

  it("keeps the card in view under the filter you're on, until you pick another", async () => {
    const q = mc();
    render(<Live data={deck()} />);
    await userEvent.click(screen.getByRole("button", { name: /^Different/ }));
    await userEvent.click(change(q));
    await userEvent.click(sheet().getByRole("button", { name: named(q).opts![1] }));
    await userEvent.click(sheet().getByRole("button", { name: "Save my new answer" }));
    expect(card(q).querySelector(".kbadge")!.textContent).toBe("Agreed");
    await userEvent.click(screen.getByRole("button", { name: /^Agreed/ }));
    await userEvent.click(screen.getByRole("button", { name: /^Different/ }));
    expect(card(q)).toBeUndefined();
  });

  it("says so when it didn't save, and tries the same change again", async () => {
    const q = mc();
    outcome = () => Promise.reject(new Error("offline"));
    render(<Live data={deck()} />);
    await userEvent.click(change(q));
    await userEvent.click(sheet().getByRole("button", { name: named(q).opts![1] }));
    await userEvent.click(sheet().getByRole("button", { name: "Save my new answer" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Your new answer didn’t save.");
    outcome = () => Promise.resolve();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(writes.changeOpenAnswer.mock.calls[1]).toEqual(writes.changeOpenAnswer.mock.calls[0]);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("tells you when your partner changed theirs, and stops counting your guess about it", () => {
    const data = deck();
    const q = QS.find((x) => x.type === "scale" && data.guesses![x.id])!;
    show({ ...data, changed: { [q.id]: { guest: true } } });
    // Read-only where there's no session to write to.
    expect(screen.queryByRole("button", { name: "Change my answer" })).toBeNull();
    cleanup();
    render(<Live data={{ ...data, changed: { [q.id]: { guest: true } } }} />);
    expect(card(q).textContent).toContain("Judah has changed this answer, so your guess isn’t counted.");
    expect(card(q).textContent).not.toContain("You guessed");
  });

  it("lets you change something you shared, with no word about a score", async () => {
    render(<Live data={deck()} unscored />);
    await userEvent.click(change(mc()));
    expect(sheet().getByText("Judah will see your new answer.")).toBeTruthy();
  });

  it("answers one you'd set aside with “Not yet”", async () => {
    const q = mc();
    const data = deck();
    data.answers![q.id].host = NOT_YET;
    render(<Live data={data} />);
    await userEvent.click(change(q));
    expect(sheet().queryAllByRole("button", { pressed: true })).toHaveLength(0);
    await userEvent.click(sheet().getByRole("button", { name: named(q).opts![1] }));
    await userEvent.click(sheet().getByRole("button", { name: "Save my new answer" }));
    expect(card(q).querySelector(".kbadge")!.textContent).toBe("Agreed");
  });

  it("never interrupts you typing when your partner does something", async () => {
    const open = QS.find((x) => x.type === "open") ?? { ...QS[0], id: QS[0].id, type: "open" as const, opts: undefined };
    const data = deck();
    data.answers![open.id] = { host: "old", guest: "b" };
    const at = (d: DeckData) => (
      <RevealScreen slug={slug} level={0} role="host" deck={d} questions={[open]} myName="Sarah" partnerName="Judah" review code="ABCD" onDone={() => {}} />
    );
    const view = render(at(data));
    await userEvent.click(screen.getByRole("button", { name: "Change my answer" }));
    const box = sheet().getByRole("textbox") as HTMLTextAreaElement;
    await userEvent.type(box, " one");
    view.rerender(at({ ...data, talks: { [open.id]: { pinned: { guest: true } } } }));
    expect(document.activeElement).toBe(box);
    await userEvent.keyboard(" two");
    expect(box.value).toBe("old one two");
  });

  it("doesn't promise a new score while your partner's answer is “Not yet”", async () => {
    // Enough others that count for a score to show without this one.
    const qs = topicsFor(DEFAULT_AUD).flatMap((s) => lvlQs(s, 0, DEFAULT_AUD)).filter((x) => x.matters && x.type === "mc").slice(0, 5);
    const sheetFor = async (guest: string | number) => {
      const answers = Object.fromEntries(qs.map((x) => [x.id, { host: optValue(x, 0), guest: optValue(x, 0) }]));
      answers[qs[0].id] = { host: optValue(qs[0], 0), guest };
      render(<RevealScreen slug={slug} level={0} role="host" deck={{ answers }} questions={qs} myName="Sarah" partnerName="Judah" review code="ABCD" onDone={() => {}} />);
      await userEvent.click(change(qs[0]));
      const text = screen.getByRole("dialog").textContent;
      cleanup();
      return text;
    };
    expect(await sheetFor(optValue(qs[0], 1))).toContain("your score will update");
    const notYet = await sheetFor(NOT_YET);
    expect(notYet).toContain("Judah will see your new answer.");
    expect(notYet).not.toContain("score");
  });
});

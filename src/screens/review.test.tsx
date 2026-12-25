// @vitest-environment jsdom
// The review screen (design refresh, item 13): answers in words, never "4 / 5"
// or a heart slider; one question at a time; filters that count right; guesses
// in words.
import { describe, it, expect, vi, afterEach } from "vitest";
import { useState } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { lvlQs, topicsFor } from "../lib/leveling";
import { DEFAULT_AUD } from "../lib/aud";
import type { Question } from "../lib/questions";
import { NOT_YET, agreeQuestions, overall, scoreQ, jointQuestions, type DeckData } from "../lib/scoring";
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
const openList = () => userEvent.click(screen.getByRole("button", { name: /See all the questions/ }));
const rows = () => [...document.querySelectorAll<HTMLElement>(".rv-list button")];
/** Turn to a question by way of the list, and give back its page. */
const turnTo = async (q: Question) => {
  await openList();
  await userEvent.click(rows().find((r) => r.querySelector(".rv-list-q")!.textContent === named(q).q)!);
  return page();
};
const page = () => document.querySelector(".rv-page") as HTMLElement;
const heading = () => page().querySelector("h2")!.textContent;
const next = () => userEvent.click(screen.getByRole("button", { name: "Next" }));

describe("the review screen", () => {
  it("shows one question at a time, with Back and Next, then Done", async () => {
    const onDone = vi.fn();
    render(<RevealScreen slug={slug} level={0} role="host" deck={deck()} myName="Sarah" partnerName="Judah" review onDone={onDone} />);
    expect(screen.queryByRole("button", { name: /Back to the previous/ })).toBeNull();
    for (const q of QS) {
      expect(heading()).toBe(named(q).q);
      if (q !== QS.at(-1)) await next();
    }
    expect(screen.queryByRole("button", { name: "Next" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: /Back to the previous/ }));
    expect(heading()).toBe(named(QS.at(-2)!).q);
    await next();
    await userEvent.click(screen.getByRole("button", { name: "Done" }));
    expect(onDone).toHaveBeenCalledTimes(1);
  });

  it("swipes sideways, but not on a scroll", () => {
    show(deck());
    const swipe = (dx: number, dy: number) => {
      const el = document.querySelector(".rv-body")!;
      fireEvent.touchStart(el, { touches: [{ clientX: 200, clientY: 300 }] });
      fireEvent.touchEnd(el, { changedTouches: [{ clientX: 200 + dx, clientY: 300 + dy }] });
    };
    swipe(-70, 90);
    expect(heading()).toBe(named(QS[0]).q);
    swipe(-120, 10);
    expect(heading()).toBe(named(QS[1]).q);
    swipe(120, 10);
    swipe(120, 10); // nothing before the first
    expect(heading()).toBe(named(QS[0]).q);
  });

  it("shows answers in words, each of you pictured once, and no verdicts", async () => {
    const { container } = show(deck());
    expect(screen.getByRole("heading", { name: "Your answers, side by side" })).toBeTruthy();
    for (const q of QS) {
      expect(container.textContent).not.toMatch(/\d\s*\/\s*5|♥|[✓○✦]|Worth a chat/);
      // A two-ended scale or a rating shows three marks for one of you instead.
      if (!q.format) expect(page().querySelectorAll(".avatar-disc")).toHaveLength(2);
      if (q !== QS.at(-1)) await next();
    }
  });

  it("opens How scores work from the score, with its count", async () => {
    const data = deck();
    show(data);
    await userEvent.click(screen.getByRole("button", { name: /How scores work/ }));
    const sheet = within(screen.getByRole("dialog"));
    expect(sheet.getByText(new RegExp(`on the ${agreeQuestions(QS, data).length} questions you’ve both answered`))).toBeTruthy();
    expect(sheet.getByText(/They’re a place to start talking/)).toBeTruthy();
  });

  it("the list's filters show the right counts and the right questions", async () => {
    const data = deck();
    show(data);
    // Only questions where agreeing matters are agreed on, or different.
    const rs = agreeQuestions(QS, data).map((q) => scoreQ(q, data, "host"));
    const agreed = rs.filter((r) => r.verdict === "Agreed" || r.verdict === "Complementary").length;
    await openList();
    const pill = (name: RegExp) => within(screen.getByRole("group", { name: "Show" })).getByRole("button", { name });
    expect(pill(/^All/).textContent).toContain(String(jointQuestions(QS, data).length));
    expect(pill(/^Agreed/).textContent).toContain(String(agreed));
    expect(pill(/^Different/).textContent).toContain(String(rs.length - agreed));
    await userEvent.click(pill(/^Agreed/));
    expect(rows()).toHaveLength(agreed);
    expect(rows().every((r) => r.querySelector(".rv-list-s")!.textContent === "Agreed")).toBe(true);
    await userEvent.click(pill(/^Different/));
    expect(rows()).toHaveLength(rs.length - agreed);
  });

  it("says “The same” or “Different” in the list where agreeing doesn't matter", async () => {
    const data = deck();
    show(data);
    await openList();
    for (const q of QS.filter((x) => !x.matters && x.type !== "open")) {
      const row = rows().find((r) => r.querySelector(".rv-list-q")!.textContent === named(q).q)!;
      expect(row.querySelector(".rv-list-s")!.textContent).toBe(scoreQ(q, data, "host").score === 1 ? "The same" : "Different");
    }
  });

  it("says guesses in words", async () => {
    show(deck());
    const p = await turnTo(QS.find((q) => q.type === "scale")!);
    expect(p.textContent).toContain("You guessed right");
    expect(p.textContent).toContain("Surprise: Judah guessed Strongly");
  });

  it("starts with where you differ when it's opened from Together", () => {
    const data = deck();
    render(<RevealScreen slug={slug} level={0} role="host" deck={data} myName="Sarah" partnerName="Judah" review talkFirst onDone={() => {}} />);
    const first = QS.find((q) => named(q).q === heading())!;
    expect(first.matters).toBe(true);
    expect(scoreQ(first, data, "host").verdict).toBe("Worth a chat");
  });
});

describe("the talk-about bookmark", () => {
  const at = (data: DeckData) =>
    render(<RevealScreen slug={slug} level={0} role="host" deck={data} myName="Sarah" partnerName="Judah" review code="ABCD" onDone={() => {}} />);
  const mark = () => screen.getByRole("button", { name: "Talk about this" });
  afterEach(() => writes.writeTalkPin.mockReset());

  it("adds the question you're on, and says so", async () => {
    at(deck());
    await next();
    expect(mark().getAttribute("aria-pressed")).toBe("false");
    await userEvent.click(mark());
    expect(writes.writeTalkPin).toHaveBeenCalledWith("ABCD", QS[1].id, "host", true);
    expect(screen.getByText("Added to your talk list")).toBeTruthy();
  });

  it("only the one who added it can take it off", async () => {
    at({ ...deck(), talks: { [QS[0].id]: { pinned: { guest: true } }, [QS[1].id]: { pinned: { host: true } } } });
    expect(mark().getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(mark());
    expect(writes.writeTalkPin).not.toHaveBeenCalled();
    expect(screen.getByText("Judah added this to your talk list")).toBeTruthy();
    await next();
    await userEvent.click(mark());
    expect(writes.writeTalkPin).toHaveBeenCalledWith("ABCD", QS[1].id, "host", false);
  });

  it("isn't there where there's no session to write to", () => {
    show(deck());
    expect(screen.queryByRole("button", { name: "Talk about this" })).toBeNull();
  });
});

describe("things to share", () => {
  // The same answers and guesses, on a fresh reveal: scored, they'd fill the
  // screen with a percentage, verdicts and guesses.
  it("shows what you each said, with no percentage, verdict or guess", async () => {
    const data = deck();
    expect(agreeQuestions(QS, data).length).toBeGreaterThan(2);
    const { container } = show(data, { unscored: true });
    expect(screen.getByRole("heading", { name: "What you each said" })).toBeTruthy();
    expect(container.querySelector(".rc")).toBeNull(); // no ceremony
    expect(screen.queryByRole("button", { name: /How scores work/ })).toBeNull();
    for (const q of QS) {
      expect(heading()).toBe(named(q).q); // every answer is still there
      expect(container.textContent).not.toMatch(/\d\s*%|guessed|How scores work|scored/);
      if (q !== QS.at(-1)) await next();
    }
    const mc = QS.find((q) => q.type === "mc" && data.answers![q.id].host !== data.answers![q.id].guest)!;
    const { host, guest } = data.answers![mc.id];
    const p = await turnTo(mc);
    expect(p.textContent).toContain(optText(named(mc), host));
    expect(p.textContent).toContain(optText(asTheirs(named(mc)), guest));
    await openList();
    expect(document.querySelector(".rv-list-s")).toBeNull();
    expect(screen.queryByRole("button", { name: /^(Agreed|Different)/ })).toBeNull();
  });
});

describe("changing your answer once you've both seen it", () => {
  // The review as the app shows it: a change lands in the session at once.
  function Live({ data, role = "host", ...as }: { data: DeckData; role?: "host" | "guest"; unscored?: boolean; talkFirst?: boolean }) {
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
  const change = async (q: Question) => {
    if (heading() !== named(q).q) await turnTo(q);
    await userEvent.click(within(page()).getByRole("button", { name: "Change my answer" }));
  };
  const sheet = () => within(screen.getByRole("dialog"));
  const pct = () => document.querySelector(".rv-score")!.textContent!.match(/(\d+%) Agree/)![1];
  const mc = () => {
    const d = deck();
    return QS.find((q) => q.type === "mc" && q.matters && d.answers![q.id].host !== d.answers![q.id].guest)!;
  };

  it("opens on the answer you gave, saves a new one, and the page and score follow", async () => {
    const data = deck();
    const q = mc();
    render(<Live data={data} />);
    const was = pct();
    expect(was).toBe(`${overall(QS, data, "host")}%`);
    await change(q);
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
    expect(heading()).toBe(named(q).q);
    expect(page().textContent).toContain("You both chose");
    expect(pct()).not.toBe(was);
    expect(page().textContent).toContain(`Saved. You now agree ${pct()}.`);
    expect(page().textContent).not.toContain("You changed your answer"); // "Saved" just said it
  });

  it("stays on the question you changed, in the order you opened it in", async () => {
    const data = deck();
    render(<Live data={data} talkFirst />);
    await openList();
    const order = rows().map((r) => r.querySelector(".rv-list-q")!.textContent);
    await userEvent.keyboard("{Escape}");
    const q = mc();
    await change(q);
    await userEvent.click(sheet().getByRole("button", { name: named(q).opts![1] }));
    await userEvent.click(sheet().getByRole("button", { name: "Save my new answer" }));
    expect(heading()).toBe(named(q).q);
    await openList();
    expect(rows().map((r) => r.querySelector(".rv-list-q")!.textContent)).toEqual(order);
  });

  it("says so when it didn't save, and tries the same change again", async () => {
    const q = mc();
    outcome = () => Promise.reject(new Error("offline"));
    render(<Live data={deck()} />);
    await change(q);
    await userEvent.click(sheet().getByRole("button", { name: named(q).opts![1] }));
    await userEvent.click(sheet().getByRole("button", { name: "Save my new answer" }));
    expect((await screen.findByRole("alert")).textContent).toContain("Your new answer didn’t save.");
    outcome = () => Promise.resolve();
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(writes.changeOpenAnswer.mock.calls[1]).toEqual(writes.changeOpenAnswer.mock.calls[0]);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("tells you when your partner changed theirs, and still counts your guess", async () => {
    const data = deck();
    const q = QS.find((x) => x.type === "scale" && data.guesses![x.id])!;
    show({ ...data, changed: { [q.id]: { guest: true } } });
    // Read-only where there's no session to write to.
    expect(screen.queryByRole("button", { name: "Change my answer" })).toBeNull();
    cleanup();
    render(<Live data={{ ...data, changed: { [q.id]: { guest: true } } }} />);
    const p = await turnTo(q);
    expect(p.textContent).toContain("Judah changed this answer");
    expect(p.textContent).toMatch(/you guessed/i);
  });

  it("lets you change something you shared, with no word about a score", async () => {
    render(<Live data={deck()} unscored />);
    await change(mc());
    expect(sheet().getByText("Judah will see your new answer.")).toBeTruthy();
  });

  it("answers one you'd set aside with “Not yet”", async () => {
    const q = mc();
    const data = deck();
    data.answers![q.id].host = NOT_YET;
    render(<Live data={data} />);
    expect((await turnTo(q)).textContent).toContain("Not yet");
    await change(q);
    expect(sheet().queryAllByRole("button", { pressed: true })).toHaveLength(0);
    await userEvent.click(sheet().getByRole("button", { name: named(q).opts![1] }));
    await userEvent.click(sheet().getByRole("button", { name: "Save my new answer" }));
    expect(page().textContent).toContain("You both chose");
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
      await change(qs[0]);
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

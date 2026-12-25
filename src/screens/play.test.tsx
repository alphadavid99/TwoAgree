// @vitest-environment jsdom
//
// The question screens (design refresh, item 12): the next question appears at
// once while the answer saves; a failed save says so and can be retried; rank
// order can be fixed without starting over; importance is stored as 1, 3, 5.
// A question already answered on the path is shown to keep or change, a path
// step ends on its unscored bonus question, and a pass is never shared.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { levelList, lvlQs } from "../lib/leveling";
import { DEFAULT_AUD } from "../lib/aud";
import { AudContext } from "../lib/audContext";
import { DECKS, ORDER, deckOf, questionOf, type Question } from "../lib/questions";
import { PER_STEP } from "../lib/path";
import type { DeckData } from "../lib/scoring";
import { mergePrivate, type PrivateSpace } from "../lib/privacy";
import { answerWords } from "../lib/answerWords";
import { asTheirs, withNames, type Names } from "../lib/who";
import { pathOf, sessionOf } from "../gallery/fixtures";

vi.mock("../firebase", () => ({ app: {}, auth: { currentUser: { uid: "u1" } }, db: {}, googleProvider: {} }));
vi.mock("../lib/functions", () => ({ publishPart: vi.fn() }));
// What reaches the database: every path written, with its value.
const sent = vi.hoisted(() => [] as [string, unknown][]);
vi.mock("firebase/database", () => ({
  ref: (_db: unknown, path = "") => path,
  set: async (at: string, v: unknown) => void sent.push([at, v]),
  update: async (at: string, patch: Record<string, unknown>) =>
    void Object.entries(patch).forEach(([k, v]) => sent.push([at ? `${at}/${k}` : k, v])),
  serverTimestamp: () => "now",
}));
const writes = vi.hoisted(() => ({
  writeAnswer: vi.fn(),
  keepAnswer: vi.fn(),
  withdrawAnswer: vi.fn(),
  leaveAnswer: vi.fn(),
  writeGuess: vi.fn(),
  writeExpect: vi.fn(),
  writeImportance: vi.fn(),
  clearImportance: vi.fn(),
  markLevelDone: vi.fn(),
  markStepDone: vi.fn(),
  lightLamp: vi.fn(),
}));
vi.mock("../lib/session", () => writes);

import PlayScreen from "./PlayScreen";
import PathStep from "./PathStep";

type At = { slug: string; level: number };
const names: Names = { host: "Sarah", guest: "Judah", me: "host" };
// Every part this couple sees (the screens' own default stage).
const PARTS: At[] = ORDER.flatMap((slug) => levelList(slug, DEFAULT_AUD).map((level) => ({ slug, level })));
const partQs = (at: At) => lvlQs(at.slug, at.level, DEFAULT_AUD);
const part = (pred: (qs: Question[]) => boolean): At => {
  const at = PARTS.find((x) => pred(partQs(x)));
  if (!at) throw new Error("no such part");
  return at;
};
const find = (pred: (q: Question) => boolean) => part((qs) => pred(qs[0]));
// As the screen asks it, names filled in.
const asAsked = (q: Question) => withNames(q, names);
// Where "How much does this matter?" is asked.
const rated = (q: Question) => q.type === "mc" && !q.who && !!q.matters && q.depth >= 4;
const play = (at: At, onFinish = () => {}, deck?: DeckData) =>
  render(
    <PlayScreen code="ABCD" slug={at.slug} level={at.level} role="host" deck={deck}
      partnerName="Judah" names={names} onFinish={onFinish} onExit={() => {}} />,
  );

const GUESS = /was asked:|’s answer|^2 of 3 ·/;
// Give the question on screen any answer.
async function pick(q: Question) {
  if (q.type === "open") return userEvent.type(screen.getByRole("textbox"), "x");
  const opts = () => Array.from(document.querySelectorAll<HTMLElement>(".qbody [role=group] button"));
  // The last one left is numbered for you.
  if (q.type === "rank") for (let i = 0; i < q.opts!.length - 1; i++) await userEvent.click(opts()[i]);
  else await userEvent.click(opts()[1]);
}
const onward = () => userEvent.click(screen.getByRole("button", { name: /Next|This is my order|Finish (part|step)/ }));
// Answer it and leave its guess, if it has one.
async function answer(q: Question) {
  await pick(q);
  await onward();
  if (screen.queryByText(GUESS)) await userEvent.click(screen.getByRole("button", { name: "Skip" }));
}

// Send the real writes to the fake database above, for tests about what is
// stored rather than which function was called.
async function realWrites() {
  const real = await vi.importActual<Record<string, (...a: unknown[]) => Promise<void>>>("../lib/session");
  Object.entries(writes).forEach(([k, f]) => f.mockImplementation(real[k]));
}
const shared = () => sent.filter(([at]) => at.startsWith("sessions/"));

beforeEach(() => {
  sent.length = 0;
  Object.values(writes).forEach((f) => f.mockReset().mockResolvedValue(undefined));
});
afterEach(cleanup);

describe("moving on never waits for the server", () => {
  it("shows the guess at once while the answer is still saving, then ✓ Saved", async () => {
    let land!: () => void;
    writes.writeAnswer.mockReturnValue(new Promise<void>((r) => (land = r)));
    play(find((q) => q.type === "mc" && !!q.guessable && q.depth < 4));
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[1]);
    await userEvent.click(screen.getByRole("button", { name: /Next/ }));
    expect(screen.getByText(GUESS)).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("Saving…");
    await act(async () => land());
    expect(screen.getByRole("status").textContent).toBe("✓ Saved");
  });

  it("says when an answer didn't save, keeps going, and Try again resends it", async () => {
    writes.writeAnswer.mockRejectedValueOnce(new Error("offline"));
    play(find((q) => q.type === "mc" && !!q.guessable && q.depth < 4));
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[1]);
    await userEvent.click(screen.getByRole("button", { name: /Next/ }));
    expect(await screen.findByText(/didn’t save/)).toBeTruthy();
    expect(screen.getByText(GUESS)).toBeTruthy(); // still moving on
    await userEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(writes.writeAnswer).toHaveBeenCalledTimes(2);
    expect(await screen.findByText("✓ Saved")).toBeTruthy();
  });

  it("an answer that failed and was then changed is never put back", async () => {
    writes.writeAnswer.mockRejectedValueOnce(new Error("offline"));
    const at = find((q) => q.type === "mc" && !!q.guessable && !q.who && q.depth < 4 && q.opts!.length > 2);
    play(at);
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[1]);
    await userEvent.click(screen.getByRole("button", { name: /Next/ }));
    expect(await screen.findByText(/didn’t save/)).toBeTruthy();
    // Back to the answer, and a different one, which saves.
    await userEvent.click(screen.getByRole("button", { name: "Back to the previous question" }));
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[0]);
    await userEvent.click(screen.getByRole("button", { name: /Next/ }));
    expect(await screen.findByText("✓ Saved")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
    expect(writes.writeAnswer).toHaveBeenCalledTimes(2);
  });
});

describe("rank", () => {
  it("numbers the options in the order they're tapped; the last is numbered for you", async () => {
    const at = find((q) => q.type === "rank");
    play(at);
    const opts = asAsked(partQs(at)[0]).opts!;
    const next = () => screen.getByRole("button", { name: /This is my order|Finish part/ });
    const row = (i: number) => screen.getByRole("button", { name: new RegExp(`^${opts[i].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`) });
    // Tap the third, then the first: they take 1 and 2.
    await userEvent.click(row(2));
    await userEvent.click(row(0));
    expect(row(2).getAttribute("aria-label")).toMatch(/number 1$/);
    expect((next() as HTMLButtonElement).disabled).toBe(true);
    // A mis-tap comes back out and the rest close up.
    await userEvent.click(row(2));
    expect(row(0).getAttribute("aria-label")).toMatch(/number 1$/);
    await userEvent.click(row(2));
    for (let i = 1; i < opts.length - 1; i++) if (i !== 2) await userEvent.click(row(i));
    expect((next() as HTMLButtonElement).disabled).toBe(false);
    await userEvent.click(next());
    const stored = (writes.writeAnswer.mock.calls[0][3] as string).split(",");
    expect(stored.slice(0, 2)).toEqual(["0", "2"]);
    expect([...stored].sort()).toEqual(opts.map((_, i) => String(i)).sort());
  });
});

describe("importance can be taken back off", () => {
  it("clears a saved rating when it's tapped off on a later visit", async () => {
    const at = find(rated);
    play(at);
    const back = () => userEvent.click(screen.getByRole("button", { name: /Back to the previous question/ }));
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[1]);
    await userEvent.click(screen.getByRole("button", { name: "A lot" }));
    await userEvent.click(screen.getByRole("button", { name: /Next|Finish part/ }));
    // On to the next screen and back again (past the guess, if it has one).
    if (screen.queryByText(GUESS)) await userEvent.click(screen.getByRole("button", { name: "Skip" }));
    await back();
    if (screen.queryByText(GUESS)) await back();
    expect(screen.getByText("Your earlier answer")).toBeTruthy();
    expect(screen.getByRole("button", { name: "A lot" }).getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: "A lot" }));
    expect(screen.getByText("Optional")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: /Next|Finish part/ }));
    await act(async () => {});
    expect(writes.clearImportance).toHaveBeenCalledTimes(1);
  });
});

describe("importance and the last question", () => {
  it("offers A little · Somewhat · A lot, stored as 1, 3 and 5", async () => {
    play(find(rated));
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[1]);
    expect(screen.getByText("Optional")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "A lot" }));
    await userEvent.click(screen.getByRole("button", { name: /Next|Finish part/ }));
    await act(async () => {});
    expect(writes.writeImportance.mock.calls[0][2]).toBe(5);
  });

  it("isn't asked where agreeing doesn't matter, however deep the question", async () => {
    play(find((q) => q.type === "mc" && !q.matters && q.depth >= 4));
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[1]);
    expect(screen.queryByText(/How much does this matter/)).toBeNull();
  });

  it("the last question says what happens next, and Finish part saves before marking done", async () => {
    const onFinish = vi.fn();
    // A single-question view of a part: everything else already answered.
    const at = find(() => true);
    const qs = partQs(at);
    const earlier = qs.slice(0, -1);
    const deck = {
      answers: Object.fromEntries(earlier.map((q) => [q.id, { host: 1 }])),
      guesses: Object.fromEntries(earlier.map((q) => [q.id, { host: 1 }])),
    };
    play(at, onFinish, deck);
    expect(screen.getByText(/Once you’ve both finished this part, you’re ready to talk it through together\./)).toBeTruthy();
    await answer(qs[qs.length - 1]);
    await act(async () => {});
    expect(writes.markLevelDone).toHaveBeenCalledTimes(1);
    expect(writes.writeAnswer.mock.invocationCallOrder[0]).toBeLessThan(writes.markLevelDone.mock.invocationCallOrder[0]);
    expect(onFinish).toHaveBeenCalled();
  });
});

describe("a two-ended scale or a rating: three steps", () => {
  const orbs = () => Array.from(document.querySelectorAll<HTMLElement>(".scale .orb"));
  const next = () => userEvent.click(screen.getByRole("button", { name: /Next|Finish part/ }));

  it("asks about you, about Judah, then how Judah sees you, and saves each", async () => {
    const at = find((q) => q.format === "spectrum" && !!q.qGuess);
    const q = partQs(at)[0];
    play(at);
    expect(screen.getByText("1 of 3 · About you")).toBeTruthy();
    expect(orbs()).toHaveLength(5);
    await userEvent.click(orbs()[1]);
    await next();
    // About Judah: the question names them, and your own answer isn't marked.
    expect(screen.getByText("2 of 3 · About Judah")).toBeTruthy();
    expect(screen.getByText(q.qGuess!.replace(/\{P\}/g, "Judah"))).toBeTruthy();
    expect(document.querySelector(".orb.mine")).toBeNull();
    await userEvent.click(orbs()[3]);
    await next();
    // How Judah sees you: what Judah is asked, with your name; yours is marked.
    expect(screen.getByText("3 of 3 · How Judah sees you")).toBeTruthy();
    expect(screen.getByText("Where would Judah put you?")).toBeTruthy();
    expect(screen.getByText(`Judah is asked: ${q.qGuess!.replace(/\{P\}/g, "Sarah")}`)).toBeTruthy();
    expect(document.querySelector(".orb.mine")).toBe(orbs()[1]);
    expect(screen.getByRole("button", { name: /Next|Finish part/ })).toHaveProperty("disabled", true);
    await userEvent.click(orbs()[2]);
    await next();
    expect(writes.writeAnswer.mock.calls[0].slice(1, 4)).toEqual([q.id, "host", 2]);
    expect(writes.writeGuess).toHaveBeenCalledWith("ABCD", q.id, 4);
    expect(writes.writeExpect).toHaveBeenCalledWith("ABCD", q.id, 3);
    expect(screen.queryByText(/of 3 ·/) === null || screen.getByText("1 of 3 · About you")).toBeTruthy();
  });

  it("a rating shows its numbers, and asks how Judah would rate you", async () => {
    // Wherever the first rating is, with everything before it answered.
    const at = part((qs) => qs.some((q) => q.format === "rating"));
    const before = partQs(at).slice(0, partQs(at).findIndex((q) => q.format === "rating"));
    play(at, () => {}, {
      answers: Object.fromEntries(before.map((q) => [q.id, { host: "__not_yet__" }])),
    });
    expect(orbs().map((o) => o.textContent)).toEqual(["1", "2", "3", "4", "5"]);
    await userEvent.click(orbs()[3]);
    await next();
    await userEvent.click(orbs()[4]);
    await next();
    expect(screen.getByText("How would Judah rate you?")).toBeTruthy();
  });

  it("Back goes from the third step to the second, then the first, with each still picked", async () => {
    const at = find((q) => q.format === "spectrum" && !!q.qGuess);
    play(at);
    await userEvent.click(orbs()[0]);
    await next();
    await userEvent.click(orbs()[4]);
    await next();
    const back = () => userEvent.click(screen.getByRole("button", { name: /Back to the previous question/ }));
    await back();
    expect(screen.getByText("2 of 3 · About Judah")).toBeTruthy();
    expect(orbs()[4].getAttribute("aria-pressed")).toBe("true");
    await back();
    expect(screen.getByText("1 of 3 · About you")).toBeTruthy();
    expect(orbs()[0].getAttribute("aria-pressed")).toBe("true");
  });

  it("comes back to the third step when you left before it", async () => {
    const at = find((q) => q.format === "spectrum" && !!q.qGuess);
    const q = partQs(at)[0];
    play(at, () => {}, { answers: { [q.id]: { host: 2 } }, guesses: { [q.id]: { host: 4 } } });
    expect(screen.getByText("3 of 3 · How Judah sees you")).toBeTruthy();
  });

  it("is stored in your own space, like a guess", async () => {
    await realWrites();
    const at = find((q) => q.format === "spectrum" && !!q.qGuess);
    const q = partQs(at)[0];
    play(at);
    await userEvent.click(orbs()[1]);
    await next();
    await userEvent.click(orbs()[3]);
    await next();
    await userEvent.click(orbs()[2]);
    await next();
    expect(sent).toContainEqual([`private/u1/ABCD/decks/${q.store ?? deckOf(q.id)}/expects/${q.id}`, 3]);
    expect(shared().some(([p]) => p.includes("expects"))).toBe(false);
  });
});

describe("going back (feedback 15)", () => {
  it("steps back to the guess, then the answer, with both still picked, and a change is saved", async () => {
    const at = find((q) => q.type === "mc" && !q.who && !!q.guessable && q.depth < 4);
    play(at);
    const first = asAsked(partQs(at)[0]);
    expect(screen.queryByRole("button", { name: /Back to the previous question/ })).toBeNull();
    // Answer the first question with its second option, and guess its third.
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[1]);
    await userEvent.click(screen.getByRole("button", { name: /Next/ }));
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[2]);
    await userEvent.click(screen.getByRole("button", { name: /my guess/ }));
    expect(screen.getByText(/^Question 2 of/)).toBeTruthy();

    // Going on, the card glides in from the right…
    expect(document.querySelector(".qcard.from-left")).toBeNull();
    // Back lands on the guess with it still chosen, gliding in from the left…
    await userEvent.click(screen.getByRole("button", { name: /Back to the previous question/ }));
    expect(screen.getByText(GUESS)).toBeTruthy();
    expect(document.querySelector(".qcard.from-left")).toBeTruthy();
    expect(screen.getByRole("button", { pressed: true }).textContent).toContain(asTheirs(first).opts![2]);
    // …and again on the answer, still chosen.
    await userEvent.click(screen.getByRole("button", { name: /Back to the previous question/ }));
    expect(screen.queryByText(GUESS)).toBeNull();
    expect(screen.getByRole("button", { pressed: true }).textContent).toContain(first.opts![1]);

    // Changing it saves the new answer.
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[0]);
    await userEvent.click(screen.getByRole("button", { name: /Next/ }));
    expect(writes.writeAnswer).toHaveBeenCalledTimes(2);
    expect(writes.writeAnswer.mock.calls[1][3]).not.toEqual(writes.writeAnswer.mock.calls[0][3]);
  });
});

describe("a question already answered on the path", () => {
  // A path question that also sits in a conversation, with everything before
  // it in that part already answered there.
  const met = pathOf().steps!["0"].qids
    .slice(0, PER_STEP)
    .map((id) => questionOf(id, DEFAULT_AUD)!)
    .find((q) => q.type === "mc" && !q.who && q.guessable)!;
  const at = { slug: deckOf(met.id)!, level: DECKS[deckOf(met.id)!].parts.findIndex((p) => p.qids.includes(met.id)) };
  const qs = partQs(at);
  const n = qs.findIndex((q) => q.id === met.id);
  const before = qs.slice(0, n);
  const deck = (guessed = true): DeckData => ({
    answers: { ...Object.fromEntries(before.map((q) => [q.id, { host: 1 }])), [met.id]: { host: 2 } },
    guesses: Object.fromEntries([...before, ...(guessed ? [met] : [])].map((q) => [q.id, { host: 1 }])),
    via: { ...Object.fromEntries(before.map((q) => [q.id, "talk" as const])), [met.id]: "path" },
  });

  it("shows your answer to keep, and Keep writes no new answer", async () => {
    await realWrites();
    play(at, undefined, deck());
    expect(screen.getByText("You answered this in your path")).toBeTruthy();
    expect(screen.getByText(answerWords(asAsked(met), 2, (en) => en))).toBeTruthy();
    expect(document.querySelector(".qbody [role=group]")).toBeNull(); // not asked again
    await userEvent.click(screen.getByRole("button", { name: "Keep my answer" }));
    await act(async () => {});
    expect(writes.keepAnswer).toHaveBeenCalledTimes(1);
    expect(writes.writeAnswer).not.toHaveBeenCalled();
    // Only that you've met it in both places now, and that you've begun this part.
    expect(sent.map(([path]) => path).filter((p) => p.includes("/answers/"))).toEqual([]);
    expect(sent.find(([path]) => path.endsWith(`/via/${met.id}`))?.[1]).toBe("both");
    expect(shared()).toEqual([[`sessions/ABCD/decks/${at.slug}/started/${at.level}/host`, true]]);
    expect(screen.queryByText("You answered this in your path")).toBeNull(); // moved on
  });

  it("asks for the guess after Keep when you never made one", async () => {
    play(at, undefined, deck(false));
    await userEvent.click(screen.getByRole("button", { name: "Keep my answer" }));
    expect(screen.getByText(GUESS)).toBeTruthy();
  });

  it("Change it opens the question with your answer picked, and saves the new one", async () => {
    play(at, undefined, deck());
    await userEvent.click(screen.getByRole("button", { name: "Change it" }));
    expect(screen.getByRole("button", { pressed: true }).textContent).toContain(asAsked(met).opts![2]);
    await userEvent.click(screen.getAllByRole("button", { pressed: false })[0]);
    await onward();
    expect(writes.writeAnswer).toHaveBeenCalledWith("ABCD", met.id, "host", 0, "talk", "path");
    expect(writes.keepAnswer).not.toHaveBeenCalled();
  });
});

describe("passing takes back what you wrote", () => {
  const skippable = (q: Question, i: number, qs: Question[]) =>
    q.type === "open" && !q.disclosure && !q.notYet && i + 1 < qs.length;
  const at = part((qs) => qs.some(skippable));
  const qs = partQs(at);
  const n = qs.findIndex(skippable);
  const q = qs[n];
  const before = qs.slice(0, n);
  // Everything before it is done, so the part opens on it.
  const deck = (a: DeckData, via?: "talk" | "path" | "both"): DeckData => ({
    answers: { ...Object.fromEntries(before.map((x) => [x.id, { host: 1 }])), ...a.answers },
    guesses: Object.fromEntries(before.map((x) => [x.id, { host: 1 }])),
    mine: a.mine,
    via: { ...Object.fromEntries(before.map((x) => [x.id, "talk" as const])), ...(via && { [q.id]: via }) },
  });
  const skip = () => userEvent.click(screen.getByRole("button", { name: "Skip" }));

  it("text you wrote here, went back to and cleared", async () => {
    play(at, undefined, deck({}));
    await userEvent.type(screen.getByRole("textbox"), "too much");
    await userEvent.click(screen.getByRole("button", { name: /Next/ }));
    await userEvent.click(screen.getByRole("button", { name: "Back to the previous question" }));
    await userEvent.clear(screen.getByRole("textbox"));
    await skip();
    expect(writes.withdrawAnswer).toHaveBeenCalledWith("ABCD", q.id);
    expect(writes.leaveAnswer).not.toHaveBeenCalled();
  });

  it("but leaves what you said in your path where it was", async () => {
    play(at, undefined, deck({ answers: { [q.id]: { host: "from my path" } } }, "path"));
    expect(screen.getByText("from my path")).toBeTruthy();
    await skip();
    expect(writes.withdrawAnswer).not.toHaveBeenCalled();
    expect(writes.leaveAnswer).not.toHaveBeenCalled(); // nothing to undo
    expect(screen.queryByText("from my path")).toBeNull(); // moved on
  });

  it("and never deletes an answer from before we kept where you gave it", async () => {
    play(at, undefined, deck({ answers: { [q.id]: { host: "from before" } } }));
    await skip();
    expect(writes.withdrawAnswer).not.toHaveBeenCalled();
    // Kept, but not to open from here.
    expect(writes.leaveAnswer).toHaveBeenCalledWith("ABCD", q.id, "from before", null, "path");
  });

  it("puts your path's answer back when you'd changed it here and then skip", async () => {
    play(at, undefined, deck({ answers: { [q.id]: { host: "from my path" } } }, "path"));
    await userEvent.click(screen.getByRole("button", { name: "Change it" }));
    await userEvent.clear(screen.getByRole("textbox"));
    await userEvent.type(screen.getByRole("textbox"), "too much");
    await userEvent.click(screen.getByRole("button", { name: /Next/ }));
    await userEvent.click(screen.getByRole("button", { name: "Back to the previous question" }));
    await skip();
    expect(writes.leaveAnswer).toHaveBeenCalledWith("ABCD", q.id, "from my path", null, "path");
  });

  it("an answer kept in both places goes back to being your path's alone", async () => {
    const i = { ...deck({ answers: { [q.id]: { host: "kept" } } }, "both") };
    // Left on the next question; Back steps into this one.
    play(at, undefined, i);
    await userEvent.click(screen.getByRole("button", { name: "Back to the previous question" }));
    await skip();
    expect(writes.leaveAnswer).toHaveBeenCalledWith("ABCD", q.id, "kept", null, "path");
  });

  it("a change made here to an answer that is already open is dropped; the open one stays", async () => {
    const open = { answers: { [q.id]: { host: "old", guest: "theirs" } } };
    play(at, undefined, deck({ ...open, mine: { [q.id]: "new, not shared" } }));
    await skip();
    expect(writes.withdrawAnswer).toHaveBeenCalledTimes(1);
    cleanup();
    writes.withdrawAnswer.mockClear();
    play(at, undefined, deck(open));
    await skip();
    expect(writes.withdrawAnswer).not.toHaveBeenCalled();
  });
});

describe("closing while the last answers are saving", () => {
  it("marks the part done later, but doesn't move you", async () => {
    let land!: () => void;
    writes.writeAnswer.mockReturnValue(new Promise<void>((r) => (land = r)));
    const at = part((qs) => qs.length > 1);
    const qs = partQs(at);
    const done = qs.slice(0, -1);
    const onFinish = vi.fn();
    play(at, onFinish, {
      answers: Object.fromEntries(done.map((x) => [x.id, { host: 1 }])),
      guesses: Object.fromEntries(done.map((x) => [x.id, { host: 1 }])),
      via: Object.fromEntries(done.map((x) => [x.id, "talk" as const])),
    });
    await answer(qs[qs.length - 1]);
    cleanup();
    await act(async () => land());
    expect(writes.markLevelDone).toHaveBeenCalledTimes(1);
    expect(onFinish).not.toHaveBeenCalled();
  });
});

describe("a path step", () => {
  const session = (key: (i: number) => boolean = (i) => i === 0) => {
    const path = pathOf();
    const index = Object.keys(path.steps!).map(Number).find(key)!;
    return { index, step: path.steps![String(index)], session: { ...sessionOf({ host: "u1", guest: "u2" }), path } };
  };

  it("asks its seven, then the bonus question, then finishes", async () => {
    const x = session();
    render(<PathStep code="ABCD" role="host" {...x} myName="Sarah" partnerName="Judah" onExit={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Start this step" }));
    const qs = x.step.qids.map((id) => questionOf(id, DEFAULT_AUD)!);
    expect(qs).toHaveLength(PER_STEP + 1);
    for (let i = 0; i < PER_STEP; i++) {
      expect(screen.getByText(`Question ${i + 1} of ${PER_STEP}`)).toBeTruthy();
      expect(screen.queryByText(/never scored/)).toBeNull();
      await answer(qs[i]);
    }
    // The bonus isn't counted as an eighth question, and can be left.
    expect(screen.queryByText(/^Question \d+ of/)).toBeNull();
    expect(screen.getByText("One more, to talk about")).toBeTruthy();
    expect(screen.getByText(/never scored/)).toBeTruthy();
    expect(screen.getByText(asAsked(qs[PER_STEP]).q)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Finish step →" })).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Skip" }));
    await act(async () => {});
    expect(writes.writeAnswer.mock.calls.map((c) => [c[1], c[4]])).toEqual(qs.slice(0, PER_STEP).map((q) => [q.id, "path"]));
    expect(writes.markStepDone).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("heading", { name: "You’ve finished this step." })).toBeTruthy();
  });

  it("gives each of you the reveal, whoever opens it first", async () => {
    const x = session();
    const qs = x.step.qids.map((id) => questionOf(id, DEFAULT_AUD)!);
    const answers = Object.fromEntries(qs.map((q) => [q.id, { host: q.type === "open" ? "a" : 1, guest: q.type === "open" ? "b" : 1 }]));
    const both = {
      ...x.session,
      pathDone: { 0: { host: true, guest: true } },
      pathPublished: { 0: true },
      // Judah has opened it already: his lamp is lit in the shared session.
      pathLamps: { 0: true },
      decks: { [deckOf(qs[0].id)!]: { answers } },
    };
    const seen = (mine: PrivateSpace | null) => {
      cleanup();
      render(<PathStep code="ABCD" role="host" {...x} session={mergePrivate(both, mine, "host")!} myName="Sarah" partnerName="Judah" onExit={() => {}} />);
      return !!document.querySelector(".rc-ground");
    };
    const fresh = seen(null);
    const again = seen({ pathLamps: { 0: true } });
    expect([fresh, again]).toEqual([true, false]);
  });

  it("Things to share: every question can be passed, and none has a guess", async () => {
    await realWrites();
    const all = pathOf().steps!;
    const x = session((i) => all[String(i)].mechanic === "noguess");
    render(<PathStep code="ABCD" role="host" {...x} myName="Sarah" partnerName="Judah" onExit={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Start this step" }));
    await answer(questionOf(x.step.qids[0], DEFAULT_AUD)!);
    expect(screen.getByText(`Question 2 of ${PER_STEP}`)).toBeTruthy(); // straight on, no guess
    for (let i = 1; i < x.step.qids.length; i++) await userEvent.click(screen.getByRole("button", { name: "Pass" }));
    await act(async () => {});
    // All your partner's phone could see: that you've finished the step.
    expect(shared()).toEqual([[`sessions/ABCD/pathDone/${x.index}/host`, true]]);
  });
});

describe("passing on something to share", () => {
  // A part with something to share in it, not at the start.
  const at = part((qs) => !qs[0].disclosure && qs.some((q) => q.disclosure));
  const qs = partQs(at);
  const go = async (pass: boolean) => {
    sent.length = 0;
    play(at);
    for (const q of qs) {
      if (q.disclosure && pass) await userEvent.click(screen.getByRole("button", { name: "Pass" }));
      else await answer(q);
    }
    await act(async () => {});
    cleanup();
    return shared();
  };

  it("leaves the shared session exactly as it is when you answer", async () => {
    await realWrites();
    const passed = await go(true);
    const mine = sent.map(([path]) => path);
    for (const q of qs.filter((q) => q.disclosure)) expect(mine.filter((p) => p.includes(q.id))).toEqual([]);
    const answered = await go(false);
    expect(passed.length).toBeGreaterThan(0);
    // The same flags; one fewer repeat of "begun this part" is all that differs.
    expect(new Map(passed)).toEqual(new Map(answered));
    expect(JSON.stringify(passed)).not.toMatch(/pass|skip/i);
  });

  it("takes out an answer you gave before, from your own space only", async () => {
    await realWrites();
    const q = qs.find((x) => x.disclosure)!;
    const earlier = qs.slice(0, qs.indexOf(q));
    play(at, undefined, {
      answers: Object.fromEntries([...earlier, q].map((x) => [x.id, { host: x.type === "open" ? "x" : 1 }])),
      guesses: Object.fromEntries(earlier.map((x) => [x.id, { host: 1 }])),
      via: { ...Object.fromEntries(earlier.map((x) => [x.id, "talk" as const])), [q.id]: "path" },
    });
    expect(screen.getByText("You answered this in your path")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Pass" }));
    await act(async () => {});
    const about = sent.filter(([path]) => path.includes(q.id));
    expect(about.length).toBeGreaterThan(0);
    expect(about.every(([path, v]) => path.startsWith("private/u1/ABCD/") && v === null)).toBe(true);
    expect(about.some(([path]) => path.endsWith(`/answers/${q.id}`))).toBe(true);
    expect(JSON.stringify(shared())).not.toContain(q.id);
  });
});

describe("the stage is put right while you're part way through", () => {
  it("never leaves you on an empty screen when the part gets shorter", async () => {
    const at = PARTS.find((x) => {
      const n = lvlQs(x.slug, x.level, { stage: "friends" }).length;
      return n > 0 && n < partQs(x).length;
    })!;
    const show = (stage: "relationship" | "friends") => (
      <AudContext.Provider value={{ stage }}>
        <PlayScreen code="ABCD" slug={at.slug} level={at.level} role="host" names={names} partnerName="Judah" onFinish={() => {}} onExit={() => {}}
          deck={{ answers: Object.fromEntries(partQs(at).slice(0, -1).map((q) => [q.id, { host: 1 }])), via: Object.fromEntries(partQs(at).slice(0, -1).map((q) => [q.id, "talk" as const])), guesses: Object.fromEntries(partQs(at).map((q) => [q.id, { host: 1 }])) }} />
      </AudContext.Provider>
    );
    const view = render(show("relationship"));
    view.rerender(show("friends"));
    expect(screen.getByText(/^Question \d+ of/)).toBeTruthy();
  });
});

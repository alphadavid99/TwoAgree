// @vitest-environment jsdom
//
// Talk about this (design refresh, items 3 and 13; on Home's cards since Nov
// 2026): "We talked" is asked, never reported; the guide's "We talked about
// this" saves your tick and note. Together is the score, then Past
// conversations: only what you've both opened.
import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { levelList, lvlQs, topicsFor } from "../lib/leveling";
import type { Aud } from "../lib/aud";
import type { DeckData } from "../lib/scoring";
import { optValue } from "../lib/who";
import { ORDER, deckOf, type Question } from "../lib/questions";
import type { Session } from "../types";

vi.mock("../firebase", () => ({ app: {}, auth: { currentUser: null }, db: {}, googleProvider: {} }));
vi.mock("../lib/functions", () => ({ publishPart: vi.fn() }));
const writes = vi.hoisted(() => ({ writeTalked: vi.fn(async () => {}), writeTalkPin: vi.fn(async () => {}), NOTE_MAX: 280 }));
vi.mock("../lib/session", () => writes);

import ResultsScreen from "./ResultsScreen";
import { TalkCard } from "../components/TalkCard";
import { talkNext } from "../lib/talkNext";
import { namesFor } from "../lib/who";

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const AUD: Aud = { stage: "relationship" };
// A pick-one question it matters to agree on: only those are suggested.
const counts = (q: Question) => q.type === "mc" && !!q.matters && !q.who;
const slug = topicsFor(AUD).find((s) => lvlQs(s, 0, AUD).some(counts))!;
const mc = lvlQs(slug, 0, AUD).find(counts)!;
function session(talks: DeckData["talks"]): Session {
  const d: DeckData = { answers: {}, done: { 0: { host: true, guest: true } }, talks };
  for (const q of lvlQs(slug, 0, AUD))
    d.answers![q.id] = q.type === "scale" ? { host: 2, guest: 4 } : q.type === "rank" ? { host: "0,1", guest: "1,0" } : q.type === "open" ? { host: "a", guest: "b" } : { host: optValue(q, 0), guest: optValue(q, 1) };
  return {
    created: 0,
    members: { host: { name: "Sarah", uid: "u1" }, guest: { name: "Judah", uid: "u2" } },
    decks: { [slug]: d },
  } as unknown as Session;
}
const t = (en: string) => en;
const show = (s: Session) => {
  const next = talkNext(s.decks, "host", AUD).next[0];
  return render(
    <TalkCard
      s={next}
      code="ABCD"
      role="host"
      lang="en"
      names={namesFor(s.members, "host", "Sarah", "Judah")}
      me={{ name: "Sarah", tone: "berry" }}
      them={{ name: "Judah", tone: "honey" }}
      t={t}
      kind="Talk about this"
    />,
  );
};

describe("Talk about this", () => {
  it("asks “Have you talked this through yet?” without saying who ticked", () => {
    const { container } = show(session({ [mc.id]: { pinned: { guest: true }, talked: { guest: true } } }));
    expect(screen.getByText("Have you talked this through yet?")).toBeTruthy();
    expect(container.textContent).not.toMatch(/Judah (says|ticked|has ticked)/);
  });

  it("“Yes, we have” saves your tick", async () => {
    show(session({ [mc.id]: { pinned: { guest: true }, talked: { guest: true } } }));
    await userEvent.click(screen.getByRole("button", { name: "Yes, we have" }));
    expect(writes.writeTalked).toHaveBeenCalledWith("ABCD", mc.id, "host", true, "");
  });

  it("after you tick, says it moves once your partner ticks too", () => {
    show(session({ [mc.id]: { pinned: { host: true }, talked: { host: true } } }));
    expect(screen.getByText(/once Judah ticks it too/)).toBeTruthy();
  });

  it("the guide saves your tick and the note; a suggestion goes on the list too", async () => {
    show(session({}));
    await userEvent.click(screen.getByRole("button", { name: "Talk it through" }));
    await userEvent.type(screen.getByRole("textbox"), "Try a joint account");
    await userEvent.click(screen.getByRole("button", { name: "We talked about this" }));
    const [[code, qid, role, on, note]] = writes.writeTalked.mock.calls as unknown as [string, string, string, boolean, string][];
    expect([code, role, on, note]).toEqual(["ABCD", "host", true, "Try a joint account"]);
    // Only a question it matters to agree on is ever suggested.
    expect(lvlQs(slug, 0, AUD).find((q) => q.id === qid)?.matters).toBe(true);
    expect(writes.writeTalkPin).toHaveBeenCalledWith("ABCD", qid, "host", true);
  });

  it("never compares something you shared, or a Not yet", () => {
    const shared = ORDER.flatMap((x) => levelList(x, AUD).flatMap((l) => lvlQs(x, l, AUD))).find((q) => q.disclosure && q.type !== "open")!;
    const notYet = lvlQs(slug, 0, AUD).find((q) => q.type === "mc")!;
    for (const [q, a] of [[shared, 1], [notYet, "__not_yet__"]] as const) {
      cleanup();
      show({
        ...session(undefined),
        decks: { [deckOf(q.id)!]: { answers: { [q.id]: { host: a, guest: 1 } }, talks: { [q.id]: { pinned: { host: true } } } } },
      });
      expect(document.querySelector(".kbadge")!.textContent).toBe("On your list");
      if (a !== 1) expect(screen.getByText("Not yet")).toBeTruthy();
    }
  });

  it("shows one honey button at most", () => {
    const { container } = show(session({}));
    expect(container.querySelectorAll(".btn.pill, .btn.honey").length).toBeLessThanOrEqual(1);
  });
});

describe("Together", () => {
  it("is the score, front and centre, with Past conversations and Share", () => {
    render(<ResultsScreen session={session({})} role="host" code="ABCD" />);
    expect(screen.getByRole("heading", { name: "Together" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Past conversations →" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Share your card" })).toBeTruthy();
    // Talk about next and the conversation tiles live elsewhere now.
    expect(screen.queryByText("Talk about next")).toBeNull();
  });

  it("counts path steps, not conversations, when only your path has opened", () => {
    const s = session(undefined);
    const only = { [mc.id]: s.decks![slug].answers![mc.id] };
    const path = { version: 2, steps: { 0: { key: "us", mechanic: "guess", qids: [mc.id] } } };
    render(<ResultsScreen session={{ ...s, path, decks: { [slug]: { answers: only } }, pathPublished: { 0: true } } as unknown as Session} role="host" />);
    expect(document.querySelector(".bignum")!.textContent).toBe("1");
    expect(screen.getByText("step of your path so far")).toBeTruthy();
  });

  it("still counts the steps of the path you were on before", () => {
    const s = session(undefined);
    const only = { [mc.id]: s.decks![slug].answers![mc.id] };
    const before = { 5: { path: { version: 1, steps: { 0: { key: "trailhead", mechanic: "guess", qids: [mc.id] } } }, pathPublished: { 0: true } } };
    render(<ResultsScreen session={{ ...s, decks: { [slug]: { answers: only } }, pathBefore: before } as unknown as Session} role="host" />);
    expect(document.querySelector(".bignum")!.textContent).toBe("1");
    expect(screen.getByText("step of your path so far")).toBeTruthy();
  });

  it("keeps counting what you opened before the topics were regrouped", () => {
    // Opened under an old deck, so no part here is marked finished; and then a
    // first step of the new path, about something else.
    const s = session(undefined);
    const old = { [mc.id]: s.decks![slug].answers![mc.id] };
    const path = { version: 2, steps: { 0: { key: "us", mechanic: "guess", qids: ["elsewhere"] } } };
    render(<ResultsScreen session={{ ...s, path, decks: { [slug]: { answers: old } }, pathPublished: { 0: true } } as unknown as Session} role="host" />);
    expect(screen.getByText("conversation so far")).toBeTruthy();
  });

  it("Past conversations lists only what you've both opened, and opens a part to review", async () => {
    const onPart = vi.fn();
    const { container } = render(<ResultsScreen session={session({})} role="host" code="ABCD" onPart={onPart} />);
    await userEvent.click(screen.getByRole("button", { name: "Past conversations →" }));
    expect(screen.getByRole("heading", { name: "Past conversations" })).toBeTruthy();
    expect(screen.getByRole("searchbox")).toBeTruthy();
    expect(container.querySelectorAll("button.cv-circ:not(.fy)").length).toBe(1);
    const parts = container.querySelectorAll("button.cv-part");
    expect(parts.length).toBe(1);
    await userEvent.click(parts[0] as HTMLElement);
    expect(onPart).toHaveBeenCalledWith(slug, 0);
  });
});

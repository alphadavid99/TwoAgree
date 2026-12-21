import { describe, it, expect } from "vitest";
import { talkNext } from "./talkNext";
import { levelsOf, lvlQs, topicsFor } from "./leveling";
import { NOT_YET, type AnswerValue, type DeckData } from "./scoring";
import { optValue } from "./who";
import type { Aud } from "./aud";
import type { Question } from "./questions";
import type { Session } from "../types";

const REL: Aud = { stage: "relationship" };
// An opened part where the pick-one answers differ, so there is something to talk about.
const counts = (q: Question) => q.type === "mc" && !!q.matters;
const slug = topicsFor(REL).find((s) => lvlQs(s, 0, REL).filter(counts).length >= 3)!;
const mcs = lvlQs(slug, 0, REL).filter(counts);
function deck(talks: DeckData["talks"] = {}): Session["decks"] {
  const d: DeckData = { answers: {}, done: { 0: { host: true, guest: true } }, talks };
  for (const q of lvlQs(slug, 0, REL)) {
    d.answers![q.id] =
      q.type === "mc" ? { host: optValue(q, 0), guest: optValue(q, 1) } : q.type === "scale" ? { host: 3, guest: 3 } : q.type === "rank" ? { host: "0,1", guest: "0,1" } : { host: "a", guest: "b" };
  }
  return { [slug]: d };
}

describe("talk about next", () => {
  it("puts first what your partner ticked, then untouched ones, then ones you're waiting on", () => {
    const { next } = talkNext(
      deck({
        [mcs[0].id]: { pinned: { host: true }, talked: { host: true } },
        [mcs[1].id]: { pinned: { host: true } },
        [mcs[2].id]: { pinned: { guest: true }, talked: { guest: true } },
      }),
      "host",
      REL,
    );
    expect(next.map((n) => n.q.id)).toEqual([mcs[2].id, mcs[1].id, mcs[0].id]);
    expect(next.every((n) => !n.suggested)).toBe(true);
  });

  it("with nothing on the list, suggests a difference you haven't talked about", () => {
    const { next } = talkNext(deck({ [mcs[0].id]: { pinned: { host: true }, talked: { host: true, guest: true } } }), "host", REL);
    expect(next).toHaveLength(1);
    expect(next[0].suggested).toBe(true);
    expect(next[0].r.verdict).toBe("Worth a chat");
    expect(next[0].q.id).not.toBe(mcs[0].id);
  });

  // One topic, with just these answers open.
  const all = topicsFor(REL).flatMap((s) => levelsOf(s, REL).flat().map((q) => ({ s, q })));
  const opened = (s: string, answers: Record<string, [AnswerValue, AnswerValue]>): Session["decks"] => ({
    [s]: { answers: Object.fromEntries(Object.entries(answers).map(([id, [host, guest]]) => [id, { host, guest }])) },
  });

  it("never suggests a difference where agreeing doesn't matter", () => {
    const { s, q } = all.find((x) => x.q.type === "mc" && !x.q.who && !x.q.matters)!;
    expect(talkNext(opened(s, { [q.id]: [0, 1] }), "host", REL).next).toEqual([]);
  });

  it("suggests the same answer from both when that answer still deserves a talk", () => {
    const { s, q } = all.find((x) => x.q.matters && x.q.riskOpts?.length)!;
    const risk = q.riskOpts![0];
    const { next } = talkNext(opened(s, { [q.id]: [risk, risk] }), "host", REL);
    expect(next.map((n) => [n.q.id, n.suggested, n.r.flags])).toEqual([[q.id, true, ["risk"]]]);
    const fine = q.opts!.findIndex((_, i) => !q.riskOpts!.includes(i));
    expect(talkNext(opened(s, { [q.id]: [fine, fine] }), "host", REL).next).toEqual([]);
  });

  it("puts a real difference before a shared risk", () => {
    const { s, q } = all.find((x) => x.q.matters && x.q.riskOpts?.length)!;
    const diff = all.find((x) => x.s === s && x.q.id !== q.id && counts(x.q) && !x.q.who)!.q;
    const { next } = talkNext(opened(s, { [q.id]: [q.riskOpts![0], q.riskOpts![0]], [diff.id]: [0, 1] }), "host", REL);
    expect(next.map((n) => n.q.id)).toEqual([diff.id]);
  });

  // "Not yet" is neither agreement nor a gap (scoring.ts jointQuestions).
  it("never suggests a question one of you answered Not yet", () => {
    for (const type of ["mc", "scale"]) {
      const { s, q } = all.find((x) => x.q.type === type && x.q.matters && x.q.notYet && !x.q.who)!;
      expect(talkNext(opened(s, { [q.id]: [1, NOT_YET] }), "host", REL).next).toEqual([]);
    }
  });

  it("dates a talked-about question by the second tick and gathers both notes, yours first", () => {
    const { talked } = talkNext(
      deck({
        [mcs[0].id]: {
          pinned: { guest: true },
          talked: { host: true, guest: true },
          at: { host: 2000, guest: 1000 },
          note: { guest: "Theirs", host: "Mine" },
        },
        [mcs[1].id]: { talked: { host: true, guest: true }, at: { host: 5000 } },
      }),
      "host",
      REL,
    );
    expect(talked.map((x) => x.q.id)).toEqual([mcs[0].id, mcs[1].id]);
    expect(talked[0].at).toBe(2000);
    expect(talked[0].notes).toEqual(["Mine", "Theirs"]);
    // Only one tick dated: no date shown rather than a wrong one.
    expect(talked[1].at).toBeNull();
  });
});

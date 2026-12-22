import { describe, it, expect } from "vitest";
import { renderReadableExport, type ExportPayload } from "./dataexport";
import { DECKS, ORDER, RETIRED, deckOf, storeOf, type Question } from "./questions";
import { INTAKE } from "../data/path.generated";

const SLUG = "everyday-life";
// Asked in the same words at every stage and naming nobody, so the document's
// words are the bank's.
const plain = (q: Question) => !q.who && !q.stageWording && !/[{}]/.test(JSON.stringify([q.q, q.opts, q.lo, q.hi]));
const mc = DECKS[SLUG].questions.find((q) => q.type === "mc" && plain(q))!;
const scale = DECKS[SLUG].questions.find((q) => q.type === "scale" && plain(q))!;
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
// The path's old "At the table" answers, stored by step name (before Dec 2026).
const AT_TABLE = "at-table";

const payload: ExportPayload = {
  exportedAt: "2026-07-26T12:00:00.000Z",
  uid: "u1",
  profile: { name: "Sarah", bio: "Trying to be honest.", email: "s@example.com", created: 1 },
  intake: { answers: { depth: 1 } },
  consent: { at: 1, version: 1 },
  // Already narrowed by functions/src/redact.ts — one value per question, the
  // caller's own. The partner's side never reaches the client at all.
  sessions: {
    ABCD: {
      created: 1,
      yourRole: "host",
      partnerName: "Judah",
      decks: {
        [SLUG]: {
          answers: { [mc.id]: 0, [scale.id]: 4 },
          guesses: { [mc.id]: 1 },
          importance: { [scale.id]: 5 },
        },
        [AT_TABLE]: { answers: { trailhead: "A small thing." } },
      },
    },
  },
};

// One session with only these decks in it.
const withDecks = (decks: Exported["decks"], more: Partial<Exported> = {}) =>
  renderReadableExport({ ...payload, sessions: { ABCD: { ...payload.sessions!.ABCD, decks, ...more } } });
type Exported = NonNullable<ExportPayload["sessions"]>[string];
// The table under one heading.
const section = (html: string, title: string) => html.split(`<h4>${esc(title)}</h4>`)[1]?.split("</table>")[0];

describe("renderReadableExport", () => {
  const html = renderReadableExport(payload);

  it("resolves question ids to the words the person actually saw", () => {
    expect(html).toContain(esc(mc.q));
    // The stored answer is the index 0 — the document must show the option text.
    expect(html).toContain(esc(mc.opts![0]));
    expect(html).toContain("4 of 5");
  });

  it("shows the profile, the consent record and the private intake", () => {
    expect(html).toContain("Sarah");
    expect(html).toContain("Trying to be honest.");
    expect(html).toContain("s@example.com");
    const depth = INTAKE.find((q) => q.id === "depth")!;
    expect(html).toContain(esc(depth.q));
    expect(html).toContain(esc(depth.opts[1]));
    // Consent outlives erasure, so the subject has to be able to see it.
    expect(html).toMatch(/consent/i);
  });

  it("includes the subject's own guess and importance", () => {
    expect(html).toContain(esc(mc.opts![1])); // what they guessed their partner would say
    expect(html).toContain("matters 5/5");
  });

  it("carries the path's old at-the-table answers, with what they answered", () => {
    const table = section(html, "At the table");
    expect(table).toContain("A small thing.");
    // The prompt, not the step name it is stored under.
    expect(table).toContain("What’s one small thing you’d love more of in everyday life together?");
    expect(table).not.toContain("trailhead");
  });

  it("lays out answers stored under an old deck by the topic they're in now", () => {
    // Two questions once kept in the same old deck, now in different topics.
    const moved = ORDER.flatMap((s) => DECKS[s].questions).filter((q) => q.type === "mc" && plain(q) && !DECKS[storeOf(q.id)!]);
    const [one, two] = moved.flatMap((q) => {
      const r = moved.find((x) => storeOf(x.id) === storeOf(q.id) && deckOf(x.id) !== deckOf(q.id));
      return r ? [[q, r]] : [];
    })[0];
    const store = storeOf(one.id)!;
    const out = withDecks({ [store]: { answers: { [one.id]: 1, [two.id]: 0 }, guesses: { [one.id]: 0 } } });
    const first = section(out, DECKS[deckOf(one.id)!].name);
    expect(first).toContain(esc(one.q));
    expect(first).toContain(esc(one.opts![1]));
    expect(first).toContain(esc(one.opts![0])); // the guess
    expect(first).not.toContain(esc(two.q));
    const second = section(out, DECKS[deckOf(two.id)!].name);
    expect(second).toContain(esc(two.q));
    expect(second).toContain(esc(two.opts![0]));
    // The old deck's own name is nothing you ever saw.
    expect(out).not.toContain(store);
  });

  it("still shows what you said to questions no longer asked", () => {
    const old = Object.values(RETIRED);
    const oldMc = old.find((q) => q.type === "mc" && plain(q))!;
    const oldRank = old.find((q) => q.type === "rank" && plain(q))!;
    const oldScale = old.find((q) => q.type === "scale")!;
    const order = oldRank.opts!.map((_, i) => i).reverse();
    const out = withDecks({
      "finances-money": { answers: { [oldMc.id]: 1, [oldRank.id]: order.join(","), [oldScale.id]: 4 } },
    });
    const table = section(out, "Questions no longer asked");
    for (const q of [oldMc, oldRank, oldScale]) expect(table).toContain(esc(q.q));
    expect(table).toContain(esc(oldMc.opts![1]));
    expect(table).toContain(order.map((i) => esc(oldRank.opts![i])).join(" › "));
    expect(table).toContain("4 of 5");
    // Nothing retired: no such section.
    expect(html).not.toContain("Questions no longer asked");
  });

  it("never loses an answer to a question it can't find", () => {
    const out = withDecks({ "some-old-deck": { answers: { "GONE-001": "Something I said." } } });
    expect(section(out, "Questions no longer asked")).toContain("Something I said.");
  });

  it("says where the two of you are, and about children, in words", () => {
    const old = withDecks({}, { stage: "dating", children: true });
    expect(old).toContain("<dd>In a relationship</dd>");
    expect(old).toMatch(/Already have children<\/dt><dd>Yes/);
    expect(old).toMatch(/haven’t answered anything here yet/);
  });

  it("names the partner but never quotes them", () => {
    // The server strips the partner's side before it reaches the client (see
    // functions/src/redact.test.ts). This asserts the renderer adds nothing
    // back: their name is context the subject is party to, their answers are
    // not. The host answered 4 on the scale; the guest's 2 is simply absent.
    expect(html).toContain("Judah");
    expect(html).toContain("4 of 5");
    expect(html).not.toContain("2 of 5");
    expect(html).toMatch(/not part of your export/i);
  });

  it("escapes user-supplied text rather than injecting it as markup", () => {
    const nasty = renderReadableExport({
      ...payload,
      profile: { ...payload.profile, bio: '<img src=x onerror="alert(1)">' },
    });
    expect(nasty).not.toContain("<img src=x");
    expect(nasty).toContain("&lt;img src=x");
  });

  it("degrades to a valid document when the payload is empty", () => {
    const empty = renderReadableExport({});
    expect(empty).toContain("<!doctype html>");
    expect(empty).toMatch(/No profile stored/);
    expect(empty).toMatch(/No sessions/);
  });
});

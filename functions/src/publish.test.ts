import { describe, it, expect } from "vitest";
import { levelSlots, stepSlots, publishUpdates, reopenUpdates, isCheckIn, closeForOneUpdates, askedAt } from "./publish.js";
import { BANK, LEVELS } from "./questionBank.generated.js";

const slug = "everyday-life";
const [l0, l1] = LEVELS[slug];
const storeOf = (qid: string) => BANK[qid].store;

describe("levelSlots", () => {
  it("names exactly one part's questions, each where its answers are kept", () => {
    expect(levelSlots(slug, 0)!.map((s) => s.qid)).toEqual(l0);
    for (const s of levelSlots(slug, 0)!) expect(s.store).toBe(storeOf(s.qid));
  });
  it("is null for a part or topic that doesn't exist", () => {
    expect(levelSlots(slug, 99)).toBeNull();
    expect(levelSlots("no-such-deck", 0)).toBeNull();
  });
  it("covers every question in the bank exactly once", () => {
    const seen = Object.values(LEVELS).flat(2);
    expect(new Set(seen).size).toBe(seen.length);
    expect(seen.length).toBe(Object.keys(BANK).length);
  });
  it("keeps a question from before the topics under its old deck", () => {
    expect(storeOf("HOME-006")).toBe("in-the-home");
    expect(storeOf("NEW-111")).toBe("everyday-life");
  });
});

describe("stepSlots", () => {
  it("sends each question to where its answers are kept, and drops unknown ones", () => {
    expect(stepSlots({ qids: [l0[0], "NOPE-999"] })).toEqual([{ store: storeOf(l0[0]), qid: l0[0] }]);
  });
});

describe("publishUpdates", () => {
  const priv = (decks: Record<string, unknown>) => ({ decks }) as never;
  const q = l0[0];
  const store = storeOf(q);
  const at = `sessions/ABCD/decks/${store}`;
  const slots = levelSlots(slug, 0)!;

  it("copies both partners' answers, guesses and importance for the part", () => {
    const u = publishUpdates("ABCD", slots, {
      host: priv({ [store]: { answers: { [q]: 2 }, guesses: { [q]: 1 }, importance: { [q]: 5 } } }),
      guest: priv({ [store]: { answers: { [q]: "__not_yet__" } } }),
    }, undefined, "talk");
    expect(u).toEqual({
      [`${at}/answers/${q}/host`]: 2,
      [`${at}/guesses/${q}/host`]: 1,
      [`${at}/importance/${q}/host`]: 5,
      [`${at}/answers/${q}/guest`]: "__not_yet__",
    });
  });

  it("opens where each expected to be put, and it stands once open", () => {
    const u = publishUpdates("ABCD", slots, {
      host: priv({ [store]: { answers: { [q]: 2 }, expects: { [q]: 4 } } }),
      guest: priv({ [store]: { answers: { [q]: 3 }, expects: { [q]: 1 } } }),
    }, { [store]: { expects: { [q]: { guest: 5 } } } } as never, "talk");
    expect(u[`${at}/expects/${q}/host`]).toBe(4);
    expect(u).not.toHaveProperty([`${at}/expects/${q}/guest`]);
  });

  it("never copies answers from another part", () => {
    const o = l1[0];
    const u = publishUpdates("ABCD", slots, {
      host: priv({ [storeOf(o)]: { answers: { [o]: 3 } } }),
      guest: priv({ [storeOf(o)]: { answers: { [o]: 4 } } }),
    }, undefined, "talk");
    expect(u).toEqual({});
  });

  it("leaves an answer private when the other one passed, and says nothing about it", () => {
    const u = publishUpdates("ABCD", slots, {
      host: priv({ [store]: { answers: { [q]: 3 }, guesses: { [q]: 1 } } }),
      guest: priv({}),
    }, undefined, "talk");
    expect(u).toEqual({});
  });

  it("skips missing spaces and never writes null or object leaves", () => {
    const u = publishUpdates("ABCD", slots, {
      host: null,
      guest: priv({ [store]: { answers: { [q]: { nested: 1 } }, guesses: { [q]: null } } }),
    }, undefined, "talk");
    expect(u).toEqual({});
  });

  describe("a question already open from the path", () => {
    const shared = { [store]: { answers: { [q]: { host: 2, guest: 4 } }, guesses: { [q]: { host: 4 } } } };
    it("writes nothing when both kept their answers", () => {
      const u = publishUpdates("ABCD", slots, {
        host: priv({ [store]: { answers: { [q]: 2 }, guesses: { [q]: 1 } } }),
        guest: priv({ [store]: { answers: { [q]: 4 } } }),
      }, shared, "talk");
      expect(u).toEqual({});
    }, undefined, "talk");
    it("opens a changed answer and marks it changed", () => {
      const u = publishUpdates("ABCD", slots, {
        host: priv({ [store]: { answers: { [q]: 5 } } }),
        guest: priv({ [store]: { answers: { [q]: 4 } } }),
      }, shared, "talk");
      expect(u).toEqual({ [`${at}/answers/${q}/host`]: 5, [`${at}/changed/${q}/host`]: true });
    }, undefined, "talk");
    it("takes back a rating you took off when you answered again", () => {
      const rated = { [store]: { ...shared[store], importance: { [q]: { host: 5, guest: 3 } } } };
      const u = publishUpdates("ABCD", slots, {
        host: priv({ [store]: { answers: { [q]: 5 }, via: { [q]: "both" } } }),
        // Passed the second time: nothing here is theirs, so nothing changes.
        guest: priv({}),
      }, rated, "talk");
      expect(u).toEqual({
        [`${at}/answers/${q}/host`]: 5,
        [`${at}/changed/${q}/host`]: true,
        [`${at}/importance/${q}/host`]: null,
      });
    });
  });

  describe("an answer given somewhere else", () => {
    const here = { answers: { [q]: 4 }, via: { [q]: "talk" } };
    it("waits for the place it was given in", () => {
      // The host passed on it in this conversation, then answered it in a step
      // of their path that isn't finished.
      const spaces = { host: priv({ [store]: { answers: { [q]: 2 }, via: { [q]: "path" } } }), guest: priv({ [store]: here }) };
      expect(publishUpdates("ABCD", slots, spaces, undefined, "talk")).toEqual({});
      expect(publishUpdates("ABCD", slots, spaces, undefined, "path")).toEqual({});
    });
    it("opens where both of you met it", () => {
      const spaces = { host: priv({ [store]: { answers: { [q]: 2 }, via: { [q]: "both" } } }), guest: priv({ [store]: here }) };
      expect(publishUpdates("ABCD", slots, spaces, undefined, "talk")).toEqual({
        [`${at}/answers/${q}/host`]: 2,
        [`${at}/answers/${q}/guest`]: 4,
      });
      expect(publishUpdates("ABCD", slots, spaces, undefined, "path")).toEqual({});
    });
    it("holds back a change made there, leaving what's open alone", () => {
      const spaces = { host: priv({ [store]: { answers: { [q]: 1 }, via: { [q]: "path" } } }), guest: priv({ [store]: here }) };
      const shared = { [store]: { answers: { [q]: { host: 2, guest: 4 } } } };
      expect(publishUpdates("ABCD", slots, spaces, shared, "talk")).toEqual({});
    });
  });

  it("an answer an older version shared on its own stands only if it was kept", () => {
    const shared = { [store]: { answers: { [q]: { host: 2 } } } };
    const guest = priv({ [store]: { answers: { [q]: 4 }, via: { [q]: "path" } } });
    expect(publishUpdates("ABCD", slots, { host: priv({}), guest }, shared, "path")).toEqual({});
    const kept = priv({ [store]: { via: { [q]: "path" } } });
    expect(publishUpdates("ABCD", slots, { host: kept, guest }, shared, "path")).toEqual({
      [`${at}/answers/${q}/guest`]: 4,
    });
  });
});

describe("when one of you deletes their account", () => {
  it("closes everything for the one who stays, and keeps their answers", () => {
    const q = l0[0];
    const store = storeOf(q);
    const at = `sessions/ABCD/decks/${store}`;
    const shared = {
      [store]: { answers: { [q]: { host: 2, guest: 4 } }, importance: { [q]: { host: 5 } }, changed: { [q]: { host: true } }, guesses: { [q]: { host: 0, guest: 1 } }, talks: { [q]: { note: { host: "n" } } }, published: { 0: true } },
    } as never;
    const own = { decks: { [store]: { answers: { [q]: 3 }, guesses: { [q]: 1 } }, other: { guesses: { x: 1 } } } } as never;
    const u = closeForOneUpdates("ABCD", "host", "u1", shared, own, 9);
    // Their newer private answer wins, and it has no rating: neither comes back.
    expect(u[`private/u1/ABCD/decks/${store}/answers/${q}`]).toBeUndefined();
    expect(u[`private/u1/ABCD/decks/${store}/importance/${q}`]).toBeUndefined();
    // Without one, what was open moves back, except the guess at the leaver's answer.
    const back = closeForOneUpdates("ABCD", "host", "u1", shared, null, 9);
    expect(back[`private/u1/ABCD/decks/${store}/answers/${q}`]).toBe(2);
    expect(back[`private/u1/ABCD/decks/${store}/importance/${q}`]).toBe(5);
    expect(back).not.toHaveProperty([`private/u1/ABCD/decks/${store}/guesses/${q}`]);
    for (const slug of [store, "other"]) expect(u[`private/u1/ABCD/decks/${slug}/guesses`]).toBeNull();
    // Kept for them, out of the session and out of any later reveal.
    expect(u[`private/u1/ABCD/before/9/${store}/guesses/${q}`]).toBe(0);
    expect(u["private/u1/ABCD/before/9/other/guesses/x"]).toBe(1);
    expect(u[`private/u1/ABCD/before/9/${store}/talks/${q}/note`]).toBe("n");
    expect(u["sessions/ABCD/invites"]).toBeNull();
    for (const k of [`guesses/${q}/host`, `talks/${q}/note/host`, `answers/${q}/host`, `importance/${q}/host`, `changed/${q}/host`, "published", "publishedAt", "pick"])
      expect(u[`${at}/${k}`]).toBeNull();
    expect(u["sessions/ABCD/pathPublished"]).toBeNull();
    expect(Object.keys(u).some((k) => k.endsWith("/guest"))).toBe(false);
  });
});

describe("answering a check-in part again", () => {
  it("is only for Life right now", () => {
    for (const [s, parts] of Object.entries(LEVELS))
      parts.forEach((_, i) => expect(isCheckIn(s, i)).toBe(s === "right-now"));
    expect(isCheckIn("right-now", 99)).toBe(false);
  });
  it("closes the part, asks each of you again, and removes no answer", () => {
    const u = reopenUpdates("ABCD", "right-now", 0, ["u1", "u2"]);
    expect(u["sessions/ABCD/decks/right-now/done/0"]).toBeNull();
    expect(u["sessions/ABCD/decks/right-now/published/0"]).toBeNull();
    const first = LEVELS["right-now"][0][0];
    expect(u[`private/u1/ABCD/decks/${storeOf(first)}/via/${first}`]).toBeNull();
    expect(Object.keys(u).some((k) => k.includes("/answers/"))).toBe(false);
  });
});

describe("questions for other stages", () => {
  it("never open with a part that didn't ask them", () => {
    // Held in a part a married couple are asked, but not of them.
    const [slug, l, qid] = Object.entries(LEVELS).flatMap(([sl, ls]) => ls.flatMap((ids, i) => ids.map((q) => [sl, i, q] as const)))
      .find(([sl, i, q]) => BANK[q].stages && !BANK[q].stages!.includes("married") && askedAt(levelSlots(sl, i)!, "married").length > 0)!;
    const all = levelSlots(slug, l)!;
    expect(all.map((x) => x.qid)).toContain(qid);
    const asked = askedAt(all, "married");
    expect(asked.map((x) => x.qid)).not.toContain(qid);
    // Both answered it long ago, privately: it stays that way.
    const old = { decks: { [BANK[qid].store]: { answers: { [qid]: 1 } } } };
    expect(publishUpdates("ABCD", asked, { host: old, guest: old }, undefined, "talk")).toEqual({});
  });
});

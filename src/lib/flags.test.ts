import { describe, it, expect } from "vitest";
import { overall, scoreQ, type DeckData } from "./scoring";
import { optValue } from "./who";
import { collectFlagRows, groupFlagRows } from "./flags";
import { DECKS, ORDER, type Question } from "./questions";

const mc = (id = "M"): Question => ({
  id,
  q: "",
  type: "mc",
  depth: 3,
  opts: ["a", "b"],
  guessable: true,
  matters: true,
});
const scale = (id = "S"): Question => ({ id, q: "", type: "scale", depth: 3, matters: true });

describe("blindSpot flag (§4a)", () => {
  it("fires on a Worth-a-chat difference the partner guessed wrong", () => {
    // host 0, guest 1 → Worth a chat. host guessed guest=0 (wrong).
    const d: DeckData = {
      answers: { M: { host: 0, guest: 1 } },
      guesses: { M: { host: 0 } },
    };
    const r = scoreQ(mc(), d, "host");
    expect(r.verdict).toBe("Worth a chat");
    expect(r.flags).toContain("blindSpot");
  });

  it("does NOT fire when the guess was right", () => {
    const d: DeckData = {
      answers: { M: { host: 0, guest: 1 } },
      guesses: { M: { host: 1 } }, // host correctly guessed guest=1
    };
    expect(scoreQ(mc(), d, "host").flags).not.toContain("blindSpot");
  });

  it("excludes Close", () => {
    // scale 3 vs 4 → Close, even with a wrong guess
    const d: DeckData = {
      answers: { S: { host: 3, guest: 4 } },
      guesses: { S: { host: 1 } },
    };
    const r = scoreQ({ ...scale(), guessable: true }, d, "host");
    expect(r.verdict).toBe("Close");
    expect(r.flags).not.toContain("blindSpot");
  });

  it("excludes Complementary", () => {
    const par: Question = { id: "X-001", q: "", type: "scale", depth: 3, guessable: true, matters: true, complement: true };
    const d: DeckData = {
      answers: { "X-001": { host: 1, guest: 5 } },
      guesses: { "X-001": { host: 5 } }, // wrong
    };
    const r = scoreQ(par, d, "host");
    expect(r.verdict).toBe("Complementary");
    expect(r.flags).not.toContain("blindSpot");
  });

  it("excludes a question it doesn't matter to agree on: just a wrong guess", () => {
    const d: DeckData = {
      answers: { M: { host: 0, guest: 1 } },
      guesses: { M: { host: 0, guest: 1 } }, // both wrong
    };
    const r = scoreQ({ ...mc(), matters: undefined }, d, "host");
    expect(r.guessRight).toBe(false);
    expect(r.flags).toEqual([]);
  });

  it("holds a guess against a changed answer as it stands now, right or wrong", () => {
    const at = (guess: number): DeckData => ({
      answers: { M: { host: 0, guest: 1 } },
      guesses: { M: { host: guess } },
      changed: { M: { guest: true } },
    });
    expect(scoreQ(mc(), at(1), "host")).toMatchObject({ guessed: true, guessRight: true, flags: [] });
    expect(scoreQ(mc(), at(0), "host")).toMatchObject({ guessed: true, guessRight: false, flags: ["blindSpot"] });
    // The same from the side of the one who changed it.
    expect(scoreQ(mc(), at(1), "guest").theyGuessRight).toBe(true);
  });

  it("excludes open and rank", () => {
    const open: Question = { id: "O", q: "", type: "open", depth: 1 };
    const rank: Question = { id: "R", q: "", type: "rank", depth: 3, matters: true, opts: ["a", "b", "c"] };
    expect(scoreQ(open, { answers: { O: { host: "x", guest: "y" } } }, "host").flags).toEqual([]);
    const rd: DeckData = { answers: { R: { host: "0,1,2", guest: "2,1,0" } } };
    expect(scoreQ(rank, rd, "host").flags).not.toContain("blindSpot");
  });
});

describe("unevenStakes flag (§4b)", () => {
  it("fires on a gap ≥ 3, independent of the verdict (even Agreed)", () => {
    const d: DeckData = {
      answers: { M: { host: 0, guest: 0 } }, // Agreed
      importance: { M: { host: 5, guest: 1 } },
    };
    const r = scoreQ(mc(), d, "host");
    expect(r.verdict).toBe("Agreed");
    expect(r.flags).toContain("unevenStakes");
  });

  it("does not fire on a gap < 3", () => {
    const d: DeckData = {
      answers: { M: { host: 0, guest: 0 } },
      importance: { M: { host: 4, guest: 2 } }, // gap 2
    };
    expect(scoreQ(mc(), d, "host").flags).not.toContain("unevenStakes");
  });

  it("does not fire when only one partner rated importance", () => {
    const d: DeckData = {
      answers: { M: { host: 0, guest: 0 } },
      importance: { M: { host: 5 } },
    };
    expect(scoreQ(mc(), d, "host").flags).not.toContain("unevenStakes");
  });
});

describe("risk flag: the same answer, and still worth a talk", () => {
  const q: Question = { ...mc("Q"), opts: ["a", "b", "c", "d"], riskOpts: [0, 3] };
  const both = (host: number, guest: number): DeckData => ({ answers: { Q: { host, guest } } });

  it("fires when you both chose a risky option, seen from either side", () => {
    for (const v of [0, 3]) {
      expect(scoreQ(q, both(v, v), "host").flags).toEqual(["risk"]);
      expect(scoreQ(q, both(v, v), "guest").flags).toEqual(["risk"]);
    }
  });

  it("changes neither the verdict nor the score: you did agree", () => {
    const r = scoreQ(q, both(3, 3), "host");
    expect(r.verdict).toBe("Agreed");
    expect(r.score).toBe(1);
    expect(overall([q], both(3, 3), "host")).toBe(100);
  });

  it("does not fire on a safe answer you share, or when only one chose the risky one", () => {
    expect(scoreQ(q, both(1, 1), "host").flags).toEqual([]);
    expect(scoreQ(q, both(3, 1), "host").flags).not.toContain("risk");
    expect(scoreQ(q, both(0, 3), "host").flags).not.toContain("risk"); // both risky, not the same
  });

  it("never fires on a question with no risky options", () => {
    expect(scoreQ(mc(), { answers: { M: { host: 0, guest: 0 } } }, "host").flags).toEqual([]);
  });

  it("fires on every risky option in the bank", () => {
    const risky = ORDER.flatMap((s) => DECKS[s].questions).filter((x) => x.riskOpts);
    expect(risky.length).toBeGreaterThan(0);
    for (const x of risky) {
      for (const i of x.riskOpts!) {
        expect(x.opts?.[i], `${x.id} option ${i}`).toBeTruthy();
        const v = optValue(x, i);
        expect(scoreQ(x, { answers: { [x.id]: { host: v, guest: v } } }, "host").flags, x.id).toContain("risk");
      }
    }
  });
});

describe("collectFlagRows ordering (§5b)", () => {
  it("orders mutual blindSpot, then one-sided, then unevenStakes", () => {
    const oneSided = { ...mc("A") };
    const mutual = { ...mc("B") };
    const stakes = { ...mc("C") };
    const d: DeckData = {
      answers: {
        A: { host: 0, guest: 1 }, // Worth a chat
        B: { host: 0, guest: 1 }, // Worth a chat
        C: { host: 0, guest: 0 }, // Agreed
      },
      guesses: {
        A: { host: 0 }, // host wrong only → one-sided
        B: { host: 0, guest: 1 }, // both wrong → mutual
      },
      importance: { C: { host: 5, guest: 1 } }, // uneven
    };
    const rows = collectFlagRows([oneSided, mutual, stakes], d, "host");
    expect(rows.map((r) => `${r.flag}:${r.q.id}:${r.mutual}`)).toEqual([
      "blindSpot:B:true",
      "blindSpot:A:false",
      "unevenStakes:C:false",
    ]);
  });

  it("a question with both flags appears once per group", () => {
    const both = { ...mc("A") };
    const d: DeckData = {
      answers: { A: { host: 0, guest: 1 } }, // Worth a chat
      guesses: { A: { host: 0 } }, // wrong → blindSpot
      importance: { A: { host: 5, guest: 1 } }, // uneven
    };
    const rows = collectFlagRows([both], d, "host");
    const grouped = groupFlagRows(rows);
    expect(grouped.blindSpot).toHaveLength(1);
    expect(grouped.unevenStakes).toHaveLength(1);
  });
});

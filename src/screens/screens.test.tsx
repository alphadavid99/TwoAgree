// @vitest-environment jsdom
//
// Smoke tests: every screen renders, and the handful of things that would be
// embarrassing to ship broken are asserted.
//
// Why these exist: 108 tests covered pure logic and not one rendered a screen,
// so during the UX build a CSS edit inverted the Core headline's size hierarchy
// and another collapsed Home's stat tiles — both caught only because a human
// looked at a screenshot. These are not a replacement for looking; they are the
// floor beneath it.
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import type { User } from "firebase/auth";
import { levelList, lvlQs, nLevels, partName, topicsFor } from "../lib/leveling";
import { readyReveals } from "../lib/progress";
import { mergePrivate } from "../lib/privacy";
import { MIN_BASIS, agreeBasis, type DeckData, type Role } from "../lib/scoring";
import { optValue } from "../lib/who";
import type { Question } from "../lib/questions";
import type { Aud } from "../lib/aud";
import type { Session, Stage } from "../types";
import HomeScreen from "./HomeScreen";
import DecksScreen from "./DecksScreen";
import PartPicker from "./PartPicker";
import userEvent from "@testing-library/user-event";
import { TabHeader } from "../components/TabHeader";
import ResultsScreen from "./ResultsScreen";
import PlayScreen from "./PlayScreen";
import SessionApp from "./SessionApp";

// The DOM is the subject here, not Firebase. src/firebase.ts calls getAuth()
// at module load, which throws `auth/invalid-api-key` wherever VITE_FIREBASE_*
// isn't set — true in CI, and not true on a machine with a .env.local, which
// is exactly how this passed locally and failed on the first CI run. Mocked so
// these tests never depend on any environment at all.
vi.mock("../firebase", () => ({
  app: {},
  auth: { currentUser: null },
  db: {},
  googleProvider: {},
}));
vi.mock("../lib/functions", () => ({
  createInvite: vi.fn(),
  exportMyData: vi.fn(),
  deleteMyAccount: vi.fn(),
  joinByCode: vi.fn(),
  redeemInvite: vi.fn(),
  generatePath: vi.fn(async () => ({})),
  publishPart: vi.fn(),
}));
// The Path looks up whether you've met it before.
vi.mock("firebase/database", async (real) => ({
  ...(await real<typeof import("firebase/database")>()),
  ref: vi.fn(),
  get: vi.fn(async () => ({ val: () => null })),
}));
const writes = vi.hoisted(() => ({ writeStage: vi.fn(), askAgain: vi.fn() }));
vi.mock("../lib/session", async (real) => ({ ...(await real<typeof import("../lib/session")>()), ...writes }));
// SessionApp's two live reads, handed over as plain data. The Path flag is on,
// as in production: SessionApp reads it once, as it loads.
const live = vi.hoisted(() => {
  vi.stubEnv("VITE_PATH_ENABLED", "true");
  return { session: null as unknown };
});
vi.mock("../hooks/useSession", () => ({
  useSession: () => ({ session: live.session, role: "host", loading: false, denied: false }),
}));
vi.mock("../hooks/useProfile", () => ({
  useProfile: () => ({ profile: null, loading: false, saveProfile: vi.fn() }),
}));

// Unmount after every test: a screen left mounted keeps its timers, which then
// fire after this file's jsdom is torn down ("window is not defined" under a
// loaded parallel run).
afterEach(cleanup);
beforeEach(() => {
  localStorage.clear();
  writes.writeStage.mockReset().mockResolvedValue(undefined);
  writes.askAgain.mockReset().mockResolvedValue(true);
});

const noop = () => {};

// The screens' default couple (lib/audContext.ts): in a relationship.
const AUD: Aud = { stage: "relationship" };
const TOPICS = topicsFor(AUD);

/** The first part, across the topics, that `pred` holds for. */
function partWhere(pred: (qs: Question[], slug: string, level: number) => boolean) {
  for (const slug of TOPICS)
    for (const level of levelList(slug, AUD)) if (pred(lvlQs(slug, level, AUD), slug, level)) return { slug, level };
  throw new Error("no such part in the bank");
}

const slugA = TOPICS.find((s) => nLevels(s, AUD) >= 2)!;
const counts = (qs: Question[]) => qs.filter((q) => q.matters && q.type !== "open").length;

/** Both of them have answered and opened these parts of `slug`. */
function revealed(slug: string, parts = [0]): DeckData {
  const deck: DeckData = { answers: {}, guesses: {}, done: {} };
  for (const l of parts) {
    lvlQs(slug, l, AUD).forEach((q, i) => {
      const order = q.opts?.map((_, k) => k).join(",") ?? "";
      const [host, guest] =
        q.type === "scale"
          ? [3, i % 2 ? 3 : 5]
          : q.type === "rank"
            ? [order, order]
            : q.type === "open"
              ? ["Mine", "Theirs"]
              : [optValue(q, 0), optValue(q, i % 2 ? 0 : 1)];
      deck.answers![q.id] = { host, guest };
    });
    deck.done![l] = { host: true, guest: true };
  }
  return deck;
}

const session = {
  created: 0,
  members: { host: { name: "Sarah", uid: "u1" }, guest: { name: "Judah", uid: "u2" } },
  decks: { [slugA]: revealed(slugA) },
} as unknown as Session;

const empty = {
  created: 0,
  members: { host: { name: "Sarah", uid: "u1" }, guest: { name: "Judah", uid: "u2" } },
  decks: {},
} as unknown as Session;

describe("HomeScreen", () => {
  it("is just the cards, the conversation you're in among them, nothing under them", () => {
    const { container } = render(
      <HomeScreen
        code="ABCD"
        session={session}
        role="host"
        slug={slugA}
        onPlay={noop}
        onBrowse={noop}
        onTogether={noop}
      />,
    );
    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
    // One card on top, the others waiting (inert) in the deck.
    expect(container.querySelector(".hs-card.top .hkind")).toBeTruthy();
    expect(container.querySelectorAll(".hs-card .hhero").length).toBeGreaterThan(0);
    // A conversation's card carries its ring of parts, and no score: Home is
    // about what you've explored together (the numbers live on Together).
    expect(container.querySelector(".hcirc .pring")).toBeTruthy();
    expect(container.textContent).not.toMatch(/\d+\s?% agree/);
    // The old rows under the cards are gone.
    expect(screen.queryByText("Between the two of you")).toBeNull();
  });

  it("has one honey button: the next step (item 10)", () => {
    const { container } = render(
      <HomeScreen code="ABCD" session={session} role="host" slug={slugA} onPlay={noop} onBrowse={noop} onTogether={noop} onPath={noop} />,
    );
    // The next card waits underneath, hidden and out of reach (inert).
    const reachable = [...container.querySelectorAll(".btn.pill, .btn.honey")].filter((b) => !b.closest("[inert]"));
    expect(reachable.length).toBe(1);
  });

  it("shows the code to share while the partner hasn't joined", () => {
    const solo = { ...empty, members: { host: { name: "Sarah", uid: "u1" } } } as Session;
    render(
      <HomeScreen
        code="WXYZ"
        session={solo}
        role="host"
        slug={slugA}
        onPlay={noop}
        onBrowse={noop}
        onTogether={noop}
      />,
    );
    expect(screen.getByRole("button", { name: /WXYZ/ }).textContent).toBe("WXYZ");
  });

  it("loads with a deck in the session that is no longer a topic", () => {
    // Old couples still hold decks from before the topics, and the old Path's
    // at-the-table deck. readyReveals once crashed SessionApp on such a deck;
    // Home and its reveal list must just skip them, merged or not.
    const gone = {
      "at-table": { answers: { table: { host: "Something honest.", guest: "Mine too." } } },
      "in-the-home": { answers: { "HOME-GONE": { host: 0, guest: 1 } }, done: { 0: { host: true, guest: true } }, published: { 0: true } },
    };
    const withOld = { ...session, decks: { ...session.decks, ...gone } } as unknown as Session;
    const merged = mergePrivate(withOld, null, "host")!;
    expect(Object.keys(merged.decks!)).not.toContain("in-the-home");
    const pending = readyReveals(withOld.decks, "host", AUD);
    expect(pending).toEqual([{ slug: slugA, level: 0 }]);
    render(
      <HomeScreen
        code="ABCD"
        session={withOld}
        role="host"
        slug={slugA}
        pending={pending}
        onOpenReveal={noop}
        onPlay={noop}
        onBrowse={noop}
        onTogether={noop}
      />,
    );
    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
  });

  it("omits the Path card when the Path is behind its flag", () => {
    render(
      <HomeScreen
        code="ABCD"
        session={session}
        role="host"
        slug={slugA}
        onPlay={noop}
        onBrowse={noop}
        onTogether={noop}
      />,
    );
    expect(screen.queryByText(/CONTINUE THE PATH/i)).toBeNull();
  });
});

describe("DecksScreen", () => {
  it("shows every conversation as a real button, and the chosen one's parts as buttons too", () => {
    const { container } = render(
      <DecksScreen session={session} role="host" onPlay={noop} />,
    );
    // Click-divs once left a keyboard user unable to open one at all.
    expect(container.querySelectorAll("button.cv-circ").length).toBe(TOPICS.length);
    expect(container.querySelectorAll("button.cv-circ[aria-pressed='true']").length).toBe(1);
    expect(container.querySelectorAll("button.cv-part").length).toBeGreaterThan(0);
  });

  it("opens a part straight away from its row", async () => {
    const onPart = vi.fn();
    render(<DecksScreen session={empty} role="host" onPlay={noop} onPart={onPart} current={slugA} />);
    await userEvent.click(screen.getByRole("button", { name: new RegExp(partName(slugA, 0)) }));
    expect(onPart).toHaveBeenCalledWith(slugA, 0);
  });

  it("talks in parts, never question counts (item 11)", () => {
    const { container } = render(<DecksScreen session={empty} role="host" onPlay={noop} />);
    expect(container.textContent).not.toMatch(/\d+ questions/);
    expect(container.textContent).toMatch(/\d+ parts?/);
  });

  it("opens on where you left off, and search narrows the circles", async () => {
    const partialSlug = slugA;
    const partial: DeckData = { answers: { [lvlQs(partialSlug, 0, AUD)[0].id]: { host: 0 } } };
    const s = { ...session, decks: { [partialSlug]: partial } } as unknown as Session;
    const { container } = render(<DecksScreen session={s} role="host" onPlay={noop} current={partialSlug} />);
    expect(container.querySelector(`button.cv-circ[data-slug="${partialSlug}"]`)?.getAttribute("aria-pressed")).toBe("true");
    await userEvent.click(screen.getByRole("button", { name: "Search conversations" }));
    await userEvent.type(screen.getByRole("searchbox"), "  MONEY ");
    expect(container.querySelectorAll("button.cv-circ").length).toBe(1);
  });

  it("scores an opened part only when enough of it counts towards agreeing", () => {
    const rowOf = (at: { slug: string; level: number }) => {
      const s = { ...session, decks: { [at.slug]: revealed(at.slug, [at.level]) } } as unknown as Session;
      const { container, unmount } = render(<DecksScreen session={s} role="host" onPlay={noop} current={at.slug} />);
      const row = [...container.querySelectorAll("button.cv-part")].find((b) => b.textContent?.includes(partName(at.slug, at.level)))!;
      const text = row.textContent!;
      unmount();
      return text;
    };
    expect(rowOf(partWhere((qs) => counts(qs) >= MIN_BASIS))).toMatch(/Opened together · \d+% agree/);
    const few = rowOf(partWhere((qs) => counts(qs) < MIN_BASIS));
    expect(few).toMatch(/Opened together/);
    expect(few).not.toMatch(/%/);
  });

  // Life right now is about today, so a part of it can be answered again three
  // months after it opened. Only offered, never a reminder.
  describe("Answer again", () => {
    const DAY = 24 * 60 * 60 * 1000;
    const checkIn = partWhere((qs) => qs.every((q) => q.checkIn));
    const other = partWhere((qs) => !qs.some((q) => q.checkIn));
    const openedAgo = (at: { slug: string; level: number }, days: number, o: Partial<DeckData> = {}) => {
      const deck: DeckData = { ...revealed(at.slug, [at.level]), publishedAt: { [at.level]: Date.now() - days * DAY }, ...o };
      return render(
        <DecksScreen session={{ ...session, stage: "relationship", decks: { [at.slug]: deck } } as Session} code="ABCD" role="host" onPlay={noop} current={at.slug} />,
      );
    };
    const offer = () => screen.queryByRole("button", { name: /^Answer .* again/ });

    it("is offered for a check-in part opened 90 days ago or more, and asks the server", async () => {
      openedAgo(checkIn, 91);
      expect(offer()!.textContent).toContain(partName(checkIn.slug, checkIn.level));
      await userEvent.click(offer()!);
      expect(writes.askAgain).toHaveBeenCalledExactlyOnceWith("ABCD", checkIn.slug, checkIn.level);
    });

    it("isn't offered sooner, for any other part, or for one only you've finished", () => {
      openedAgo(checkIn, 89);
      expect(offer()).toBeNull();
      cleanup();
      openedAgo(other, 400);
      expect(offer()).toBeNull();
      cleanup();
      openedAgo(checkIn, 400, { done: { [checkIn.level]: { host: true } } });
      expect(offer()).toBeNull();
    });

    it("says so when it didn't work", async () => {
      writes.askAgain.mockRejectedValueOnce(new Error("offline"));
      openedAgo(checkIn, 91);
      await userEvent.click(offer()!);
      expect(await screen.findByText(/That didn’t work/)).toBeTruthy();
    });
  });
});

describe("PartPicker", () => {
  it("names every part and shows both of you on each", () => {
    const { container } = render(
      <PartPicker slug={slugA} deck={revealed(slugA)} role="host" myName="Sarah" partnerName="Judah" onSelect={noop} onExit={noop} />,
    );
    for (let i = 0; i < nLevels(slugA, AUD); i++) expect(screen.getByText(partName(slugA, i))).toBeTruthy();
    expect(container.textContent).not.toMatch(/Part \d/);
    expect(container.querySelectorAll(".pp-row .pp-avs").length).toBe(nLevels(slugA, AUD));
    expect(screen.getByText(/Opened together/)).toBeTruthy();
  });
});

describe("ResultsScreen", () => {
  it("previews the promise on day zero instead of empty machinery", () => {
    render(<ResultsScreen session={empty} role="host" code="ABCD" onOpen={noop} />);
    expect(screen.getByText(/This is where Sarah and Judah meet/)).toBeTruthy();
    expect(screen.getByText(/Start your first conversation/)).toBeTruthy();
    // No rings reading "—%".
    expect(screen.queryByText("Known")).toBeNull();
  });

  it("switches to the real scoreboard once something is revealed", () => {
    const at = partWhere((qs) => counts(qs) >= MIN_BASIS);
    const deck = revealed(at.slug, [at.level]);
    const s = { ...session, decks: { [at.slug]: deck } } as unknown as Session;
    const { container } = render(<ResultsScreen session={s} role="host" code="ABCD" onOpen={noop} />);
    expect(screen.getByRole("heading", { name: "Together" })).toBeTruthy();
    expect(screen.getByRole("heading", { level: 1 })).toBeTruthy();
    expect(container.querySelector(".bignum")?.textContent).toMatch(/^\d+%$/);
    // The count behind it is only the questions where agreeing matters.
    const n = agreeBasis(lvlQs(at.slug, at.level, AUD), deck);
    expect(container.textContent).toContain(`Based on ${n} questions where it matters`);
    expect(screen.getByText(/agree on$/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Past conversations →" })).toBeTruthy();
  });
});

describe("PlayScreen", () => {
  it("renders answer options as buttons a keyboard can reach", () => {
    const at = partWhere((qs) => qs[0].type === "mc");
    const { container } = render(
      <PlayScreen
        code="ABCD"
        slug={at.slug}
        level={at.level}
        role="host"
        deck={undefined}
        partnerName="Judah"
        onFinish={noop}
        onExit={noop}
      />,
    );
    const opts = container.querySelectorAll("button.opt, button.orb");
    expect(opts.length).toBe(lvlQs(at.slug, at.level, AUD)[0].opts!.length);
    opts.forEach((o) => expect(o.getAttribute("aria-pressed")).toBe("false"));
  });

  it("keeps the CTA disabled until something is chosen", () => {
    const { container } = render(
      <PlayScreen
        code="ABCD"
        slug={slugA}
        level={0}
        role="host"
        deck={undefined}
        partnerName="Judah"
        onFinish={noop}
        onExit={noop}
      />,
    );
    const cta = container.querySelector("button.btn:not(.ghost)") as HTMLButtonElement;
    expect(cta.disabled).toBe(true);
  });
});

describe("which-of-you questions show names, in the same order for both", () => {
  const names = { host: "Sarah Placeholder", guest: "Judah Placeholder" };
  const isWho = (q: Question) => !!q.who && q.opts![0].includes("{A}") && q.opts![1].includes("{B}");
  const at = partWhere((qs) => qs.some(isWho));
  const qs = lvlQs(at.slug, at.level, AUD);
  const i = qs.findIndex(isWho);
  // Everything before it is answered, so the part opens on it.
  const before: DeckData = { answers: Object.fromEntries(qs.slice(0, i).map((q) => [q.id, { host: 0, guest: 0 }])) };
  const optionsFor = (role: Role) => {
    const { container, unmount } = render(
      <PlayScreen
        code="ABCD"
        slug={at.slug}
        level={at.level}
        role={role}
        deck={before}
        partnerName={role === "host" ? "Judah" : "Sarah"}
        names={names}
        onFinish={noop}
        onExit={noop}
      />,
    );
    const texts = [...container.querySelectorAll("button.opt")].map((b) => b.textContent?.trim());
    unmount();
    return texts;
  };
  it("lists Sarah then Judah on both phones, never Him / Her", () => {
    const host = optionsFor("host");
    const guest = optionsFor("guest");
    const [a, b] = qs[i].opts!;
    expect(host.slice(0, 2)).toEqual([a.replace("{A}", "Sarah"), b.replace("{B}", "Judah")]);
    expect(guest).toEqual(host);
    expect(host.join(" ")).not.toMatch(/\b(him|her)\b/i);
  });
});

describe("TabHeader", () => {
  it("shows the two of you, the screen's own button spot, and the bell last", () => {
    const { container } = render(
      <TabHeader role="host" myName="Sarah" partnerName="Judah" joined slotRef={noop} bell={<button type="button">For you</button>} />,
    );
    expect(screen.getByText("Sarah & Judah")).toBeTruthy();
    const acts = container.querySelector(".tabhdr-acts");
    expect(acts?.lastElementChild?.textContent).toBe("For you");
  });
});

describe("SessionApp", () => {
  const user = { uid: "u1", isAnonymous: false } as unknown as User;
  const app = (s: Session) => {
    live.session = s;
    return <SessionApp code="ABCD" user={user} onLeave={noop} />;
  };
  const at = (stage?: Stage, decks: Session["decks"] = {}): Session => ({ ...empty, stage, decks });
  const tab = (name: string) => screen.queryByRole("button", { name });

  it("gives friends no Path tab; every other stage has one", () => {
    render(app(at("friends")));
    expect(tab("Talk")).toBeTruthy();
    expect(tab("Path")).toBeNull();
    for (const stage of ["relationship", "engaged", "married"] as const) {
      cleanup();
      render(app(at(stage)));
      expect(tab("Path"), stage).toBeTruthy();
    }
  });

  // From before the stage was asked: it decides the questions, so it's asked
  // where they start talking and on the Path, and kept on the session.
  const ASK = "Where are the two of you?";
  it.each(["Talk", "Path"])("asks a couple with no stage where they are (%s), and writes it once", async (name) => {
    const view = render(app(at()));
    await userEvent.click(tab(name)!);
    expect(screen.getByRole("heading", { name: ASK })).toBeTruthy();
    const go = screen.getByRole("button", { name: "Continue" }) as HTMLButtonElement;
    expect(go.disabled).toBe(true);
    // Changing your mind before Continue writes nothing.
    await userEvent.click(screen.getByRole("button", { name: "Married" }));
    await userEvent.click(screen.getByRole("button", { name: "Engaged" }));
    expect(writes.writeStage).not.toHaveBeenCalled();
    let land!: () => void;
    writes.writeStage.mockReturnValue(new Promise<void>((r) => (land = r)));
    await userEvent.dblClick(go);
    expect(writes.writeStage).toHaveBeenCalledExactlyOnceWith("ABCD", "engaged");
    await act(async () => land());
    // Once it's on the session, it isn't asked again.
    view.rerender(app(at("engaged")));
    expect(screen.queryByRole("heading", { name: ASK })).toBeNull();
  });

  it("saying “Friends” on the Path tab leads to conversations, not a blank screen", async () => {
    const view = render(app(at()));
    await userEvent.click(tab("Path")!);
    view.rerender(app(at("friends")));
    expect(screen.getByRole("heading", { name: "Conversations" })).toBeTruthy();
    expect(tab("Path")).toBeNull();
  });

  it.each([
    ["a part", "engaged"],
    ["a whole topic", "friends"],
  ] as const)("leaves %s that isn't asked once the stage is put right", async (what, to) => {
    // The first part of its topic, asked in a relationship and not at `to`.
    const topic = topicsFor({ stage: "relationship" }).find((x) =>
      what === "a part"
        ? topicsFor({ stage: to }).includes(x) &&
          levelList(x, { stage: "relationship" }).some((l) => !lvlQs(x, l, { stage: to }).length)
        : !topicsFor({ stage: to }).includes(x),
    )!;
    const level = levelList(topic, { stage: "relationship" }).find((l) => !lvlQs(topic, l, { stage: to }).length)!;
    const view = render(app(at("relationship")));
    await userEvent.click(tab("Talk")!);
    await userEvent.click(document.querySelector(`button.cv-circ[data-slug="${topic}"]`)!);
    await userEvent.click(screen.getByRole("button", { name: new RegExp(partName(topic, level)) }));
    await userEvent.click(screen.getByRole("button", { name: /^Answer on my own/ }));
    expect(tab("Talk")).toBeNull(); // answering, full screen
    view.rerender(app(at(to)));
    expect(tab("Talk")).toBeTruthy();
  });

  it("offers a check-in part again on the Talk tab", async () => {
    const part = partWhere((qs) => qs.every((q) => q.checkIn));
    const deck = { ...revealed(part.slug, [part.level]), publishedAt: { [part.level]: Date.now() - 91 * 24 * 60 * 60 * 1000 } };
    render(app(at("relationship", { [part.slug]: deck })));
    await userEvent.click(tab("Talk")!);
    await userEvent.click(document.querySelector(`button.cv-circ[data-slug="${part.slug}"]`)!);
    expect(screen.getByRole("button", { name: /^Answer .* again/ })).toBeTruthy();
  });
});

// @vitest-environment jsdom
//
// Shorter onboarding (design refresh, item 8). The person who starts:
// Welcome · Names and stage · Consent · 5 questions · 5 guesses · Account ·
// Invite · Where would you like to start? = 16 screens. The person invited:
// Invitation · Name · Consent · 5 + 5 · First reveal · Account · Start = 16.
import { describe, it, expect, vi, afterEach } from "vitest";
import { act, cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Onboarding from "./Onboarding";
import { STAGE_KEYS } from "../lib/aud";
import { lvlQs } from "../lib/leveling";
import { ONB_STAGES, STARTER_QIDS } from "../lib/onboarding";

const user = vi.hoisted(() => ({ current: null as object | null }));
const generatePath = vi.hoisted(() => vi.fn(async (_: object) => ({ data: { status: "ready" } })));
vi.mock("../firebase", () => ({ app: {}, auth: { get currentUser() { return user.current; } }, db: {}, googleProvider: {} }));
vi.mock("../lib/functions", () => ({
  createInvite: vi.fn(),
  joinByCode: vi.fn(async () => ({ data: { code: "ABCD" } })),
  generatePath,
  redeemInvite: vi.fn(),
  publishPart: vi.fn(),
}));
const live = vi.hoisted(() => ({ session: null as object | null }));
vi.mock("firebase/database", async (real) => ({
  ...(await real<object>()),
  ref: (_db: unknown, at: string) => at,
  get: async () => ({ val: () => live.session }),
}));
import StartScreen from "./StartScreen";
import { pathOf } from "../gallery/fixtures";
import { getActiveCode, setOnbCheckpoint } from "../lib/local";
import { StageCheck } from "../components/StageCheck";
afterEach(() => {
  cleanup();
  generatePath.mockClear();
});

describe("onboarding, the person who starts", () => {
  it("asks names and stage on one screen, then goes straight to consent", async () => {
    render(<Onboarding invite={null} onDone={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    expect(screen.getByRole("heading", { name: "Let’s begin" })).toBeTruthy();
    await userEvent.type(screen.getByLabelText("Your name"), "Sarah");
    await userEvent.type(screen.getByLabelText("And who are you doing this with?"), "Judah");
    const go = screen.getByRole("button", { name: /Continue/ });
    expect((go as HTMLButtonElement).disabled).toBe(true); // stage still needed
    await userEvent.click(screen.getByRole("button", { name: "Engaged" }));
    await userEvent.click(go);
    expect(screen.getByRole("heading", { name: "Before we start." })).toBeTruthy();
  });

  it("offers four stages, and asks about children of everyone but friends", async () => {
    render(<Onboarding invite={null} onDone={() => {}} />);
    await userEvent.click(screen.getByRole("button", { name: "Start" }));
    const kids = () => screen.queryByRole("group", { name: /already have children/ });
    expect(ONB_STAGES.map((s) => s.key)).toEqual(STAGE_KEYS);
    expect(kids()).toBeNull(); // not before they've said where they are
    for (const s of ONB_STAGES) {
      await userEvent.click(screen.getByRole("button", { name: s.en }));
      expect(!!kids()).toBe(s.key !== "friends");
    }
    // It's optional: Continue doesn't wait for it.
    await userEvent.type(screen.getByLabelText("Your name"), "Sarah");
    await userEvent.type(screen.getByLabelText("And who are you doing this with?"), "Judah");
    expect((screen.getByRole("button", { name: /Continue/ }) as HTMLButtonElement).disabled).toBe(false);
  });

  it("has five starter questions, each with its own guess screen, the same at every stage", () => {
    expect(STARTER_QIDS).toHaveLength(5);
    for (const stage of STAGE_KEYS) {
      // Onboarding marks this part finished, so it must be all of it, in order.
      const qs = lvlQs("fun", 0, { stage });
      expect(qs.map((q) => q.id)).toEqual(STARTER_QIDS);
      expect(qs.every((q) => q.guessable && q.type !== "open")).toBe(true);
    }
  });
});

describe("the person who joins confirms the stage", () => {
  const check = async (session: object | null, onDone = vi.fn()) => {
    live.session = session && { members: { host: { name: "Sarah Jones", uid: "u1" } }, ...session };
    render(<StageCheck code="ABCD" onDone={onDone} />);
    await act(async () => {});
    return onDone;
  };
  it("says what the inviter chose, and Yes changes nothing", async () => {
    const onDone = await check({ stage: "married" });
    expect(screen.getByText("Sarah chose")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Yes, that’s right" }));
    expect(onDone).toHaveBeenCalledWith("married");
    expect(generatePath).not.toHaveBeenCalled();
  });
  it("Change it asks the server to put it right", async () => {
    const onDone = await check({ stage: "married" });
    await userEvent.click(screen.getByRole("button", { name: "Change it" }));
    await userEvent.click(screen.getByRole("button", { name: "Engaged" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(generatePath).toHaveBeenCalledWith({ code: "ABCD", stage: "engaged" });
    expect(onDone).toHaveBeenCalledWith("engaged");
  });
  it("asks outright when the session has no stage", async () => {
    await check({});
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(4);
  });
  it("never traps you once a step of the path is finished", async () => {
    const onDone = await check({ stage: "married", path: pathOf("married"), pathDone: { 0: { host: true } } });
    expect(screen.queryByRole("button", { name: "Change it" })).toBeNull();
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("married");
  });
  it("an older path's finished step doesn't lock the stage", async () => {
    await check({ stage: "dating", path: { version: 1, steps: { 0: {} } }, pathDone: { 0: { host: true } } });
    expect(screen.getByRole("button", { name: "Change it" })).toBeTruthy();
  });
  it("never stays on a chooser that can't be saved", async () => {
    const onDone = await check({});
    generatePath.mockResolvedValueOnce({ data: { status: "locked" } });
    await userEvent.click(screen.getByRole("button", { name: "Engaged" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith(null);
  });
  it("nor when a step is finished while you're choosing", async () => {
    const onDone = await check({ stage: "married" });
    generatePath.mockResolvedValueOnce({ data: { status: "locked" } });
    await userEvent.click(screen.getByRole("button", { name: "Change it" }));
    await userEvent.click(screen.getByRole("button", { name: "Engaged" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).not.toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(onDone).toHaveBeenCalledWith("married");
  });
  it("goes on when the session can't be read", async () => {
    expect(await check(null)).toHaveBeenCalledWith(null);
  });
});

describe("joining from a signed-in account", () => {
  it("keeps the seat at once, then asks about the stage", async () => {
    live.session = { stage: "engaged", members: { host: { name: "Sarah", uid: "u1" } } };
    const onEnter = vi.fn();
    render(<StartScreen uid="u2" name="Judah" onEnter={onEnter} />);
    await userEvent.click(screen.getByRole("button", { name: "I have a code" }));
    await userEvent.type(screen.getByLabelText("Partner’s code"), "ABCD");
    await userEvent.click(screen.getByRole("button", { name: /Join/ }));
    expect(getActiveCode("u2")).toBe("ABCD");
    expect(onEnter).toHaveBeenCalledWith("ABCD", true);
  });
});

describe("the first reveal, when there's nothing to open yet", () => {
  const at = async (session: object) => {
    live.session = { members: { host: { name: "Sarah", uid: "u1" }, guest: { name: "Judah", uid: "u2" } }, ...session };
    setOnbCheckpoint("u2", { flow: "b", step: "reveal", code: "ABCD", role: "guest", myName: "Judah", initiatorName: "Sarah", stage: "relationship" });
    user.current = { uid: "u2", isAnonymous: true };
    render(<Onboarding invite={null} onDone={() => {}} />);
    await act(async () => {});
    user.current = null;
  };
  it("says the answers are saved, and goes on to the account", async () => {
    await at({ decks: { fun: { done: { 0: { guest: true } } } } });
    expect(screen.getByRole("heading", { name: "Your answers are saved." })).toBeTruthy();
    expect(screen.getByText(/once Sarah has answered these too/)).toBeTruthy();
    user.current = { uid: "u2", isAnonymous: true };
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("heading", { name: "You're on this journey together now." })).toBeTruthy();
    user.current = null;
  });
});

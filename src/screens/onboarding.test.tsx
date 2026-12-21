// @vitest-environment jsdom
//
// Shorter onboarding (design refresh, item 8). The person who starts:
// Welcome · Names and stage · Consent · 5 questions · 5 guesses · Account ·
// Invite · Where would you like to start? = 16 screens. The person invited:
// Invitation · Name · Consent · 5 + 5 · First reveal · Account · Start = 16.
import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Onboarding from "./Onboarding";
import { STAGE_KEYS } from "../lib/aud";
import { lvlQs } from "../lib/leveling";
import { ONB_STAGES, STARTER_QIDS } from "../lib/onboarding";

vi.mock("../firebase", () => ({ app: {}, auth: { currentUser: null }, db: {}, googleProvider: {} }));
vi.mock("../lib/functions", () => ({
  createInvite: vi.fn(),
  joinByCode: vi.fn(),
  redeemInvite: vi.fn(),
  publishPart: vi.fn(),
}));
const set = vi.hoisted(() => vi.fn(async () => {}));
vi.mock("firebase/database", async (real) => ({ ...(await real<object>()), ref: (_db: unknown, at: string) => at, set }));
import { StageCheck } from "../components/StageCheck";
afterEach(() => {
  cleanup();
  set.mockClear();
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
  const check = (stage: "married" | null, onDone = vi.fn()) => {
    render(<StageCheck code="ABCD" stage={stage} inviter="Sarah" onDone={onDone} />);
    return onDone;
  };
  it("says what the inviter chose, and Yes changes nothing", async () => {
    const onDone = check("married");
    expect(screen.getByText("Sarah chose")).toBeTruthy();
    await userEvent.click(screen.getByRole("button", { name: "Yes, that’s right" }));
    expect(onDone).toHaveBeenCalledWith("married");
    expect(set).not.toHaveBeenCalled();
  });
  it("Change it saves the right one", async () => {
    const onDone = check("married");
    await userEvent.click(screen.getByRole("button", { name: "Change it" }));
    await userEvent.click(screen.getByRole("button", { name: "Engaged" }));
    await userEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(set).toHaveBeenCalledWith("sessions/ABCD/stage", "engaged");
    expect(onDone).toHaveBeenCalledWith("engaged");
  });
  it("asks outright when the session has no stage", () => {
    check(null);
    expect(screen.getAllByRole("button", { pressed: false })).toHaveLength(4);
  });
});

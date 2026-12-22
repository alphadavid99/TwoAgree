// @vitest-environment jsdom
//
// "Change my answer" (changeOpenAnswer): what exactly is written.
import { describe, it, expect, vi } from "vitest";

const db = vi.hoisted(() => ({ update: vi.fn((_ref: unknown, _paths: Record<string, unknown>) => Promise.resolve()) }));
vi.mock("firebase/database", () => ({ ref: vi.fn(), set: vi.fn(), update: db.update, serverTimestamp: vi.fn() }));
vi.mock("../firebase", () => ({ app: {}, auth: { currentUser: { uid: "me" } }, db: {} }));
vi.mock("./functions", () => ({ publishPart: vi.fn(), generatePath: vi.fn() }));

import { changeOpenAnswer } from "./session";
import { storeOf } from "./questions";

const Q = "NEW-031";
const mine = `private/me/ABCD/decks/${storeOf(Q)}`;
const open = `sessions/ABCD/decks/${storeOf(Q)}`;
const wrote = () => db.update.mock.lastCall![1];

describe("changing an answer you've both seen", () => {
  it("moves your own copy and the open one together, and marks it", async () => {
    await changeOpenAnswer("ABCD", Q, "host", 2, true, 5);
    expect(wrote()).toEqual({
      [`${mine}/answers/${Q}`]: 2,
      [`${open}/answers/${Q}/host`]: 2,
      [`${open}/changed/${Q}/host`]: true,
      [`${mine}/importance/${Q}`]: 5,
      [`${open}/importance/${Q}/host`]: 5,
    });
  });

  it("only the rating changed: no answer is touched, so one waiting to open still opens", async () => {
    await changeOpenAnswer("ABCD", Q, "host", 1, false, null);
    expect(wrote()).toEqual({ [`${mine}/importance/${Q}`]: null, [`${open}/importance/${Q}/host`]: null });
  });
});

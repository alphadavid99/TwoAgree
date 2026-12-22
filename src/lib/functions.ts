// Callable Cloud Functions (region-pinned to europe-west1). Talks to the
// Functions emulator in dev, same gate as the rest of firebase.ts.
import {
  getFunctions,
  httpsCallable,
  connectFunctionsEmulator,
} from "firebase/functions";
import { app } from "../firebase";
import type { Stage } from "../types";

const functions = getFunctions(app, "europe-west1");

if (import.meta.env.DEV && import.meta.env.VITE_USE_EMULATORS !== "false") {
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
}

export const exportMyData = httpsCallable<void, unknown>(
  functions,
  "exportMyData",
);

export const deleteMyAccount = httpsCallable<
  void,
  { ok: boolean; sessionsUpdated: number; sessionsDeleted: number }
>(functions, "deleteMyAccount");

export const joinByCode = httpsCallable<{ code: string }, { code: string }>(
  functions,
  "joinByCode",
);

export const createInvite = httpsCallable<{ code: string }, { token: string }>(
  functions,
  "createInvite",
);

export const redeemInvite = httpsCallable<{ token: string }, { code: string }>(
  functions,
  "redeemInvite",
);

// Lays the couple's path: the fixed steps for their stage. "ready" once it's
// there; "waiting" when the session has no stage yet, or they're friends (who
// have no path). With `stage`, it first puts the stage right: "locked" once
// either of you has finished a step of the path.
export const generatePath = httpsCallable<
  { code: string; stage?: Stage },
  { status: "ready" | "waiting" | "locked"; reason?: "stage-missing" | "no-path" }
>(functions, "generatePath");

// Open a part (or a path step) once both partners have finished it: copies
// both sets of answers from their private spaces into the shared session.
// "waiting" until both "done" flags are in. See functions/src/publish.ts.
// `again` closes a check-in part so you can both answer it again; it is on this
// callable, not one of its own, because CI can't make a new callable public
// (docs/DEPLOY.md).
export const publishPart = httpsCallable<
  { code: string; slug?: string; level?: number; step?: number; again?: boolean },
  { status: "published" | "waiting" | "reopened" | "too-soon"; reason?: string }
>(functions, "publishPart");

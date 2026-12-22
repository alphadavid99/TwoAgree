// Shared data-model types. Mirrors the RTDB shape in CLAUDE.md §6.
import type { DeckData, Role } from "./lib/scoring";
import type { Invite } from "./lib/invites";

export interface Profile {
  name: string;
  bio?: string;
  email?: string;
  photo?: string; // base64 JPEG data URL (~256px square)
  created?: number;
  updated?: number;
  /** Opt-in for the one email the app sends (see functions/src/notify.ts). */
  notify?: boolean;
  /** Epoch ms of the last one, written server-side to throttle. */
  notifiedAt?: number;
}

export interface Member {
  name: string;
  uid: string;
  /** Your profile photo, copied in so your partner can see it (a small JPEG). */
  photo?: string;
}

// Relationship stage, chosen when the two of you start (docs/split/DECISIONS.md)
// and kept on the session, because it describes both of you. Read it with
// audOf (lib/aud.ts): sessions from before Dec 2026 can hold "dating" or
// "blended".
export type { Stage } from "./data/questions.generated";
import type { Stage } from "./data/questions.generated";
export type StoredStage = Stage | "dating" | "blended";

// The couple's path, written by the generatePath Cloud Function (clients read
// only): the fixed steps for their stage. A step lists existing question ids,
// its bonus question last; it never stores answers of its own.
export interface PathStepData {
  key: string;
  mechanic: "guess" | "noguess";
  qids: string[];
}
export interface SessionPath {
  generatedAt?: number;
  /** 2 since Dec 2026: one fixed path per stage. */
  version?: number;
  stage?: Stage;
  steps?: Record<string, PathStepData>;
}

export interface Session {
  created?: number;
  stage?: StoredStage;
  /** Either of you already has children (asked when you start, optional). */
  children?: boolean;
  members?: Partial<Record<Role, Member>>;
  uids?: Record<string, boolean>;
  decks?: Record<string, DeckData>;
  path?: SessionPath;
  pathLamps?: Record<string, boolean>;
  /** Each partner's "I've finished this step" flag, keyed by step index. */
  pathDone?: Record<string, Partial<Record<Role, boolean>>>;
  /** Steps the server has opened (you've both done them). */
  pathPublished?: Record<string, boolean>;
  /** A path you were on before this one, by when it was replaced. */
  pathBefore?: Record<string, Pick<Session, "path" | "pathPublished">>;
  /** Each published step's reveal line and verse (lib/reveal.ts). */
  pathPick?: Record<string, { line: number; verse: number }>;
  /** Invites to do a part together, one per part (lib/invites.ts). */
  invites?: Record<string, Invite>;
}

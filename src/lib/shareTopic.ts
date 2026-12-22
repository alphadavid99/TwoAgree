// What a shared image may say about the topic (design refresh, item 2).
// Sex, feelings, how the two of you are doing and contested issues are nobody
// else's business: a card from one of those reads "A TwoAgree conversation"
// instead. The same goes for the path steps that go through them.
import { DECKS } from "./questions";
import { deckName } from "./questions.fr";
import { stepMeta } from "./path";
import { nLevels, partNo } from "./leveling";
import { DEFAULT_AUD, type Aud } from "./aud";
import type { Lang } from "./i18n";

export const SENSITIVE_DECKS: ReadonlySet<string> = new Set([
  "love-sex",
  "feelings-stress",
  "big-issues",
  "hopes",
  "us",
  "right-now",
  // How sure the two of you are is in here.
  "getting-married",
]);
export const SENSITIVE_STEPS: ReadonlySet<string> = new Set([
  "us",
  "going",
  "ready",
  "future",
  "trust",
  "sex",
  "sharing",
  "big-issues",
  "conflict",
]);

const GENERIC: Record<Lang, string> = {
  en: "A TwoAgree conversation",
  fr: "Une conversation TwoAgree",
};

/** The topic label for a shared card: a topic, or a path step (`step`: some
 *  share a key with a topic of another name). */
export function shareTopic(slugOrStep: string, lang: Lang, part?: number, aud: Aud = DEFAULT_AUD, step = false): string {
  if (SENSITIVE_DECKS.has(slugOrStep) || SENSITIVE_STEPS.has(slugOrStep)) return GENERIC[lang];
  if (DECKS[slugOrStep] && !step) {
    const name = deckName(slugOrStep, lang);
    if (part == null || nLevels(slugOrStep, aud) < 2) return name;
    const n = partNo(slugOrStep, part, aud);
    return lang === "fr" ? `${name} · Partie ${n}` : `${name} · Part ${n}`;
  }
  return stepMeta(slugOrStep)?.name ?? GENERIC[lang];
}

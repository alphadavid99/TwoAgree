// A readable copy of your data.
//
// exportMyData returns the raw RTDB records — correct for portability, and
// unreadable for a human: `{"FAITH-019":{"host":3}}` tells a person nothing
// about what they were asked or what they said. For an app holding
// special-category answers about real couples, "here is everything we hold"
// has to actually be legible, or the right of access is technically satisfied
// and practically denied. So the raw JSON stays available and this renders the
// same data as a plain document.
//
// SCOPE, deliberately: only the subject's OWN answers, guesses and importance.
// The raw session records also carry the partner's answers (they share the
// node), but re-typesetting another person's special-category data into a
// tidy document is a different act from handing back a database dump —
// see the note in ProfileScreen. Flagged for Dave; the conservative reading
// is the one implemented here.
import { DECKS, ORDER, RETIRED, deckOf, questionOf } from "./questions";
import { deckName } from "./questions.fr";
import { DEFAULT_AUD, toStage, type Aud } from "./aud";
import { asTheirs, optText, withNames, type Names } from "./who";
import type { AnswerValue } from "./scoring";
import { INTAKE } from "../data/path.generated";
import type { Lang } from "./i18n";

type Role = "host" | "guest";

// The shape exportMyData returns (kept loose: it is a wire payload, and a
// missing branch must degrade to "nothing to show", never to a crash).
export type ExportPayload = {
  exportedAt?: string;
  uid?: string;
  profile?: { name?: string; bio?: string; email?: string; created?: number } | null;
  intake?: { answers?: Record<string, number | number[]> } | null;
  consent?: Record<string, unknown> | null;
  sessions?: Record<string, RawSession> | null;
};

// The payload exportMyData returns per session. It is ALREADY narrowed to the
// caller server-side (functions/src/redact.ts) — `answers[qid]` is their own
// value, not a { host, guest } pair — so this renderer no longer picks a role
// out of a shared node. If that ever regresses, the partner's answers would
// start appearing here, so the shape is typed to make it a compile error.
type RawSession = {
  created?: number;
  stage?: string;
  children?: boolean;
  yourRole?: Role | null;
  partnerName?: string;
  decks?: Record<
    string,
    {
      answers?: Record<string, unknown>;
      guesses?: Record<string, unknown>;
      expects?: Record<string, unknown>;
      importance?: Record<string, unknown>;
    }
  >;
  note?: string;
};

const esc = (s: unknown): string =>
  String(s ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!,
  );

const date = (ms?: number): string =>
  ms ? new Date(ms).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" }) : "—";

// A stored answer back into the words the person actually saw ("which of
// you" options and the partner's name filled in). A guess is at the
// partner's answer, so it reads in their words.
const NO_NAMES: Names = { host: "", guest: "" };

// The path's old "At the table" prompts (before Dec 2026), stored by step
// name, so the answers people gave to them still read as answers to something.
const AT_TABLE = "at-table";
const AT_TABLE_PROMPTS: Record<string, string> = {
  trailhead: "What’s one small thing you’d love more of in everyday life together?",
  fork: "Name one thing that would help the two of you handle disagreements better.",
  storehouse: "What’s one hope or worry about money you want to put on the table?",
  table: "Family: the one you came from, and the one you might build. What’s one thing you want to talk through?",
  garden: "What’s one thing that helps you feel close that you’d like more of?",
  valley: "Is there something from the past you’d like the two of you to understand together?",
  hilltop: "What’s one thing about your walk with God you’d love to share more of together?",
  horizon: "What’s one dream for the future you want to make sure you’ve said out loud?",
  summit: "What’s one conviction you’re holding that you want the other to really understand?",
};
// In the words they were asked it in, or as it was when it was retired.
const ALL = (qid: string, aud: Aud) => questionOf(qid, aud) ?? RETIRED[qid];
function answerText(qid: string, v: unknown, aud: Aud, names?: Names, guess = false): string {
  const raw = ALL(qid, aud);
  const named = raw ? withNames(raw, names ?? NO_NAMES) : raw;
  const q = named && guess ? asTheirs(named) : named;
  if (v == null) return "—";
  if (!q) return String(v);
  if (q.type === "scale") {
    const n = Number(v);
    if (!Number.isFinite(n)) return String(v);
    return `${n} of 5${q.lo && q.hi ? ` (${q.lo} → ${q.hi})` : ""}`;
  }
  if (q.type === "rank") {
    return String(v)
      .split(",")
      .map((i) => q.opts?.[Number(i)] ?? i)
      .join(" › ");
  }
  if (q.type === "open") return String(v);
  return optText(q, v as AnswerValue) ?? String(v);
}

/**
 * Render the export payload as a self-contained HTML document — no scripts, no
 * network, opens in any browser and prints to PDF.
 */
export function renderReadableExport(data: ExportPayload, lang: Lang = "en"): string {
  const T = (en: string, fr: string) => (lang === "fr" ? fr : en);
  const out: string[] = [];

  out.push(`<h1>${T("Your TwoAgree data", "Vos données TwoAgree")}</h1>`);
  out.push(
    `<p class="lede">${T(
      "Everything TwoAgree holds that belongs to you, written out in full.",
      "Tout ce que TwoAgree conserve vous concernant, écrit en toutes lettres.",
    )}</p>`,
  );
  out.push(
    `<p class="meta">${T("Prepared", "Établi le")} ${esc(
      data.exportedAt ? new Date(data.exportedAt).toLocaleString() : "—",
    )}</p>`,
  );

  // ---- Profile
  out.push(`<h2>${T("Your profile", "Votre profil")}</h2>`);
  if (data.profile) {
    out.push("<dl>");
    out.push(`<dt>${T("Name", "Nom")}</dt><dd>${esc(data.profile.name) || T("Not given", "Non renseigné")}</dd>`);
    out.push(`<dt>${T("About you", "À propos de vous")}</dt><dd>${esc(data.profile.bio) || T("Not given", "Non renseigné")}</dd>`);
    out.push(`<dt>${T("Email", "E-mail")}</dt><dd>${esc(data.profile.email) || T("Not given", "Non renseigné")}</dd>`);
    out.push(`<dt>${T("Joined", "Inscrit le")}</dt><dd>${esc(date(data.profile.created))}</dd>`);
    out.push("</dl>");
  } else {
    out.push(`<p class="none">${T("No profile stored.", "Aucun profil enregistré.")}</p>`);
  }

  // ---- Consent. Retained past erasure, so it must be visible here.
  out.push(`<h2>${T("Your consent", "Votre consentement")}</h2>`);
  if (data.consent) {
    out.push(
      `<p>${T(
        "You agreed to TwoAgree holding sensitive answers (faith, intimacy, health). This record is kept even if you delete your account, it is the evidence we were permitted to hold your data.",
        "Vous avez accepté que TwoAgree conserve des réponses sensibles (foi, intimité, santé). Cet enregistrement est conservé même après la suppression du compte, c’est la preuve que nous étions autorisés à détenir vos données.",
      )}</p>`,
    );
    out.push(`<pre>${esc(JSON.stringify(data.consent, null, 2))}</pre>`);
  } else {
    out.push(`<p class="none">${T("No consent record.", "Aucun enregistrement de consentement.")}</p>`);
  }

  // ---- Path intake (private to its author — never shown to the partner)
  out.push(`<h2>${T("Your private Path answers", "Vos réponses privées du Chemin")}</h2>`);
  const ia = data.intake?.answers;
  if (ia && Object.keys(ia).length) {
    out.push(
      `<p>${T(
        "What you said matters to you, when you started your path. Your partner has never seen them.",
        "Ce que vous avez dit compter pour vous, en commençant votre chemin. Votre partenaire ne les a jamais vues.",
      )}</p>`,
    );
    out.push("<dl>");
    for (const q of INTAKE) {
      const v = ia[q.id];
      if (v == null) continue;
      const said = Array.isArray(v)
        ? v.map((i) => q.opts[i] ?? i).join(", ")
        : (q.opts[v as number] ?? String(v));
      out.push(`<dt>${esc(q.q)}</dt><dd>${esc(said)}</dd>`);
    }
    out.push("</dl>");
  } else {
    out.push(`<p class="none">${T("You haven’t answered any.", "Vous n’en avez donné aucune.")}</p>`);
  }

  // ---- Sessions: the answers themselves
  const sessions = Object.entries(data.sessions ?? {});
  out.push(`<h2>${T("Your answers", "Vos réponses")}</h2>`);
  if (!sessions.length) {
    out.push(`<p class="none">${T("No sessions.", "Aucune session.")}</p>`);
  }
  for (const [code, s] of sessions) {
    const role = s.yourRole ?? null;
    const you = data.profile?.name ?? T("You", "Vous");
    const them = s.partnerName ?? T("Your partner", "Votre partenaire");
    const names: Names | undefined = role
      ? ({ [role]: you, [role === "host" ? "guest" : "host"]: them, me: role } as Names)
      : undefined;
    const partner = s.partnerName;
    out.push(`<h3>${T("Session", "Session")} ${esc(code)}</h3>`);
    out.push(
      `<p class="meta">${T("Started", "Commencée le")} ${esc(date(s.created))}${
        partner ? ` · ${T("with", "avec")} ${esc(partner)}` : ""
      }</p>`,
    );
    if (!role) {
      out.push(`<p class="none">${T("You are not a member of this session.", "Vous n’êtes pas membre de cette session.")}</p>`);
      continue;
    }

    if (s.stage || s.children !== undefined) {
      const stage = toStage(s.stage);
      const words: Record<string, [string, string]> = {
        friends: ["Friends", "Amis"],
        relationship: ["In a relationship", "En couple"],
        engaged: ["Engaged", "Fiancés"],
        married: ["Married", "Mariés"],
      };
      out.push("<dl>");
      if (stage) out.push(`<dt>${T("Where the two of you are", "Où vous en êtes")}</dt><dd>${esc(T(...words[stage]))}</dd>`);
      if (s.children !== undefined)
        out.push(`<dt>${T("Already have children", "Déjà des enfants")}</dt><dd>${s.children ? T("Yes", "Oui") : T("No", "Non")}</dd>`);
      out.push("</dl>");
    }

    const tableRows = Object.entries(s.decks?.[AT_TABLE]?.answers ?? {})
      .filter(([, v]) => v != null)
      .map(([key, v]) => `<tr><td>${esc(AT_TABLE_PROMPTS[key] ?? key)}</td><td>${esc(v)}</td><td>—</td></tr>`);

    // Answers are kept under the deck a question was first in, so gather them
    // by question and lay them out by topic. A question no longer asked is
    // still an answer you gave: it goes in a section of its own.
    const aud: Aud = { stage: toStage(s.stage) ?? DEFAULT_AUD.stage, children: s.children };
    type Own = { a?: unknown; g?: unknown; e?: unknown; imp?: unknown };
    const own = new Map<string, Own>();
    for (const [store, deck] of Object.entries(s.decks ?? {})) {
      if (store === AT_TABLE) continue;
      const put = (key: keyof Own, src?: Record<string, unknown>) => {
        for (const [qid, v] of Object.entries(src ?? {})) if (v != null) own.set(qid, { ...own.get(qid), [key]: v });
      };
      put("a", deck.answers);
      put("g", deck.guesses);
      put("e", deck.expects);
      put("imp", deck.importance);
    }
    const rowOf = (qid: string, o: Own) => {
      const q = ALL(qid, aud);
      return `<tr><td>${esc(q ? withNames(q, names ?? NO_NAMES).q : qid)}</td><td>${esc(answerText(qid, o.a, aud, names))}${
        o.imp != null ? `<span class="q-src">${T("matters", "importance")} ${esc(o.imp)}/5</span>` : ""
      }</td><td>${o.g == null ? "—" : esc(answerText(qid, o.g, aud, names, true))}${
        o.e != null ? `<span class="q-src">${T("you expected them to say about you", "vous pensiez qu’ils diraient de vous")}: ${esc(answerText(qid, o.e, aud, names))}</span>` : ""
      }</td></tr>`;
    };
    const table = (title: string, rows: string[]) =>
      `<h4>${esc(title)}</h4><table><thead><tr><th>${T("Question", "Question")}</th><th>${T(
        "You said",
        "Vous avez dit",
      )}</th><th>${T("You guessed they'd say", "Vous pensiez qu’ils diraient")}</th></tr></thead><tbody>${rows.join("")}</tbody></table>`;

    const any = tableRows.length > 0 || own.size > 0;
    const body: string[] = [];
    for (const slug of ORDER) {
      const rows = DECKS[slug].questions.flatMap((q) => (own.has(q.id) ? [rowOf(q.id, own.get(q.id)!)] : []));
      if (rows.length) body.push(table(deckName(slug, lang), rows));
    }
    const old = [...own].filter(([qid]) => !deckOf(qid)).map(([qid, o]) => rowOf(qid, o));
    if (old.length) body.push(table(T("Questions no longer asked", "Questions qui ne sont plus posées"), old));
    if (tableRows.length) {
      body.push(`<h4>${T("At the table", "À table")}</h4>`);
      body.push(
        `<table><thead><tr><th>${T("Prompt", "Invitation")}</th><th>${T(
          "You said",
          "Vous avez dit",
        )}</th><th></th></tr></thead><tbody>${tableRows.join("")}</tbody></table>`,
      );
    }
    out.push(
      any
        ? body.join("")
        : `<p class="none">${T("You haven’t answered anything here yet.", "Vous n’avez encore rien répondu ici.")}</p>`,
    );
  }

  out.push(
    `<p class="foot">${T(
      "This document lists your own answers. Your partner's answers are their personal data, not yours, so they are not part of your export, they can request their own copy from their account.",
      "Ce document liste vos propres réponses. Les réponses de votre partenaire sont ses données personnelles, pas les vôtres : elles ne font donc pas partie de votre export, il peut en demander une copie depuis son compte.",
    )}</p>`,
  );

  return `<!doctype html>
<html lang="${lang}"><head><meta charset="utf-8">
<title>${T("Your TwoAgree data", "Vos données TwoAgree")}</title>
<style>
  :root { color-scheme: light }
  body { max-width: 46rem; margin: 3rem auto; padding: 0 1.25rem;
         font: 16px/1.6 -apple-system, BlinkMacSystemFont, "Segoe UI", system-ui, sans-serif;
         color: #2A1120; background: #FBF6F0 }
  h1 { font-size: 1.75rem; margin: 0 0 .25rem }
  h2 { font-size: 1.25rem; margin: 2.5rem 0 .5rem; padding-bottom: .35rem; border-bottom: 2px solid #EADFD8 }
  h3 { font-size: 1.05rem; margin: 1.75rem 0 .25rem }
  h4 { font-size: .95rem; margin: 1.5rem 0 .4rem; color: #5C2E45 }
  .lede { margin: 0 0 .25rem; color: #5C2E45 }
  .meta, .foot { color: #6B5A61; font-size: .85rem }
  .foot { margin-top: 3rem; padding-top: 1rem; border-top: 1px solid #EADFD8 }
  .none { color: #6B5A61; font-style: italic }
  dl { display: grid; grid-template-columns: max-content 1fr; gap: .3rem 1.25rem; margin: .5rem 0 }
  dt { color: #6B5A61 }
  dd { margin: 0 }
  table { width: 100%; border-collapse: collapse; margin-bottom: .5rem }
  th, td { text-align: left; vertical-align: top; padding: .5rem .6rem; border-bottom: 1px solid #EADFD8 }
  th { font-size: .75rem; text-transform: uppercase; letter-spacing: .06em; color: #6B5A61 }
  td:first-child { width: 46% }
  .q-src { display: block; font-size: .75rem; color: #6B5A61 }
  pre { background: #fff; border: 1px solid #EADFD8; padding: .75rem; overflow-x: auto; font-size: .8rem }
  @media print { body { margin: 0; background: #fff } }
</style></head><body>
${out.join("\n")}
</body></html>`;
}

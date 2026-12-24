import { useEffect, useMemo, useRef, useState, type ReactNode, type CSSProperties } from "react";
import type { User } from "firebase/auth";
import { get, ref } from "firebase/database";
import { db } from "../firebase";
import type { Role } from "../lib/scoring";
import type { Session } from "../types";
import { journeyDeck, journeyStats, orderedSteps, pathReady,
  pathStale, stepMeta, LOOKOUT, type Waypoint } from "../lib/path";
import { PATHS, INTAKE, type IntakeQuestion } from "../data/path.generated";
import { audOf } from "../lib/aud";
import { writeIntake } from "../lib/session";
import { readIntakeDraft, writeIntakeDraft, clearIntakeDraft, seenPathIntro, setSeenPathIntro } from "../lib/local";
import { generatePath } from "../lib/functions";
import { ShareCard } from "./CoreScore";
import { shareTopic } from "../lib/shareTopic";
import { useLang, useT } from "../lib/i18n";
import { localizeQuestion } from "../lib/questions.fr";
import { namesFor } from "../lib/who";
import PathStep from "./PathStep";
import { PathMap } from "./PathMap";
import RevealScreen from "./RevealScreen";
import { PathScene } from "../components/PathScene";
import { StageAsk } from "../components/StageAsk";
import { IconClose } from "../components/icons";
import { Loading } from "../components/Loading";

type T = (en: string, fr: string) => string;

// The Path tab: what the path is (once), then its map. The steps are fixed for
// where the two of you are and laid by the server (generatePath); this screen
// only asks for them and reads the result live via the session listener.
export default function PathScreen({
  code,
  session,
  role,
  user,
  partnerName,
  onBrowseDecks,
  onOpenStep,
}: {
  code: string;
  session: Session;
  role: Role;
  user: User;
  partnerName: string;
  onBrowseDecks: () => void;
  // Opening a step hands off to a full-screen flow in SessionApp (no bottom nav),
  // the same way a conversation does.
  onOpenStep: (index: number) => void;
}) {
  const t = useT();
  // The introduction, then the questions about what matters to you: seen once
  // on this phone, or never if you've already answered them.
  const [met, setMet] = useState<boolean | null>(() => (seenPathIntro(user.uid) ? true : null));
  const [asking, setAsking] = useState(false);
  const ready = pathReady(session);
  const stale = pathStale(session);
  const staged = !!session.stage;

  // My own answers there are author-only (rules), so I read them directly, not
  // via the session.
  useEffect(() => {
    if (met !== null) return;
    let live = true;
    get(ref(db, `intake/${user.uid}`))
      .then((snap) => live && setMet(!!snap.val()))
      .catch(() => live && setMet(false));
    return () => {
      live = false;
    };
  }, [met, user.uid]);

  // Either of you landing here lays the path, or has a replaced question put
  // right in it; asking twice changes nothing.
  useEffect(() => {
    if (staged && (!ready || stale)) void generatePath({ code }).catch(() => {});
  }, [staged, ready, stale, code]);

  if (!staged) {
    return (
      <section className="screen-enter">
        <h1 className="pagetitle">{t("The Path", "Le Chemin")}</h1>
        <StageAsk code={code} />
      </section>
    );
  }
  if (met === null) {
    return <Loading label={t("Checking your path", "Vérification de votre chemin")} />;
  }

  const begin = () => {
    setSeenPathIntro(user.uid);
    clearIntakeDraft(user.uid);
    setMet(true);
  };
  if (!met) {
    return asking || readIntakeDraft(user.uid) ? (
      <PathIntake uid={user.uid} onDone={begin} onSkip={begin} t={t} />
    ) : (
      <PathIntro
        steps={PATHS[audOf(session).stage as keyof typeof PATHS].length}
        onBegin={() => setAsking(true)}
        onBrowseDecks={onBrowseDecks}
        t={t}
      />
    );
  }

  // The server lays it at once, so this is only ever a moment.
  if (!ready) {
    return <Loading label={t("Getting your path ready", "Votre chemin se prépare")} onBack={onBrowseDecks} backLabel={t("Browse the conversations", "Parcourir les conversations")} />;
  }

  return <PathMap session={session} role={role} partnerName={partnerName} onOpen={onOpenStep} t={t} />;
}

// The full-screen step flow, rendered by SessionApp (no bottom nav). Resolves a
// waypoint index to its step, or The Lookout finale when the index has no data.
export function PathFlow({
  code,
  role,
  session,
  index,
  myName,
  partnerName,
  onExit,
}: {
  code: string;
  role: Role;
  session: Session;
  index: number;
  myName: string;
  partnerName: string;
  onExit: () => void;
}) {
  const t = useT();
  // The person who joined has just put the stage right, so this step is no
  // longer on your path: back to the Path, which lays the right one. Every
  // answer you gave stays with its question.
  const ready = pathReady(session);
  const exit = useRef(onExit);
  exit.current = onExit;
  useEffect(() => {
    if (!ready) exit.current();
  }, [ready]);
  if (!ready) return null;
  const found = orderedSteps(session).find((s) => s.index === index);
  if (found) {
    return (
      <PathStep
        // A path laid again starts its step again.
        key={session.path?.generatedAt}
        code={code}
        role={role}
        session={session}
        index={found.index}
        step={found.data}
        myName={myName}
        partnerName={partnerName}
        onExit={onExit}
      />
    );
  }
  return (
    <Lookout
      code={code}
      session={session}
      role={role}
      myName={myName}
      partnerName={partnerName}
      onBack={onExit}
      t={t}
    />
  );
}

// ---- What the path is, in three points on a trail --------------------------
const NodeStart = () => (
  <svg viewBox="0 0 40 40" width={38} height={38} aria-hidden="true">
    <circle cx={20} cy={20} r={19} fill="var(--honey)" opacity={0.14} />
    <circle cx={20} cy={20} r={14} fill="var(--honey)" stroke="var(--honey)" strokeWidth={2} />
    <path d="M20 12.5a4.6 4.6 0 0 0-2.4 8.5v2h4.8v-2A4.6 4.6 0 0 0 20 12.5Z" fill="none" stroke="var(--berry)" strokeWidth={1.6} />
    <path d="M17.9 25.4h4.2" stroke="var(--berry)" strokeWidth={1.6} strokeLinecap="round" />
  </svg>
);
const NodeStep = () => (
  <svg viewBox="0 0 40 40" width={38} height={38} aria-hidden="true">
    <circle cx={20} cy={20} r={13.5} fill="#fff" stroke="var(--app-orb-line)" strokeWidth={2} />
    <circle cx={20} cy={20} r={3.4} fill="var(--app-orb-line)" />
  </svg>
);
const NodeEnd = () => (
  <svg viewBox="0 0 40 40" width={38} height={38} aria-hidden="true">
    <circle cx={20} cy={20} r={19} fill="var(--ta-honey)" opacity={0.18} />
    <circle cx={20} cy={20} r={14} fill="var(--berry)" stroke="var(--ta-honey)" strokeWidth={2} />
    <path d="M20 13v14" stroke="var(--ta-honey)" strokeWidth={1.7} strokeLinecap="round" />
    <path d="M20 13.5c2.6 0 3.2 1.8 5.4 1.8v4.2c-2.2 0-2.8-1.8-5.4-1.8Z" fill="var(--ta-honey)" />
  </svg>
);

export function PathIntro({
  steps: count,
  onBegin,
  onBrowseDecks,
  t,
}: {
  /** How many steps this couple's path has. */
  steps: number;
  onBegin: () => void;
  onBrowseDecks: () => void;
  t: T;
}) {
  const steps: { node: ReactNode; end?: boolean; h: string; s: string }[] = [
    {
      node: <NodeStart />,
      h: t(`${count} steps, one subject each`, `${count} étapes, un sujet chacune`),
      s: t(
        "Money, faith, family, children and more: what matters most to agree on, for where the two of you are.",
        "L’argent, la foi, la famille, les enfants et plus : ce sur quoi il compte le plus d’être d’accord, là où vous en êtes.",
      ),
    },
    {
      node: <NodeStep />,
      h: t("Seven questions, then one more", "Sept questions, puis une de plus"),
      s: t(
        "You each answer on your own phone. The last question is just to talk about.",
        "Chacun répond sur son téléphone. La dernière question est juste pour en parler.",
      ),
    },
    {
      node: <NodeEnd />,
      end: true,
      h: t("See where you agree", "Voyez où vous êtes d’accord"),
      s: t(
        "Each step opens when you’ve both finished it. At the end, you see everything you agreed on, and what is left to talk about.",
        "Chaque étape s’ouvre quand vous l’avez tous deux terminée. À la fin, vous voyez tout ce sur quoi vous êtes d’accord, et ce qui reste à aborder.",
      ),
    },
  ];

  return (
    // Airy layout, sized to the viewport so the "Begin" button is in view
    // without scrolling (min-height fills the tab area; the CTA sits at the
    // bottom via margin-top:auto).
    <section className="screen-enter path-intro">
      <div className="pi-top">
        <h1 className="pi-title pagetitle">{t("The Path", "Le Chemin")}</h1>
        <p className="pi-verse">
          {t("“Can two walk together, unless they are agreed?”", "« Deux marchent-ils ensemble sans s'être accordés ? »")}
        </p>
        <p className="pi-vref">Amos 3:3</p>
      </div>

      <ol className="pi-trail">
        {steps.map((st, i) => (
          <li key={i} className={`pi-step${st.end ? " pi-end" : ""}`}>
            <span className="pi-node">{st.node}</span>
            <span className="pi-txt">
              <b>{st.h}</b>
              <i>{st.s}</i>
            </span>
          </li>
        ))}
      </ol>

      <div className="pi-cta">
        <button className="btn pill" type="button" onClick={onBegin}>
          {t("Begin", "Commencer")}
        </button>
        <button className="btn ghost" type="button" onClick={onBrowseDecks}>
          {t("Browse the conversations instead", "Parcourir les conversations plutôt")}
        </button>
      </div>
    </section>
  );
}

// ---- What matters to you: optional, and only yours --------------------------
// It doesn't change the path (docs/split/DECISIONS.md: the steps are fixed for
// now and the answers are kept), so it says so, and it can be skipped.
function PathIntake({
  uid,
  onDone,
  onSkip,
  t,
}: {
  uid: string;
  onDone: () => void;
  onSkip: () => void;
  t: T;
}) {
  // The stage is asked when you start, and kept on the session.
  const QS = useMemo(() => INTAKE.filter((q) => q.id !== "stage"), []);
  // A draft survives switching tabs or a reload part way through.
  const draft = useMemo(() => {
    const d = readIntakeDraft(uid);
    return d && d.ans.length === QS.length ? d : null;
  }, [uid, QS]);
  const [idx, setIdx] = useState(draft?.idx ?? 0);
  const [ans, setAns] = useState<(number | number[] | null)[]>(
    draft?.ans ?? QS.map((q) => (q.type === "multi" ? [] : null)),
  );
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    writeIntakeDraft(uid, { idx, ans });
  }, [uid, idx, ans]);

  const q: IntakeQuestion = QS[idx];
  const a = ans[idx];
  const canNext = q.type === "multi" ? (a as number[]).length > 0 : a !== null;

  const pick = (oi: number) => {
    setAns((prev) => {
      const next = [...prev];
      if (q.type === "single") {
        next[idx] = oi;
      } else {
        let arr = [...((prev[idx] as number[]) ?? [])];
        const label = q.opts[oi];
        if (q.excl && label === q.excl) {
          arr = arr.includes(oi) ? [] : [oi];
        } else {
          arr = arr.filter((x) => q.opts[x] !== q.excl);
          if (arr.includes(oi)) arr = arr.filter((x) => x !== oi);
          else if (!(q.cap && arr.length >= q.cap)) arr.push(oi);
        }
        next[idx] = arr;
      }
      return next;
    });
  };

  const finish = async () => {
    if (busy) return;
    setBusy(true);
    const answers: Record<string, number | number[]> = {};
    QS.forEach((iq, i) => {
      const v = ans[i];
      if (v != null) answers[iq.id] = v;
    });
    await writeIntake(uid, answers).catch(() => {});
    setBusy(false);
    onDone();
  };

  return (
    <section className="screen-enter">
      <p className="helper center" style={{ margin: "6px 12px 0" }}>
        {t(
          "First, what matters to you. Only you can see these answers, and they don’t change your steps.",
          "D’abord, ce qui compte pour vous. Vous seul voyez ces réponses, et elles ne changent pas vos étapes.",
        )}
      </p>
      {/* (idx+1)/, not idx/ — the bar sat at 0% while the label already said
          "1 of 8", so the first question looked like nothing had started. */}
      <div className="qprog" style={{ marginTop: 14 }}>
        <i style={{ "--p": `${Math.round(((idx + 1) / QS.length) * 100)}%` } as CSSProperties} />
      </div>
      <p className="hint">{t(`${idx + 1} of ${QS.length}`, `${idx + 1} sur ${QS.length}`)}</p>
      <h1 className="h1" style={{ marginTop: 14 }}>{q.q}</h1>
      {q.hint && <p className="sub" style={{ marginTop: 6 }}>{q.hint}</p>}
      <div style={{ marginTop: 16 }}>
        {q.opts.map((o, oi) => {
          const sel = q.type === "multi" ? (a as number[]).includes(oi) : a === oi;
          return (
            <button
              key={oi}
              type="button"
              aria-pressed={sel}
              className={`opt ${sel ? "sel" : ""}`}
              onClick={() => pick(oi)}
            >
              {o}
              <span className="dot" />
            </button>
          );
        })}
      </div>
      <button
        className={busy ? "btn busy" : "btn"}
        type="button"
        disabled={!canNext || busy}
        onClick={() => (idx === QS.length - 1 ? finish() : setIdx((i) => i + 1))}
      >
        {idx === QS.length - 1 ? t("Done", "Terminé") : t("Next →", "Suivant →")}
      </button>
      {idx > 0 && (
        <button className="btn ghost" type="button" onClick={() => setIdx((i) => i - 1)}>
          {t("Back", "Retour")}
        </button>
      )}
      <button className="btn ghost" type="button" onClick={onSkip} disabled={busy}>
        {t("Skip these", "Passer ces questions")}
      </button>
    </section>
  );
}

// ---- The Lookout: the end of the path (item 14) -----------------------------
// The steps added up, as counts, with the questions you saw differently listed
// under each: not one percentage over the lot. Then the verse, your answers,
// and the keepsake.
function Lookout({
  code,
  session,
  role,
  myName,
  partnerName,
  onBack,
  t,
}: {
  code: string;
  session: Session;
  role: Role;
  myName: string;
  partnerName: string;
  onBack: () => void;
  t: T;
}) {
  const lang = useLang();
  const meta = stepMeta(LOOKOUT)!;
  const j = useMemo(() => journeyStats(session, role), [session, role]);
  const [keepsake, setKeepsake] = useState(false);
  const [review, setReview] = useState(false);
  const names = namesFor(session.members, role, myName, partnerName);

  if (review) {
    const { deck, qs } = journeyDeck(session);
    return (
      <RevealScreen
        slug="path"
        level={0}
        role={role}
        deck={deck}
        questions={qs}
        title={t("Your path", "Votre chemin")}
        counts
        myName={myName}
        partnerName={partnerName}
        myPhoto={session.members?.[role]?.photo}
        partnerPhoto={session.members?.[role === "host" ? "guest" : "host"]?.photo}
        code={code}
        review
        onDone={() => setReview(false)}
      />
    );
  }

  const closest = [...j.steps].sort((a, b) => b.agreed / b.counted - a.agreed / a.counted)[0];
  return (
    <section className="screen-enter pstep">
      <div className="pstep-top">
        <span />
        <span />
        <button className="iconbtn" type="button" onClick={onBack} aria-label={t("Back to the Path", "Retour au Chemin")}>
          <IconClose size={22} />
        </button>
      </div>
      <PathScene stepKey={LOOKOUT} lit={j.walked} label={meta.name} className="pstep-scene" />
      <h1 className="h1 center" style={{ margin: "14px 0 6px" }}>
        {meta.name}
      </h1>
      <p className="helper center" style={{ margin: "0 12px 16px" }}>
        {t(
          `You’ve finished all ${j.total} steps together.`,
          `Vous avez terminé les ${j.total} étapes ensemble.`,
        )}
      </p>

      <div className="card lk-sum">
        <p className="ktitle" style={{ margin: 0 }}>
          {t(`You agreed on ${j.agreed} of ${j.counted} questions`, `Vous êtes d’accord sur ${j.agreed} questions sur ${j.counted}`)}
        </p>
        <p className="helper" style={{ margin: "4px 0 0" }}>
          {t(
            "Of the ones where it matters that you agree, and that you both answered.",
            "Parmi celles où il compte que vous soyez d’accord, et auxquelles vous avez tous deux répondu.",
          )}
        </p>
        {j.guesses > 0 && (
          <p className="helper" style={{ margin: "10px 0 0" }}>
            {t(`${j.right} of ${j.guesses} guesses about each other were right.`, `${j.right} intuitions justes sur ${j.guesses}.`)}
          </p>
        )}
      </div>

      <h2 className="ktitle" style={{ margin: "22px 0 10px" }}>
        {t("Step by step", "Étape par étape")}
      </h2>
      {j.steps.map((w) => (
        <LookoutStep key={w.key} w={w} say={(q) => localizeQuestion(q, lang, names).q} t={t} />
      ))}

      <blockquote className="pstep-verse" style={{ marginTop: 20 }}>
        <p>“{meta.verse}”</p>
        <cite>{meta.ref}</cite>
      </blockquote>

      <button className="btn pill" type="button" onClick={() => setReview(true)}>
        {t("Look back over your answers", "Revoir vos réponses")}
      </button>
      <button className="btn out" type="button" onClick={() => setKeepsake(true)}>
        {t("Take a keepsake", "Emporter un souvenir")}
      </button>

      {keepsake && (
        <ShareCard
          // No single percentage for a whole path, here or on the card.
          agreed={{ pct: null, done: j.agreed, total: j.counted }}
          known={{ pct: j.guesses ? Math.round((j.right / j.guesses) * 100) : null, done: j.right, total: j.guesses }}
          myName={myName}
          partnerName={partnerName}
          conversations={{ done: j.walked, total: j.total }}
          story={t("have finished their whole path together", "ont terminé tout leur chemin ensemble")}
          // A shared card never names a sensitive step (lib/shareTopic.ts).
          closest={closest ? shareTopic(closest.key, lang, undefined, undefined, true) : undefined}
          t={t}
          onClose={() => setKeepsake(false)}
        />
      )}
    </section>
  );
}

// One step at the Lookout: its count, and the questions you saw differently.
function LookoutStep({ w, say, t }: { w: Waypoint; say: (q: Waypoint["different"][number]["q"]) => string; t: T }) {
  const [open, setOpen] = useState(false);
  const n = w.different.length;
  const count = t(`${w.agreed} of ${w.counted} agreed`, `${w.agreed} sur ${w.counted} en accord`);
  if (!n)
    return (
      <div className="card irow lk-step">
        <span className="irow-txt">
          <span className="irow-val">{w.name}</span>
          <span className="irow-meta">{count}</span>
        </span>
      </div>
    );
  return (
    <div className="card lk-step">
      <button className="lk-step-top" type="button" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="irow-txt">
          <span className="irow-val">{w.name}</span>
          <span className="irow-meta">{count}</span>
        </span>
        <span className="lk-step-n">{open ? t("Hide", "Masquer") : t(`See ${n}`, `Voir ${n}`)}</span>
      </button>
      {open && (
        <ul className="lk-diffs">
          {w.different.map(({ q }) => (
            <li key={q.id}>{say(q)}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

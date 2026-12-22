import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { writeAnswer, keepAnswer, leaveAnswer, withdrawAnswer, writeGuess, writeImportance, clearImportance } from "../lib/session";
import { firstName, forGuess, optIndex, optValue, withNames, type Names } from "../lib/who";
import { type Question } from "../lib/questions";
import { localizeQuestion } from "../lib/questions.fr";
import { NOT_YET, isNotYet, other, type DeckData, type Role, type AnswerValue } from "../lib/scoring";
import { myAnswer, type Via } from "../lib/privacy";
import { metIn, type Place } from "../lib/progress";
import { answerWords } from "../lib/answerWords";
import { IconClose } from "../components/icons";
import { useT, useLang } from "../lib/i18n";
import { scaleSay } from "../lib/scaleLabels";
import { glideBy, useScrollMemory } from "../lib/scroll";

// Importance is asked only where a gap would actually cost the couple: the
// deeper questions it matters to agree on. Everything else silently rides the
// default so nobody is taxed on every question (brief §2b).
const asksImportance = (q: Question): boolean =>
  q.matters === true && q.type !== "open" && (Number(q.depth) >= 4 || q.id.startsWith("DEAL-"));

// Importance as three plain choices (item 12), stored as 1, 3 and 5 so the
// weighting in scoring.ts is unchanged.
const IMPORTANCE: [number, string, string][] = [
  [1, "A little", "Un peu"],
  [3, "Somewhat", "Assez"],
  [5, "A lot", "Beaucoup"],
];

type SaveState = "idle" | "saving" | "saved" | "failed";

// Saving never blocks moving on (UX laws: Doherty). Each write runs in the
// background; the header says "Saving…", then "✓ Saved", or "Not saved" with
// Try again. A failed write is kept and retried, never dropped: finishing the
// part waits until every answer is in.
function useSaveQueue() {
  const [state, setState] = useState<SaveState>("idle");
  const pending = useRef(new Set<Promise<void>>());
  const failed = useRef<{ job: () => Promise<void>; about: string }[]>([]);
  // The newest save about each thing. An older one that failed is dropped, not
  // retried: it would put back what you've since changed or passed on.
  const newest = useRef(new Map<string, () => Promise<void>>());

  const settle = () =>
    setState(failed.current.length ? "failed" : pending.current.size ? "saving" : "saved");

  const run = (job: () => Promise<void>, about: string) => {
    newest.current.set(about, job);
    failed.current = failed.current.filter((f) => f.about !== about);
    setState("saving");
    const p = job().catch(() => {
      if (newest.current.get(about) === job) failed.current.push({ job, about });
    });
    pending.current.add(p);
    void p.finally(() => {
      pending.current.delete(p);
      settle();
    });
  };

  const retry = () => {
    const jobs = failed.current;
    failed.current = [];
    jobs.forEach((f) => run(f.job, f.about));
  };

  // Resolves true once everything queued so far has saved.
  const flush = async (): Promise<boolean> => {
    while (pending.current.size) await Promise.allSettled([...pending.current]);
    return failed.current.length === 0;
  };

  return { state, run, retry, flush };
}

/** An answer as it was before this visit touched it. */
type Prior = { a: AnswerValue | null; imp: number | null; via?: Via };

type Phase = "keep" | "answer" | "guess";

// The answering flow for one part of a conversation or one step of the path
// (items 12, 15, 17): the top of the screen (bar, stones, "3 of 6", the
// question) and the bottom (importance, the main button) stay put; only the
// answers scroll between them. Guessable questions get a guess on their own
// screen. Back steps through earlier questions with your answers filled in, so
// any of them can be changed before the part is finished.
//
// A question is asked once. If you've already answered it in the other place
// (your path, or a conversation), you see your answer and keep or change it.
export default function PlayFlow({
  qs,
  deck,
  role,
  code,
  place,
  title,
  partnerName,
  names,
  bonus,
  share = false,
  lastLine,
  finishLabel,
  onComplete,
  onFinish,
  onExit,
}: {
  /** The questions to ask, in this couple's stage's words. */
  qs: Question[];
  /** The answers behind them, from the merged session (lib/privacy.ts). */
  deck: DeckData | undefined;
  role: Role;
  code: string;
  place: Place;
  /** The part's or the step's name, along the top. */
  title: string;
  partnerName: string;
  /** Both first names by role, for "which of you" questions. */
  names?: Names;
  /** A path step's extra open question, after its seven. Never scored. */
  bonus?: string;
  /** Things to share: nothing is guessed, and any question can be passed. */
  share?: boolean;
  /** The line above the button on the last question. */
  lastLine: string;
  finishLabel: string;
  /** Mark this part or step finished, once every answer has saved. */
  onComplete: () => Promise<void>;
  onFinish: () => void;
  onExit: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const saves = useSaveQueue();
  // "Judah", or the whole fallback ("your partner") before they've joined:
  // its first word alone read "what will your say?".
  const partnerFirst = firstName(partnerName);

  // What was given in this visit, so stepping back and forth never depends on
  // a save having landed yet. Falls back to what's already in the session.
  const given = useRef(
    new Map<string, { a?: AnswerValue | null; imp?: number | null; g?: AnswerValue; met?: boolean; prior?: Prior }>(),
  );
  const was = (q: Question) => {
    const v = given.current.get(q.id) ?? {};
    return {
      a: v.a !== undefined ? v.a : myAnswer(deck, q.id, role),
      // 0 is a rating you took off again (lib/privacy.ts).
      imp: v.imp !== undefined ? v.imp : (deck?.mineImportance?.[q.id] ?? deck?.importance?.[q.id]?.[role] ?? null) || null,
      g: v.g ?? deck?.guesses?.[q.id]?.[role] ?? null,
    };
  };
  const remember = (q: Question, v: { a?: AnswerValue | null; imp?: number | null; g?: AnswerValue }) =>
    given.current.set(q.id, {
      // What was there before you touched it in this visit, for pass().
      prior: { a: was(q).a, imp: was(q).imp, via: deck?.via?.[q.id] },
      ...given.current.get(q.id),
      met: true,
      ...v,
    });
  // Answered before, but not here: shown to keep or change, not asked again.
  const toKeep = (q: Question) =>
    !given.current.get(q.id)?.met && was(q).a != null && !metIn(deck, q.id, role, place);
  // Once your partner's answer is open to you there's nothing left to guess.
  const guesses = (q: Question) =>
    !share && !!q.guessable && q.type !== "open" && deck?.answers?.[q.id]?.[other(role)] == null;
  // A stored answer as the screen holds it: an mc pick by position, "Not yet"
  // as nothing picked.
  const asPick = (q: Question, v: AnswerValue | null): AnswerValue | null =>
    v == null || isNotYet(v) ? null : q.type === "mc" ? (optIndex(q, v) ?? null) : v;

  // Start at the first question you haven't been through here. Leaving between
  // banking an answer and locking the guess used to forfeit that guess for
  // good, so if the question just before is answered but unguessed, resume
  // INTO its guess.
  const start = useMemo((): { at: number; phase: Phase } => {
    const i = qs.findIndex((q) => !metIn(deck, q.id, role, place));
    const at = i === -1 ? qs.length - 1 : i;
    const prev = qs[i === -1 ? qs.length - 1 : i - 1];
    const a = prev ? was(prev).a : null;
    if (prev && a != null && !isNotYet(a) && guesses(prev) && was(prev).g == null)
      return { at: i === -1 ? at : i - 1, phase: "guess" };
    return { at, phase: qs[at] && toKeep(qs[at]) ? "keep" : "answer" };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const first = qs[start.at];

  const [idx, setIdx] = useState(start.at);
  const [phase, setPhase] = useState<Phase>(start.phase);
  const guessPhase = phase === "guess";
  // Which way the last step went, so Back glides in from the left and Next
  // from the right: you can tell where you are without reading the count.
  const [dir, setDir] = useState<"fwd" | "back">("fwd");
  const [pendAns, setPendAns] = useState<AnswerValue | null>(() => (first ? asPick(first, was(first).a) : null));
  const [pendImp, setPendImp] = useState<number | null>(() => (first ? was(first).imp : null));
  // The importance shown came from an earlier visit, not a tap just now.
  const [impEarlier, setImpEarlier] = useState(() => !!first && was(first).imp != null);
  const [pendGuess, setPendGuess] = useState<AnswerValue | null>(null);
  const [finishing, setFinishing] = useState(false);

  // Open question `i`, on its answer or its guess, with what was given before.
  const open = (i: number, to?: Phase, way: "fwd" | "back" = "fwd") => {
    const q = qs[i];
    setDir(way);
    const w = was(q);
    setIdx(i);
    setPhase(to ?? (toKeep(q) ? "keep" : "answer"));
    setPendAns(asPick(q, w.a));
    setPendImp(w.imp);
    setImpEarlier(w.imp != null);
    setPendGuess(asPick(q, w.g));
  };

  // Closed while the last answers were still saving (offline, say): the part is
  // still marked done, but you're somewhere else now, so nothing moves you.
  const here = useRef(true);
  useEffect(() => {
    here.current = true;
    return () => {
      here.current = false;
    };
  }, []);

  const finish = async () => {
    setFinishing(true);
    // Every answer must be in before the part is marked done: finishing is
    // what shares them.
    if (!(await saves.flush())) {
      setFinishing(false);
      return;
    }
    try {
      await onComplete();
      if (here.current) onFinish();
    } catch {
      setFinishing(false);
      saves.run(onComplete, "done");
    }
  };

  const advance = (fromIdx: number) => {
    if (fromIdx + 1 >= qs.length) {
      void finish();
      return;
    }
    open(fromIdx + 1);
  };

  // Back: from a guess to its own answer; from an answer to the screen before
  // it, which is the previous question's guess when it had one.
  const canBack = guessPhase || idx > 0;
  const back = () => {
    setDir("back");
    if (guessPhase) {
      setPhase("answer");
      return;
    }
    if (idx === 0) return;
    const p = qs[idx - 1];
    const a = was(p).a;
    open(idx - 1, guesses(p) && a != null && !isNotYet(a) ? "guess" : undefined, "back");
  };

  const screen = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const view = `${idx}:${phase}`;
  // If the screen is ever taller than the phone (very large text), each
  // question still opens at the top.
  useScrollMemory(view, undefined, screen);
  const below = useMoreBelow(body, view);
  // The first time you scroll a long answer list, the question glides up
  // and settles smaller to give the answers room (Dave, Nov 2026). It stays
  // that way for this question, so it never bounces back.
  const [compact, setCompact] = useState(false);
  useEffect(() => setCompact(false), [view]);
  useEffect(() => {
    if (!compact && below.up) setCompact(true);
  }, [below.up, compact]);

  // Choosing an answer opens "How much does this matter?" above the button,
  // which shortens the answer area: keep the answer just chosen in view.
  const cur = qs[idx];
  const impOpen = !!cur && phase === "answer" && pendAns != null && asksImportance(cur);
  useEffect(() => {
    if (!impOpen) return;
    const id = requestAnimationFrame(() => {
      const b = body.current;
      const sel = b?.querySelector(".sel, .orbsay-text");
      if (!b || !sel) return;
      const hidden = sel.getBoundingClientRect().bottom + 8 - b.getBoundingClientRect().bottom;
      if (hidden > 0 && b.clientHeight > 0) glideBy(b, hidden);
    });
    return () => cancelAnimationFrame(id);
  }, [impOpen, idx]);

  if (!qs[idx]) return null;
  const localized = localizeQuestion(qs[idx], lang);
  const q = withNames(localized, names ?? { host: "", guest: "" });
  // An mc pick is held as its position; it's stored as who was picked on a
  // "which of you" question (lib/who.ts).
  const stored = (v: AnswerValue): AnswerValue => (q.type === "mc" ? optValue(q, v as number) : v);
  const last = idx === qs.length - 1;
  const isBonus = q.id === bonus;
  const scoredCount = qs.length - (bonus ? 1 : 0);

  const before: Via | undefined = deck?.via?.[q.id];
  const earlier = was(q).a;

  // After your answer: the guess, when there's one to make, else the next.
  const onward = (answer: AnswerValue, always: boolean) => {
    if (guesses(q) && !isNotYet(answer) && (always || was(q).g == null)) {
      setDir("fwd");
      setPhase("guess");
      setPendGuess(asPick(q, was(q).g));
    } else {
      advance(idx);
    }
  };

  const submitAnswer = () => {
    if (pendAns == null || finishing) return;
    const value = stored(pendAns);
    const imp = asksImportance(q) ? pendImp : null;
    const hadImp = was(q).imp != null;
    saves.run(async () => {
      await writeAnswer(code, q.id, role, value, place, before);
      if (imp != null) await writeImportance(code, q.id, imp);
      else if (hadImp) await clearImportance(code, q.id);
    }, q.id);
    remember(q, { a: value, imp });
    onward(value, true);
  };

  const keep = () => {
    if (earlier == null || finishing) return;
    saves.run(() => keepAnswer(code, q.id, role, place, before), q.id);
    remember(q, {});
    onward(earlier, false);
  };

  // "Not yet": a deliberate, unscored answer (only on flagged questions). It
  // banks a sentinel and moves on: there's nothing to weight or predict.
  const answerNotYet = () => {
    saves.run(() => writeAnswer(code, q.id, role, NOT_YET, place, before), q.id);
    remember(q, { a: NOT_YET });
    advance(idx);
  };

  // Pass (or skip): nothing you've said here is kept, and your partner isn't
  // told. An answer given here is taken out again; if it had already opened, it
  // stays as it opened and a change you'd made to it is dropped. Skipping an
  // open question you answered in the other place (your path, say) leaves it
  // there, as it was before this visit; so does one from before we kept where
  // (no `via`) that isn't open yet. Passing on something to share doesn't:
  // you've said you'd rather not, so it goes from both.
  const pass = () => {
    const p = given.current.get(q.id)?.prior ?? { a: earlier, imp: was(q).imp, via: before };
    const elsewhere: Place = place === "path" ? "talk" : "path";
    const isOpen = deck?.answers?.[q.id]?.[role] != null && deck.answers[q.id]?.[other(role)] != null;
    const notOnlyHere = p.via === elsewhere || p.via === "both" || (p.via == null && !isOpen);
    if (!q.disclosure && !share && p.a != null && notOnlyHere) {
      const { a, imp } = p;
      if (before !== elsewhere || a !== earlier || imp !== was(q).imp) {
        saves.run(() => leaveAnswer(code, q.id, a, imp, elsewhere), q.id);
        remember(q, { a, imp });
      }
      return advance(idx);
    }
    const a = isOpen ? (deck!.answers![q.id]![role] as AnswerValue) : null;
    const imp = isOpen ? (deck?.importance?.[q.id]?.[role] ?? null) : null;
    if (earlier != null && (earlier !== a || was(q).imp !== imp)) {
      saves.run(() => withdrawAnswer(code, q.id), q.id);
      remember(q, { a, imp });
    }
    advance(idx);
  };

  const lockGuess = () => {
    if (pendGuess == null) return;
    const value = stored(pendGuess);
    saves.run(() => writeGuess(code, q.id, value), `${q.id} guess`);
    remember(q, { g: value });
    advance(idx);
  };

  // Back sits at the bottom left, beside the main button, where the thumb is.
  const backBtn = canBack ? (
    <button className="btn out backsq" type="button" onClick={back} aria-label={t("Back to the previous question", "Revenir à la question précédente")}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
        <path d="M14.5 6l-6 6 6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  ) : null;

  // The header, after Dateasy (Dave, Nov 2026): close in a circle, the part's
  // name, and Skip where a question can be skipped; then "Question 3 of 7"
  // over one segment per question, and what happened to the last answer.
  const skipBtn = (label: string, onClick: () => void) => (
    <button className="ptop-skip" type="button" onClick={onClick} disabled={finishing}>
      {label}
    </button>
  );
  const header = (skip?: ReactNode) => (
    <div className="phead">
      <div className="ptop">
        <button className="pcircle" type="button" onClick={onExit} aria-label={t("Close and go home", "Fermer et revenir à l’accueil")}>
          <IconClose size={20} />
        </button>
        <span className="ptop-title">{title}</span>
        <span className="ptop-right">{skip}</span>
      </div>
      <div className="qcount">
        <span>
          {isBonus
            ? t("One more, to talk about", "Une dernière, pour en parler")
            : t(`Question ${idx + 1} of ${scoredCount}`, `Question ${idx + 1} sur ${scoredCount}`)}
        </span>
        {/* The live region stays put; the words inside are keyed so each
            change blurs in (design hack 7) and is still announced. */}
        <span className={`savestate ${saves.state}`} role="status">
          <span key={saves.state} className="swap-in">
            {saves.state === "saving"
              ? t("Saving…", "Enregistrement…")
              : saves.state === "saved"
                ? t("✓ Saved", "✓ Enregistré")
                : saves.state === "failed"
                  ? t("! Not saved", "! Non enregistré")
                  : ""}
          </span>
        </span>
      </div>
      <div className="qstones" aria-hidden="true">
        {qs.map((_, i) => (
          <i
            key={i}
            className={i < idx ? "full" : i === idx ? (guessPhase ? "half cur" : "cur") : ""}
          />
        ))}
      </div>
      {saves.state === "failed" && (
        <div className="savefail" role="alert">
          <span>
            {t(
              "Your last answer didn’t save. You can keep going.",
              "Votre dernière réponse n’a pas été enregistrée. Vous pouvez continuer.",
            )}
          </span>
          <button className="btn out" type="button" onClick={saves.retry}>
            {t("Try again", "Réessayer")}
          </button>
        </div>
      )}
    </div>
  );

  // Passing: an open question costs nothing to skip. Anything to share about
  // your past or your body can be passed, and nobody is told.
  const skip =
    share || q.disclosure
      ? skipBtn(t("Pass", "Passer"), pass)
      : q.type === "open" && !q.notYet
        ? skipBtn(t("Skip", "Passer"), pass)
        : undefined;

  if (phase === "keep" && earlier != null) {
    return (
      <section ref={screen} className="playscreen pfix pfull">
        {header(skip)}
        <div key={`${q.id}-keep`} className={`qcard qframe glide-in${dir === "back" ? " from-left" : ""}`}>
          <div className="qhead">
            <p className="eyebrow" style={{ margin: "0 0 6px" }}>
              {before === "path"
                ? t("You answered this in your path", "Vous y avez répondu dans votre chemin")
                : before === "talk"
                  ? t("You answered this in a conversation", "Vous y avez répondu dans une conversation")
                  : t("You’ve answered this before", "Vous y avez déjà répondu")}
            </p>
            <div className={qtextClass(q.q)}>{q.q}</div>
          </div>
          <div ref={body} className={bodyClass(below)}>
            <div className="yousaid">
              <div className="eyebrow">{t("Your answer", "Votre réponse")}</div>
              <div className="yousaid-val">{answerWords(q, earlier, t)}</div>
            </div>
            <p className="helper" style={{ marginTop: 14 }}>
              {t("Is this still your answer?", "Est-ce toujours votre réponse ?")}
            </p>
          </div>
          <MoreBelow below={below} />
        </div>
        <div className="playfoot">
          <button className="btn out" type="button" onClick={() => setPhase("answer")} disabled={finishing}>
            {t("Change it", "La changer")}
          </button>
          <div className="playfoot-row">
            {backBtn}
            <button className={finishing ? "btn busy" : "btn"} type="button" onClick={keep} disabled={finishing}>
              {finishing ? t("Saving your answers…", "Enregistrement de vos réponses…") : t("Keep my answer", "Garder ma réponse")}
            </button>
          </div>
        </div>
      </section>
    );
  }

  if (guessPhase) {
    // The question about your partner where it names them (qGuess), with the
    // choices in their words; otherwise the question as they were asked it.
    const gq = forGuess(q);
    // "You" marks your own pick only where it means the same from their side
    // (not on "When Judah makes time for me", which is now "When Sarah…").
    const sameWords = JSON.stringify([q.opts, q.lo, q.hi, q.steps]) === JSON.stringify([gq.opts, gq.lo, gq.hi, gq.steps]);
    return (
      <section ref={screen} className="playscreen pfix pfull">
        {header(skipBtn(t("Skip", "Passer"), () => advance(idx)))}
        <div key={`${q.id}-guess`} className={`qcard qframe ${dir === "back" ? "glide-in from-left" : "pane-in"} guesscard${compact ? " compact" : ""}`}>
          <div className="qhead">
            <div className="guesshead">
              <span className="badge honey">&#10022; {t("Guess", "Devinez")}</span>
              <span>
                {q.qGuess ? (
                  <>
                    {t("Guess ", "Devinez la réponse de ")}
                    <span className="guessname">{partnerFirst}</span>
                    {t("’s answer", "")}
                  </>
                ) : (
                  <>
                    <span className="guessname">{partnerFirst}</span>
                    {t(" was asked:", " a reçu la question :")}
                  </>
                )}
              </span>
            </div>
            <div className={qtextClass(gq.q)}>{gq.q}</div>
          </div>
          {/* Your own answer is marked in place ("You"), so the guess is made
              beside it; Back changes it. */}
          <div ref={body} className={bodyClass(below)}>
            <QuestionInput q={gq} value={pendGuess} guess mine={sameWords ? pendAns : null} onPick={setPendGuess} />
          </div>
          <MoreBelow below={below} />
        </div>
        <div className="playfoot">
          <div className="playfoot-row">
            {backBtn}
            <button className="btn pill" type="button" disabled={pendGuess == null} onClick={lockGuess}>
              {t("That’s my guess →", "Je valide →")}
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={screen} className="playscreen pfix pfull">
      {header(skip)}
      <div key={q.id} className={`qcard qframe glide-in${dir === "back" ? " from-left" : ""}${compact ? " compact" : ""}`}>
        <div className="qhead">
          {isBonus && (
            <p className="helper" style={{ margin: "0 0 6px" }}>
              {t("Just to talk about. It is never scored.", "Juste pour en parler. Elle n’est jamais comptée.")}
            </p>
          )}
          <div className={qtextClass(q.q)}>{q.q}</div>
        </div>
        <div ref={body} className={bodyClass(below)}>
          <QuestionInput q={q} value={pendAns} onPick={setPendAns} />
        </div>
        <MoreBelow below={below} />
      </div>
      <div className="playfoot">
        {/* Importance sits with the button, so it's always in view; it opens
            once they've chosen. Leaving it is a valid skip. */}
        {impOpen && (
          <div className="impfoot">
            <div className="impinline-head">
              <span>{t("How much does this matter to you?", "À quel point est-ce important pour vous ?")}</span>
              <span className="impinline-opt">
                {pendImp != null && impEarlier
                  ? t("Your earlier answer", "Votre réponse précédente")
                  : t("Optional", "Facultatif")}
              </span>
            </div>
            {/* A soft segmented control, so it never reads as a second main
                button. Tapping the chosen one clears it. */}
            <div className="impseg" role="group">
              {IMPORTANCE.map(([v, en, fr]) => (
                <button
                  key={v}
                  type="button"
                  className={pendImp === v ? "on" : ""}
                  aria-pressed={pendImp === v}
                  onClick={() => {
                    setImpEarlier(false);
                    setPendImp(pendImp === v ? null : v);
                  }}
                >
                  {t(en, fr)}
                </button>
              ))}
            </div>
          </div>
        )}
        {last && (
          <p className="lastline">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M4 5h16v10H9l-5 4V5z"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinejoin="round"
              />
            </svg>
            {lastLine}
          </p>
        )}
        <div className="playfoot-row">
          {backBtn}
          {q.notYet ? (
            <button className="btn ghost" type="button" onClick={answerNotYet} disabled={finishing}>
              {t("Not yet", "Pas encore")}
            </button>
          ) : null}
          <button
            className={finishing ? "btn busy" : "btn"}
            type="button"
            disabled={pendAns == null || finishing}
            onClick={submitAnswer}
          >
            {finishing
              ? t("Saving your answers…", "Enregistrement de vos réponses…")
              : last
                ? finishLabel
                : q.type === "rank"
                  ? t("This is my order →", "C’est mon ordre →")
                  : t("Next →", "Suivant →")}
          </button>
        </div>
      </div>
    </section>
  );
}

function QuestionInput({
  q,
  value,
  guess,
  mine,
  onPick,
}: {
  q: Question;
  value: AnswerValue | null;
  guess?: boolean;
  /** On a guess: your own answer, marked "You" in place. */
  mine?: AnswerValue | null;
  onPick: (v: AnswerValue | null) => void;
}) {
  const t = useT();
  const lang = useLang();
  const you = t("You", "Vous");
  if (q.type === "scale") {
    const n = value == null ? null : Number(value);
    const m = mine == null ? null : Number(mine);
    return (
      <>
        <div className="slabels">
          <span>{q.lo}</span>
          <span style={{ textAlign: "right" }}>{q.hi}</span>
        </div>
        <div className="scale" role="group" aria-label={q.q}>
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              className={`orb${value === i ? " sel" : ""}${m === i ? " mine" : ""}`}
              onClick={() => onPick(i)}
              aria-pressed={value === i}
              aria-label={`${i}: ${scaleSay(q, i, lang)}${m === i ? ` (${you})` : ""}`}
            >
              {/* Five rings, deeper toward the top end; the chosen one fills
                  and takes a tick. */}
              {value === i && (
                <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
                  <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </button>
          ))}
        </div>
        {m != null && (
          <div className="orbyou" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <span key={i}>{m === i ? you : ""}</span>
            ))}
          </div>
        )}
        {/* What the chosen point means, in one line, in a bubble sized to its
            words that points up at its orb. */}
        <div className="orbsay" aria-live="polite">
          <div className="orbsay-carets" aria-hidden="true">
            {[1, 2, 3, 4, 5].map((i) => (
              <span key={i} className="orbsay-cell">
                {value === i && <span className="caret" />}
              </span>
            ))}
          </div>
          {n != null && (
            <p key={n} className={`orbsay-text p${n}`}>
              {scaleSay(q, n, lang)}
            </p>
          )}
        </div>
      </>
    );
  }
  if (q.type === "open") {
    return (
      <textarea
        className="ta"
        aria-label={q.q}
        placeholder={t(
          "Write as much or as little as you like…",
          "Écrivez autant ou aussi peu que vous le souhaitez…",
        )}
        value={(value as string) ?? ""}
        onChange={(e) => onPick(e.target.value.trim() === "" ? null : e.target.value)}
      />
    );
  }
  if (q.type === "rank") return <RankInput q={q} initial={value as string | null} onPick={onPick} />;
  // mc
  return (
    <div role="group" aria-label={q.q}>
      {q.opts?.map((o, i) => (
        <button
          key={i}
          type="button"
          className={`opt${guess ? " guess" : ""}${value === i ? " sel" : ""}${mine === i ? " mine" : ""}`}
          onClick={() => onPick(i)}
          aria-pressed={value === i}
        >
          <span className="opt-t">{o}</span>
          {mine === i && <span className="youtag">{you}</span>}
          <span className="dot" />
        </button>
      ))}
    </div>
  );
}

// Rank (feedback 19): tap the options in order and each takes the next
// number; the last one left is numbered for you. Tap a numbered one to take it
// out (the rest close up), or start again. Stored as the option positions in
// order, most important first ("2,0,1,3"); coming back shows the order given.
function RankInput({
  q,
  initial,
  onPick,
}: {
  q: Question;
  initial: string | null;
  onPick: (v: AnswerValue | null) => void;
}) {
  const t = useT();
  const n = q.opts?.length ?? 0;
  const [order, setOrder] = useState<number[]>(() => {
    const prev = (initial ?? "").split(",").map(Number);
    const ok = prev.length === n && [...prev].sort((a, b) => a - b).every((v, i) => v === i);
    return ok ? prev : [];
  });
  useEffect(() => {
    onPick(order.length === n ? order.join(",") : null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [order]);
  const tap = (oi: number) =>
    setOrder((o) => {
      if (o.includes(oi)) return o.filter((x) => x !== oi);
      const next = [...o, oi];
      if (next.length === n - 1) next.push(...Array.from({ length: n }, (_, i) => i).filter((i) => !next.includes(i)));
      return next;
    });
  // A question that sets its own order ("Put your least favourite first")
  // isn't contradicted by the usual one.
  const ownOrder = q.q.endsWith(" first.");
  return (
    <>
      <div className="rankhelp">
        <p className="helper">
          {ownOrder
            ? t("Tap them in order.", "Touchez-les dans l’ordre.")
            : t("Tap them in order, most important first.", "Touchez-les dans l’ordre, le plus important en premier.")}
        </p>
        {order.length > 0 && (
          <button type="button" className="rankreset" onClick={() => setOrder([])}>
            {t("Start again", "Recommencer")}
          </button>
        )}
      </div>
      <div role="group" aria-label={q.q}>
        {q.opts?.map((label, oi) => {
          const pos = order.indexOf(oi);
          return (
            <button
              key={oi}
              type="button"
              className={`opt rankpick${pos >= 0 ? " ranked" : ""}`}
              onClick={() => tap(oi)}
              aria-pressed={pos >= 0}
              aria-label={pos >= 0 ? t(`${label}: number ${pos + 1}`, `${label} : numéro ${pos + 1}`) : label}
            >
              <span key={pos} className={`rankno${pos >= 0 ? " on" : ""}`} aria-hidden="true">
                {pos >= 0 ? pos + 1 : ""}
              </span>
              <span className="opt-t">{label}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}

// Longer questions step down a size so the answers keep most of the screen.
function qtextClass(text: string): string {
  return text.length > 90 ? "qtext qtext-long" : "qtext";
}

type Below = { hidden: boolean; up: boolean; reveal: () => void };

// The answers' scrolling area fades at whichever edge has more beyond it:
// the bottom while there's more below (with "More below"), the top once
// you've scrolled down.
const bodyClass = (b: Below) => `qbody${b.hidden ? " more" : ""}${b.up ? " up" : ""}`;

// Do the answers run on past the edges of their scrolling area? Checked as it
// scrolls, resizes, or its contents change.
function useMoreBelow(body: RefObject<HTMLElement | null>, key: string): Below {
  const [hidden, setHidden] = useState(false);
  const [up, setUp] = useState(false);
  useLayoutEffect(() => {
    const b = body.current;
    if (!b) return;
    const check = () => {
      setHidden(b.scrollHeight - b.scrollTop - b.clientHeight > 8);
      setUp(b.scrollTop > 8);
    };
    check();
    b.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(check) : null;
    ro?.observe(b);
    for (const c of Array.from(b.children)) ro?.observe(c);
    return () => {
      b.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return {
    hidden,
    up,
    reveal: () => {
      const b = body.current;
      if (b) glideBy(b, Math.round(b.clientHeight * 0.7));
    },
  };
}

function MoreBelow({ below }: { below: Below }) {
  const t = useT();
  if (!below.hidden) return null;
  return (
    <button type="button" className="morebelow" onClick={below.reveal}>
      {t("More below", "Voir la suite")}
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

import { useEffect, useRef, useState } from "react";
import { Bookmark, ChevronLeft, ChevronRight } from "lucide-react";
import { lvlQs, nLevels, partName, partNo } from "../lib/leveling";
import { useAud } from "../lib/audContext";
import {
  overall,
  knowScore,
  agreeBasis,
  agreeQuestions,
  MIN_BASIS,
  isNotYet,
  other,
  scoreQ,
  jointQuestions,
  type DeckData,
  type Role,
  type Verdict,
} from "../lib/scoring";
import { deckOf, type Question } from "../lib/questions";
import { celebrationTier } from "../lib/celebrate";
import { defaultFinish, shareFinishes } from "../lib/ceremony";
import { iconLine } from "../lib/iconLine";
import { RevealCeremony, type CeremonyRow } from "./RevealCeremony";
import { revealWords, type Pick } from "../lib/reveal";
import { ScoreShare } from "../components/ScoreShare";
import { shareTopic } from "../lib/shareTopic";
import { isPinned, talkStateOf } from "../lib/talks";
import { changeOpenAnswer, writeTalkPin } from "../lib/session";
import { deckName, localizeQuestion } from "../lib/questions.fr";
import { firstName, withNames } from "../lib/who";
import { AnswerList, AnswerNotes, AnswerPage, Note, type Filter, type Kind } from "../components/AnswerPage";
import { ChangeAnswer, type Change } from "../components/ChangeAnswer";
import { HowScores } from "../components/HowScores";
import { IconClose } from "../components/icons";
import { MoreBelow, useMoreBelow } from "../components/MoreBelow";
import { toneFor } from "../components/Avatar";
import { useT, useLang } from "../lib/i18n";

// Display labels for each verdict when the language is French.
const VERDICT_FR: Record<Verdict, string> = {
  Agreed: "D’accord",
  Close: "Proche",
  "Worth a chat": "À discuter",
  Complementary: "Complémentaire",
  Shared: "Partagé",
};

/** Up to this many questions get a step each; more share one bar. */
const MAX_STEPS = 12;

/** An answer you've just changed here: how the save went, what to try again,
 *  and the score as it was, so the card can say when it moved. */
interface Changed {
  state: "saving" | "saved" | "failed";
  change: Change;
  from: number | null;
}

// Level reveal: the shared alignment score plus a per-question breakdown.
// Both partners see the same number (it only unlocks once both have finished).
export default function RevealScreen({
  slug,
  level,
  role,
  deck,
  onDone,
  myName,
  partnerName,
  myPhoto,
  partnerPhoto,
  questions,
  review = false,
  code,
  talkFirst = false,
  title,
  pick,
  shareKey,
  unscored = false,
  counts: countsOnly = false,
}: {
  /** Things to share: what you each said, with no score and no verdicts. */
  unscored?: boolean;
  /** The whole path: counts, never one percentage over the lot. */
  counts?: boolean;
  /** The line and verse the server picked when this part opened (lib/reveal.ts). */
  pick?: Pick;
  /** For a Path step: its key, so a shared card names it safely. */
  shareKey?: string;
  slug: string;
  level: number;
  role: Role;
  deck: DeckData | undefined;
  onDone: () => void;
  myName: string;
  partnerName: string;
  /** Each of your photos, when you have one (shared in the session). */
  myPhoto?: string;
  partnerPhoto?: string;
  // Review mode passes the whole deck's questions so a finished deck can be
  // reopened to see the full per-question breakdown (what each of you answered).
  questions?: Question[];
  review?: boolean;
  // The session code enables the talk loop on each card. Omitted where there's
  // no session to write to (the onboarding preview reveal).
  code?: string;
  // Opened from Together to see where you differ — lead with the differences
  // instead of making the couple hunt through the agreed cards for them.
  talkFirst?: boolean;
  // The Path reuses this screen with a custom question list that spans decks, so
  // it passes an explicit eyebrow title instead of a single deck name.
  title?: string;
}) {
  const t = useT();
  const lang = useLang();
  const aud = useAud();
  const qs = questions ?? lvlQs(slug, level, aud);
  const data = deck ?? {};
  const pct = overall(qs, data, role);
  const basis = agreeBasis(qs, data);
  // Both names by role for "which of you" questions (same order on both phones).
  const names = {
    host: role === "host" ? myName : partnerName,
    guest: role === "guest" ? myName : partnerName,
    me: role,
  };
  const know = knowScore(qs, data, role);
  // Only questions where agreement matters count, or read as a difference.
  // On the rest, a different answer is just something to know.
  const counted = new Set(unscored ? [] : agreeQuestions(qs, data).map((q) => q.id));
  const joint = jointQuestions(qs, data);
  // Both answered, at least one with "Not yet": shown, never scored.
  const notYet = qs.filter((q) => {
    const a = data.answers?.[q.id];
    return a?.host != null && a?.guest != null && (isNotYet(a.host) || isNotYet(a.guest));
  });
  // One page each, in the order asked; from Together, where you differ first.
  // The order is the one you opened it in: one you change stays where it is.
  const VERDICT_ORDER: Record<Verdict, number> = { "Worth a chat": 0, Close: 1, Complementary: 2, Agreed: 3, Shared: 4 };
  const here = new Set([...joint, ...notYet].map((q) => q.id));
  const [firstRank] = useState(
    () => new Map(qs.map((q) => [q.id, counted.has(q.id) ? VERDICT_ORDER[scoreQ(q, data, role).verdict] : 5])),
  );
  const asked = qs.filter((q) => here.has(q.id));
  const pages = talkFirst ? [...asked].sort((a, b) => (firstRank.get(a.id) ?? 5) - (firstRank.get(b.id) ?? 5)) : asked;
  const [cur, setCur] = useState(() => pages[0]?.id);
  const [dir, setDir] = useState<"on" | "back">("on");
  const [listing, setListing] = useState(false);
  const [how, setHow] = useState(false);
  const [flash, setFlash] = useState<string | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(flashTimer.current), []);
  const body = useRef<HTMLDivElement>(null);
  const swipe = useRef<{ x: number; y: number } | null>(null);
  // A custom question list (review or Path) is single-part, so never touch the
  // deck-leveling helpers with a slug that may not be a real deck.
  const multi = questions ? false : nLevels(slug, aud) > 1;
  const hasScore = counted.size > 0 || know.made > 0;
  const [filter, setFilter] = useState<Filter>("all");

  // ---- The Level-Up moment (fresh reveals only) ----
  // The reveal and the review are now distinct screens. A fresh reveal is a
  // full-screen ceremony: the avatars meet, then the score owns the whole
  // screen (confetti >75%, denser >90%) with the know-each-other capsule —
  // and only a deliberate "See your answers" step opens the breakdown.
  // Reopening from Results/Decks goes straight to the breakdown.
  // What the ceremony counts: how far you agree, or, on a part with too few
  // questions to say, how well you guessed each other.
  const byAgree = pct != null && basis >= MIN_BASIS;
  const big = unscored ? null : byAgree ? pct : know.pct != null && know.made >= MIN_BASIS ? know.pct : null;
  // The answers screen follows the same rule: Known alone where there's no Agree
  // score, and no rings at all on too few guesses (one lucky one reads as 100%).
  const rings = !unscored && !countsOnly && big != null;
  const ceremony = !review && big != null;
  const [phase, setPhase] = useState<"ceremony" | "answers">(
    ceremony ? "ceremony" : "answers",
  );
  const below = useMoreBelow(body, `${phase}-${cur}`);
  const tier = celebrationTier(pct ?? 0);
  // The same line and verse for both of you (picked when the part opened).
  const words = revealWords(pct ?? 0, pick, `${code ?? ""}|${slug}|${level}`);
  const [sharing, setSharing] = useState(false);

  // ---- Changing your answer, once it's open to you both ----
  // Shown at once and saved behind (useSaveQueue's rule): the card and the
  // score move as you tap, and the card says how the save went.
  const [changing, setChanging] = useState<string | null>(null);
  const [changes, setChanges] = useState<Record<string, Changed>>({});
  const latest = useRef(new Map<string, Change>());
  const saveChange = (qid: string, change: Change, from: number | null) => {
    if (!code) return;
    latest.current.set(qid, change);
    const land = (state: Changed["state"]) =>
      // Changed again since: only the newest one speaks.
      latest.current.get(qid) === change && setChanges((c) => ({ ...c, [qid]: { state, change, from } }));
    land("saving");
    changeOpenAnswer(code, qid, role, change.value, change.moved, change.imp).then(
      () => land("saved"),
      () => land("failed"),
    );
  };

  // What became of an answer changed since it opened. A guess about one isn't
  // counted, and it says so.
  const changedNote = (q: Question) => {
    const mine = !!data.changed?.[q.id]?.[role];
    const theirs = !!data.changed?.[q.id]?.[other(role)];
    if (!code || (!mine && !theirs)) return null;
    const them = firstName(partnerName);
    const guesses = kindOf(q) === "share" ? undefined : data.guesses?.[q.id];
    return (
      <Note>
        {mine && theirs
          ? t("You’ve both changed your answers since this opened.", "Vous avez tous deux changé votre réponse depuis.")
          : mine
            ? guesses?.[other(role)] != null
              ? t(`You’ve changed your answer, so ${them}’s guess isn’t counted.`, `Vous avez changé votre réponse : l’intuition de ${them} n’est plus comptée.`)
              : t("You’ve changed your answer since this opened.", "Vous avez changé votre réponse depuis.")
            : guesses?.[role] != null
              ? t(`${them} has changed this answer, so your guess isn’t counted.`, `${them} a changé sa réponse : votre intuition n’est plus comptée.`)
              : t(`${them} has changed this answer since it opened.`, `${them} a changé sa réponse depuis.`)}
      </Note>
    );
  };

  const where =
    (title ?? deckName(slug, lang)) +
    (review
      ? t(" · Review", " · Récap")
      : multi
        ? t(` · Part ${partNo(slug, level, aud)} of ${nLevels(slug, aud)}`, ` · Partie ${partNo(slug, level, aud)} sur ${nLevels(slug, aud)}`)
        : "");

  if (phase === "ceremony" && big != null) {
    // The same verdict words the answers screen uses.
    const agreedKind = (v: Verdict) => v === "Agreed" || v === "Complementary" || v === "Shared";
    const say = (q: Question) => withNames(localizeQuestion(q, lang), names).q;
    const scoredQs = joint.filter((q) => counted.has(q.id));
    const rows: CeremonyRow[] = byAgree
      ? scoredQs.map((q) => {
          const v = scoreQ(q, data, role).verdict;
          return { id: q.id, text: say(q), label: t(v, VERDICT_FR[v]), agreed: agreedKind(v) };
        })
      : joint.flatMap((q) => {
          const r = scoreQ(q, data, role);
          if (!r.guessed && !r.theyGuessed) return [];
          const right = (!r.guessed || r.guessRight) && (!r.theyGuessed || r.theyGuessRight);
          return [{ id: q.id, text: say(q), label: right ? t("Guessed right", "Bien deviné") : t("A surprise", "Une surprise"), agreed: !!right }];
        });
    const nAgreed = scoredQs.filter((q) => agreedKind(scoreQ(q, data, role).verdict)).length;
    const topic = title ?? (multi ? partName(slug, level) : deckName(slug, lang));
    return (
      <>
        <RevealCeremony
          where={where}
          topic={topic}
          me={{ name: myName, photo: myPhoto, tone: toneFor(role) }}
          them={{ name: partnerName, photo: partnerPhoto, tone: toneFor(other(role)) }}
          pct={big}
          by={byAgree ? "agree" : "known"}
          rows={rows}
          agreed={nAgreed}
          toTalk={scoredQs.length - nAgreed}
          guesses={know.made ? { right: know.right, made: know.made } : null}
          finish={defaultFinish(big)}
          status={
            byAgree
              ? `${t(`You agreed ${pct} percent.`, `Vous êtes d’accord à ${pct} pour cent.`)} ${words.line}`
              : t(`You guessed ${know.right} of ${know.made} right.`, `Vous avez deviné juste ${know.right} fois sur ${know.made}.`)
          }
          onExit={onDone}
          onSeeAnswers={() => setPhase("answers")}
          onShare={byAgree ? () => setSharing(true) : undefined}
        />
        {sharing && pct != null && (
          <ScoreShare
            fields={{
              pct,
              basis,
              line: words.line,
              tier,
              topic: shareTopic(title ? (shareKey ?? slug) : slug, lang, title ? undefined : level, aud, !!title),
            }}
            names={`${myName.trim().split(/\s+/)[0]} & ${partnerName.trim().split(/\s+/)[0]}`}
            finishes={shareFinishes(pct)}
            defaultFinish={defaultFinish(pct)}
            onClose={() => setSharing(false)}
          />
        )}
      </>
    );
  }

  // ---- Your answers, one question at a time (Dave, Dec 2026) ----
  const person = (r: Role) => ({ name: names[r], photo: r === role ? myPhoto : partnerPhoto, role: r });
  const kindOf = (q: Question): Kind => (unscored || q.disclosure ? "share" : counted.has(q.id) ? "agree" : "know");
  const score = byAgree && !countsOnly && !unscored ? pct : null;
  const waiting = new Set(notYet.map((q) => q.id));
  const talkOf = (q: Question) => (code ? talkStateOf(deckOf(q.id) ?? slug, q, data, role) : undefined);
  const items = pages.map((q) => {
    const r = scoreQ(q, data, role);
    const talk = talkOf(q);
    const counts = counted.has(q.id);
    const agreed = counts && (r.verdict === "Agreed" || r.verdict === "Complementary");
    return {
      q,
      agreed,
      different: counts && !agreed,
      onList: !!talk && isPinned(talk) && !talk.closed,
      state: waiting.has(q.id)
        ? t("Not yet", "Pas encore")
        : q.type === "open" || kindOf(q) === "share"
          ? undefined
          : agreed
            ? t("Agreed", "D’accord")
            : !counts && r.score === 1
              ? t("The same", "Pareil")
              : t("Different", "Différent"),
    };
  });
  const inFilter = (k: Filter) =>
    items.filter((x) => (k === "all" ? true : k === "different" ? x.different : k === "agreed" ? x.agreed : x.onList));
  const FILTERS: [Filter, string][] = [
    ["all", t("All", "Tout")],
    ["different", t("Different", "Différent")],
    ["agreed", t("Agreed", "D’accord")],
    ["talk", t("To talk", "À aborder")],
  ];

  const at = Math.max(0, pages.findIndex((q) => q.id === cur));
  const q = pages[at] as Question | undefined;
  const go = (to: number) => {
    const next = pages[to];
    if (!next) return;
    setDir(to < at ? "back" : "on");
    setCur(next.id);
    setFlash(null);
    body.current?.scrollTo?.({ top: 0 });
  };
  const talk = q && talkOf(q);
  const saved = !!talk && isPinned(talk);
  const say = (text: string) => {
    clearTimeout(flashTimer.current);
    setFlash(text);
    flashTimer.current = setTimeout(() => setFlash(null), 3000);
  };
  // The list is shared, so it reads the same whoever added it; only the person
  // who added it can take it off again.
  const pin = () => {
    if (!q || !code || !talk) return;
    if (saved && !talk.pinnedByMe) {
      const them = firstName(partnerName);
      return say(t(`${them} added this to your talk list`, `${them} l’a ajouté à votre liste`));
    }
    void writeTalkPin(code, q.id, role, !talk.pinnedByMe);
    say(talk.pinnedByMe ? t("Taken off your talk list", "Retiré de votre liste") : t("Added to your talk list", "Ajouté à votre liste à aborder"));
  };
  const editing = changing ? qs.find((q) => q.id === changing) : undefined;
  const editingMine = editing && data.answers?.[editing.id]?.[role];
  const partLabel = [title ?? deckName(slug, lang), !review && multi ? partName(slug, level) : ""]
    .filter(Boolean)
    .join(" · ");
  const heading = hasScore && !unscored ? t("Your answers, side by side", "Vos réponses, face à face") : t("What you each said", "Ce que chacun a dit");
  const place = t(`Question ${at + 1} of ${pages.length}`, `Question ${at + 1} sur ${pages.length}`);
  const just = q && changes[q.id];
  const last = at >= pages.length - 1;

  return (
    <section className="playscreen pfix rv">
      <div className="phead">
        <div className="rv-top">
          <button className="pcircle" type="button" onClick={onDone} aria-label={t("Close and go home", "Fermer et revenir à l’accueil")}>
            <IconClose size={20} />
          </button>
          {rings ? (
            <>
              <h1 className="sr-only">{heading}</h1>
              <button className="rv-score" type="button" onClick={() => setHow(true)}>
                {byAgree && (
                  <span>
                    <b>{pct}%</b> {t("Agree", "D’accord")}
                  </span>
                )}
                {know.pct != null && (
                  <span>
                    <b>{know.pct}%</b> {t("Known", "Connus")}
                  </span>
                )}
                <span className="sr-only">{t("How scores work", "Comment fonctionnent les scores")}</span>
              </button>
            </>
          ) : (
            <h1 className="rv-title">
              {unscored ? heading : partLabel}
              {!unscored && <span className="sr-only">: {heading}</span>}
            </h1>
          )}
          {talk ? (
            <button
              className="pcircle rv-mark"
              type="button"
              aria-pressed={saved}
              aria-label={t("Talk about this", "En parler")}
              onClick={pin}
            >
              <Bookmark size={20} strokeWidth={iconLine(20)} absoluteStrokeWidth aria-hidden="true" />
            </button>
          ) : (
            <span className="rv-gap" />
          )}
        </div>
        {pages.length > 1 && (
          <button className="rv-prog" type="button" onClick={() => setListing(true)}>
            {pages.length <= MAX_STEPS ? (
              <span className="rv-steps" aria-hidden="true">
                {pages.map((p, i) => (
                  <i key={p.id} className={i <= at ? "on" : ""} />
                ))}
              </span>
            ) : (
              <>
                <span className="rv-steps" aria-hidden="true">
                  <i>
                    <b style={{ width: `${((at + 1) / pages.length) * 100}%` }} />
                  </i>
                </span>
                <span className="rv-count" aria-hidden="true">
                  {t(`${at + 1} of ${pages.length}`, `${at + 1} sur ${pages.length}`)}
                </span>
              </>
            )}
            <span className="sr-only">
              {place}. {t("See all the questions", "Voir toutes les questions")}
            </span>
          </button>
        )}
        <span className="sr-only" role="status">{pages.length > 1 && q ? place : ""}</span>
      </div>

      <div
        ref={body}
        className={`rv-body${below.hidden ? " more" : ""}`}
        onTouchStart={(e) => {
          swipe.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
        }}
        onTouchEnd={(e) => {
          const from = swipe.current;
          swipe.current = null;
          if (!from) return;
          const dx = e.changedTouches[0].clientX - from.x;
          const dy = e.changedTouches[0].clientY - from.y;
          if (Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.8) go(at + (dx < 0 ? 1 : -1));
        }}
      >
        {q ? (
          <div key={q.id} className={`rv-page glide-in${dir === "back" ? " from-left" : ""}`} data-q={q.id}>
            <AnswerPage
              q={withNames(localizeQuestion(q, lang), names)}
              mine={data.answers?.[q.id]?.[role]}
              theirs={data.answers?.[q.id]?.[other(role)]}
              r={scoreQ(q, data, role)}
              me={person(role)}
              them={person(other(role))}
              kind={kindOf(q)}
              onChange={code ? () => setChanging(q.id) : undefined}
            />
            <div className="rv-notes">
              <div role="status">
                {flash ? (
                  <Note icon="check">{flash}</Note>
                ) : just?.state === "saving" ? (
                  <Note>{t("Saving…", "Enregistrement…")}</Note>
                ) : just?.state === "saved" ? (
                  <Note icon="check">
                    {just.from != null && score != null && just.from !== score
                      ? t(`Saved. You now agree ${score}%.`, `Enregistré. Vous êtes maintenant d’accord à ${score} %.`)
                      : t("Saved", "Enregistré")}
                  </Note>
                ) : null}
              </div>
              {just?.state === "failed" && (
                <div className="savefail" role="alert">
                  <span>{t("Your new answer didn’t save.", "Votre nouvelle réponse n’a pas été enregistrée.")}</span>
                  <button className="btn out" type="button" onClick={() => saveChange(q.id, just.change, just.from)}>
                    {t("Try again", "Réessayer")}
                  </button>
                </div>
              )}
              {!flash && (
                <>
                  {changedNote(q)}
                  {waiting.has(q.id) ? (
                    <Note>{t("“Not yet” isn’t scored. You can still talk about it.", "« Pas encore » n’est pas compté. Vous pouvez en parler.")}</Note>
                  ) : (
                    <AnswerNotes q={withNames(localizeQuestion(q, lang), names)} r={scoreQ(q, data, role)} kind={kindOf(q)} partnerName={partnerName} />
                  )}
                </>
              )}
            </div>
          </div>
        ) : (
          <p className="helper center">
            {t("Nothing opened here. You can still talk about any of it.", "Rien ne s’est ouvert ici. Vous pouvez quand même en parler.")}
          </p>
        )}
      </div>

      <div className="playfoot">
        <MoreBelow below={below} />
        <div className="playfoot-row">
          {at > 0 && (
            <button className="btn out backsq" type="button" onClick={() => go(at - 1)} aria-label={t("Back to the previous question", "Revenir à la question précédente")}>
              <ChevronLeft size={22} strokeWidth={iconLine(22)} absoluteStrokeWidth aria-hidden="true" />
            </button>
          )}
          <button className="btn" type="button" onClick={last ? onDone : () => go(at + 1)}>
            {last ? (
              t("Done", "Terminé")
            ) : (
              <span className="rv-next">
                {t("Next", "Suivant")}
                <ChevronRight size={20} strokeWidth={iconLine(20)} absoluteStrokeWidth aria-hidden="true" />
              </span>
            )}
          </button>
        </div>
      </div>

      {how && (
        <HowScores
          agree={{ pct: byAgree ? pct : null, basis }}
          known={{ pct: know.pct, right: know.right, made: know.made }}
          onClose={() => setHow(false)}
        />
      )}
      {listing && (
        <AnswerList
          where={partLabel}
          rows={inFilter(filter).map((x) => ({
            id: x.q.id,
            text: withNames(localizeQuestion(x.q, lang), names).q,
            state: x.state,
            onList: x.onList,
          }))}
          current={q?.id}
          filters={counted.size ? FILTERS.map(([key, label]) => ({ key, label, n: inFilter(key).length })) : []}
          filter={filter}
          onFilter={setFilter}
          onPick={(id) => {
            setListing(false);
            go(pages.findIndex((x) => x.id === id));
          }}
          onClose={() => setListing(false)}
        />
      )}
      {editing && editingMine != null && (
        <ChangeAnswer
          key={editing.id}
          q={withNames(localizeQuestion(editing, lang), names)}
          mine={editingMine}
          imp={data.importance?.[editing.id]?.[role] ?? null}
          partnerName={partnerName}
          counts={
            score != null &&
            !!editing.matters &&
            editing.type !== "open" &&
            !isNotYet(data.answers?.[editing.id]?.[other(role)])
          }
          onSave={(c) => {
            saveChange(editing.id, c, score);
            setChanging(null);
          }}
          onClose={() => setChanging(null)}
        />
      )}
    </section>
  );
}

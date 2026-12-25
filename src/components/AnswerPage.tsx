import { useState, type CSSProperties, type ReactNode } from "react";
import { Check, Pencil, Sparkle } from "lucide-react";
import { Avatar, toneFor } from "./Avatar";
import { Sheet } from "./Sheet";
import { useEdgeFade } from "../hooks/useEdgeFade";
import { answerText } from "../lib/discoveries";
import { scaleText, scaleWord } from "../lib/answerWords";
import { iconLine } from "../lib/iconLine";
import { useT } from "../lib/i18n";
import { ASKS_HOW_SEEN, type Question } from "../lib/questions";
import { inMyFrame, isMirror, isNotYet, type AnswerValue, type Role, type ScoreResult } from "../lib/scoring";
import { asTheirs, firstName, optText } from "../lib/who";

/** "agree": agreement matters and counts. "know": the same or different is just
 *  something to know. "share": what you each said, nothing more. */
export type Kind = "agree" | "know" | "share";

export interface Person {
  name: string;
  photo?: string;
  role: Role;
}

const line = (size: number) => ({ size, strokeWidth: iconLine(size), absoluteStrokeWidth: true, "aria-hidden": true }) as const;

/** One small line under the answers. */
export function Note({ icon, children }: { icon?: "check" | "spark" | "pencil"; children: ReactNode }) {
  return (
    <p className="rv-note">
      {icon === "check" ? <Check {...line(16)} /> : icon === "spark" ? <Sparkle {...line(16)} /> : icon === "pencil" ? <Pencil {...line(16)} /> : null}
      <span>{children}</span>
    </p>
  );
}

// One question, once you've both answered (Dave, Dec 2026): the question and
// its line on a card, and your two answers as messages on the page under it.
// Yours is on the right and theirs on the left; the host is always mauve and
// the guest always white. Each of you is pictured once: on the line, or beside
// your message where there's no line.
export function AnswerPage({
  q,
  mine,
  theirs,
  r,
  me,
  them,
  kind,
  steps,
  onChange,
}: {
  /** With both names filled in (lib/who.ts withNames). */
  q: Question;
  mine: AnswerValue | undefined;
  theirs: AnswerValue | undefined;
  /** A two-ended scale or a rating: what you each said about the other, and
   *  where you each expected to be put. */
  steps?: Steps;
  r: ScoreResult;
  me: Person;
  them: Person;
  kind: Kind;
  /** Absent where there's no session to write to: read-only. */
  onChange?: () => void;
}) {
  const t = useT();
  const tq = asTheirs(q);
  const waiting = isNotYet(mine) || isNotYet(theirs);
  const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1);
  const say = (as: Question, v: AnswerValue | undefined): string => {
    if (v == null) return "—";
    if (isNotYet(v)) return t("Not yet", "Pas encore");
    if (as.type === "open") return String(v);
    if (as.type === "scale") return scaleText(as, v, t);
    if (as.type === "rank") return cap(answerText(as, v));
    return optText(as, v) ?? "—";
  };
  const mySay = say(q, mine);
  const theirSay = say(tq, theirs);
  const track = q.type === "scale" && !waiting;
  // One message from you both only when it's the same answer in the same words.
  const same = mine === theirs && mySay === theirSay && q.type !== "open" && q.type !== "rank" && !(track && isMirror(q));
  const pen = onChange && (
    <button type="button" className="rv-pen" onClick={onChange} aria-label={t("Change my answer", "Changer ma réponse")}>
      <Pencil {...line(18)} />
    </button>
  );
  const face = (p: Person, size: number) => <Avatar name={p.name} photo={p.photo} tone={toneFor(p.role)} size={size} />;
  if (q.format && steps && !waiting && mine != null && theirs != null)
    return <ThreeStep q={q} tq={tq} mine={mine} theirs={theirs} steps={steps} me={me} them={them} pen={pen} say={say} />;
  const bubble = (p: Person, text: string, own: boolean) => (
    <div className={`rv-row${own ? " own" : ""}`}>
      {!track && face(p, 40)}
      <div className={`rv-bubble ${p.role}`}>
        <div className="rv-said">
          <span className="rv-who">{own ? t("You", "Vous") : firstName(p.name)}</span>
          <span className="rv-text">{text}</span>
        </div>
        {own && pen}
      </div>
    </div>
  );

  return (
    <>
      <div className="rv-card">
        <h2 className={q.q.length > 60 ? "rv-q long" : "rv-q"}>{q.q}</h2>
        {track && <Line q={q} mine={mine} theirs={theirs} label={`${me.name}: ${mySay}. ${them.name}: ${theirSay}.`} me={me} them={them} face={face} />}
        {/* 110 questions carry a verse anchor: on a difference, shared ground
            to start from. */}
        {q.ref && kind === "agree" && !waiting && r.verdict === "Worth a chat" && <p className="rv-ref">{q.ref}</p>}
      </div>
      <div className="rv-answers">
        {same ? (
          <div className="rv-same">
            {!track && (
              <span className="rv-pair">
                {face(me, 72)}
                {face(them, 72)}
              </span>
            )}
            <span className="rv-both">
              {isNotYet(mine) || q.type === "scale" ? t("You both said", "Vous avez tous deux dit") : t("You both chose", "Vous avez tous deux choisi")}
            </span>
            <span className="rv-text">{mySay}</span>
            {pen}
          </div>
        ) : q.type === "rank" && !waiting && r.A && r.B ? (
          <Ranks q={q} A={r.A} B={r.B} me={me} them={them} face={face} pen={pen} />
        ) : (
          <>
            {bubble(me, mySay, true)}
            {bubble(them, theirSay, false)}
          </>
        )}
      </div>
    </>
  );
}

export interface Steps {
  /** What you said about your partner, and they about you. */
  myGuess?: AnswerValue;
  theirGuess?: AnswerValue;
  /** Where you expected your partner to put you, and they you. */
  myExpect?: AnswerValue;
  theirExpect?: AnswerValue;
}

// A two-ended scale or a rating (Dave, Dec 2026): one of you at a time, on the
// same five circles as the question. A ring in each one's colour, pulsing in
// turn, for what you said about yourself and what the other said about you;
// a dashed ring for what you expected them to say (Dave, 25 Dec).
// No totals, and never the two of you side by side.
function ThreeStep({
  q,
  tq,
  mine,
  theirs,
  steps,
  me,
  them,
  pen,
  say,
}: {
  q: Question;
  tq: Question;
  mine: AnswerValue;
  theirs: AnswerValue;
  steps: Steps;
  me: Person;
  them: Person;
  pen: ReactNode;
  say: (as: Question, v: AnswerValue | undefined) => string;
}) {
  const t = useT();
  const [about, setAbout] = useState<"me" | "them">("me");
  const their = firstName(them.name);
  const mineTab = about === "me";
  // Whose circles these are, who else marked them, and the three marks.
  const subject = mineTab ? me : them;
  const viewer = mineTab ? them : me;
  const words = mineTab ? q : tq;
  const self = mineTab ? mine : theirs;
  const seen = mineTab ? steps.theirGuess : steps.myGuess;
  const expected = !ASKS_HOW_SEEN ? undefined : mineTab ? steps.myExpect : steps.theirExpect;
  // Each of you keeps your colour: a ring in it on the point you chose, yours
  // then theirs pulsing in turn. What was expected is a dashed ring.
  const tint = (p: Person) => (p.role === "host" ? "var(--app-mauve-deep)" : "var(--honeyD)");
  const key = (p: Person) => <i className="ts-key" style={{ borderColor: tint(p) }} />;
  const rows: { key: string; who: ReactNode; label: string; value: string; pen?: ReactNode }[] = [
    { key: "self", who: key(subject), label: mineTab ? t("You said", "Vous avez dit") : t(`${their} said`, `${their} a dit`), value: say(words, self), pen: mineTab ? pen : null },
    ...(seen != null
      ? [{ key: "seen", who: key(viewer), label: mineTab ? t(`${their} said about you`, `${their} a dit de vous`) : t(`You said about ${their}`, `Vous avez dit de ${their}`), value: say(words, seen) }]
      : []),
    ...(expected != null
      ? [
          {
            key: "expected",
            who: <i className="ts-key exp" />,
            label: mineTab ? t(`You expected ${their} to say`, `Vous pensiez que ${their} dirait`) : t(`${their} expected you to say`, `${their} pensait que vous diriez`),
            value: say(words, expected),
          },
        ]
      : []),
  ];
  const marks = (n: number) => [Number(self) === n && "a", Number(seen) === n && "b", Number(expected) === n && "e"].filter(Boolean).join(" ");
  const tab = (key: "me" | "them", label: string) => (
    <button type="button" role="tab" aria-selected={about === key} onClick={() => setAbout(key)}>
      {label}
    </button>
  );
  return (
    <>
      <div className="rv-card">
        <h2 className={q.q.length > 60 ? "rv-q long" : "rv-q"}>{q.q}</h2>
      </div>
      <div className="rv-answers ts">
        <div className="ts-tabs" role="tablist">
          {tab("me", t("About you", "À propos de vous"))}
          {tab("them", t(`About ${their}`, `À propos de ${their}`))}
        </div>
        <div className="ts-card" role="tabpanel">
          <div
            className="ts-rings"
            role="img"
            aria-label={rows.map((r) => `${r.label}: ${r.value}.`).join(" ")}
            style={{ "--self": tint(subject), "--seen": tint(viewer) } as CSSProperties}
          >
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={marks(n)} />
            ))}
          </div>
          <div className="rv-ends">
            <span>{words.lo}</span>
            <span>{words.hi}</span>
          </div>
          <ul className="ts-rows">
            {rows.map((r) => (
              <li key={r.key}>
                <span className="ts-who">{r.who}</span>
                <span className="ts-said">
                  <span className="ts-label">{r.label}</span>
                  <span className="ts-value">{r.value}</span>
                </span>
                {r.pen}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}

// The scale: the same five steps as the question screen, each of you on yours.
function Line({
  q,
  mine,
  theirs,
  label,
  me,
  them,
  face,
}: {
  q: Question;
  mine: AnswerValue | undefined;
  theirs: AnswerValue | undefined;
  label: string;
  me: Person;
  them: Person;
  face: (p: Person, size: number) => ReactNode;
}) {
  const at = (v: AnswerValue | undefined) => ({ left: `${(Number(v) - 1) * 25}%` });
  // On a mirrored scale the partner's place is where their answer lands from
  // your side; the messages still quote each of you in your own words.
  const over = inMyFrame(q, theirs);
  const together = Number(mine) === Number(over);
  return (
    <div className="rv-line">
      <div className={`rv-rail${together ? " together" : ""}`} role="img" aria-label={label}>
        {[1, 2, 3, 4, 5].map((n) => (
          <i key={n} style={at(n)} />
        ))}
        <span style={at(mine)}>{face(me, 44)}</span>
        <span style={at(over)}>{face(them, 44)}</span>
      </div>
      <div className="rv-ends">
        <span>{q.lo}</span>
        <span>{q.hi}</span>
      </div>
    </div>
  );
}

function Ranks({
  q,
  A,
  B,
  me,
  them,
  face,
  pen,
}: {
  q: Question;
  A: number[];
  B: number[];
  me: Person;
  them: Person;
  face: (p: Person, size: number) => ReactNode;
  pen: ReactNode;
}) {
  const t = useT();
  const col = (p: Person, own: boolean, mine: number[], yours: number[]) => (
    <div className="rv-rank">
      <div className="rv-rank-top">
        {face(p, 36)}
        <span className="rv-who">{own ? t("You", "Vous") : firstName(p.name)}</span>
        {own && pen}
      </div>
      <ol>
        {mine.map((idx, k) => (
          <li key={k} className={yours[k] === idx ? "match" : ""}>
            {q.opts?.[idx] ?? idx}
          </li>
        ))}
      </ol>
    </div>
  );
  return (
    <div className="rv-ranks">
      {col(me, true, A, B)}
      {col(them, false, B, A)}
    </div>
  );
}

// What's worth saying about how you answered: a reason to look closer, then
// how well you guessed each other. A miss is a surprise about the person you
// love, never a mark against you.
export function AnswerNotes({ q, r, kind, partnerName }: { q: Question; r: ScoreResult; kind: Kind; partnerName: string }) {
  const t = useT();
  if (kind === "share" || q.type === "open") return null;
  const them = firstName(partnerName);
  const agreed = r.verdict === "Agreed" || r.verdict === "Complementary";
  const mine = r.impMe ?? 0;
  const theirs = r.impTh ?? 0;
  const look =
    kind !== "agree"
      ? null
      : r.flags.includes("risk")
        ? t("You both chose this, and it is worth talking about", "Vous l’avez choisi tous les deux, et cela mérite d’en parler")
        : !agreed && mine >= 4 && theirs >= 4
          ? t("You both said this matters a lot", "Vous avez tous deux dit que cela compte beaucoup")
          : r.flags.includes("unevenStakes")
            ? mine > theirs
              ? t("This matters a lot more to you", "Cela compte bien plus pour vous")
              : t(`This matters a lot more to ${them}`, `Cela compte bien plus pour ${them}`)
            : null;
  // In words from the answer itself (scale → "Strongly", choice → its text),
  // so a bad stored value is never shown as a number.
  const words = (as: Question, v: AnswerValue | undefined) => (as.format === "rating" ? scaleText(as, v, t) : as.type === "scale" ? scaleWord(v, t) : (optText(as, v) ?? "—"));
  const missedMine = !!r.guessed && !r.guessRight;
  const missedTheirs = !!r.theyGuessed && !r.theyGuessRight;
  return (
    <>
      {look && <Note icon="spark">{look}</Note>}
      {r.verdict === "Complementary" && kind === "agree" && (
        <Note>{t("Different, and that works well together.", "Différent, et cela se complète bien.")}</Note>
      )}
      {q.type === "rank" && r.A?.[0] != null && r.A[0] === r.B?.[0] && (
        <Note icon="check">{t("You agree on your top priority", "Vous êtes d’accord sur votre priorité n°1")}</Note>
      )}
      {r.guessRight && r.theyGuessRight ? (
        <Note icon="check">{t("You both guessed right", "Vous avez tous deux deviné juste")}</Note>
      ) : missedMine && missedTheirs ? (
        // One line: two guesses in full would bury the answers themselves.
        <Note icon="spark">{t("Surprise: neither of you saw this coming", "Surprise : aucun de vous ne s’y attendait")}</Note>
      ) : (
        <>
          {r.guessed && r.guessRight && <Note icon="check">{t("You guessed right", "Vous avez deviné juste")}</Note>}
          {r.theyGuessed && r.theyGuessRight && <Note icon="check">{t(`${them} guessed right`, `${them} a deviné juste`)}</Note>}
          {missedMine && (
            <Note icon="spark">
              {t(`Surprise: you guessed ${words(asTheirs(q), r.guess)}`, `Surprise : vous pensiez ${words(asTheirs(q), r.guess)}`)}
            </Note>
          )}
          {missedTheirs && (
            <Note icon="spark">
              {t(`Surprise: ${them} guessed ${words(q, r.theirGuess)}`, `Surprise : ${them} pensait ${words(q, r.theirGuess)}`)}
            </Note>
          )}
        </>
      )}
    </>
  );
}

export type Filter = "all" | "different" | "agreed" | "talk";

export interface ListRow {
  id: string;
  text: string;
  /** "Agreed", "Different", "Not yet"…; nothing on things to share. */
  state?: string;
  onList: boolean;
}

// Every question here, to jump to one. The filters live here, not on the
// answers themselves.
export function AnswerList({
  where,
  rows,
  current,
  filters,
  filter,
  onFilter,
  onPick,
  onClose,
}: {
  where: string;
  rows: ListRow[];
  current: string | undefined;
  /** Empty where nothing is scored. */
  filters: { key: Filter; label: string; n: number }[];
  filter: Filter;
  onFilter: (f: Filter) => void;
  onPick: (id: string) => void;
  onClose: () => void;
}) {
  const t = useT();
  const fade = useEdgeFade<HTMLDivElement>();
  return (
    <Sheet eyebrow={where} title={t("All the questions", "Toutes les questions")} onClose={onClose}>
      {filters.length > 0 && (
        <div ref={fade} className="fpills" role="group" aria-label={t("Show", "Afficher")}>
          {filters.map((f) => (
            <button key={f.key} type="button" className="fpill" aria-pressed={filter === f.key} onClick={() => onFilter(f.key)}>
              {f.label}
              <span className="n">{f.n}</span>
            </button>
          ))}
        </div>
      )}
      <ul className="rv-list">
        {rows.map((r) => (
          <li key={r.id}>
            <button type="button" aria-current={r.id === current ? "true" : undefined} onClick={() => onPick(r.id)}>
              <span className="rv-list-q">{r.text}</span>
              {(r.state || r.onList) && (
                <span className="rv-list-s">
                  {[r.state, r.onList && t("On your talk list", "Sur votre liste")].filter(Boolean).join(" · ")}
                </span>
              )}
            </button>
          </li>
        ))}
      </ul>
      {rows.length === 0 && <p className="helper center">{t("Nothing here yet.", "Rien ici pour l’instant.")}</p>}
    </Sheet>
  );
}

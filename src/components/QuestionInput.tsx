import { useEffect, useState } from "react";
import type { Question } from "../lib/questions";
import type { AnswerValue } from "../lib/scoring";
import { scaleSay } from "../lib/scaleLabels";
import { useLang, useT } from "../lib/i18n";

// What you answer a question with: the scale, the choices, the ranking or the
// text box. The value is held as the screen shows it (lib/who.ts toPick).
export function QuestionInput({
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
        {/* A two-ended scale and a rating are five rings all alike (Dave, Dec
            2026); the rating's carry their numbers. */}
        <div className={`scale${q.format ? ` even ${q.format}` : ""}`} role="group" aria-label={q.q}>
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
              {q.format === "rating" && i}
              {value === i && q.format !== "rating" && (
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

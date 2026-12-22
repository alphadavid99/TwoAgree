import { useState } from "react";
import { NOT_YET, asksImportance, isNotYet, type AnswerValue } from "../lib/scoring";
import type { Question } from "../lib/questions";
import { firstName, fromPick, toPick } from "../lib/who";
import { ImportanceAsk } from "./ImportanceAsk";
import { QuestionInput } from "./QuestionInput";
import { Sheet } from "./Sheet";
import { useT } from "../lib/i18n";

export interface Change {
  value: AnswerValue;
  /** A different answer, not only a different rating. */
  moved: boolean;
  /** Left out when the question doesn't ask how much it matters. */
  imp?: number | null;
}

// Change an answer you've both seen (Dave, Dec 2026). Talking it through can
// change your mind, or show you'd understood the question differently. It opens
// on the answer you gave, and says plainly that your partner sees the new one.
export function ChangeAnswer({
  q,
  mine,
  imp,
  partnerName,
  counts,
  onSave,
  onClose,
}: {
  /** The question, with both names filled in (lib/who.ts withNames). */
  q: Question;
  /** Your answer as it's open now, and how much you said it matters. */
  mine: AnswerValue;
  imp: number | null;
  partnerName: string;
  /** It's part of your Agree score, which will move with it. */
  counts: boolean;
  onSave: (c: Change) => void;
  onClose: () => void;
}) {
  const t = useT();
  const them = firstName(partnerName);
  const [pick, setPick] = useState<AnswerValue | null>(() => toPick(q, mine));
  const [rating, setRating] = useState(imp);
  const rates = asksImportance(q);
  const value = pick == null ? null : fromPick(q, pick);
  const moved = value != null && value !== mine;
  const save = (v: AnswerValue, isMoved: boolean) =>
    onSave({ value: v, moved: isMoved, ...(rates ? { imp: isNotYet(v) ? null : rating } : {}) });
  return (
    <Sheet eyebrow={t("Change my answer", "Changer ma réponse")} title={q.q} onClose={onClose}>
      <QuestionInput q={q} value={pick} onPick={setPick} />
      {rates && value != null && (
        <div className="chg-imp">
          <ImportanceAsk value={rating} earlier={rating === imp} onPick={setRating} />
        </div>
      )}
      <p className="helper center chg-note">
        {counts
          ? t(
              `${them} will see your new answer, and your score will update.`,
              `${them} verra votre nouvelle réponse, et votre score sera mis à jour.`,
            )
          : t(`${them} will see your new answer.`, `${them} verra votre nouvelle réponse.`)}
      </p>
      <button
        className="btn pill"
        type="button"
        disabled={value == null || (!moved && (!rates || rating === imp))}
        onClick={() => value != null && save(value, moved)}
      >
        {t("Save my new answer", "Enregistrer ma nouvelle réponse")}
      </button>
      {q.notYet && !isNotYet(mine) && (
        <button className="btn ghost" type="button" onClick={() => save(NOT_YET, true)}>
          {t("Not yet", "Pas encore")}
        </button>
      )}
    </Sheet>
  );
}

import { useT } from "../lib/i18n";

// Importance as three plain choices (item 12), stored as 1, 3 and 5 so the
// weighting in scoring.ts is unchanged.
const IMPORTANCE: [number, string, string][] = [
  [1, "A little", "Un peu"],
  [3, "Somewhat", "Assez"],
  [5, "A lot", "Beaucoup"],
];

// "How much does this matter to you?": a soft segmented control, so it never
// reads as a second main button. Tapping the chosen one clears it.
export function ImportanceAsk({
  value,
  earlier = false,
  onPick,
}: {
  value: number | null;
  /** What's shown came from an earlier visit, not a tap just now. */
  earlier?: boolean;
  onPick: (v: number | null) => void;
}) {
  const t = useT();
  return (
    <div className="impfoot">
      <div className="impinline-head">
        <span>{t("How much does this matter to you?", "À quel point est-ce important pour vous ?")}</span>
        <span className="impinline-opt">
          {value != null && earlier
            ? t("Your earlier answer", "Votre réponse précédente")
            : t("Optional", "Facultatif")}
        </span>
      </div>
      <div className="impseg" role="group">
        {IMPORTANCE.map(([v, en, fr]) => (
          <button
            key={v}
            type="button"
            className={value === v ? "on" : ""}
            aria-pressed={value === v}
            onClick={() => onPick(value === v ? null : v)}
          >
            {t(en, fr)}
          </button>
        ))}
      </div>
    </div>
  );
}

import { useT } from "../lib/i18n";

// "Do either of you already have children?", asked once when you start and
// always optional: tapping your choice again takes it back. It only decides
// whether the question for couples with children is asked (NEW-119).
export function ChildrenAsk({ value, onPick }: { value: boolean | null; onPick: (v: boolean | null) => void }) {
  const t = useT();
  const choices: [boolean, string, string][] = [
    [true, "Yes", "Oui"],
    [false, "No", "Non"],
  ];
  return (
    <>
      <div className="fieldlabel" id="kids-l">
        {t("Do either of you already have children? (optional)", "L’un de vous a-t-il déjà des enfants ? (facultatif)")}
      </div>
      <div className="stagegrid" role="group" aria-labelledby="kids-l">
        {choices.map(([v, en, fr]) => (
          <button key={en} type="button" className={`stagechip ${value === v ? "on" : ""}`} aria-pressed={value === v} onClick={() => onPick(value === v ? null : v)}>
            {t(en, fr)}
          </button>
        ))}
      </div>
    </>
  );
}

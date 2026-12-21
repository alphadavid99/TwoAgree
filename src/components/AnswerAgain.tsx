import { useState } from "react";
import { levelList, lvlQs, partName } from "../lib/leveling";
import { levelComplete } from "../lib/progress";
import { askAgain } from "../lib/session";
import { useAud } from "../lib/audContext";
import { useLang, useT } from "../lib/i18n";
import type { DeckData, Role } from "../lib/scoring";

/** Three months, as the server has it (functions/src/publish.ts AGAIN_AFTER_MS). */
const AFTER = 90 * 24 * 60 * 60 * 1000;

/** The parts about today that you both opened long enough ago to answer again. */
export function againParts(slug: string, deck: DeckData | undefined, role: Role, aud: ReturnType<typeof useAud>, now: number): { level: number; at: number }[] {
  return levelList(slug, aud).flatMap((level) => {
    const at = deck?.publishedAt?.[level];
    const about = lvlQs(slug, level, aud);
    return typeof at === "number" && now - at >= AFTER && about.every((q) => q.checkIn) && levelComplete(deck, level, role)
      ? [{ level, at }]
      : [];
  });
}

// Life right now asks how things are today, so three months on you can answer
// a part of it again. It's an offer on the conversation's own page: nothing
// reminds you, and nobody's answers are lost.
export function AnswerAgain({ code, slug, deck, role }: { code: string; slug: string; deck: DeckData | undefined; role: Role }) {
  const t = useT();
  const lang = useLang();
  const aud = useAud();
  const [now] = useState(() => Date.now());
  const [busy, setBusy] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const due = againParts(slug, deck, role, aud, now);
  if (!due.length) return null;
  const go = async (level: number) => {
    setBusy(level);
    setFailed(false);
    const ok = await askAgain(code, slug, level).catch(() => false);
    setFailed(!ok);
    setBusy(null);
  };
  const when = (ms: number) => new Date(ms).toLocaleDateString(lang === "fr" ? "fr-FR" : "en-GB", { day: "numeric", month: "long" });
  return (
    <div className="card again">
      <h3 className="ktitle" style={{ margin: 0 }}>{t("How are things now?", "Et aujourd’hui ?")}</h3>
      <p className="helper" style={{ margin: "4px 0 12px" }}>
        {t(
          "These questions are about today, so your answers may have changed. You can both keep or change each one.",
          "Ces questions portent sur aujourd’hui, vos réponses ont pu changer. Vous pourrez chacun les garder ou les changer.",
        )}
      </p>
      {due.map(({ level, at }) => (
        <button key={level} className={busy === level ? "btn out busy" : "btn out"} type="button" disabled={busy != null} onClick={() => void go(level)}>
          {t(`Answer ${partName(slug, level)} again`, `Répondre à nouveau à ${partName(slug, level)}`)}
          <span className="again-when">{t(`opened ${when(at)}`, `ouverte le ${when(at)}`)}</span>
        </button>
      ))}
      {failed && <div className="err">{t("That didn’t work. Try again in a moment.", "Cela n’a pas fonctionné. Réessayez dans un instant.")}</div>}
    </div>
  );
}

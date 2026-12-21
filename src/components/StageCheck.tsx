import { useState } from "react";
import { ONB_STAGES } from "../lib/onboarding";
import { writeStage } from "../lib/session";
import { useT } from "../lib/i18n";
import type { Stage } from "../types";

// "Sarah said you're engaged. Is that right?" The one who invites sets the
// stage and the one who joins confirms it (docs/split/DECISIONS.md), because
// it decides every question you're both asked. Either answer goes on; it can be
// put right until one of you has finished a step of the path.
export function StageCheck({
  code,
  stage,
  inviter,
  onDone,
}: {
  code: string;
  /** What the inviter chose, if the session has one. */
  stage: Stage | null;
  /** The inviter's first name, or "" when we don't know it. */
  inviter: string;
  onDone: (stage: Stage) => void;
}) {
  const t = useT();
  const [changing, setChanging] = useState(!stage);
  const [pick, setPick] = useState<Stage | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const said = ONB_STAGES.find((s) => s.key === stage);

  const save = async () => {
    if (!pick || busy) return;
    if (pick === stage) return onDone(pick);
    setBusy(true);
    setErr("");
    try {
      await writeStage(code, pick);
      onDone(pick);
    } catch {
      setErr(
        t(
          "That didn’t save. Check your connection and try again.",
          "Cela n’a pas été enregistré. Vérifiez votre connexion et réessayez.",
        ),
      );
      setBusy(false);
    }
  };

  return (
    <>
      <h1 className="h1 center" id="stage-check" style={{ margin: "24px 12px 8px" }}>
        {t("Where are the two of you?", "Où en êtes-vous tous les deux ?")}
      </h1>
      <p className="sub center" style={{ margin: "0 18px 20px" }}>
        {t("It decides which questions you’re both asked.", "Cela décide des questions posées à vous deux.")}
      </p>
      {!changing && said ? (
        <>
          <div className="card center" style={{ marginBottom: 18 }}>
            <p className="helper" style={{ margin: 0 }}>
              {inviter ? t(`${inviter} chose`, `${inviter} a choisi`) : t("Your session says", "Votre session indique")}
            </p>
            <p className="ktitle" style={{ margin: "4px 0 0" }}>
              {t(said.en, said.fr)}
            </p>
          </div>
          <button className="btn pill" type="button" onClick={() => onDone(said.key)}>
            {t("Yes, that’s right", "Oui, c’est bien ça")}
          </button>
          <button className="btn ghost" type="button" onClick={() => setChanging(true)}>
            {t("Change it", "Le changer")}
          </button>
        </>
      ) : (
        <>
          <div className="stagegrid" role="group" aria-labelledby="stage-check">
            {ONB_STAGES.map((s) => (
              <button key={s.key} type="button" className={`stagechip ${pick === s.key ? "on" : ""}`} aria-pressed={pick === s.key} onClick={() => setPick(s.key)}>
                {t(s.en, s.fr)}
              </button>
            ))}
          </div>
          <button className={busy ? "btn pill busy" : "btn pill"} type="button" disabled={!pick || busy} onClick={save}>
            {t("Continue", "Continuer")}
          </button>
        </>
      )}
      {err && <div className="err">{err}</div>}
    </>
  );
}

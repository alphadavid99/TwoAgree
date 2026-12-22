import { useState } from "react";
import { ONB_STAGES } from "../lib/onboarding";
import { writeStage } from "../lib/session";
import { prettyError } from "../lib/errors";
import { useT } from "../lib/i18n";
import type { Stage } from "../types";

// "Where are the two of you?" for a couple who started before it was asked.
// It decides which questions you're asked and your path's steps, so it is
// asked once and kept on the session.
export function StageAsk({ code }: { code: string }) {
  const t = useT();
  const [stage, setStage] = useState<Stage | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const save = async () => {
    if (!stage || busy) return;
    setBusy(true);
    setErr("");
    await writeStage(code, stage).catch((e) => setErr(prettyError(e)));
    setBusy(false);
  };
  return (
    <div className="card" style={{ marginTop: 14 }}>
      <h2 className="ktitle" id="stage-ask" style={{ margin: 0 }}>
        {t("Where are the two of you?", "Où en êtes-vous tous les deux ?")}
      </h2>
      <p className="helper" style={{ margin: "4px 0 14px" }}>
        {t("It decides which questions you’re both asked.", "Cela décide des questions posées à vous deux.")}
      </p>
      <div className="stagegrid" role="group" aria-labelledby="stage-ask">
        {ONB_STAGES.map((s) => (
          <button key={s.key} type="button" className={`stagechip ${stage === s.key ? "on" : ""}`} aria-pressed={stage === s.key} onClick={() => setStage(s.key)}>
            {t(s.en, s.fr)}
          </button>
        ))}
      </div>
      <button className={busy ? "btn pill busy" : "btn pill"} type="button" disabled={!stage || busy} onClick={save}>
        {t("Continue", "Continuer")}
      </button>
      {err && <div className="err">{err}</div>}
    </div>
  );
}

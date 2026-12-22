import { useEffect, useRef, useState } from "react";
import { get, ref } from "firebase/database";
import { auth, db } from "../firebase";
import { ONB_STAGES } from "../lib/onboarding";
import { pathReady } from "../lib/path";
import { writeStage } from "../lib/session";
import { toStage } from "../lib/aud";
import { firstName } from "../lib/who";
import { useT } from "../lib/i18n";
import { Loading } from "./Loading";
import type { Session, Stage } from "../types";

interface Now {
  /** What the inviter chose, if the session has one. */
  stage: Stage | null;
  /** The inviter's first name, or "" when we don't know it. */
  inviter: string;
  /** One of you has finished a step of the path, so its stage stands. */
  locked: boolean;
}

// "Sarah said you're engaged. Is that right?" The one who invites sets the
// stage and the one who joins confirms it (docs/split/DECISIONS.md), because
// it decides every question you're both asked. Either answer goes on; it can be
// put right until one of you has finished a step of the path. It reads the
// session itself, so it's right after a reload too, and it never holds you up:
// if the session can't be read, you go on.
export function StageCheck({ code, onDone }: { code: string; onDone: (stage: Stage | null) => void }) {
  const t = useT();
  const [now, setNow] = useState<Now | null>(null);
  const [changing, setChanging] = useState(false);
  const [pick, setPick] = useState<Stage | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const done = useRef(onDone);
  done.current = onDone;
  useEffect(() => {
    let live = true;
    get(ref(db, `sessions/${code}`))
      .then((snap) => {
        if (!live) return;
        const s = snap.val() as Session | null;
        const stage = toStage(s?.stage) ?? null;
        const host = s?.members?.host;
        // Opening your own link: you're the one who chose it.
        if (!s || (host?.uid && host.uid === auth.currentUser?.uid)) return done.current(stage);
        setNow({
          stage,
          inviter: host?.name ? firstName(host.name) : "",
          // A step finished on an older path doesn't count: that path is replaced.
          locked: !!stage && !!s.pathDone && pathReady(s),
        });
      })
      .catch(() => live && done.current(null));
    return () => {
      live = false;
    };
  }, [code]);

  if (!now) return <Loading label={t("Joining your partner’s session…", "Connexion à la session de votre partenaire…")} />;
  const { stage, inviter, locked } = now;
  const said = ONB_STAGES.find((s) => s.key === stage);

  const save = async () => {
    if (!pick || busy) return;
    if (pick === stage) return onDone(pick);
    setBusy(true);
    setErr("");
    try {
      if (await writeStage(code, pick)) return onDone(pick);
      // They finished a step while you were choosing.
      if (!stage) return onDone(null);
      setNow({ ...now, locked: true });
    } catch {
      setErr(
        t(
          "That didn’t save. Check your connection and try again.",
          "Cela n’a pas été enregistré. Vérifiez votre connexion et réessayez.",
        ),
      );
    }
    setBusy(false);
  };

  return (
    <>
      <h1 className="h1 center" id="stage-check" style={{ margin: "24px 12px 8px" }}>
        {t("Where are the two of you?", "Où en êtes-vous tous les deux ?")}
      </h1>
      <p className="sub center" style={{ margin: "0 18px 20px" }}>
        {t("It decides which questions you’re both asked.", "Cela décide des questions posées à vous deux.")}
      </p>
      {said && (locked || !changing) ? (
        <>
          <div className="card center" style={{ marginBottom: 18 }}>
            <p className="helper" style={{ margin: 0 }}>
              {inviter ? t(`${inviter} chose`, `${inviter} a choisi`) : t("Your session says", "Votre session indique")}
            </p>
            <p className="ktitle" style={{ margin: "4px 0 0" }}>
              {t(said.en, said.fr)}
            </p>
          </div>
          {locked && (
            <p className="helper center" style={{ margin: "0 18px 18px" }}>
              {t(
                "The path has already begun at this stage, so it can’t be changed now.",
                "Le chemin a déjà commencé à cette étape, elle ne peut donc plus être changée.",
              )}
            </p>
          )}
          <button className="btn pill" type="button" onClick={() => onDone(said.key)}>
            {locked ? t("Continue", "Continuer") : t("Yes, that’s right", "Oui, c’est bien ça")}
          </button>
          {!locked && (
            <button className="btn ghost" type="button" onClick={() => setChanging(true)}>
              {t("Change it", "Le changer")}
            </button>
          )}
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

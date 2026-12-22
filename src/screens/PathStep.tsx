import { useMemo, useState } from "react";
import type { Role } from "../lib/scoring";
import type { Session, PathStepData } from "../types";
import {
  LOOKOUT,
  PER_STEP,
  bonusOf,
  isShareStep,
  lampLit,
  orderedSteps,
  pathKeys,
  stepDeckData,
  stepDoneBy,
  stepMeta,
  stepQuestions,
  stepRevealable,
} from "../lib/path";
import { metIn } from "../lib/progress";
import { lightLamp, markStepDone } from "../lib/session";
import type { PathStepMeta } from "../data/path.generated";
import { PathScene } from "../components/PathScene";
import { IconClose } from "../components/icons";
import { PathGlyph } from "../components/PathGlyph";
import { TopBar } from "../components/TopBar";
import PlayFlow from "./PlayFlow";
import RevealScreen from "./RevealScreen";
import { useT } from "../lib/i18n";

type Phase = "arrival" | "play" | "done" | "walked";
type T = (en: string, fr: string) => string;

// One step of the path: arrival → its seven questions and the bonus (the same
// flow as a conversation) → the reveal, once you've both finished → "You've
// finished Money together" (item 14).
export default function PathStep({
  code,
  role,
  session,
  index,
  step,
  myName,
  partnerName,
  onExit,
}: {
  code: string;
  role: Role;
  session: Session;
  index: number;
  step: PathStepData;
  myName: string;
  partnerName: string;
  onExit: () => void;
}) {
  const t = useT();
  const meta = stepMeta(step.key);
  const qs = useMemo(() => stepQuestions(session, step), [session, step]);
  const deck = useMemo(() => stepDeckData(session, step), [session, step]);
  const [phase, setPhase] = useState<Phase>(stepDoneBy(session, index, role) ? "done" : "arrival");
  // Coming back to a step you'd both finished: Done goes back to the map.
  const [litBefore] = useState(() => lampLit(session, index));

  if (!meta) return null;
  const share = isShareStep(step);
  const lit = orderedSteps(session).filter((x) => lampLit(session, x.index) || (phase === "walked" && x.index === index)).length;

  if (phase === "arrival") {
    return (
      <ArrivalScreen
        index={index}
        of={orderedSteps(session).length}
        meta={meta}
        share={share}
        begun={qs.some((q) => metIn(deck, q.id, role, "path"))}
        lit={lit}
        onTake={() => setPhase("play")}
        onBack={onExit}
        t={t}
      />
    );
  }

  if (phase === "play") {
    return (
      <PlayFlow
        qs={qs}
        deck={deck}
        role={role}
        code={code}
        place="path"
        title={meta.name}
        partnerName={partnerName}
        names={{
          host: role === "host" ? myName : partnerName,
          guest: role === "guest" ? myName : partnerName,
          me: role,
        }}
        bonus={bonusOf(step)}
        share={share}
        lastLine={t(
          "Once you’ve both finished this step, you’re ready to talk it through together.",
          "Une fois que vous aurez tous deux terminé cette étape, vous serez prêts à en parler ensemble.",
        )}
        finishLabel={t("Finish step →", "Terminer l’étape →")}
        onComplete={() => markStepDone(code, index, role, { wait: false })}
        onFinish={() => setPhase("done")}
        onExit={onExit}
      />
    );
  }

  if (phase === "done") {
    if (!stepRevealable(session, index)) {
      return <WaitingForPartner partnerName={partnerName} glyph={meta.glyph} onBack={onExit} t={t} />;
    }
    return (
      <RevealScreen
        slug={step.key}
        level={0}
        role={role}
        deck={deck}
        pick={session.pathPick?.[String(index)]}
        shareKey={step.key}
        questions={qs}
        title={meta.name}
        unscored={share}
        review={litBefore}
        myName={myName}
        partnerName={partnerName}
        myPhoto={session.members?.[role]?.photo}
        partnerPhoto={session.members?.[role === "host" ? "guest" : "host"]?.photo}
        code={code}
        onDone={() => {
          if (litBefore) return onExit();
          // Finished together: the step's lamp is the map's quiet marker.
          void lightLamp(code, index);
          setPhase("walked");
        }}
      />
    );
  }

  // walked
  const nextKey = pathKeys(session)[index + 1];
  const next = nextKey ? stepMeta(nextKey) : undefined;
  return (
    <WalkedScreen
      index={index}
      stepKey={step.key}
      name={meta.name}
      lit={lit}
      next={next ? { index: index + 1, meta: next } : null}
      onDone={onExit}
      t={t}
    />
  );
}

// ---- Arrival: a light screen with the step's scene (item 14) ----------------
// What it's about and what to expect, then the verse, then Start this step.
function ArrivalScreen({
  index,
  of,
  meta,
  share,
  begun,
  lit,
  onTake,
  onBack,
  t,
}: {
  index: number;
  /** How many steps this path has. */
  of: number;
  meta: PathStepMeta;
  share: boolean;
  /** You've answered some of it already. */
  begun: boolean;
  lit: number;
  onTake: () => void;
  onBack: () => void;
  t: T;
}) {
  return (
    <section className="screen-enter pstep">
      <div className="pstep-top">
        <span />
        <span className="pstep-of">{t(`Step ${index + 1} of ${of}`, `Étape ${index + 1} sur ${of}`)}</span>
        <button className="iconbtn" type="button" onClick={onBack} aria-label={t("Back to the Path", "Retour au Chemin")}>
          <IconClose size={22} />
        </button>
      </div>
      <PathScene stepKey={meta.key} lit={lit} label={meta.name} className="pstep-scene" />
      <h1 className="h1" style={{ margin: "14px 0 8px" }}>{meta.name}</h1>
      <p className="pstep-frame">{meta.frame}</p>
      <ul className="pstep-chips">
        <li>{share ? t(`${PER_STEP} things to share`, `${PER_STEP} choses à partager`) : t(`${PER_STEP} questions`, `${PER_STEP} questions`)}</li>
        {!share && <li>{t("Some with a guess", "Certaines avec une intuition")}</li>}
        <li>{t("One more, to talk about", "Une de plus, pour en parler")}</li>
      </ul>
      <blockquote className="pstep-verse">
        <p>“{meta.verse}”</p>
        <cite>{meta.ref}</cite>
      </blockquote>
      <button className="btn pill" type="button" onClick={onTake}>
        {begun ? t("Carry on", "Continuer") : t("Start this step", "Commencer cette étape")}
      </button>
      <button className="btn ghost" type="button" onClick={onBack}>
        {t("Back to the Path", "Retour au Chemin")}
      </button>
    </section>
  );
}

// ---- You're done; your partner hasn't walked this stretch yet --------------
function WaitingForPartner({
  partnerName,
  glyph,
  onBack,
  t,
}: {
  partnerName: string;
  glyph: string;
  onBack: () => void;
  t: T;
}) {
  return (
    <section className="screen-enter">
      <TopBar onExit={onBack} />
      <div className="center" style={{ minHeight: "60dvh", textAlign: "center" }}>
        <div style={{ color: "var(--berry)", opacity: 0.5 }}>
          <PathGlyph id={glyph} size={64} />
        </div>
        <h1 className="h1 center" style={{ marginTop: 18 }}>
          {t("You’ve finished this step.", "Vous avez terminé cette étape.")}
        </h1>
        <p className="sub center" style={{ margin: "10px 24px 0", maxWidth: 320 }}>
          {t(
            `It opens for you both once ${partnerName} has finished it too. Your answers are saved.`,
            `Elle s’ouvre pour vous deux dès que ${partnerName} l’aura terminée aussi. Vos réponses sont enregistrées.`,
          )}
        </p>
        <button className="btn pill" type="button" onClick={onBack} style={{ marginTop: 26 }}>
          {t("Back to the path", "Retour au chemin")}
        </button>
      </div>
    </section>
  );
}

// ---- After a step: walked together, and what's next (item 14) -------------
export function WalkedScreen({
  index,
  stepKey,
  name,
  lit,
  next,
  onDone,
  t,
}: {
  index: number;
  stepKey: string;
  name: string;
  lit: number;
  next: { index: number; meta: PathStepMeta } | null;
  onDone: () => void;
  t: T;
}) {
  return (
    <section className="screen-enter pstep">
      <div className="pstep-top">
        <span />
        <span />
        <button className="iconbtn" type="button" onClick={onDone} aria-label={t("Back to the Path", "Retour au Chemin")}>
          <IconClose size={22} />
        </button>
      </div>
      <PathScene stepKey={stepKey} lit={lit} label={name} className="pstep-scene" />
      <p className="eyebrow center pstep-eyebrow">{t(`Step ${index + 1} complete`, `Étape ${index + 1} terminée`)}</p>
      <h1 className="h1 center" style={{ margin: "2px 0 8px" }}>
        {t(`You’ve finished ${name} together`, `Vous avez terminé ${name} ensemble`)}
      </h1>
      <p className="helper center" style={{ margin: "0 12px 18px" }}>
        {t(
          "Open it again from your path whenever you want to look back.",
          "Rouvrez-la depuis votre chemin quand vous voudrez y revenir.",
        )}
      </p>
      {next && (
        <div className="card pstep-next">
          <PathScene stepKey={next.meta.key} lit={lit} label={next.meta.name} className="pstep-next-scene" />
          <span>
            <span className="eyebrow">{t("Next on the path", "Ensuite sur le chemin")}</span>
            <span className="pstep-next-nm">
              {next.meta.key === LOOKOUT
                ? next.meta.name
                : t(`Step ${next.index + 1} · ${next.meta.name}`, `Étape ${next.index + 1} · ${next.meta.name}`)}
            </span>
            <span className="helper">{next.meta.frame}</span>
          </span>
        </div>
      )}
      <button className="btn pill" type="button" onClick={onDone}>
        {t("Back to the Path", "Retour au Chemin")}
      </button>
    </section>
  );
}

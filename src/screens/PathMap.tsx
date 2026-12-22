import { useEffect, useRef, useState } from "react";
import type { Session } from "../types";
import {
  currentIndex,
  isShareStep,
  lampLit,
  orderedSteps,
  pathKeys,
  stepDeckData,
  stepDoneBy,
  stepMeta,
  stepRevealable,
  PER_STEP,
} from "../lib/path";
import { metIn } from "../lib/progress";
import { firstName } from "../lib/who";
import { other, type Role } from "../lib/scoring";
import { Landmark } from "../components/PathScene";

type T = (en: string, fr: string) => string;

// The path's map (design refresh, item 14): one illustrated road from the
// first step at the bottom to the Lookout under the sun, a landmark for each.
// It opens where you are, with a card pinned at the bottom. The drawing is
// decoration; each step is a real button, so the map works by keyboard and
// screen reader as well as touch. Finished steps keep a small lit lamp.
// How many steps there are depends on where the two of you are.

const W = 360;
const GAP = 150;
const nodeX = (i: number) => (i % 2 === 0 ? 108 : 252);

function road(n: number, nodeY: (i: number) => number, H: number): string {
  let d = `M ${nodeX(0)} ${H} L ${nodeX(0)} ${nodeY(0)}`;
  for (let i = 1; i < n; i++) {
    const my = (nodeY(i - 1) + nodeY(i)) / 2;
    d += ` C ${nodeX(i - 1)} ${my}, ${nodeX(i)} ${my}, ${nodeX(i)} ${nodeY(i)}`;
  }
  return d;
}

export function PathMap({
  session,
  role,
  partnerName,
  onOpen,
  t,
}: {
  session: Session;
  role: Role;
  partnerName: string;
  onOpen: (index: number) => void;
  t: T;
}) {
  const steps = orderedSteps(session);
  const stops = pathKeys(session).flatMap((key) => stepMeta(key) ?? []);
  const N = stops.length;
  const H = 170 + GAP * (N - 1) + 150;
  const nodeY = (i: number) => H - 150 - GAP * i;
  const here = Math.min(currentIndex(session), N - 1);
  const atLookout = here === N - 1;
  const [toast, setToast] = useState("");
  const curBtn = useRef<HTMLButtonElement>(null);
  const them = firstName(partnerName);

  // Open where you are.
  useEffect(() => {
    curBtn.current?.scrollIntoView?.({ block: "center" });
  }, []);

  const walked = (i: number) => lampLit(session, i);
  const open = (i: number) => walked(i) || i === here;

  const tap = (i: number) => {
    if (open(i)) return onOpen(i);
    setToast(t("The path opens one step at a time.", "Le chemin s’ouvre une étape à la fois."));
    setTimeout(() => setToast(""), 2600);
  };

  const meta = stops[here];
  const step = steps.find((s) => s.index === here)?.data;
  const mineDone = !!step && stepDoneBy(session, here, role);
  const ready = !!step && stepRevealable(session, here);
  const begun = !!step && step.qids.some((id) => metIn(stepDeckData(session, step), id, role, "path"));
  const line = !step
    ? t("The end of your path", "La fin de votre chemin")
    : ready
      ? t("You’ve both finished this step", "Vous avez tous deux terminé cette étape")
      : mineDone
        ? t(`It opens when ${them} has finished too`, `Elle s’ouvrira quand ${them} aura terminé aussi`)
        : stepDoneBy(session, here, other(role))
          ? t(`${them} has finished this step`, `${them} a terminé cette étape`)
          : isShareStep(step)
            ? t(`${PER_STEP} things to tell each other`, `${PER_STEP} choses à vous dire`)
            : t(`${PER_STEP} questions, and one more to talk about`, `${PER_STEP} questions, et une de plus pour en parler`);

  return (
    <section className="screen-enter pmap-screen">
      <p className="eyebrow" style={{ marginTop: 18 }}>
        {t("The Path", "Le Chemin")}
      </p>
      <h1 className="h1" style={{ margin: "4px 0 14px" }}>
        {atLookout ? meta.name : t(`Step ${here + 1} · ${meta.name}`, `Étape ${here + 1} · ${meta.name}`)}
      </h1>

      <div className="pmap">
        <svg viewBox={`0 0 ${W} ${H}`} className="pmap-art" aria-hidden="true">
          <defs>
            <linearGradient id="pmap-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" style={{ stopColor: "var(--scene-sky-top)" }} />
              <stop offset="0.16" style={{ stopColor: "var(--scene-sky-bot)" }} />
              <stop offset="0.5" style={{ stopColor: "var(--scene-hill-far)" }} />
              <stop offset="1" style={{ stopColor: "var(--scene-hill-mid)" }} />
            </linearGradient>
            <radialGradient id="pmap-sun">
              <stop offset="0" style={{ stopColor: "var(--scene-sun)", stopOpacity: 0.95 }} />
              <stop offset="1" style={{ stopColor: "var(--scene-sun)", stopOpacity: 0 }} />
            </radialGradient>
          </defs>
          <rect width={W} height={H} fill="url(#pmap-sky)" />
          <circle cx={W / 2} cy={70} r={150} fill="url(#pmap-sun)" />
          {[0.32, 0.55, 0.78].map((f) => (
            <path
              key={f}
              d={`M0 ${H * f} C 90 ${H * f - 30}, 220 ${H * f + 30}, ${W} ${H * f - 10} V ${H * f + 60} H 0z`}
              style={{ fill: "var(--scene-hill-mid)", opacity: 0.35 }}
            />
          ))}
          {/* A few trees, beside the road and clear of the names. */}
          {stops.map((m, i) => ({ key: m.key, x: i % 2 === 0 ? 38 : 330, y: nodeY(i) + 26, on: i % 3 !== 2 })).filter((x) => x.on).map(({ key, x, y }) => (
            <g key={key}>
              <line x1={x} y1={y} x2={x} y2={y + 14} style={{ stroke: "var(--scene-wood)", strokeWidth: 2 }} />
              <circle cx={x} cy={y} r={10} style={{ fill: "var(--scene-leaf)" }} />
            </g>
          ))}
          <path d={road(N, nodeY, H)} style={{ fill: "none", stroke: "var(--kit-card-base)", strokeWidth: 34, strokeLinecap: "round" }} />
          <path d={road(N, nodeY, H)} style={{ fill: "none", stroke: "var(--scene-road)", strokeWidth: 28, strokeLinecap: "round" }} />
          <path d={road(N, nodeY, H)} style={{ fill: "none", stroke: "var(--app-honey)", strokeWidth: 2.4, strokeDasharray: "7 8" }} />
          {stops.map((m, i) => {
            const x = nodeX(i);
            const y = nodeY(i);
            const ahead = !walked(i) && i !== here;
            const s = 0.55;
            return (
              <g key={m.key} style={{ opacity: ahead ? 0.45 : 1 }}>
                {i === here && !atLookout && (
                  <circle cx={x} cy={y - 8} r={52} style={{ fill: "var(--scene-sun)", opacity: 0.5, stroke: "var(--app-honey)", strokeWidth: 2, strokeDasharray: "4 6" }} />
                )}
                <g transform={`translate(${x - 370 * s} ${y - 118 * s}) scale(${s})`}>
                  <Landmark stepKey={m.key} />
                </g>
                {walked(i) && (
                  <g>
                    <circle cx={x + (i % 2 ? 42 : -42)} cy={y - 2} r={9} style={{ fill: "var(--scene-lamp)", opacity: 0.35 }} />
                    <line x1={x + (i % 2 ? 42 : -42)} y1={y + 16} x2={x + (i % 2 ? 42 : -42)} y2={y + 2} style={{ stroke: "var(--scene-post)", strokeWidth: 2 }} />
                    <circle cx={x + (i % 2 ? 42 : -42)} cy={y - 2} r={4.5} style={{ fill: "var(--scene-lamp)" }} />
                  </g>
                )}
              </g>
            );
          })}
        </svg>

        <ol className="pmap-stops">
          {stops.map((m, i) => {
            const isHere = i === here;
            const state = walked(i)
              ? t("finished", "terminée")
              : isHere
                ? t("you are here", "vous êtes ici")
                : t("not open yet", "pas encore ouverte");
            return (
              <li
                key={m.key}
                style={{ top: `${(nodeY(i) / H) * 100}%`, ...(i % 2 === 0 ? { left: "47%" } : { right: "47%" }) }}
              >
                <button
                  ref={isHere ? curBtn : undefined}
                  type="button"
                  className={`pmap-stop${isHere ? " here" : walked(i) ? " walked" : " ahead"}`}
                  onClick={() => tap(i)}
                  aria-current={isHere ? "step" : undefined}
                  aria-label={`${i === N - 1 ? "" : `${t(`Step ${i + 1}`, `Étape ${i + 1}`)}, `}${m.name}: ${state}`}
                >
                  <b>{m.name}</b>
                  <span>{i === N - 1 ? t("The end", "La fin") : t(`Step ${i + 1}`, `Étape ${i + 1}`)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      {toast && (
        <div className="path-toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}

      {/* The pinned card: where you are and the one thing to do. */}
      <div className="card pmap-card">
        <div className="pmap-card-row">
          <span>
            <span className="pmap-card-nm">
              {atLookout ? meta.name : t(`Step ${here + 1} · ${meta.name}`, `Étape ${here + 1} · ${meta.name}`)}
            </span>
            <span className="helper">{line}</span>
          </span>
          <button className="btn pill" type="button" onClick={() => onOpen(here)}>
            {!step
              ? t("Look back", "Regarder en arrière")
              : ready
                ? t("Open it", "L’ouvrir")
                : mineDone
                  ? t("View", "Voir")
                  : begun
                    ? t("Continue", "Continuer")
                    : t("Start", "Commencer")}
          </button>
        </div>
      </div>
    </section>
  );
}

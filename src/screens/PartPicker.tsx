import { useState } from "react";
import { nLevels, levelList, lvlQs, partName, deckDepthWord } from "../lib/leveling";
import { useAud } from "../lib/audContext";
import { firstName } from "../lib/who";
import { writeChildren } from "../lib/session";
import { levelDone, levelComplete, curLevel, doneInLevel, revealedQs } from "../lib/progress";
import { startedLevel } from "../lib/privacy";
import { agreeBasis, MIN_BASIS, other, overall, knowScore, type DeckData, type Role } from "../lib/scoring";
import { deckName } from "../lib/questions.fr";
import { TopBar } from "../components/TopBar";
import { Avatar, toneFor } from "../components/Avatar";
import { Discoveries } from "./Discoveries";
import type { Session } from "../types";
import { useT, useLang } from "../lib/i18n";

// Choose a part (design refresh, item 11; brief 2 §A7d). Couples may open any
// part, never gated in order. A part opens once you've BOTH finished it, so
// each row shows both of you as small avatars: ticked when finished, dashed
// when not started. Named parts, small numbers, no icon at the top. Once a
// part is open, this conversation's Known score and what surprised you sit
// underneath (moved here from Together, item 3).
export default function PartPicker({
  slug,
  deck,
  role,
  myName,
  partnerName,
  members,
  code,
  kids,
  onSelect,
  onExit,
}: {
  slug: string;
  deck: DeckData | undefined;
  role: Role;
  myName: string;
  partnerName: string;
  members?: Session["members"];
  code?: string;
  /** Whether either of you already has children, if you've said. */
  kids?: boolean;
  onSelect: (lvl: number) => void;
  onExit: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const aud = useAud();
  const n = nLevels(slug, aud);
  const here = curLevel(slug, deck, role, aud);
  const them = firstName(partnerName);
  const opened = revealedQs(slug, deck, role, aud);
  const [saving, setSaving] = useState(false);
  const sayKids = (yes: boolean) => {
    if (!code) return;
    setSaving(true);
    void writeChildren(code, yes).catch(() => {}).finally(() => setSaving(false));
  };
  const known = opened.length ? knowScore(opened, deck ?? {}, role) : null;

  const who = (name: string, r: Role, i: number) => {
    const done = levelDone(deck, i, r);
    const started = r === role ? doneInLevel(slug, i, deck, role, aud) > 0 : startedLevel(deck, i, r);
    return <Avatar name={name} tone={toneFor(r)} size={32} ring={false} done={done} pending={!done && !started} />;
  };

  return (
    <section>
      <TopBar onExit={onExit} />
      <h1 className="pagetitle pp-title">{deckName(slug, lang)}</h1>
      <p className="helper pp-lede">
        {t(...deckDepthWord(slug, aud))} · {t(`${n} part${n === 1 ? "" : "s"}`, `${n} partie${n === 1 ? "" : "s"}`)}
      </p>

      <div className="pp-list">
        {levelList(slug, aud).map((i, k) => {
          const youDone = levelDone(deck, i, role);
          const themDone = levelDone(deck, i, other(role));
          const both = levelComplete(deck, i, role);
          const pqs = both ? lvlQs(slug, i, aud) : [];
          const pct = agreeBasis(pqs, deck ?? {}) >= MIN_BASIS ? overall(pqs, deck ?? {}, role) : null;
          const total = lvlQs(slug, i, aud).length;
          const mine = doneInLevel(slug, i, deck, role, aud);
          const theyStarted = startedLevel(deck, i, other(role));
          const theirs = themDone
            ? t(`${them} has finished`, `${them} a terminé`)
            : theyStarted
              ? t(`${them} has started`, `${them} a commencé`)
              : t(`${them} hasn’t started yet`, `${them} n’a pas encore commencé`);
          const state = both
            ? pct == null
              ? t("Opened together", "Ouverte ensemble")
              : t(`Opened together · ${pct}% agree`, `Ouverte ensemble · ${pct} % d’accord`)
            : youDone
              ? t(`You’ve finished · ${theirs}`, `Vous avez terminé · ${theirs}`)
              : mine > 0 || themDone || theyStarted
                ? t(`You: ${mine} of ${total} · ${theirs}`, `Vous : ${mine} sur ${total} · ${theirs}`)
                : t(`${total} question${total === 1 ? "" : "s"}`, `${total} question${total === 1 ? "" : "s"}`);
          return (
            <button
              key={i}
              type="button"
              className={`pp-row${i === here && !both ? " here" : ""}`}
              onClick={() => onSelect(i)}
            >
              <span className={`pp-n${both ? " done" : i === here ? " here" : ""}`}>{k + 1}</span>
              <span className="pp-main">
                <span className="pp-nm">{partName(slug, i)}</span>
                <span className="pp-sub">{state}</span>
              </span>
              <span className="pp-avs">
                {who(myName, role, i)}
                {who(partnerName, other(role), i)}
              </span>
            </button>
          );
        })}
      </div>
      <p className="helper center" style={{ margin: "14px 24px 0" }}>
        {t("Start anywhere. A part opens once you’ve both finished it.", "Commencez où vous voulez. Une partie s’ouvre quand vous l’avez tous deux terminée.")}
      </p>

      {/* It decides one question in this conversation, so it's asked here if
          you didn't say when you started. */}
      {slug === "children" && code && kids === undefined && aud.stage !== "friends" && (
        <div className="card" style={{ marginTop: 18 }}>
          <h2 className="ktitle" id="kids-ask" style={{ margin: 0 }}>
            {t("Do either of you already have children?", "L’un de vous a-t-il déjà des enfants ?")}
          </h2>
          <p className="helper" style={{ margin: "4px 0 14px" }}>
            {t("If you do, there is a question for you here.", "Si oui, une question vous attend ici.")}
          </p>
          <div className="stagegrid" role="group" aria-labelledby="kids-ask">
            <button className="stagechip" type="button" disabled={saving} onClick={() => sayKids(true)}>
              {t("Yes", "Oui")}
            </button>
            <button className="stagechip" type="button" disabled={saving} onClick={() => sayKids(false)}>
              {t("No", "Non")}
            </button>
          </div>
        </div>
      )}

      {known && known.pct != null && (
        <p className="pp-known">
          <b>{known.pct}%</b> {t("Known", "Connus")} ·{" "}
          {t(`${known.right} of ${known.made} guesses right`, `${known.right} intuitions justes sur ${known.made}`)}
        </p>
      )}
      {members && opened.length > 0 && (
        <Discoveries session={{ members, decks: { [slug]: deck ?? {} } } as Session} role={role} partnerName={partnerName} t={t} />
      )}
    </section>
  );
}

import { useState } from "react";
import { revealedRows } from "../lib/results";
import { MIN_BASIS, other, type Role } from "../lib/scoring";
import type { Session } from "../types";
import { ShareCard } from "./CoreScore";
import DecksScreen from "./DecksScreen";
import { catComplete } from "../lib/progress";
import { DeckIcon, IconShare } from "../components/icons";
import { toneFor } from "../components/Avatar";
import { HowScores } from "../components/HowScores";
import { Talked } from "../components/TalkCard";
import { namesFor } from "../lib/who";
import { shareTopic } from "../lib/shareTopic";
import { revealWords } from "../lib/reveal";
import { talkNext } from "../lib/talkNext";
import { useT, useLang } from "../lib/i18n";
import { useAud } from "../lib/audContext";
import { topicsFor } from "../lib/leveling";
import { Heart, RotateCw } from "lucide-react";
import { iconLine } from "../lib/iconLine";

const firstOf = (n: string) => n.trim().split(/\s+/)[0] || n;

// Together (Dave, Nov 2026): just what you've built so far, as one big card
// (the two of you, the number front and centre), then Past conversations to
// search and review, and Share. The card turns over for the stats (Dec 2026). Talk about next moved to
// Home's cards; your conversations live on the Conversations tab.
export default function ResultsScreen({
  session,
  role,
  code,
  onOpen,
  onPart,
}: {
  session: Session;
  role: Role;
  code?: string;
  onOpen?: (slug: string) => void;
  /** "See all" and "Start another conversation": the Conversations tab. */
  onBrowse?: () => void;
  /** Open one part you've both done, to review it. */
  onPart?: (slug: string, level: number) => void;
}) {
  const t = useT();
  const lang = useLang();
  const aud = useAud();
  const [sharing, setSharing] = useState(false);
  const [how, setHow] = useState(false);
  const [stats, setStats] = useState(false);
  const [past, setPast] = useState(rememberPast);

  const myName = session.members?.[role]?.name ?? t("You", "Vous");
  const partnerName = session.members?.[other(role)]?.name ?? (aud.stage === "friends" ? t("your friend", "votre ami") : t("your partner", "votre partenaire"));
  const names = namesFor(session.members, role, myName, partnerName);

  const { rows, overallPct: rawPct, knownPct, basis, right, made } = revealedRows(session.decks, role, aud);
  // Too few questions that count, and there's no score to show yet.
  const overallPct = basis >= MIN_BASIS ? rawPct : null;
  // Only topics with enough behind them can say you're close.
  const ranked = rows.filter((r) => r.pct != null && r.basis >= MIN_BASIS).sort((a, b) => (a.pct ?? 0) - (b.pct ?? 0));
  const closest = ranked.length >= 2 ? ranked[ranked.length - 1] : undefined;
  const { talked } = talkNext(session.decks, role, aud);
  const topics = topicsFor(aud);
  const completeCount = topics.filter((s) => catComplete(s, session.decks?.[s], role, aud)).length;

  // Day zero. Before the first reveal this tab was machinery with nothing in
  // it: two rings reading "—%", an empty agenda, an empty discoveries list.
  // A new couple's first impression of the thing the whole app is FOR should
  // be the promise, not an empty instrument panel.
  if (rows.length === 0) {
    const previews: [string, string, string, string][] = [
      [
        "star",
        "Two numbers",
        "How much you agree on what matters, and how well you know each other.",
        "À quel point vous êtes d’accord, et à quel point vous vous connaissez vraiment.",
      ],
      [
        "heart",
        "What surprised you",
        "Every answer one of you didn't see coming, kept in one place.",
        "Chaque réponse que l’un de vous n’avait pas vue venir, réunie en un seul endroit.",
      ],
      [
        "chat",
        "Your agenda",
        "The questions you both pinned as worth a proper conversation.",
        "Les questions que vous avez tous deux marquées comme méritant une vraie conversation.",
      ],
    ];
    const names: [string, string] = [
      `This is where ${myName.split(/\s+/)[0]} and ${partnerName.split(/\s+/)[0]} meet.`,
      `C’est ici que ${myName.split(/\s+/)[0]} et ${partnerName.split(/\s+/)[0]} se retrouvent.`,
    ];
    return (
      <section>
        <div className="eyebrow center" style={{ marginTop: 24 }}>
          {t("The two of you", "Vous deux")}
        </div>
        <h1 className="h1 center" style={{ margin: "8px 0 10px" }}>
          {t(...names)}
        </h1>
        <p className="sub center" style={{ margin: "0 18px 20px" }}>
          {t(
            "Nothing here yet: it fills in the moment you've both answered your first conversation.",
            "Rien ici pour l’instant, cela se remplit dès que vous avez tous deux répondu à votre première conversation.",
          )}
        </p>
        <div className="daycard">
          {previews.map(([glyph, h, en, fr]) => (
            <div className="dayrow" key={h}>
              <span className="dayglyph" aria-hidden="true">
                <DeckIcon icon={glyph} size={17} />
              </span>
              <span className="daytxt">
                <b>{t(h, h === "Two numbers" ? "Deux chiffres" : h === "Your agenda" ? "Votre ordre du jour" : "Ce qui vous a surpris")}</b>
                <i>{t(en, fr)}</i>
              </span>
            </div>
          ))}
        </div>
        {onOpen && (
          <button className="btn pill" type="button" onClick={() => onOpen(topics[0])}>
            {t("Start your first conversation →", "Commencer votre première conversation →")}
          </button>
        )}
      </section>
    );
  }

  const words = overallPct != null ? revealWords(overallPct, null, `${code ?? ""}|together`) : null;
  // A topic your path has only touched isn't a conversation you've had.
  // One you're answering again (Life right now) still is, though it's closed.
  const stepsOpen = Object.values(session.pathPublished ?? {}).filter(Boolean).length;
  const had = rows.filter((r) => r.lvls > 0).length || (stepsOpen ? 0 : rows.length);
  const partsOpened = rows.reduce((n, r) => n + r.lvls, 0);
  const myPhoto = session.members?.[role]?.photo;
  const partnerPhoto = session.members?.[other(role)]?.photo;
  const initial = (n: string) => (n.trim()[0] ?? "?").toUpperCase();

  // Past conversations: the ones you've both opened, to search and review,
  // with what you've talked about as the first circle.
  if (past) {
    return (
      <DecksScreen
        session={session}
        role={role}
        past
        onBack={() => {
          rememberPast = false;
          setPast(false);
        }}
        onPlay={(s) => onOpen?.(s)}
        onPart={(s, l) => {
          rememberPast = true;
          onPart?.(s, l);
        }}
        forYou={talked.length ? <Talked items={talked} lang={lang} names={names} t={t} /> : undefined}
        firstLabel={t("Talked about", "Abordé")}
        firstIcon={<DeckIcon icon="chat" size={28} />}
      />
    );
  }

  const flipChip = (label: string) => (
    <button className="tgflip-btn" type="button" onClick={() => setStats((v) => !v)}>
      <span>
        <RotateCw size={15} strokeWidth={iconLine(15)} absoluteStrokeWidth aria-hidden="true" /> {label}
      </span>
    </button>
  );

  return (
    <section className="tg-screen">
      <h1 className="pagetitle">{t("Together", "Ensemble")}</h1>

      {/* What you've built so far, as one card that turns over (Dave, Dec
          2026). The front is only the two of you, the number and its line, so
          the screen never scrolls; the counts behind the number and How scores
          work are on the back. The face turned away is inert. */}
      <div className={`tgflip${stats ? " turned" : ""}`}>
        <div className="tgflip-in">
          <div className="revcard tgcard" inert={stats} aria-hidden={stats}>
            {flipChip(t("Stats", "Chiffres"))}
            {knownPct != null && (
              <span className="revcard-pill">
                <Heart size={15} strokeWidth={iconLine(15)} absoluteStrokeWidth aria-hidden="true" /> {t(`${knownPct}% known`, `${knownPct} % connus`)}
              </span>
            )}
            <span className="revtop" aria-hidden="true">
              <span className={`revdisc ${toneFor(role)}`}>{myPhoto ? <img src={myPhoto} alt="" /> : initial(myName)}</span>
              <span className={`revdisc ${toneFor(other(role))}`}>{partnerPhoto ? <img src={partnerPhoto} alt="" /> : initial(partnerName)}</span>
            </span>
            <span className="revcard-body">
              <span className="bignum-lb">
                {overallPct != null
                  ? t(`You and ${firstOf(partnerName)} agree on`, `${firstOf(partnerName)} et vous êtes d’accord sur`)
                  : t(`You and ${firstOf(partnerName)} have opened`, `${firstOf(partnerName)} et vous avez ouvert`)}
              </span>
              <span className="bignum">
                {overallPct ?? (had || stepsOpen)}
                {overallPct != null && <span className="bignum-pc">%</span>}
              </span>
            </span>
            {overallPct == null && (
              <span className="revcard-line">
                {had
                  ? t(had === 1 ? "conversation so far" : "conversations so far", had === 1 ? "conversation pour l’instant" : "conversations pour l’instant")
                  : t(stepsOpen === 1 ? "step of your path so far" : "steps of your path so far", stepsOpen === 1 ? "étape de votre chemin pour l’instant" : "étapes de votre chemin pour l’instant")}
              </span>
            )}
            {words && <span className="revcard-line">{words.line}</span>}
            <span className="revcard-acts">
              <button
                className="btn pill"
                type="button"
                onClick={() => {
                  rememberPast = true;
                  setPast(true);
                }}
              >
                {t("Past conversations →", "Conversations passées →")}
              </button>
              <button className="pcircle revshare" type="button" onClick={() => setSharing(true)} aria-label={t("Share your card", "Partager votre carte")}>
                <IconShare size={20} />
              </button>
            </span>
          </div>

          <div className="revcard tgcard tgback" inert={!stats} aria-hidden={!stats}>
            {flipChip(t("Back", "Retour"))}
            <h2 className="tgback-h">{t("Your stats", "Vos chiffres")}</h2>
            <dl className="tgrows">
              {overallPct != null && (
                <div>
                  <dt>
                    {t("Agree", "D’accord")}
                    <small>
                      {t(`Based on ${basis} question${basis === 1 ? "" : "s"} where it matters that you agree`, `Sur ${basis} question${basis === 1 ? "" : "s"} où il compte que vous soyez d’accord`)}
                    </small>
                  </dt>
                  <dd>{overallPct}%</dd>
                </div>
              )}
              {knownPct != null && (
                <div>
                  <dt>
                    {t("Known", "Connus")}
                    <small>{t(`${right} of ${made} guesses right`, `${right} bonnes réponses sur ${made}`)}</small>
                  </dt>
                  <dd>{knownPct}%</dd>
                </div>
              )}
              <div>
                <dt>{had === 1 ? "Conversation" : "Conversations"}</dt>
                <dd>{had}</dd>
              </div>
              <div>
                <dt>{t(partsOpened === 1 ? "Part opened" : "Parts opened", partsOpened === 1 ? "Partie ouverte" : "Parties ouvertes")}</dt>
                <dd>{partsOpened}</dd>
              </div>
              <div>
                <dt>{t("Talked about", "Abordées")}</dt>
                <dd>{talked.length}</dd>
              </div>
            </dl>
            <button className="linkbtn hero-alt tg-how" type="button" onClick={() => setHow(true)}>
              {t("How scores work", "Comment fonctionnent les scores")}
            </button>
          </div>
        </div>
      </div>

      {how && <HowScores agree={{ pct: overallPct, basis }} known={{ pct: knownPct, right, made }} onClose={() => setHow(false)} />}

      {sharing && (
        <ShareCard
          agreed={{ pct: overallPct, done: basis, total: basis }}
          known={{ pct: knownPct, done: made, total: made, right, made }}
          myName={myName}
          partnerName={partnerName}
          conversations={{ done: completeCount, total: topics.length }}
          // A shared card never names a sensitive topic (lib/shareTopic.ts).
          closest={closest ? shareTopic(closest.slug, lang) : undefined}
          t={t}
          onClose={() => setSharing(false)}
        />
      )}
    </section>
  );
}

// Coming back from reviewing a past part returns to the list, not the score.
let rememberPast = false;

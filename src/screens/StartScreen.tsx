import { useState } from "react";
import { get, ref } from "firebase/database";
import { db } from "../firebase";
import { createSession } from "../lib/session";
import { joinByCode, redeemInvite } from "../lib/functions";
import { parseCodeInput } from "../lib/invite";
import { setActiveCode } from "../lib/local";
import { prettyError } from "../lib/errors";
import { flagField } from "../lib/motion";
import { useT } from "../lib/i18n";
import { ONB_STAGES } from "../lib/onboarding";
import { ChildrenAsk } from "../components/ChildrenAsk";
import { StageCheck } from "../components/StageCheck";
import { toStage } from "../lib/aud";
import { firstName } from "../lib/who";
import type { Session, Stage } from "../types";

// Create a new session or join a partner's by code. The signed-in user's
// profile name rides into the member slot (the account graft).
export default function StartScreen({
  uid,
  name,
  onEnter,
}: {
  uid: string;
  name: string;
  onEnter: (code: string) => void;
}) {
  const t = useT();
  const [mode, setMode] = useState<"choose" | "join">("choose");
  const [code, setCode] = useState("");
  const [stage, setStage] = useState<Stage | null>(null);
  const [kids, setKids] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  const enter = (c: string) => {
    setActiveCode(uid, c);
    onEnter(c);
  };

  // You've joined: see where your partner said the two of you are, and put it
  // right if it's wrong, before any question.
  const [joined, setJoined] = useState<{ code: string; stage: Stage | null; inviter: string } | null>(null);
  const seated = async (c: string) => {
    const val = await get(ref(db, `sessions/${c}`))
      .then((s) => s.val() as Session | null)
      .catch(() => null);
    if (!val) return enter(c);
    setJoined({ code: c, stage: toStage(val.stage) ?? null, inviter: val.members?.host?.name ? firstName(val.members.host.name) : "" });
  };

  const create = async () => {
    setErr("");
    setBusy(true);
    try {
      const c = await createSession(uid, name, stage ?? undefined, stage === "friends" ? undefined : (kids ?? undefined));
      enter(c);
    } catch (e) {
      setErr(prettyError(e));
      setBusy(false);
    }
  };

  const parsed = parseCodeInput(code);
  const join = async () => {
    setErr("");
    // A pasted single-use invite link is redeemed as the invite it is.
    if (parsed.kind === "token") {
      setBusy(true);
      try {
        const res = await redeemInvite({ token: parsed.token });
        await seated(res.data.code);
      } catch (e) {
        setErr(prettyError(e));
        setBusy(false);
      }
      return;
    }
    const c = parsed.kind === "code" ? parsed.code : "";
    if (c.length < 4) {
      setErr(
        t(
          "Enter the 4-character code your partner shared.",
          "Saisissez le code à 4 caractères partagé par votre partenaire.",
        ),
      );
      flagField(document.getElementById("code"));
      return;
    }
    setBusy(true);
    try {
      const res = await joinByCode({ code: c });
      await seated(res.data.code);
    } catch (e) {
      setErr(prettyError(e));
      setBusy(false);
      flagField(document.getElementById("code"));
    }
  };

  if (joined) {
    return (
      <section className="screen-enter">
        <StageCheck {...joined} onDone={() => enter(joined.code)} />
      </section>
    );
  }

  return (
    <section className="screen-enter">
      <div className="eyebrow center" style={{ marginTop: 30 }}>
        {t("The two of you", "Vous deux")}
      </div>
      <h1 className="h1 center" style={{ marginTop: 8 }}>
        {t("Start a session", "Démarrer une session")}
      </h1>
      {/* One white card, per brand RULE 2 — the steps, the stage chips and the
          code field were blush wells on a blush ground with nothing to sit on. */}
      <div className="card authcard">
      {mode === "choose" ? (
        <ol className="steps">
          <li className="step">
            <span className="stepn">1</span>
            <span className="stept">
              {/* No {" "} before the comma: the explicit space rendered as
                  "You create a code , it takes one tap". */}
              <b>{t("You create a code", "Vous créez un code")}</b>
              {t(", it takes one tap", ", un seul appui suffit")}
            </span>
          </li>
          <li className="step">
            <span className="stepn">2</span>
            <span className="stept">
              <b>{t("Share it", "Partagez-le")}</b>{" "}
              {t("with your partner", "avec votre partenaire")}
            </span>
          </li>
          <li className="step">
            <span className="stepn">3</span>
            <span className="stept">
              <b>{t("You each answer", "Vous répondez chacun")}</b>{" "}
              {t("the same questions, then talk it through", "aux mêmes questions, puis vous en parlez")}
            </span>
          </li>
        </ol>
      ) : (
        <p
          className="sub serif center"
          style={{ fontStyle: "italic", margin: "10px 20px 26px" }}
        >
          {t(
            "Enter the 4-character code your partner shared with you.",
            "Saisissez le code à 4 caractères que votre partenaire vous a partagé.",
          )}
        </p>
      )}

      {mode === "choose" ? (
        <>
          <div className="stagepick">
            <div className="stagepick-q">
              {t("Where are the two of you?", "Où en êtes-vous tous les deux ?")}
            </div>
            <div className="stagegrid">
              {ONB_STAGES.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  className={`stagechip ${stage === s.key ? "on" : ""}`}
                  onClick={() => setStage(s.key)}
                  aria-pressed={stage === s.key}
                >
                  {t(s.en, s.fr)}
                </button>
              ))}
            </div>
            {stage && stage !== "friends" && <ChildrenAsk value={kids} onPick={setKids} />}
          </div>
          <button className={busy ? "btn pill busy" : "btn pill"} type="button" onClick={create} disabled={busy || !stage}>
            {busy
              ? t("One moment…", "Un instant…")
              : t("Create a session →", "Créer une session →")}
          </button>
          <button
            className="btn out"
            type="button"
            onClick={() => {
              setErr("");
              setMode("join");
            }}
          >
            {t("I have a code", "J’ai un code")}
          </button>
          {err && <div className="err">{err}</div>}
        </>
      ) : (
        <>
          <label htmlFor="code">{t("Partner’s code", "Code du partenaire")}</label>
          {/* No maxLength: "ab-cd" or a whole pasted link must fit, then be
              tidied (lib/invite.ts parseCodeInput). */}
          <input
            className="input"
            id="code"
            autoCapitalize="characters"
            autoComplete="off"
            placeholder="ABCD"
            style={{ letterSpacing: 4 }}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (err) setErr("");
            }}
            aria-invalid={(mode === "join" && !!err) || undefined}
            aria-describedby="code-read"
          />
          <p id="code-read" className="codeinfo" aria-live="polite">
            {parsed.kind === "code" && parsed.how === "tidied" && parsed.code.length > 0 && (
              <>
                <span className="codeinfo-tick" aria-hidden="true">✓</span>
                {t(
                  `You typed ${code.trim()}, we’ve read it as ${parsed.code}.`,
                  `Vous avez saisi ${code.trim()}, nous l’avons lu comme ${parsed.code}.`,
                )}
              </>
            )}
            {parsed.kind === "code" && parsed.how === "from-link" && (
              <>
                <span className="codeinfo-tick" aria-hidden="true">✓</span>
                {t(`Found the code in your invite link: ${parsed.code}`, `Code trouvé dans votre lien : ${parsed.code}`)}
              </>
            )}
            {parsed.kind === "token" && (
              <>
                <span className="codeinfo-tick" aria-hidden="true">✓</span>
                {t("That’s an invite link: Join will use it.", "C’est un lien d’invitation : Rejoindre l’utilisera.")}
              </>
            )}
          </p>
          {err && <div className="err">{err}</div>}
          <button className={busy ? "btn pill busy" : "btn pill"} type="button" onClick={join} disabled={busy}>
            {busy ? t("Joining…", "Connexion…") : t("Join →", "Rejoindre →")}
          </button>
          <button
            className="btn ghost"
            type="button"
            onClick={() => {
              setErr("");
              setMode("choose");
            }}
          >
            {t("← Back", "← Retour")}
          </button>
        </>
      )}
      </div>
    </section>
  );
}

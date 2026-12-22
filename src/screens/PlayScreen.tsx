import { useMemo } from "react";
import { lvlQs, partName } from "../lib/leveling";
import { markLevelDone } from "../lib/session";
import { deckName } from "../lib/questions.fr";
import { useAud } from "../lib/audContext";
import { useLang, useT } from "../lib/i18n";
import type { Names } from "../lib/who";
import type { DeckData, Role } from "../lib/scoring";
import PlayFlow from "./PlayFlow";

// One part of a conversation, answered (PlayFlow has the screen itself).
export default function PlayScreen({
  code,
  slug,
  level,
  role,
  deck,
  partnerName,
  names,
  onFinish,
  onExit,
}: {
  code: string;
  slug: string;
  level: number;
  role: Role;
  deck: DeckData | undefined;
  partnerName: string;
  names?: Names;
  onFinish: () => void;
  onExit: () => void;
}) {
  const t = useT();
  const lang = useLang();
  const aud = useAud();
  const qs = useMemo(() => lvlQs(slug, level, aud), [slug, level, aud]);
  return (
    <PlayFlow
      // Its questions change if your partner puts the stage right: pick up at
      // the first you haven't met, instead of a place that may be gone.
      key={`${slug}:${level}:${qs.map((q) => q.id).join()}`}
      qs={qs}
      deck={deck}
      role={role}
      code={code}
      place="talk"
      title={[deckName(slug, lang), partName(slug, level)].filter(Boolean).join(" · ")}
      partnerName={partnerName}
      names={names}
      lastLine={t(
        "Once you’ve both finished this part, you’re ready to talk it through together.",
        "Une fois que vous aurez tous deux terminé cette partie, vous serez prêts à en parler ensemble.",
      )}
      finishLabel={t("Finish part →", "Terminer la partie →")}
      onComplete={() => markLevelDone(code, slug, level, role, { wait: false })}
      onFinish={onFinish}
      onExit={onExit}
    />
  );
}

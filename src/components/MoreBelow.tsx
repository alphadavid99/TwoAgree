import { useLayoutEffect, useState, type RefObject } from "react";
import { useT } from "../lib/i18n";
import { glideBy } from "../lib/scroll";

export type Below = { hidden: boolean; up: boolean; reveal: () => void };

// Do the answers run on past the edges of their scrolling area? Checked as it
// scrolls, resizes, or its contents change.
export function useMoreBelow(body: RefObject<HTMLElement | null>, key: string): Below {
  const [hidden, setHidden] = useState(false);
  const [up, setUp] = useState(false);
  useLayoutEffect(() => {
    const b = body.current;
    if (!b) return;
    const check = () => {
      setHidden(b.scrollHeight - b.scrollTop - b.clientHeight > 8);
      setUp(b.scrollTop > 8);
    };
    check();
    b.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    const ro = typeof ResizeObserver !== "undefined" ? new ResizeObserver(check) : null;
    ro?.observe(b);
    for (const c of Array.from(b.children)) ro?.observe(c);
    return () => {
      b.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
      ro?.disconnect();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return {
    hidden,
    up,
    reveal: () => {
      const b = body.current;
      if (b) glideBy(b, Math.round(b.clientHeight * 0.7));
    },
  };
}

export function MoreBelow({ below }: { below: Below }) {
  const t = useT();
  if (!below.hidden) return null;
  return (
    <button type="button" className="morebelow" onClick={below.reveal}>
      {t("More below", "Voir la suite")}
      <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
        <path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}

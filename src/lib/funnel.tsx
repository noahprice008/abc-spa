import { createContext, useContext, useEffect, type ReactNode } from "react";
import { FUNNEL, type FunnelCopy, type FunnelLang } from "@/lib/funnel-copy";
import { useI18n } from "@/lib/i18n";

const ForcedLang = createContext<FunnelLang | null>(null);

/** Pins the language of everything inside, and records which site the visitor is on. */
export function FunnelLangProvider({ lang, children }: { lang: FunnelLang; children: ReactNode }) {
  const { setMarket, hostIsIL } = useI18n();
  useEffect(() => {
    if (!hostIsIL) setMarket(lang === "he" ? "il" : "intl");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang, hostIsIL]);
  return <ForcedLang.Provider value={lang}>{children}</ForcedLang.Provider>;
}

/** The funnel language: pinned on the home pages, otherwise follows the site the visitor chose. */
export function useFunnelLang(): FunnelLang {
  const forced = useContext(ForcedLang);
  const { market } = useI18n();
  return forced ?? (market === "il" ? "he" : "en");
}

export function useCopy(): FunnelCopy {
  return FUNNEL[useFunnelLang()];
}

/** Where "home" is for this visitor: the Hebrew home page for the Israeli site. */
export function useHomePath(): "/" | "/he" {
  const { hostIsIL } = useI18n();
  return useFunnelLang() === "he" && !hostIsIL ? "/he" : "/";
}

/**
 * For pages opened from an email link (/choose and /start): the language follows the site the
 * link points to, never a market remembered in the visitor's browser or their location.
 */
export function HostLangProvider({ children }: { children: ReactNode }) {
  const { hostIsIL } = useI18n();
  return <FunnelLangProvider lang={hostIsIL ? "he" : "en"}>{children}</FunnelLangProvider>;
}

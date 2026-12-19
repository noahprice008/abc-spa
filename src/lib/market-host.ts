export type HostMarket = "il" | "intl";

/**
 * The Israeli site lives on its own domain, e.g. spa.il.elevex.digital or il.elevex.digital.
 * A host is Israeli when one of its labels is "il" or "he" (that also covers names ending in .co.il).
 * Visitors on any other domain are international and never see Hebrew or a language switcher.
 */
export function marketForHost(host: string | null | undefined): HostMarket {
  const labels = (host ?? "").toLowerCase().split(":")[0].split(".");
  return labels.includes("il") || labels.includes("he") ? "il" : "intl";
}

export const MARKET_STORAGE_KEY = "abcspa.market";

/** True in the browser when this visitor is on the Israeli site: its own domain, or the /he preview. */
export function isIsraeliVisitor(): boolean {
  if (typeof window === "undefined") return false;
  if (marketForHost(window.location.hostname) === "il") return true;
  try {
    return window.localStorage.getItem(MARKET_STORAGE_KEY) === "il";
  } catch {
    return false;
  }
}

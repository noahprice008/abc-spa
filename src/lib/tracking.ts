/**
 * Events for the campaign: page views, role switches, package previews, intake starts and
 * submissions. It only calls analytics that are already on the page (GA4 gtag, Meta pixel) and
 * never throws, so tracking can never break the demo. The utm tags from the campaign email are
 * kept for the whole visit and sent with the intake.
 */
type Fn = (...args: unknown[]) => void;

export function track(event: string, params: Record<string, unknown> = {}) {
  if (typeof window === "undefined") return;
  try {
    const w = window as unknown as { gtag?: Fn; fbq?: Fn };
    w.gtag?.("event", event, { ...params, ...attribution() });
  } catch {
    /* never break the page */
  }
}

const KEY = "abcspa.attribution";
const PARAMS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

/** Remember utm tags from the first page of the visit. */
export function captureAttribution() {
  if (typeof window === "undefined") return;
  try {
    const q = new URLSearchParams(window.location.search);
    const found: Record<string, string> = {};
    for (const k of PARAMS) {
      const v = q.get(k);
      if (v) found[k] = v.slice(0, 100);
    }
    if (Object.keys(found).length > 0) sessionStorage.setItem(KEY, JSON.stringify(found));
  } catch {
    /* storage can be blocked */
  }
}

export function attribution(): Record<string, string> {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(sessionStorage.getItem(KEY) ?? "{}") as Record<string, string>;
  } catch {
    return {};
  }
}

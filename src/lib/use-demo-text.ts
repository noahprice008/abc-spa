import { useI18n } from "@/lib/i18n";
import { translateDemo } from "@/lib/demo-translate";

/**
 * For text that sits inside a form field (a name, a bio), which the page translator cannot reach.
 * `show` gives the sample text in the guest's language; `keep` returns the original when the guest
 * left the field as shown, so saving a profile never swaps the stored sample data for a translation.
 */
export function useDemoText() {
  const { locale, market } = useI18n();
  const on = market === "il" && locale !== "en";
  const show = (s: string) => (on ? translateDemo(locale, s) : s);
  const keep = (original: string, edited: string) => (edited === show(original) ? original : edited);
  return { show, keep };
}

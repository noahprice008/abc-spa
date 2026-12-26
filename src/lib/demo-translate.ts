import type { Locale } from "@/lib/i18n";
import { translateHe } from "@/lib/he-translate";
import { AR_EXACT } from "@/lib/demo-locales/ar";
import { RU_EXACT } from "@/lib/demo-locales/ru";
import { FR_EXACT } from "@/lib/demo-locales/fr";
import { ES_EXACT } from "@/lib/demo-locales/es";
import { PATTERNS, RULES, type DemoLocale } from "@/lib/demo-locales/rules";

const norm = (s: string) => s.replace(/\s+/g, " ").trim();

const EXACT: Record<DemoLocale, Record<string, string>> = {
  ar: AR_EXACT,
  ru: RU_EXACT,
  fr: FR_EXACT,
  es: ES_EXACT,
};

const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const DAYS_S = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];
const MONTHS_S = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];
const monthLongRe = `(${MONTHS.join("|")})`;
const monthShortRe = `(${MONTHS_S.join("|")})`;
const dayRe = `(${DAYS.join("|")})`;
const dayShortRe = `(${DAYS_S.join("|")})`;

function fill(t: string, vals: Record<string, string>) {
  return t.replace(/\{(\w+)\}/g, (_m, k: string) => vals[k] ?? "");
}

function times(s: string): string {
  return s.replace(/\b(\d{1,2}):(\d{2}) ?(AM|PM)\b/g, (_m, h: string, mi: string, ap: string) => {
    let hh = Number(h) % 12;
    if (ap === "PM") hh += 12;
    return `${hh}:${mi}`;
  });
}

function dates(lc: DemoLocale, s: string): string {
  const r = RULES[lc];
  let out = s;
  out = out.replace(/\bToday, /g, r.today);
  out = out.replace(
    new RegExp(`${monthLongRe} (\\d{1,2})(?!\\d)(?:st|nd|rd|th)?(?:, (\\d{4}))?`, "g"),
    (_m, mo: string, d: string, y?: string) =>
      fill(y ? r.dateWithYear : r.dateNoYear, {
        d,
        mo: r.monthsLong[MONTHS.indexOf(mo)],
        y: y ?? "",
      }),
  );
  out = out.replace(
    new RegExp(`${monthLongRe} (\\d{4})`, "g"),
    (_m, mo: string, y: string) => `${r.monthsNom[MONTHS.indexOf(mo)]} ${y}`,
  );
  out = out.replace(
    new RegExp(`(?:${dayShortRe} )?(\\d{1,2}) ${monthShortRe}\\b`, "g"),
    (_m, dy: string | undefined, d: string, mo: string) =>
      `${dy ? `${r.daysShort[DAYS_S.indexOf(dy)]}, ` : ""}${fill(r.shortDate, { d, mo: r.monthsShort[MONTHS_S.indexOf(mo)] })}`,
  );
  out = out.replace(
    new RegExp(`\\b${monthShortRe} (\\d{1,2})\\b`, "g"),
    (_m, mo: string, d: string) =>
      fill(r.shortDate, { d, mo: r.monthsShort[MONTHS_S.indexOf(mo)] }),
  );
  out = out.replace(
    new RegExp(`\\b${dayRe}\\b`, "g"),
    (_m, d: string) => r.daysLong[DAYS.indexOf(d)],
  );
  out = out.replace(
    new RegExp(`^${dayShortRe}$`),
    (_m, d: string) => r.daysShort[DAYS_S.indexOf(d)],
  );
  return times(out);
}

function lookup(lc: DemoLocale, key: string, depth = 0): string | null {
  const exact = EXACT[lc][key];
  if (exact !== undefined) return exact;
  if (depth > 3) return null;
  for (const [re, name] of PATTERNS) {
    const m = key.match(re);
    if (!m) continue;
    const g = m.slice(1).map((x) => (x === undefined ? "" : (lookup(lc, x, depth + 1) ?? x)));
    const tpl = RULES[lc].tpl[name];
    const vals: Record<string, string> = {};
    g.forEach((v, i) => (vals[String(i)] = v));
    m.forEach((v, i) => (vals[`m${i}`] = v ?? ""));
    return fill(tpl, vals);
  }
  for (const sep of [", ", " · ", "; "]) {
    if (key.includes(sep)) {
      const raw = key.split(sep);
      const parts = raw.map((p) => lookup(lc, p, depth + 1));
      if (parts.some((p) => p !== null)) return raw.map((p, i) => parts[i] ?? p).join(sep);
    }
  }
  const d = dates(lc, key);
  return d !== key ? d : null;
}

/** The demo text in the chosen language, or the text unchanged when there is no translation. */
export function translateDemo(locale: Locale, text: string): string {
  if (locale === "en") return text;
  if (locale === "he") return translateHe(text);
  const key = norm(text);
  if (!key) return text;
  const lead = text.match(/^\s*/)![0];
  const tail = text.match(/\s*$/)![0];
  const hit = lookup(locale, key);
  return hit === null ? text : lead + hit + tail;
}

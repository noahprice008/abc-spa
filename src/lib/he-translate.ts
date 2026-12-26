import { HE_EXACT, HE_PATTERNS } from "@/lib/he-dictionary";

const norm = (s: string) => s.replace(/\s+/g, " ").trim();

const DAYS_LONG: Record<string, string> = {
  Sunday: "יום ראשון",
  Monday: "יום שני",
  Tuesday: "יום שלישי",
  Wednesday: "יום רביעי",
  Thursday: "יום חמישי",
  Friday: "יום שישי",
  Saturday: "יום שבת",
};
const DAYS_SHORT: Record<string, string> = {
  Sun: "יום א׳",
  Mon: "יום ב׳",
  Tue: "יום ג׳",
  Wed: "יום ד׳",
  Thu: "יום ה׳",
  Fri: "יום ו׳",
  Sat: "יום ש׳",
};
const MONTHS_LONG: Record<string, string> = {
  January: "ינואר",
  February: "פברואר",
  March: "מרץ",
  April: "אפריל",
  May: "מאי",
  June: "יוני",
  July: "יולי",
  August: "אוגוסט",
  September: "ספטמבר",
  October: "אוקטובר",
  November: "נובמבר",
  December: "דצמבר",
};
const MONTHS_SHORT: Record<string, string> = {
  Jan: "ינו׳",
  Feb: "פבר׳",
  Mar: "מרץ",
  Apr: "אפר׳",
  May: "מאי",
  Jun: "יוני",
  Jul: "יולי",
  Aug: "אוג׳",
  Sep: "ספט׳",
  Oct: "אוק׳",
  Nov: "נוב׳",
  Dec: "דצמ׳",
};

const dayRe = "(Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Saturday)";
const dayShortRe = "(Sun|Mon|Tue|Wed|Thu|Fri|Sat)";
const monthLongRe =
  "(January|February|March|April|May|June|July|August|September|October|November|December)";
const monthShortRe = "(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)";

/** 12-hour times become 24-hour, as Israelis read them. */
function times(s: string): string {
  return s.replace(/\b(\d{1,2}):(\d{2}) ?(AM|PM)\b/g, (_m, h: string, mi: string, ap: string) => {
    let hh = Number(h) % 12;
    if (ap === "PM") hh += 12;
    return `${hh}:${mi}`;
  });
}

/** Dates in the forms the app prints: "Sunday, November 29th, 2026", "Dec 14", "Mon 21 Dec, 18:00". */
function dates(s: string): string {
  let out = s;
  out = out.replace(/\bToday, /g, "היום, ");
  // "Saturday, December 19th, 2026" / "December 23rd" / "Saturday, December 19"
  out = out.replace(
    new RegExp(`${monthLongRe} (\\d{1,2})(?!\\d)(?:st|nd|rd|th)?(?:, (\\d{4}))?`, "g"),
    (_m, mo: string, d: string, y?: string) => `${d} ב${MONTHS_LONG[mo]}${y ? ` ${y}` : ""}`,
  );
  // "December 2026"
  out = out.replace(
    new RegExp(`${monthLongRe} (\\d{4})`, "g"),
    (_m, mo: string, y: string) => `${MONTHS_LONG[mo]} ${y}`,
  );
  // "Mon 21 Dec" / "21 Dec"
  out = out.replace(
    new RegExp(`(?:${dayShortRe} )?(\\d{1,2}) ${monthShortRe}\\b`, "g"),
    (_m, dy: string | undefined, d: string, mo: string) =>
      `${dy ? `${DAYS_SHORT[dy]}, ` : ""}${d} ב${MONTHS_SHORT[mo]}`,
  );
  // "Dec 14"
  out = out.replace(
    new RegExp(`\\b${monthShortRe} (\\d{1,2})\\b`, "g"),
    (_m, mo: string, d: string) => `${d} ב${MONTHS_SHORT[mo]}`,
  );
  out = out.replace(new RegExp(`\\b${dayRe}\\b`, "g"), (_m, d: string) => DAYS_LONG[d]);
  out = out.replace(new RegExp(`^${dayShortRe}$`), (_m, d: string) =>
    DAYS_SHORT[d].replace("יום ", ""),
  );
  return times(out);
}

/** Hebrew for one piece of UI text, or the text unchanged when there is no translation. */
export function translateHe(text: string): string {
  const key = norm(text);
  if (!key) return text;
  const lead = text.match(/^\s*/)![0];
  const tail = text.match(/\s*$/)![0];
  const hit = lookup(key);
  return hit === null ? text : lead + hit + tail;
}

function lookup(key: string, depth = 0): string | null {
  const exact = HE_EXACT[key];
  if (exact !== undefined) return exact;
  if (depth > 3) return null;
  for (const [re, make] of HE_PATTERNS) {
    const m = key.match(re);
    if (m)
      return make(
        m.slice(1).map((g) => (g === undefined ? "" : (lookup(g, depth + 1) ?? g))),
        m,
      );
  }
  // A list such as "Deep Tissue, Aromatherapy" or "Deep Tissue Massage, Dec 24".
  for (const sep of [", ", " · ", "; "]) {
    if (key.includes(sep)) {
      const parts = key.split(sep).map((p) => lookup(p, depth + 1));
      if (parts.some((p) => p !== null))
        return key
          .split(sep)
          .map((p, i) => parts[i] ?? p)
          .join(sep);
    }
  }
  const d = dates(key);
  return d !== key ? d : null;
}

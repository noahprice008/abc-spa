// Builds the price-list emails (English) into public/email/t/, one set per currency.
// Run: node scripts/make-price-emails.mjs
// Placeholders filled in by n8n: ZZNAMEZZ, ZZIDZZ, ZZSUMMARYZZ (the client's answers, as safe HTML).
import { mkdirSync, writeFileSync } from "node:fs";
import {
  CURRENCIES,
  PACKAGE_COPY,
  INCLUDED,
  OWN_TOOL,
  PACKAGE_COPY_HE,
  INCLUDED_HE,
  OWN_TOOL_HE,
} from "../pricing/pricing.mjs";

/** Go-live switch. Keep equal to PAYPAL_LIVE in src/lib/checkout.ts, and run this script after changing it. */
const PAYPAL_LIVE = true;

const HOSTS = { en: "https://spa.elevex.digital", he: "https://spa.il.elevex.digital" };
const F = "Manrope,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const out = new URL("../public/email/t/", import.meta.url);
mkdirSync(out, { recursive: true });

const money = (sym, n) => `<bdi>${sym}${n.toLocaleString("en-US")}</bdi>`;

/** Words that change between the English and Hebrew emails. */
const L = {
  en: {
    dir: "ltr",
    align: "left",
    footer:
      'More from ELEVEX: <a href="https://myoffice.elevex.digital/?utm_source=email&amp;utm_medium=email&amp;utm_campaign=spaflow" style="color:#1a6dff;">Digital offices</a> &middot; <a href="https://elevex.digital/solutions?utm_source=email&amp;utm_medium=email&amp;utm_campaign=spaflow" style="color:#1a6dff;">Apps, websites and social media</a> &middot; <a href="https://consult.elevex.digital/?utm_source=email&amp;utm_medium=email&amp;utm_campaign=spaflow" style="color:#1a6dff;">Time-Saver Review</a><br>ELEVEX &middot; Digital Solutions &amp; Systems Development<br><a href="https://elevex.digital" style="color:#7a879c;">elevex.digital</a> &middot; You are receiving this because you asked for SpaFlow prices at spa.elevex.digital.',
    month: " a month",
    build: (m) => `One-off build fee of ${m}, which includes your first month.`,
    choose: (n) => `Choose ${n}`,
  },
  he: {
    dir: "rtl",
    align: "right",
    footer:
      'ELEVEX &middot; Digital Solutions &amp; Systems Development<br><a href="https://elevex.digital" style="color:#7a879c;">elevex.digital</a> &middot; קיבלתם מייל זה כי ביקשתם מחירי SpaFlow באתר spa.il.elevex.digital.',
    month: " לחודש",
    build: (m) => `עלות בנייה חד־פעמית של ${m}, הכוללת את החודש הראשון.`,
    choose: (n) => `בחרו ${n}`,
  },
};

const shell = (
  lang,
  title,
  heading,
  intro,
  body,
  preheader,
  cta,
) => `<!doctype html><html lang="${lang}" dir="${L[lang].dir}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#e9eef7;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#e9eef7;font-size:1px;line-height:1px;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#e9eef7" dir="${L[lang].dir}"><tr><td align="center" style="padding:20px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;font-family:${F};color:#14213d;">
<tr><td bgcolor="#0b1736" style="background:#0b1736;border-radius:20px 20px 0 0;padding:26px 28px 30px 28px;text-align:${L[lang].align};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td><img src="https://elevex.digital/elevex-wordmark-dark.png" width="140" alt="ELEVEX" style="display:block;border:0;width:140px;height:auto;color:#ffffff;font-weight:800;"></td><td align="${lang === "he" ? "left" : "right"}" style="font-family:${F};font-size:14px;font-weight:700;color:#a9bbd8;">SpaFlow</td></tr></table>
<h1 style="margin:30px 0 0 0;font-size:32px;line-height:1.14;letter-spacing:-0.5px;font-weight:800;color:#ffffff;font-family:${F};">${heading}</h1>
<p style="margin:14px 0 0 0;font-size:18px;line-height:1.5;color:#d5dff0;font-family:${F};">${intro}</p>${cta ? `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0 0 0;"><tr><td bgcolor="#1a6dff" style="background:#1a6dff;border-radius:99px;"><a href="${cta[1]}" target="_blank" style="display:inline-block;padding:16px 30px;font-family:${F};font-size:18px;line-height:1.2;font-weight:800;color:#ffffff;text-decoration:none;">${cta[0]}</a></td></tr></table>` : ""}</td></tr>
<tr><td bgcolor="#0b1736" style="background:#0b1736;line-height:0;font-size:0;"><img src="https://elevex.digital/email/spa.jpg" alt="" width="600" style="display:block;border:0;width:100%;height:auto;"></td></tr>
<tr><td bgcolor="#ffffff" style="background:#ffffff;padding:22px 20px 10px 20px;border-radius:0 0 20px 20px;text-align:${L[lang].align};">${body}</td></tr>
<tr><td style="padding:18px 8px 0 8px;font-family:${F};font-size:12px;line-height:1.6;color:#7a879c;text-align:center;">${L[lang].footer}</td></tr>
</table></td></tr></table></body></html>`;

function card(lang, cur, sym, id, [monthly, build], recommended) {
  const c = (lang === "he" ? PACKAGE_COPY_HE : PACKAGE_COPY)[id];
  const border = recommended ? "2px solid #1a6dff" : "1px solid #dbe4f0";
  const btnBg = recommended ? "#1a6dff" : "#ffffff";
  const btnFg = recommended ? "#ffffff" : "#1a6dff";
  const rows = c.bullets
    .map(
      (b) =>
        `<tr><td width="22" valign="top" style="font-size:15px;line-height:1.5;color:#1a6dff;font-weight:800;font-family:${F};">&#10003;</td><td style="font-size:15px;line-height:1.5;color:#52607a;font-family:${F};padding-bottom:4px;text-align:${L[lang].align};">${b}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;border:${border};border-radius:14px;margin:0 0 14px 0;"><tr><td style="padding:22px;">
<p style="margin:0;font-size:12px;letter-spacing:2px;font-weight:800;color:#1a6dff;font-family:${F};text-transform:uppercase;">${c.tag}</p>
<p style="margin:4px 0 0 0;font-size:26px;line-height:1.2;font-weight:800;color:#14213d;font-family:${F};" dir="ltr">${c.name}</p>
<p style="margin:8px 0 0 0;font-size:34px;line-height:1.1;font-weight:800;color:#14213d;font-family:${F};">${money(sym, monthly)}<span style="font-size:16px;font-weight:600;color:#52607a;">${L[lang].month}</span></p>
<p style="margin:2px 0 0 0;font-size:14px;color:#52607a;font-family:${F};">${L[lang].build(money(sym, build))}</p>
<p style="margin:12px 0;font-size:15px;line-height:1.5;color:#14213d;font-family:${F};">${c.line}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 16px 0;">${rows}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${btnBg}" style="background:${btnBg};border:2px solid #1a6dff;border-radius:99px;"><a href="${HOSTS[lang]}/choose?r=ZZIDZZ&amp;p=${id}&amp;c=${cur}" target="_blank" style="display:block;padding:14px 18px;font-family:${F};font-size:16px;font-weight:800;color:${btnFg};text-decoration:none;">${L[lang].choose(c.name)}</a></td></tr></table>
</td></tr></table>`;
}

const note = (t) =>
  `<p style="margin:4px 4px 18px 4px;font-size:14px;line-height:1.5;color:#52607a;font-family:${F};">${t}</p>`;

const T = {
  en: {
    heading: [
      "More time for your guests. Less for the schedule.",
      "Your prices are still here, ZZNAMEZZ",
      "Thank you, ZZNAMEZZ. We have your choice.",
    ],
    summaryTitle: "What you told us",
    intro: (cur) =>
      "Hi ZZNAMEZZ, thank you for telling us about your spa. Here are your three plans in " +
      cur +
      ". Choose one with a single tap, with no obligation.",
    reminder:
      "Pick the plan that suits your spa with one tap, or reply with any question. There is no obligation.",
    confirm: "One more step, and we can start building around your spa.",
    optionsNote:
      (PAYPAL_LIVE ? "You see your order before you pay, securely with PayPal. " : "") +
      INCLUDED +
      " " +
      OWN_TOOL +
      " Start small and upgrade anytime, no fuss. Build fees for upgrades are quoted before you commit. Prices are valid for 14 days. Names, treatments and photos are added after the build. Questions? Just reply to this email.",
    reminderNote: "Not for you? No need to do anything. We will not email again about this.",
    confirmNote:
      "Changed your mind? Reply to this email and tell us. Nothing is final until you confirm the build with us.",
    briefBody:
      "This short form tells us about your team, treatments and hours, so we can build around you. It takes about ten minutes and you can save and come back.",
    briefButton: "Open the set-up form",
    pre: [
      "Your three plans and prices. Choose one with a single tap.",
      "Your prices are still open.",
      "We have your choice. Next steps follow shortly.",
    ],
  },
  he: {
    heading: [
      "בחרו את החבילה שמתאימה לספא שלכם",
      "המחירים שלכם עדיין מחכים",
      "קיבלנו את הבחירה שלכם",
    ],
    summaryTitle: "מה שסיפרתם לנו",
    intro: (cur) =>
      "ZZNAMEZZ, תודה שסיפרתם לנו על הספא. הנה שלוש החבילות שלכם ב" +
      (cur === "ILS" ? "שקלים" : cur) +
      ". בוחרים אחת בלחיצה, בלי התחייבות.",
    reminder:
      "ZZNAMEZZ, תזכורת קטנה שרשימת המחירים שלכם עדיין פתוחה. בחרו חבילה בלחיצה, או השיבו עם כל שאלה.",
    confirm: "ZZNAMEZZ, תודה. רשמנו את בחירתכם ונשלח לכם את השלבים הבאים בקרוב.",
    optionsNote:
      (PAYPAL_LIVE ? "רואים את ההזמנה לפני שמשלמים, בצורה מאובטחת דרך פייפאל. " : "") +
      INCLUDED_HE +
      " " +
      OWN_TOOL_HE +
      " מתחילים בקטן ומשדרגים בכל עת, בלי טרחה. עלות בנייה של שדרוגים תימסר לפני שתתחייבו. המחירים בתוקף ל-14 ימים. שמות, טיפולים ותמונות מתווספים אחרי הבנייה. שאלות? פשוט השיבו למייל הזה.",
    reminderNote: "זה לא בשבילכם? אין צורך לעשות דבר. לא נשלח על כך מייל נוסף.",
    confirmNote: "התחרטתם? השיבו למייל וספרו לנו. שום דבר לא סופי עד שתאשרו איתנו את הבנייה.",
    briefBody:
      "הטופס הקצר הזה מספר לנו על הצוות, הטיפולים והשעות שלכם, כדי שנבנה סביבכם. זה לוקח כעשר דקות ואפשר לשמור ולחזור.",
    briefButton: "פתיחת טופס ההגדרה",
    pre: [
      "שלוש החבילות והמחירים שלכם. בוחרים אחת בלחיצה.",
      "מחירי החבילות שלכם עדיין פתוחים.",
      "קיבלנו את הבחירה שלכם. השלבים הבאים בקרוב.",
    ],
  },
};

const briefText = (lang) =>
  `<p style="margin:12px 4px 14px 4px;font-size:17px;line-height:1.55;color:#14213d;font-family:${F};">${T[lang].briefBody}</p>`;

/** The ELEVEX bundle, locked 27 Dec 2026: any two or more products, 20% off all of them. English emails only. */
const bundle = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eaf3ff" style="background:#eaf3ff;border-radius:14px;margin:0 0 14px 0;"><tr><td style="padding:18px 22px;font-family:${F};font-size:15px;line-height:1.5;color:#14213d;"><strong>Bundle &amp; Save 20%.</strong> Take SpaFlow with any other ELEVEX product, such as social media run for you or a digital office, and save 20% on all of them: the build fee and every month. <strong>Want more than SpaFlow? Reply before you pay</strong>, and we will send you one order with the 20% taken off.</td></tr></table>`;

let count = 0;
for (const lang of ["en", "he"]) {
  const t = T[lang];
  const sfx = lang === "he" ? "-he" : "";
  for (const [cur, v] of Object.entries(CURRENCIES)) {
    const cards = ["rise", "climb", "summit"]
      .map((id) => card(lang, cur, v.symbol, id, v[id], false))
      .join("");
    const summary = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eaf3ff" style="background:#eaf3ff;border-${lang === "he" ? "right" : "left"}:4px solid #38bdf8;border-radius:10px;margin:0 0 18px 0;"><tr><td style="padding:14px 18px;font-family:${F};font-size:14px;line-height:1.5;color:#14213d;text-align:${L[lang].align};"><strong>${t.summaryTitle}</strong><br>ZZSUMMARYZZ</td></tr></table>`;
    writeFileSync(
      new URL(`options-${cur}${sfx}.html`, out),
      shell(
        lang,
        "ELEVEX",
        t.heading[0],
        t.intro(cur),
        summary + "ZZSUGGESTZZ" + cards + (lang === "en" ? bundle : "") + note(t.optionsNote),
        t.pre[0],
      ),
    );
    writeFileSync(
      new URL(`reminder-${cur}${sfx}.html`, out),
      shell(
        lang,
        "ELEVEX",
        t.heading[1],
        t.reminder,
        cards + (lang === "en" ? bundle : "") + note(t.reminderNote),
        t.pre[1],
      ),
    );
    writeFileSync(
      new URL(`confirm-${cur}${sfx}.html`, out),
      shell(
        lang,
        "ELEVEX",
        t.heading[2],
        t.confirm,
        briefText(lang) + note(t.confirmNote),
        t.pre[2],
        [t.briefButton, `${HOSTS[lang]}/start?r=ZZIDZZ`],
      ),
    );
    count += 3;
  }
}
console.log("Wrote", count, "templates to public/email/t/");

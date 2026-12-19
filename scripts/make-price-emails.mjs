// Builds the price-list emails (English) into public/email/t/, one set per currency.
// Run: node scripts/make-price-emails.mjs
// Placeholders filled in by n8n: ZZNAMEZZ, ZZIDZZ, ZZSUMMARYZZ (the client's answers, as safe HTML).
import { mkdirSync, writeFileSync } from "node:fs";
import { CURRENCIES, PACKAGE_COPY, INCLUDED, OWN_TOOL } from "../pricing/pricing.mjs";

const HOST = "https://abcspa.elevex.digital";
const F = "Manrope,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";
const out = new URL("../public/email/t/", import.meta.url);
mkdirSync(out, { recursive: true });

const money = (sym, n) => `${sym}${n.toLocaleString("en-US")}`;

const shell = (
  title,
  kicker,
  heading,
  intro,
  body,
  preheader,
) => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:0;background:#eef3fb;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:#eef3fb;font-size:1px;line-height:1px;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eef3fb"><tr><td align="center" style="padding:20px 12px;">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;font-family:${F};color:#0f1b2d;">
<tr><td bgcolor="#0a1628" style="background:#0a1628;border-radius:16px 16px 0 0;padding:26px 28px 24px 28px;">
<p style="margin:0 0 6px 0;font-size:12px;letter-spacing:2px;font-weight:800;color:#38bdf8;text-transform:uppercase;font-family:${F};">${kicker}</p>
<h1 style="margin:0;font-size:26px;line-height:1.2;font-weight:800;color:#ffffff;font-family:${F};">${heading}</h1>
<p style="margin:12px 0 0 0;font-size:16px;line-height:1.5;color:#cfd9ea;font-family:${F};">${intro}</p></td></tr>
<tr><td bgcolor="#f7faff" style="background:#f7faff;padding:22px 20px 10px 20px;border-radius:0 0 16px 16px;">${body}</td></tr>
<tr><td style="padding:18px 8px 0 8px;font-family:${F};font-size:12px;line-height:1.6;color:#7a879c;text-align:center;">ELEVEX &middot; Digital Solutions &amp; Systems Development<br><a href="https://elevex.digital" style="color:#7a879c;">elevex.digital</a> &middot; You are receiving this because you asked for prices at abcspa.elevex.digital.</td></tr>
</table></td></tr></table></body></html>`;

function card(sym, id, [monthly, build], recommended) {
  const c = PACKAGE_COPY[id];
  const border = recommended ? "2px solid #2563eb" : "1px solid #dbe4f0";
  const btnBg = recommended ? "#2563eb" : "#ffffff";
  const btnFg = recommended ? "#ffffff" : "#2563eb";
  const rows = c.bullets
    .map(
      (b) =>
        `<tr><td width="22" valign="top" style="font-size:15px;line-height:1.5;color:#2563eb;font-weight:800;font-family:${F};">&#10003;</td><td style="font-size:15px;line-height:1.5;color:#52607a;font-family:${F};padding-bottom:4px;">${b}</td></tr>`,
    )
    .join("");
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#ffffff" style="background:#ffffff;border:${border};border-radius:14px;margin:0 0 14px 0;"><tr><td style="padding:22px;">
<p style="margin:0;font-size:12px;letter-spacing:2px;font-weight:800;color:#2563eb;font-family:${F};text-transform:uppercase;">${c.tag}</p>
<p style="margin:4px 0 0 0;font-size:24px;line-height:1.2;font-weight:800;color:#0f1b2d;font-family:${F};">${c.name}</p>
<p style="margin:8px 0 0 0;font-size:34px;line-height:1.1;font-weight:800;color:#0f1b2d;font-family:${F};">${money(sym, monthly)}<span style="font-size:16px;font-weight:600;color:#52607a;"> a month</span></p>
<p style="margin:2px 0 0 0;font-size:14px;color:#52607a;font-family:${F};">One-off build fee of ${money(sym, build)}, which includes your first month.</p>
<p style="margin:12px 0;font-size:15px;line-height:1.5;color:#0f1b2d;font-family:${F};">${c.line}</p>
<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:0 0 16px 0;">${rows}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td align="center" bgcolor="${btnBg}" style="background:${btnBg};border:2px solid #2563eb;border-radius:10px;"><a href="${HOST}/choose?r=ZZIDZZ&amp;p=${id}" target="_blank" style="display:block;padding:14px 18px;font-family:${F};font-size:16px;font-weight:800;color:${btnFg};text-decoration:none;">Choose ${c.name}</a></td></tr></table>
</td></tr></table>`;
}

const note = (t) =>
  `<p style="margin:4px 4px 18px 4px;font-size:14px;line-height:1.5;color:#52607a;font-family:${F};">${t}</p>`;

for (const [cur, v] of Object.entries(CURRENCIES)) {
  const cards = ["rise", "climb", "summit"].map((id) => card(v.symbol, id, v[id], false)).join("");
  const summary = `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" bgcolor="#eaf3ff" style="background:#eaf3ff;border-left:4px solid #38bdf8;border-radius:10px;margin:0 0 18px 0;"><tr><td style="padding:14px 18px;font-family:${F};font-size:14px;line-height:1.5;color:#0f1b2d;"><strong>What you told us</strong><br>ZZSUMMARYZZ</td></tr></table>`;
  writeFileSync(
    new URL(`options-${cur}.html`, out),
    shell(
      "ELEVEX",
      "Your prices",
      "Pick the package that fits your spa",
      "Hi ZZNAMEZZ, thank you for telling us about your spa. Here are your three packages in " +
        cur +
        ". Choose one with a single tap, with no obligation.",
      summary +
        "ZZSUGGESTZZ" +
        cards +
        note(
          INCLUDED +
            " " +
            OWN_TOOL +
            " Start small and upgrade anytime, no fuss. Build fees for upgrades are quoted before you commit. Prices are valid for 14 days. Names, treatments and photos are added after the build. Questions? Just reply to this email.",
        ),
      "Your three packages and prices. Choose one with a single tap.",
    ),
  );
  writeFileSync(
    new URL(`reminder-${cur}.html`, out),
    shell(
      "ELEVEX",
      "A quick reminder",
      "Your prices are still waiting",
      "Hi ZZNAMEZZ, a gentle reminder that your price list is open. Pick a package with one tap, or reply with any question.",
      cards + note("Not for you? No need to do anything. We will not email again about this."),
      "Your package prices are still open.",
    ),
  );
  writeFileSync(
    new URL(`confirm-${cur}.html`, out),
    shell(
      "ELEVEX",
      "Thank you",
      "We have your choice",
      "Hi ZZNAMEZZ, thank you. We have recorded your choice and will email you the next steps shortly.",
      note(
        "Changed your mind? Reply to this email and tell us. Nothing is final until you confirm the build with us.",
      ),
      "We have your choice. Next steps follow shortly.",
    ),
  );
}
console.log("Wrote", Object.keys(CURRENCIES).length * 3, "templates to public/email/t/");

import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, CheckCircle2, Loader2, Lock } from "lucide-react";
import { useState } from "react";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { Button } from "@/components/ui/button";
import { PAYPAL_LIVE, startCheckout, type StartState } from "@/lib/checkout";
import type { PackageId } from "@/lib/config";
import { HostLangProvider, useFunnelLang } from "@/lib/funnel";
import { track } from "@/lib/tracking";
import { CURRENCIES, PACKAGE_COPY, PACKAGE_COPY_HE } from "../../pricing/pricing.mjs";

const text = (v: unknown) => (typeof v === "string" || typeof v === "number" ? String(v) : "");

/**
 * The page behind the "Choose" buttons in the price email. Email scanners open links by themselves,
 * so nothing is recorded until the person presses the button here. Prices are shown because the
 * visitor already has them in that email.
 */
export const Route = createFileRoute("/choose")({
  validateSearch: (s: Record<string, unknown>) => ({
    r: text(s.r),
    p: s.p === "rise" || s.p === "climb" || s.p === "summit" ? (s.p as PackageId) : "climb",
    /** c = currency of the email, cancelled = back from PayPal, test = our test-mode code. */
    ...(CURRENCIES[text(s.c)] ? { c: text(s.c) } : {}),
    ...(text(s.cancelled) === "1" ? { cancelled: "1" } : {}),
    ...(/^[a-z0-9]{8,32}$/.test(text(s.test)) ? { test: text(s.test) } : {}),
  }),
  head: () => ({
    meta: [{ title: "Your choice — SpaFlow by ELEVEX" }, { name: "robots", content: "noindex" }],
  }),
  component: () => (
    <HostLangProvider>
      <Choose />
    </HostLangProvider>
  ),
});

const COPY = {
  en: {
    title: "Your order",
    build: "Build fee, first month included",
    month: (m: string) =>
      `Then ${m} a month, starting 30 days after your app goes live. Cancel any time.`,
    total: "Total today",
    pay: (m: string) => `Pay ${m} with PayPal`,
    payPlain: "Continue to PayPal",
    opening: "Opening PayPal…",
    secure: "Secure payment by PayPal. We never see your card details.",
    bundle:
      "Taking another ELEVEX product too? Reply to your price email before you pay, and we will send you one order with 20% off all of it.",
    guarantee:
      "Our guarantee: if what we launch doesn't do what we agreed in writing, and we can't fix it within 14 days, we refund your build fee.",
    nextTitle: "What happens next",
    next: [
      "You pay securely, straight away.",
      "You tell us about your team, treatments and hours. It takes about ten minutes.",
      "We build your app around you and put it live.",
    ],
    cancelled:
      "The payment was cancelled and nothing was charged. You can carry on whenever you're ready.",
    terms: "By paying you agree to our",
    termsLink: "terms",
    confirm: (n: string) => `Confirm ${n}`,
    saving: "Saving…",
    confirmNote: "Nothing is charged now. We confirm the build with you before anything is paid.",
    done: (n: string) => `You chose ${n}.`,
    doneBody:
      "Thank you. We have emailed you a confirmation. The next step is to tell us about your team, treatments and hours so we can build around you. It takes about ten minutes and you can save and come back.",
    open: "Open the set-up form",
    changed:
      "Changed your mind? Reply to that email. Nothing is final until you confirm the build with us.",
    failed:
      "We could not save that. Please try again, or reply to your price email and tell us which plan you want.",
    badTitle: "This link isn't valid",
    badBody:
      "Please use the button in your price email, or just reply to it and we will sort it out.",
    problems: {
      error:
        "We couldn't open PayPal just now, and nothing has been charged. Please try again, or reply to our email.",
      pending:
        "PayPal is still processing your payment, so please don't pay again. We'll email you as soon as it clears.",
      closed:
        "This order was refunded, so it can't be paid again. Reply to our email if you'd like to start a new one.",
      invalid:
        "This link isn't valid any more. Please use the button in your email, or just reply to it.",
    },
  },
  he: {
    title: "ההזמנה שלכם",
    build: "עלות בנייה, כולל החודש הראשון",
    month: (m: string) =>
      `לאחר מכן ${m} לחודש, החל מ-30 יום אחרי שהאפליקציה שלכם עולה לאוויר. אפשר לבטל בכל עת.`,
    total: "סך הכול היום",
    pay: (m: string) => `לתשלום ${m} בפייפאל`,
    payPlain: "המשך לפייפאל",
    opening: "פותחים את פייפאל…",
    secure: "תשלום מאובטח דרך פייפאל. אנחנו לא רואים את פרטי הכרטיס שלכם.",
    bundle: "",
    guarantee:
      "האחריות שלנו: אם מה שהשקנו לא עושה את מה שסיכמנו בכתב, ולא נצליח לתקן זאת תוך 14 יום, נחזיר לכם את עלות הבנייה.",
    nextTitle: "מה קורה עכשיו",
    next: [
      "משלמים בצורה מאובטחת, מיד.",
      "מספרים לנו על הצוות, הטיפולים והשעות. זה לוקח כעשר דקות.",
      "אנחנו בונים את האפליקציה סביבכם ומעלים אותה לאוויר.",
    ],
    cancelled: "התשלום בוטל ולא חויבתם. אפשר להמשיך מתי שנוח לכם.",
    terms: "בתשלום אתם מסכימים",
    termsLink: "לתנאי השימוש (באנגלית)",
    confirm: (n: string) => `אישור חבילת ${n}`,
    saving: "שומרים…",
    confirmNote: "לא מחויבים עכשיו. נאשר איתכם את הבנייה לפני כל תשלום.",
    done: (n: string) => `בחרתם ${n}.`,
    doneBody:
      "תודה. שלחנו לכם מייל אישור. השלב הבא הוא לספר לנו על הצוות, הטיפולים והשעות שלכם, כדי שנבנה סביבכם. זה לוקח כעשר דקות ואפשר לשמור ולחזור.",
    open: "לפתיחת טופס ההגדרה",
    changed: "התחרטתם? השיבו למייל וספרו לנו. שום דבר לא סופי עד שתאשרו איתנו את הבנייה.",
    failed:
      "לא הצלחנו לשמור את הבחירה. נסו שוב, או השיבו למייל המחירים וספרו לנו איזו חבילה אתם רוצים.",
    badTitle: "הקישור לא תקין",
    badBody: "השתמשו בכפתור שבמייל המחירים, או פשוט השיבו לו ונסדר את זה.",
    problems: {
      error: "לא הצלחנו לפתוח את פייפאל כרגע, ולא חויבתם. נסו שוב, או השיבו למייל שלנו.",
      pending: "פייפאל עדיין מעבדת את התשלום, אז אל תשלמו שוב. נשלח לכם מייל ברגע שיאושר.",
      closed:
        "ההזמנה הזו זוכתה, ולכן אי אפשר לשלם עליה שוב. השיבו למייל שלנו אם תרצו להתחיל הזמנה חדשה.",
      invalid: "הקישור כבר לא תקין. השתמשו בכפתור שבמייל, או פשוט השיבו לו.",
    },
  },
};

function Choose() {
  const { r, p, c, cancelled, test } = Route.useSearch();
  const lang = useFunnelLang();
  const t = COPY[lang];
  const pack = (lang === "he" ? PACKAGE_COPY_HE : PACKAGE_COPY)[p];
  const paying = PAYPAL_LIVE || Boolean(test);
  const price = c ? CURRENCIES[c] : null;
  const money = (i: 0 | 1) =>
    price ? `${price.symbol}${price[p][i].toLocaleString("en-US")}` : "";
  const [state, setState] = useState<StartState | "idle" | "working" | "done" | "failed">("idle");

  const confirm = async () => {
    setState("working");
    const res = await fetch("/api/intake-accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ r, p }),
    }).catch(() => null);
    if (res?.ok) track("intake_choose", { package: p });
    setState(res?.ok ? "done" : "failed");
  };
  const pay = async () => {
    setState("working");
    track("checkout_start", { package: p });
    const reply = await startCheckout(r, p, test ?? "");
    if (reply.url) window.location.assign(reply.url);
    else setState(reply.state);
  };

  const problem =
    state === "failed"
      ? t.failed
      : state === "error" || state === "pending" || state === "closed" || state === "invalid"
        ? t.problems[state]
        : "";
  const valid = /^[A-Za-z0-9_-]{6,64}$/.test(r);

  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader variant="landing" />
      <div className="mx-auto max-w-xl px-6 py-14 sm:py-20" data-no-he>
        {!valid ? (
          <div className="text-center">
            <h1 className="font-serif text-3xl">{t.badTitle}</h1>
            <p className="mt-4 text-muted-foreground">{t.badBody}</p>
          </div>
        ) : state === "done" ? (
          <div className="text-center" role="status">
            <CheckCircle2
              className="mx-auto h-12 w-12 text-[color:var(--gold)]"
              aria-hidden="true"
            />
            <h1 className="mt-6 font-serif text-4xl">{t.done(pack.name)}</h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">{t.doneBody}</p>
            <Button asChild size="lg" className="mt-8 h-12 rounded-full px-8">
              <Link to="/start" search={{ r }}>
                {t.open}
              </Link>
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">{t.changed}</p>
          </div>
        ) : (
          <>
            <h1 className="font-serif text-4xl">{t.title}</h1>
            {cancelled && state === "idle" && (
              <p role="status" className="mt-4 rounded-xl border border-border bg-card p-4">
                {t.cancelled}
              </p>
            )}
            <div className="mt-6 rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-luxe)]">
              <p className="text-sm font-medium text-primary">{pack.tag}</p>
              <h2 className="mt-1 text-3xl">
                <bdi>{pack.name}</bdi>
              </h2>
              <ul className="mt-4 space-y-2">
                {pack.bullets.map((b) => (
                  <li key={b} className="flex gap-2.5 leading-relaxed">
                    <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
              {price && (
                <div className="mt-6 border-t border-border pt-4">
                  <p className="flex items-baseline justify-between gap-4">
                    <span className={paying ? "text-lg font-semibold" : ""}>
                      {paying ? t.total : t.build}
                    </span>
                    <bdi className="text-2xl font-semibold tabular-nums">{money(1)}</bdi>
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {paying && <>{t.build}. </>}
                    {t.month(money(0))}
                  </p>
                </div>
              )}
              {problem && (
                <p role="alert" className="mt-5 text-sm font-medium text-destructive">
                  {problem}
                </p>
              )}
              <Button
                size="lg"
                className="mt-6 h-14 w-full whitespace-normal rounded-full text-base"
                disabled={!["idle", "failed", "error"].includes(state)}
                onClick={paying ? pay : confirm}
              >
                {state === "working" && (
                  <Loader2 className="me-2 h-4 w-4 animate-spin" aria-hidden="true" />
                )}
                {state === "working"
                  ? paying
                    ? t.opening
                    : t.saving
                  : paying
                    ? price
                      ? t.pay(money(1))
                      : t.payPlain
                    : t.confirm(pack.name)}
              </Button>
              <p className="mt-3 flex items-start justify-center gap-2 text-sm text-muted-foreground">
                {paying && <Lock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
                {paying ? t.secure : t.confirmNote}
              </p>
            </div>
            {paying && (
              <>
                {t.bundle && (
                  <p className="mt-6 rounded-xl bg-secondary p-4 leading-relaxed">{t.bundle}</p>
                )}
                <p className="mt-6 leading-relaxed">{t.guarantee}</p>
                <h2 className="mt-8 text-2xl">{t.nextTitle}</h2>
                <ol className="mt-4 space-y-3">
                  {t.next.map((step, i) => (
                    <li key={step} className="flex gap-3">
                      <span
                        aria-hidden="true"
                        className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
                      >
                        {i + 1}
                      </span>
                      <span className="pt-0.5">{step}</span>
                    </li>
                  ))}
                </ol>
                <p className="mt-6 text-sm text-muted-foreground">
                  {t.terms}{" "}
                  <a className="underline underline-offset-4" href="https://elevex.digital/terms">
                    {t.termsLink}
                  </a>
                  .
                </p>
              </>
            )}
          </>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}

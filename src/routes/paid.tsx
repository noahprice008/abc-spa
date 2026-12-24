import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { Button } from "@/components/ui/button";
import { finishCheckout, type PaidState } from "@/lib/checkout";
import { HostLangProvider, useFunnelLang } from "@/lib/funnel";
import { track } from "@/lib/tracking";
import { CURRENCIES } from "../../pricing/pricing.mjs";

/** PayPal sends the customer back here with ?token=<PayPal order>. n8n takes the payment and confirms it. */
export const Route = createFileRoute("/paid")({
  head: () => ({
    meta: [{ title: "Your payment — SpaFlow by ELEVEX" }, { name: "robots", content: "noindex" }],
  }),
  component: () => (
    <HostLangProvider>
      <Paid />
    </HostLangProvider>
  ),
});

type Messages = Record<Exclude<PaidState, "paid">, [title: string, body: string]>;
const COPY = {
  en: {
    wait: "Confirming your payment…",
    waitBody: "This takes a few seconds. Please keep this page open.",
    title: "Payment received. Thank you.",
    body: "One step left: tell us about your team, treatments and hours, so we can build around you. It takes about ten minutes, and you can save and come back.",
    open: "Open the set-up form",
    order: "Order",
    paid: "Paid with PayPal",
    later:
      "We have emailed your confirmation with the same link, so you can do this later if you prefer.",
    again: "Back to your order",
    messages: {
      pending: [
        "Your payment is being processed",
        "PayPal has your payment and is still checking it. Please don't pay again. We'll email you the moment it clears, with your next step.",
      ],
      declined: [
        "PayPal couldn't take that payment",
        "Nothing has been charged. Please try again with another card or PayPal account.",
      ],
      open: [
        "Your payment isn't finished",
        "Nothing has been charged. You can carry on whenever you're ready.",
      ],
      refunded: ["This payment was refunded", "Reply to our email if you'd like to start again."],
      failed: [
        "We couldn't confirm your payment",
        "Please check your email before you try again. If you've paid, your confirmation will arrive within a few minutes.",
      ],
      unknown: [
        "We couldn't find this payment",
        "Please check your email for your confirmation, or reply to it and we'll sort it out.",
      ],
      error: [
        "We couldn't confirm your payment yet",
        "Please don't pay again. If your payment went through, your confirmation will arrive by email within a few minutes. You can also refresh this page.",
      ],
    } as Messages,
  },
  he: {
    wait: "מאשרים את התשלום…",
    waitBody: "זה לוקח כמה שניות. השאירו את העמוד פתוח.",
    title: "התשלום התקבל. תודה.",
    body: "נשאר שלב אחד: ספרו לנו על הצוות, הטיפולים והשעות שלכם, כדי שנבנה סביבכם. זה לוקח כעשר דקות, ואפשר לשמור ולחזור.",
    open: "לפתיחת טופס ההגדרה",
    order: "הזמנה",
    paid: "שולם דרך פייפאל",
    later: "שלחנו לכם מייל אישור עם אותו קישור, כך שאפשר לעשות את זה גם מאוחר יותר.",
    again: "חזרה להזמנה",
    messages: {
      pending: [
        "התשלום שלכם בעיבוד",
        "התשלום אצל פייפאל ועדיין נבדק. אל תשלמו שוב. נשלח לכם מייל עם השלב הבא ברגע שיאושר.",
      ],
      declined: [
        "פייפאל לא הצליחה לבצע את התשלום",
        "לא חויבתם. נסו שוב עם כרטיס אחר או חשבון פייפאל אחר.",
      ],
      open: ["התשלום לא הושלם", "לא חויבתם. אפשר להמשיך מתי שנוח לכם."],
      refunded: ["התשלום הזה זוכה", "השיבו למייל שלנו אם תרצו להתחיל מחדש."],
      failed: [
        "לא הצלחנו לאשר את התשלום",
        "בדקו את המייל לפני שאתם מנסים שוב. אם שילמתם, האישור יגיע תוך כמה דקות.",
      ],
      unknown: [
        "לא מצאנו את התשלום הזה",
        "בדקו אם קיבלתם מייל אישור, או השיבו לאחד המיילים שלנו ונסדר את זה.",
      ],
      error: [
        "עדיין לא הצלחנו לאשר את התשלום",
        "אל תשלמו שוב. אם התשלום עבר, האישור יגיע במייל תוך כמה דקות. אפשר גם לרענן את העמוד.",
      ],
    } as Messages,
  },
};

function Paid() {
  const t = COPY[useFunnelLang()];
  const [paid, setPaid] = useState<Awaited<ReturnType<typeof finishCheckout>> | null>(null);
  const asked = useRef(false);

  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    // Read as plain text: the router would turn an id such as 12E345 into a number.
    const token = new URLSearchParams(window.location.search).get("token") ?? "";
    void finishCheckout(/^[A-Z0-9]{10,30}$/.test(token) ? token : "").then((d) => {
      setPaid(d);
      if (d.state === "paid")
        track("purchase", { transaction_id: d.orderNo, value: d.amount, currency: d.currency });
    });
  }, []);

  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader variant="landing" />
      <div className="mx-auto max-w-xl px-6 py-20 text-center" data-no-he>
        {!paid ? (
          <div role="status">
            <Loader2 className="mx-auto h-10 w-10 animate-spin text-primary" aria-hidden="true" />
            <h1 className="mt-6 font-serif text-3xl">{t.wait}</h1>
            <p className="mt-3 text-muted-foreground">{t.waitBody}</p>
          </div>
        ) : paid.state === "paid" ? (
          <div role="status">
            <CheckCircle2
              className="mx-auto h-12 w-12 text-[color:var(--gold)]"
              aria-hidden="true"
            />
            <h1 className="mt-6 font-serif text-4xl">{t.title}</h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">{t.body}</p>
            <Button asChild size="lg" className="mt-8 h-12 rounded-full px-8">
              <a href={paid.next}>{t.open}</a>
            </Button>
            <dl className="mt-8 grid grid-cols-[1fr_auto] gap-x-4 gap-y-2 rounded-2xl border border-border bg-card p-5 text-start">
              <dt className="text-muted-foreground">{t.order}</dt>
              <dd className="font-semibold">
                <bdi>{paid.orderNo}</bdi>
              </dd>
              <dt className="text-muted-foreground">{t.paid}</dt>
              <dd className="font-semibold tabular-nums">
                <bdi>
                  {CURRENCIES[paid.currency]?.symbol}
                  {paid.amount.toLocaleString("en-US")}
                </bdi>
              </dd>
            </dl>
            <p className="mt-4 text-sm text-muted-foreground">{t.later}</p>
          </div>
        ) : (
          <div role="alert">
            <h1 className="font-serif text-3xl">{t.messages[paid.state][0]}</h1>
            <p className="mt-4 text-muted-foreground">{t.messages[paid.state][1]}</p>
            {paid.again && (
              <Button asChild size="lg" className="mt-8 h-12 rounded-full px-8">
                <a href={paid.again}>{t.again}</a>
              </Button>
            )}
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}

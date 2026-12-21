import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PACKAGES, type PackageId } from "@/lib/config";
import { HostLangProvider, useFunnelLang } from "@/lib/funnel";
import { track } from "@/lib/tracking";

export const Route = createFileRoute("/choose")({
  validateSearch: (s: Record<string, unknown>) => ({
    r: typeof s.r === "string" ? s.r : "",
    p: s.p === "rise" || s.p === "climb" || s.p === "summit" ? (s.p as PackageId) : "climb",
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

function Choose() {
  const { r, p } = Route.useSearch();
  const lang = useFunnelLang();
  const he = lang === "he";
  const planName = he ? { rise: "חבילת רוגע", climb: "חבילת זוהר", summit: "חבילת אושר" }[p] : PACKAGES[p].name;
  const [state, setState] = useState<"working" | "done" | "failed">("working");

  // One tap in the price email records the choice. Running it again is harmless.
  useEffect(() => {
    let live = true;
    fetch("/api/intake-accept", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ r, p }),
    })
      .then((res) => {
        if (!live) return;
        setState(res.ok ? "done" : "failed");
        if (res.ok) track("intake_choose", { package: p });
      })
      .catch(() => live && setState("failed"));
    return () => {
      live = false;
    };
  }, [r, p]);

  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader variant="landing" />
      <div className="mx-auto max-w-xl px-6 py-24 text-center">
        {state === "working" && (
          <Loader2
            className="mx-auto h-10 w-10 animate-spin text-muted-foreground"
            aria-label={he ? "שומר" : "Saving"}
          />
        )}
        {state === "done" && (
          <>
            <CheckCircle2
              className="mx-auto h-12 w-12 text-[color:var(--gold)]"
              aria-hidden="true"
            />
            <h1 className="mt-6 font-serif text-4xl">
              {he ? `בחרתם ${planName}.` : `You chose ${planName}.`}
            </h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              {he
                ? "תודה. שלחנו לכם מייל אישור. השלב הבא הוא לספר לנו על הצוות, הטיפולים והשעות שלכם, כדי שנבנה סביבכם. זה לוקח כעשר דקות ואפשר לשמור ולחזור. הטופס באנגלית."
                : "Thank you. We have emailed you a confirmation. The next step is to tell us about your team, treatments and hours so we can build around you. It takes about ten minutes and you can save and come back."}
            </p>
            <Button asChild size="lg" className="mt-8 h-12 rounded-full px-8">
              <Link to="/start">{he ? "לפתיחת טופס ההגדרה" : "Open the set-up form"}</Link>
            </Button>
            <p className="mt-4 text-sm text-muted-foreground">
              {he
                ? "התחרטתם? השיבו למייל וספרו לנו. שום דבר לא סופי עד שתאשרו איתנו את הבנייה."
                : "Changed your mind? Reply to that email. Nothing is final until you confirm the build with us."}
            </p>
          </>
        )}
        {state === "failed" && (
          <>
            <h1 className="font-serif text-3xl">
              {he ? "לא הצלחנו לשמור את הבחירה." : "We could not save that."}
            </h1>
            <p className="mt-4 text-muted-foreground">
              {he
                ? "השיבו למייל המחירים וספרו לנו איזו חבילה אתם רוצים, ואנחנו נמשיך משם."
                : "Please reply to your price email and tell us which package you want. We will take it from there."}
            </p>
          </>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}

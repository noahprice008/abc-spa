import { createFileRoute } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useState } from "react";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { PACKAGES, type PackageId } from "@/lib/config";
import { track } from "@/lib/tracking";

export const Route = createFileRoute("/choose")({
  validateSearch: (s: Record<string, unknown>) => ({
    r: typeof s.r === "string" ? s.r : "",
    p: s.p === "rise" || s.p === "climb" || s.p === "summit" ? (s.p as PackageId) : "climb",
  }),
  head: () => ({
    meta: [
      { title: "Your choice — Aurelle Spa demo by ELEVEX" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Choose,
});

function Choose() {
  const { r, p } = Route.useSearch();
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
            aria-label="Saving"
          />
        )}
        {state === "done" && (
          <>
            <CheckCircle2
              className="mx-auto h-12 w-12 text-[color:var(--gold)]"
              aria-hidden="true"
            />
            <h1 className="mt-6 font-serif text-4xl">You chose {PACKAGES[p].name}.</h1>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Thank you. We will email you the next steps shortly. You can change your mind by
              replying to that email.
            </p>
          </>
        )}
        {state === "failed" && (
          <>
            <h1 className="font-serif text-3xl">We could not save that.</h1>
            <p className="mt-4 text-muted-foreground">
              Please reply to your price email and tell us which package you want. We will take it
              from there.
            </p>
          </>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}

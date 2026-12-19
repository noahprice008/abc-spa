import { FeatureGate } from "@/components/spa/FeatureGate";
import { money } from "@/lib/money";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Clock } from "lucide-react";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useSpaStore } from "@/lib/spa-store";

export const Route = createFileRoute("/treatments")({
  head: () => ({
    meta: [
      { title: "Treatments · Aurelle Spa" },
      {
        name: "description",
        content: "Explore Aurelle Spa's full menu of massage, facial and aromatherapy rituals.",
      },
      { property: "og:title", content: "Treatments · Aurelle Spa" },
      {
        property: "og:description",
        content: "Massage, facials, hot stone, prenatal and aromatherapy.",
      },
    ],
  }),
  component: () => (
    <FeatureGate feature="publicSite" title="The public treatment menu">
      <TreatmentsPage />
    </FeatureGate>
  ),
});

function TreatmentsPage() {
  const treatments = useSpaStore((s) => s.treatments.filter((t) => t.active));
  return (
    <div className="min-h-screen">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--gold)]">The Menu</div>
        <h1 className="mt-2 font-serif text-5xl">Treatments & Rituals</h1>
        <p className="mt-4 max-w-2xl text-muted-foreground">
          Treatments start on the hour, most last 50 minutes, and a 10-minute break follows each
          one. Open 9am to 5pm daily. Choose the ritual that calls you today.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {treatments.map((t) => (
            <Card key={t.id} className="flex flex-col border-border/60 shadow-none">
              <CardContent className="flex flex-1 flex-col p-6">
                <h2 className="font-serif text-2xl">{t.title}</h2>
                <p className="mt-2 flex-1 text-sm text-muted-foreground">{t.description}</p>
                <div className="mt-6 flex items-center justify-between border-t border-border/60 pt-4">
                  <span className="inline-flex items-center gap-1 text-sm text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" /> {t.duration_minutes} min
                  </span>
                  <span className="font-serif text-xl text-[color:var(--gold)]">
                    {money(t.price)}
                  </span>
                </div>
                <Button asChild className="mt-4 rounded-full">
                  <Link to="/customer" search={{ treatment: t.id } as never}>
                    Book <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}

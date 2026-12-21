import { useRouter } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  CalendarX2,
  Check,
  Hourglass,
  LayoutDashboard,
  MessageCircle,
  Play,
  UserRound,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { ContactForm } from "@/components/spa/ContactForm";
import { PriceRequest } from "@/components/spa/PriceRequest";
import { PriceSticker } from "@/components/spa/PriceSticker";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { TourShowcase } from "@/components/spa/TourShowcase";
import { PACKAGES, type PackageId } from "@/lib/config";
import { FunnelLangProvider, useCopy } from "@/lib/funnel";
import type { FunnelLang } from "@/lib/funnel-copy";
import { setPreviewPackage } from "@/lib/package-preview";
import { store } from "@/lib/spa-store";
import { track } from "@/lib/tracking";

const HE_PLAN_NAMES: Record<PackageId, string> = {
  rise: "חבילת רוגע",
  climb: "חבילת זוהר",
  summit: "חבילת אושר",
};

const STEPS = [
  { role: "therapist", to: "/therapist" as const, icon: UserRound },
  { role: "admin", to: "/admin" as const, icon: LayoutDashboard },
  { role: "customer", to: "/customer" as const, icon: CalendarCheck },
];
const PROBLEM_ICONS = [MessageCircle, CalendarX2, Hourglass];
const PLAN_IDS: PackageId[] = ["rise", "climb", "summit"];

/** The sales home page. One component serves the English site and the Hebrew site. */
export function Landing({ lang }: { lang: FunnelLang }) {
  return (
    <FunnelLangProvider lang={lang}>
      <LandingInner />
    </FunnelLangProvider>
  );
}

function LandingInner() {
  const c = useCopy();
  const planName = (id: PackageId) => (c.dir === "rtl" ? HE_PLAN_NAMES[id] : PACKAGES[id].name);
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const [showBar, setShowBar] = useState(false);
  const arrow = "h-5 w-5 rtl:rotate-180";

  // The phone bar appears once the hero has scrolled out of view.
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const startStep = (step: (typeof STEPS)[number]) => {
    // The demo always shows everything, whatever package a visitor looked at before.
    setPreviewPackage("summit");
    const user = store
      .get()
      .users.find((u) => u.role === step.role && (u.role !== "therapist" || u.approved));
    if (user) store.signIn(user.id);
    track("tour_step", { role: step.role });
    router.navigate({ to: step.to });
  };

  const previewPlan = (id: PackageId) => {
    setPreviewPackage(id);
    const user = store.get().users.find((u) => u.role === "customer");
    if (user) store.signIn(user.id);
    track("package_preview", { package: id, from: "plans" });
    router.navigate({ to: "/customer" });
  };

  return (
    <div dir={c.dir} className="min-h-screen pb-20 md:pb-0">
      <SiteHeader variant="landing" />

      {/* Compact hero: one slim band, so the demo below is on screen straight away */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[radial-gradient(60rem_20rem_at_85%_-20%,var(--teal-soft),transparent)]"
      >
        <div className="mx-auto max-w-7xl px-6 pb-3 pt-4 sm:pt-5">
          <h1 className="text-balance text-[1.6rem] leading-[1.15] sm:text-3xl lg:text-[2.1rem] rtl:leading-[1.25]">
            {c.hero.title}
          </h1>
          <p className="mt-1.5 max-w-3xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {c.hero.body}
          </p>
        </div>
        <svg
          className="wave-divider text-[color:var(--teal-soft)]"
          viewBox="0 0 1200 28"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path
            d="M0 14 C150 28 300 0 450 14 C600 28 750 0 900 14 C1050 28 1125 8 1200 14 L1200 28 L0 28 Z"
            fill="currentColor"
          />
        </svg>
      </section>

      {/* The demo: watch the tour, or use the real thing */}
      <section id="try" className="scroll-mt-20 bg-[color:var(--teal-soft)]">
        <div className="mx-auto max-w-7xl px-4 pb-6 pt-1 sm:px-6">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
              <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--champagne)]" aria-hidden="true" />
              {c.demo.badge}
            </span>
            <h2 className="text-2xl sm:text-[1.7rem]">{c.demo.title}</h2>
            <span className="text-sm text-muted-foreground sm:ms-1">{c.demo.sub}</span>
          </div>

          <div className="mt-3 grid gap-5 lg:grid-cols-[1fr_21rem] lg:items-start xl:grid-cols-[1fr_24rem]">
            {/* The real, clickable demo comes first on phones */}
            <div className="order-1 rounded-2xl border border-border bg-card p-4 shadow-[var(--shadow-luxe)] lg:order-2">
              <div className="flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  1
                </span>
                <h3 className="font-sans text-base font-semibold">{c.demo.tryTitle}</h3>
              </div>
              <p className="mt-1 text-sm text-muted-foreground">{c.demo.tryHint}</p>
              <ol className="mt-3 space-y-2">
                {STEPS.map((step, i) => {
                  const t = c.how.steps[i]!;
                  return (
                    <li key={step.role}>
                      <button
                        type="button"
                        onClick={() => startStep(step)}
                        className="group flex w-full items-center gap-3 rounded-xl border border-border bg-background p-3 text-start transition hover:border-primary hover:shadow-[var(--shadow-luxe)]"
                      >
                        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[color:var(--teal-soft)] text-primary">
                          <step.icon className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-semibold leading-snug">{t.cta}</span>
                          <span className="block text-xs leading-snug text-muted-foreground">
                            {t.title}
                          </span>
                        </span>
                        <ArrowRight
                          className="h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                          aria-hidden="true"
                        />
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="mt-3 flex items-start gap-1.5 text-xs text-muted-foreground">
                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-available" aria-hidden="true" />
                {c.demo.safe}
              </p>
            </div>

            {/* The auto-playing tour */}
            <div className="order-2 min-w-0 lg:order-1">
              <div className="mb-2 flex items-center gap-2">
                <span className="grid h-6 w-6 place-items-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                  <Play className="h-3 w-3" aria-hidden="true" />
                </span>
                <h3 className="font-sans text-base font-semibold">{c.demo.watchTitle}</h3>
                <span className="text-sm text-muted-foreground">{c.demo.watchHint}</span>
              </div>
              <TourShowcase />
            </div>
          </div>
        </div>
      </section>

      {/* Sound familiar: a slim strip */}
      <section className="border-b border-border">
        <div className="mx-auto max-w-7xl px-6 py-7">
          <h2 className="text-2xl sm:text-3xl">{c.problems.title}</h2>
          <div className="mt-4 grid gap-3 md:grid-cols-3">
            {c.problems.items.map((p, i) => {
              const Icon = PROBLEM_ICONS[i]!;
              return (
                <div key={p.title} className="flex items-start gap-3 rounded-xl bg-secondary/60 p-4">
                  <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-card text-primary">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-sans text-base font-semibold leading-snug">{p.title}</h3>
                    <p className="mt-0.5 text-sm leading-snug text-muted-foreground">{p.copy}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Plans */}
      <section id="plans" className="scroll-mt-20">
        <div className="mx-auto max-w-7xl px-6 py-10 sm:py-12">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--gold)] rtl:tracking-normal">
                {c.plans.eyebrow}
              </div>
              <h2 className="mt-2 text-3xl sm:text-4xl">{c.plans.title}</h2>
              <p className="mt-2 leading-relaxed text-muted-foreground">{c.plans.intro}</p>
            </div>
            <PriceSticker className="self-start sm:self-auto" />
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {PLAN_IDS.map((id, i) => {
              const plan = c.plans.items[i]!;
              return (
                <article
                  key={id}
                  className="flex flex-col rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-[var(--shadow-luxe)]"
                >
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--gold)] rtl:tracking-normal">
                    {plan.tag}
                  </div>
                  <h3 className="mt-1 text-3xl" dir={c.dir} style={{ textAlign: "start" }}>
                    {planName(id)}
                  </h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{plan.line}</p>
                  <ul className="mt-4 flex-1 space-y-2">
                    {plan.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-[0.95rem]">
                        <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    onClick={() => previewPlan(id)}
                    className="mt-6 inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    {c.plans.seeDemo.replace("{name}", planName(id))}{" "}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </button>
                </article>
              );
            })}
          </div>
          <div className="mt-6 flex flex-col items-start gap-4 rounded-2xl border border-border bg-secondary/60 p-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl leading-relaxed">
              <strong className="font-semibold">{c.plans.boxStrong}</strong>
              {c.plans.boxRest}
            </p>
            <Button asChild size="lg" className="h-14 shrink-0 rounded-full px-8 text-base">
              <a href="#prices" onClick={() => track("intake_cta", { from: "plans" })}>
                {c.plans.cta} <ArrowRight className={`ms-2 ${arrow}`} aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Questions */}
      <section id="faq" className="scroll-mt-20">
        <div className="mx-auto max-w-3xl px-6 py-8 sm:py-10">
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--gold)] rtl:tracking-normal">
              {c.faq.eyebrow}
            </div>
            <h2 className="mt-2 text-3xl sm:text-4xl">{c.faq.title}</h2>
          </div>
          <Accordion type="single" collapsible className="mt-5">
            {c.faq.items.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="py-4 text-start text-base font-medium">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="pb-4 text-base leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Get prices */}
      <section id="prices" className="scroll-mt-20 border-y border-border bg-secondary/50">
        <div className="mx-auto grid max-w-6xl items-start gap-6 px-6 py-8 sm:py-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-12">
          <div>
            <h2 className="text-balance text-3xl sm:text-4xl">{c.prices.title}</h2>
            <p className="mt-3 max-w-md text-base leading-relaxed text-muted-foreground">
              {c.prices.intro}
            </p>
            <ul className="mt-4 space-y-2 text-[0.95rem]">
              {c.prices.ticks.map((t) => (
                <li key={t} className="flex items-start gap-2.5">
                  <Check className="mt-1 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <PriceRequest />
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20">
        <div className="mx-auto max-w-3xl px-6 py-8 sm:py-10">
          <h2 className="text-balance text-3xl sm:text-4xl">{c.contact.title}</h2>
          <p className="mt-2 leading-relaxed text-muted-foreground">{c.contact.body}</p>
          <div className="mt-5">
            <ContactForm simple />
          </div>
        </div>
      </section>

      <SiteFooter />

      {/* Phone only: keeps both actions one tap away once the hero is out of view */}
      <div
        className={`fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${
          showBar ? "translate-y-0" : "translate-y-full"
        }`}
        aria-hidden={!showBar}
      >
        <div className="mx-auto flex max-w-md gap-2">
          <Button asChild className="h-12 flex-1 rounded-full" tabIndex={showBar ? 0 : -1}>
            <a href="#try" onClick={() => track("demo_cta", { from: "bar" })}>
              {c.bar.demo}
            </a>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-12 flex-1 rounded-full bg-card"
            tabIndex={showBar ? 0 : -1}
          >
            <a href="#prices" onClick={() => track("intake_cta", { from: "bar" })}>
              {c.bar.prices}
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}

import { useRouter } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  CalendarX2,
  Check,
  Hourglass,
  LayoutDashboard,
  MessageCircle,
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
import { ExternalLink } from "@/components/spa/ExternalLink";
import { PriceRequest } from "@/components/spa/PriceRequest";
import { PriceSticker } from "@/components/spa/PriceSticker";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { TourShowcase } from "@/components/spa/TourShowcase";
import { MAKER_NAME, MAKER_URL } from "@/lib/brand";
import { PACKAGES, type PackageId } from "@/lib/config";
import { FunnelLangProvider, useCopy } from "@/lib/funnel";
import type { FunnelLang } from "@/lib/funnel-copy";
import { setPreviewPackage } from "@/lib/package-preview";
import { store } from "@/lib/spa-store";
import { track } from "@/lib/tracking";

const HE_PLAN_NAMES: Record<PackageId, string> = { rise: "רוגע", climb: "זוהר", summit: "אושר" };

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

      {/* Hero */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[radial-gradient(60rem_30rem_at_85%_-10%,var(--teal-soft),transparent)]"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-6 py-12 sm:py-16 lg:grid-cols-[0.9fr_1.1fr] lg:items-start lg:gap-10 lg:py-14">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--gold)]/30 bg-card px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[color:var(--gold)] rtl:tracking-normal">
              {c.hero.eyebrow}
            </div>
            <h1 className="mt-6 text-balance text-[2.6rem] leading-[1.06] sm:text-6xl lg:text-[3.5rem] xl:text-[4rem] rtl:leading-[1.15]">
              {c.hero.title}
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              {c.hero.body}
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-14 rounded-full px-8 text-base shadow-[var(--shadow-luxe)]"
              >
                <a href="#try" onClick={() => track("demo_cta", { from: "hero" })}>
                  {c.hero.demo} <ArrowRight className={`ms-2 ${arrow}`} aria-hidden="true" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-14 rounded-full bg-card px-8 text-base"
              >
                <a href="#prices" onClick={() => track("intake_cta", { from: "hero" })}>
                  {c.hero.prices}
                </a>
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground">
              {c.hero.ticks.map((t) => (
                <span key={t} className="inline-flex items-center gap-1.5">
                  <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /> {t}
                </span>
              ))}
              <PriceSticker />
            </div>
          </div>
          <TourShowcase />
        </div>
      </section>

      {/* The problem */}
      <section className="border-y border-border bg-secondary/50">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
          <h2 className="max-w-2xl text-4xl sm:text-5xl">{c.problems.title}</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {c.problems.items.map((p, i) => {
              const Icon = PROBLEM_ICONS[i]!;
              return (
                <div key={p.title} className="rounded-2xl border border-border bg-card p-7">
                  <span className="grid h-11 w-11 place-items-center rounded-full bg-[color:var(--teal-soft)] text-primary">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-2xl">{p.title}</h3>
                  <p className="mt-2 leading-relaxed text-muted-foreground">{p.copy}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How it works, with the demo */}
      <section id="how" className="scroll-mt-20">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--gold)] rtl:tracking-normal">
              {c.how.eyebrow}
            </div>
            <h2 className="mt-3 text-4xl sm:text-5xl">{c.how.title}</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{c.how.intro}</p>
          </div>
          <ol id="try" className="mt-12 grid scroll-mt-24 gap-6 md:grid-cols-3">
            {STEPS.map((step, i) => {
              const t = c.how.steps[i]!;
              return (
                <li
                  key={step.role}
                  className="flex flex-col rounded-2xl border border-border bg-card p-7 transition-shadow hover:shadow-[var(--shadow-luxe)]"
                >
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-base font-semibold text-primary-foreground">
                      {i + 1}
                    </span>
                    <step.icon className="h-6 w-6 text-[color:var(--gold)]" aria-hidden="true" />
                  </div>
                  <h3 className="mt-6 text-2xl">{t.title}</h3>
                  <p className="mt-2 flex-1 leading-relaxed text-muted-foreground">{t.copy}</p>
                  <Button
                    type="button"
                    onClick={() => startStep(step)}
                    className="mt-6 h-12 justify-between rounded-full px-6 text-base"
                  >
                    {t.cta} <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                  </Button>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      {/* Plans */}
      <section id="plans" className="scroll-mt-20 border-t border-border bg-secondary/50">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--gold)] rtl:tracking-normal">
                {c.plans.eyebrow}
              </div>
              <h2 className="mt-3 text-4xl sm:text-5xl">{c.plans.title}</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">{c.plans.intro}</p>
            </div>
            <PriceSticker className="self-start sm:self-auto" />
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {PLAN_IDS.map((id, i) => {
              const plan = c.plans.items[i]!;
              return (
                <article
                  key={id}
                  className="flex flex-col rounded-2xl border border-border bg-card p-7 transition-shadow hover:shadow-[var(--shadow-luxe)]"
                >
                  <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--gold)] rtl:tracking-normal">
                    {plan.tag}
                  </div>
                  <h3 className="mt-2 text-4xl" dir="ltr" style={{ textAlign: "start" }}>
                    {planName(id)}
                  </h3>
                  <p className="mt-3 leading-relaxed text-muted-foreground">{plan.line}</p>
                  <ul className="mt-5 flex-1 space-y-2.5">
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
          <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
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
        <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--gold)] rtl:tracking-normal">
              {c.faq.eyebrow}
            </div>
            <h2 className="mt-3 text-4xl sm:text-5xl">{c.faq.title}</h2>
          </div>
          <Accordion type="single" collapsible className="mt-10">
            {c.faq.items.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="py-5 text-start text-lg font-medium">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="pb-5 text-base leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* Get prices */}
      <section id="prices" className="scroll-mt-20 border-y border-border bg-secondary/50">
        <div className="mx-auto grid max-w-6xl items-start gap-10 px-6 py-16 sm:py-20 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
          <div>
            <h2 className="text-balance text-4xl sm:text-5xl">{c.prices.title}</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
              {c.prices.intro}
            </p>
            <ul className="mt-6 space-y-2.5 text-[0.95rem]">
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

      {/* Last call */}
      <section className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-4xl px-6 py-16 text-center sm:py-20">
          <h2 className="text-balance text-4xl sm:text-5xl">{c.final.title}</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-primary-foreground/80">
            {c.final.body}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="h-14 rounded-full px-8 text-base text-primary"
            >
              <a href="#try" onClick={() => track("demo_cta", { from: "final" })}>
                {c.final.demo}
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-14 rounded-full border-white/50 bg-transparent px-8 text-base text-white hover:bg-white/10 hover:text-white"
            >
              <a href="#prices" onClick={() => track("intake_cta", { from: "final" })}>
                {c.final.prices}
              </a>
            </Button>
          </div>
          <div className="mt-6">
            <PriceSticker tone="dark" />
          </div>
          <p className="mt-8 text-sm text-primary-foreground/70">
            {c.final.built}{" "}
            <ExternalLink
              href={MAKER_URL}
              className="inline-flex min-h-11 items-center font-medium text-primary-foreground underline underline-offset-4"
            >
              {MAKER_NAME}
            </ExternalLink>
            .
          </p>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="scroll-mt-20">
        <div className="mx-auto max-w-3xl px-6 py-16 sm:py-20">
          <h2 className="text-balance text-4xl sm:text-5xl">{c.contact.title}</h2>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">{c.contact.body}</p>
          <div className="mt-8">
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

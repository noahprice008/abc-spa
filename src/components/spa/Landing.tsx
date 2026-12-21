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
  rise: "Basic",
  climb: "Plus",
  summit: "Pro",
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

  const heroSplit = c.hero.title.indexOf(". ");
  const heroLead = heroSplit > 0 ? c.hero.title.slice(0, heroSplit + 1) : c.hero.title;
  const heroRest = heroSplit > 0 ? c.hero.title.slice(heroSplit + 2) : "";

  return (
    <div dir={c.dir} className="min-h-screen pb-20 md:pb-0">
      <SiteHeader variant="landing" />

      {/* Compact hero: one slim band, so the demo below is on screen straight away */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[radial-gradient(60rem_20rem_at_85%_-20%,var(--teal-soft),transparent)]"
      >
        <div className="mx-auto max-w-7xl px-6 pb-4 pt-5 sm:pb-5 sm:pt-7">
          <h1 className="text-balance font-serif text-[1.65rem] font-semibold leading-[1.15] tracking-tight sm:text-3xl lg:text-4xl rtl:leading-[1.25]">
            {heroLead}
            {heroRest && (
              <>
                {" "}
                <span className="text-primary">{heroRest}</span>
              </>
            )}
          </h1>
          <p className="mt-2 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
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

      {/* The demo: three real, clickable roles. This is the main thing on the page. */}
      <section id="try" className="scroll-mt-20 bg-[color:var(--teal-soft)]">
        <div className="mx-auto max-w-7xl px-4 pb-10 pt-3 sm:px-6 lg:pb-14">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground">
              <span className="h-2 w-2 rounded-full bg-[color:var(--champagne)]" aria-hidden="true" />
              {c.demo.badge}
            </span>
            <h2 className="text-3xl sm:text-4xl xl:text-5xl">{c.demo.title}</h2>
          </div>
          <p className="mt-2 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            {c.demo.sub}
          </p>

          <ol className="mt-4 grid gap-4 md:grid-cols-3 lg:gap-5">
            {STEPS.map((step, i) => {
              const t = c.how.steps[i]!;
              return (
                <li key={step.role} className="flex">
                  <button
                    type="button"
                    onClick={() => startStep(step)}
                    className="group flex w-full flex-col rounded-3xl border-2 border-transparent bg-card p-6 text-start shadow-[var(--shadow-luxe)] transition hover:-translate-y-0.5 hover:border-primary focus-visible:border-primary lg:p-6 xl:p-8"
                  >
                    <span className="inline-flex h-12 items-center justify-between gap-3 rounded-full bg-primary px-6 text-base font-semibold text-primary-foreground transition group-hover:brightness-110 xl:h-14">
                      {t.cta}
                      <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                    </span>
                    <span className="mt-5 block font-serif text-2xl font-semibold leading-snug xl:text-3xl">
                      {t.title}
                    </span>
                    <span className="mt-2 block flex-1 text-[0.95rem] leading-relaxed text-muted-foreground xl:text-base">
                      {t.copy}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <p className="flex items-center gap-2 text-sm text-muted-foreground sm:text-base">
              <Check className="h-4 w-4 shrink-0 text-available" aria-hidden="true" />
              {c.demo.safe}
            </p>
            <a
              href="#prices"
              onClick={() => track("intake_cta", { from: "demo_section" })}
              className="inline-flex h-11 items-center gap-2 rounded-full border border-primary/40 bg-card px-5 text-sm font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
            >
              {c.header.prices}
              <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </a>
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
                  <h3 className="plan-name mt-1 text-4xl" dir={c.dir} style={{ textAlign: "start" }}>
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
      <section id="prices" className="scroll-mt-20 border-y border-border bg-gradient-to-b from-secondary/40 to-[color:var(--teal-soft)] px-4 py-10 sm:py-14">
        <div className="mx-auto max-w-2xl overflow-hidden rounded-3xl border-2 border-primary/25 bg-card shadow-[0_24px_60px_-24px_rgba(0,80,160,0.35)]">
          <div className="bg-primary px-6 py-7 text-center text-primary-foreground sm:px-10 sm:py-9">
            <span className="inline-flex items-center rounded-full bg-white/15 px-3.5 py-1 text-xs font-semibold tracking-wide">
              {c.prices.badge}
            </span>
            <h2 className="mt-3 text-balance text-3xl font-semibold text-primary-foreground sm:text-4xl">
              {c.prices.title}
            </h2>
            <p className="mx-auto mt-3 max-w-md text-base leading-relaxed text-primary-foreground/90">
              {c.prices.intro}
            </p>
          </div>
          <PriceRequest framed />
          <ul className="grid gap-2 border-t border-border bg-secondary/40 px-6 py-4 text-sm text-muted-foreground sm:grid-cols-3 sm:px-8">
            {c.prices.ticks.map((t) => (
              <li key={t} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                {t}
              </li>
            ))}
          </ul>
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

      {/* A simple, hands-off picture of the app at work */}
      <section id="tour" className="border-t border-border bg-[color:var(--teal-soft)]">
        <div className="mx-auto max-w-5xl px-6 py-10 sm:py-12">
          <div className="text-center">
            <h2 className="text-3xl sm:text-4xl">{c.demo.watchTitle}</h2>
            <p className="mt-2 text-muted-foreground">{c.demo.watchHint}</p>
          </div>
          <div className="mt-6">
            <TourShowcase />
          </div>
          <div className="mt-6 flex justify-center">
            <a
              href="#prices"
              onClick={() => track("intake_cta", { from: "tour" })}
              className="inline-flex h-12 items-center gap-2 rounded-full bg-primary px-7 text-base font-semibold text-primary-foreground hover:brightness-110"
            >
              {c.header.prices}
              <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
            </a>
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
        {/* Left = demo (soft), right = the main call to action (solid blue), on both languages */}
        <div dir="ltr" className="mx-auto flex max-w-md gap-2">
          <Button
            asChild
            variant="outline"
            className="h-12 flex-1 rounded-full border-primary/30 bg-[color:var(--teal-soft)] text-primary hover:bg-[color:var(--teal-soft)]/70"
            tabIndex={showBar ? 0 : -1}
          >
            <a href="#try" dir={c.dir} onClick={() => track("demo_cta", { from: "bar" })}>
              {c.bar.demo}
            </a>
          </Button>
          <Button
            asChild
            className="h-12 flex-[1.3] rounded-full text-base font-semibold shadow-md"
            tabIndex={showBar ? 0 : -1}
          >
            <a href="#prices" dir={c.dir} onClick={() => track("intake_cta", { from: "bar" })}>
              {c.bar.prices}
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}

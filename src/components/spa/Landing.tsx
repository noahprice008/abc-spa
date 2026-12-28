import { useRouter } from "@tanstack/react-router";
import {
  ArrowRight,
  CalendarCheck,
  CalendarX2,
  Check,
  Clock,
  Hourglass,
  Plus,
  Smartphone,
  UserRound,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ContactForm } from "@/components/spa/ContactForm";
import { PriceRequest } from "@/components/spa/PriceRequest";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { TourShowcase } from "@/components/spa/TourShowcase";
import { PACKAGES, type PackageId } from "@/lib/config";
import { FunnelLangProvider, useCopy } from "@/lib/funnel";
import type { FunnelLang } from "@/lib/funnel-copy";
import { setPreviewPackage } from "@/lib/package-preview";
import { store } from "@/lib/spa-store";
import { track } from "@/lib/tracking";
import { cn } from "@/lib/utils";

/** The person who decides comes first. */
const ROLES = [
  { role: "admin", to: "/admin" as const, icon: CalendarCheck },
  { role: "therapist", to: "/therapist" as const, icon: UserRound },
  { role: "customer", to: "/customer" as const, icon: Smartphone },
] as const;
const PROBLEM_ICONS = [Clock, CalendarX2, Hourglass];
const PLAN_IDS: PackageId[] = ["rise", "climb", "summit"];

const primaryBtn =
  "inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-2xl bg-primary px-7 text-lg font-semibold text-primary-foreground shadow-[0_10px_22px_-8px_oklch(0.5_0.15_245/0.6)] transition hover:brightness-110";
const secondaryBtn =
  "inline-flex min-h-[3.25rem] items-center justify-center gap-2 rounded-2xl border-[1.5px] border-primary/35 bg-card px-7 text-lg font-semibold text-primary transition hover:border-primary hover:bg-[color:var(--teal-soft)]";
const wrap = "mx-auto max-w-6xl px-5 sm:px-6";
const band = "scroll-mt-16 py-9 lg:py-12";
const h2 = "text-balance text-[1.65rem] leading-tight sm:text-3xl lg:text-[2.15rem]";

/** The sales home page. One component serves the English site and the Hebrew site. */
export function Landing({ lang }: { lang: FunnelLang }) {
  return (
    <FunnelLangProvider lang={lang}>
      <LandingInner lang={lang} />
    </FunnelLangProvider>
  );
}

function LandingInner({ lang }: { lang: FunnelLang }) {
  const c = useCopy();
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const formRef = useRef<HTMLElement>(null);
  const [heroSeen, setHeroSeen] = useState(true);
  const [formSeen, setFormSeen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  // The phone bar shows after the hero, and steps aside while the form itself is on screen.
  const showBar = !heroSeen && !formSeen;

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === heroRef.current) setHeroSeen(e.isIntersecting);
        if (e.target === formRef.current) setFormSeen(e.isIntersecting);
      }
    });
    if (heroRef.current) io.observe(heroRef.current);
    if (formRef.current) io.observe(formRef.current);
    return () => io.disconnect();
  }, []);

  const openDemo = (step: (typeof ROLES)[number]) => {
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

  const split = c.hero.title.indexOf(". ");
  const pic = lang === "he" ? "-he" : "";

  return (
    <div dir={c.dir} className="min-h-screen">
      <SiteHeader variant="landing" />

      <main>
        {/* What it is, what it looks like, and the two things a visitor can do */}
        <section
          ref={heroRef}
          className="relative overflow-hidden bg-gradient-to-b from-[oklch(0.985_0.012_230)] to-[oklch(0.94_0.045_225)]"
        >
          <div className={cn(wrap, "grid items-end gap-x-10 lg:grid-cols-[0.88fr_1fr]")}>
            <div className="pt-6 sm:pt-10 lg:self-center lg:py-14">
              <h1 className="text-[1.95rem] leading-[1.12] sm:text-5xl lg:text-[2.7rem] rtl:leading-[1.2]">
                {c.hero.title.slice(0, split + 1)}{" "}
                <span className="inline-block text-primary">{c.hero.title.slice(split + 2)}</span>
              </h1>
              <p className="mt-3 max-w-xl text-[1.05rem] leading-relaxed text-muted-foreground sm:text-xl lg:mt-4">
                {c.hero.body}
              </p>
              <div className="mt-4 flex flex-col gap-2.5 sm:flex-row lg:mt-6">
                <a
                  href="#prices"
                  onClick={() => track("intake_cta", { from: "hero" })}
                  className={primaryBtn}
                >
                  {c.hero.prices}
                </a>
                <a
                  href="#try"
                  onClick={() => track("demo_cta", { from: "hero" })}
                  className={secondaryBtn}
                >
                  {c.hero.demo}
                </a>
              </div>
              <p className="mt-3 text-center text-[0.95rem] text-muted-foreground sm:text-start sm:text-base">
                {c.hero.note}
              </p>
            </div>

            {/* Real screens from the demo */}
            <div role="img" aria-label={c.hero.alt} className="relative mt-5 lg:mt-0 lg:pt-12">
              <div className="me-[14%] rounded-t-[1.1rem] bg-[#0B2447] p-2 pb-0 shadow-[0_26px_50px_-18px_rgba(11,36,71,0.5)] sm:rounded-t-[1.5rem] sm:p-2.5 sm:pb-0 lg:-me-2 lg:ms-0">
                <img
                  src={`/hero/desk${pic}.webp`}
                  srcSet={`/hero/desk${pic}-780.webp 780w, /hero/desk${pic}.webp 1120w`}
                  sizes="(max-width: 1023px) 86vw, 560px"
                  alt=""
                  width={1120}
                  height={800}
                  fetchPriority="high"
                  decoding="async"
                  className="block aspect-[7/5] w-full rounded-t-[0.7rem] object-cover object-top sm:rounded-t-[0.95rem]"
                />
              </div>
              <div className="absolute bottom-0 end-0 w-[36%] rounded-t-[1.35rem] bg-[#0B2447] p-1.5 pb-0 shadow-[0_20px_40px_-12px_rgba(11,36,71,0.6)] sm:w-[31%] sm:rounded-t-[1.9rem] sm:p-2 sm:pb-0 lg:-end-5">
                <img
                  src={`/hero/phone${pic}.webp`}
                  srcSet={`/hero/phone${pic}-390.webp 390w, /hero/phone${pic}.webp 585w`}
                  sizes="(max-width: 1023px) 36vw, 180px"
                  alt=""
                  width={585}
                  height={960}
                  decoding="async"
                  className="block w-full rounded-t-[1rem] sm:rounded-t-[1.45rem]"
                />
              </div>
            </div>
          </div>
        </section>

        {/* The demo: three real, clickable roles */}
        <section id="try" className={band}>
          <div className={wrap}>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
              <span className="inline-flex items-center gap-2 rounded-full bg-[color:var(--teal-soft)] px-3.5 py-1.5 text-[0.95rem] font-semibold text-primary">
                <span className="h-2.5 w-2.5 rounded-full bg-available" aria-hidden="true" />
                {c.demo.badge}
              </span>
              <h2 className={h2}>{c.demo.title}</h2>
            </div>
            <p className="mt-2 text-base text-muted-foreground sm:text-lg">{c.demo.sub}</p>
            <ul className="mt-4 grid gap-3 md:grid-cols-3 lg:gap-4">
              {ROLES.map((step) => {
                const t = c.demo.roles[step.role];
                return (
                  <li key={step.role}>
                    <button
                      type="button"
                      onClick={() => openDemo(step)}
                      className="group flex w-full items-center gap-4 rounded-2xl border-[1.5px] border-primary/25 bg-card p-4 text-start transition hover:border-primary hover:shadow-[var(--shadow-luxe)] lg:p-5"
                    >
                      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[color:var(--teal-soft)] text-primary">
                        <step.icon className="h-6 w-6" aria-hidden="true" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-lg font-semibold leading-snug">{t.title}</span>
                        <span className="block text-[0.95rem] leading-snug text-muted-foreground">
                          {t.copy}
                        </span>
                      </span>
                      <ArrowRight
                        className="h-5 w-5 shrink-0 text-primary transition-transform group-hover:translate-x-0.5 rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>

        {/* The problems on one side, the app at work on the other */}
        <section id="tour" className={cn(band, "bg-secondary/70")}>
          <div className={cn(wrap, "grid items-center gap-x-14 gap-y-8 lg:grid-cols-[1fr_0.85fr]")}>
            <div>
              <h2 className={h2}>{c.problems.title}</h2>
              <ul className="mt-4 grid gap-3 lg:mt-6 lg:gap-4">
                {c.problems.items.map((p, i) => {
                  const Icon = PROBLEM_ICONS[i]!;
                  return (
                    <li key={p.title} className="flex gap-4 rounded-2xl bg-card p-4 lg:p-5">
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-[color:var(--teal-soft)] text-primary">
                        <Icon className="h-5 w-5" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <h3 className="text-lg leading-snug">{p.title}</h3>
                        <p className="text-[0.95rem] leading-snug text-muted-foreground lg:text-base">
                          {p.copy}
                        </p>
                        <p className="mt-1.5 flex items-start gap-1.5 text-[0.95rem] font-medium leading-snug text-available-ink lg:text-base">
                          <Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                          {p.fix}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
            <div>
              <h2 className="mb-4 text-center text-xl sm:text-2xl">{c.demo.watchTitle}</h2>
              <TourShowcase />
            </div>
          </div>
        </section>

        {/* Plans */}
        <section id="plans" className={band}>
          <div className={wrap}>
            <h2 className={h2}>{c.plans.title}</h2>
            <p className="mt-2 max-w-3xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              {c.plans.intro}
            </p>
            <div className="mt-5 grid gap-3 md:grid-cols-3 lg:gap-4">
              {PLAN_IDS.map((id, i) => {
                const plan = c.plans.items[i]!;
                const name = PACKAGES[id].name;
                return (
                  <article
                    key={id}
                    className="flex flex-col rounded-2xl border-[1.5px] border-border bg-card p-5 lg:p-6"
                  >
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                      <h3 className="plan-name text-[1.7rem] leading-tight text-primary">
                        <bdi>{name}</bdi>
                      </h3>
                      <span className="text-[0.95rem] text-muted-foreground">{plan.tag}</span>
                    </div>
                    <p className="mt-2 font-medium">{plan.line}</p>
                    <ul className="mt-2 flex-1 space-y-1.5">
                      {plan.bullets.map((b) => (
                        <li key={b} className="flex items-start gap-2.5 text-base leading-snug">
                          <Check
                            className="mt-0.5 h-5 w-5 shrink-0 text-primary"
                            aria-hidden="true"
                          />
                          {b}
                        </li>
                      ))}
                    </ul>
                    <button
                      type="button"
                      onClick={() => previewPlan(id)}
                      className="mt-2 inline-flex min-h-11 items-center gap-1.5 self-start text-base font-semibold text-primary underline-offset-4 hover:underline"
                    >
                      {c.plans.seeDemo.replace("{name}", name)}
                      <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </button>
                  </article>
                );
              })}
            </div>
            <div className="mt-4 flex flex-col gap-4 rounded-2xl bg-[color:var(--teal-soft)] p-5 sm:flex-row sm:items-center sm:justify-between lg:px-6">
              <p className="max-w-2xl text-base font-medium leading-relaxed lg:text-lg">
                {c.plans.priceLine}
              </p>
              <a
                href="#prices"
                onClick={() => track("intake_cta", { from: "plans" })}
                className={cn(primaryBtn, "shrink-0")}
              >
                {c.plans.cta}
              </a>
            </div>
            {c.plans.bundle && (
              <div className="mt-4 rounded-2xl border border-border bg-card p-5 lg:px-6">
                <h3 className="text-xl font-semibold lg:text-2xl">{c.plans.bundle.title}</h3>
                <p className="mt-1.5 max-w-3xl text-base leading-relaxed lg:text-lg">
                  {c.plans.bundle.body}
                </p>
                <a
                  href="https://elevex.digital/solutions?utm_source=spaflow&utm_medium=site&utm_campaign=bundle"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex min-h-11 items-center gap-1.5 text-base font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {c.plans.bundle.link}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
        </section>

        {/* Questions, with the way to ask one more */}
        <section id="faq" className={cn(band, "pt-0 lg:pt-0")}>
          <div className={wrap}>
            <h2 className={h2}>{c.faq.title}</h2>
            <Accordion type="multiple" className="mt-3 grid items-start gap-x-10 lg:grid-cols-2">
              {c.faq.items.map((f) => (
                <AccordionItem key={f.q} value={f.q}>
                  <AccordionTrigger className="min-h-14 py-3 text-start text-[1.05rem] font-medium">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="pb-4 text-base leading-relaxed text-muted-foreground">
                    {f.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
            <div id="contact" className="scroll-mt-20 pt-3">
              <p className="flex flex-wrap items-center gap-x-2 text-base">
                {c.contact.title}
                <button
                  type="button"
                  aria-expanded={contactOpen}
                  aria-controls="contact-form"
                  onClick={() => setContactOpen((o) => !o)}
                  className="inline-flex min-h-11 items-center gap-1 font-semibold text-primary underline-offset-4 hover:underline"
                >
                  {c.contact.open}
                  <Plus
                    className={cn("h-4 w-4 transition-transform", contactOpen && "rotate-45")}
                    aria-hidden="true"
                  />
                </button>
              </p>
              {contactOpen && (
                <div
                  id="contact-form"
                  className="mt-2 max-w-2xl rounded-2xl border-[1.5px] border-border p-5 lg:p-6"
                >
                  <ContactForm simple />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* The page ends on its main action */}
        <section
          id="prices"
          ref={formRef}
          className="relative scroll-mt-16 overflow-hidden bg-gradient-to-br from-[#0A63BC] to-[#083E86] py-9 text-white lg:py-14"
        >
          <svg
            viewBox="0 0 1200 200"
            preserveAspectRatio="none"
            className="absolute inset-x-0 bottom-0 h-40 w-full text-white/[0.07]"
            aria-hidden="true"
          >
            <path d="M0 90C200 20 340 40 600 100S1000 170 1200 80V200H0Z" fill="currentColor" />
            <path d="M0 140C240 80 420 110 640 150S1040 180 1200 130V200H0Z" fill="currentColor" />
          </svg>
          <div
            className={cn(
              wrap,
              "relative grid items-center gap-x-14 gap-y-6 lg:grid-cols-[0.85fr_1fr]",
            )}
          >
            <div>
              <span className="inline-flex rounded-full bg-white/15 px-3.5 py-1.5 text-[0.95rem] font-semibold">
                {c.prices.badge}
              </span>
              <h2 className="mt-3 text-balance text-[1.9rem] leading-tight sm:text-4xl lg:text-[2.6rem]">
                {c.prices.title}
              </h2>
              <p className="mt-3 max-w-lg text-[1.05rem] leading-relaxed text-white/90 lg:text-lg">
                {c.prices.intro}
              </p>
              <Ticks items={c.prices.ticks} className="mt-5 hidden lg:grid" />
            </div>
            <PriceRequest />
            <Ticks items={c.prices.ticks} className="lg:hidden" />
          </div>
        </section>
      </main>

      <SiteFooter />

      {/* Phone only: keeps both actions one tap away between the hero and the form */}
      <div
        className={cn(
          "fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 px-4 pb-[max(0.6rem,env(safe-area-inset-bottom))] pt-2.5 backdrop-blur transition-transform duration-300 md:hidden",
          showBar ? "translate-y-0" : "translate-y-full",
        )}
        aria-hidden={!showBar}
      >
        <div className="mx-auto flex max-w-md gap-2">
          <a
            href="#prices"
            tabIndex={showBar ? 0 : -1}
            onClick={() => track("intake_cta", { from: "bar" })}
            className="inline-flex h-12 flex-[1.25] items-center justify-center rounded-2xl bg-primary text-base font-semibold text-primary-foreground"
          >
            {c.bar.prices}
          </a>
          <a
            href="#try"
            tabIndex={showBar ? 0 : -1}
            onClick={() => track("demo_cta", { from: "bar" })}
            className="inline-flex h-12 flex-1 items-center justify-center rounded-2xl border-[1.5px] border-primary/35 text-base font-semibold text-primary"
          >
            {c.bar.demo}
          </a>
        </div>
      </div>
    </div>
  );
}

function Ticks({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("grid gap-2.5 text-base leading-snug text-white/95", className)}>
      {items.map((t) => (
        <li key={t} className="flex items-start gap-2.5">
          <Check
            className="mt-0.5 h-5 w-5 shrink-0 text-[color:var(--champagne)]"
            aria-hidden="true"
          />
          {t}
        </li>
      ))}
    </ul>
  );
}

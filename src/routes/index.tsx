import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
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
import { TourShowcase } from "@/components/spa/TourShowcase";
import { PriceSticker } from "@/components/spa/PriceSticker";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { MAKER_NAME, MAKER_URL, SPA_NAME } from "@/lib/brand";
import { PACKAGES, type PackageId } from "@/lib/config";
import { setPreviewPackage } from "@/lib/package-preview";
import { store } from "@/lib/spa-store";
import { track } from "@/lib/tracking";

const TITLE = `${SPA_NAME}: scheduling and booking for spas. Try the live demo`;
const DESCRIPTION =
  "Stop chasing your therapists for their availability. Try a working demo of staff scheduling and online booking for spas, on phone, tablet or computer, then order your own.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
    ],
  }),
  component: Landing,
});

const problems = [
  {
    icon: MessageCircle,
    title: "Availability arrives late",
    copy: "It comes by WhatsApp, on paper or in a spreadsheet, and someone always forgets.",
  },
  {
    icon: CalendarX2,
    title: "Bookings clash",
    copy: "Phone and online bookings land on hours that nobody confirmed.",
  },
  {
    icon: Hourglass,
    title: "Your weekend disappears",
    copy: "You spend it chasing replies and building next week's schedule by hand.",
  },
];

const steps = [
  {
    role: "therapist",
    to: "/therapist" as const,
    icon: UserRound,
    title: "Your therapists send their week",
    copy: "Each therapist ticks the hours they can work and confirms. It takes two minutes, on any phone.",
    cta: "Try it as a therapist",
  },
  {
    role: "admin",
    to: "/admin" as const,
    icon: LayoutDashboard,
    title: "You see everything in one place",
    copy: "See who has sent their week and who is late, and send a reminder with one tap. The calendar fills itself.",
    cta: "Try it as the manager",
  },
  {
    role: "customer",
    to: "/customer" as const,
    icon: CalendarCheck,
    title: "Guests only book real times",
    copy: "Online and phone bookings only offer hours a qualified therapist confirmed. No more clashes.",
    cta: "Try it as a guest",
  },
];

/** Short plan cards. The full lists and the prices are in the email the visitor receives. */
const plans: {
  id: PackageId;
  tag: string;
  line: string;
  bullets: string[];
  previewTo: "/admin" | "/customer";
}[] = [
  {
    id: "rise",
    tag: "Scheduling and booking",
    line: "Your team sends their hours online and guests book the free ones. Use the booking, or only the scheduling.",
    bullets: [
      "Weekly hours, reminders and a clear schedule",
      "Online booking you can switch on or off",
      "We will try to connect your own booking tool, at no extra cost",
    ],
    previewTo: "/customer",
  },
  {
    id: "climb",
    tag: "Your website and payments",
    line: "Everything in Calm, plus a website for your spa and online payments.",
    bullets: [
      "A website with your treatment menu",
      "Online payments by PayPal or card",
      "One more language, and your own payment account",
    ],
    previewTo: "/customer",
  },
  {
    id: "summit",
    tag: "The full platform",
    line: "Everything in Glow, plus extra tools for a busier spa.",
    bullets: [
      "Up to 3 locations, rooms and a waiting list",
      "All languages, including Hebrew and Arabic",
      "A chat assistant for guests, and priority support",
    ],
    previewTo: "/customer",
  },
];

const faqs = [
  {
    q: "Do I need to be good with computers?",
    a: "No. Therapists tick boxes on their phone and you look at a calendar. We build and set up everything for you.",
  },
  {
    q: "What does it cost?",
    a: "Plans start from $99 a month. Hosting, security updates, maintenance, backups and email support are all included. Tell us about your spa and we email your exact prices, in your own currency, straight away. There is no obligation.",
  },
  {
    q: "Can I start small and upgrade later?",
    a: "Yes, anytime, no fuss. You can move up from Calm to Glow or Bliss whenever you are ready. The build fee for an upgrade is quoted to you before you decide.",
  },
  {
    q: "I already have a booking tool. Can I keep it?",
    a: "Yes. Use our booking, or keep yours and use our scheduling beside it. We will try to connect your own booking tool at no extra cost, where the tool allows it. Tell us which one you use when you order and we will tell you honestly what is possible.",
  },
  {
    q: "What happens after I tell you about my spa?",
    a: "You get an email with your prices and three plans. Choose one with a single tap. If you have a question, just reply to that email and it goes straight to our team.",
  },
];

function Landing() {
  const router = useRouter();
  const heroRef = useRef<HTMLElement>(null);
  const [showBar, setShowBar] = useState(false);

  // The phone bar appears once the hero has scrolled out of view.
  useEffect(() => {
    const el = heroRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setShowBar(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const startStep = (step: (typeof steps)[number]) => {
    // The demo always shows everything, whatever package a visitor looked at before.
    setPreviewPackage("summit");
    const user = store
      .get()
      .users.find((u) => u.role === step.role && (u.role !== "therapist" || u.approved));
    if (user) store.signIn(user.id);
    track("tour_step", { role: step.role });
    router.navigate({ to: step.to });
  };

  const previewPlan = (plan: (typeof plans)[number]) => {
    setPreviewPackage(plan.id);
    const role = plan.previewTo === "/admin" ? "admin" : "customer";
    const user = store.get().users.find((u) => u.role === role);
    if (user) store.signIn(user.id);
    track("package_preview", { package: plan.id, from: "plans" });
    router.navigate({ to: plan.previewTo });
  };

  return (
    <div className="min-h-screen pb-20 md:pb-0">
      <SiteHeader variant="landing" />

      {/* Hero */}
      <section
        ref={heroRef}
        className="relative overflow-hidden bg-[radial-gradient(60rem_30rem_at_85%_-10%,var(--teal-soft),transparent)]"
      >
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 py-14 sm:py-20 lg:grid-cols-[0.8fr_1.2fr] lg:gap-10 lg:py-24">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[color:var(--gold)]/30 bg-card px-3.5 py-1.5 text-xs font-medium uppercase tracking-[0.18em] text-[color:var(--gold)]">
              Scheduling and booking for spas
            </div>
            <h1 className="mt-6 text-balance text-[2.6rem] leading-[1.06] sm:text-6xl lg:text-[3.5rem] xl:text-[4rem]">
              Stop chasing your therapists for their availability.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Therapists send their hours online. You see the whole week in one place. Guests can
              only book times that are really free. Try the working demo yourself in three minutes.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Button
                asChild
                size="lg"
                className="h-14 rounded-full px-8 text-base shadow-[var(--shadow-luxe)]"
              >
                <a href="#try" onClick={() => track("demo_cta", { from: "hero" })}>
                  Try the live demo <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="h-14 rounded-full bg-card px-8 text-base"
              >
                <a href="#prices" onClick={() => track("intake_cta", { from: "hero" })}>
                  Get my prices
                </a>
              </Button>
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-primary" aria-hidden="true" /> Free to try
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-primary" aria-hidden="true" /> No sign-up
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-primary" aria-hidden="true" /> No password
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Check className="h-4 w-4 text-primary" aria-hidden="true" /> Works on phone, tablet
                and computer
              </span>
              <PriceSticker />
            </div>
          </div>
          <TourShowcase />
        </div>
      </section>

      {/* The problem */}
      <section className="border-y border-border bg-secondary/50">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-20">
          <h2 className="max-w-2xl text-4xl sm:text-5xl">Sound familiar?</h2>
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {problems.map(({ icon: Icon, title, copy }) => (
              <div key={title} className="rounded-2xl border border-border bg-card p-7">
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[color:var(--teal-soft)] text-primary">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-2xl">{title}</h3>
                <p className="mt-2 leading-relaxed text-muted-foreground">{copy}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works, with the demo */}
      <section id="how" className="scroll-mt-20">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
          <div className="max-w-2xl">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--gold)]">
              How it works
            </div>
            <h2 className="mt-3 text-4xl sm:text-5xl">Three steps. Try each one yourself.</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              This is a real working demo of a fictional spa. Tap a step and you will be inside it.
            </p>
          </div>
          <ol id="try" className="mt-12 grid scroll-mt-24 gap-6 md:grid-cols-3">
            {steps.map((step, i) => (
              <li
                key={step.title}
                className="flex flex-col rounded-2xl border border-border bg-card p-7 transition-shadow hover:shadow-[var(--shadow-luxe)]"
              >
                <div className="flex items-center justify-between">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-primary text-base font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <step.icon className="h-6 w-6 text-[color:var(--gold)]" aria-hidden="true" />
                </div>
                <h3 className="mt-6 text-2xl">{step.title}</h3>
                <p className="mt-2 flex-1 leading-relaxed text-muted-foreground">{step.copy}</p>
                <Button
                  type="button"
                  onClick={() => startStep(step)}
                  className="mt-6 h-12 justify-between rounded-full px-6 text-base"
                >
                  {step.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Button>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Plans */}
      <section id="plans" className="scroll-mt-20 border-t border-border bg-secondary/50">
        <div className="mx-auto max-w-7xl px-6 py-16 sm:py-24">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--gold)]">
                Plans
              </div>
              <h2 className="mt-3 text-4xl sm:text-5xl">Pick the size that fits your spa.</h2>
              <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
                Every plan includes scheduling, booking and unlimited therapists, plus hosting,
                security updates, maintenance, backups and email support. Start small and upgrade
                anytime, no fuss.
              </p>
            </div>
            <PriceSticker className="self-start sm:self-auto" />
          </div>
          <div className="mt-12 grid gap-6 md:grid-cols-3">
            {plans.map((plan) => (
              <article
                key={plan.id}
                className="flex flex-col rounded-2xl border border-border bg-card p-7 transition-shadow hover:shadow-[var(--shadow-luxe)]"
              >
                <div className="text-xs font-semibold uppercase tracking-[0.2em] text-[color:var(--gold)]">
                  {plan.tag}
                </div>
                <h3 className="mt-2 text-4xl">{PACKAGES[plan.id].name}</h3>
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
                  onClick={() => previewPlan(plan)}
                  className="mt-6 inline-flex items-center gap-1.5 self-start text-sm font-semibold text-primary underline-offset-4 hover:underline"
                >
                  See {PACKAGES[plan.id].name} in the demo{" "}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </article>
            ))}
          </div>
          <div className="mt-10 flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="max-w-xl leading-relaxed">
              <strong className="font-semibold">Your exact prices come by email.</strong> Tell us
              about your spa and we send them in your own currency, with no obligation. Upgrade
              build fees are quoted before you decide.
            </p>
            <Button asChild size="lg" className="h-14 shrink-0 rounded-full px-8 text-base">
              <a href="#prices" onClick={() => track("intake_cta", { from: "plans" })}>
                Get my prices <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
              </a>
            </Button>
          </div>
        </div>
      </section>

      {/* Questions */}
      <section id="faq" className="scroll-mt-20">
        <div className="mx-auto max-w-3xl px-6 py-16 sm:py-24">
          <div className="text-center">
            <div className="text-xs font-semibold uppercase tracking-[0.22em] text-[color:var(--gold)]">
              Questions
            </div>
            <h2 className="mt-3 text-4xl sm:text-5xl">Good to know.</h2>
          </div>
          <Accordion type="single" collapsible className="mt-10">
            {faqs.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="py-5 text-left text-lg font-medium">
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
            <h2 className="text-balance text-4xl sm:text-5xl">Get your prices by email</h2>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">
              A few quick questions, then your prices arrive in your own currency within minutes.
              You choose a plan with one tap. No obligation.
            </p>
            <ul className="mt-6 space-y-2.5 text-[0.95rem]">
              {[
                "Takes about a minute",
                "Prices in your own currency",
                "Hosting, security updates, maintenance and support included",
              ].map((t) => (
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
          <h2 className="text-balance text-4xl sm:text-5xl">Ready to stop chasing availability?</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-primary-foreground/80">
            See it working first, then tell us about your spa. We email your prices straight away.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              variant="secondary"
              className="h-14 rounded-full px-8 text-base text-primary"
            >
              <a href="#try" onClick={() => track("demo_cta", { from: "final" })}>
                Try the live demo
              </a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="h-14 rounded-full border-white/50 bg-transparent px-8 text-base text-white hover:bg-white/10 hover:text-white"
            >
              <a href="#prices" onClick={() => track("intake_cta", { from: "final" })}>
                Get my prices
              </a>
            </Button>
          </div>
          <div className="mt-6">
            <PriceSticker tone="dark" />
          </div>
          <p className="mt-8 text-sm text-primary-foreground/70">
            Designed and built by{" "}
            <ExternalLink
              href={MAKER_URL}
              className="font-medium text-primary-foreground underline underline-offset-4"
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
          <h2 className="text-balance text-4xl sm:text-5xl">Still have a question?</h2>
          <p className="mt-3 text-lg leading-relaxed text-muted-foreground">
            Send us a message and we will reply by email.
          </p>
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
              Try the demo
            </a>
          </Button>
          <Button
            asChild
            variant="outline"
            className="h-12 flex-1 rounded-full bg-card"
            tabIndex={showBar ? 0 : -1}
          >
            <a href="#prices" onClick={() => track("intake_cta", { from: "bar" })}>
              Get my prices
            </a>
          </Button>
        </div>
      </div>
    </div>
  );
}

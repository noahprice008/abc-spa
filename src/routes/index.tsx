import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import {
  ArrowRight,
  Bot,
  CalendarCheck,
  Clock,
  Languages,
  Leaf,
  LayoutDashboard,
  Sparkles,
  Star,
  UserRound,
} from "lucide-react";
import { MAKER_NAME, MAKER_URL } from "@/lib/brand";
import heroImg from "@/assets/spa-hero.jpg";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { store, useSpaStore } from "@/lib/spa-store";
import { usePackage } from "@/lib/package-preview";
import { track } from "@/lib/tracking";
import { useT } from "@/lib/i18n";
import { ContactForm } from "@/components/spa/ContactForm";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Abc Spa demo — staff scheduling for spas" },
      {
        name: "description",
        content:
          "A live demo by ELEVEX: a spa website with online booking, therapist and admin portals, five languages and an AI concierge.",
      },
      { property: "og:title", content: "Abc Spa demo — staff scheduling for spas" },
      {
        property: "og:description",
        content:
          "A working demo for spa owners and managers: test staff scheduling and bookings before you order.",
      },
    ],
  }),
  component: Landing,
});

const platform = [
  {
    icon: CalendarCheck,
    name: "Online booking",
    copy: "Guests pick a treatment, a therapist and a free hour, then manage their bookings in their own portal.",
    to: "/customer" as const,
    needs: "bookings" as const,
    cta: "Book as a guest",
  },
  {
    icon: UserRound,
    name: "Therapist portal",
    copy: "Each therapist sets their weekly hours, confirms their week and sees their own appointments.",
    to: "/therapist" as const,
    needs: "staffScheduling" as const,
    cta: "Open as a therapist",
  },
  {
    icon: LayoutDashboard,
    name: "Admin dashboard",
    copy: "The owner sees every booking, approves therapists, edits the treatment menu and locks dates.",
    to: "/admin" as const,
    needs: "staffScheduling" as const,
    cta: "Open as the owner",
  },
  {
    icon: Bot,
    name: "AI concierge, 5 languages",
    copy: "A chat assistant answers guests around the clock, and the whole site switches to Hebrew, Arabic, Russian or French.",
    to: "/treatments" as const,
    needs: "concierge" as const,
    cta: "Try the chat",
  },
];

const tour = [
  {
    role: "therapist",
    to: "/therapist" as const,
    needs: "staffScheduling" as const,
    title: "Act as a therapist",
    copy: "Open next week, tick the hours you can work and confirm. This is the step that normally arrives by WhatsApp, paper or a spreadsheet.",
    cta: "Submit next week",
  },
  {
    role: "admin",
    to: "/admin" as const,
    needs: "staffScheduling" as const,
    title: "Act as the manager",
    copy: "See who has submitted, who is late, and nudge the rest. The calendar fills itself from what the team confirmed.",
    cta: "Open the manager view",
  },
  {
    role: "customer",
    to: "/customer" as const,
    needs: "bookings" as const,
    title: "Act as a customer",
    copy: "Book a treatment. Only hours a qualified therapist confirmed are offered, so the clash never happens.",
    cta: "Take a booking",
  },
];

const testimonials = [
  {
    name: "Olivia M.",
    quote: "The most restorative hour I've spent in years. Every detail felt considered.",
  },
  { name: "Daniel R.", quote: "Booking was effortless and the therapists are world class." },
  { name: "Priya S.", quote: "A true sanctuary. I leave lighter every single visit." },
];

function Landing() {
  const treatments = useSpaStore((s) => s.treatments.filter((t) => t.active).slice(0, 6));
  const t = useT();
  const router = useRouter();
  const pkg = usePackage();
  const startStep = (step: (typeof tour)[number]) => {
    const user = store
      .get()
      .users.find((u) => u.role === step.role && (u.role !== "therapist" || u.approved));
    if (user) store.signIn(user.id);
    track("tour_step", { role: step.role });
    router.navigate({ to: step.to });
  };

  return (
    <div className="min-h-screen">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src={heroImg}
            alt="Abc Spa interior"
            className="h-full w-full object-cover"
            width={1600}
            height={1000}
          />
          <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
        </div>
        <div className="relative mx-auto max-w-7xl px-6 py-32 sm:py-40 lg:py-52">
          <div className="max-w-2xl text-primary-foreground">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[color:var(--gold)]/50 bg-white/10 px-4 py-1.5 text-[10px] uppercase tracking-[0.32em] text-white/90 backdrop-blur">
              <Sparkles className="h-3 w-3 text-[color:var(--gold)]" /> A working demo for spa
              owners
            </div>
            <h1 className="font-serif text-4xl leading-[1.08] sm:text-5xl lg:text-6xl">
              Try the scheduling tool your spa has been missing.
            </h1>
            <div className="mt-6 h-px w-16 bg-[color:var(--gold)]/70" />
            <p className="mt-6 max-w-xl text-lg font-light leading-relaxed text-white/85">
              This is a working demo for spa owners and managers to test before ordering. Set up a
              therapist&apos;s week, watch it reach the manager&apos;s calendar, then take a
              booking. No sign-up and no password.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Button
                asChild
                size="lg"
                className="rounded-full px-8 text-xs uppercase tracking-[0.18em]"
              >
                <a href="#try" onClick={() => track("tour_start")}>
                  Test it in 3 minutes <ArrowRight className="ml-2 h-4 w-4" />
                </a>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-white/50 bg-transparent px-8 text-xs uppercase tracking-[0.18em] text-white hover:bg-white/10 hover:text-white"
              >
                <Link to="/start" onClick={() => track("intake_cta", { from: "hero" })}>
                  Order your own
                </Link>
              </Button>
            </div>
            <a
              href="#contact"
              className="mt-6 inline-flex items-center gap-1.5 text-xs uppercase tracking-[0.2em] text-white/80 underline-offset-4 hover:text-white hover:underline"
            >
              Talk to us
            </a>
          </div>
        </div>
      </section>

      {/* Guided test path */}
      <section
        id="try"
        className="scroll-mt-20 border-b border-[color:var(--gold)]/20 bg-background"
      >
        <div className="mx-auto max-w-7xl px-6 py-20">
          <div className="text-[10px] uppercase tracking-[0.35em] text-[color:var(--gold)]">
            — Test it in 3 minutes
          </div>
          <h2 className="mt-3 max-w-3xl font-serif text-4xl sm:text-5xl">
            Three steps, three roles, one tap each.
          </h2>
          <ol className="mt-10 grid gap-5 md:grid-cols-3">
            {tour
              .filter((x) => pkg.features[x.needs])
              .map((step, i) => (
                <li
                  key={step.title}
                  className="flex flex-col rounded-2xl border border-border/50 p-6"
                >
                  <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-sm font-semibold text-primary-foreground">
                    {i + 1}
                  </span>
                  <h3 className="mt-4 font-serif text-2xl">{step.title}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {step.copy}
                  </p>
                  <button
                    type="button"
                    onClick={() => startStep(step)}
                    className="mt-5 inline-flex items-center gap-1 self-start text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--gold)] underline-offset-4 hover:underline"
                  >
                    {step.cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
          </ol>
        </div>
      </section>

      {/* Treatments */}
      {pkg.features.publicSite && (
        <section className="mx-auto max-w-7xl px-6 py-24">
          <div className="mb-14 flex items-end justify-between">
            <div>
              <div className="text-[10px] uppercase tracking-[0.35em] text-[color:var(--gold)]">
                — {t("section.signature")}
              </div>
              <h2 className="mt-3 font-serif text-4xl sm:text-5xl">{t("section.treatments")}</h2>
            </div>
            <Link
              to="/treatments"
              className="hidden text-xs uppercase tracking-[0.2em] text-[color:var(--gold)] hover:opacity-80 sm:inline"
            >
              {t("section.viewAll")} →
            </Link>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {treatments.map((tt) => (
              <Card
                key={tt.id}
                className="group border border-border/40 bg-card shadow-none transition-all duration-500 hover:-translate-y-1 hover:border-[color:var(--gold)]/50 hover:shadow-[var(--shadow-luxe)]"
              >
                <CardContent className="p-7">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full border border-[color:var(--gold)]/40 bg-[color:var(--gold)]/10 text-[color:var(--gold)]">
                    <Leaf className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 font-serif text-2xl">{tt.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {tt.description}
                  </p>
                  <div className="mt-7 flex items-center justify-between border-t border-[color:var(--gold)]/25 pt-4 text-sm">
                    <span className="inline-flex items-center gap-1 text-muted-foreground">
                      <Clock className="h-3.5 w-3.5" /> {tt.duration_minutes} min
                    </span>
                    <span className="font-serif text-xl tracking-wide text-[color:var(--gold)]">
                      ${tt.price}
                    </span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Behind the website (demo) */}
      <section id="platform" className="scroll-mt-20 bg-primary text-primary-foreground">
        <div className="mx-auto max-w-7xl px-6 py-24">
          <div className="text-[11px] uppercase tracking-[0.35em] text-[#ecd9a4]">
            — What is behind it
          </div>
          <h2 className="mt-3 max-w-3xl font-serif text-4xl sm:text-5xl">What your spa gets.</h2>
          <p className="mt-5 max-w-2xl leading-relaxed text-primary-foreground/80">
            Staff scheduling is the core. Depending on the package you choose, bookings, a public
            site and an AI concierge work from the same schedule. Use the switch at the top of the
            page to preview Rise, Climb or Summit.
          </p>
          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {platform
              .filter((x) => pkg.features[x.needs])
              .map(({ icon: Icon, name, copy, to, cta }) => (
                <article
                  key={name}
                  className="flex flex-col rounded-2xl border border-white/15 bg-white/[0.06] p-6"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-full border border-[#ecd9a4]/50 text-[#ecd9a4]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 font-serif text-2xl">{name}</h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-primary-foreground/75">
                    {copy}
                  </p>
                  <Link
                    to={to}
                    className="mt-5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.18em] text-[#ecd9a4] underline-offset-4 hover:underline"
                  >
                    {cta} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                </article>
              ))}
          </div>
          <p className="mt-10 text-sm text-primary-foreground/70">
            Designed and built by{" "}
            <a
              href={MAKER_URL}
              target="_blank"
              rel="noopener"
              className="font-medium text-primary-foreground underline underline-offset-4"
            >
              {MAKER_NAME}
            </a>
            . We build your own copy around your treatments, team and brand.
          </p>
          <Link
            to="/start"
            onClick={() => track("intake_cta", { from: "platform" })}
            className="mt-6 inline-flex rounded-full bg-white px-7 py-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary"
          >
            Order your own
          </Link>
        </div>
      </section>

      {/* About */}
      <section className="border-y border-[color:var(--gold)]/20 bg-secondary/40">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-24 lg:grid-cols-2 lg:items-center">
          <div>
            <div className="text-[10px] uppercase tracking-[0.35em] text-[color:var(--gold)]">
              — {t("section.philosophy")}
            </div>
            <h2 className="mt-3 font-serif text-4xl sm:text-5xl">{t("section.philosophyTitle")}</h2>
            <p className="mt-6 leading-relaxed text-muted-foreground">
              Abc Spa is a small collective of independent therapists brought together under one
              calm roof. We keep our schedule intentionally light — one guest, one therapist, one
              hour at a time — so every ritual gets our full attention.
            </p>
            <ul className="mt-8 space-y-3 text-sm">
              {[
                "Organic, small-batch product apothecary",
                "Hourly appointments, 9am – 5pm daily",
                "Independent, expertly-vetted therapists",
              ].map((x) => (
                <li key={x} className="flex items-center gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--gold)]" /> {x}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {testimonials.map((tt) => (
              <Card
                key={tt.name}
                className="border border-[color:var(--gold)]/25 bg-background shadow-none"
              >
                <CardContent className="p-6">
                  <div className="flex gap-0.5 text-[color:var(--gold)]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="mt-3 font-serif text-lg leading-snug">"{tt.quote}"</p>
                  <div className="mt-4 text-xs uppercase tracking-widest text-muted-foreground">
                    {tt.name}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Contact */}
      <section id="contact" className="mx-auto max-w-3xl px-6 py-24">
        <div className="text-center">
          <div className="text-[10px] uppercase tracking-[0.35em] text-[color:var(--gold)]">
            — Talk to us
          </div>
          <h2 className="mt-3 font-serif text-4xl sm:text-5xl">Questions before you order?</h2>
          <p className="mx-auto mt-4 max-w-xl leading-relaxed text-muted-foreground">
            Tell us about your spa and we will reply within one business day.
          </p>
          <div className="mx-auto mt-6 h-px w-16 bg-[color:var(--gold)]/60" />
        </div>
        <div className="mt-12">
          <ContactForm />
        </div>
      </section>

      <footer className="mx-auto max-w-7xl px-6 py-12 text-sm text-muted-foreground">
        <div className="flex flex-col items-start justify-between gap-4 border-t border-[color:var(--gold)]/25 pt-8 sm:flex-row">
          <div>
            © {new Date().getFullYear()} Abc Spa · A fictional spa ·{" "}
            <a
              href={MAKER_URL}
              target="_blank"
              rel="noopener"
              className="underline underline-offset-2 hover:text-foreground"
            >
              Demo website by {MAKER_NAME}
            </a>
          </div>
          <div className="flex gap-6">
            <Link to="/customer" className="hover:text-foreground">
              {t("nav.customer")}
            </Link>
            <Link to="/therapist" className="hover:text-foreground">
              {t("nav.therapist")}
            </Link>
            <Link to="/admin" className="hover:text-foreground">
              {t("nav.admin")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

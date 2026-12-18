import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AreaField, Chips, Field, TextField } from "@/components/spa/IntakeFields";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { PACKAGES, type PackageId } from "@/lib/config";
import { useI18n, type Locale } from "@/lib/i18n";
import {
  BOOKINGS_ARRIVE,
  BUSINESS_TYPES,
  COLLECT_TODAY,
  COUNTRIES,
  CURRENCIES,
  DAYS,
  LANGUAGES,
  LENGTHS,
  MODULES,
  currencyForCountry,
  emptyIntake,
} from "@/lib/intake";
import { attribution, track } from "@/lib/tracking";

export const Route = createFileRoute("/start")({
  head: () => ({
    meta: [
      { title: "Order your own — Abc Spa demo by ELEVEX" },
      {
        name: "description",
        content:
          "Tell us about your spa. We send you a price list for your country by email, with no obligation.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: StartPage,
});

const DRAFT_KEY = "abcspa.intake.draft";
const STEPS = [
  "Your business",
  "Size",
  "Package and features",
  "Scheduling today",
  "Existing tools",
  "Hours and rules",
  "Look and languages",
  "Login, data and payments",
  "Timing",
] as const;

type Form = ReturnType<typeof emptyIntake>;
type Status = "editing" | "sending" | "sent";

const PACKAGE_BLURB: Record<PackageId, string> = {
  rise: "Staff scheduling only. Your bookings stay in your current tool.",
  climb: "Staff scheduling, online bookings, manager calendar and a public site.",
  summit: "Everything in Climb, plus AI concierge, rooms, waitlist and more languages.",
};

function StartPage() {
  const { locale } = useI18n();
  const [form, setForm] = useState<Form>(emptyIntake);
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<Status>("editing");
  const [error, setError] = useState("");
  const started = useRef(false);
  const top = useRef<HTMLDivElement>(null);

  // Restore a saved draft, and guess the time zone and the language of the site.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      const base = saved
        ? { ...emptyIntake(), ...(JSON.parse(saved) as Partial<Form>) }
        : emptyIntake();
      if (!base.timezone) base.timezone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
      setForm({ ...base, language: base.language === "en" ? (locale as Locale) : base.language });
    } catch {
      /* ignore */
    }
  }, [locale]);

  const set = <K extends keyof Form>(key: K, value: Form[K]) => {
    if (!started.current) {
      started.current = true;
      track("intake_start");
    }
    setForm((f) => {
      const next = { ...f, [key]: value };
      try {
        localStorage.setItem(DRAFT_KEY, JSON.stringify({ ...next, email: "", phone: "" }));
      } catch {
        /* ignore */
      }
      return next;
    });
  };

  const goTo = (n: number) => {
    setStep(n);
    track("intake_step", { step: n + 1 });
    top.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const canContinue =
    step !== 0 || (form.contactName.trim() !== "" && /\S+@\S+\.\S+/.test(form.email));
  const last = step === STEPS.length - 1;

  const submit = async () => {
    if (!form.consent) return setError("Please tick the box so we may contact you.");
    setError("");
    setStatus("sending");
    const website =
      (document.getElementById("intake-website") as HTMLInputElement | null)?.value ?? "";
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ...form, consent: true, utm: attribution(), website }),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("intake_submit", { package: form.package, currency: form.currency });
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      setStatus("sent");
      top.current?.scrollIntoView({ behavior: "smooth" });
    } catch {
      setStatus("editing");
      setError(
        "We could not send that. Please try again in a moment, or use Talk to us on the home page.",
      );
    }
  };

  if (status === "sent") {
    return (
      <div className="min-h-screen bg-secondary/30">
        <SiteHeader />
        <div ref={top} className="mx-auto max-w-xl px-6 py-24 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[color:var(--gold)]" aria-hidden="true" />
          <h1 className="mt-6 font-serif text-4xl">Check your inbox.</h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            We have sent your prices to {form.email}. Choose a package with one tap when you are
            ready. If it is not there in a few minutes, look in your spam folder.
          </p>
          <Button asChild variant="outline" className="mt-8">
            <Link to="/">Back to the demo</Link>
          </Button>
        </div>
      </div>
    );
  }

  const pkg = PACKAGES[form.package];
  const includedByPackage = (id: string) => pkg.features[id as keyof typeof pkg.features];

  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader />
      <div ref={top} className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--gold)]">
            Order your own · step {step + 1} of {STEPS.length}
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl">{STEPS[step]}</h1>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-border" aria-hidden="true">
            <div
              className="h-full bg-primary transition-all"
              style={{ width: `${((step + 1) / STEPS.length) * 100}%` }}
            />
          </div>
        </div>

        <Card className="shadow-none">
          <CardContent className="space-y-6 p-5 sm:p-7">
            {step === 0 && (
              <>
                <TextField
                  label="Your name"
                  required
                  value={form.contactName}
                  onChange={(v) => set("contactName", v)}
                  autoComplete="name"
                />
                <TextField
                  label="Email"
                  required
                  type="email"
                  value={form.email}
                  onChange={(v) => set("email", v)}
                  autoComplete="email"
                  hint="Your price list is sent here."
                />
                <TextField
                  label="Spa or business name"
                  value={form.businessName}
                  onChange={(v) => set("businessName", v)}
                />
                <Chips
                  label="What kind of place is it?"
                  options={BUSINESS_TYPES}
                  value={form.businessType}
                  onChange={(v: string) => set("businessType", v)}
                />
                <Field label="Country">
                  <select
                    value={form.country}
                    onChange={(e) => {
                      set("country", e.target.value);
                      set("currency", currencyForCountry(e.target.value));
                    }}
                    className="h-11 w-full rounded-md border border-input bg-background px-3 text-sm"
                  >
                    <option value="">Choose…</option>
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </Field>
                <Chips
                  label="Currency for your price list"
                  options={CURRENCIES}
                  value={form.currency}
                  onChange={(v: Form["currency"]) => set("currency", v)}
                />
                <TextField label="City" value={form.city} onChange={(v) => set("city", v)} />
                <TextField
                  label="Time zone"
                  value={form.timezone}
                  onChange={(v) => set("timezone", v)}
                  hint="We guessed this from your device."
                />
                <TextField
                  label="Phone or WhatsApp"
                  value={form.phone}
                  onChange={(v) => set("phone", v)}
                  autoComplete="tel"
                />
                <Chips
                  label="Language of your price email"
                  hint="Hebrew, Arabic, Russian and French emails are being added. Until then you receive English."
                  options={LANGUAGES.map((l) => l.code)}
                  labels={Object.fromEntries(LANGUAGES.map((l) => [l.code, l.name]))}
                  value={form.language}
                  onChange={(v: Form["language"]) => set("language", v)}
                />
              </>
            )}

            {step === 1 && (
              <>
                <TextField
                  label="How many therapists, employed or freelance?"
                  type="number"
                  value={form.therapists}
                  onChange={(v) => set("therapists", v)}
                />
                <TextField
                  label="How many locations?"
                  type="number"
                  value={form.locations}
                  onChange={(v) => set("locations", v)}
                />
                <TextField
                  label="How many treatment rooms?"
                  type="number"
                  value={form.rooms}
                  onChange={(v) => set("rooms", v)}
                />
                <TextField
                  label="Roughly how many different treatments?"
                  type="number"
                  value={form.treatmentCount}
                  onChange={(v) => set("treatmentCount", v)}
                  hint="You add the names and prices after the build."
                />
                <Chips
                  label="Usual treatment lengths, in minutes"
                  multiple
                  options={LENGTHS}
                  value={form.lengths}
                  onChange={(v: string[]) => set("lengths", v)}
                />
              </>
            )}

            {step === 2 && (
              <>
                <Field label="Package">
                  <div className="grid gap-3">
                    {(Object.keys(PACKAGES) as PackageId[]).map((id) => (
                      <button
                        key={id}
                        type="button"
                        aria-pressed={form.package === id}
                        onClick={() => set("package", id)}
                        className={`rounded-xl border p-4 text-left transition-colors ${form.package === id ? "border-primary bg-primary/5" : "border-border hover:bg-secondary"}`}
                      >
                        <div className="font-serif text-xl">{PACKAGES[id].name}</div>
                        <div className="text-sm text-muted-foreground">{PACKAGE_BLURB[id]}</div>
                      </button>
                    ))}
                  </div>
                </Field>
                <Field
                  label="Modules"
                  hint="Ticked modules are in your package. Tick others to ask for them as add-ons."
                >
                  <div className="space-y-2">
                    {MODULES.map((m) => {
                      const inPackage = includedByPackage(m.id);
                      const checked = inPackage || form.features.includes(m.id);
                      return (
                        <label
                          key={m.id}
                          className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/60 p-3"
                        >
                          <Checkbox
                            checked={checked}
                            disabled={inPackage}
                            onCheckedChange={(c) =>
                              set(
                                "features",
                                c
                                  ? [...form.features, m.id]
                                  : form.features.filter((x) => x !== m.id),
                              )
                            }
                            className="mt-0.5"
                          />
                          <span>
                            <span className="block text-sm font-medium">
                              {m.label}
                              {!inPackage && checked && (
                                <span className="ml-2 text-xs text-[color:var(--gold)]">
                                  add-on
                                </span>
                              )}
                            </span>
                            <span className="block text-xs text-muted-foreground">{m.desc}</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </Field>
              </>
            )}

            {step === 3 && (
              <>
                <Chips
                  label="How do therapists send you their availability today?"
                  multiple
                  options={COLLECT_TODAY}
                  value={form.collectToday}
                  onChange={(v: string[]) => set("collectToday", v)}
                />
                <TextField
                  label="When must they send it?"
                  value={form.deadline}
                  onChange={(v) => set("deadline", v)}
                  placeholder="Friday 6pm"
                />
                <TextField
                  label="How many weeks ahead do you schedule?"
                  type="number"
                  value={form.weeksAhead}
                  onChange={(v) => set("weeksAhead", v)}
                />
                <TextField
                  label="Who manages the schedule?"
                  value={form.scheduleManager}
                  onChange={(v) => set("scheduleManager", v)}
                  hint="A role is fine."
                />
              </>
            )}

            {step === 4 && (
              <>
                <TextField
                  label="Which booking tool do you use now, if any?"
                  value={form.bookingTool}
                  onChange={(v) => set("bookingTool", v)}
                />
                <Chips
                  label="How do bookings reach you?"
                  multiple
                  options={BOOKINGS_ARRIVE}
                  value={form.bookingsArrive}
                  onChange={(v: string[]) => set("bookingsArrive", v)}
                />
                <Chips
                  label="Should it connect to your booking tool?"
                  options={["none", "feed", "import", "direct", "unsure"] as const}
                  labels={{
                    none: "No",
                    feed: "Availability feed",
                    import: "Import bookings",
                    direct: "Direct link",
                    unsure: "Not sure",
                  }}
                  value={form.connection}
                  onChange={(v: string) => set("connection", v)}
                  hint="Staff scheduling itself is never connected to another tool."
                />
              </>
            )}

            {step === 5 && (
              <>
                <Chips
                  label="Days you are open"
                  multiple
                  options={DAYS}
                  value={form.openDays}
                  onChange={(v: string[]) => set("openDays", v)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <TextField
                    label="Opens at (hour)"
                    type="number"
                    value={form.openHour}
                    onChange={(v) => set("openHour", v)}
                  />
                  <TextField
                    label="Closes at (hour)"
                    type="number"
                    value={form.closeHour}
                    onChange={(v) => set("closeHour", v)}
                  />
                </div>
                <Chips
                  label="Slot length, in minutes"
                  options={["30", "60"] as const}
                  value={form.slotMinutes}
                  onChange={(v: string) => set("slotMinutes", v)}
                />
                <TextField
                  label="Break between clients, in minutes"
                  type="number"
                  value={form.bufferMinutes}
                  onChange={(v) => set("bufferMinutes", v)}
                />
                <TextField
                  label="Free cancellation up to how many hours before?"
                  type="number"
                  value={form.cancelHours}
                  onChange={(v) => set("cancelHours", v)}
                />
                <Chips
                  label="Do you approve new therapists before they appear?"
                  options={["yes", "no"] as const}
                  value={form.approveTherapists ? "yes" : "no"}
                  onChange={(v: string) => set("approveTherapists", v === "yes")}
                />
                <Chips
                  label="How are therapists paid?"
                  options={["commission", "fixed", "employed", "other"] as const}
                  value={form.payoutModel}
                  onChange={(v: string) => set("payoutModel", v)}
                />
                {form.payoutModel === "commission" && (
                  <TextField
                    label="Therapist share, in percent"
                    type="number"
                    value={form.payoutPercent}
                    onChange={(v) => set("payoutPercent", v)}
                  />
                )}
              </>
            )}

            {step === 6 && (
              <>
                <Chips
                  label="Logo"
                  options={["have", "design", "later"] as const}
                  labels={{ have: "I have one", design: "Design one for me", later: "Later" }}
                  value={form.logo}
                  onChange={(v: string) => set("logo", v)}
                  hint="If you have one, you can send it after you order."
                />
                <TextField
                  label="Colours you like"
                  value={form.colours}
                  onChange={(v) => set("colours", v)}
                  placeholder="Soft green and gold"
                />
                <TextField
                  label="Your web address"
                  value={form.domain}
                  onChange={(v) => set("domain", v)}
                  hint="Your own domain, or leave empty and we give you a subdomain."
                />
                <Chips
                  label="Languages for your site"
                  multiple
                  options={LANGUAGES.map((l) => l.code)}
                  labels={Object.fromEntries(LANGUAGES.map((l) => [l.code, l.name]))}
                  value={form.languages}
                  onChange={(v: string[]) => set("languages", v)}
                />
              </>
            )}

            {step === 7 && (
              <>
                <Chips
                  label="How should people sign in?"
                  options={["email-link", "password", "google"] as const}
                  labels={{ "email-link": "Email link", password: "Password", google: "Google" }}
                  value={form.login}
                  onChange={(v: string) => set("login", v)}
                />
                <Chips
                  label="Where should your data live?"
                  options={["hosted", "airtable", "other"] as const}
                  labels={{
                    hosted: "We host it",
                    airtable: "Your Airtable",
                    other: "Somewhere else",
                  }}
                  value={form.dataStore}
                  onChange={(v: string) => set("dataStore", v)}
                />
                <Chips
                  label="How do customers pay?"
                  options={
                    ["none", "pay-at-spa", "card-provider", "paypal", "local-provider"] as const
                  }
                  labels={{
                    none: "No payments",
                    "pay-at-spa": "At the spa",
                    "card-provider": "Card provider",
                    paypal: "PayPal",
                    "local-provider": "Local provider",
                  }}
                  value={form.payment}
                  onChange={(v: string) => set("payment", v)}
                />
                <Chips
                  label="Reminders to therapists and customers"
                  multiple
                  options={["email", "whatsapp", "sms"] as const}
                  labels={{ email: "Email", whatsapp: "WhatsApp", sms: "SMS" }}
                  value={form.reminderChannels}
                  onChange={(v: string[]) => set("reminderChannels", v)}
                  hint="Email is real. WhatsApp and SMS are added after your build."
                />
              </>
            )}

            {step === 8 && (
              <>
                <TextField
                  label="When would you like to go live?"
                  value={form.goLive}
                  onChange={(v) => set("goLive", v)}
                  placeholder="In about a month"
                />
                <TextField
                  label="How did you hear about us?"
                  value={form.heardFrom}
                  onChange={(v) => set("heardFrom", v)}
                />
                <AreaField
                  label="Anything else we should know?"
                  value={form.notes}
                  onChange={(v) => set("notes", v)}
                />
                <label className="flex cursor-pointer items-start gap-3">
                  <Checkbox
                    checked={form.consent}
                    onCheckedChange={(c) => set("consent", c === true)}
                    className="mt-0.5"
                  />
                  <span className="text-sm">
                    You may contact me about this. Your answers are used only to prepare your price
                    list and your build.
                  </span>
                </label>
                {/* Honeypot: people never see this field. */}
                <div aria-hidden="true" className="absolute -left-[9999px]">
                  <input id="intake-website" tabIndex={-1} autoComplete="off" />
                </div>
              </>
            )}

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              <Button
                type="button"
                variant="ghost"
                disabled={step === 0 || status === "sending"}
                onClick={() => goTo(step - 1)}
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
              </Button>
              {last ? (
                <Button type="button" onClick={submit} disabled={status === "sending"}>
                  {status === "sending" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  Send me my prices
                </Button>
              ) : (
                <Button type="button" onClick={() => goTo(step + 1)} disabled={!canContinue}>
                  Next <ArrowRight className="ml-1.5 h-4 w-4" />
                </Button>
              )}
            </div>
            {step === 0 && !canContinue && (
              <p className="text-xs text-muted-foreground">
                Your name and email are all we need to start. The rest is optional.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

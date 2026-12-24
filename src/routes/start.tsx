import { HostLangProvider, useFunnelLang } from "@/lib/funnel";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AreaField, Chips, Field, TextField } from "@/components/spa/IntakeFields";
import { SiteFooter } from "@/components/spa/SiteFooter";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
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
  SCHEDULE_PROBLEMS,
  SPECIALITIES,
  TREATMENT_TYPES,
  WANTS,
  currencyForCountry,
  emptyIntake,
} from "@/lib/intake";
import { attribution, track } from "@/lib/tracking";

export const Route = createFileRoute("/start")({
  /** r = the order this form belongs to, when it is opened after choosing a package. */
  validateSearch: (s: Record<string, unknown>): { r?: string } =>
    typeof s.r === "string" && /^[A-Za-z0-9_-]{6,64}$/.test(s.r) ? { r: s.r } : {},
  head: () => ({
    meta: [
      { title: "Order your own — SpaFlow by ELEVEX" },
      {
        name: "description",
        content:
          "Tell us about your spa. We send you a price list for your country by email, with no obligation.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: () => (
    <HostLangProvider>
      <StartPage />
    </HostLangProvider>
  ),
});

const DRAFT_KEY = "abcspa.intake.draft";
const STEPS = [
  "Your spa",
  "Your team",
  "Treatments and rooms",
  "Opening hours and booking rules",
  "How you schedule staff today",
  "How bookings arrive today",
  "What it should do",
  "Look, languages and set-up",
  "Timing",
] as const;

type Form = ReturnType<typeof emptyIntake>;
type Status = "editing" | "sending" | "sent";

function StartPage() {
  const { r: orderRef } = Route.useSearch();
  const { market } = useI18n();
  const funnelLang = useFunnelLang();
  const il = market === "il";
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
      setForm({ ...base, language: funnelLang });
    } catch {
      /* ignore */
    }
  }, [funnelLang]);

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
    const website = (document.getElementById("intake-website") as HTMLInputElement | null)?.checked
      ? "1"
      : "";
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...form,
          consent: true,
          utm: attribution(),
          website,
          ...(orderRef ? { orderRef } : {}),
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      track(orderRef ? "setup_submit" : "intake_submit", { currency: form.currency });
      try {
        localStorage.removeItem(DRAFT_KEY);
      } catch {
        /* ignore */
      }
      setStatus("sent");
      top.current?.scrollIntoView({ behavior: "smooth" });
    } catch {
      setStatus("editing");
      setError("We could not send that. Please try again in a moment.");
    }
  };

  if (status === "sent") {
    return (
      <div className="min-h-screen bg-secondary/30">
        <SiteHeader variant="landing" />
        <div ref={top} className="mx-auto max-w-xl px-6 py-24 text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-[color:var(--gold)]" aria-hidden="true" />
          <h1 className="mt-6 font-serif text-4xl">
            {orderRef ? "Thank you. We have your answers." : "Check your inbox."}
          </h1>
          <p className="mt-4 leading-relaxed text-muted-foreground">
            {orderRef ? (
              "There is nothing more for you to do right now. We will email you about your build."
            ) : (
              <>
                We have sent your prices to {form.email}. Choose a package with one tap when you are
                ready. If it is not there in a few minutes, look in your spam folder.
              </>
            )}
          </p>
          <Button asChild className="mt-8 rounded-full">
            <Link to="/" hash="try">
              {orderRef ? "Back to the live demo" : "Try the live demo while you wait"}
            </Link>
          </Button>
        </div>
        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader variant="landing" />
      <div ref={top} className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
        <div className="mb-6">
          <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--gold)]">
            {orderRef ? "Your set-up form · step" : "Order your own · step"} {step + 1} of{" "}
            {STEPS.length}
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl">{STEPS[step]}</h1>
          {step === 0 && (
            <p className="mt-2 text-sm text-muted-foreground">
              {orderRef
                ? "About ten minutes. Your answers are saved on this device as you go."
                : "Free and with no obligation. We email your prices straight away."}
            </p>
          )}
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
                  hint={
                    orderRef
                      ? "We write to you here about your build."
                      : "Your price list is sent here."
                  }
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
                {!orderRef && (
                  <Chips
                    label="Currency for your price list"
                    options={CURRENCIES}
                    value={form.currency}
                    onChange={(v: Form["currency"]) => set("currency", v)}
                  />
                )}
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
                {il && !orderRef && (
                  <Chips
                    label="Language of your price email"
                    hint="Hebrew and English emails are ready. Other languages are sent in English for now."
                    options={LANGUAGES.map((l) => l.code)}
                    labels={Object.fromEntries(LANGUAGES.map((l) => [l.code, l.name]))}
                    value={form.language}
                    onChange={(v: Form["language"]) => set("language", v)}
                  />
                )}
              </>
            )}

            {step === 1 && (
              <>
                <TextField
                  label="How many therapists do you have?"
                  type="number"
                  value={form.therapists}
                  onChange={(v) => set("therapists", v)}
                />
                <Chips
                  label="Are they employed or freelance?"
                  options={["employed", "freelance", "both"] as const}
                  value={form.employment}
                  onChange={(v: string) => set("employment", v)}
                />
                <Chips
                  label="What do your therapists do?"
                  hint="Tick all that apply. You add the names after the build."
                  multiple
                  options={SPECIALITIES}
                  value={form.specialities}
                  onChange={(v: string[]) => set("specialities", v)}
                />
                <Chips
                  label="Do you approve new therapists before they appear?"
                  options={["yes", "no"] as const}
                  value={form.approveTherapists ? "yes" : "no"}
                  onChange={(v: string) => set("approveTherapists", v === "yes")}
                />
                <Chips
                  label="How are therapists paid?"
                  options={["perMinute", "commission", "fixed", "employed", "other"] as const}
                  labels={{
                    perMinute: "Per minute of treatment",
                    commission: "Share of each treatment",
                    fixed: "Fixed rate",
                    employed: "Salary",
                    other: "Other",
                  }}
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

            {step === 2 && (
              <>
                <Chips
                  label="What kinds of treatment do you offer?"
                  hint="A rough idea is enough. You add the full menu after the build."
                  multiple
                  options={TREATMENT_TYPES}
                  value={form.treatmentTypes}
                  onChange={(v: string[]) => set("treatmentTypes", v)}
                />
                <TextField
                  label="Roughly how many different treatments?"
                  type="number"
                  value={form.treatmentCount}
                  onChange={(v) => set("treatmentCount", v)}
                />
                <Chips
                  label="Usual treatment lengths, in minutes"
                  multiple
                  options={LENGTHS}
                  value={form.lengths}
                  onChange={(v: string[]) => set("lengths", v)}
                />
                <TextField
                  label="How many treatment rooms?"
                  type="number"
                  value={form.rooms}
                  onChange={(v) => set("rooms", v)}
                />
                <TextField
                  label="How many of them are for couples?"
                  type="number"
                  value={form.couplesRooms}
                  onChange={(v) => set("couplesRooms", v)}
                />
                <TextField
                  label="How many locations?"
                  type="number"
                  value={form.locations}
                  onChange={(v) => set("locations", v)}
                />
              </>
            )}

            {step === 3 && (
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
                  label="Appointment slot length, in minutes"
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
              </>
            )}

            {step === 4 && (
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
                <Chips
                  label="What goes wrong most?"
                  multiple
                  options={SCHEDULE_PROBLEMS}
                  value={form.problems}
                  onChange={(v: string[]) => set("problems", v)}
                />
              </>
            )}

            {step === 5 && (
              <>
                <Chips
                  label="How do bookings reach you?"
                  multiple
                  options={BOOKINGS_ARRIVE}
                  value={form.bookingsArrive}
                  onChange={(v: string[]) => set("bookingsArrive", v)}
                />
                <TextField
                  label="Roughly how many bookings a week?"
                  type="number"
                  value={form.bookingsPerWeek}
                  onChange={(v) => set("bookingsPerWeek", v)}
                />
                <TextField
                  label="Which booking tool do you use now, if any?"
                  value={form.bookingTool}
                  onChange={(v) => set("bookingTool", v)}
                />
                <Chips
                  label="Should the new system connect to it?"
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

            {step === 6 && (
              <Field
                label="What should it do for you?"
                hint={
                  orderRef
                    ? "Tick everything you would like."
                    : "Tick everything you would like. We use this to suggest the right package for your price list."
                }
              >
                <div className="space-y-2">
                  {WANTS.filter((m) => il || m.id !== "extraLanguages").map((m) => (
                    <label
                      key={m.id}
                      className="flex cursor-pointer items-start gap-3 rounded-lg border border-border/60 p-3"
                    >
                      <Checkbox
                        checked={form.features.includes(m.id)}
                        onCheckedChange={(c) =>
                          set(
                            "features",
                            c ? [...form.features, m.id] : form.features.filter((x) => x !== m.id),
                          )
                        }
                        className="mt-0.5"
                      />
                      <span>
                        <span className="block text-sm font-medium">{m.label}</span>
                        <span className="block text-xs text-muted-foreground">{m.desc}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </Field>
            )}

            {step === 7 && (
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
                {il && (
                  <Chips
                    label="Languages for your site"
                    multiple
                    options={LANGUAGES.map((l) => l.code)}
                    labels={Object.fromEntries(LANGUAGES.map((l) => [l.code, l.name]))}
                    value={form.languages}
                    onChange={(v: string[]) => set("languages", v)}
                  />
                )}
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
                  <input id="intake-website" type="checkbox" tabIndex={-1} autoComplete="off" />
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
                className="h-11"
                disabled={step === 0 || status === "sending"}
                onClick={() => goTo(step - 1)}
              >
                <ArrowLeft className="mr-1.5 h-4 w-4" /> Back
              </Button>
              {last ? (
                <Button
                  type="button"
                  className="h-11"
                  onClick={submit}
                  disabled={status === "sending"}
                >
                  {status === "sending" ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
                  {orderRef ? "Send my answers" : "Send me my price"}
                </Button>
              ) : (
                <Button
                  type="button"
                  className="h-11"
                  onClick={() => goTo(step + 1)}
                  disabled={!canContinue}
                >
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
      <SiteFooter />
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COUNTRIES, currencyForCountry, emptyIntake } from "@/lib/intake";
import { attribution, track } from "@/lib/tracking";
import { useCopy, useFunnelLang } from "@/lib/funnel";
import { cn } from "@/lib/utils";

const WISH_IDS = [
  "bookings",
  "publicSite",
  "payments",
  "bookingToolConnection",
  "concierge",
  "advancedOperations",
] as const;

type Status = "editing" | "sending" | "sent";

/**
 * The short way to get prices: four fields and one tap. The long order form stays for after
 * a plan is chosen. This sends the same intake to the same workflow, with the rest left blank.
 */
export function PriceRequest({ framed = false }: { framed?: boolean }) {
  const c = useCopy().form;
  const lang = useFunnelLang();
  const [form, setForm] = useState({
    spa: "",
    name: "",
    email: "",
    country: lang === "he" ? "IL" : "",
  });
  const [wishes, setWishes] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [trap, setTrap] = useState(false);
  const [status, setStatus] = useState<Status>("editing");
  const [error, setError] = useState("");
  const doneRef = useRef<HTMLDivElement>(null);

  // The form is taller than the thank-you card, so the page jumps down when it swaps.
  useEffect(() => {
    if (status === "sent") doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [status]);

  const toggle = (id: string) =>
    setWishes((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError(c.errName);
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) return setError(c.errEmail);
    if (lang !== "he" && !form.country) return setError(c.errCountry);
    if (!consent) return setError(c.errConsent);
    setError("");
    setStatus("sending");
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          ...emptyIntake(),
          businessName: form.spa.trim(),
          contactName: form.name.trim(),
          email: form.email.trim(),
          country: lang === "he" ? "IL" : form.country,
          currency: currencyForCountry(lang === "he" ? "IL" : form.country),
          features: ["staffScheduling", ...wishes],
          locations: wishes.includes("advancedOperations") ? "2" : "1",
          notes: "Quick price request from the home page.",
          consent: true,
          language: lang,
          utm: attribution(),
          website: trap ? "1" : "",
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("price_request", { wishes: wishes.length });
      setStatus("sent");
    } catch {
      setStatus("editing");
      setError(c.errSend);
    }
  };

  if (status === "sent") {
    return (
      <div
        ref={doneRef}
        role="status"
        className={cn("scroll-mt-24 p-8 text-center", !framed && "rounded-2xl border border-border bg-card shadow-[var(--shadow-luxe)]")}
      >
        <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
        <h3 className="mt-4 text-3xl">{c.doneTitle}</h3>
        <p className="mx-auto mt-3 max-w-sm leading-relaxed text-muted-foreground">{c.doneBody}</p>
      </div>
    );
  }

  const input = "mt-1.5 h-12 rounded-xl bg-background";
  return (
    <form
      onSubmit={submit}
      noValidate
      className={cn(framed ? "p-6 sm:p-8" : "rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-luxe)] sm:p-8")}
    >
      <input
        type="checkbox"
        name="hp_extra_note"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        checked={trap}
        onChange={(e) => setTrap(e.target.checked)}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="pr-name">{c.name}</Label>
          <Input
            id="pr-name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            autoComplete="name"
            maxLength={100}
            className={input}
          />
        </div>
        <div>
          <Label htmlFor="pr-email">{c.email}</Label>
          <Input
            id="pr-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            autoComplete="email"
            dir="ltr"
            maxLength={255}
            className={input}
          />
        </div>
        <div className={lang === "he" ? "sm:col-span-2" : undefined}>
          <Label htmlFor="pr-spa">{c.spa}</Label>
          <Input
            id="pr-spa"
            value={form.spa}
            onChange={(e) => setForm({ ...form, spa: e.target.value })}
            autoComplete="organization"
            maxLength={120}
            className={input}
          />
        </div>
        {lang !== "he" && (
        <div>
          <Label htmlFor="pr-country">{c.country}</Label>
          <select
            id="pr-country"
            value={form.country}
            onChange={(e) => setForm({ ...form, country: e.target.value })}
            autoComplete="country"
            className={cn(
              "mt-1.5 h-12 w-full rounded-xl border border-input bg-background px-3 text-base md:text-sm",
              !form.country && "text-muted-foreground",
            )}
          >
            <option value="">{c.choose}</option>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        )}
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium">
          {c.matters} <span className="font-normal text-muted-foreground">{c.optional}</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {WISH_IDS.map((id) => {
            const on = wishes.includes(id);
            return (
              <button
                key={id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(id)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition-colors",
                  on
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-secondary",
                )}
              >
                {c.wishes[id]}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6 flex items-start gap-3">
        <Checkbox
          id="pr-consent"
          checked={consent}
          onCheckedChange={(c) => setConsent(c === true)}
          className="mt-0.5"
        />
        <Label
          htmlFor="pr-consent"
          className="text-sm font-normal leading-snug text-muted-foreground"
        >
          {c.consent}
        </Label>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-destructive">
          {error}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        disabled={status === "sending"}
        className="mt-6 h-14 w-full rounded-full text-base"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="me-2 h-5 w-5 animate-spin" aria-hidden="true" /> {c.sending}
          </>
        ) : (
          c.send
        )}
      </Button>
    </form>
  );
}

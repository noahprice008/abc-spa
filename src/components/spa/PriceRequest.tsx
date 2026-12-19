import { useState } from "react";
import { CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { COUNTRIES, currencyForCountry, emptyIntake } from "@/lib/intake";
import { attribution, track } from "@/lib/tracking";
import { cn } from "@/lib/utils";

/** What matters most to the spa. Each choice is a feature wish, which sets the suggested plan. */
const WISHES = [
  { id: "bookings", label: "Online booking" },
  { id: "publicSite", label: "A website for my spa" },
  { id: "payments", label: "Online payments" },
  { id: "bookingToolConnection", label: "I already use a booking tool" },
  { id: "concierge", label: "A chat assistant" },
  { id: "advancedOperations", label: "More than one location" },
] as const;

type Status = "editing" | "sending" | "sent";

/**
 * The short way to get prices: four fields and one tap. The long order form stays for after
 * a plan is chosen. This sends the same intake to the same workflow, with the rest left blank.
 */
export function PriceRequest() {
  const [form, setForm] = useState({ spa: "", name: "", email: "", country: "" });
  const [wishes, setWishes] = useState<string[]>([]);
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<Status>("editing");
  const [error, setError] = useState("");

  const toggle = (id: string) =>
    setWishes((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return setError("Please tell us your name.");
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim()))
      return setError("Please check your email address.");
    if (!form.country) return setError("Please choose your country, so we show your own currency.");
    if (!consent) return setError("Please tick the box so we may email your prices.");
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
          country: form.country,
          currency: currencyForCountry(form.country),
          features: ["staffScheduling", ...wishes],
          locations: wishes.includes("advancedOperations") ? "2" : "1",
          notes: "Quick price request from the home page.",
          consent: true,
          language: "en",
          utm: attribution(),
          website,
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      track("price_request", { wishes: wishes.length });
      setStatus("sent");
    } catch {
      setStatus("editing");
      setError("We could not send that. Please try again in a moment.");
    }
  };

  if (status === "sent") {
    return (
      <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-[var(--shadow-luxe)]">
        <CheckCircle2 className="mx-auto h-10 w-10 text-primary" aria-hidden="true" />
        <h3 className="mt-4 text-3xl">Check your email</h3>
        <p className="mx-auto mt-3 max-w-sm leading-relaxed text-muted-foreground">
          Your prices are on their way, in your own currency. If you do not see them within a few
          minutes, look in your spam folder.
        </p>
      </div>
    );
  }

  const input = "mt-1.5 h-12 rounded-xl bg-background";
  return (
    <form
      onSubmit={submit}
      noValidate
      className="rounded-2xl border border-border bg-card p-6 shadow-[var(--shadow-luxe)] sm:p-8"
    >
      <input
        type="text"
        name="website"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Label htmlFor="pr-name">Your name</Label>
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
          <Label htmlFor="pr-spa">Spa name (optional)</Label>
          <Input
            id="pr-spa"
            value={form.spa}
            onChange={(e) => setForm({ ...form, spa: e.target.value })}
            autoComplete="organization"
            maxLength={120}
            className={input}
          />
        </div>
        <div>
          <Label htmlFor="pr-email">Email</Label>
          <Input
            id="pr-email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            autoComplete="email"
            maxLength={255}
            className={input}
          />
        </div>
        <div>
          <Label htmlFor="pr-country">Country</Label>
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
            <option value="">Choose your country</option>
            {COUNTRIES.map((c) => (
              <option key={c.code} value={c.code}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <fieldset className="mt-6">
        <legend className="text-sm font-medium">
          What matters most? <span className="font-normal text-muted-foreground">(optional)</span>
        </legend>
        <div className="mt-3 flex flex-wrap gap-2">
          {WISHES.map((w) => {
            const on = wishes.includes(w.id);
            return (
              <button
                key={w.id}
                type="button"
                aria-pressed={on}
                onClick={() => toggle(w.id)}
                className={cn(
                  "rounded-full border px-4 py-2 text-sm transition-colors",
                  on
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-background hover:bg-secondary",
                )}
              >
                {w.label}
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
          Email me my prices. No obligation, and we will not send you anything else.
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
            <Loader2 className="mr-2 h-5 w-5 animate-spin" aria-hidden="true" /> Sending
          </>
        ) : (
          "Email me my prices"
        )}
      </Button>
    </form>
  );
}

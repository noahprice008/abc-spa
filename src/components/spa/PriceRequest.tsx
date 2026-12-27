import { useEffect, useRef, useState } from "react";
import { CheckCircle2, ChevronDown, Loader2 } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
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

type FieldId = "name" | "email" | "country";

/**
 * The short way to get prices: a few fields and one tap. The long order form stays for after
 * a plan is chosen. This sends the same intake to the same workflow, with the rest left blank.
 * Pressing the button is the request to be emailed, and the line under it says what is sent.
 */
export function PriceRequest() {
  const c = useCopy().form;
  const lang = useFunnelLang();
  const [form, setForm] = useState({
    spa: "",
    name: "",
    email: "",
    country: lang === "he" ? "IL" : "",
  });
  const [wishes, setWishes] = useState<string[]>([]);
  const [extras, setExtras] = useState<string[]>([]);
  const [more, setMore] = useState(false);
  const [trap, setTrap] = useState(false);
  const [status, setStatus] = useState<Status>("editing");
  const [errors, setErrors] = useState<Partial<Record<FieldId, string>>>({});
  const [sendError, setSendError] = useState("");
  const doneRef = useRef<HTMLDivElement>(null);

  // The form is taller than the thank-you card, so the page jumps down when it swaps.
  useEffect(() => {
    if (status === "sent") doneRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }, [status]);

  const toggle = (id: string) =>
    setWishes((w) => (w.includes(id) ? w.filter((x) => x !== id) : [...w, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const found: Partial<Record<FieldId, string>> = {};
    if (!form.name.trim()) found.name = c.errName;
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) found.email = c.errEmail;
    if (lang !== "he" && !form.country) found.country = c.errCountry;
    setErrors(found);
    setSendError("");
    const first = (["name", "email", "country"] as const).find((f) => found[f]);
    if (first) {
      // Take the visitor to the box that needs them, with the message right beside it.
      const el = document.getElementById(`pr-${first}`);
      el?.focus({ preventScroll: true });
      el?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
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
          notes: extras.length
            ? `Quick price request from the home page. BUNDLE, 20% off all of it. Also wants: ${extras.join(", ")}.`
            : "Quick price request from the home page.",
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
      setSendError(c.errSend);
    }
  };

  const card =
    "rounded-3xl bg-card p-5 text-foreground shadow-[0_24px_60px_-20px_rgba(4,20,50,0.6)] sm:p-7";

  if (status === "sent") {
    return (
      <div ref={doneRef} role="status" className={cn(card, "py-10 text-center")}>
        <CheckCircle2 className="mx-auto h-12 w-12 text-available" aria-hidden="true" />
        <h3 className="mt-3 text-3xl">{c.doneTitle}</h3>
        <p className="mx-auto mt-2 max-w-sm text-lg leading-relaxed text-muted-foreground">
          {c.doneBody}
        </p>
      </div>
    );
  }

  const box = (id: FieldId | "spa") =>
    cn(
      "mt-1 h-[3.25rem] w-full rounded-xl border-[1.5px] bg-background px-3.5 text-lg md:text-lg",
      id !== "spa" && errors[id] && "border-destructive",
    );
  const set = (id: keyof typeof form, value: string) => {
    setForm((f) => ({ ...f, [id]: value }));
    if (id !== "spa" && errors[id]) setErrors((x) => ({ ...x, [id]: undefined }));
  };
  const say = (id: FieldId) => ({
    "aria-invalid": errors[id] ? true : undefined,
    "aria-describedby": errors[id] ? `pr-${id}-error` : undefined,
  });
  const problem = (id: FieldId) =>
    errors[id] && (
      <p
        id={`pr-${id}-error`}
        role="alert"
        className="mt-1 text-[0.95rem] font-medium text-destructive"
      >
        {errors[id]}
      </p>
    );

  return (
    <form onSubmit={submit} noValidate className={cn(card, "relative")}>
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
      <div className="grid gap-x-4 gap-y-3.5 sm:grid-cols-2">
        <div>
          <Label htmlFor="pr-name" className="text-base">
            {c.name}
          </Label>
          <Input
            id="pr-name"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            autoComplete="name"
            maxLength={100}
            className={box("name")}
            {...say("name")}
          />
          {problem("name")}
        </div>
        <div>
          <Label htmlFor="pr-email" className="text-base">
            {c.email}
          </Label>
          <Input
            id="pr-email"
            type="email"
            inputMode="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            autoComplete="email"
            dir="ltr"
            maxLength={255}
            className={cn(box("email"), lang === "he" && "text-right")}
            {...say("email")}
          />
          {problem("email")}
        </div>
        <div className={lang === "he" ? "sm:col-span-2" : undefined}>
          <Label htmlFor="pr-spa" className="text-base">
            {c.spa}
          </Label>
          <Input
            id="pr-spa"
            value={form.spa}
            onChange={(e) => set("spa", e.target.value)}
            autoComplete="organization"
            maxLength={120}
            className={box("spa")}
          />
        </div>
        {lang !== "he" && (
          <div>
            <Label htmlFor="pr-country" className="text-base">
              {c.country}
            </Label>
            <select
              id="pr-country"
              value={form.country}
              onChange={(e) => set("country", e.target.value)}
              autoComplete="country"
              className={cn(
                box("country"),
                "border-input",
                errors.country && "border-destructive",
                !form.country && "text-muted-foreground",
              )}
              {...say("country")}
            >
              <option value="">{c.choose}</option>
              {COUNTRIES.map((x) => (
                <option key={x.code} value={x.code}>
                  {x.name}
                </option>
              ))}
            </select>
            {problem("country")}
          </div>
        )}
      </div>

      <div className="mt-3 rounded-xl bg-secondary/70">
        <button
          type="button"
          aria-expanded={more}
          aria-controls="pr-more"
          onClick={() => setMore((m) => !m)}
          className="flex min-h-12 w-full items-center justify-between gap-3 px-3.5 text-start text-base font-medium"
        >
          <span>
            {c.more}
            {wishes.length > 0 && <span className="ms-2 text-primary">({wishes.length})</span>}
          </span>
          <ChevronDown
            className={cn("h-5 w-5 shrink-0 transition-transform", more && "rotate-180")}
            aria-hidden="true"
          />
        </button>
        {more && (
          <div id="pr-more" role="group" aria-label={c.more} className="px-3.5 pb-3.5">
            <p className="text-[0.95rem] text-muted-foreground">{c.moreHint}</p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {WISH_IDS.map((id) => {
                const on = wishes.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(id)}
                    className={cn(
                      "min-h-11 rounded-full border-[1.5px] px-4 text-[0.95rem] transition-colors",
                      on
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-input bg-background hover:border-primary",
                    )}
                  >
                    {c.wishes[id]}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {c.extras.length > 0 && (
        <div role="group" aria-label={c.extrasTitle} className="mt-3 rounded-xl bg-secondary/70 p-3.5">
          <p className="text-base font-medium">{c.extrasTitle}</p>
          <p className="text-[0.95rem] text-muted-foreground">{c.extrasHint}</p>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {c.extras.map((name) => {
              const on = extras.includes(name);
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    setExtras((x) => (on ? x.filter((y) => y !== name) : [...x, name]))
                  }
                  className={cn(
                    "min-h-11 rounded-full border-[1.5px] px-4 text-[0.95rem] transition-colors",
                    on
                      ? "border-primary bg-primary text-primary-foreground"
                      : "border-input bg-background hover:border-primary",
                  )}
                >
                  {name}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {sendError && (
        <p role="alert" className="mt-3 text-base font-medium text-destructive">
          {sendError}
        </p>
      )}
      <Button
        type="submit"
        size="lg"
        disabled={status === "sending"}
        className="mt-4 h-14 w-full rounded-2xl text-lg font-semibold"
      >
        {status === "sending" ? (
          <>
            <Loader2 className="me-2 h-5 w-5 animate-spin" aria-hidden="true" /> {c.sending}
          </>
        ) : (
          c.send
        )}
      </Button>
      <p className="mt-2 text-center text-[0.95rem] leading-snug text-muted-foreground">
        {c.note}{" "}
        <Link to="/privacy" className="inline-block py-1 underline underline-offset-4">
          {c.privacy}
        </Link>
      </p>
    </form>
  );
}

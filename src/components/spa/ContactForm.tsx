import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useCopy } from "@/lib/funnel";
import { useT } from "@/lib/i18n";
import { store } from "@/lib/spa-store";

export function ContactForm({ simple = false }: { simple?: boolean }) {
  const t0 = useT();
  const fc = useCopy().contact;
  // The home page form speaks the language of its page. The demo spa form speaks the guest's.
  const t = (k: string) =>
    !simple
      ? t0(k)
      : ((
          {
            "form.name": fc.name,
            "form.email": fc.email,
            "form.message": fc.message,
            "form.send": fc.send,
            "form.sent": fc.sent,
            "form.errName": fc.errName,
            "form.errEmail": fc.errEmail,
            "form.errMessage": fc.errMessage,
          } as Record<string, string>
        )[k] ?? t0(k));
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  // Hidden field: real visitors never fill it in, bots usually do.
  const [trap, setTrap] = useState(false);

  const schema = z.object({
    name: z.string().trim().min(1, t("form.errName")).max(100),
    email: z.string().trim().email(t("form.errEmail")).max(255),
    phone: z.string().trim().max(40).optional().or(z.literal("")),
    message: z.string().trim().min(1, t("form.errMessage")).max(1000),
  });

  const submit = () => {
    const result = schema.safeParse(form);
    if (!result.success) {
      toast.error(result.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    setSubmitting(true);
    fetch("/api/contact", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        ...result.data,
        website: trap ? "1" : "",
        topic: simple ? "Home page" : undefined,
      }),
    })
      .then((res) => {
        if (!res.ok) throw new Error(String(res.status));
        if (!simple)
          store.addInboxMessage({
            name: result.data.name,
            email: result.data.email,
            phone: result.data.phone || undefined,
            message: result.data.message,
          });
        toast.success(t("form.sent"));
        setForm({ name: "", email: "", phone: "", message: "" });
      })
      .catch(() => toast.error(fc.failed))
      .finally(() => setSubmitting(false));
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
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
      <div>
        <Label
          htmlFor="cf-name"
          className="text-xs uppercase tracking-[0.2em] text-muted-foreground"
        >
          {t("form.name")}
        </Label>
        <Input
          id="cf-name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          maxLength={100}
          className="mt-1 h-11 rounded-none border-0 border-b border-border/70 bg-transparent px-0 focus-visible:border-[color:var(--gold)] focus-visible:ring-0"
        />
      </div>
      <div>
        <Label
          htmlFor="cf-email"
          className="text-xs uppercase tracking-[0.2em] text-muted-foreground"
        >
          {t("form.email")}
        </Label>
        <Input
          id="cf-email"
          dir="ltr"
          type="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          maxLength={255}
          className="mt-1 h-11 rounded-none border-0 border-b border-border/70 bg-transparent px-0 focus-visible:border-[color:var(--gold)] focus-visible:ring-0"
        />
      </div>
      <div className={simple ? "hidden" : "sm:col-span-2"}>
        <Label
          htmlFor="cf-phone"
          className="text-xs uppercase tracking-[0.2em] text-muted-foreground"
        >
          {t("form.phone")}
        </Label>
        <Input
          id="cf-phone"
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          maxLength={40}
          className="mt-1 h-11 rounded-none border-0 border-b border-border/70 bg-transparent px-0 focus-visible:border-[color:var(--gold)] focus-visible:ring-0"
        />
      </div>
      <div className="sm:col-span-2">
        <Label
          htmlFor="cf-msg"
          className="text-xs uppercase tracking-[0.2em] text-muted-foreground"
        >
          {t("form.message")}
        </Label>
        <Textarea
          id="cf-msg"
          rows={4}
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          maxLength={1000}
          className="mt-1 rounded-none border-0 border-b border-border/70 bg-transparent px-0 focus-visible:border-[color:var(--gold)] focus-visible:ring-0"
        />
      </div>
      <div className="sm:col-span-2">
        <Button
          onClick={submit}
          disabled={submitting}
          size="lg"
          className="rounded-full px-8 tracking-[0.15em] uppercase text-xs"
        >
          {t("form.send")}
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">
          {simple
            ? fc.note
            : "Demo: messages here aren't sent anywhere. To talk about a site like this, visit elevex.digital."}
        </p>
      </div>
    </div>
  );
}

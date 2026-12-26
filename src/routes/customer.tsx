import { useI18n } from "@/lib/i18n";
import { useDemoText } from "@/lib/use-demo-text";
import { FeatureGate } from "@/components/spa/FeatureGate";
import { money } from "@/lib/money";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { format } from "date-fns";
import {
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  Sparkles,
  User as UserIcon,
  X,
} from "lucide-react";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { PortalHint } from "@/components/spa/PortalHint";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  availableTherapistsAt,
  bookingSlots,
  bookingSortKey,
  currentUser,
  displayStatus,
  formatHour,
  formatRange,
  HOUR_SLOTS,
  isBookingCompleted,
  pickTherapist,
  slotsForTreatment,
  store,
  useSpaStore,
  type Booking,
  type BookingPayment,
  type User,
} from "@/lib/spa-store";
import { startOfToday } from "date-fns";
import { RescheduleDialog } from "@/components/spa/RescheduleDialog";
import { CheckoutDialog } from "@/components/spa/CheckoutDialog";
import { PayBadge } from "@/components/spa/PayBadge";
import { usePackage } from "@/lib/package-preview";

export const Route = createFileRoute("/customer")({
  head: () => ({
    meta: [
      { title: "Customer Portal · Aurelle Spa" },
      {
        name: "description",
        content: "Book your next treatment and manage upcoming appointments at Aurelle Spa.",
      },
      { property: "og:title", content: "Customer Portal · Aurelle Spa" },
      { property: "og:description", content: "Book treatments and manage appointments." },
    ],
  }),
  component: () => (
    <FeatureGate feature="bookings" title="Booking and customer portal">
      <CustomerPortal />
    </FeatureGate>
  ),
});

function CustomerPortal() {
  const user = useSpaStore(currentUser);
  if (!user || user.role !== "customer") return <AuthGate />;
  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--gold)]">
            Welcome back
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl">
            Hello, {user.full_name.split(" ")[0]}
          </h1>
        </div>
        <PortalHint role="customer" />
        <Tabs defaultValue="book">
          <TabsList className="mb-6 h-auto max-w-full justify-start overflow-x-auto">
            <TabsTrigger value="book">Book a treatment</TabsTrigger>
            <TabsTrigger value="dashboard">My appointments</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>
          <TabsContent value="book">
            <BookingWizard user={user} />
          </TabsContent>
          <TabsContent value="dashboard">
            <CustomerDashboard user={user} />
          </TabsContent>
          <TabsContent value="profile">
            <ProfileForm user={user} />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

function AuthGate() {
  const users = useSpaStore((s) => s.users);
  const [mode, setMode] = useState<"in" | "up">("in");
  const [form, setForm] = useState({ email: "", full_name: "", phone: "" });

  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader />
      <div className="mx-auto max-w-md px-6 py-16">
        <Card className="border-border/60 shadow-none">
          <CardHeader>
            <CardTitle className="font-serif text-3xl">
              {mode === "in" ? "Welcome back" : "Create account"}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {mode === "in" ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  Demo: pick any guest to book a treatment and manage appointments. No password
                  needed.
                </p>
                {users
                  .filter((u) => u.role === "customer")
                  .map((u) => (
                    <Button
                      key={u.id}
                      variant="outline"
                      className="w-full justify-start"
                      onClick={() => store.signIn(u.id)}
                    >
                      <UserIcon className="me-2 h-4 w-4 shrink-0" />
                      <span className="truncate">
                        {u.full_name} <span className="text-muted-foreground">· {u.email}</span>
                      </span>
                    </Button>
                  ))}
              </div>
            ) : (
              <div className="space-y-3">
                <div>
                  <Label htmlFor="name">Full name</Label>
                  <Input
                    id="name"
                    value={form.full_name}
                    onChange={(e) => setForm({ ...form, full_name: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone</Label>
                  <Input
                    id="phone"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  />
                </div>
                <Button
                  className="w-full"
                  onClick={() => {
                    const res = store.signUp({ ...form, role: "customer" });
                    if (!res.ok) return toast.error(res.reason);
                    toast.success("Account created");
                  }}
                >
                  Create account
                </Button>
              </div>
            )}
            <button
              className="text-xs text-muted-foreground underline"
              onClick={() => setMode(mode === "in" ? "up" : "in")}
            >
              {mode === "in" ? "Need an account? Sign up" : "Have an account? Sign in"}
            </button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function BookingWizard({ user }: { user: User }) {
  const state = useSpaStore((s) => s);
  const [step, setStep] = useState(1);
  const [treatmentId, setTreatmentId] = useState<string | null>(null);
  const [date, setDate] = useState<Date | undefined>();
  const [hour, setHour] = useState<number | null>(null);
  const [therapistId, setTherapistId] = useState<string | null>(null);
  const [payOpen, setPayOpen] = useState(false);
  const pkg = usePackage();

  const treatment = state.treatments.find((t) => t.id === treatmentId);
  const dateStr = date ? format(date, "yyyy-MM-dd") : null;

  const availabilityBySlot = useMemo(() => {
    if (!dateStr) return {} as Record<number, User[]>;
    const map: Record<number, User[]> = {};
    HOUR_SLOTS.forEach((h) => {
      map[h] = availableTherapistsAt(state, dateStr, h, treatment);
    });
    return map;
  }, [state, dateStr, treatment]);

  const therapistsForHour = hour != null ? (availabilityBySlot[hour] ?? []) : [];

  const confirm = (payment?: BookingPayment) => {
    if (!treatment || !dateStr || hour == null) return;
    const chosen = therapistId ?? pickTherapist(state, dateStr, hour, treatment)?.id;
    if (!chosen)
      return toast.error("No therapist is available at that time. Please choose another.");
    const res = store.createBooking({
      customer_id: user.id,
      therapist_id: chosen,
      treatment_id: treatment.id,
      date: dateStr,
      hour_slot: hour,
      payment,
    });
    if (!res.ok) return toast.error(res.reason);
    setPayOpen(false);
    toast.success(
      payment?.status === "paid" ? "Paid and booked. See you soon." : "Booking confirmed",
    );
    setStep(1);
    setTreatmentId(null);
    setDate(undefined);
    setHour(null);
    setTherapistId(null);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="min-w-0 border-border/60 shadow-none">
        <CardContent className="p-5 sm:p-8">
          <Stepper current={step} />
          <div className="mt-8">
            {step > 1 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="-ms-2 mb-4 min-h-11 gap-1.5 px-3 text-muted-foreground"
                onClick={() => setStep(step - 1)}
              >
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                Back
              </Button>
            )}
            {step === 1 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {state.treatments
                  .filter((t) => t.active)
                  .map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setTreatmentId(t.id);
                        setStep(2);
                      }}
                      className={cn(
                        "rounded-xl border p-5 text-start transition hover:border-primary hover:bg-secondary/60",
                        treatmentId === t.id
                          ? "border-primary bg-secondary/60"
                          : "border-border/60",
                      )}
                    >
                      <div className="font-serif text-xl">{t.title}</div>
                      <p className="mt-1 text-sm text-muted-foreground">{t.description}</p>
                      <div className="mt-3 flex items-center justify-between text-sm">
                        <span className="text-muted-foreground">
                          <Clock className="me-1 inline h-3.5 w-3.5" />
                          {t.duration_minutes} min
                        </span>
                        <span className="font-serif text-[color:var(--gold)]">
                          {money(t.price)}
                        </span>
                      </div>
                    </button>
                  ))}
              </div>
            )}
            {step === 2 && (
              <div>
                <h3 className="font-serif text-2xl">Choose a date</h3>
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(d) => {
                    // Tapping the chosen day again deselects it. Keep it and move on.
                    if (!d) return date ? setStep(3) : undefined;
                    setDate(d);
                    setHour(null);
                    setTherapistId(null);
                    setStep(3);
                  }}
                  disabled={{ before: startOfToday() }}
                  className={cn("mt-4 rounded-lg border pointer-events-auto")}
                />
              </div>
            )}
            {step === 3 && date && (
              <div>
                <h3 className="font-serif text-2xl">
                  Select time · {format(date, "EEEE, MMMM d")}
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Only times with an available therapist are enabled. Treatments start on the hour,
                  with a 10-minute break before the next guest.
                </p>
                {HOUR_SLOTS.every((h) => (availabilityBySlot[h] ?? []).length === 0) && (
                  <p className="mt-4 rounded-md border border-border/60 bg-secondary/40 p-3 text-sm">
                    No times are open on this date.{" "}
                    <button className="underline" onClick={() => setStep(2)}>
                      Choose another date
                    </button>
                    , or{" "}
                    <button
                      className="underline"
                      onClick={() => {
                        if (!treatment || !dateStr) return;
                        const res = store.joinWaitlist(user.id, treatment.id, dateStr);
                        if (res.ok)
                          toast.success("You are on the waitlist. It shows in your dashboard.");
                        else toast.error(res.reason);
                      }}
                    >
                      join the waitlist for this day
                    </button>
                    .
                  </p>
                )}
                <div className="mt-6 grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {HOUR_SLOTS.map((h) => {
                    const avail = (availabilityBySlot[h] ?? []).length > 0;
                    return (
                      <button
                        key={h}
                        disabled={!avail}
                        onClick={() => {
                          setHour(h);
                          setTherapistId(null);
                          setStep(4);
                        }}
                        className={cn(
                          "rounded-lg border px-3 py-3 text-sm transition",
                          hour === h
                            ? "border-primary bg-primary text-primary-foreground"
                            : avail
                              ? "border-available/40 bg-available-soft font-medium text-available-ink hover:border-available"
                              : "cursor-not-allowed border-unavailable/20 bg-unavailable-soft text-unavailable-ink/60 line-through",
                        )}
                      >
                        {formatHour(h)}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {step === 4 && hour != null && (
              <div>
                <h3 className="font-serif text-2xl">Choose your therapist</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Or leave it to us to assign the best fit.
                </p>
                <div className="mt-6 space-y-3">
                  <button
                    onClick={() => {
                      setTherapistId(null);
                      setStep(5);
                    }}
                    className={cn(
                      "w-full rounded-lg border p-4 text-start transition",
                      therapistId === null
                        ? "border-primary bg-secondary/60"
                        : "border-border/60 hover:border-primary",
                    )}
                  >
                    <div className="flex items-center gap-2 font-serif text-lg">
                      <Sparkles className="h-4 w-4 text-[color:var(--gold)]" /> Auto-assign a
                      therapist
                    </div>
                    <p className="text-sm text-muted-foreground">
                      We'll pair you with a specialist for this treatment who has the lightest
                      schedule.
                    </p>
                  </button>
                  {therapistsForHour.map((t) => (
                    <button
                      key={t.id}
                      onClick={() => {
                        setTherapistId(t.id);
                        setStep(5);
                      }}
                      className={cn(
                        "w-full rounded-lg border p-4 text-start transition",
                        therapistId === t.id
                          ? "border-primary bg-secondary/60"
                          : "border-border/60 hover:border-primary",
                      )}
                    >
                      <div className="font-serif text-lg">{t.full_name}</div>
                      <p className="text-sm text-muted-foreground">{t.bio}</p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {(t.specialties ?? []).map((s) => (
                          <Badge key={s} variant="secondary">
                            {s}
                          </Badge>
                        ))}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
            {step === 5 && (
              <div className="rounded-xl border border-border/60 bg-secondary/40 p-6">
                <div className="flex items-center gap-2 text-[color:var(--gold)]">
                  <CheckCircle2 className="h-5 w-5" />{" "}
                  <span className="text-xs uppercase tracking-[0.2em]">Confirm & book</span>
                </div>
                <h3 className="mt-2 font-serif text-3xl">Ready when you are.</h3>
                <dl className="mt-6 space-y-2 text-sm">
                  <Row k="Treatment" v={treatment?.title ?? ""} />
                  <Row k="Date" v={date ? format(date, "EEEE, MMMM d, yyyy") : ""} />
                  <Row
                    k="Time"
                    v={
                      hour != null && treatment
                        ? formatRange(
                            hour,
                            slotsForTreatment(treatment),
                            treatment.duration_minutes,
                          )
                        : ""
                    }
                  />
                  <Row
                    k="Therapist"
                    v={
                      therapistId
                        ? (state.users.find((u) => u.id === therapistId)?.full_name ?? "")
                        : "Auto-assign"
                    }
                  />
                  <Row k="Total" v={money(treatment?.price ?? 0)} />
                </dl>
                <div className="mt-6 flex flex-wrap gap-2">
                  {pkg.features.payments ? (
                    <>
                      <Button className="rounded-full" onClick={() => setPayOpen(true)}>
                        Pay now · {money(treatment?.price ?? 0)}
                      </Button>
                      <Button
                        variant="outline"
                        className="rounded-full"
                        onClick={() =>
                          confirm({
                            method: "spa",
                            status: "unpaid",
                            amount: treatment?.price ?? 0,
                          })
                        }
                      >
                        Pay at the spa
                      </Button>
                    </>
                  ) : (
                    <Button className="rounded-full" onClick={() => confirm()}>
                      Confirm booking
                    </Button>
                  )}
                  <Button variant="ghost" onClick={() => setStep(1)}>
                    Start over
                  </Button>
                </div>
                <CheckoutDialog
                  open={payOpen}
                  onOpenChange={setPayOpen}
                  amount={treatment?.price ?? 0}
                  title={`${treatment?.title ?? ""}, ${date ? format(date, "MMM d") : ""}`}
                  onPaid={(p) => confirm(p)}
                />
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      <Card className="h-fit border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">Your selection</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <Summary label="Treatment" value={treatment?.title ?? "—"} />
          <Summary label="Date" value={date ? format(date, "PPP") : "—"} />
          <Summary
            label="Time"
            value={
              hour != null && treatment
                ? formatRange(hour, slotsForTreatment(treatment), treatment.duration_minutes)
                : "—"
            }
          />
          <Summary
            label="Therapist"
            value={
              therapistId
                ? (state.users.find((u) => u.id === therapistId)?.full_name ?? "—")
                : hour != null
                  ? "Auto-assign"
                  : "—"
            }
          />
          <div className="mt-4 border-t border-border/60 pt-4 font-serif text-2xl text-[color:var(--gold)]">
            {treatment ? money(treatment.price) : "—"}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="flex justify-between border-b border-border/40 pb-2">
      <dt className="text-muted-foreground">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}
function Summary({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}

function Stepper({ current }: { current: number }) {
  const steps = ["Treatment", "Date", "Time", "Therapist", "Confirm"];
  return (
    <div className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
      {steps.map((s, i) => (
        <div key={s} className="flex shrink-0 items-center gap-2">
          <div
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full text-xs",
              i + 1 <= current
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground",
            )}
          >
            {i + 1}
          </div>
          <span
            className={cn(
              "text-sm",
              i + 1 === current ? "font-medium text-foreground" : "text-muted-foreground",
            )}
          >
            {s}
          </span>
          {i < steps.length - 1 && <div className="h-px w-8 bg-border" />}
        </div>
      ))}
    </div>
  );
}

function CustomerDashboard({ user }: { user: User }) {
  const state = useSpaStore((s) => s);
  const mine = state.bookings
    .filter((b) => b.customer_id === user.id)
    .sort((a, b) => bookingSortKey(a).localeCompare(bookingSortKey(b)));
  const upcoming = mine.filter((b) => b.status === "confirmed" && !isBookingCompleted(state, b));
  const past = mine.filter((b) => !upcoming.includes(b)).reverse();
  const myWaitlist = state.waitlist.filter((w) => w.customer_id === user.id);

  return (
    <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
      <Card className="border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">Upcoming</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {upcoming.length === 0 && (
            <p className="text-sm text-muted-foreground">Nothing on the books yet.</p>
          )}
          {upcoming.map((b) => (
            <BookingRow
              key={b.id}
              b={b}
              canMove
              onCancel={() => {
                store.cancelBooking(b.id);
                toast.success("Booking cancelled");
              }}
            />
          ))}
        </CardContent>
      </Card>
      {myWaitlist.length > 0 && (
        <Card className="border-border/60 shadow-none lg:col-span-2">
          <CardHeader>
            <CardTitle className="font-serif text-2xl">Waitlist</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {myWaitlist.map((w) => (
              <div
                key={w.id}
                className="flex items-center justify-between rounded-lg border border-border/60 p-4"
              >
                <div>
                  <div className="font-serif text-lg">
                    {state.treatments.find((t) => t.id === w.treatment_id)?.title}
                  </div>
                  <div className="text-xs text-muted-foreground">{w.date}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={w.status === "opened" ? "default" : "outline"}>
                    {w.status === "opened" ? "A time opened up" : "Waiting"}
                  </Badge>
                  <Button size="sm" variant="ghost" onClick={() => store.leaveWaitlist(w.id)}>
                    Remove
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
      <Card className="border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">History</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {past.length === 0 && <p className="text-sm text-muted-foreground">No history yet.</p>}
          {past.map((b) => (
            <BookingRow key={b.id} b={b} />
          ))}
        </CardContent>
      </Card>
    </div>
  );
}

function BookingRow({
  b,
  onCancel,
  canMove,
}: {
  b: Booking;
  onCancel?: () => void;
  canMove?: boolean;
}) {
  const state = useSpaStore((s) => s);
  const [moving, setMoving] = useState(false);
  const t = state.treatments.find((x) => x.id === b.treatment_id);
  const th = state.users.find((x) => x.id === b.therapist_id);
  return (
    <div className="flex flex-col gap-3 rounded-lg border border-border/60 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <div className="font-serif text-lg">{t?.title}</div>
        <div className="text-xs text-muted-foreground">
          <CalendarDays className="me-1 inline h-3 w-3" />
          {b.date} · {formatRange(b.hour_slot, bookingSlots(state, b))} · with {th?.full_name}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Badge
          variant={
            displayStatus(state, b) === "confirmed"
              ? "default"
              : displayStatus(state, b) === "completed"
                ? "secondary"
                : "outline"
          }
        >
          {displayStatus(state, b)}
        </Badge>
        {b.payment && <PayBadge payment={b.payment} />}
        {canMove && (
          <Button size="sm" variant="ghost" onClick={() => setMoving(true)}>
            Change time
          </Button>
        )}
        {canMove && <RescheduleDialog booking={b} open={moving} onOpenChange={setMoving} />}
        {onCancel && (
          <Button size="sm" variant="ghost" onClick={onCancel}>
            <X className="me-1 h-3 w-3" />
            Cancel
          </Button>
        )}
      </div>
    </div>
  );
}

/** Remounts when the guest switches language, so the sample text in the fields follows. */
function ProfileForm({ user }: { user: User }) {
  const { locale } = useI18n();
  return <ProfileFormInner key={locale} user={user} />;
}

function ProfileFormInner({ user }: { user: User }) {
  const { show, keep } = useDemoText();
  const [form, setForm] = useState({
    full_name: show(user.full_name),
    email: user.email,
    phone: user.phone,
  });
  return (
    <Card className="max-w-xl border-border/60 shadow-none">
      <CardHeader>
        <CardTitle className="font-serif text-2xl">Your profile</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div>
          <Label>Full name</Label>
          <Input
            value={form.full_name}
            onChange={(e) => setForm({ ...form, full_name: e.target.value })}
          />
        </div>
        <div>
          <Label>Email</Label>
          <Input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </div>
        <div>
          <Label>Phone</Label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
        </div>
        <Button
          onClick={() => {
            const res = store.updateUser(user.id, {
              ...form,
              full_name: keep(user.full_name, form.full_name),
            });
            if (!res.ok) return toast.error(res.reason);
            toast.success("Profile updated");
          }}
        >
          Save
        </Button>
      </CardContent>
    </Card>
  );
}

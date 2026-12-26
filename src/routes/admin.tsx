import { FeatureGate } from "@/components/spa/FeatureGate";
import { demoCurrency, money } from "@/lib/money";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { addDays, format, startOfWeek } from "date-fns";
import {
  Activity,
  CalendarRange,
  CheckCircle2,
  DollarSign,
  Lock,
  Plus,
  Trash2,
  Users,
  XCircle,
} from "lucide-react";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { PortalHint } from "@/components/spa/PortalHint";
import { InboxPanel, SettingsPanel, WaitlistCard } from "@/components/spa/AdminOps";
import { BookingToolPanel } from "@/components/spa/BookingToolPanel";
import { LocationsPanel } from "@/components/spa/LocationsPanel";
import { PayBadge } from "@/components/spa/PayBadge";
import { usePackage } from "@/lib/package-preview";
import { RescheduleDialog } from "@/components/spa/RescheduleDialog";
import { SubmissionBoard } from "@/components/spa/SubmissionBoard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { parseISODate, todayISO } from "@/lib/dates";
import { useI18n, type Locale } from "@/lib/i18n";

/** "Mon, 21 Dec" in the visitor's language instead of 2026-12-21. */
function friendlyDate(iso: string, locale: Locale) {
  try {
    return new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" }).format(parseISODate(iso));
  } catch {
    return iso;
  }
}
import {
  availableTherapistsAt,
  bookingMinutes,
  bookingSlots,
  bookingSortKey,
  currentUser,
  displayStatus,
  formatHour,
  formatRange,
  payoutOf,
  HOUR_SLOTS,
  isBookingCompleted,
  priceOf,
  store,
  useSpaStore,
  weeklyStats,
  type Booking,
} from "@/lib/spa-store";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin · Aurelle Spa" },
      {
        name: "description",
        content: "Manage bookings, therapists and treatments at Aurelle Spa.",
      },
      { property: "og:title", content: "Admin · Aurelle Spa" },
      {
        property: "og:description",
        content: "Master calendar, therapist approvals and treatment CRUD.",
      },
    ],
  }),
  component: () => (
    <FeatureGate feature="staffScheduling" title="Manager dashboard">
      <AdminPortal />
    </FeatureGate>
  ),
});

function AdminPortal() {
  const user = useSpaStore(currentUser);
  const admins = useSpaStore((s) => s.users.filter((u) => u.role === "admin"));
  const unread = useSpaStore((s) => s.inbox.filter((m) => !m.read).length);
  const f = usePackage().features;
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-secondary/30">
        <SiteHeader />
        <div className="mx-auto max-w-md px-6 py-16">
          <Card className="border-border/60 shadow-none">
            <CardHeader>
              <CardTitle className="font-serif text-3xl">Admin sign in</CardTitle>
              <p className="text-sm text-muted-foreground">
                Demo: sign in as the owner to see every booking, therapist and treatment. No
                password needed.
              </p>
            </CardHeader>
            <CardContent className="space-y-2">
              {admins.map((u) => (
                <Button
                  key={u.id}
                  variant="outline"
                  className="w-full justify-start"
                  onClick={() => store.signIn(u.id)}
                >
                  {u.full_name} · {u.email}
                </Button>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader />
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--gold)]">
            Management
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl">Operations dashboard</h1>
        </div>
        <PortalHint role="admin" />
        <Tabs defaultValue={f.bookings ? "overview" : "submissions"}>
          <TabsList className="mb-6 h-auto max-w-full justify-start overflow-x-auto">
            {f.bookings && <TabsTrigger value="overview">Overview</TabsTrigger>}
            {f.bookings && <TabsTrigger value="calendar">Master calendar</TabsTrigger>}
            {f.bookings && <TabsTrigger value="book">New booking</TabsTrigger>}
            <TabsTrigger value="therapists">Therapists</TabsTrigger>
            {f.publicSite && (
              <TabsTrigger value="inbox">Inbox{unread > 0 ? ` (${unread})` : ""}</TabsTrigger>
            )}
            <TabsTrigger value="submissions">Submissions</TabsTrigger>
            <span
              aria-hidden="true"
              className="mx-1 h-5 w-px shrink-0 self-center bg-border"
            />
            {f.bookingToolConnection && <TabsTrigger value="connect">Booking tool</TabsTrigger>}
            {f.advancedOperations && <TabsTrigger value="locations">Locations</TabsTrigger>}
            <TabsTrigger value="locks">Availability locks</TabsTrigger>
            <TabsTrigger value="treatments">Treatments</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>
          <TabsContent value="overview">
            <Overview />
          </TabsContent>
          <TabsContent value="connect">
            <BookingToolPanel />
          </TabsContent>
          <TabsContent value="submissions">
            <SubmissionBoard />
          </TabsContent>
          <TabsContent value="calendar">
            <MasterCalendar />
          </TabsContent>
          <TabsContent value="book">
            <NewBooking />
          </TabsContent>
          <TabsContent value="locations">
            <LocationsPanel />
          </TabsContent>
          <TabsContent value="therapists">
            <TherapistManagement />
          </TabsContent>
          <TabsContent value="locks">
            <LocksManagement />
          </TabsContent>
          <TabsContent value="inbox">
            <InboxPanel />
          </TabsContent>
          <TabsContent value="settings">
            <SettingsPanel />
          </TabsContent>
          <TabsContent value="treatments">
            <TreatmentManagement />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

function Overview() {
  const state = useSpaStore((s) => s);
  const stats = weeklyStats(state);
  const active = state.bookings.filter((b) => b.status !== "cancelled");
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      <Kpi
        title="Today's bookings"
        value={String(stats.todayCount)}
        icon={<CalendarRange className="h-4 w-4" />}
      />
      <Kpi
        title="Bookings · this week"
        value={String(stats.weekCount)}
        icon={<Activity className="h-4 w-4" />}
      />
      <Kpi
        title="Revenue · completed"
        value={money(stats.completedRevenue.toLocaleString())}
        icon={<DollarSign className="h-4 w-4" />}
      />
      <Kpi
        title="Fill rate · this week"
        value={`${stats.fillRate}%`}
        icon={<Users className="h-4 w-4" />}
        hint={`${stats.bookedHours} of ${stats.offeredHours} hours therapists opened`}
      />
      <Card className="border-border/60 shadow-none md:col-span-2 lg:col-span-4">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">Next bookings</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {active
            .filter((b) => !isBookingCompleted(state, b))
            .sort((a, b) => bookingSortKey(a).localeCompare(bookingSortKey(b)))
            .slice(0, 6)
            .map((b) => (
              <NextBookingRow key={b.id} b={b} />
            ))}
          {active.every((b) => isBookingCompleted(state, b)) && (
            <p className="text-sm text-muted-foreground">No upcoming bookings.</p>
          )}
        </CardContent>
      </Card>
      <WaitlistCard />
    </div>
  );
}

function NextBookingRow({ b }: { b: Booking }) {
  const state = useSpaStore((s) => s);
  const { locale } = useI18n();
  const [moving, setMoving] = useState(false);
  const t = state.treatments.find((x) => x.id === b.treatment_id);
  const c = state.users.find((x) => x.id === b.customer_id);
  const th = state.users.find((x) => x.id === b.therapist_id);
  const room = state.rooms.find((r) => r.id === b.room_id);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 p-3 text-sm">
      <div className="font-medium">{t?.title}</div>
      <div className="text-muted-foreground">
        {c?.full_name} · {th?.full_name}
        {room ? ` · ${room.name}` : ""}
      </div>
      <div className="text-muted-foreground">
        {friendlyDate(b.date, locale)} · {formatRange(b.hour_slot, bookingSlots(state, b), bookingMinutes(state, b))}
      </div>
      <div className="flex items-center gap-2">
        {b.source === "phone" && <Badge variant="outline">Phone</Badge>}
        {b.payment && <PayBadge payment={b.payment} />}
        <Badge variant="secondary">{displayStatus(state, b)}</Badge>
        <Button size="sm" variant="ghost" onClick={() => setMoving(true)}>
          Move
        </Button>
        <RescheduleDialog booking={b} open={moving} onOpenChange={setMoving} />
      </div>
    </div>
  );
}

function Kpi({
  title,
  value,
  icon,
  hint,
}: {
  title: string;
  value: string;
  icon: React.ReactNode;
  hint?: string;
}) {
  return (
    <Card className="border-border/60 shadow-none">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          {icon}
          {title}
        </div>
        <div className="mt-2 font-serif text-3xl text-[color:var(--gold)] sm:text-4xl">{value}</div>
        {hint && <div className="mt-1 text-xs text-muted-foreground">{hint}</div>}
      </CardContent>
    </Card>
  );
}

function MasterCalendar() {
  const state = useSpaStore((s) => s);
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );
  const therapists = state.users.filter((u) => u.role === "therapist" && u.approved);

  return (
    <Card className="border-border/60 shadow-none">
      <CardHeader className="flex flex-row flex-wrap items-center justify-between gap-3 space-y-0">
        <CardTitle className="font-serif text-2xl">Master booking calendar</CardTitle>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setWeekStart(addDays(weekStart, -7))}>
            ‹ Prev
          </Button>
          <div className="whitespace-nowrap text-sm text-muted-foreground">
            {format(weekStart, "MMM d")} – {format(addDays(weekStart, 6), "MMM d")}
          </div>
          <Button variant="outline" size="sm" onClick={() => setWeekStart(addDays(weekStart, 7))}>
            Next ›
          </Button>
        </div>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full min-w-[900px] border-separate border-spacing-1">
          <thead>
            <tr>
              <th></th>
              {days.map((d) => (
                <th key={d.toISOString()} className="text-center text-xs font-medium">
                  <div>{format(d, "EEE")}</div>
                  <div className="text-muted-foreground">{format(d, "MMM d")}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {HOUR_SLOTS.map((h) => (
              <tr key={h}>
                <td className="pe-2 text-end text-xs text-muted-foreground">{formatHour(h)}</td>
                {days.map((d) => {
                  const ds = format(d, "yyyy-MM-dd");
                  const cellBookings = state.bookings.filter(
                    (b) =>
                      b.date === ds &&
                      b.status !== "cancelled" &&
                      h >= b.hour_slot &&
                      h < b.hour_slot + bookingSlots(state, b),
                  );
                  const avail = availableTherapistsAt(state, ds, h);
                  return (
                    <td key={ds} className="align-top">
                      <div
                        className={cn(
                          "min-h-[64px] rounded-md border p-1.5 text-xs",
                          cellBookings.length > 0
                            ? "border-primary/40 bg-primary/5"
                            : avail.length > 0
                              ? "border-available/40 bg-available-soft"
                              : "border-unavailable/20 bg-unavailable-soft text-muted-foreground",
                        )}
                      >
                        {cellBookings.map((b) => {
                          const t = state.treatments.find((x) => x.id === b.treatment_id);
                          const c = state.users.find((x) => x.id === b.customer_id);
                          const th = state.users.find((x) => x.id === b.therapist_id);
                          if (h !== b.hour_slot) {
                            return (
                              <div
                                key={b.id}
                                className="mb-1 rounded bg-primary/5 p-1 text-[10px] text-muted-foreground"
                              >
                                <div className="truncate">{c?.full_name} (continues)</div>
                                <div className="truncate">
                                  {t?.title} · {th?.full_name}
                                </div>
                              </div>
                            );
                          }
                          const options = therapists.filter(
                            (tt) =>
                              tt.id === b.therapist_id ||
                              availableTherapistsAt(state, b.date, b.hour_slot, t, b.id).some(
                                (a) => a.id === tt.id,
                              ),
                          );
                          return (
                            <div key={b.id} className="mb-1 rounded bg-primary/10 p-1">
                              <div className="truncate font-medium">{c?.full_name}</div>
                              <div className="truncate text-[10px] text-muted-foreground">
                                {t?.title} ·{" "}
                                {formatRange(
                                  b.hour_slot,
                                  bookingSlots(state, b),
                                  bookingMinutes(state, b),
                                )}
                                {state.rooms.find((r) => r.id === b.room_id)
                                  ? ` · ${state.rooms.find((r) => r.id === b.room_id)?.name}`
                                  : ""}
                              </div>
                              <div className="mt-1 flex items-center justify-between">
                                <Select
                                  value={b.therapist_id}
                                  onValueChange={(v) => {
                                    const res = store.reassignBooking(b.id, v);
                                    if (res.ok) toast.success("Reassigned");
                                    else toast.error(res.reason);
                                  }}
                                >
                                  <SelectTrigger className="h-6 text-[10px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {options.map((tt) => (
                                      <SelectItem key={tt.id} value={tt.id}>
                                        {tt.full_name}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <button
                                  className="ms-1 text-muted-foreground hover:text-destructive"
                                  onClick={() => {
                                    store.cancelBooking(b.id);
                                    toast.success("Cancelled");
                                  }}
                                  aria-label="Cancel"
                                >
                                  <XCircle className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          );
                        })}
                        {cellBookings.length === 0 && (
                          <div className="text-[10px]">
                            {avail.length > 0 ? `${avail.length} avail.` : "—"}
                          </div>
                        )}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
}

function TherapistManagement() {
  const state = useSpaStore((s) => s);
  const therapists = state.users.filter((u) => u.role === "therapist");
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    bio: "",
    specialties: "",
  });
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card className="border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">Freelance therapists</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {therapists.map((t) => {
            const submitted = state.availability.filter((a) => a.therapist_id === t.id).length;
            const completed = state.bookings.filter(
              (b) => b.therapist_id === t.id && isBookingCompleted(state, b),
            );
            const payout = completed.reduce((sum, b) => sum + payoutOf(state, b), 0);
            return (
              <div
                key={t.id}
                className="flex flex-col gap-3 rounded-lg border border-border/60 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <div className="font-serif text-lg">{t.full_name}</div>
                  <div className="text-xs text-muted-foreground">
                    {t.email} · {(t.specialties ?? []).join(", ") || "No specialties set"}
                  </div>
                  <div className="mt-1 text-xs text-muted-foreground">
                    Availability slots submitted: {submitted} · Completed: {completed.length} · Est.
                    payout: {money(payout.toFixed(0))}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Badge variant={t.approved ? "default" : "outline"}>
                    {t.approved ? "Approved" : "Pending"}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">Active</span>
                    <Switch
                      checked={!!t.approved}
                      onCheckedChange={(v) => {
                        store.approveTherapist(t.id, v);
                        toast.success(v ? "Therapist approved" : "Therapist deactivated");
                      }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </Card>
      <Card className="h-fit border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-xl">Add therapist</CardTitle>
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
            <Input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <Label>Phone</Label>
            <Input
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
            />
          </div>
          <div>
            <Label>Bio</Label>
            <Textarea
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
            />
          </div>
          <div>
            <Label>Specialties (comma separated)</Label>
            <Input
              value={form.specialties}
              onChange={(e) => setForm({ ...form, specialties: e.target.value })}
            />
          </div>
          <Button
            className="w-full"
            onClick={() => {
              const res = store.addUser({
                full_name: form.full_name,
                email: form.email,
                phone: form.phone,
                role: "therapist",
                bio: form.bio,
                specialties: form.specialties
                  .split(",")
                  .map((s) => s.trim())
                  .filter(Boolean),
                approved: true,
              });
              if (!res.ok) return toast.error(res.reason);
              setForm({ full_name: "", email: "", phone: "", bio: "", specialties: "" });
              toast.success("Therapist added");
            }}
          >
            <Plus className="me-2 h-4 w-4" /> Add therapist
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function NewBooking() {
  const state = useSpaStore((s) => s);
  const customers = state.users.filter((u) => u.role === "customer");
  const activeTreatments = state.treatments.filter((t) => t.active);
  const [customerId, setCustomerId] = useState("");
  const [newCustomer, setNewCustomer] = useState(false);
  const [walkIn, setWalkIn] = useState({ full_name: "", phone: "", email: "" });
  const [treatmentId, setTreatmentId] = useState("");
  const [date, setDate] = useState(todayISO());
  const [hour, setHour] = useState<number | null>(null);
  const [therapistId, setTherapistId] = useState("");

  const treatment = state.treatments.find((t) => t.id === treatmentId);
  const available =
    hour != null && treatment ? availableTherapistsAt(state, date, hour, treatment) : [];

  return (
    <Card className="border-border/60 shadow-none">
      <CardHeader>
        <CardTitle className="font-serif text-2xl">Book on behalf of a customer</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>Customer</Label>
            <button
              className="text-xs underline"
              onClick={() => {
                setNewCustomer(!newCustomer);
                setCustomerId("");
              }}
            >
              {newCustomer ? "Choose an existing customer" : "New customer (phone or walk-in)"}
            </button>
          </div>
          {newCustomer ? (
            <div className="grid gap-2">
              <Input
                placeholder="Full name"
                value={walkIn.full_name}
                onChange={(e) => setWalkIn({ ...walkIn, full_name: e.target.value })}
              />
              <Input
                placeholder="Phone"
                value={walkIn.phone}
                onChange={(e) => setWalkIn({ ...walkIn, phone: e.target.value })}
              />
              <Input
                placeholder="Email (optional)"
                value={walkIn.email}
                onChange={(e) => setWalkIn({ ...walkIn, email: e.target.value })}
              />
            </div>
          ) : (
            <Select value={customerId} onValueChange={setCustomerId}>
              <SelectTrigger>
                <SelectValue placeholder="Select customer" />
              </SelectTrigger>
              <SelectContent>
                {customers.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.full_name} · {c.email || c.phone}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div>
          <Label>Treatment</Label>
          <Select
            value={treatmentId}
            onValueChange={(v) => {
              setTreatmentId(v);
              setHour(null);
              setTherapistId("");
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select treatment" />
            </SelectTrigger>
            <SelectContent>
              {activeTreatments.map((t) => (
                <SelectItem key={t.id} value={t.id}>
                  {t.title} · ${t.price}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Date</Label>
          <Input
            type="date"
            value={date}
            min={todayISO()}
            onChange={(e) => {
              setDate(e.target.value);
              setHour(null);
              setTherapistId("");
            }}
          />
        </div>
        <div>
          <Label>Hour</Label>
          <Select
            value={hour?.toString() ?? ""}
            onValueChange={(v) => {
              setHour(Number(v));
              setTherapistId("");
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select time" />
            </SelectTrigger>
            <SelectContent>
              {HOUR_SLOTS.map((h) => (
                <SelectItem
                  key={h}
                  value={String(h)}
                  disabled={
                    !treatment || availableTherapistsAt(state, date, h, treatment).length === 0
                  }
                >
                  {formatHour(h)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="md:col-span-2">
          <Label>Therapist</Label>
          {hour == null ? (
            <div className="text-xs text-muted-foreground">
              Pick a treatment, date and time first. Only times a qualified therapist has opened are
              enabled.
            </div>
          ) : available.length === 0 ? (
            <div className="text-xs text-destructive">No therapists available at this slot.</div>
          ) : (
            <Select value={therapistId} onValueChange={setTherapistId}>
              <SelectTrigger>
                <SelectValue placeholder="Select therapist" />
              </SelectTrigger>
              <SelectContent>
                {available.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.full_name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>
        <div className="md:col-span-2">
          <Button
            className="w-full"
            onClick={() => {
              if ((!customerId && !newCustomer) || !treatmentId || hour == null || !therapistId) {
                return toast.error("Fill in all fields");
              }
              let who = customerId;
              if (newCustomer) {
                const made = store.addWalkInCustomer(walkIn);
                if (!made.ok) return toast.error(made.reason);
                who = made.user.id;
                // If the booking below is refused, keep this customer so a retry does not duplicate them.
                setNewCustomer(false);
                setCustomerId(who);
              }
              const res = store.createBooking({
                source: "phone",
                customer_id: who,
                therapist_id: therapistId,
                treatment_id: treatmentId,
                date,
                hour_slot: hour,
              });
              if (!res.ok) return toast.error(res.reason);
              toast.success("Booking created");
              setNewCustomer(false);
              setWalkIn({ full_name: "", phone: "", email: "" });
              setCustomerId("");
              setTreatmentId("");
              setHour(null);
              setTherapistId("");
            }}
          >
            <Plus className="me-2 h-4 w-4" /> Create booking
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function TreatmentManagement() {
  const treatments = useSpaStore((s) => s.treatments);
  const [form, setForm] = useState({
    title: "",
    description: "",
    duration_minutes: 50,
    price: 100,
  });
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card className="border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">All treatments</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {treatments.map((t) => (
            <div
              key={t.id}
              className="flex flex-col gap-2 rounded-lg border border-border/60 p-4 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <div className="font-serif text-lg">{t.title}</div>
                  {!t.active && <Badge variant="outline">Disabled</Badge>}
                </div>
                <div className="text-xs text-muted-foreground">{t.description}</div>
              </div>
              <div className="flex items-center gap-3">
                <Input
                  type="number"
                  value={t.price}
                  onChange={(e) => store.updateTreatment(t.id, { price: Number(e.target.value) })}
                  className="w-24"
                />
                <Switch
                  checked={t.active}
                  onCheckedChange={(v) => store.updateTreatment(t.id, { active: v })}
                />
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
      <Card className="h-fit border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-xl">Add treatment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Title</Label>
            <Input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div>
            <Label>Description</Label>
            <Textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label>Minutes</Label>
              <Input
                type="number"
                value={form.duration_minutes}
                onChange={(e) => setForm({ ...form, duration_minutes: Number(e.target.value) })}
              />
            </div>
            <div>
              <Label>{demoCurrency() === "ILS" ? "Price (₪)" : "Price ($)"}</Label>
              <Input
                type="number"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
              />
            </div>
          </div>
          <Button
            className="w-full"
            onClick={() => {
              if (!form.title) return toast.error("Title required");
              store.addTreatment({ ...form, active: true });
              setForm({ title: "", description: "", duration_minutes: 50, price: 100 });
              toast.success("Treatment added");
            }}
          >
            <Plus className="me-2 h-4 w-4" /> Add
          </Button>
          <div className="pt-2 text-xs text-muted-foreground">
            <CheckCircle2 className="me-1 inline h-3 w-3" /> Changes save instantly
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function LocksManagement() {
  const locks = useSpaStore((s) => s.locks);
  const [form, setForm] = useState({ start_date: "", end_date: "", reason: "" });
  const today = todayISO();
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <Card className="border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-2xl">Locked periods</CardTitle>
          <p className="text-xs text-muted-foreground">
            Therapists cannot edit their availability for any date inside a locked period.
          </p>
        </CardHeader>
        <CardContent className="space-y-3">
          {locks.length === 0 && (
            <div className="rounded-lg border border-dashed border-border/60 p-6 text-center text-sm text-muted-foreground">
              No periods are locked. Add one to freeze the roster for a specific window.
            </div>
          )}
          {locks
            .slice()
            .sort((a, b) => a.start_date.localeCompare(b.start_date))
            .map((l) => {
              const active = today >= l.start_date && today <= l.end_date;
              return (
                <div
                  key={l.id}
                  className="flex items-center justify-between rounded-lg border border-border/60 p-4"
                >
                  <div>
                    <div className="flex items-center gap-2 font-serif text-lg">
                      <Lock className="h-4 w-4 text-[color:var(--gold)]" />
                      {l.start_date} → {l.end_date}
                      {active && (
                        <Badge
                          variant="default"
                          className="bg-primary text-primary-foreground"
                        >
                          Active
                        </Badge>
                      )}
                    </div>
                    {l.reason && (
                      <div className="mt-1 text-xs text-muted-foreground">{l.reason}</div>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      store.removeLock(l.id);
                      toast.success("Lock removed");
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              );
            })}
        </CardContent>
      </Card>
      <Card className="h-fit border-border/60 shadow-none">
        <CardHeader>
          <CardTitle className="font-serif text-xl">Lock a period</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <Label>Start date</Label>
            <Input
              type="date"
              value={form.start_date}
              onChange={(e) => setForm({ ...form, start_date: e.target.value })}
            />
          </div>
          <div>
            <Label>End date</Label>
            <Input
              type="date"
              value={form.end_date}
              onChange={(e) => setForm({ ...form, end_date: e.target.value })}
            />
          </div>
          <div>
            <Label>Reason (optional)</Label>
            <Textarea
              rows={2}
              value={form.reason}
              onChange={(e) => setForm({ ...form, reason: e.target.value })}
              placeholder="e.g. Renovation week"
            />
          </div>
          <Button
            className="w-full"
            onClick={() => {
              if (!form.start_date || !form.end_date)
                return toast.error("Choose start and end dates");
              if (form.end_date < form.start_date)
                return toast.error("End date must be after start");
              store.addLock(form.start_date, form.end_date, form.reason || undefined);
              setForm({ start_date: "", end_date: "", reason: "" });
              toast.success("Period locked");
            }}
          >
            <Lock className="me-2 h-4 w-4" /> Lock period
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

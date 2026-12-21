import { useDemoText } from "@/lib/use-demo-text";
import { useI18n } from "@/lib/i18n";
import { FeatureGate } from "@/components/spa/FeatureGate";
import { money } from "@/lib/money";
import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { addDays, format, startOfWeek } from "date-fns";
import { addDaysISO, parseISODate, todayISO, weekStartISO } from "@/lib/dates";
import { CalendarDays, DollarSign, Sparkles } from "lucide-react";
import { SiteHeader } from "@/components/spa/SiteHeader";
import { PortalHint } from "@/components/spa/PortalHint";
import { TimeOffCard } from "@/components/spa/TimeOffCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import {
  bookingMinutes,
  bookingSlots,
  bookingSortKey,
  currentUser,
  displayStatus,
  formatHour,
  formatRange,
  HOUR_SLOTS,
  hasConfirmedWeek,
  isBookingCompleted,
  isDateLocked,
  isOnTimeOff,
  payoutOf,
  store,
  useSpaStore,
  type User,
} from "@/lib/spa-store";

export const Route = createFileRoute("/therapist")({
  head: () => ({
    meta: [
      { title: "Therapist Portal · Aurelle Spa" },
      {
        name: "description",
        content: "Manage your availability, bookings and earnings at Aurelle Spa.",
      },
      { property: "og:title", content: "Therapist Portal · Aurelle Spa" },
      { property: "og:description", content: "Manage availability, schedule and earnings." },
    ],
  }),
  component: () => (
    <FeatureGate feature="staffScheduling" title="Therapist portal">
      <TherapistPortal />
    </FeatureGate>
  ),
});

function TherapistPortal() {
  const user = useSpaStore(currentUser);
  if (!user || user.role !== "therapist") return <Gate />;
  if (!user.approved)
    return (
      <div className="min-h-screen bg-secondary/30">
        <SiteHeader />
        <div className="mx-auto max-w-md px-6 py-24 text-center">
          <Sparkles className="mx-auto h-8 w-8 text-[color:var(--gold)]" />
          <h1 className="mt-3 font-serif text-3xl">Pending approval</h1>
          <p className="mt-2 text-muted-foreground">
            Your therapist profile is awaiting review by our team.
          </p>
        </div>
      </div>
    );
  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader />
      <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <div className="mb-8">
          <div className="text-xs uppercase tracking-[0.2em] text-[color:var(--gold)]">
            Therapist Portal
          </div>
          <h1 className="mt-1 font-serif text-3xl sm:text-4xl">{user.full_name}</h1>
        </div>
        <PortalHint role="therapist" />
        <Tabs defaultValue="availability">
          <TabsList className="mb-6 h-auto max-w-full justify-start overflow-x-auto">
            <TabsTrigger value="availability">Availability</TabsTrigger>
            <TabsTrigger value="schedule">Schedule</TabsTrigger>
            <TabsTrigger value="earnings">Earnings</TabsTrigger>
            <TabsTrigger value="profile">Profile</TabsTrigger>
          </TabsList>
          <TabsContent value="availability">
            <AvailabilityGrid user={user} />
            <TimeOffCard therapistId={user.id} />
          </TabsContent>
          <TabsContent value="schedule">
            <ScheduleView user={user} />
          </TabsContent>
          <TabsContent value="earnings">
            <Earnings user={user} />
          </TabsContent>
          <TabsContent value="profile">
            <ProfileForm user={user} />
          </TabsContent>
        </Tabs>
      </section>
    </div>
  );
}

function Gate() {
  const users = useSpaStore((s) => s.users.filter((u) => u.role === "therapist"));
  return (
    <div className="min-h-screen bg-secondary/30">
      <SiteHeader />
      <div className="mx-auto max-w-md px-6 py-16">
        <Card className="border-border/60 shadow-none">
          <CardHeader>
            <CardTitle className="font-serif text-3xl">Therapist sign in</CardTitle>
            <p className="text-sm text-muted-foreground">
              Demo: pick a therapist to set weekly hours and see their appointments. No password
              needed.
            </p>
          </CardHeader>
          <CardContent className="space-y-2">
            {users.map((u) => (
              <Button
                key={u.id}
                variant="outline"
                className="w-full justify-start"
                onClick={() => store.signIn(u.id)}
              >
                {u.full_name} {u.approved ? "" : "(pending)"}
              </Button>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function AvailabilityGrid({ user }: { user: User }) {
  const [weekStart, setWeekStart] = useState(() => startOfWeek(new Date(), { weekStartsOn: 1 }));
  const state = useSpaStore((s) => s);
  const days = useMemo(
    () => Array.from({ length: 7 }, (_, i) => addDays(weekStart, i)),
    [weekStart],
  );
  const isOn = (date: string, hour: number) =>
    state.availability.some(
      (a) => a.therapist_id === user.id && a.date === date && a.hour_slot === hour,
    );

  const weekStartStr = format(weekStart, "yyyy-MM-dd");
  const nextWeekStart = addDaysISO(weekStartISO(todayISO()), 7);
  const hasPattern = state.patterns.some((p) => p.therapist_id === user.id);
  const prevWeekStr = addDaysISO(weekStartISO(weekStartStr), -7);
  const confirmed = hasConfirmedWeek(state, user.id, weekStartStr);
  const offDays = days.map((d) => isOnTimeOff(state, user.id, format(d, "yyyy-MM-dd")));
  const lockedDays = days.map((d, i) => isDateLocked(state, format(d, "yyyy-MM-dd")) || offDays[i]);
  const anyLocked = lockedDays.some(Boolean);

  const bulk = (on: boolean) => {
    const entries = days
      .filter((d) => !isDateLocked(state, format(d, "yyyy-MM-dd")))
      .flatMap((d) => HOUR_SLOTS.map((h) => ({ date: format(d, "yyyy-MM-dd"), hour_slot: h })));
    const { skippedBooked } = store.bulkSetAvailability(user.id, entries, on);
    if (on) toast.success("Week set fully available");
    else if (skippedBooked > 0)
      toast.success(
        `Week cleared, except ${skippedBooked} booked hour${skippedBooked === 1 ? "" : "s"}`,
      );
    else toast.success("Week cleared");
  };

  return (
    <Card className="border-border/60 shadow-none">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="font-serif text-2xl">Weekly availability</CardTitle>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setWeekStart(addDays(weekStart, -7))}>
            ‹ Prev
          </Button>
          <div className="text-sm text-muted-foreground">
            {format(weekStart, "MMM d")} – {format(addDays(weekStart, 6), "MMM d")}
          </div>
          <Button variant="outline" size="sm" onClick={() => setWeekStart(addDays(weekStart, 7))}>
            Next ›
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => bulk(true)}>
            Mark all available
          </Button>
          <Button size="sm" variant="ghost" onClick={() => bulk(false)}>
            Clear week
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const res = store.copyWeek(user.id, prevWeekStr, weekStartStr);
              if (res.ok) toast.success(`Copied ${res.copied} hours from the week before`);
              else toast.error(res.reason);
            }}
          >
            Copy previous week
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              const res = store.savePattern(user.id, weekStartStr);
              if (res.ok) toast.success("Saved as your usual week");
              else toast.error(res.reason);
            }}
          >
            Save as my usual week
          </Button>
          <Button
            size="sm"
            variant="outline"
            disabled={!hasPattern}
            onClick={() => {
              const res = store.applyPattern(user.id, weekStartStr);
              if (res.ok) toast.success(`Opened ${res.opened} hours from your usual week`);
              else toast.error(res.reason);
            }}
          >
            Use my usual week
          </Button>
          <div className="ml-auto flex items-center gap-2">
            {confirmed ? (
              <Badge
                variant="default"
                className="bg-[color:var(--gold)] text-[color:var(--accent-foreground)]"
              >
                Week confirmed
              </Badge>
            ) : (
              <Button
                size="sm"
                className="rounded-full bg-[color:var(--gold)] text-[color:var(--accent-foreground)] hover:opacity-90"
                onClick={() => {
                  store.confirmWeek(user.id, weekStartStr);
                  toast.success("Availability confirmed for the week");
                }}
              >
                Confirm availability for week
              </Button>
            )}
          </div>
        </div>
        <div className="mb-4 rounded-md border border-[color:var(--gold)]/30 bg-[color:var(--gold)]/5 p-3 text-xs text-muted-foreground">
          Please confirm your availability for next week (starting{" "}
          <span className="font-medium text-foreground">
            {format(parseISODate(nextWeekStart), "EEE d MMM")}
          </span>
          ) by end of this week.
          {anyLocked && (
            <span className="ml-1 text-destructive">
              · Some days are locked by management and cannot be edited.
            </span>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-separate border-spacing-1">
            <thead>
              <tr>
                <th className="text-left text-xs font-medium text-muted-foreground"></th>
                {days.map((d, i) => (
                  <th
                    key={d.toISOString()}
                    className={cn(
                      "text-center text-xs font-medium",
                      lockedDays[i] && "text-destructive",
                    )}
                  >
                    <div>{format(d, "EEE")}</div>
                    <div className="text-muted-foreground">{format(d, "MMM d")}</div>
                    {lockedDays[i] && (
                      <div className="text-[9px] uppercase tracking-widest">
                        {offDays[i] ? "Time off" : "Locked"}
                      </div>
                    )}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {HOUR_SLOTS.map((h) => (
                <tr key={h}>
                  <td className="pr-2 text-right text-xs text-muted-foreground">{formatHour(h)}</td>
                  {days.map((d, i) => {
                    const ds = format(d, "yyyy-MM-dd");
                    const on = isOn(ds, h);
                    const locked = lockedDays[i];
                    return (
                      <td key={ds}>
                        <button
                          disabled={locked}
                          onClick={() => {
                            if (locked) return toast.error("This period is locked by management");
                            const res = store.toggleAvailability(user.id, ds, h);
                            if (!res.ok) toast.error(res.reason);
                          }}
                          className={cn(
                            "h-10 w-full rounded-md border text-xs transition",
                            locked
                              ? "cursor-not-allowed border-dashed border-destructive/30 bg-muted/50 text-muted-foreground"
                              : on
                                ? "border-available bg-available font-medium text-white hover:brightness-95"
                                : "border-unavailable/25 bg-unavailable-soft text-unavailable-ink/70 hover:border-available",
                          )}
                        >
                          {locked ? "🔒" : on ? "On" : "Off"}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}

function ScheduleView({ user }: { user: User }) {
  const state = useSpaStore((s) => s);
  const bookings = state.bookings
    .filter((b) => b.therapist_id === user.id && b.status !== "cancelled")
    .sort((a, b) => bookingSortKey(a).localeCompare(bookingSortKey(b)));
  return (
    <Card className="border-border/60 shadow-none">
      <CardHeader>
        <CardTitle className="font-serif text-2xl">Your bookings</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {bookings.length === 0 && (
          <p className="text-sm text-muted-foreground">No sessions scheduled.</p>
        )}
        {bookings.map((b) => {
          const t = state.treatments.find((x) => x.id === b.treatment_id);
          const c = state.users.find((x) => x.id === b.customer_id);
          return (
            <div
              key={b.id}
              className="flex items-center justify-between rounded-lg border border-border/60 p-4"
            >
              <div>
                <div className="font-serif text-lg">{t?.title}</div>
                <div className="text-xs text-muted-foreground">
                  <CalendarDays className="mr-1 inline h-3 w-3" /> {b.date} ·{" "}
                  {formatRange(b.hour_slot, bookingSlots(state, b), bookingMinutes(state, b))} ·{" "}
                  {c?.full_name}
                </div>
              </div>
              <Badge variant={displayStatus(state, b) === "completed" ? "secondary" : "default"}>
                {displayStatus(state, b)}
              </Badge>
            </div>
          );
        })}
      </CardContent>
    </Card>
  );
}

function Earnings({ user }: { user: User }) {
  const state = useSpaStore((s) => s);
  const mine = state.bookings.filter((b) => b.therapist_id === user.id && b.status !== "cancelled");
  const completed = mine.filter((b) => isBookingCompleted(state, b));
  const minutes = completed.reduce((sum, b) => sum + bookingMinutes(state, b), 0);
  const pay = completed.reduce((sum, b) => sum + payoutOf(state, b), 0);
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Stat title="Completed sessions" value={String(completed.length)} />
      <Stat title="Minutes worked" value={String(minutes)} />
      <Stat
        title={`Pay earned · ${money(state.settings.payPerMinute.toFixed(2))} a minute`}
        value={money(pay.toFixed(0))}
        icon={<DollarSign className="h-4 w-4" />}
      />
    </div>
  );
}

function Stat({ title, value, icon }: { title: string; value: string; icon?: React.ReactNode }) {
  return (
    <Card className="border-border/60 shadow-none">
      <CardContent className="p-4 sm:p-6">
        <div className="flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground">
          {icon}
          {title}
        </div>
        <div className="mt-2 font-serif text-3xl text-[color:var(--gold)] sm:text-4xl">{value}</div>
      </CardContent>
    </Card>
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
    bio: show(user.bio ?? ""),
    specialties: show((user.specialties ?? []).join(", ")),
  });
  return (
    <Card className="max-w-xl border-border/60 shadow-none">
      <CardHeader>
        <CardTitle className="font-serif text-2xl">Therapist profile</CardTitle>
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
        <div>
          <Label>Bio</Label>
          <Textarea
            rows={3}
            value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })}
          />
        </div>
        <div>
          <Label>Specialties (comma-separated)</Label>
          <Input
            value={form.specialties}
            onChange={(e) => setForm({ ...form, specialties: e.target.value })}
          />
        </div>
        <Button
          onClick={() => {
            const res = store.updateUser(user.id, {
              full_name: keep(user.full_name, form.full_name),
              email: form.email,
              phone: form.phone,
              bio: keep(user.bio ?? "", form.bio),
              specialties: keep((user.specialties ?? []).join(", "), form.specialties)
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean),
            });
            if (!res.ok) return toast.error(res.reason);
            toast.success("Profile saved");
          }}
        >
          Save profile
        </Button>
      </CardContent>
    </Card>
  );
}

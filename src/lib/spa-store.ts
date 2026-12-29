import { isIsraeliVisitor } from "@/lib/market-host";
import { setDemoCurrency } from "@/lib/money";
import { useSyncExternalStoreWithSelector } from "use-sync-external-store/shim/with-selector";
import { appConfig } from "@/lib/config";
import { createBrowserAdapter } from "@/lib/data-adapter";
import {
  addDaysISO,
  daysBetween,
  isSlotInPast,
  parseISODate,
  slotSortKey,
  todayISO,
  weekStartISO,
} from "@/lib/dates";

export type Role = "customer" | "therapist" | "admin";
export type BookingStatus = "confirmed" | "cancelled" | "completed";

export interface User {
  id: string;
  email: string;
  full_name: string;
  phone: string;
  role: Role;
  bio?: string;
  specialties?: string[];
  approved?: boolean;
}

export interface Treatment {
  id: string;
  title: string;
  description: string;
  duration_minutes: number;
  price: number;
  active: boolean;
  image?: string;
}

export interface Availability {
  id: string;
  therapist_id: string;
  date: string; // YYYY-MM-DD
  hour_slot: number;
  is_available: boolean;
}

export interface Booking {
  id: string;
  customer_id: string;
  therapist_id: string;
  treatment_id: string;
  date: string;
  /** First hour of the booking. */
  hour_slot: number;
  /** How many consecutive slots the booking blocks. Older saved bookings omit it and count as 1. */
  duration_slots?: number;
  status: BookingStatus;
  created_at: string;
  /** Treatment room the booking uses, when the spa has rooms set up. */
  room_id?: string;
  /** Where the booking came from. Older bookings omit it and count as online. */
  source?: "online" | "phone" | "manager";
  /** Payment for this booking, when the spa takes payments. */
  payment?: BookingPayment;
}

/** How a booking was paid. Only the demo checkout and clients with payments switched on set it. */
export interface BookingPayment {
  method: "card" | "paypal" | "applepay" | "googlepay" | "spa";
  status: "paid" | "unpaid";
  amount: number;
  /** Receipt reference. Demo references start with DEMO-. */
  ref?: string;
  /** Last four digits of a card payment. */
  last4?: string;
}

export interface Room {
  id: string;
  name: string;
}

export interface Settings {
  /** What a therapist is paid for each minute of a completed treatment. */
  payPerMinute: number;
  /** Day (0 = Sunday .. 6 = Saturday) and hour by which therapists must confirm next week. */
  deadlineWeekday: number;
  deadlineHour: number;
}

export interface WaitlistEntry {
  id: string;
  customer_id: string;
  treatment_id: string;
  date: string;
  /** "opened" once a cancellation or move frees a matching time. */
  status: "waiting" | "opened";
  created_at: string;
}

export interface InboxMessage {
  id: string;
  name: string;
  email: string;
  phone?: string;
  message: string;
  created_at: string;
  read: boolean;
}

export interface WeekConfirmation {
  id: string;
  therapist_id: string;
  week_start: string; // YYYY-MM-DD (Monday)
  confirmed_at: string;
}

export interface AvailabilityLock {
  id: string;
  start_date: string; // YYYY-MM-DD inclusive
  end_date: string; // YYYY-MM-DD inclusive
  reason?: string;
  created_at: string;
}

export interface TimeOff {
  id: string;
  therapist_id: string;
  start_date: string; // inclusive
  end_date: string; // inclusive
  reason?: string;
}

/** A therapist's usual week: weekday (0 = Monday .. 6 = Sunday) to the hours they normally work. */
export interface WeeklyPattern {
  therapist_id: string;
  days: Record<number, number[]>;
}

export interface ReminderLog {
  id: string;
  therapist_id: string;
  week_start: string;
  /** Email is simulated in the demo; WhatsApp is a placeholder until a client connects it. */
  channel: "email" | "whatsapp";
  kind: "nudge" | "deadline";
  status: "simulated" | "placeholder";
  sent_at: string;
}

export interface State {
  session: { userId: string | null };
  users: User[];
  treatments: Treatment[];
  availability: Availability[];
  bookings: Booking[];
  confirmations: WeekConfirmation[];
  locks: AvailabilityLock[];
  timeOff: TimeOff[];
  patterns: WeeklyPattern[];
  reminders: ReminderLog[];
  rooms: Room[];
  settings: Settings;
  waitlist: WaitlistEntry[];
  inbox: InboxMessage[];
}

/** Outcome of an action that can be refused. `reason` is safe to show to the user. */
export type Failure = { ok: false; reason: string };
export type Result<T extends object = object> = ({ ok: true } & T) | Failure;

const fail = (reason: string): Failure => ({ ok: false, reason });

export const defaultRooms = (): Room[] => [
  { id: "room1", name: "Room 1" },
  { id: "room2", name: "Room 2" },
  { id: "room3", name: "Room 3" },
];

export const defaultSettings = (): Settings => ({
  payPerMinute: isIsraeliVisitor() ? 4 : appConfig.payPerMinute,
  deadlineWeekday: appConfig.submissionDeadline.weekday,
  deadlineHour: appConfig.submissionDeadline.hour,
});

const uid = () => Math.random().toString(36).slice(2, 10);

// ---------------------------------------------------------------------------
// Hours, durations and display helpers
// ---------------------------------------------------------------------------

export const HOUR_SLOTS: number[] = Array.from(
  { length: appConfig.lastStartHour - appConfig.openHour + 1 },
  (_, i) => appConfig.openHour + i,
);

export const formatHour = (h: number) => {
  const suffix = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:00 ${suffix}`;
};

/** "10:00 AM – 12:00 PM" for a booking that starts at `hour` and blocks `slots` slots. */
export const formatRange = (hour: number, slots: number, minutes?: number) => {
  if (minutes == null) return `${formatHour(hour)} – ${formatHour(hour + slots)}`;
  const end = hour * 60 + minutes;
  const h = Math.floor(end / 60);
  const mm = String(end % 60).padStart(2, "0");
  const suffix = h >= 12 && h < 24 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${formatHour(hour)} – ${hh}:${mm} ${suffix}`;
};

/** What the therapist earns for a booking: minutes of treatment times the pay per minute. */
export function payoutOf(s: State, b: Booking): number {
  return bookingMinutes(s, b) * s.settings.payPerMinute;
}

/** The booking's real length in minutes: 50-minute treatments start on the hour and leave a 10-minute break. */
export function bookingMinutes(s: State, b: Booking): number {
  return (
    s.treatments.find((t) => t.id === b.treatment_id)?.duration_minutes ?? appConfig.slotMinutes
  );
}

/** Number of consecutive schedule slots a treatment blocks. */
export function slotsForTreatment(t?: Treatment | null): number {
  const minutes = t?.duration_minutes ?? appConfig.slotMinutes;
  return Math.max(1, Math.ceil(minutes / appConfig.slotMinutes));
}

const hoursOf = (hour: number, slots: number): number[] =>
  Array.from({ length: slots }, (_, i) => hour + i);

export function bookingSlots(s: State, b: Booking): number {
  return b.duration_slots ?? slotsForTreatment(s.treatments.find((t) => t.id === b.treatment_id));
}

// ---------------------------------------------------------------------------
// Seed data (sample people only)
// ---------------------------------------------------------------------------

const baseSeedUsers: User[] = [
  {
    id: "u_admin",
    email: "admin@abcspa.com",
    full_name: "Isabella Chen",
    phone: "+1 555 0100",
    role: "admin",
  },
  {
    id: "u_cust",
    email: "sarah@example.com",
    full_name: "Sarah Johnson",
    phone: "+1 555 0110",
    role: "customer",
  },
  {
    id: "u_c2",
    email: "emma.wright@example.com",
    full_name: "Emma Wright",
    phone: "+1 555 0111",
    role: "customer",
  },
  {
    id: "u_c3",
    email: "michael.tan@example.com",
    full_name: "Michael Tan",
    phone: "+1 555 0112",
    role: "customer",
  },
  {
    id: "u_c4",
    email: "olivia.diaz@example.com",
    full_name: "Olivia Diaz",
    phone: "+1 555 0113",
    role: "customer",
  },
  {
    id: "u_c5",
    email: "james.kim@example.com",
    full_name: "James Kim",
    phone: "+1 555 0114",
    role: "customer",
  },
  {
    id: "u_c6",
    email: "sophia.lee@example.com",
    full_name: "Sophia Lee",
    phone: "+1 555 0115",
    role: "customer",
  },
  {
    id: "u_c7",
    email: "grace.turner@example.com",
    full_name: "Grace Turner",
    phone: "+1 555 0116",
    role: "customer",
  },
  {
    id: "u_c8",
    email: "daniel.brooks@example.com",
    full_name: "Daniel Brooks",
    phone: "+1 555 0117",
    role: "customer",
  },
  {
    id: "u_c9",
    email: "chloe.martin@example.com",
    full_name: "Chloe Martin",
    phone: "+1 555 0118",
    role: "customer",
  },
  {
    id: "u_c10",
    email: "owen.ellis@example.com",
    full_name: "Owen Ellis",
    phone: "+1 555 0119",
    role: "customer",
  },
  {
    id: "u_c11",
    email: "ava.morgan@example.com",
    full_name: "Ava Morgan",
    phone: "+1 555 0120",
    role: "customer",
  },
  {
    id: "u_c12",
    email: "lucas.reed@example.com",
    full_name: "Lucas Reed",
    phone: "+1 555 0121",
    role: "customer",
  },
  {
    id: "u_c13",
    email: "hannah.scott@example.com",
    full_name: "Hannah Scott",
    phone: "+1 555 0122",
    role: "customer",
  },
  {
    id: "u_c14",
    email: "ryan.foster@example.com",
    full_name: "Ryan Foster",
    phone: "+1 555 0123",
    role: "customer",
  },
  {
    id: "u_c15",
    email: "zoe.campbell@example.com",
    full_name: "Zoe Campbell",
    phone: "+1 555 0124",
    role: "customer",
  },
  {
    id: "u_t1",
    email: "amelia@abcspa.com",
    full_name: "Amelia Rivers",
    phone: "+1 555 0201",
    role: "therapist",
    bio: "10 years of holistic bodywork.",
    specialties: ["Deep Tissue", "Aromatherapy"],
    approved: true,
  },
  {
    id: "u_t2",
    email: "leo@abcspa.com",
    full_name: "Leo Bennett",
    phone: "+1 555 0202",
    role: "therapist",
    bio: "Certified esthetician and facialist.",
    specialties: ["Signature Facial", "Hot Stone"],
    approved: true,
  },
  {
    id: "u_t3",
    email: "lily@abcspa.com",
    full_name: "Lily Park",
    phone: "+1 555 0203",
    role: "therapist",
    bio: "Prenatal & Swedish massage specialist.",
    specialties: ["Swedish Massage", "Prenatal"],
    approved: true,
  },
  {
    id: "u_t4",
    email: "mia@abcspa.com",
    full_name: "Mia Suzuki",
    phone: "+1 555 0204",
    role: "therapist",
    bio: "Shiatsu and reflexology expert.",
    specialties: ["Shiatsu", "Reflexology"],
    approved: true,
  },
  {
    id: "u_t5",
    email: "ethan@abcspa.com",
    full_name: "Ethan Cole",
    phone: "+1 555 0205",
    role: "therapist",
    bio: "Sports massage specialist.",
    specialties: ["Sports", "Deep Tissue"],
    approved: true,
  },
];

export const seedTreatments: Treatment[] = [
  {
    id: "t_deep",
    title: "Deep Tissue Massage",
    description: "Targeted pressure to release chronic muscle tension.",
    duration_minutes: 50,
    price: 145,
    active: true,
  },
  {
    id: "t_swed",
    title: "Swedish Massage",
    description: "Long, flowing strokes to soothe and relax the body.",
    duration_minutes: 50,
    price: 125,
    active: true,
  },
  {
    id: "t_facial",
    title: "Signature Facial",
    description: "Custom-blended botanicals for a luminous glow.",
    duration_minutes: 50,
    price: 165,
    active: true,
  },
  {
    id: "t_aroma",
    title: "Aromatherapy Ritual",
    description: "Warm essential oil blends chosen for your mood.",
    duration_minutes: 50,
    price: 135,
    active: true,
  },
  {
    id: "t_stone",
    title: "Hot Stone Therapy",
    description: "Basalt stones melt tension and calm the mind.",
    duration_minutes: 50,
    price: 155,
    active: true,
  },
  {
    id: "t_pren",
    title: "Prenatal Massage",
    description: "Gentle, safe bodywork for expectant mothers.",
    duration_minutes: 50,
    price: 140,
    active: true,
  },
  {
    id: "t_sports",
    title: "Sports Massage",
    description:
      "Deep, focused work for athletes and active bodies. A longer double session of 110 minutes.",
    duration_minutes: 110,
    price: 185,
    active: true,
  },
  {
    id: "t_shiatsu",
    title: "Shiatsu",
    description: "Finger-pressure bodywork that restores balance and energy flow.",
    duration_minutes: 50,
    price: 130,
    active: true,
  },
  {
    id: "t_reflex",
    title: "Reflexology",
    description: "A focused foot and hand treatment for deep relaxation.",
    duration_minutes: 50,
    price: 95,
    active: true,
  },
  {
    id: "t_foot",
    title: "Foot Massage",
    description: "A quick 20-minute massage that lifts tired feet and legs.",
    duration_minutes: 20,
    price: 55,
    active: true,
  },
  {
    id: "t_couples",
    title: "Couples Experience",
    description: "A shared 70-minute massage ritual for two, side by side.",
    duration_minutes: 70,
    price: 275,
    active: true,
  },
];

/** Prices on the Israeli site, in shekels. */
const ILS_PRICES: Record<string, number> = {
  t_deep: 450,
  t_swed: 400,
  t_facial: 480,
  t_aroma: 420,
  t_stone: 480,
  t_pren: 430,
  t_sports: 560,
  t_shiatsu: 400,
  t_reflex: 320,
  t_foot: 180,
  t_couples: 850,
};

/** The treatment menu for the visitor's site: shekel prices for Israel, dollars elsewhere. */
export function seedMenu(): Treatment[] {
  return isIsraeliVisitor()
    ? seedTreatments.map((t) => ({
        ...t,
        price: ILS_PRICES[t.id] ?? t.price,
      }))
    : seedTreatments;
}

/**
 * The sample people. The data itself stays in English on every site: each screen is translated
 * as it is shown (Hebrew, Arabic, Russian, French, Spanish), so a guest can switch language and
 * everything follows. Only the phone numbers change with the market, because they are digits.
 */
function seedUsersFor(): User[] {
  if (!isIsraeliVisitor()) return baseSeedUsers;
  return baseSeedUsers.map((u) => ({
    ...u,
    phone: u.phone.replace(/^\+1 555 (\d{4})$/, "050-000-$1"),
  }));
}

/** Sample data runs from two weeks back to twenty weeks ahead, so a guest can always browse more than four months. */
export const SEED_DAYS_BACK = 14;
export const SEED_DAYS_AHEAD = 140;
/** The first six weeks are busy. The weeks after that are booked more lightly, as in real life. */
const BUSY_DAYS_AHEAD = 42;

const SEED_THERAPIST_IDS = ["u_t1", "u_t2", "u_t3", "u_t4", "u_t5"];

function buildSeedAvailability(): Availability[] {
  const today = todayISO();
  const out: Availability[] = [];
  let n = 0;
  SEED_THERAPIST_IDS.forEach((tid) => {
    for (let d = -SEED_DAYS_BACK; d < SEED_DAYS_AHEAD; d++) {
      for (const h of HOUR_SLOTS) {
        if ((h + d + 14) % 3 !== 0) {
          out.push({
            id: `av${++n}`,
            therapist_id: tid,
            date: addDaysISO(today, d),
            hour_slot: h,
            is_available: true,
          });
        }
      }
    }
  });
  return out;
}

function buildSeedBookings(availability: Availability[], now: Date): Booking[] {
  const seedUsers = seedUsersFor();
  const customers = seedUsers.filter((u) => u.role === "customer").map((u) => u.id);
  const regulars = customers.slice(0, 6);
  const therapists = seedUsers.filter((u) => u.role === "therapist");
  const today = todayISO(now);
  const base: State = {
    session: { userId: null },
    users: seedUsers,
    treatments: seedMenu(),
    availability: [],
    bookings: [],
    confirmations: [],
    locks: [],
    timeOff: [],
    patterns: [],
    reminders: [],
    rooms: defaultRooms(),
    settings: defaultSettings(),
    waitlist: [],
    inbox: [],
  };
  const out: Booking[] = [];
  let seed = 7;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  // Each check only needs the hours and bookings of its own day. That keeps opening the demo fast.
  const hoursOn = new Map<string, Availability[]>();
  for (const a of availability) hoursOn.set(a.date, [...(hoursOn.get(a.date) ?? []), a]);
  const bookedOn = new Map<string, Booking[]>();

  const fill = (fromDay: number, days: number, count: number, guests: string[]) => {
    const target = out.length + count;
    for (let attempt = 0; attempt < 20000 && out.length < target; attempt++) {
      const dOff = Math.floor(rand() * days) + fromDay;
      const h = HOUR_SLOTS[Math.floor(rand() * HOUR_SLOTS.length)];
      const treatment = base.treatments[Math.floor(rand() * base.treatments.length)];
      const therapist = therapists[Math.floor(rand() * therapists.length)];
      const customer = guests[Math.floor(rand() * guests.length)];
      const date = addDaysISO(today, dOff);
      const day: State = {
        ...base,
        availability: hoursOn.get(date) ?? [],
        bookings: bookedOn.get(date) ?? [],
      };
      const check = checkTherapistFor(day, therapist, date, h, treatment, {
        allowPast: true,
        requireQualification: true,
      });
      // One visit a day for each guest, so nobody is in two rooms at once.
      if (!check.ok || day.bookings.some((b) => b.customer_id === customer)) continue;
      const room = pickRoom(day, date, h, slotsForTreatment(treatment));
      const booking: Booking = {
        id: `bk${out.length + 1}`,
        room_id: room?.id,
        customer_id: customer,
        therapist_id: therapist.id,
        treatment_id: treatment.id,
        date,
        hour_slot: h,
        duration_slots: slotsForTreatment(treatment),
        status: date < today ? "completed" : "confirmed",
        created_at: now.toISOString(),
      };
      out.push(booking);
      bookedOn.set(date, [...(bookedOn.get(date) ?? []), booking]);
    }
  };
  fill(-SEED_DAYS_BACK, SEED_DAYS_BACK + BUSY_DAYS_AHEAD, 260, regulars);
  fill(BUSY_DAYS_AHEAD, SEED_DAYS_AHEAD - BUSY_DAYS_AHEAD, 300, customers);
  return out;
}

function buildSeedState(): State {
  const seedUsers = seedUsersFor();
  const availability = buildSeedAvailability();
  return {
    session: { userId: null },
    users: seedUsers,
    treatments: seedMenu(),
    availability,
    bookings: buildSeedBookings(availability, new Date()),
    // Two therapists have already sent next week's availability, so the manager board shows a mix.
    confirmations: seedUsers
      .filter((u) => u.role === "therapist" && u.approved)
      .slice(0, 2)
      .map((u, i) => {
        const at = new Date();
        at.setHours(at.getHours() - 20 - i * 9);
        return {
          id: `seed_conf_${i}`,
          therapist_id: u.id,
          week_start: addDaysISO(weekStartISO(todayISO()), 7),
          confirmed_at: at.toISOString(),
        };
      }),
    locks: [],
    timeOff: [],
    patterns: [],
    reminders: [],
    rooms: defaultRooms(),
    settings: defaultSettings(),
    waitlist: [],
    inbox: [],
  };
}

// ---------------------------------------------------------------------------
// Availability rules
// ---------------------------------------------------------------------------

const norm = (s: string) => s.trim().toLowerCase();

/** Whether a therapist offers a treatment. A therapist with no specialties set does everything. */
export function therapistDoes(u: User, t?: Treatment | null): boolean {
  if (!t) return true;
  const specialties = (u.specialties ?? []).map(norm).filter(Boolean);
  if (specialties.length === 0) return true;
  const title = norm(t.title);
  return specialties.some((s) => title.includes(s) || s.includes(title));
}

/** If nobody offers a treatment (for example a newly added one), qualification is not enforced. */
function qualificationRequired(s: State, t?: Treatment | null): boolean {
  if (!t) return false;
  return s.users.some((u) => u.role === "therapist" && u.approved && therapistDoes(u, t));
}

function isBusy(
  s: State,
  therapistId: string,
  date: string,
  hours: number[],
  ignoreId?: string,
): boolean {
  return s.bookings.some((b) => {
    if (b.id === ignoreId || b.status === "cancelled") return false;
    if (b.therapist_id !== therapistId || b.date !== date) return false;
    return hoursOf(b.hour_slot, bookingSlots(s, b)).some((h) => hours.includes(h));
  });
}

/** True when the therapist has a live booking that covers this hour. */
export function slotIsBooked(s: State, therapistId: string, date: string, hour: number): boolean {
  return isBusy(s, therapistId, date, [hour]);
}

export interface CheckOptions {
  /** Allow slots that have already started (used for seed data only). */
  allowPast?: boolean;
  /** Treat a therapist who does not offer the treatment as unavailable. */
  requireQualification?: boolean;
  /** A booking to ignore, when moving it to another therapist. */
  ignoreBookingId?: string;
  now?: Date;
}

/**
 * The single rule for "can this therapist take this treatment at this time":
 * approved, offers the treatment, inside opening hours for the whole treatment, not in the past,
 * has submitted availability for every hour, and has no overlapping booking.
 */
export function checkTherapistFor(
  s: State,
  therapist: User,
  date: string,
  hour: number,
  treatment: Treatment | null | undefined,
  opts: CheckOptions = {},
): { ok: true } | Failure {
  if (therapist.role !== "therapist" || !therapist.approved) {
    return fail(`${therapist.full_name} is not active.`);
  }
  if (opts.requireQualification && !therapistDoes(therapist, treatment)) {
    return fail(`${therapist.full_name} does not offer this treatment.`);
  }
  const hours = hoursOf(hour, slotsForTreatment(treatment));
  if (!hours.every((h) => HOUR_SLOTS.includes(h))) {
    return fail("This treatment would run past closing time.");
  }
  if (!opts.allowPast && isSlotInPast(date, hour, opts.now)) {
    return fail("That time has already passed.");
  }
  const offered = hours.every((h) =>
    s.availability.some(
      (a) =>
        a.therapist_id === therapist.id && a.date === date && a.hour_slot === h && a.is_available,
    ),
  );
  if (!offered) return fail(`${therapist.full_name} has not opened that time.`);
  if (isBusy(s, therapist.id, date, hours, opts.ignoreBookingId)) {
    return fail(`${therapist.full_name} already has a booking then.`);
  }
  if (
    !hours.every((h) => roomsInUse(s, date, h, opts.ignoreBookingId) < s.rooms.length) &&
    s.rooms.length > 0
  ) {
    return fail("No treatment room is free at that time.");
  }
  return { ok: true };
}

/** Live bookings using a treatment room during one hour. */
function roomsInUse(s: State, date: string, hour: number, ignoreBookingId?: string): number {
  return s.bookings.filter(
    (b) =>
      b.id !== ignoreBookingId &&
      b.status !== "cancelled" &&
      b.date === date &&
      hour >= b.hour_slot &&
      hour < b.hour_slot + bookingSlots(s, b),
  ).length;
}

/** A named room that is free for every hour of a booking, or undefined when rooms are not set up. */
export function pickRoom(
  s: State,
  date: string,
  hour: number,
  slots: number,
  ignoreBookingId?: string,
): Room | undefined {
  const hours = hoursOf(hour, slots);
  return s.rooms.find(
    (room) =>
      !s.bookings.some(
        (b) =>
          b.id !== ignoreBookingId &&
          b.status !== "cancelled" &&
          b.room_id === room.id &&
          b.date === date &&
          hours.some((h) => h >= b.hour_slot && h < b.hour_slot + bookingSlots(s, b)),
      ),
  );
}

/** Approved therapists who can take the treatment (or any treatment, if none is given) at that time. */
export function availableTherapistsAt(
  s: State,
  date: string,
  hour: number,
  treatment?: Treatment | null,
  ignoreBookingId?: string,
  now?: Date,
): User[] {
  const requireQualification = qualificationRequired(s, treatment);
  return s.users.filter(
    (u) =>
      u.role === "therapist" &&
      checkTherapistFor(s, u, date, hour, treatment, { requireQualification, ignoreBookingId, now })
        .ok,
  );
}

/** Auto-assign: of the therapists who can take it, pick the one with the lightest week. */
export function pickTherapist(
  s: State,
  date: string,
  hour: number,
  treatment: Treatment | null | undefined,
): User | null {
  const candidates = availableTherapistsAt(s, date, hour, treatment);
  if (candidates.length === 0) return null;
  const week = weekStartISO(date);
  const weekEnd = addDaysISO(week, 6);
  const load = (id: string) =>
    s.bookings
      .filter(
        (b) =>
          b.therapist_id === id && b.status !== "cancelled" && b.date >= week && b.date <= weekEnd,
      )
      .reduce((sum, b) => sum + bookingSlots(s, b), 0);
  return [...candidates].sort(
    (a, b) => load(a.id) - load(b.id) || a.full_name.localeCompare(b.full_name),
  )[0];
}

// ---------------------------------------------------------------------------
// Booking status, money and weekly figures
// ---------------------------------------------------------------------------

export const priceOf = (s: State, b: Booking): number =>
  s.treatments.find((t) => t.id === b.treatment_id)?.price ?? 0;

export function bookingEnd(s: State, b: Booking): Date {
  const d = parseISODate(b.date);
  d.setHours(b.hour_slot + bookingSlots(s, b), 0, 0, 0);
  return d;
}

/** A confirmed booking counts as completed once its last hour has passed. */
export function isBookingCompleted(s: State, b: Booking, now: Date = new Date()): boolean {
  if (b.status === "cancelled") return false;
  if (b.status === "completed") return true;
  return bookingEnd(s, b).getTime() <= now.getTime();
}

export function displayStatus(s: State, b: Booking, now: Date = new Date()): BookingStatus {
  return isBookingCompleted(s, b, now) ? "completed" : b.status;
}

export const bookingSortKey = (b: Booking) => slotSortKey(b.date, b.hour_slot);

export interface WeeklyStats {
  todayCount: number;
  weekCount: number;
  completedRevenue: number;
  activeTherapists: number;
  /** Hours therapists opened this week. */
  offeredHours: number;
  /** Hours booked this week. */
  bookedHours: number;
  /** Booked hours as a share of offered hours, 0 to 100. */
  fillRate: number;
}

export function weeklyStats(s: State, now: Date = new Date()): WeeklyStats {
  const today = todayISO(now);
  const week = weekStartISO(now);
  const weekEnd = addDaysISO(week, 6);
  const live = s.bookings.filter((b) => b.status !== "cancelled");
  const approved = new Set(
    s.users.filter((u) => u.role === "therapist" && u.approved).map((u) => u.id),
  );
  const weekBookings = live.filter((b) => b.date >= week && b.date <= weekEnd);
  const offeredHours = s.availability.filter(
    (a) => approved.has(a.therapist_id) && a.is_available && a.date >= week && a.date <= weekEnd,
  ).length;
  const bookedHours = weekBookings.reduce((sum, b) => sum + bookingSlots(s, b), 0);
  return {
    todayCount: live.filter((b) => b.date === today).length,
    weekCount: weekBookings.length,
    completedRevenue: live
      .filter((b) => isBookingCompleted(s, b, now))
      .reduce((sum, b) => sum + priceOf(s, b), 0),
    activeTherapists: approved.size,
    offeredHours,
    bookedHours,
    fillRate:
      offeredHours === 0 ? 0 : Math.min(100, Math.round((bookedHours / offeredHours) * 100)),
  };
}

// ---------------------------------------------------------------------------
// People validation
// ---------------------------------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Returns a message to show the user, or null when the details are acceptable. */
export function validateUserFields(
  s: State,
  fields: { full_name?: string; email?: string },
  exceptUserId?: string,
): string | null {
  if (fields.full_name !== undefined && !fields.full_name.trim()) return "Please enter a name.";
  if (fields.email !== undefined) {
    const email = fields.email.trim();
    if (!EMAIL_RE.test(email)) return "Please enter a valid email address.";
    const taken = s.users.some((u) => u.id !== exceptUserId && norm(u.email) === norm(email));
    if (taken) return "That email address is already in use.";
  }
  return null;
}

// ---------------------------------------------------------------------------
// The store
// ---------------------------------------------------------------------------

// v9: sample data for more than four months ahead.
const STORAGE_KEY = isIsraeliVisitor() ? "abcspa.state.v9.il" : "abcspa.state.v9";
setDemoCurrency(isIsraeliVisitor() ? "ILS" : "USD");
const adapter = createBrowserAdapter<State>(STORAGE_KEY);

/** Fewer days ahead than this, and a returning guest gets newer sample weeks added after the ones they have. */
const KEEP_DAYS_AHEAD = 100;

/** Adds newer sample weeks to a saved demo. Everything the guest did stays as it is. */
export function extendSampleData(s: State, seed: State, today: string = todayISO()): State {
  const last = s.availability.reduce((max, a) => (a.date > max ? a.date : max), "");
  if (last && daysBetween(today, last) >= KEEP_DAYS_AHEAD) return s;
  const known = new Set([...s.users, ...s.treatments].map((x) => x.id));
  const newer = (date: string) => date > last;
  return {
    ...s,
    availability: [
      ...s.availability,
      ...seed.availability
        .filter((a) => newer(a.date) && known.has(a.therapist_id))
        .map((a) => ({ ...a, id: `${a.id}-${a.date}` })),
    ],
    bookings: [
      ...s.bookings,
      ...seed.bookings
        .filter(
          (b) =>
            newer(b.date) &&
            known.has(b.therapist_id) &&
            known.has(b.customer_id) &&
            known.has(b.treatment_id),
        )
        .map((b) => ({ ...b, id: `${b.id}-${b.date}` })),
    ],
  };
}

function load(): State {
  const saved = adapter.load();
  if (saved) {
    const seed = buildSeedState();
    const kept: State = {
      session: saved.session ?? { userId: null },
      users: saved.users ?? seed.users,
      treatments: saved.treatments ?? seed.treatments,
      availability: saved.availability ?? seed.availability,
      bookings: saved.bookings ?? seed.bookings,
      confirmations: saved.confirmations ?? [],
      locks: saved.locks ?? [],
      timeOff: saved.timeOff ?? [],
      patterns: saved.patterns ?? [],
      reminders: saved.reminders ?? [],
      rooms: saved.rooms ?? defaultRooms(),
      settings: saved.settings ?? defaultSettings(),
      waitlist: saved.waitlist ?? [],
      inbox: saved.inbox ?? [],
    };
    return appConfig.mode === "demo" ? extendSampleData(kept, seed) : kept;
  }
  return buildSeedState();
}

let state: State = load();
const listeners = new Set<() => void>();

function persist() {
  adapter.save(state);
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

function shallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false;
    return true;
  }
  const ak = Object.keys(a as object);
  const bk = Object.keys(b as object);
  if (ak.length !== bk.length) return false;
  for (const k of ak) {
    if (!Object.is((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]))
      return false;
  }
  return true;
}

const getState = () => state;

export function useSpaStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStoreWithSelector(subscribe, getState, getState, selector, shallowEqual);
}

/** Mark waitlist entries "opened" when a time for that treatment is free on their day. */
function refreshWaitlist() {
  const today = todayISO();
  state = {
    ...state,
    waitlist: state.waitlist
      .filter((w) => w.date >= today)
      .map((w) => {
        const t = state.treatments.find((x) => x.id === w.treatment_id);
        const open = HOUR_SLOTS.some((h) => availableTherapistsAt(state, w.date, h, t).length > 0);
        return { ...w, status: open ? ("opened" as const) : ("waiting" as const) };
      }),
  };
}

export interface NewBooking {
  customer_id: string;
  therapist_id: string;
  treatment_id: string;
  date: string;
  hour_slot: number;
  source?: Booking["source"];
  payment?: BookingPayment;
}

export const store = {
  get: () => state,
  /** Replace all data with fresh sample data (dates are recalculated from today). */
  reset() {
    state = buildSeedState();
    persist();
  },
  signIn(userId: string) {
    state = { ...state, session: { userId } };
    persist();
  },
  signOut() {
    state = { ...state, session: { userId: null } };
    persist();
  },
  signUp(u: Omit<User, "id">): Result<{ user: User }> {
    const problem = validateUserFields(state, u);
    if (problem) return fail(problem);
    const user: User = { ...u, full_name: u.full_name.trim(), email: u.email.trim(), id: uid() };
    state = { ...state, users: [...state.users, user], session: { userId: user.id } };
    persist();
    return { ok: true, user };
  },
  addUser(u: Omit<User, "id">): Result<{ user: User }> {
    const problem = validateUserFields(state, u);
    if (problem) return fail(problem);
    const user: User = { ...u, full_name: u.full_name.trim(), email: u.email.trim(), id: uid() };
    state = { ...state, users: [...state.users, user] };
    persist();
    return { ok: true, user };
  },
  updateUser(id: string, patch: Partial<User>): Result {
    const problem = validateUserFields(state, patch, id);
    if (problem) return fail(problem);
    state = { ...state, users: state.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) };
    persist();
    return { ok: true };
  },
  approveTherapist(id: string, approved: boolean) {
    state = { ...state, users: state.users.map((u) => (u.id === id ? { ...u, approved } : u)) };
    persist();
  },
  addTreatment(t: Omit<Treatment, "id">) {
    state = { ...state, treatments: [...state.treatments, { ...t, id: uid() }] };
    persist();
  },
  updateTreatment(id: string, patch: Partial<Treatment>) {
    state = {
      ...state,
      treatments: state.treatments.map((t) => (t.id === id ? { ...t, ...patch } : t)),
    };
    persist();
  },
  /** Open or close one hour. Refused when closing an hour that has a live booking. */
  toggleAvailability(therapist_id: string, date: string, hour_slot: number): Result {
    if (isDateLocked(state, date)) return fail("This period is locked by management.");
    if (isOnTimeOff(state, therapist_id, date)) return fail("You have time off on this day.");
    const existing = state.availability.find(
      (a) => a.therapist_id === therapist_id && a.date === date && a.hour_slot === hour_slot,
    );
    if (existing) {
      if (slotIsBooked(state, therapist_id, date, hour_slot)) {
        return fail("This hour has a booking. Ask the manager to move or cancel it first.");
      }
      state = { ...state, availability: state.availability.filter((a) => a.id !== existing.id) };
    } else {
      state = {
        ...state,
        availability: [
          ...state.availability,
          { id: uid(), therapist_id, date, hour_slot, is_available: true },
        ],
      };
    }
    persist();
    return { ok: true };
  },
  /** Open or close many hours at once. Hours that have a live booking are never closed. */
  bulkSetAvailability(
    therapist_id: string,
    entries: Array<{ date: string; hour_slot: number }>,
    on: boolean,
  ): { skippedBooked: number } {
    entries = entries.filter(
      (e) => !isDateLocked(state, e.date) && !isOnTimeOff(state, therapist_id, e.date),
    );
    const matches = (a: Availability) =>
      a.therapist_id === therapist_id &&
      entries.some((e) => e.date === a.date && e.hour_slot === a.hour_slot);
    let skippedBooked = 0;
    let kept = state.availability;
    let toAdd = entries;
    if (on) {
      kept = state.availability.filter((a) => !matches(a));
    } else {
      const protectedKeys = new Set<string>();
      for (const e of entries) {
        if (slotIsBooked(state, therapist_id, e.date, e.hour_slot)) {
          protectedKeys.add(`${e.date}|${e.hour_slot}`);
          skippedBooked++;
        }
      }
      kept = state.availability.filter(
        (a) => !(matches(a) && !protectedKeys.has(`${a.date}|${a.hour_slot}`)),
      );
      toAdd = [];
    }
    const added = toAdd.map((e) => ({
      id: uid(),
      therapist_id,
      date: e.date,
      hour_slot: e.hour_slot,
      is_available: true,
    }));
    state = { ...state, availability: [...kept, ...added] };
    persist();
    return { skippedBooked };
  },
  /** Create a booking. Refused unless the therapist can really take it (see checkTherapistFor). */
  createBooking(b: NewBooking): Result<{ booking: Booking }> {
    const treatment = state.treatments.find((t) => t.id === b.treatment_id);
    if (!treatment || !treatment.active) return fail("That treatment is not available.");
    const customer = state.users.find((u) => u.id === b.customer_id && u.role === "customer");
    if (!customer) return fail("Choose a customer.");
    const therapist = state.users.find((u) => u.id === b.therapist_id);
    if (!therapist) return fail("Choose a therapist.");
    const check = checkTherapistFor(state, therapist, b.date, b.hour_slot, treatment, {
      requireQualification: qualificationRequired(state, treatment),
    });
    if (!check.ok) return check;
    const slots = slotsForTreatment(treatment);
    const booking: Booking = {
      ...b,
      id: uid(),
      duration_slots: slots,
      room_id: pickRoom(state, b.date, b.hour_slot, slots)?.id,
      source: b.source ?? "online",
      status: "confirmed",
      created_at: new Date().toISOString(),
    };
    state = { ...state, bookings: [...state.bookings, booking] };
    persist();
    return { ok: true, booking };
  },
  /** Move a booking to another therapist. Refused if that therapist cannot take it. */
  reassignBooking(id: string, therapistId: string): Result {
    const booking = state.bookings.find((b) => b.id === id);
    if (!booking) return fail("Booking not found.");
    const therapist = state.users.find((u) => u.id === therapistId);
    if (!therapist) return fail("Choose a therapist.");
    const treatment = state.treatments.find((t) => t.id === booking.treatment_id);
    const check = checkTherapistFor(state, therapist, booking.date, booking.hour_slot, treatment, {
      requireQualification: qualificationRequired(state, treatment),
      ignoreBookingId: id,
    });
    if (!check.ok) return check;
    state = {
      ...state,
      bookings: state.bookings.map((b) => (b.id === id ? { ...b, therapist_id: therapistId } : b)),
    };
    persist();
    return { ok: true };
  },
  cancelBooking(id: string) {
    state = {
      ...state,
      bookings: state.bookings.map((b) => (b.id === id ? { ...b, status: "cancelled" } : b)),
    };
    refreshWaitlist();
    persist();
  },
  /** Move a booking to another date or hour, keeping the therapist when possible. */
  rescheduleBooking(
    id: string,
    date: string,
    hour_slot: number,
    therapistId?: string,
  ): Result<{ booking: Booking }> {
    const booking = state.bookings.find((b) => b.id === id);
    if (!booking || booking.status !== "confirmed") return fail("Booking not found.");
    if (isBookingCompleted(state, booking)) return fail("That booking has already taken place.");
    const treatment = state.treatments.find((t) => t.id === booking.treatment_id);
    const wanted = therapistId ?? booking.therapist_id;
    const candidates = [
      state.users.find((u) => u.id === wanted),
      ...(therapistId ? [] : availableTherapistsAt(state, date, hour_slot, treatment, id)),
    ].filter((u): u is User => !!u);
    let lastFailure: Failure = fail("No therapist is available at that time.");
    for (const therapist of candidates) {
      const check = checkTherapistFor(state, therapist, date, hour_slot, treatment, {
        requireQualification: qualificationRequired(state, treatment),
        ignoreBookingId: id,
      });
      if (!check.ok) {
        lastFailure = check;
        continue;
      }
      const slots = slotsForTreatment(treatment);
      const moved: Booking = {
        ...booking,
        date,
        hour_slot,
        therapist_id: therapist.id,
        duration_slots: slots,
        room_id: pickRoom(state, date, hour_slot, slots, id)?.id,
      };
      state = { ...state, bookings: state.bookings.map((b) => (b.id === id ? moved : b)) };
      refreshWaitlist();
      persist();
      return { ok: true, booking: moved };
    }
    return lastFailure;
  },
  /** A customer who phoned or walked in. Email is optional. */
  addWalkInCustomer(c: {
    full_name: string;
    phone: string;
    email?: string;
  }): Result<{ user: User }> {
    if (!c.full_name.trim()) return fail("Please enter a name.");
    if (!c.phone.trim() && !c.email?.trim())
      return fail("Please enter a phone number or an email.");
    const email = c.email?.trim() ?? "";
    if (email) {
      const problem = validateUserFields(state, { email });
      if (problem) return fail(problem);
    }
    const user: User = {
      id: uid(),
      role: "customer",
      full_name: c.full_name.trim(),
      phone: c.phone.trim(),
      email,
    };
    state = { ...state, users: [...state.users, user] };
    persist();
    return { ok: true, user };
  },
  joinWaitlist(customer_id: string, treatment_id: string, date: string): Result {
    if (date < todayISO()) return fail("Choose a date that has not passed.");
    const dup = state.waitlist.some(
      (w) => w.customer_id === customer_id && w.treatment_id === treatment_id && w.date === date,
    );
    if (dup) return fail("You are already on the waitlist for this day.");
    state = {
      ...state,
      waitlist: [
        ...state.waitlist,
        {
          id: uid(),
          customer_id,
          treatment_id,
          date,
          status: "waiting",
          created_at: new Date().toISOString(),
        },
      ],
    };
    refreshWaitlist();
    persist();
    return { ok: true };
  },
  leaveWaitlist(id: string) {
    state = { ...state, waitlist: state.waitlist.filter((w) => w.id !== id) };
    persist();
  },
  addRoom(name: string): Result {
    if (!name.trim()) return fail("Give the room a name.");
    if (state.rooms.some((r) => norm(r.name) === norm(name)))
      return fail("That room already exists.");
    state = { ...state, rooms: [...state.rooms, { id: uid(), name: name.trim() }] };
    persist();
    return { ok: true };
  },
  /** Removing a room is refused if it would leave fewer rooms than a future booking needs. */
  removeRoom(id: string): Result {
    const rooms = state.rooms.filter((r) => r.id !== id);
    const today = todayISO();
    const tight = state.bookings
      .filter((b) => b.status === "confirmed" && b.date >= today)
      .some((b) =>
        hoursOf(b.hour_slot, bookingSlots(state, b)).some(
          (h) => roomsInUse(state, b.date, h) > rooms.length,
        ),
      );
    if (rooms.length > 0 && tight) {
      return fail("Upcoming bookings need this room. Move or cancel them first.");
    }
    state = { ...state, rooms };
    persist();
    return { ok: true };
  },
  updateSettings(patch: Partial<Settings>): Result {
    const next = { ...state.settings, ...patch };
    if (!(next.payPerMinute >= 0 && next.payPerMinute <= 100)) {
      return fail("Pay per minute must be between 0 and 100.");
    }
    if (!(next.deadlineHour >= 0 && next.deadlineHour <= 23))
      return fail("Choose an hour from 0 to 23.");
    state = { ...state, settings: next };
    persist();
    return { ok: true };
  },
  addInboxMessage(m: { name: string; email: string; phone?: string; message: string }) {
    state = {
      ...state,
      inbox: [
        { ...m, id: uid(), created_at: new Date().toISOString(), read: false },
        ...state.inbox,
      ].slice(0, 100),
    };
    persist();
  },
  markInboxRead(id: string, read = true) {
    state = { ...state, inbox: state.inbox.map((m) => (m.id === id ? { ...m, read } : m)) };
    persist();
  },
  removeInboxMessage(id: string) {
    state = { ...state, inbox: state.inbox.filter((m) => m.id !== id) };
    persist();
  },
  confirmWeek(therapist_id: string, week_start: string) {
    const existing = state.confirmations.find(
      (c) => c.therapist_id === therapist_id && c.week_start === week_start,
    );
    if (existing) return;
    state = {
      ...state,
      confirmations: [
        ...state.confirmations,
        { id: uid(), therapist_id, week_start, confirmed_at: new Date().toISOString() },
      ],
    };
    persist();
  },
  addLock(start_date: string, end_date: string, reason?: string) {
    state = {
      ...state,
      locks: [
        ...state.locks,
        { id: uid(), start_date, end_date, reason, created_at: new Date().toISOString() },
      ],
    };
    persist();
  },
  removeLock(id: string) {
    state = { ...state, locks: state.locks.filter((l) => l.id !== id) };
    persist();
  },
  /** Copy one week's open hours onto another, skipping locked days and time off. */
  copyWeek(therapist_id: string, fromWeek: string, toWeek: string): Result<{ copied: number }> {
    const hours = weekHours(state, therapist_id, fromWeek);
    if (hours.length === 0) return fail("The week you are copying from has no open hours.");
    const shift = (d: string) => addDaysISO(toWeek, daysBetween(fromWeek, d));
    const entries = hours.map((h) => ({ date: shift(h.date), hour_slot: h.hour_slot }));
    const target = Array.from({ length: 7 }, (_, i) => addDaysISO(toWeek, i));
    const clear = target.flatMap((date) => HOUR_SLOTS.map((hour_slot) => ({ date, hour_slot })));
    store.bulkSetAvailability(therapist_id, clear, false);
    const usable = entries.filter(
      (e) => !isDateLocked(state, e.date) && !isOnTimeOff(state, therapist_id, e.date),
    );
    store.bulkSetAvailability(therapist_id, usable, true);
    return { ok: true, copied: usable.length };
  },
  /** Remember a week as the therapist's usual week. */
  savePattern(therapist_id: string, fromWeek: string): Result<{ hours: number }> {
    const hours = weekHours(state, therapist_id, fromWeek);
    if (hours.length === 0) return fail("That week has no open hours to save.");
    const days: Record<number, number[]> = {};
    for (const h of hours) {
      const idx = daysBetween(fromWeek, h.date);
      (days[idx] ??= []).push(h.hour_slot);
    }
    state = {
      ...state,
      patterns: [
        ...state.patterns.filter((p) => p.therapist_id !== therapist_id),
        { therapist_id, days },
      ],
    };
    persist();
    return { ok: true, hours: hours.length };
  },
  /** Open the saved usual week on the given week. */
  applyPattern(therapist_id: string, toWeek: string): Result<{ opened: number }> {
    const pattern = state.patterns.find((p) => p.therapist_id === therapist_id);
    if (!pattern) return fail("Save your usual week first.");
    const entries = Object.entries(pattern.days).flatMap(([idx, hrs]) =>
      hrs.map((hour_slot) => ({ date: addDaysISO(toWeek, Number(idx)), hour_slot })),
    );
    const usable = entries.filter(
      (e) => !isDateLocked(state, e.date) && !isOnTimeOff(state, therapist_id, e.date),
    );
    store.bulkSetAvailability(therapist_id, usable, true);
    return { ok: true, opened: usable.length };
  },
  /**
   * Record time off. Free hours in the range are closed. Existing bookings are not touched; the
   * count is returned so the manager can move them.
   */
  addTimeOff(
    therapist_id: string,
    start_date: string,
    end_date: string,
    reason?: string,
  ): Result<{ bookingsInRange: number }> {
    if (!start_date || !end_date || end_date < start_date)
      return fail("Choose a valid date range.");
    state = {
      ...state,
      timeOff: [...state.timeOff, { id: uid(), therapist_id, start_date, end_date, reason }],
    };
    const closing = state.availability.filter(
      (a) =>
        a.therapist_id === therapist_id &&
        a.date >= start_date &&
        a.date <= end_date &&
        !slotIsBooked(state, therapist_id, a.date, a.hour_slot),
    );
    const gone = new Set(closing.map((a) => a.id));
    state = { ...state, availability: state.availability.filter((a) => !gone.has(a.id)) };
    const bookingsInRange = state.bookings.filter(
      (b) =>
        b.therapist_id === therapist_id &&
        b.status === "confirmed" &&
        b.date >= start_date &&
        b.date <= end_date,
    ).length;
    persist();
    return { ok: true, bookingsInRange };
  },
  removeTimeOff(id: string) {
    state = { ...state, timeOff: state.timeOff.filter((t) => t.id !== id) };
    persist();
  },
  /** Send reminders to therapists who have not confirmed the week. Email is simulated, WhatsApp is a placeholder. */
  sendNudges(week_start: string, kind: "nudge" | "deadline" = "nudge", now: Date = new Date()) {
    const pending = submissionBoard(state, week_start, now).filter(
      (r) => r.status === "pending" || r.status === "overdue",
    );
    const sent_at = now.toISOString();
    const logs: ReminderLog[] = pending.flatMap((r) => [
      {
        id: uid(),
        therapist_id: r.therapist.id,
        week_start,
        channel: "email" as const,
        kind,
        status: "simulated" as const,
        sent_at,
      },
      {
        id: uid(),
        therapist_id: r.therapist.id,
        week_start,
        channel: "whatsapp" as const,
        kind,
        status: "placeholder" as const,
        sent_at,
      },
    ]);
    state = { ...state, reminders: [...logs, ...state.reminders].slice(0, 200) };
    persist();
    return { therapists: pending.length };
  },
  /** Lock every day of a week so therapists can no longer change it. */
  lockWeek(week_start: string, reason = "Week closed by management") {
    store.addLock(week_start, addDaysISO(week_start, 6), reason);
  },
};

export const currentUser = (s: State): User | null =>
  s.session.userId ? (s.users.find((u) => u.id === s.session.userId) ?? null) : null;

export { weekStartISO } from "@/lib/dates";

export function isDateLocked(s: State, date: string): boolean {
  return s.locks.some((l) => date >= l.start_date && date <= l.end_date);
}

export function hasConfirmedWeek(s: State, therapist_id: string, week_start: string): boolean {
  return s.confirmations.some(
    (c) => c.therapist_id === therapist_id && c.week_start === week_start,
  );
}

export function isOnTimeOff(s: State, therapist_id: string, date: string): boolean {
  return s.timeOff.some(
    (t) => t.therapist_id === therapist_id && date >= t.start_date && date <= t.end_date,
  );
}

/** Open hours a therapist has in the 7 days from `weekStart`. */
export function weekHours(s: State, therapist_id: string, weekStart: string) {
  const end = addDaysISO(weekStart, 6);
  return s.availability.filter(
    (a) => a.therapist_id === therapist_id && a.date >= weekStart && a.date <= end,
  );
}

/** Moment (local time) by which the week starting `weekStart` should be confirmed. */
export function submissionDeadline(
  weekStart: string,
  cfg: { weekday: number; hour: number } = appConfig.submissionDeadline,
): Date {
  const { weekday, hour } = cfg;
  // Latest such weekday before the week starts (Monday = 1 ... Sunday = 0).
  const monday = parseISODate(weekStart);
  const back = (monday.getDay() - weekday + 7) % 7 || 7;
  const d = new Date(monday);
  d.setDate(d.getDate() - back);
  d.setHours(hour, 0, 0, 0);
  return d;
}

export type SubmissionStatus = "submitted" | "pending" | "overdue" | "away";

export interface SubmissionRow {
  therapist: User;
  status: SubmissionStatus;
  hoursOpen: number;
  confirmedAt: string | null;
  lastReminder: string | null;
}

/** Who has told management their availability for a week, who has not, and who is overdue. */
export function submissionBoard(
  s: State,
  weekStart: string,
  now: Date = new Date(),
): SubmissionRow[] {
  const deadline = submissionDeadline(weekStart, {
    weekday: s.settings.deadlineWeekday,
    hour: s.settings.deadlineHour,
  });
  const days = Array.from({ length: 7 }, (_, i) => addDaysISO(weekStart, i));
  return s.users
    .filter((u) => u.role === "therapist" && u.approved)
    .map((therapist) => {
      const conf = s.confirmations.find(
        (c) => c.therapist_id === therapist.id && c.week_start === weekStart,
      );
      const away = days.every((d) => isOnTimeOff(s, therapist.id, d));
      const reminders = s.reminders
        .filter((r) => r.therapist_id === therapist.id && r.week_start === weekStart)
        .map((r) => r.sent_at)
        .sort();
      let status: SubmissionStatus;
      if (away) status = "away";
      else if (conf) status = "submitted";
      else status = now.getTime() > deadline.getTime() ? "overdue" : "pending";
      return {
        therapist,
        status,
        hoursOpen: weekHours(s, therapist.id, weekStart).length,
        confirmedAt: conf?.confirmed_at ?? null,
        lastReminder: reminders.length ? reminders[reminders.length - 1] : null,
      };
    })
    .sort((a, b) => a.therapist.full_name.localeCompare(b.therapist.full_name));
}

export interface LiveSummary {
  hours: string;
  treatments: Array<{
    title: string;
    description: string;
    duration_minutes: number;
    price: number;
    /** Next open times, soonest first, e.g. "2026-12-21 10:00 AM – 11:00 AM". */
    nextTimes: string[];
  }>;
}

/** A small snapshot of what is really bookable, sent with chat messages so the concierge can answer from live data. */
export function liveSummary(s: State, now: Date = new Date(), perTreatment = 3): LiveSummary {
  const today = todayISO(now);
  const first = HOUR_SLOTS[0];
  const last = HOUR_SLOTS[HOUR_SLOTS.length - 1];
  return {
    hours: `${formatHour(first)} to ${formatHour(last + 1)}`,
    treatments: s.treatments
      .filter((t) => t.active)
      .slice(0, 20)
      .map((t) => {
        const nextTimes: string[] = [];
        for (let d = 0; d < 14 && nextTimes.length < perTreatment; d++) {
          const date = addDaysISO(today, d);
          for (const h of HOUR_SLOTS) {
            if (nextTimes.length >= perTreatment) break;
            if (availableTherapistsAt(s, date, h, t, undefined, now).length > 0) {
              nextTimes.push(`${date} ${formatRange(h, slotsForTreatment(t), t.duration_minutes)}`);
            }
          }
        }
        return {
          title: t.title,
          description: t.description,
          duration_minutes: t.duration_minutes,
          price: t.price,
          nextTimes,
        };
      }),
  };
}

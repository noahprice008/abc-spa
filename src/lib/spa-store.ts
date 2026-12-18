import { useSyncExternalStoreWithSelector } from "use-sync-external-store/shim/with-selector";
import { appConfig } from "@/lib/config";
import { createBrowserAdapter } from "@/lib/data-adapter";
import {
  addDaysISO,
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

export interface State {
  session: { userId: string | null };
  users: User[];
  treatments: Treatment[];
  availability: Availability[];
  bookings: Booking[];
  confirmations: WeekConfirmation[];
  locks: AvailabilityLock[];
}

/** Outcome of an action that can be refused. `reason` is safe to show to the user. */
export type Failure = { ok: false; reason: string };
export type Result<T extends object = object> = ({ ok: true } & T) | Failure;

const fail = (reason: string): Failure => ({ ok: false, reason });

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
export const formatRange = (hour: number, slots: number) =>
  `${formatHour(hour)} – ${formatHour(hour + slots)}`;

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

const seedUsers: User[] = [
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
    duration_minutes: 60,
    price: 145,
    active: true,
  },
  {
    id: "t_swed",
    title: "Swedish Massage",
    description: "Long, flowing strokes to soothe and relax the body.",
    duration_minutes: 60,
    price: 125,
    active: true,
  },
  {
    id: "t_facial",
    title: "Signature Facial",
    description: "Custom-blended botanicals for a luminous glow.",
    duration_minutes: 60,
    price: 165,
    active: true,
  },
  {
    id: "t_aroma",
    title: "Aromatherapy Ritual",
    description: "Warm essential oil blends chosen for your mood.",
    duration_minutes: 60,
    price: 135,
    active: true,
  },
  {
    id: "t_stone",
    title: "Hot Stone Therapy",
    description: "Basalt stones melt tension and calm the mind.",
    duration_minutes: 60,
    price: 155,
    active: true,
  },
  {
    id: "t_pren",
    title: "Prenatal Massage",
    description: "Gentle, safe bodywork for expectant mothers.",
    duration_minutes: 60,
    price: 140,
    active: true,
  },
  {
    id: "t_sports",
    title: "Sports Massage",
    description: "Deep, focused work for athletes and active bodies. A longer 90-minute session.",
    duration_minutes: 90,
    price: 185,
    active: true,
  },
  {
    id: "t_shiatsu",
    title: "Shiatsu",
    description: "Finger-pressure bodywork that restores balance and energy flow.",
    duration_minutes: 60,
    price: 130,
    active: true,
  },
  {
    id: "t_reflex",
    title: "Reflexology",
    description: "A focused 45-minute foot and hand treatment for deep relaxation.",
    duration_minutes: 45,
    price: 95,
    active: true,
  },
];

const SEED_THERAPIST_IDS = ["u_t1", "u_t2", "u_t3", "u_t4", "u_t5"];

function buildSeedAvailability(): Availability[] {
  const today = todayISO();
  const out: Availability[] = [];
  let n = 0;
  SEED_THERAPIST_IDS.forEach((tid) => {
    for (let d = -7; d < 14; d++) {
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
  const customers = seedUsers.filter((u) => u.role === "customer").map((u) => u.id);
  const therapists = seedUsers.filter((u) => u.role === "therapist");
  const today = todayISO(now);
  const base: State = {
    session: { userId: null },
    users: seedUsers,
    treatments: seedTreatments,
    availability,
    bookings: [],
    confirmations: [],
    locks: [],
  };
  const out: Booking[] = [];
  let seed = 7;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  for (let attempt = 0; attempt < 400 && out.length < 18; attempt++) {
    const dOff = Math.floor(rand() * 14) - 5;
    const h = HOUR_SLOTS[Math.floor(rand() * HOUR_SLOTS.length)];
    const treatment = seedTreatments[Math.floor(rand() * seedTreatments.length)];
    const therapist = therapists[Math.floor(rand() * therapists.length)];
    const customer = customers[Math.floor(rand() * customers.length)];
    const date = addDaysISO(today, dOff);
    const check = checkTherapistFor({ ...base, bookings: out }, therapist, date, h, treatment, {
      allowPast: true,
      requireQualification: true,
    });
    if (!check.ok) continue;
    out.push({
      id: `bk${out.length + 1}`,
      customer_id: customer,
      therapist_id: therapist.id,
      treatment_id: treatment.id,
      date,
      hour_slot: h,
      duration_slots: slotsForTreatment(treatment),
      status: date < today ? "completed" : "confirmed",
      created_at: now.toISOString(),
    });
  }
  return out;
}

function buildSeedState(): State {
  const availability = buildSeedAvailability();
  return {
    session: { userId: null },
    users: seedUsers,
    treatments: seedTreatments,
    availability,
    bookings: buildSeedBookings(availability, new Date()),
    confirmations: [],
    locks: [],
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
  return { ok: true };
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

// v5: durations, three new treatments, local-time dates in the sample data.
const STORAGE_KEY = "abcspa.state.v5";
const adapter = createBrowserAdapter<State>(STORAGE_KEY);

function load(): State {
  const saved = adapter.load();
  if (saved) {
    const seed = buildSeedState();
    return {
      session: saved.session ?? { userId: null },
      users: saved.users ?? seed.users,
      treatments: saved.treatments ?? seed.treatments,
      availability: saved.availability ?? seed.availability,
      bookings: saved.bookings ?? seed.bookings,
      confirmations: saved.confirmations ?? [],
      locks: saved.locks ?? [],
    };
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

export interface NewBooking {
  customer_id: string;
  therapist_id: string;
  treatment_id: string;
  date: string;
  hour_slot: number;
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
    const booking: Booking = {
      ...b,
      id: uid(),
      duration_slots: slotsForTreatment(treatment),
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

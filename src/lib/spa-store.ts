import { useSyncExternalStoreWithSelector } from "use-sync-external-store/shim/with-selector";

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
  hour_slot: number; // 9..17
  is_available: boolean;
}

export interface Booking {
  id: string;
  customer_id: string;
  therapist_id: string;
  treatment_id: string;
  date: string;
  hour_slot: number;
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
  end_date: string;   // YYYY-MM-DD inclusive
  reason?: string;
  created_at: string;
}

interface State {
  session: { userId: string | null };
  users: User[];
  treatments: Treatment[];
  availability: Availability[];
  bookings: Booking[];
  confirmations: WeekConfirmation[];
  locks: AvailabilityLock[];
}

const uid = () => Math.random().toString(36).slice(2, 10);
const today = new Date();
const dstr = (offset: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + offset);
  return d.toISOString().slice(0, 10);
};

const seedUsers: User[] = [
  { id: "u_admin_noah", email: "noahprice.ai@gmail.com", full_name: "Noah Price", phone: "+1 555 0001", role: "admin" },
  { id: "u_admin", email: "admin@abcspa.com", full_name: "Isabella Chen", phone: "+1 555 0100", role: "admin" },
  { id: "u_cust", email: "sarah@example.com", full_name: "Sarah Johnson", phone: "+1 555 0110", role: "customer" },
  { id: "u_c2", email: "emma.wright@example.com", full_name: "Emma Wright", phone: "+1 555 0111", role: "customer" },
  { id: "u_c3", email: "michael.tan@example.com", full_name: "Michael Tan", phone: "+1 555 0112", role: "customer" },
  { id: "u_c4", email: "olivia.diaz@example.com", full_name: "Olivia Diaz", phone: "+1 555 0113", role: "customer" },
  { id: "u_c5", email: "james.kim@example.com", full_name: "James Kim", phone: "+1 555 0114", role: "customer" },
  { id: "u_c6", email: "sophia.lee@example.com", full_name: "Sophia Lee", phone: "+1 555 0115", role: "customer" },
  { id: "u_t1", email: "amelia@abcspa.com", full_name: "Amelia Rivers", phone: "+1 555 0201", role: "therapist", bio: "10 years of holistic bodywork.", specialties: ["Deep Tissue", "Aromatherapy"], approved: true },
  { id: "u_t2", email: "noah@abcspa.com", full_name: "Noah Bennett", phone: "+1 555 0202", role: "therapist", bio: "Certified esthetician and facialist.", specialties: ["Signature Facial", "Hot Stone"], approved: true },
  { id: "u_t3", email: "lily@abcspa.com", full_name: "Lily Park", phone: "+1 555 0203", role: "therapist", bio: "Prenatal & Swedish massage specialist.", specialties: ["Swedish Massage", "Prenatal"], approved: true },
  { id: "u_t4", email: "mia@abcspa.com", full_name: "Mia Suzuki", phone: "+1 555 0204", role: "therapist", bio: "Shiatsu and reflexology expert.", specialties: ["Shiatsu", "Reflexology"], approved: true },
  { id: "u_t5", email: "ethan@abcspa.com", full_name: "Ethan Cole", phone: "+1 555 0205", role: "therapist", bio: "Sports massage specialist.", specialties: ["Sports", "Deep Tissue"], approved: true },
];

const seedTreatments: Treatment[] = [
  { id: "t_deep", title: "Deep Tissue Massage", description: "Targeted pressure to release chronic muscle tension.", duration_minutes: 60, price: 145, active: true },
  { id: "t_swed", title: "Swedish Massage", description: "Long, flowing strokes to soothe and relax the body.", duration_minutes: 60, price: 125, active: true },
  { id: "t_facial", title: "Signature Facial", description: "Custom-blended botanicals for a luminous glow.", duration_minutes: 60, price: 165, active: true },
  { id: "t_aroma", title: "Aromatherapy Ritual", description: "Warm essential oil blends chosen for your mood.", duration_minutes: 60, price: 135, active: true },
  { id: "t_stone", title: "Hot Stone Therapy", description: "Basalt stones melt tension and calm the mind.", duration_minutes: 60, price: 155, active: true },
  { id: "t_pren", title: "Prenatal Massage", description: "Gentle, safe bodywork for expectant mothers.", duration_minutes: 60, price: 140, active: true },
];

const seedAvailability: Availability[] = [];
["u_t1", "u_t2", "u_t3", "u_t4", "u_t5"].forEach((tid) => {
  for (let d = 0; d < 7; d++) {
    for (let h = 9; h <= 17; h++) {
      if ((h + d) % 3 !== 0) {
        seedAvailability.push({ id: uid(), therapist_id: tid, date: dstr(d), hour_slot: h, is_available: true });
      }
    }
  }
});

const seedBookings: Booking[] = (() => {
  const customers = ["u_cust", "u_c2", "u_c3", "u_c4", "u_c5", "u_c6"];
  const therapistIds = ["u_t1", "u_t2", "u_t3", "u_t4", "u_t5"];
  const treatmentIds = ["t_deep", "t_swed", "t_facial", "t_aroma", "t_stone", "t_pren"];
  const arr: Booking[] = [];
  const taken = new Set<string>();
  let seed = 7;
  const rand = () => { seed = (seed * 9301 + 49297) % 233280; return seed / 233280; };
  for (let i = 0; i < 18; i++) {
    const dOff = Math.floor(rand() * 12) - 4;
    const h = 9 + Math.floor(rand() * 9);
    const tid = therapistIds[Math.floor(rand() * therapistIds.length)];
    const key = `${tid}-${dOff}-${h}`;
    if (taken.has(key)) continue;
    taken.add(key);
    arr.push({
      id: uid(),
      customer_id: customers[Math.floor(rand() * customers.length)],
      therapist_id: tid,
      treatment_id: treatmentIds[Math.floor(rand() * treatmentIds.length)],
      date: dstr(dOff),
      hour_slot: h,
      status: dOff < 0 ? "completed" : "confirmed",
      created_at: new Date().toISOString(),
    });
  }
  return arr;
})();

const STORAGE_KEY = "abcspa.state.v3";

function load(): State {
  if (typeof window === "undefined") {
    return { session: { userId: null }, users: seedUsers, treatments: seedTreatments, availability: seedAvailability, bookings: seedBookings, confirmations: [], locks: [] };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<State>;
      return {
        session: parsed.session ?? { userId: null },
        users: parsed.users ?? seedUsers,
        treatments: parsed.treatments ?? seedTreatments,
        availability: parsed.availability ?? seedAvailability,
        bookings: parsed.bookings ?? seedBookings,
        confirmations: parsed.confirmations ?? [],
        locks: parsed.locks ?? [],
      };
    }
  } catch {}
  return { session: { userId: null }, users: seedUsers, treatments: seedTreatments, availability: seedAvailability, bookings: seedBookings, confirmations: [], locks: [] };
}

let state: State = load();
const listeners = new Set<() => void>();

function persist() {
  if (typeof window !== "undefined") {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch {}
  }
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
    if (!Object.is((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])) return false;
  }
  return true;
}

const getState = () => state;

export function useSpaStore<T>(selector: (s: State) => T): T {
  return useSyncExternalStoreWithSelector(
    subscribe,
    getState,
    getState,
    selector,
    shallowEqual,
  );
}

export const store = {
  get: () => state,
  reset() { state = { session: { userId: null }, users: seedUsers, treatments: seedTreatments, availability: seedAvailability, bookings: seedBookings, confirmations: [], locks: [] }; persist(); },
  signIn(userId: string) { state = { ...state, session: { userId } }; persist(); },
  signOut() { state = { ...state, session: { userId: null } }; persist(); },
  signUp(u: Omit<User, "id">) {
    const user: User = { ...u, id: uid() };
    state = { ...state, users: [...state.users, user], session: { userId: user.id } };
    persist();
    return user;
  },
  addUser(u: Omit<User, "id">) {
    const user: User = { ...u, id: uid() };
    state = { ...state, users: [...state.users, user] };
    persist();
    return user;
  },
  updateUser(id: string, patch: Partial<User>) {
    state = { ...state, users: state.users.map((u) => (u.id === id ? { ...u, ...patch } : u)) };
    persist();
  },
  approveTherapist(id: string, approved: boolean) { this.updateUser(id, { approved }); },
  addTreatment(t: Omit<Treatment, "id">) {
    state = { ...state, treatments: [...state.treatments, { ...t, id: uid() }] };
    persist();
  },
  updateTreatment(id: string, patch: Partial<Treatment>) {
    state = { ...state, treatments: state.treatments.map((t) => (t.id === id ? { ...t, ...patch } : t)) };
    persist();
  },
  toggleAvailability(therapist_id: string, date: string, hour_slot: number) {
    const existing = state.availability.find((a) => a.therapist_id === therapist_id && a.date === date && a.hour_slot === hour_slot);
    if (existing) {
      state = { ...state, availability: state.availability.filter((a) => a.id !== existing.id) };
    } else {
      state = { ...state, availability: [...state.availability, { id: uid(), therapist_id, date, hour_slot, is_available: true }] };
    }
    persist();
  },
  bulkSetAvailability(therapist_id: string, entries: Array<{ date: string; hour_slot: number }>, on: boolean) {
    let av = state.availability.filter((a) => !(a.therapist_id === therapist_id && entries.some((e) => e.date === a.date && e.hour_slot === a.hour_slot)));
    if (on) {
      av = [...av, ...entries.map((e) => ({ id: uid(), therapist_id, date: e.date, hour_slot: e.hour_slot, is_available: true }))];
    }
    state = { ...state, availability: av };
    persist();
  },
  createBooking(b: Omit<Booking, "id" | "created_at" | "status"> & { status?: BookingStatus }) {
    const booking: Booking = { ...b, id: uid(), status: b.status ?? "confirmed", created_at: new Date().toISOString() };
    state = { ...state, bookings: [...state.bookings, booking] };
    persist();
    return booking;
  },
  updateBooking(id: string, patch: Partial<Booking>) {
    state = { ...state, bookings: state.bookings.map((b) => (b.id === id ? { ...b, ...patch } : b)) };
    persist();
  },
  cancelBooking(id: string) { this.updateBooking(id, { status: "cancelled" }); },
  confirmWeek(therapist_id: string, week_start: string) {
    const existing = state.confirmations.find((c) => c.therapist_id === therapist_id && c.week_start === week_start);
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

/** Available therapists for a specific date/hour slot (approved, has availability, not double-booked). */
export function availableTherapistsAt(s: State, date: string, hour: number): User[] {
  return s.users.filter((u) => {
    if (u.role !== "therapist" || !u.approved) return false;
    const hasAvail = s.availability.some((a) => a.therapist_id === u.id && a.date === date && a.hour_slot === hour);
    if (!hasAvail) return false;
    const conflict = s.bookings.some((b) => b.therapist_id === u.id && b.date === date && b.hour_slot === hour && b.status !== "cancelled");
    return !conflict;
  });
}

export const HOUR_SLOTS = [9, 10, 11, 12, 13, 14, 15, 16, 17];
export const formatHour = (h: number) => {
  const suffix = h >= 12 ? "PM" : "AM";
  const hh = h % 12 === 0 ? 12 : h % 12;
  return `${hh}:00 ${suffix}`;
};

export const currentUser = (s: State): User | null =>
  s.session.userId ? s.users.find((u) => u.id === s.session.userId) ?? null : null;

/** ISO date (YYYY-MM-DD) for the Monday of the week containing `date`. */
export function weekStartISO(date: Date | string): string {
  const d = typeof date === "string" ? new Date(date) : new Date(date);
  const day = d.getDay(); // 0 Sun..6 Sat
  const diff = (day === 0 ? -6 : 1 - day);
  d.setDate(d.getDate() + diff);
  return d.toISOString().slice(0, 10);
}

export function isDateLocked(s: State, date: string): boolean {
  return s.locks.some((l) => date >= l.start_date && date <= l.end_date);
}

export function hasConfirmedWeek(s: State, therapist_id: string, week_start: string): boolean {
  return s.confirmations.some((c) => c.therapist_id === therapist_id && c.week_start === week_start);
}
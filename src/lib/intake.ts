import { z } from "zod";

/**
 * The client intake. Every new client of this project answers these questions, and the
 * answers become the draft of their config.ts. Names, treatments and photos are collected
 * after the build, not here.
 */
export const CURRENCIES = ["USD", "GBP", "CAD", "ILS", "EUR"] as const;
export type Currency = (typeof CURRENCIES)[number];

export const COUNTRIES: { code: string; name: string; currency: Currency }[] = [
  { code: "US", name: "United States", currency: "USD" },
  { code: "GB", name: "United Kingdom", currency: "GBP" },
  { code: "CA", name: "Canada", currency: "CAD" },
  { code: "IL", name: "Israel", currency: "ILS" },
  { code: "IE", name: "Ireland", currency: "EUR" },
  { code: "DE", name: "Germany", currency: "EUR" },
  { code: "FR", name: "France", currency: "EUR" },
  { code: "ES", name: "Spain", currency: "EUR" },
  { code: "IT", name: "Italy", currency: "EUR" },
  { code: "NL", name: "Netherlands", currency: "EUR" },
  { code: "AU", name: "Australia", currency: "USD" },
  { code: "ZA", name: "South Africa", currency: "USD" },
  { code: "OTHER", name: "Somewhere else", currency: "USD" },
];

export const currencyForCountry = (code: string): Currency =>
  COUNTRIES.find((c) => c.code === code)?.currency ?? "USD";

export const BUSINESS_TYPES = [
  "Day spa",
  "Hotel spa",
  "Massage clinic",
  "Medical spa",
  "Salon with spa",
  "Other",
] as const;

export const LENGTHS = ["30", "45", "60", "75", "90", "120"] as const;
export const COLLECT_TODAY = [
  "WhatsApp",
  "Paper",
  "Spreadsheet",
  "A scheduling tool",
  "Phone calls",
] as const;
export const BOOKINGS_ARRIVE = ["Phone", "Online", "Walk-in", "WhatsApp"] as const;
export const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const LANGUAGES = [
  { code: "en", name: "English" },
  { code: "he", name: "Hebrew" },
  { code: "ar", name: "Arabic" },
  { code: "ru", name: "Russian" },
  { code: "fr", name: "French" },
  { code: "es", name: "Spanish" },
] as const;

export const SPECIALITIES = [
  "Massage",
  "Facials",
  "Body treatments",
  "Nails",
  "Hair",
  "Waxing and beauty",
  "Physiotherapy",
  "Medical aesthetics",
] as const;
export const TREATMENT_TYPES = [
  "Massage",
  "Facials",
  "Body wraps and scrubs",
  "Hydrotherapy, sauna or pool",
  "Nails",
  "Hair",
  "Waxing and beauty",
  "Couples treatments",
  "Packages and memberships",
  "Medical aesthetics",
] as const;
export const SCHEDULE_PROBLEMS = [
  "Double bookings",
  "Therapists send availability late",
  "Last-minute changes",
  "Time off and sick days",
  "Hard to see who is free",
  "Phone and online bookings clash",
] as const;

/** What the spa wants the system to do. We suggest a package from these, in the price email. */
export const WANTS = [
  {
    id: "staffScheduling",
    label: "Therapists submit their weekly availability",
    desc: "With a deadline, reminders and a manager view of who has sent theirs",
  },
  {
    id: "bookings",
    label: "Customers book online",
    desc: "Only hours a qualified therapist confirmed are offered. You can switch it on or off",
  },
  {
    id: "publicSite",
    label: "A public website for the spa",
    desc: "Home page, treatment menu, about and contact",
  },
  {
    id: "bookingToolConnection",
    label: "Connect to the booking tool we already use",
    desc: "We will try to connect it, at no extra cost, where the tool allows it",
  },
  {
    id: "concierge",
    label: "An AI assistant that answers guests",
    desc: "Answers from live availability",
  },
  { id: "advancedOperations", label: "Rooms, waitlist and rescheduling", desc: "For a busier spa" },
  {
    id: "extraLanguages",
    label: "More than one language",
    desc: "Hebrew, Arabic, Russian, English, French and Spanish for your guests and staff",
  },
  { id: "payments", label: "Online payments", desc: "One payment method of your choice" },
] as const;

/** Suggested package for a set of wishes. Mirrors the n8n workflow. */
export function suggestPackage(wants: string[]): "rise" | "climb" | "summit" {
  if (["concierge", "advancedOperations"].some((w) => wants.includes(w))) return "summit";
  if (["publicSite", "payments", "extraLanguages"].some((w) => wants.includes(w))) return "climb";
  return "rise";
}

const str = (max: number) => z.string().trim().max(max).optional().or(z.literal(""));

export const intakeSchema = z.object({
  // 1 Business
  businessName: str(120),
  businessType: str(40),
  country: str(10),
  city: str(80),
  timezone: str(60),
  currency: z.enum(CURRENCIES),
  contactName: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(255),
  phone: str(40),
  // 2 Team
  therapists: str(10),
  employment: str(30),
  specialities: z.array(z.string().max(40)).max(12),
  approveTherapists: z.boolean(),
  payoutModel: str(30),
  payoutPercent: str(10),
  // 3 Treatments and rooms
  treatmentTypes: z.array(z.string().max(40)).max(12),
  treatmentCount: str(10),
  lengths: z.array(z.string().max(5)).max(10),
  rooms: str(10),
  couplesRooms: str(10),
  locations: str(10),
  // 4 Opening hours and booking rules
  openDays: z.array(z.string().max(5)).max(7),
  openHour: str(10),
  closeHour: str(10),
  slotMinutes: str(10),
  bufferMinutes: str(10),
  cancelHours: str(10),
  // 5 Scheduling today
  collectToday: z.array(z.string().max(40)).max(10),
  deadline: str(60),
  weeksAhead: str(10),
  scheduleManager: str(100),
  problems: z.array(z.string().max(60)).max(10),
  // 6 Bookings today
  bookingsArrive: z.array(z.string().max(20)).max(10),
  bookingTool: str(120),
  connection: str(30),
  bookingsPerWeek: str(10),
  // 7 What it should do
  features: z.array(z.string().max(40)).max(20),
  // 8 Look, languages and set-up
  logo: str(30),
  colours: str(200),
  domain: str(120),
  languages: z.array(z.string().max(5)).max(5),
  login: str(30),
  dataStore: str(30),
  payment: str(30),
  reminderChannels: z.array(z.string().max(20)).max(5),
  // 9 Timing
  goLive: str(30),
  heardFrom: str(120),
  notes: str(1500),
  consent: z.literal(true),
  // meta
  language: z.enum(["en", "he", "ar", "ru", "fr", "es"]),
  utm: z.record(z.string(), z.string().max(100)).optional(),
  website: z.string().max(200).optional(),
  /** The order this set-up form belongs to. With it, n8n adds the answers to the order and sends no price list. */
  orderRef: z
    .string()
    .regex(/^[A-Za-z0-9_-]{6,64}$/)
    .optional(),
});

export type Intake = z.infer<typeof intakeSchema>;

export type IntakeForm = Required<Omit<Intake, "consent" | "utm" | "website" | "orderRef">> & {
  consent: boolean;
};

export const emptyIntake = (): IntakeForm => ({
  businessName: "",
  businessType: "",
  country: "",
  city: "",
  timezone: "",
  currency: "USD",
  contactName: "",
  email: "",
  phone: "",
  therapists: "",
  employment: "",
  specialities: [],
  approveTherapists: true,
  payoutModel: "",
  payoutPercent: "",
  treatmentTypes: [],
  treatmentCount: "",
  lengths: [],
  rooms: "",
  couplesRooms: "",
  locations: "1",
  openDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  openHour: "9",
  closeHour: "18",
  slotMinutes: "60",
  bufferMinutes: "0",
  cancelHours: "24",
  collectToday: [],
  deadline: "",
  weeksAhead: "1",
  scheduleManager: "",
  problems: [],
  bookingsArrive: [],
  bookingTool: "",
  connection: "",
  bookingsPerWeek: "",
  features: ["staffScheduling"],
  logo: "",
  colours: "",
  domain: "",
  languages: ["en"],
  login: "email-link",
  dataStore: "hosted",
  payment: "none",
  reminderChannels: ["email"],
  goLive: "",
  heardFrom: "",
  notes: "",
  consent: false,
  language: "en",
});

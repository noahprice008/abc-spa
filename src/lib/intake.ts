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
] as const;

export const MODULES = [
  {
    id: "staffScheduling",
    label: "Staff scheduling",
    desc: "Weekly availability, submission board, deadline and reminders",
  },
  {
    id: "bookingToolConnection",
    label: "Booking tool connection",
    desc: "Your existing booking tool reads confirmed hours",
  },
  {
    id: "bookings",
    label: "Online bookings and manager calendar",
    desc: "Customers book, you see everything in one calendar",
  },
  { id: "publicSite", label: "Public website", desc: "Home, treatment menu, about and contact" },
  { id: "concierge", label: "AI concierge", desc: "Answers guests from live availability" },
  {
    id: "advancedOperations",
    label: "Rooms, waitlist and rescheduling",
    desc: "Plus reports for the manager",
  },
  {
    id: "extraLanguages",
    label: "More languages",
    desc: "Hebrew, Arabic, Russian and French, right-to-left included",
  },
  { id: "payments", label: "Online payments", desc: "One payment method of your choice" },
] as const;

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
  // 2 Size
  therapists: str(10),
  locations: str(10),
  rooms: str(10),
  treatmentCount: str(10),
  lengths: z.array(z.string().max(5)).max(10),
  // 3 Package and features
  package: z.enum(["rise", "climb", "summit"]),
  features: z.array(z.string().max(40)).max(20),
  // 4 Scheduling today
  collectToday: z.array(z.string().max(40)).max(10),
  deadline: str(60),
  weeksAhead: str(10),
  scheduleManager: str(100),
  // 5 Existing tools
  bookingTool: str(120),
  bookingsArrive: z.array(z.string().max(20)).max(10),
  connection: str(30),
  // 6 Hours and rules
  openDays: z.array(z.string().max(5)).max(7),
  openHour: str(10),
  closeHour: str(10),
  slotMinutes: str(10),
  bufferMinutes: str(10),
  cancelHours: str(10),
  approveTherapists: z.boolean(),
  payoutModel: str(30),
  payoutPercent: str(10),
  // 7 Look and languages
  logo: str(30),
  colours: str(200),
  domain: str(120),
  languages: z.array(z.string().max(5)).max(5),
  // 8 Login, data and payments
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
  language: z.enum(["en", "he", "ar", "ru", "fr"]),
  utm: z.record(z.string(), z.string().max(100)).optional(),
  website: z.string().max(200).optional(),
});

export type Intake = z.infer<typeof intakeSchema>;

export type IntakeForm = Required<Omit<Intake, "consent" | "utm" | "website">> & {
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
  locations: "1",
  rooms: "",
  treatmentCount: "",
  lengths: [],
  package: "climb",
  features: [],
  collectToday: [],
  deadline: "",
  weeksAhead: "1",
  scheduleManager: "",
  bookingTool: "",
  bookingsArrive: [],
  connection: "",
  openDays: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  openHour: "9",
  closeHour: "18",
  slotMinutes: "60",
  bufferMinutes: "0",
  cancelHours: "24",
  approveTherapists: true,
  payoutModel: "",
  payoutPercent: "",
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

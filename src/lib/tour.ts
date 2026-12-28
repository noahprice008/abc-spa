/** The guided tour shown in the framed slideshow on the home page. Images live in public/tour. */
export type TourGroup = "Guest" | "Therapist" | "Manager";

export type TourSlide = {
  id: string;
  group: TourGroup;
  title: string;
  caption: string;
  /** Where the "tap" lands on this screen to reach the next one, as a percentage of the screen. */
  tap: { x: number; y: number } | null;
  /** The same tap on the Hebrew screen, where the layout is mirrored. */
  tapHe?: { x: number; y: number } | null;
};

export const TOUR_SIZE = { width: 1280, height: 800 } as const;

export const TOUR_GROUPS: Array<{ id: TourGroup; label: string; blurb: string }> = [
  { id: "Guest", label: "Your guests", blurb: "Booking in under a minute" },
  { id: "Therapist", label: "Your therapists", blurb: "Hours sent in seconds" },
  { id: "Manager", label: "You", blurb: "The whole week at a glance" },
];

export const TOUR_SLIDES: TourSlide[] = [
  {
    id: "g1",
    group: "Guest",
    title: "Choose a treatment",
    caption: "Your guest picks from your menu on any phone.",
    tap: { x: 22.7, y: 55.4 },
    tapHe: { x: 22.7, y: 54.1 },
  },
  {
    id: "g2",
    group: "Guest",
    title: "Pick a day",
    caption: "Only days you are open can be chosen.",
    tap: { x: 14.2, y: 80.4 },
    tapHe: { x: 14.2, y: 87.9 },
  },
  {
    id: "g3",
    group: "Guest",
    title: "Pick a time",
    caption: "Free hours only. Nobody gets double booked.",
    tap: { x: 25.5, y: 59.1 },
    tapHe: { x: 25.5, y: 69.1 },
  },
  {
    id: "g4",
    group: "Guest",
    title: "Choose a therapist",
    caption: "Guests choose who they see, or let you assign the best fit.",
    tap: { x: 36.6, y: 75.0 },
    tapHe: { x: 36.6, y: 82.5 },
  },
  {
    id: "g5",
    group: "Guest",
    title: "Confirm and pay",
    caption: "A clear summary, then pay now or at the spa.",
    tap: { x: 16.6, y: 87.8 },
    tapHe: { x: 18.0, y: 95.2 },
  },
  {
    id: "g5w",
    group: "Guest",
    title: "Pay your way",
    caption: "Card, PayPal, Apple Pay or Google Pay.",
    tap: { x: 42.1, y: 34.7 },
    tapHe: { x: 57.9, y: 34.7 },
  },
  {
    id: "g6",
    group: "Guest",
    title: "Booked, and easy to change",
    caption: "Guests can move or cancel their own booking.",
    tap: { x: 34.2, y: 51.9 },
    tapHe: { x: 36.1, y: 50.1 },
  },
  {
    id: "g7",
    group: "Guest",
    title: "Reschedule in seconds",
    caption: "No phone calls, no messages back and forth.",
    tap: null,
  },
  {
    id: "t1",
    group: "Therapist",
    title: "Set your week",
    caption: "Each therapist taps the hours she can work.",
    tap: { x: 66.6, y: 66.2 },
    tapHe: { x: 74.8, y: 66.2 },
  },
  {
    id: "t2",
    group: "Therapist",
    title: "Change anything, instantly",
    caption: "Tap an hour on or off. Repeat last week in one tap.",
    tap: { x: 32.3, y: 47.0 },
    tapHe: { x: 30.0, y: 47.0 },
  },
  {
    id: "t3",
    group: "Therapist",
    title: "Confirm the week",
    caption: "She confirms, and you see it straight away. No chasing.",
    tap: { x: 83.8, y: 47.0 },
    tapHe: { x: 86.4, y: 47.0 },
  },
  {
    id: "t4",
    group: "Therapist",
    title: "Time off, handled",
    caption: "Holidays and time off are requested in the same place.",
    tap: { x: 18.1, y: -29.4 },
  },
  {
    id: "t5",
    group: "Therapist",
    title: "Her schedule, always current",
    caption: "Her bookings in one list, updated the moment a guest books.",
    tap: { x: 24.7, y: 27.9 },
    tapHe: { x: 18.0, y: 27.9 },
  },
  {
    id: "t6",
    group: "Therapist",
    title: "Her earnings, clear and fair",
    caption: "She sees what she has earned. You answer fewer questions.",
    tap: null,
  },
  {
    id: "m1",
    group: "Manager",
    title: "Your day at a glance",
    caption: "Bookings, revenue and how full you are.",
    tap: { x: 13.3, y: 27.9 },
    tapHe: { x: 9.4, y: 27.9 },
  },
  {
    id: "m2",
    group: "Manager",
    title: "Who has sent their hours",
    caption: "See who is in, and nudge the rest with one button.",
    tap: { x: 22.7, y: 27.9 },
    tapHe: { x: 14.9, y: 27.9 },
  },
  {
    id: "m3",
    group: "Manager",
    title: "One calendar for everyone",
    caption: "Every therapist and room on one screen.",
    tap: { x: 18.7, y: 16.2 },
    tapHe: { x: 12.7, y: 16.2 },
  },
  {
    id: "m4",
    group: "Manager",
    title: "Book for a walk-in or a call",
    caption: "Add a booking for a customer in a few taps.",
    tap: { x: 55.7, y: 27.9 },
    tapHe: { x: 40.4, y: 27.9 },
  },
  {
    id: "m5",
    group: "Manager",
    title: "Your team in one place",
    caption: "Add therapists and set who does what.",
    tap: { x: 73.9, y: 27.9 },
    tapHe: { x: 53.8, y: 27.9 },
  },
  {
    id: "m6",
    group: "Manager",
    title: "Your menu, your prices",
    caption: "Switch treatments on or off whenever you like.",
    tap: { x: 85.6, y: 27.9 },
    tapHe: { x: 67.0, y: 27.9 },
  },
  {
    id: "m7",
    group: "Manager",
    title: "Set it up your way",
    caption: "Payouts, deadlines and rooms, all in your hands.",
    tap: null,
  },
];

export type TourDevice = "phone" | "tablet" | "desktop";

/** Each device has screens captured at its own size: phone, portrait tablet, wide computer. */
export const TOUR_DEVICE_SIZE: Record<TourDevice, { width: number; height: number }> = {
  phone: { width: 390, height: 844 },
  tablet: { width: 834, height: 1112 },
  desktop: TOUR_SIZE,
};

export const tourImage = (id: string, lang: "en" | "he" = "en", device: TourDevice = "tablet") => {
  const base = device === "phone" ? "/tour/phone" : device === "tablet" ? "/tour/tablet" : "/tour";
  return lang === "he" ? `${base}/he/${id}.webp?v=3` : `${base}/${id}.webp?v=3`;
};

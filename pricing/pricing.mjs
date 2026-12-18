/**
 * PLACEHOLDER prices for Rise, Climb and Summit. Final pricing is decided in a follow-up.
 * This is the ONLY place amounts live. They are baked into the price emails by
 * scripts/make-price-emails.mjs, and are never shown on the website or kept in n8n.
 * Amounts are one-off build prices; "monthly" is hosting and support.
 */
export const CURRENCIES = {
  USD: { symbol: "$", rise: [490, 19], climb: [1190, 39], summit: [2490, 69] },
  GBP: { symbol: "£", rise: [390, 15], climb: [950, 31], summit: [1990, 55] },
  CAD: { symbol: "CA$", rise: [650, 25], climb: [1590, 52], summit: [3390, 94] },
  ILS: { symbol: "₪", rise: [1790, 69], climb: [4290, 139], summit: [8990, 249] },
  EUR: { symbol: "€", rise: [450, 17], climb: [1090, 36], summit: [2290, 63] },
};

export const PACKAGE_COPY = {
  rise: {
    name: "Rise",
    tag: "Staff scheduling",
    line: "Therapists send their week, you see who is in and who is late, and your own booking tool reads the confirmed hours.",
    bullets: [
      "Weekly availability and submission board",
      "Deadline, reminder emails and a manager schedule view",
      "Booking-tool connection (feed or import)",
      "Your branding, domain and login",
    ],
  },
  climb: {
    name: "Climb",
    tag: "Scheduling and bookings",
    line: "Everything in Rise, with online bookings that only offer hours a qualified therapist confirmed.",
    bullets: [
      "Everything in Rise",
      "Customer booking and manager calendar",
      "Phone bookings screen for reception",
      "Public website with your treatment menu",
    ],
  },
  summit: {
    name: "Summit",
    tag: "The full platform",
    line: "Everything in Climb, plus the tools that run a busier spa.",
    bullets: [
      "Everything in Climb",
      "AI concierge answering from live availability",
      "Rooms, waitlist and rescheduling",
      "More languages, right-to-left included",
    ],
  },
};

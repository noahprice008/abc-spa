/**
 * Prices for the three packages: Calm, Glow and Bliss (ids stay rise, climb, summit because the
 * n8n intake workflow and the price-email links use them).
 *
 * This is the ONLY place amounts live. They are baked into the price emails by
 * scripts/make-price-emails.mjs, and are never shown on the website or kept in n8n.
 * Each pair is [monthly plan, build fee]. The build fee is three times the monthly plan, rounded
 * up to end in 9, and it includes the first month. The monthly plan starts from month two.
 * Upgrade build fees are quoted per client, so they are not listed here.
 * USD is the master price list. The other currencies are rounded up from it.
 */
export const CURRENCIES = {
  USD: { symbol: "$", rise: [99, 299], climb: [199, 599], summit: [299, 899] },
  GBP: { symbol: "£", rise: [79, 239], climb: [159, 479], summit: [239, 719] },
  CAD: { symbol: "CA$", rise: [139, 419], climb: [279, 839], summit: [419, 1259] },
  ILS: { symbol: "₪", rise: [329, 989], climb: [659, 1979], summit: [989, 2969] },
  EUR: { symbol: "€", rise: [89, 269], climb: [179, 539], summit: [269, 809] },
};

export const PACKAGE_COPY = {
  rise: {
    name: "Calm",
    tag: "Staff scheduling",
    line: "Therapists send their week online. You see who is in and who is late, and your own booking tool reads the confirmed hours.",
    bullets: [
      "Therapists send their weekly hours online",
      "Deadline and reminder emails, sent for you",
      "A clear weekly schedule for the manager",
      "Connects to the booking tool you already use",
      "Your own name, colours and web address",
    ],
  },
  climb: {
    name: "Glow",
    tag: "Scheduling and bookings",
    line: "Everything in Calm, plus online bookings that only offer hours a qualified therapist has confirmed.",
    bullets: [
      "Everything in Calm",
      "Guests book online, day or night",
      "A booking calendar for the manager",
      "A screen for reception to add phone bookings",
      "A website with your treatment menu",
    ],
  },
  summit: {
    name: "Bliss",
    tag: "The full platform",
    line: "Everything in Glow, plus extra tools for a busier spa.",
    bullets: [
      "Everything in Glow",
      "A chat assistant that answers guests from live availability",
      "Rooms, a waiting list and easy rescheduling",
      "More languages, including Hebrew and Arabic",
    ],
  },
};

import { seedTreatments, type LiveSummary } from "@/lib/spa-store";

/**
 * Built-in concierge for the demo: answers common guest questions from the spa's own data,
 * so the chat always works even when no AI agent webhook is configured.
 */
export function demoConciergeReply(message: string, live?: LiveSummary): string {
  const q = message.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));
  // Use the visitor's live data when the page sent it, otherwise the built-in menu.
  const active: Array<{
    title: string;
    description: string;
    duration_minutes: number;
    price: number;
    nextTimes?: string[];
  }> = live?.treatments ?? seedTreatments.filter((t) => t.active);
  const asksTimes = has(
    "available",
    "availability",
    "free",
    "soonest",
    "earliest",
    "next",
    "when can",
    "slot",
    "today",
    "tomorrow",
    "this week",
    "book",
    "appointment",
  );

  const match = active.find((t) => {
    const name = t.title.toLowerCase();
    return q.includes(name) || name.split(" ").some((w) => w.length > 4 && q.includes(w));
  });
  if (match && asksTimes && live) {
    return match.nextTimes?.length
      ? `The next open times for ${match.title} (${match.duration_minutes} min, $${match.price}) are: ${match.nextTimes.join("; ")}. You can book one in the Customer portal.`
      : `There is nothing open for ${match.title} in the next two weeks. You can join the waitlist from the Customer portal and we'll show you when a time opens.`;
  }
  if (match) {
    return `${match.title}: ${match.description} It's ${match.duration_minutes} minutes and costs $${match.price}. You can book it in the Customer portal: pick a therapist and any free hour.`;
  }
  if (has("price", "cost", "how much", "menu", "treatment", "massage", "facial", "offer")) {
    const list = active
      .map((t) => `${t.title} (${t.duration_minutes} min, $${t.price})`)
      .join(", ");
    return `Our treatments: ${list}. Which one would you like to know more about?`;
  }
  if (asksTimes && live) {
    const soonest = live.treatments
      .filter((t) => t.nextTimes.length > 0)
      .map((t) => ({ title: t.title, at: t.nextTimes[0] }))
      .sort((a, b) => a.at.localeCompare(b.at))
      .slice(0, 3);
    if (soonest.length > 0) {
      return `The soonest open times right now: ${soonest.map((x) => `${x.title}, ${x.at}`).join("; ")}. Tell me which treatment you'd like and I'll check its next times.`;
    }
    return "There is nothing open in the next two weeks. You can join the waitlist from the Customer portal.";
  }
  if (
    has("book", "appointment", "reserve", "available", "availability", "slot", "today", "tomorrow")
  ) {
    return "You can book online in a minute: open the Customer portal, choose a treatment, then pick a therapist and a free hour. You'll see your booking straight away and can cancel it from the same page.";
  }
  if (has("hour", "open", "close", "when")) {
    return `We're open every day from ${live?.hours ?? "9:00 AM to 6:00 PM"}, with appointments on the hour.`;
  }
  if (has("cancel", "reschedul", "change")) {
    return "No problem. Sign in to the Customer portal and you can change the time of any upcoming booking, or cancel it.";
  }
  if (has("therapist", "who", "staff", "team")) {
    return "Our therapists each have their own specialities, from deep tissue and sports massage to facials and prenatal care. When you book, you can choose who you'd like to see.";
  }
  if (has("pregnan", "prenatal")) {
    return "Yes, we offer a Prenatal Massage: gentle, safe bodywork for expectant mothers, 60 minutes for $140.";
  }
  if (has("gift", "voucher")) {
    return "Gift vouchers are a lovely idea. Send us a message through the contact form and our team will arrange one for you.";
  }
  if (has("language", "hebrew", "arabic", "russian", "french", "עברית")) {
    return "The whole site is available in English, Hebrew, Arabic, Russian and French. Use the globe button at the top of the page to switch.";
  }
  if (has("demo", "elevex", "who built", "real", "website like this", "platform")) {
    return "Aurelle Spa is a demo by ELEVEX. The booking system, therapist and admin portals and this chat all come as one platform. Visit elevex.digital to get one for your business.";
  }
  if (has("hello", "hi", "hey", "shalom", "good morning", "good evening")) {
    return "Hello and welcome! I can help with treatments and prices, opening hours or booking an appointment. What would you like to know?";
  }
  if (has("thank")) {
    return "You're very welcome. Enjoy your visit!";
  }
  return "I can help with our treatments and prices, opening hours, booking or cancelling. For anything else, leave a message in the contact form and our team will reply within one business day.";
}

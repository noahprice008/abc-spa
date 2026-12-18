import { seedTreatments } from "@/lib/spa-store";

/**
 * Built-in concierge for the demo: answers common guest questions from the spa's own data,
 * so the chat always works even when no AI agent webhook is configured.
 */
export function demoConciergeReply(message: string): string {
  const q = message.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));
  const active = seedTreatments.filter((t) => t.active);

  const match = active.find((t) => {
    const name = t.title.toLowerCase();
    return q.includes(name) || name.split(" ").some((w) => w.length > 4 && q.includes(w));
  });
  if (match) {
    return `${match.title}: ${match.description} It's ${match.duration_minutes} minutes and costs $${match.price}. You can book it in the Customer portal: pick a therapist and any free hour.`;
  }
  if (has("price", "cost", "how much", "menu", "treatment", "massage", "facial", "offer")) {
    const list = active
      .map((t) => `${t.title} (${t.duration_minutes} min, $${t.price})`)
      .join(", ");
    return `Our treatments: ${list}. Which one would you like to know more about?`;
  }
  if (
    has("book", "appointment", "reserve", "available", "availability", "slot", "today", "tomorrow")
  ) {
    return "You can book online in a minute: open the Customer portal, choose a treatment, then pick a therapist and a free hour. You'll see your booking straight away and can cancel it from the same page.";
  }
  if (has("hour", "open", "close", "when")) {
    return "We're open every day from 9am to 5pm, with one-hour appointments on the hour.";
  }
  if (has("cancel", "reschedul", "change")) {
    return "No problem. Sign in to the Customer portal and you can cancel any upcoming booking, then simply book a new time.";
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
    return "Abc Spa is a demo by ELEVEX. The booking system, therapist and admin portals and this chat all come as one platform. Visit elevex.digital to get one for your business.";
  }
  if (has("hello", "hi", "hey", "shalom", "good morning", "good evening")) {
    return "Hello and welcome! I can help with treatments and prices, opening hours or booking an appointment. What would you like to know?";
  }
  if (has("thank")) {
    return "You're very welcome. Enjoy your visit!";
  }
  return "I can help with our treatments and prices, opening hours, booking or cancelling. For anything else, leave a message in the contact form and our team will reply within one business day.";
}

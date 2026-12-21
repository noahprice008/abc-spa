import { money } from "@/lib/money";
import { seedMenu, seedTreatments, type LiveSummary } from "@/lib/spa-store";
import { translateHe } from "@/lib/he-translate";
import { demoConciergeReplyMulti, type ChatLang } from "@/lib/demo-concierge-multi";

/**
 * Built-in concierge for the demo: answers common guest questions from the spa's own data,
 * so the chat always works even when no AI agent webhook is configured.
 */
export function demoConciergeReply(
  message: string,
  live?: LiveSummary,
  lang: "en" | "he" | ChatLang = "en",
): string {
  if (lang === "ru" || lang === "ar" || lang === "fr" || lang === "es")
    return demoConciergeReplyMulti(message, live, lang);
  if (lang === "he") return demoConciergeReplyHe(message, live);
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

  // The demo assistant answers in English only. Say so plainly instead of guessing.
  if (/[\u0590-\u05FF\u0600-\u06FF\u0400-\u04FF]/.test(message)) {
    return "In this demo I only chat in English. In your own build I answer from your live availability, any time of day.";
  }

  // Changing a booking comes first, because "booking" also contains "book".
  if (has("cancel", "reschedul", "change my", "move my", "refund")) {
    return "No problem. Sign in to the Customer portal and you can move any upcoming booking to another time, or cancel it, in a few taps.";
  }

  // A treatment is matched by its own name, never by a shared word such as "massage".
  const generic = new Set(["massage", "therapy", "ritual", "treatment"]);
  const match = active.find((t) => {
    const name = t.title.toLowerCase();
    if (q.includes(name)) return true;
    return name.split(" ").some((w) => w.length > 3 && !generic.has(w) && q.includes(w));
  });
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
    "reserve",
  );

  if (match && asksTimes && live) {
    return match.nextTimes?.length
      ? `The next open times for ${match.title} (${match.duration_minutes} min, ${money(match.price)}) are: ${match.nextTimes.join("; ")}. You can book one in the Customer portal.`
      : `There is nothing open for ${match.title} in the next two weeks. You can join the waitlist from the Customer portal and we'll show you when a time opens.`;
  }
  if (match) {
    return `${match.title}: ${match.description} It's ${match.duration_minutes} minutes and costs ${money(match.price)}. You can book it in the Customer portal: pick a therapist and any free hour.`;
  }
  if (has("couple", "two people", "friend", "group", "walk-in", "walk in", "walkin")) {
    return "To come with someone, book two appointments at the same time with two therapists. Walk-ins are welcome when a therapist is free, but booking guarantees your hour.";
  }
  if (has("pay", "card", "cash", "deposit")) {
    return "You can pay at the spa after your treatment. In the Plus and Pro plans guests can also pay online by card or PayPal, and the demo shows exactly how.";
  }
  if (has("where", "address", "locat", "park", "direction")) {
    return "Aurelle Spa is a fictional demo, so there is no street address. In your own build, your real address, map and parking details appear here.";
  }
  if (
    has("price", "cost", "how much", "menu", "treatment", "massage", "facial", "offer", "service")
  ) {
    const list = active
      .map((t) => `${t.title} (${t.duration_minutes} min, ${money(t.price)})`)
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
  if (asksTimes) {
    return "You can book online in a minute: open the Customer portal, choose a treatment, then pick a therapist and a free hour. You'll see your booking straight away and can cancel it from the same page.";
  }
  if (has("hour", "open", "close")) {
    return `We're open every day from ${live?.hours ?? "9:00 AM to 6:00 PM"}, with appointments on the hour.`;
  }
  if (has("therapist", "who", "staff", "team")) {
    return "Our therapists each have their own specialities, from deep tissue and sports massage to facials and prenatal care. When you book, you can choose who you'd like to see.";
  }
  if (has("pregnan", "prenatal")) {
    return `Yes, we offer a Prenatal Massage: gentle, safe bodywork for expectant mothers, 50 minutes for ${money((live?.treatments ?? seedMenu()).find((t) => t.title.includes("Prenatal"))?.price ?? 140)}.`;
  }
  if (has("gift", "voucher")) {
    return "Gift vouchers are a lovely idea. Ask at reception and the team will arrange one for you.";
  }

  if (has("demo", "elevex", "who built", "real", "website like this", "platform")) {
    return "Aurelle Spa is a demo by ELEVEX. The booking system, therapist and manager portals and this assistant all come as one platform. Tap Get my price at the top to get one for your spa.";
  }
  if (/\b(hello|hi|hey|shalom)\b/.test(q) || has("good morning", "good evening")) {
    return "Hello and welcome! I can help with treatments and prices, opening hours, free times or changing a booking. What would you like to know?";
  }
  if (has("thank")) {
    return "You're very welcome. Enjoy your visit!";
  }
  return "I can help with treatments and prices, opening hours, free times, or changing a booking. Tap one of the buttons below, or ask in your own words.";
}

/** The same concierge in Hebrew, for the Israeli site. Guests write in Hebrew and get Hebrew back. */
function demoConciergeReplyHe(message: string, live?: LiveSummary): string {
  const q = message.toLowerCase();
  const has = (...words: string[]) => words.some((w) => q.includes(w));
  const he = (t: string) => translateHe(t);
  const price = (n: number) => `${n}\u00a0₪`;
  const active = (live?.treatments ?? seedTreatments.filter((t) => t.active)).map((t) => ({
    ...t,
    title: he(t.title),
    description: he(t.description),
    nextTimes: (t as { nextTimes?: string[] }).nextTimes?.map(he),
  }));

  if (has("ביטול", "לבטל", "לשנות", "שינוי", "להזיז", "להעביר", "החזר")) {
    return "אין בעיה. היכנסו לאזור הלקוחות ואפשר להעביר כל הזמנה עתידית לשעה אחרת או לבטל אותה בכמה נגיעות.";
  }
  const generic = new Set(["עיסוי", "טיפול", "טקס"]);
  const match = active.find((t) => {
    if (q.includes(t.title.toLowerCase())) return true;
    return t.title.split(" ").some((w) => w.length > 3 && !generic.has(w) && q.includes(w));
  });
  const asksTimes = has(
    "פנוי",
    "פנויה",
    "זמין",
    "מתי",
    "הקרוב",
    "תור",
    "להזמין",
    "הזמנה",
    "היום",
    "מחר",
    "השבוע",
    "לקבוע",
  );

  if (match && asksTimes && live) {
    return match.nextTimes?.length
      ? `השעות הפנויות הקרובות ל${match.title} (${match.duration_minutes} דקות, ${price(match.price)}): ${match.nextTimes.join("; ")}. אפשר להזמין באזור הלקוחות.`
      : `אין כרגע שעות פנויות ל${match.title} בשבועיים הקרובים. אפשר להצטרף לרשימת ההמתנה באזור הלקוחות ונראה לכם כשתתפנה שעה.`;
  }
  if (match) {
    return `${match.title}: ${match.description} הטיפול נמשך ${match.duration_minutes} דקות ועולה ${price(match.price)}. אפשר להזמין באזור הלקוחות: בוחרים מטפלת וכל שעה פנויה.`;
  }
  if (has("זוג", "זוגות", "שניים", "חברה", "קבוצה", "בלי תור")) {
    return "לבוא עם מישהו? אפשר להזמין חוויית זוגות של 70 דקות, או שני תורים באותה שעה עם שתי מטפלות. הגעה ללא תור אפשרית כשיש מטפלת פנויה, אבל הזמנה מבטיחה את השעה שלכם.";
  }
  if (has("תשלום", "לשלם", "כרטיס", "מזומן", "מקדמה", "ביט", "פיי")) {
    return "אפשר לשלם בספא אחרי הטיפול. בחבילות Plus ו-Pro אפשר לשלם גם אונליין בכרטיס אשראי, פייפאל, אפל פיי או גוגל פיי, והדמו מראה בדיוק איך.";
  }
  if (has("איפה", "כתובת", "חניה", "להגיע", "מיקום")) {
    return "Aurelle Spa הוא ספא דמיוני לדמו, ולכן אין לו כתובת. בגרסה שלכם יופיעו כאן הכתובת האמיתית, המפה ופרטי החניה.";
  }
  if (has("מחיר", "עולה", "תפריט", "טיפולים", "טיפול", "עיסוי", "פנים", "מציעים", "שירות")) {
    const list = active
      .map((t) => `${t.title} (${t.duration_minutes} דקות, ${price(t.price)})`)
      .join(", ");
    return `הטיפולים שלנו: ${list}. על איזה מהם תרצו לשמוע עוד?`;
  }
  if (asksTimes && live) {
    const soonest = live.treatments
      .filter((t) => t.nextTimes.length > 0)
      .map((t) => ({ title: he(t.title), at: he(t.nextTimes[0]) }))
      .slice(0, 3);
    if (soonest.length > 0) {
      return `השעות הפנויות הקרובות ביותר כרגע: ${soonest.map((x) => `${x.title}, ${x.at}`).join("; ")}. כתבו לי איזה טיפול מעניין אתכם ואבדוק את השעות הקרובות שלו.`;
    }
    return "אין שעות פנויות בשבועיים הקרובים. אפשר להצטרף לרשימת ההמתנה באזור הלקוחות.";
  }
  if (asksTimes) {
    return "אפשר להזמין אונליין בדקה: נכנסים לאזור הלקוחות, בוחרים טיפול, ואז מטפלת ושעה פנויה. ההזמנה מופיעה מיד ואפשר לבטל אותה מאותו מקום.";
  }
  if (has("שעות", "פתיחה", "פתוח", "פתוחים", "סוגרים", "נפתח", "סגור")) {
    return "אנחנו פתוחים בכל יום מ-9:00 עד 18:00. הטיפולים מתחילים בשעה עגולה, ואחרי כל טיפול יש הפסקה של 10 דקות.";
  }
  if (has("מטפל", "צוות", "מי ")) {
    return "לכל אחת מהמטפלות שלנו יש התמחויות משלה, מעיסוי רקמות עמוק ועיסוי ספורט ועד טיפולי פנים ועיסוי הריון. בהזמנה אפשר לבחור אצל מי תרצו להיות.";
  }
  if (has("הריון", "בהריון")) {
    const pren = active.find((t) => t.title.includes("הריון"));
    return `כן, יש לנו עיסוי הריון: עיסוי עדין ובטוח לנשים בהריון, 50 דקות${pren ? `, ${price(pren.price)}` : ""}.`;
  }
  if (has("שובר", "מתנה", "גיפט")) {
    return "שובר מתנה הוא רעיון מקסים. פנו לקבלה והצוות יסדר לכם אחד.";
  }
  if (has("דמו", "elevex", "אלבקס", "מי בנה", "אמיתי", "אתר כזה", "מערכת")) {
    return "Aurelle Spa הוא דמו של ELEVEX. מערכת ההזמנות, אזורי המטפלות והמנהלת והעוזר הזה מגיעים כמערכת אחת. לחצו על ״קבל את ההטבה״ למעלה כדי לקבל אחת לספא שלכם.";
  }
  if (/(^|\s)(שלום|היי|הי|הלו)(\s|$)/.test(q) || has("בוקר טוב", "ערב טוב", "צהריים טובים")) {
    return "שלום וברוכים הבאים! אני יכולה לעזור עם טיפולים ומחירים, שעות פתיחה, שעות פנויות או שינוי הזמנה. מה תרצו לדעת?";
  }
  if (has("תודה")) return "בשמחה. ביקור נעים!";
  return "אני יכולה לעזור עם טיפולים ומחירים, שעות פתיחה, שעות פנויות או שינוי הזמנה. לחצו על אחד הכפתורים למטה, או שאלו במילים שלכם.";
}

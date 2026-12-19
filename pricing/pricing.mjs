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

/** Said on the site and in every price email, so nobody wonders what the monthly price covers. */
export const INCLUDED =
  "Every plan includes hosting, security updates, maintenance, backups and email support.";

/** Said wherever a spa asks about the booking tool it already has. */
export const OWN_TOOL =
  "Already have a booking tool? Use ours, or keep yours. We will try to connect your own tool at no extra cost, where the tool allows it.";

export const PACKAGE_COPY = {
  rise: {
    name: "Calm",
    tag: "Scheduling and booking",
    line: "Therapists send their week online and guests book the hours that are really free. Use the booking, or just the scheduling. It is up to you.",
    bullets: [
      "Therapists send their weekly hours online",
      "Deadline and reminder emails, sent for you",
      "A clear weekly schedule for the manager",
      "Online booking you can switch on or off, with email confirmations",
      "We will try to connect your own booking tool, at no extra cost",
      "Unlimited therapists and one location",
    ],
  },
  climb: {
    name: "Glow",
    tag: "Your website and payments",
    line: "Everything in Calm, plus a website for your spa and online payments.",
    bullets: [
      "Everything in Calm",
      "A website with your treatment menu, about page and contact form",
      "Online payments by card, PayPal, Apple Pay or Google Pay, set up with your own account",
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
      "Up to 3 locations, with reports. More can be quoted",
      "Priority support",
    ],
  },
};

/** Hebrew copy for the Israeli site and its price emails. Hebrew and English come with every plan. */
export const INCLUDED_HE = "כל מסלול כולל אחסון, עדכוני אבטחה, תחזוקה, גיבויים ותמיכה במייל.";
export const OWN_TOOL_HE =
  "כבר יש לכם כלי הזמנות? אפשר להשתמש בשלנו או להשאיר את שלכם. ננסה לחבר את הכלי שלכם בלי עלות נוספת, כשהכלי מאפשר זאת.";

export const PACKAGE_COPY_HE = {
  rise: {
    name: "Calm",
    tag: "שיבוץ והזמנות",
    line: "המטפלות שולחות את השבוע שלהן אונליין והלקוחות מזמינים את השעות הפנויות באמת. אפשר להשתמש בהזמנות או רק בשיבוץ. זו בחירה שלכם.",
    bullets: [
      "המטפלות שולחות שעות שבועיות אונליין",
      "מיילים של מועד אחרון ותזכורות, נשלחים בשבילכם",
      "סידור שבועי ברור למנהלת",
      "הזמנות אונליין שאפשר להפעיל ולכבות, עם אישורים במייל",
      "ננסה לחבר את כלי ההזמנות שלכם, בלי עלות נוספת",
      "מטפלות ללא הגבלה, סניף אחד, עברית ואנגלית",
    ],
  },
  climb: {
    name: "Glow",
    tag: "אתר ותשלומים",
    line: "כל מה שיש ב-Calm, ועוד אתר לספא שלכם ותשלומים אונליין.",
    bullets: [
      "כל מה שיש ב-Calm",
      "אתר עם תפריט הטיפולים, עמוד אודות וטופס יצירת קשר",
      "תשלום בכרטיס, PayPal, Apple Pay או Google Pay, מחובר לחשבון שלכם",
      "ערבית, רוסית, צרפתית וספרדית ללקוחות ולצוות, בנוסף לעברית ולאנגלית",
    ],
  },
  summit: {
    name: "Bliss",
    tag: "הפלטפורמה המלאה",
    line: "כל מה שיש ב-Glow, ועוד כלים לספא עמוס יותר.",
    bullets: [
      "כל מה שיש ב-Glow",
      "עוזר צ'אט שעונה ללקוחות לפי הזמינות החיה",
      "חדרים, רשימת המתנה ושינוי מועד בקלות",
      "עד 3 סניפים, עם דוחות. אפשר להוסיף בהצעת מחיר",
      "תמיכה בעדיפות",
    ],
  },
};

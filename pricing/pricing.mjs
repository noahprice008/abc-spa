/**
 * Prices for the three packages: Basic, Plus and Pro (ids stay rise, climb, summit because the
 * n8n intake workflow and the price-email links use them).
 *
 * This is the ONLY place amounts live. They are baked into the price emails by
 * scripts/make-price-emails.mjs and shown on the private order page (/choose), which opens only from that
 * email. The n8n workflow "ELEVEX Checkout: PayPal (shared)" charges from its own copy: change both together.
 * Each pair is [monthly plan, build fee]. The build fee is set by hand ($299 / $399 / $499) and includes the first month. The other currencies are converted from USD and rounded to end in 9; ILS fees are set by hand (999, 1499, 1999). The monthly plan starts from month two.
 * Upgrade build fees are quoted per client, so they are not listed here.
 * USD is the master price list. The other currencies are rounded up from it, except GBP, which equals the other ELEVEX products (locked 27 Dec 2026).
 */
export const CURRENCIES = {
  USD: { symbol: "$", rise: [99, 299], climb: [199, 399], summit: [299, 499] },
  GBP: { symbol: "£", rise: [79, 239], climb: [149, 299], summit: [219, 379] },
  CAD: { symbol: "CA$", rise: [139, 419], climb: [279, 559], summit: [419, 699] },
  ILS: { symbol: "₪", rise: [349, 999], climb: [699, 1499], summit: [999, 1999] },
  EUR: { symbol: "€", rise: [89, 269], climb: [179, 359], summit: [269, 449] },
};

/** Said on the site and in every price email, so nobody wonders what the monthly price covers. */
export const INCLUDED =
  "Every plan includes hosting, security updates, maintenance, backups and email support. Your guests and staff can download the app, and the manager can open it on any device.";

/** Said wherever a spa asks about the booking tool it already has. */
export const OWN_TOOL =
  "Already have a booking tool? Use ours, or keep yours. We will try to connect your own tool at no extra cost, where the tool allows it.";

export const PACKAGE_COPY = {
  rise: {
    name: "Basic",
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
    name: "Plus",
    tag: "Your website and payments",
    line: "Everything in Basic, plus a website for your spa and online payments.",
    bullets: [
      "Everything in Basic",
      "A website with your treatment menu, about page and contact form",
      "Online payments by card, PayPal, Apple Pay or Google Pay, set up with your own account",
    ],
  },
  summit: {
    name: "Pro",
    tag: "The full platform",
    line: "Everything in Plus, plus extra tools for a busier spa.",
    bullets: [
      "Everything in Plus",
      "A chat assistant that answers guests from live availability",
      "Rooms, a waiting list and easy rescheduling",
      "Up to 3 locations, with reports. More can be quoted",
      "Priority support",
    ],
  },
};

/** Hebrew copy for the Israeli site and its price emails. Hebrew and English come with every plan. */
export const INCLUDED_HE =
  "כל חבילה כוללת אחסון, עדכוני אבטחה, תחזוקה, גיבויים ותמיכה במייל. הלקוחות והצוות יכולים להוריד את האפליקציה, וההנהלה יכולה לפתוח אותה בכל מכשיר.";
export const OWN_TOOL_HE =
  "כבר יש לכם כלי הזמנות? אפשר להשתמש בשלנו או להשאיר את שלכם. ננסה לחבר את הכלי שלכם בלי עלות נוספת, כשהכלי מאפשר זאת.";

export const PACKAGE_COPY_HE = {
  rise: {
    name: "Basic",
    tag: "שיבוץ והזמנות",
    line: "אנשי הצוות שולחים את השבוע שלהם אונליין והלקוחות מזמינים את השעות הפנויות באמת. אפשר להשתמש בהזמנות או רק בשיבוץ. זו בחירה שלכם.",
    bullets: [
      "אנשי הצוות שולחים שעות שבועיות אונליין",
      "מיילים של מועד אחרון ותזכורות, נשלחים בשבילכם",
      "סידור שבועי ברור להנהלה",
      "הזמנות אונליין שאפשר להפעיל ולכבות, עם אישורים במייל",
      "ננסה לחבר את כלי ההזמנות שלכם, בלי עלות נוספת",
      "אנשי צוות ללא הגבלה, סניף אחד, עברית ואנגלית",
    ],
  },
  climb: {
    name: "Plus",
    tag: "אתר ותשלומים",
    line: "כל מה שיש ב-Basic, ועוד אתר לספא שלכם ותשלומים אונליין.",
    bullets: [
      "כל מה שיש ב-Basic",
      "אתר עם תפריט הטיפולים, עמוד אודות וטופס יצירת קשר",
      "תשלום בכרטיס, פייפאל, אפל פיי או גוגל פיי, מחובר לחשבון שלכם",
      "ערבית, רוסית, צרפתית וספרדית ללקוחות ולצוות, בנוסף לעברית ולאנגלית",
    ],
  },
  summit: {
    name: "Pro",
    tag: "הפלטפורמה המלאה",
    line: "כל מה שיש ב-Plus, ועוד כלים לספא עמוס יותר.",
    bullets: [
      "כל מה שיש ב-Plus",
      "עוזר צ'אט שעונה ללקוחות לפי הזמינות החיה",
      "חדרים, רשימת המתנה ושינוי מועד בקלות",
      "עד 3 סניפים, עם דוחות. אפשר להוסיף בהצעת מחיר",
      "תמיכה בעדיפות",
    ],
  },
};

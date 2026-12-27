import { PAYPAL_LIVE } from "@/lib/checkout";
/**
 * Everything the sales funnel says, in English (international site) and Hebrew (Israeli site).
 * The international site never mentions languages. The Israeli site does, because guests and
 * staff there speak Hebrew, Arabic, Russian, English, French and Spanish.
 */
export type FunnelLang = "en" | "he";

export interface FunnelCopy {
  dir: "ltr" | "rtl";
  meta: { title: string; description: string };
  header: {
    tagline: string;
    name: string;
    nav: { how: string; plans: string; faq: string };
    prices: string;
    demo: string;
    menu: string;
  };
  hero: { title: string; body: string; demo: string; prices: string; note: string; alt: string };
  demo: {
    badge: string;
    title: string;
    sub: string;
    roles: Record<"admin" | "therapist" | "customer", { title: string; copy: string }>;
    watchTitle: string;
    watchHint: string;
  };
  problems: { title: string; items: { title: string; copy: string; fix: string }[] };
  plans: {
    title: string;
    intro: string;
    priceLine: string;
    seeDemo: string;
    items: { tag: string; line: string; bullets: string[] }[];
    cta: string;
    /** The ELEVEX bundle. English site only: the other products are sold in English. */
    bundle: { title: string; body: string; link: string } | null;
  };
  faq: { title: string; items: { q: string; a: string }[] };
  prices: { badge: string; title: string; intro: string; ticks: string[] };
  form: {
    name: string;
    spa: string;
    email: string;
    country: string;
    choose: string;
    more: string;
    moreHint: string;
    /** Other ELEVEX products for the bundle. Empty on the Hebrew site. */
    extras: string[];
    extrasTitle: string;
    extrasHint: string;
    note: string;
    privacy: string;
    wishes: Record<string, string>;
    send: string;
    sending: string;
    errName: string;
    errEmail: string;
    errCountry: string;
    errSend: string;
    doneTitle: string;
    doneBody: string;
  };
  contact: {
    title: string;
    open: string;
    note: string;
    failed: string;
    sent: string;
    name: string;
    email: string;
    message: string;
    send: string;
    errName: string;
    errEmail: string;
    errMessage: string;
  };
  bar: { demo: string; prices: string };
  footer: {
    blurb: string;
    links: string;
    prices: string;
    plans: string;
    faq: string;
    privacy: string;
    visit: string;
    fictional: string;
  };
  cookies: { label: string; text: string; accept: string; decline: string };
  privacy: { title: string; updated: string; back: string; sections: { h: string; p: string }[] };
  banner: {
    live: string;
    sample: string;
    preview: string;
    act: string;
    plan: string;
    roles: { therapist: string; admin: string; customer: string };
    by: string;
    prices: string;
    reset: string;
    resetDone: string;
    more: string;
    nudge: string;
  };
  tour: {
    aria: string;
    prev: string;
    next: string;
    pause: string;
    play: string;
    works: string;
    devices: Record<"phone" | "tablet" | "desktop", string>;
    screens: string;
    of: string;
    groups: Record<"Guest" | "Therapist" | "Manager", { label: string; blurb: string }>;
    slides: Record<string, { title: string; caption: string }>;
  };
}

const en: FunnelCopy = {
  dir: "ltr",
  meta: {
    title: "SpaFlow by ELEVEX | Scheduling and Booking. Built for Spas",
    description:
      "Scheduling and booking, built for spas. Staff scheduling and online booking with therapist and manager portals, on phone, tablet or computer. Try the live demo, then get your price.",
  },
  header: {
    tagline: "by ELEVEX",
    name: "SpaFlow",
    nav: { how: "Live demo", plans: "Plans", faq: "Questions" },
    prices: "Get my price",
    demo: "Try the live demo",
    menu: "Open menu",
  },
  hero: {
    title: "Scheduling and booking. Built for spas.",
    body: "Your team's hours, your guests' bookings and your calendar, all in one place.",
    demo: "Try the live demo",
    prices: "Get my price",
    note: "From $99 a month. No sign-up to try it.",
    alt: "SpaFlow on a tablet and a phone: the manager sees who has sent their hours, and a guest picks a free time.",
  },
  demo: {
    badge: "Live demo",
    title: "Step inside. Pick a role.",
    sub: "A real working demo with sample data. You cannot break anything.",
    roles: {
      admin: { title: "Manager", copy: "The whole week at a glance" },
      therapist: { title: "Therapist", copy: "Send hours in two minutes" },
      customer: { title: "Guest", copy: "Book from any phone" },
    },
    watchTitle: "See it at work",
    watchHint: "A quick look at the app in action.",
  },
  problems: {
    title: "Sound familiar?",
    items: [
      {
        title: "Hours arrive late",
        copy: "By message, on paper, or not at all.",
        fix: "Therapists send them from their phone.",
      },
      {
        title: "Bookings clash",
        copy: "Guests land on hours nobody confirmed.",
        fix: "Guests only see confirmed times.",
      },
      {
        title: "Your weekend disappears",
        copy: "You build next week's schedule by hand.",
        fix: "The calendar fills itself.",
      },
    ],
  },
  plans: {
    title: "Pick the size that fits your spa.",
    intro:
      "Every plan includes unlimited therapists, hosting, security updates, maintenance, backups and email support.",
    priceLine:
      "From $99 a month, plus a one-time build fee that includes your first month. Your email shows both.",
    seeDemo: "See {name} in the demo",
    items: [
      {
        tag: "Scheduling and booking",
        line: "Use both, or only the scheduling.",
        bullets: [
          "Weekly hours, reminders and a clear schedule",
          "Online booking you can switch on or off",
          "We will try to connect your own booking tool, at no extra cost",
        ],
      },
      {
        tag: "Your website and payments",
        line: "Everything in Basic, and:",
        bullets: [
          "A website with your treatment menu",
          "Pay by card, PayPal, Apple Pay or Google Pay",
          "Connected to your own payment account",
        ],
      },
      {
        tag: "The full platform",
        line: "Everything in Plus, and:",
        bullets: [
          "Up to 3 locations, rooms and a waiting list",
          "A chat assistant for guests",
          "Priority support",
        ],
      },
    ],
    cta: "Get my price",
    bundle: {
      title: "Bundle & Save 20%",
      body: "Take SpaFlow with any other ELEVEX product and save 20% on all of them: the build fee and every month, for as long as you stay. Choose social media run for you, a digital office, or an app.",
      link: "See what else we do",
    },
  },
  faq: {
    title: "Good to know",
    items: [
      {
        q: "Do I need to be good with computers?",
        a: "No. Therapists tick boxes on their phone and you look at a calendar. We build and set up everything for you.",
      },
      {
        q: "What does it cost?",
        a: "Plans start from $99 a month. There is also a one-time build fee, which includes your first month. Hosting, security updates, maintenance, backups and email support are all included. We email your exact prices in your own currency, with no obligation.",
      },
      {
        q: "Can I keep my own booking tool?",
        a: "Yes. Use our booking, or keep yours and use our scheduling beside it. We will try to connect your own booking tool at no extra cost, where the tool allows it, and tell you honestly what is possible.",
      },
      {
        q: "Can guests and staff download the app?",
        a: "Yes. Guests and therapists can add it to their phone in a few taps and open it like any other app. The manager can use it on a phone, tablet or computer.",
      },
      {
        q: "Can I start small and upgrade later?",
        a: "Yes, anytime. You can move up from Basic to Plus or Pro whenever you are ready. The build fee for an upgrade is quoted to you before you decide.",
      },
      {
        q: "Is there a discount if I take more than SpaFlow?",
        a: "Yes. Take SpaFlow with any other ELEVEX product, such as social media run for you or a digital office, and you save 20% on all of them: the build fee and every month, for as long as you stay. Reply to your price email before you pay, and we send you one order with the discount taken off.",
      },
      {
        q: "What happens after I ask for my price?",
        a: `You get an email with your prices and three plans. Choose one with a single tap.${PAYPAL_LIVE ? " You see your order, pay securely with PayPal, and tell us about your team and treatments. Then we build." : ""} If you have a question, just reply to that email.`,
      },
    ],
  },
  prices: {
    badge: "Free, no obligation",
    title: "Get your price by email",
    intro: "Your price arrives within minutes, in your own currency, with three plans to choose from.",
    ticks: [
      "Takes about a minute",
      "Hosting, security updates, maintenance and support included",
      "A one-time build fee applies and includes your first month. Your email shows it.",
    ],
  },
  form: {
    name: "Your name",
    spa: "Spa name (optional)",
    email: "Email",
    country: "Country",
    choose: "Choose your country",
    more: "Tell us what you need (optional)",
    moreHint: "Tap all that apply. It helps us suggest a plan.",
    extras: ["Social media run for us", "A digital office", "Our own app"],
    extrasTitle: "Anything else for your spa? (optional)",
    extrasHint: "Take any two or more and save 20% on all of them.",
    note: "We email your price and one reminder. No obligation.",
    privacy: "Privacy",
    wishes: {
      bookings: "Online booking",
      publicSite: "A website for my spa",
      payments: "Online payments",
      bookingToolConnection: "I already use a booking tool",
      concierge: "A chat assistant",
      advancedOperations: "More than one location",
    },
    send: "Get my price",
    sending: "Sending",
    errName: "Please tell us your name.",
    errEmail: "Please check your email address.",
    errCountry: "Please choose your country, so we show your own currency.",
    errSend: "We could not send that. Please try again in a moment.",
    doneTitle: "Check your email",
    doneBody:
      "Your prices are on their way, in your own currency. If you do not see them within a few minutes, look in your spam folder.",
  },
  contact: {
    title: "Still have a question?",
    open: "Send us a message",
    note: "We reply by email, usually within one business day.",
    failed: "Your message could not be sent. Please try again in a moment.",
    sent: "Thank you. We will be in touch shortly.",
    name: "Full name",
    email: "Email",
    message: "How may we help?",
    send: "Send message",
    errName: "Please share your name.",
    errEmail: "A valid email is required.",
    errMessage: "A short message helps us prepare.",
  },
  bar: { demo: "Try the demo", prices: "Get my price" },
  footer: {
    blurb: "Staff scheduling and online booking for spas and wellness centres.",
    links: "Page links",
    prices: "Get my price",
    plans: "Plans",
    faq: "Questions",
    privacy: "Privacy",
    visit: "Visit ELEVEX",
    fictional: "a fictional spa used for demonstrations",
  },
  cookies: {
    label: "Cookie choice",
    text: "May we use cookies to count visits and see how people find us?",
    accept: "Accept",
    decline: "Decline",
  },
  privacy: {
    title: "Privacy",
    updated: "Last updated: 26 December 2026",
    back: "Back to SpaFlow",
    sections: [
      {
        h: "What we collect",
        p: "When you ask for a price: your name, email address, country, your spa's name if you give it, and what you tell us you need. When you send us a message: your name, email address and message. If you order, we also ask about your team, treatments and opening hours.",
      },
      {
        h: "How we use it",
        p: "To email your price and one reminder, to answer you, and to build and support your system if you order. We do not sell your details or pass them to anyone for their own marketing.",
      },
      {
        h: "Payments",
        p: "You pay on PayPal. PayPal handles your card or account details, and we never see or store them.",
      },
      {
        h: "Who helps us",
        p: "We use a few trusted tools to run this site, store requests, send email and take payments. They work under their own privacy and security terms.",
      },
      {
        h: "Cookies and visit counts",
        p: "We use Google Analytics to count visits and see how people find us. If you are in Europe or the UK, analytics cookies stay off until you accept them. The demo also remembers your choices in your own browser.",
      },
      {
        h: "Your choices",
        p: "You can ask to see, correct or delete your details at any time. Write to info@elevex.digital.",
      },
    ],
  },
  banner: {
    live: "Live demo.",
    sample: "Everything here is sample data.",
    preview: "Show plan",
    act: "Viewing as",
    plan: "Plan",
    roles: { therapist: "Therapist", admin: "Manager", customer: "Guest" },
    by: "By ELEVEX",
    prices: "Get my price",
    reset: "Reset demo",
    resetDone: "Demo reset. Everything is back to the start.",
    more: "Demo options",
    nudge: "Want this running in your spa?",
  },
  tour: {
    aria: "A guided tour of the scheduling demo",
    prev: "Previous screen",
    next: "Next screen",
    works: "Also works on your phone and computer",
    devices: { phone: "Phone", tablet: "Tablet", desktop: "Computer" },
    screens: "Pick a screen",
    pause: "Pause the tour",
    play: "Play the tour",
    of: "of",
    groups: {
      Guest: { label: "Your guests", blurb: "Booking in under a minute" },
      Therapist: { label: "Your therapists", blurb: "Hours sent in seconds" },
      Manager: { label: "You", blurb: "The whole week at a glance" },
    },
    slides: {},
  },
};

const he: FunnelCopy = {
  dir: "rtl",
  meta: {
    title: "שיבוצים והזמנות. מותאם לספא | SpaFlow מבית ELEVEX",
    description:
      "שיבוצים והזמנות, מותאם לספא. שיבוץ צוות והזמנות אונליין עם אזור למטפלים ולמנהלים, בנייד, בטאבלט ובמחשב. נסו את הדמו החי ואז קבלו מחיר במייל.",
  },
  header: {
    tagline: "מבית ELEVEX",
    name: "SpaFlow",
    nav: { how: "הדמו החי", plans: "חבילות", faq: "שאלות" },
    prices: "קבלו מחיר",
    demo: "נסו את הדמו החי",
    menu: "פתיחת תפריט",
  },
  hero: {
    title: "שיבוצים והזמנות. מותאם לספא.",
    body: "שעות הצוות, הזמנות הלקוחות והיומן שלכם, הכול במקום אחד.",
    demo: "נסו את הדמו החי",
    prices: "קבלו מחיר",
    note: "החל מ־₪349 לחודש. אפשר לנסות בלי הרשמה.",
    alt: "SpaFlow בטאבלט ובנייד: המנהלת רואה מי שלח את השעות, ולקוחה בוחרת שעה פנויה.",
  },
  demo: {
    badge: "דמו חי",
    title: "היכנסו לדמו. בחרו תפקיד.",
    sub: "דמו אמיתי שעובד, עם נתוני דוגמה. אי אפשר לקלקל כלום.",
    roles: {
      admin: { title: "מנהלים", copy: "כל השבוע במבט אחד" },
      therapist: { title: "מטפלים", copy: "שולחים שעות בשתי דקות" },
      customer: { title: "לקוחות", copy: "מזמינים מכל נייד" },
    },
    watchTitle: "ראו את זה בפעולה",
    watchHint: "מבט קצר על המערכת בעבודה.",
  },
  problems: {
    title: "מוכר לכם?",
    items: [
      {
        title: "השעות מגיעות באיחור",
        copy: "בוואטסאפ, על פתק, או בכלל לא.",
        fix: "המטפלים שולחים אותן מהנייד.",
      },
      {
        title: "הזמנות מתנגשות",
        copy: "לקוחות נקבעים לשעות שאף אחד לא אישר.",
        fix: "הלקוחות רואים רק שעות מאושרות.",
      },
      {
        title: "סוף השבוע נעלם",
        copy: "אתם בונים ביד את הסידור לשבוע הבא.",
        fix: "היומן מתמלא לבד.",
      },
    ],
  },
  plans: {
    title: "בחרו את החבילה שמתאימה לספא שלכם.",
    intro:
      "כל חבילה כוללת אנשי צוות ללא הגבלה, אחסון, עדכוני אבטחה, תחזוקה, גיבויים ותמיכה במייל.",
    priceLine:
      "החל מ־₪349 לחודש, ועוד עלות בנייה חד־פעמית שכוללת את החודש הראשון. שני המחירים מופיעים במייל.",
    seeDemo: "ראו את {name} בדמו",
    items: [
      {
        tag: "שיבוץ והזמנות",
        line: "אפשר להשתמש בשניהם, או רק בשיבוץ.",
        bullets: [
          "שעות שבועיות, תזכורות וסידור עבודה ברור",
          "הזמנות אונליין שאפשר להפעיל ולכבות",
          "ננסה לחבר את כלי ההזמנות שכבר יש לכם, בלי עלות נוספת",
          "עברית ואנגלית",
        ],
      },
      {
        tag: "אתר ותשלומים",
        line: "כל מה שיש ב־Basic, ועוד:",
        bullets: [
          "אתר עם תפריט הטיפולים שלכם",
          "תשלום בכרטיס אשראי, פייפאל, אפל פיי או גוגל פיי",
          "מחובר לחשבון התשלומים שלכם",
          "גם ערבית, רוסית, צרפתית וספרדית",
        ],
      },
      {
        tag: "הפלטפורמה המלאה",
        line: "כל מה שיש ב־Plus, ועוד:",
        bullets: [
          "עד 3 סניפים, חדרים ורשימת המתנה",
          "עוזר צ'אט ללקוחות",
          "תמיכה בעדיפות",
        ],
      },
    ],
    cta: "קבלו מחיר",
    bundle: null,
  },
  faq: {
    title: "טוב לדעת",
    items: [
      {
        q: "צריך להבין במחשבים?",
        a: "לא. אנשי הצוות מסמנים שעות בנייד, ואתם מסתכלים ביומן. אנחנו בונים ומגדירים הכול בשבילכם.",
      },
      {
        q: "כמה זה עולה?",
        a: "החבילות מתחילות מ־₪349 לחודש. יש גם עלות בנייה חד־פעמית, שכוללת את החודש הראשון. אחסון, עדכוני אבטחה, תחזוקה, גיבויים ותמיכה במייל כלולים. נשלח לכם את המחירים המדויקים בשקלים, בלי התחייבות. אפשר לשדרג בכל עת, ועלות הבנייה של השדרוג תימסר לכם לפני שתחליטו.",
      },
      {
        q: "אפשר להמשיך עם כלי ההזמנות שלי?",
        a: "כן. אפשר להשתמש בהזמנות שלנו, או להשאיר את שלכם ולהשתמש בשיבוץ שלנו לצידו. ננסה לחבר את הכלי שלכם בלי עלות נוספת, אם הכלי מאפשר זאת, ונאמר לכם בכנות מה אפשרי.",
      },
      {
        q: "לקוחות וצוות יכולים להוריד את האפליקציה?",
        a: "כן. מוסיפים אותה לנייד בכמה נגיעות ופותחים כמו כל אפליקציה. המנהלים יכולים להשתמש בה בנייד, בטאבלט או במחשב.",
      },
      {
        q: "אילו שפות יש?",
        a: "המערכת עובדת בעברית ובאנגלית בכל חבילה. ב־Plus וב־Pro יש גם ערבית, רוסית, צרפתית וספרדית, ללקוחות ולצוות.",
      },
      {
        q: "מה קורה אחרי שמבקשים מחיר?",
        a: `אתם מקבלים מייל עם המחירים ושלוש חבילות, ובוחרים אחת בלחיצה.${PAYPAL_LIVE ? " רואים את ההזמנה, משלמים בצורה מאובטחת בפייפאל ומספרים לנו על הצוות והטיפולים. ואז אנחנו בונים." : ""} יש שאלה? פשוט משיבים למייל.`,
      },
    ],
  },
  prices: {
    badge: "חינם, בלי התחייבות",
    title: "קבלו מחיר במייל",
    intro: "המחיר מגיע תוך כמה דקות, בשקלים, עם שלוש חבילות לבחירה.",
    ticks: [
      "לוקח בערך דקה",
      "אחסון, עדכוני אבטחה, תחזוקה ותמיכה כלולים",
      "יש עלות בנייה חד־פעמית, שכוללת את החודש הראשון. היא מופיעה במייל.",
    ],
  },
  form: {
    name: "השם שלכם",
    spa: "שם הספא (לא חובה)",
    email: "אימייל",
    country: "מדינה",
    choose: "בחרו מדינה",
    more: "ספרו לנו מה אתם צריכים (לא חובה)",
    moreHint: "סמנו את כל מה שמתאים. זה עוזר לנו להציע חבילה.",
    extras: [],
    extrasTitle: "",
    extrasHint: "",
    note: "נשלח לכם את המחיר ותזכורת אחת. בלי התחייבות.",
    privacy: "פרטיות",
    wishes: {
      bookings: "הזמנות אונליין",
      publicSite: "אתר לספא שלי",
      payments: "תשלומים אונליין",
      bookingToolConnection: "כבר יש לי כלי הזמנות",
      concierge: "עוזר צ'אט",
      advancedOperations: "יותר מסניף אחד",
    },
    send: "קבלו מחיר",
    sending: "שולחים",
    errName: "כתבו את השם שלכם.",
    errEmail: "בדקו את כתובת האימייל.",
    errCountry: "בחרו מדינה, כדי שנציג את המטבע שלכם.",
    errSend: "לא הצלחנו לשלוח. נסו שוב בעוד רגע.",
    doneTitle: "בדקו את המייל",
    doneBody: "המחירים בדרך אליכם, בשקלים. אם לא ראיתם אותם תוך כמה דקות, בדקו בתיקיית הספאם.",
  },
  contact: {
    title: "עדיין יש לכם שאלה?",
    open: "שלחו לנו הודעה",
    note: "אנחנו משיבים במייל, בדרך כלל תוך יום עסקים.",
    failed: "לא הצלחנו לשלוח את ההודעה. נסו שוב בעוד רגע.",
    sent: "תודה. נחזור אליכם בקרוב.",
    name: "שם מלא",
    email: "אימייל",
    message: "במה נוכל לעזור?",
    send: "שליחת הודעה",
    errName: "כתבו את השם שלכם.",
    errEmail: "נדרשת כתובת אימייל תקינה.",
    errMessage: "הודעה קצרה תעזור לנו להתכונן.",
  },
  bar: { demo: "נסו את הדמו", prices: "קבלו מחיר" },
  footer: {
    blurb: "שיבוץ צוות והזמנות אונליין לספא ולמרכזי טיפולים.",
    links: "קישורים בעמוד",
    prices: "קבלו מחיר",
    plans: "חבילות",
    faq: "שאלות",
    privacy: "פרטיות",
    visit: "לאתר ELEVEX",
    fictional: "ספא בדיוני לצורכי הדגמה",
  },
  cookies: {
    label: "בחירת עוגיות",
    text: "אפשר להשתמש בעוגיות כדי לספור ביקורים ולראות איך הגעתם אלינו?",
    accept: "אישור",
    decline: "לא תודה",
  },
  privacy: {
    title: "פרטיות",
    updated: "עודכן לאחרונה: 26 בדצמבר 2026",
    back: "חזרה ל־SpaFlow",
    sections: [
      {
        h: "מה אנחנו אוספים",
        p: "כשמבקשים מחיר: שם, כתובת אימייל, שם הספא אם כתבתם אותו, ומה שסיפרתם לנו שאתם צריכים. כששולחים הודעה: שם, כתובת אימייל וההודעה עצמה. אם מזמינים, נשאל גם על הצוות, הטיפולים ושעות הפתיחה.",
      },
      {
        h: "איך אנחנו משתמשים בזה",
        p: "כדי לשלוח לכם את המחיר ותזכורת אחת, לענות לכם, ולבנות את המערכת ולתמוך בה אם תזמינו. אנחנו לא מוכרים את הפרטים שלכם ולא מעבירים אותם לאחרים לצורכי השיווק שלהם.",
      },
      {
        h: "תשלומים",
        p: "משלמים דרך פייפאל. פייפאל מטפלת בפרטי הכרטיס או החשבון, ואנחנו לא רואים ולא שומרים אותם.",
      },
      {
        h: "מי עוזר לנו",
        p: "אנחנו משתמשים בכמה כלים מוכרים כדי להפעיל את האתר, לשמור פניות, לשלוח מיילים ולקבל תשלומים. הם פועלים לפי תנאי הפרטיות והאבטחה שלהם.",
      },
      {
        h: "עוגיות וספירת ביקורים",
        p: "אנחנו משתמשים בגוגל אנליטיקס כדי לספור ביקורים ולראות איך הגעתם אלינו. באירופה ובבריטניה העוגיות האלה כבויות עד שמאשרים אותן. הדמו גם זוכר את הבחירות שלכם בדפדפן שלכם.",
      },
      {
        h: "הבחירות שלכם",
        p: "אפשר לבקש בכל עת לראות, לתקן או למחוק את הפרטים שלכם. כתבו אל info@elevex.digital.",
      },
    ],
  },
  banner: {
    live: "דמו חי.",
    sample: "כל המידע כאן הוא נתוני דוגמה.",
    preview: "מציגים חבילה",
    act: "תצוגה של",
    plan: "חבילה",
    roles: { therapist: "מטפלים", admin: "מנהלים", customer: "לקוחות" },
    by: "מאת ELEVEX",
    prices: "קבלו מחיר",
    reset: "איפוס הדמו",
    resetDone: "הדמו אופס. הכול חזר להתחלה.",
    more: "אפשרויות הדמו",
    nudge: "רוצים את זה בספא שלכם?",
  },
  tour: {
    aria: "סיור מודרך בדמו של מערכת השיבוצים",
    prev: "המסך הקודם",
    next: "המסך הבא",
    works: "עובד גם בנייד ובמחשב",
    devices: { phone: "טלפון", tablet: "טאבלט", desktop: "מחשב" },
    screens: "בחרו מסך",
    pause: "עצירת הסיור",
    play: "הפעלת הסיור",
    of: "מתוך",
    groups: {
      Guest: { label: "הלקוחות שלכם", blurb: "מזמינים בפחות מדקה" },
      Therapist: { label: "הצוות שלכם", blurb: "שעות נשלחות בשניות" },
      Manager: { label: "אתם", blurb: "כל השבוע במבט אחד" },
    },
    slides: {
      g1: { title: "בוחרים טיפול", caption: "הלקוחות בוחרים מהתפריט שלכם, מכל נייד." },
      g2: { title: "בוחרים יום", caption: "אפשר לבחור רק בימים שאתם פתוחים." },
      g3: { title: "בוחרים שעה", caption: "רק שעות פנויות. אף אחד לא נרשם פעמיים." },
      g4: {
        title: "בוחרים מטפלת",
        caption: "הלקוחות בוחרים אצל מי, או משאירים לכם לשבץ את מי שהכי מתאים.",
      },
      g5: { title: "מאשרים ומשלמים", caption: "סיכום ברור, ואז תשלום עכשיו או בספא." },
      g5w: { title: "משלמים איך שנוח", caption: "כרטיס, פייפאל, אפל פיי או גוגל פיי." },
      g6: { title: "הוזמן, וקל לשנות", caption: "לקוחות יכולים להזיז או לבטל לבד." },
      g7: { title: "שינוי מועד בשניות", caption: "בלי טלפונים ובלי הודעות הלוך ושוב." },
      t1: { title: "קובעים את השבוע", caption: "כל אחד מהצוות מסמן את השעות שהוא יכול לעבוד." },
      t2: {
        title: "משנים הכול מיד",
        caption: "לחיצה על שעה מפעילה או מכבה. אפשר לחזור על שבוע שעבר בלחיצה.",
      },
      t3: { title: "מאשרים את השבוע", caption: "איש הצוות מאשר ואתם רואים מיד. בלי לרדוף." },
      t4: { title: "חופשות בטיפול", caption: "חופשה או יום היעדרות מבקשים באותו מקום." },
      t5: {
        title: "הסידור האישי, תמיד מעודכן",
        caption: "כל ההזמנות ברשימה אחת, שמתעדכנת ברגע שלקוח מזמין.",
      },
      t6: {
        title: "ההכנסות, ברורות והוגנות",
        caption: "כל איש צוות רואה מה הרוויח. אתם עונים על פחות שאלות.",
      },
      m1: { title: "היום שלכם במבט אחד", caption: "הזמנות, הכנסות וכמה עמוס אצלכם." },
      m2: { title: "מי שלח את השעות", caption: "רואים מי כבר שלח, ומזכירים לשאר בלחיצה." },
      m3: { title: "יומן אחד לכולם", caption: "כל הצוות והחדרים במסך אחד." },
      m4: { title: "הזמנה ללקוח שהגיע או התקשר", caption: "מוסיפים הזמנה בכמה לחיצות." },
      m5: { title: "הצוות שלכם במקום אחד", caption: "מוסיפים אנשי צוות וקובעים מי עושה מה." },
      m6: { title: "התפריט שלכם, המחירים שלכם", caption: "מפעילים ומכבים טיפולים מתי שרוצים." },
      m7: {
        title: "מגדירים לפי הצרכים שלכם",
        caption: "תשלומים לצוות, מועדים וחדרים, הכול בידיים שלכם.",
      },
    },
  },
};

export const FUNNEL: Record<FunnelLang, FunnelCopy> = { en, he };

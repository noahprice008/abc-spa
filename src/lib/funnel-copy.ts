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
  teaser: string;
  header: {
    tagline: string;
    name: string;
    nav: { how: string; plans: string; faq: string };
    prices: string;
    demo: string;
    menu: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    body: string;
    demo: string;
    prices: string;
    ticks: string[];
  };
  demo: {
    badge: string;
    title: string;
    sub: string;
    tryTitle: string;
    tryHint: string;
    safe: string;
    watchTitle: string;
    watchHint: string;
  };
  problems: { title: string; items: { title: string; copy: string }[] };
  how: {
    eyebrow: string;
    title: string;
    intro: string;
    steps: { title: string; copy: string; cta: string }[];
  };
  plans: {
    eyebrow: string;
    title: string;
    intro: string;
    seeDemo: string;
    items: { tag: string; line: string; bullets: string[] }[];
    boxStrong: string;
    boxRest: string;
    cta: string;
  };
  faq: { eyebrow: string; title: string; items: { q: string; a: string }[] };
  prices: { badge: string; title: string; intro: string; ticks: string[] };
  form: {
    name: string;
    spa: string;
    email: string;
    country: string;
    choose: string;
    matters: string;
    optional: string;
    wishes: Record<string, string>;
    consent: string;
    send: string;
    sending: string;
    errName: string;
    errEmail: string;
    errCountry: string;
    errConsent: string;
    errSend: string;
    doneTitle: string;
    doneBody: string;
  };
  final: { title: string; body: string; demo: string; prices: string; built: string };
  contact: {
    title: string;
    body: string;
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
    tryTitle: string;
    therapist: string;
    manager: string;
    guest: string;
    menu: string;
    ownTitle: string;
    prices: string;
    plans: string;
    faq: string;
    builtTitle: string;
    builtBody: string;
    visit: string;
    fictional: string;
    backToTop: string;
    priceNote: string;
  };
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
  teaser: "Plans from $99 a month",
  header: {
    tagline: "by ELEVEX",
    name: "SpaFlow",
    nav: { how: "Live demo", plans: "Plans", faq: "Questions" },
    prices: "Get my price",
    demo: "Try the live demo",
    menu: "Open menu",
  },
  hero: {
    eyebrow: "Scheduling and booking for spas",
    title: "Scheduling and booking. Built for spas.",
    body: "Your team's hours, your guests' bookings and your calendar, all in one place.",
    demo: "Try the live demo",
    prices: "Get my price",
    ticks: [
      "Free to try",
      "No sign-up",
      "No password",
      "Works on phone, tablet and computer",
      "Guests and staff can download the app",
    ],
  },
  demo: {
    badge: "Live demo",
    title: "Try SpaFlow right now",
    sub: "Click a role and use the real working demo. It is sample data, so you cannot break anything.",
    tryTitle: "Pick a role and try it yourself",
    tryHint: "Click a role and you are straight inside the working demo.",
    safe: "No sign-up, no password. Everything is sample data.",
    watchTitle: "See it at work",
    watchHint: "A quick look at the app in action.",
  },
  problems: {
    title: "Sound familiar?",
    items: [
      {
        title: "Availability arrives late",
        copy: "It comes by WhatsApp, on paper or in a spreadsheet, and someone always forgets.",
      },
      {
        title: "Bookings clash",
        copy: "Phone and online bookings land on hours that nobody confirmed.",
      },
      {
        title: "Your weekend disappears",
        copy: "You spend it chasing replies and building next week's schedule by hand.",
      },
    ],
  },
  how: {
    eyebrow: "How it works",
    title: "Three steps. Try each one yourself.",
    intro: "This is a real working demo of a fictional spa. Tap a step and you will be inside it.",
    steps: [
      {
        title: "Your therapists send their week",
        copy: "Each therapist ticks the hours they can work and confirms. It takes two minutes, on any phone.",
        cta: "Try it as a therapist",
      },
      {
        title: "You see everything in one place",
        copy: "See who has sent their week and who is late, and send a reminder with one tap. The calendar fills itself.",
        cta: "Try it as the manager",
      },
      {
        title: "Guests only book real times",
        copy: "Online and phone bookings only offer hours a qualified therapist confirmed. No more clashes.",
        cta: "Try it as a guest",
      },
    ],
  },
  plans: {
    eyebrow: "Plans",
    title: "Pick the size that fits your spa.",
    intro:
      "Every plan includes scheduling, booking and unlimited therapists, plus hosting, security updates, maintenance, backups and email support. Start small and upgrade anytime, no fuss.",
    seeDemo: "See {name} in the demo",
    items: [
      {
        tag: "Scheduling and booking",
        line: "Your team sends their hours online and guests book the free ones. Use the booking, or only the scheduling.",
        bullets: [
          "Weekly hours, reminders and a clear schedule",
          "Online booking you can switch on or off",
          "We will try to connect your own booking tool, at no extra cost",
        ],
      },
      {
        tag: "Your website and payments",
        line: "Everything in Basic, plus a website for your spa and online payments.",
        bullets: [
          "A website with your treatment menu",
          "Pay by card, PayPal, Apple Pay or Google Pay",
          "Connected to your own payment account",
        ],
      },
      {
        tag: "The full platform",
        line: "Everything in Plus, plus extra tools for a busier spa.",
        bullets: [
          "Up to 3 locations, rooms and a waiting list",
          "A chat assistant for guests",
          "Priority support",
        ],
      },
    ],
    boxStrong: "Your exact prices come by email.",
    boxRest:
      " Tell us about your spa and we send them in your own currency, with no obligation. Upgrade build fees are quoted before you decide.",
    cta: "Get my price",
  },
  faq: {
    eyebrow: "Questions",
    title: "Good to know.",
    items: [
      {
        q: "Can my guests and staff download the app?",
        a: "Yes. Guests and therapists can add the app to their phone in a few taps and open it like any other app. The manager can use it on any device: phone, tablet or computer.",
      },
      {
        q: "Do I need to be good with computers?",
        a: "No. Therapists tick boxes on their phone and you look at a calendar. We build and set up everything for you.",
      },
      {
        q: "What does it cost?",
        a: "Plans start from $99 a month. Hosting, security updates, maintenance, backups and email support are all included. Tell us about your spa and we email your exact prices, in your own currency, straight away. There is no obligation.",
      },
      {
        q: "Can I start small and upgrade later?",
        a: "Yes, anytime, no fuss. You can move up from Basic to Plus or Pro whenever you are ready. The build fee for an upgrade is quoted to you before you decide.",
      },
      {
        q: "I already have a booking tool. Can I keep it?",
        a: "Yes. Use our booking, or keep yours and use our scheduling beside it. We will try to connect your own booking tool at no extra cost, where the tool allows it. Tell us which one you use when you order and we will tell you honestly what is possible.",
      },
      {
        q: "What happens after I tell you about my spa?",
        a: `You get an email with your prices and three plans. Choose one with a single tap.${PAYPAL_LIVE ? " You see your order, pay securely with PayPal, and tell us about your team and treatments. Then we build." : ""} If you have a question, just reply to that email and it goes straight to our team.`,
      },
    ],
  },
  prices: {
    badge: "Free, no obligation",
    title: "Get your price by email",
    intro:
      "Tell us a little about your spa. Your price arrives in your own currency within minutes, with three plans to choose from.",
    ticks: [
      "Takes about a minute",
      "Prices in your own currency",
      "Hosting, security updates, maintenance and support included",
    ],
  },
  form: {
    name: "Your name",
    spa: "Spa name (optional)",
    email: "Email",
    country: "Country",
    choose: "Choose your country",
    matters: "What matters most?",
    optional: "(optional)",
    wishes: {
      bookings: "Online booking",
      publicSite: "A website for my spa",
      payments: "Online payments",
      bookingToolConnection: "I already use a booking tool",
      concierge: "A chat assistant",
      advancedOperations: "More than one location",
    },
    consent: "Email me my price. No obligation, and we will not send you anything else.",
    send: "Email me my price",
    sending: "Sending",
    errName: "Please tell us your name.",
    errEmail: "Please check your email address.",
    errCountry: "Please choose your country, so we show your own currency.",
    errConsent: "Please tick the box so we may email your price.",
    errSend: "We could not send that. Please try again in a moment.",
    doneTitle: "Check your email",
    doneBody:
      "Your prices are on their way, in your own currency. If you do not see them within a few minutes, look in your spam folder.",
  },
  final: {
    title: "Ready to stop chasing availability?",
    body: "See it working first, then tell us about your spa. We email your prices straight away.",
    demo: "Try the live demo",
    prices: "Get my price",
    built: "Designed and built by",
  },
  contact: {
    title: "Still have a question?",
    body: "Send us a message and we will reply by email.",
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
    blurb: "A working demo of staff scheduling and online booking for spas and wellness centres.",
    tryTitle: "Try the demo",
    therapist: "As a therapist",
    manager: "As the manager",
    guest: "As a guest",
    menu: "The demo treatment menu",
    ownTitle: "Get your own",
    prices: "Get my price",
    plans: "Basic, Plus and Pro",
    faq: "Common questions",
    builtTitle: "Built by",
    builtBody: "ELEVEX designs and builds your own copy around your team, treatments and brand.",
    visit: "Visit ELEVEX",
    fictional: "a fictional spa used for demonstrations",
    backToTop: "Back to top",
    priceNote: "Prices are sent by email for your country. No obligation.",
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
      "שיבוצים והזמנות, מותאם לספא. שיבוץ צוות והזמנות אונליין עם אזור למטפלים ולמנהלים, בנייד, בטאבלט ובמחשב. נסו את הדמו החי ואז קבלו את ההטבה.",
  },
  teaser: "חבילות החל מ־₪349 לחודש",
  header: {
    tagline: "מבית ELEVEX",
    name: "SpaFlow",
    nav: { how: "הדמו החי", plans: "חבילות", faq: "שאלות" },
    prices: "קבל את ההטבה",
    demo: "נסו את הדמו החי",
    menu: "פתיחת תפריט",
  },
  hero: {
    eyebrow: "שיבוץ והזמנות לספא",
    title: "שיבוצים והזמנות. מותאם לספא.",
    body: "שעות הצוות, הזמנות האורחים והיומן שלכם, הכול במקום אחד.",
    demo: "נסו את הדמו החי",
    prices: "קבל את ההטבה",
    ticks: [
      "ניסיון בחינם",
      "בלי הרשמה",
      "בלי סיסמה",
      "עובד בנייד, בטאבלט ובמחשב",
      "הלקוחות והצוות מורידים את האפליקציה",
    ],
  },
  demo: {
    badge: "דמו חי",
    title: "נסו את המערכת עכשיו",
    sub: "לחצו על תפקיד ועבדו על הדמו האמיתי. הנתונים הם דוגמה, אז אי אפשר לקלקל כלום.",
    tryTitle: "בחרו תפקיד ונסו בעצמכם",
    tryHint: "לחצו על תפקיד ותיכנסו ישר לדמו העובד.",
    safe: "בלי הרשמה ובלי סיסמה. הכול נתוני דוגמה.",
    watchTitle: "ראו את זה בפעולה",
    watchHint: "מבט קצר על המערכת בעבודה.",
  },
  problems: {
    title: "מוכר לכם?",
    items: [
      {
        title: "הזמינות מגיעה באיחור",
        copy: "היא מגיעה בוואטסאפ, על נייר או באקסל, ותמיד מישהו שוכח.",
      },
      {
        title: "הזמנות מתנגשות",
        copy: "הזמנות בטלפון ואונליין נופלות על שעות שאף אחד לא אישר.",
      },
      {
        title: "סוף השבוע נעלם",
        copy: "אתם מבלים אותו במרדף אחרי תשובות ובבניית סידור העבודה לשבוע הבא, ידנית.",
      },
    ],
  },
  how: {
    eyebrow: "איך זה עובד",
    title: "שלושה שלבים. נסו כל אחד בעצמכם.",
    intro: "זה דמו אמיתי ועובד של ספא בדיוני. לחצו על שלב ותהיו בתוכו.",
    steps: [
      {
        title: "הצוות שולח את השבוע שלו",
        copy: "כל איש צוות מסמן את השעות שהוא יכול לעבוד ומאשר. זה לוקח שתי דקות, מכל נייד.",
        cta: "נסו כמטפל/ת",
      },
      {
        title: "אתם רואים הכול במקום אחד",
        copy: "רואים מי שלח ומי מאחר, ושולחים תזכורת בלחיצה אחת. היומן מתמלא לבד.",
        cta: "נסו כמנהל/ת",
      },
      {
        title: "לקוחות מזמינים רק שעות אמיתיות",
        copy: "הזמנות אונליין וטלפוניות מציעות רק שעות שאיש צוות מתאים אישר. נגמרו ההתנגשויות.",
        cta: "נסו כלקוח/ה",
      },
    ],
  },
  plans: {
    eyebrow: "חבילות",
    title: "בחרו את החבילה שמתאימה לספא שלכם.",
    intro:
      "כל חבילה כוללת שיבוץ, הזמנות ואנשי צוות ללא הגבלה, וגם אחסון, עדכוני אבטחה, תחזוקה, גיבויים ותמיכה במייל. מתחילים בקטן ומשדרגים בכל עת, בלי טרחה.",
    seeDemo: "ראו את {name} בדמו",
    items: [
      {
        tag: "שיבוץ והזמנות",
        line: "הצוות שולח שעות אונליין והלקוחות מזמינים את הפנויות. אפשר להשתמש בהזמנות, או רק בשיבוץ.",
        bullets: [
          "שעות שבועיות, תזכורות וסידור עבודה ברור",
          "הזמנות אונליין שאפשר להפעיל ולכבות",
          "ננסה לחבר את כלי ההזמנות שכבר יש לכם, בלי עלות נוספת",
          "עברית ואנגלית",
        ],
      },
      {
        tag: "אתר ותשלומים",
        line: "כל מה שיש בחבילת Basic, ועוד אתר לספא שלכם ותשלומים אונליין.",
        bullets: [
          "אתר עם תפריט הטיפולים שלכם",
          "תשלום בכרטיס אשראי, פייפאל, אפל פיי או גוגל פיי",
          "מחובר לחשבון התשלומים שלכם",
          "בנוסף: ערבית, רוסית, צרפתית וספרדית ללקוחות ולצוות",
        ],
      },
      {
        tag: "הפלטפורמה המלאה",
        line: "כל מה שיש בחבילת Plus, ועוד כלים לספא עמוס יותר.",
        bullets: [
          "עד 3 סניפים, חדרים ורשימת המתנה",
          "עוזר צ'אט ללקוחות",
          "תמיכה בעדיפות",
          "כל שש השפות",
        ],
      },
    ],
    boxStrong: "המחירים המדויקים מגיעים במייל.",
    boxRest:
      " ספרו לנו על הספא ונשלח אותם בשקלים, בלי התחייבות. עלות בנייה של שדרוג תימסר לכם לפני שתחליטו.",
    cta: "קבל את ההטבה",
  },
  faq: {
    eyebrow: "שאלות",
    title: "טוב לדעת.",
    items: [
      {
        q: "הלקוחות והצוות יכולים להוריד את האפליקציה?",
        a: "כן. לקוחות ואנשי הצוות מוסיפים את האפליקציה לטלפון בכמה נגיעות ופותחים אותה כמו כל אפליקציה. ההנהלה יכולה להשתמש בה בכל מכשיר: טלפון, טאבלט או מחשב.",
      },
      {
        q: "צריך להבין במחשבים?",
        a: "לא. אנשי הצוות מסמנים תיבות בנייד ואתם מסתכלים ביומן. אנחנו בונים ומקימים הכול בשבילכם.",
      },
      {
        q: "כמה זה עולה?",
        a: "אחסון, עדכוני אבטחה, תחזוקה, גיבויים ותמיכה במייל כלולים בכל חבילה. ספרו לנו על הספא ונשלח לכם את המחירים המדויקים בשקלים, מיד. בלי התחייבות.",
      },
      {
        q: "אפשר להתחיל בקטן ולשדרג אחר כך?",
        a: "כן, בכל עת, בלי טרחה. אפשר לעבור מחבילת Basic לחבילת Plus או לחבילת Pro כשתהיו מוכנים. עלות הבנייה של השדרוג תימסר לכם לפני שתחליטו.",
      },
      {
        q: "כבר יש לי כלי הזמנות. אפשר להמשיך איתו?",
        a: "כן. אפשר להשתמש בהזמנות שלנו, או להשאיר את שלכם ולהשתמש בשיבוץ שלנו לצידו. ננסה לחבר את כלי ההזמנות שלכם בלי עלות נוספת, כשהכלי מאפשר זאת. ספרו לנו באיזה כלי אתם משתמשים ונאמר לכם בכנות מה אפשרי.",
      },
      {
        q: "אילו שפות יש?",
        a: "ממשק הלקוחות והצוות עובד בעברית ובאנגלית בכל חבילה. בחבילות Plus ו-Pro מתווספות ערבית, רוסית, צרפתית וספרדית, כדי שגם הלקוחות והצוות שלכם ירגישו בבית.",
      },
      {
        q: "מה קורה אחרי שסיפרתי לכם על הספא?",
        a: `אתם מקבלים מייל עם המחירים ושלוש חבילות. בוחרים אחת בלחיצה.${PAYPAL_LIVE ? " רואים את ההזמנה, משלמים בצורה מאובטחת בפייפאל ומספרים לנו על הצוות והטיפולים. ואז אנחנו בונים." : ""} אם יש שאלה, פשוט משיבים למייל והיא מגיעה ישר לצוות שלנו.`,
      },
    ],
  },
  prices: {
    badge: "חינם, בלי התחייבות",
    title: "קבל את ההטבה במייל",
    intro: "ספרו לנו קצת על הספא.",
    ticks: ["לוקח בערך דקה", "מחירים בשקלים", "אחסון, עדכוני אבטחה, תחזוקה ותמיכה כלולים"],
  },
  form: {
    name: "השם שלכם",
    spa: "שם הספא (לא חובה)",
    email: "אימייל",
    country: "מדינה",
    choose: "בחרו מדינה",
    matters: "מה הכי חשוב לכם?",
    optional: "(לא חובה)",
    wishes: {
      bookings: "הזמנות אונליין",
      publicSite: "אתר לספא שלי",
      payments: "תשלומים אונליין",
      bookingToolConnection: "כבר יש לי כלי הזמנות",
      concierge: "עוזר צ'אט",
      advancedOperations: "יותר מסניף אחד",
    },
    consent: "שלחו לי את המחיר במייל. בלי התחייבות, ולא נשלח לכם שום דבר אחר.",
    send: "שלחו לי את המחיר",
    sending: "שולח",
    errName: "אנא כתבו את שמכם.",
    errEmail: "אנא בדקו את כתובת האימייל.",
    errCountry: "אנא בחרו מדינה, כדי שנציג את המטבע שלכם.",
    errConsent: "אנא סמנו את התיבה כדי שנוכל לשלוח את המחיר.",
    errSend: "לא הצלחנו לשלוח. אנא נסו שוב בעוד רגע.",
    doneTitle: "בדקו את המייל",
    doneBody: "המחירים בדרך אליכם, בשקלים. אם לא ראיתם אותם תוך כמה דקות, בדקו בתיקיית הספאם.",
  },
  final: {
    title: "מוכנים להפסיק לרדוף אחרי זמינות?",
    body: "ראו קודם איך זה עובד, ואז ספרו לנו על הספא. נשלח את המחירים מיד.",
    demo: "נסו את הדמו החי",
    prices: "קבל את ההטבה",
    built: "עוצב ונבנה על ידי",
  },
  contact: {
    title: "עדיין יש לכם שאלה?",
    body: "שלחו לנו הודעה ונשיב במייל.",
    note: "אנחנו משיבים במייל, בדרך כלל תוך יום עסקים.",
    failed: "לא הצלחנו לשלוח את ההודעה. אנא נסו שוב בעוד רגע.",
    sent: "תודה. נחזור אליכם בקרוב.",
    name: "שם מלא",
    email: "אימייל",
    message: "במה נוכל לעזור?",
    send: "שליחת הודעה",
    errName: "אנא כתבו את שמכם.",
    errEmail: "נדרשת כתובת אימייל תקינה.",
    errMessage: "הודעה קצרה תעזור לנו להתכונן.",
  },
  bar: { demo: "נסו את הדמו", prices: "קבל את ההטבה" },
  footer: {
    blurb: "דמו עובד של שיבוץ צוות והזמנות אונליין לספאים ולמרכזי רווחה.",
    tryTitle: "נסו את הדמו",
    therapist: "כמטפל/ת",
    manager: "כמנהל/ת",
    guest: "כלקוח/ה",
    menu: "תפריט הטיפולים בדמו",
    ownTitle: "קבלו משלכם",
    prices: "קבל את ההטבה",
    plans: "החבילות Basic, Plus ו-Pro",
    faq: "שאלות נפוצות",
    builtTitle: "נבנה על ידי",
    builtBody: "ELEVEX מעצבת ובונה עותק משלכם, סביב הצוות, הטיפולים והמותג שלכם.",
    visit: "לאתר ELEVEX",
    fictional: "ספא בדיוני לצורכי הדגמה",
    backToTop: "חזרה למעלה",
    priceNote: "המחירים נשלחים במייל, בשקלים. בלי התחייבות.",
  },
  banner: {
    live: "דמו חי.",
    sample: "כל המידע כאן הוא נתוני דוגמה.",
    preview: "מציגים חבילה",
    act: "צופים בתור",
    plan: "חבילה",
    roles: { therapist: "מטפל/ת", admin: "מנהל/ת", customer: "לקוח/ה" },
    by: "מאת ELEVEX",
    prices: "קבל את ההטבה",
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
        title: "בוחרים מטפל/ת",
        caption: "הלקוחות בוחרים אצל מי, או מאפשרים לכם לשבץ את המתאימה ביותר.",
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

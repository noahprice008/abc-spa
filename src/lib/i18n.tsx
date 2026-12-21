import { MARKET_STORAGE_KEY } from "@/lib/market-host";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Locale = "en" | "he" | "ar" | "ru" | "fr" | "es";

/** The Israeli site (Hebrew first) offers guests six languages. The international site is English only. */
export type Market = "il" | "intl";

export const LOCALES: { code: Locale; label: string; native: string; dir: "ltr" | "rtl" }[] = [
  { code: "en", label: "English", native: "English", dir: "ltr" },
  { code: "he", label: "Hebrew", native: "עברית", dir: "rtl" },
  { code: "ar", label: "Arabic", native: "العربية", dir: "rtl" },
  { code: "ru", label: "Russian", native: "Русский", dir: "ltr" },
  { code: "fr", label: "French", native: "Français", dir: "ltr" },
  { code: "es", label: "Spanish", native: "Español", dir: "ltr" },
];

/** Guest languages on the Israeli site, in the order they are listed. */
export const IL_LOCALES: Locale[] = ["he", "ar", "ru", "en", "fr", "es"];

type Dict = Record<string, string>;

const dictionaries: Record<Locale, Dict> = {
  en: {
    "nav.home": "Home",
    "nav.treatments": "Treatments",
    "nav.customer": "Customer",
    "nav.therapist": "Therapist",
    "nav.admin": "Admin",
    "auth.signIn": "Sign in",
    "auth.signOut": "Sign out",
    "auth.switchUser": "Switch user",
    "auth.myPortal": "My portal",
    "auth.quickDemo": "Quick demo login",
    "brand.name": "Aurelle Spa",
    "brand.tagline": "Spa & Wellness",
    "hero.eyebrow": "Est. Wellness Sanctuary",
    "hero.title": "A quiet ritual for the modern soul.",
    "hero.body":
      "Restorative bodywork, botanical facials, and aromatherapy — thoughtfully guided by our collective of expert therapists.",
    "hero.book": "Book a treatment",
    "hero.menu": "Browse the menu",
    "section.signature": "Signature Menu",
    "section.treatments": "Treatments",
    "section.viewAll": "View all",
    "section.philosophy": "Our Philosophy",
    "section.philosophyTitle": "Slow, intentional care.",
    "section.contact": "Reserve · Enquire",
    "section.contactTitle": "Begin your ritual.",
    "section.contactBody":
      "Tell us how we can care for you. Our concierge replies within one business day.",
    "form.name": "Full name",
    "form.email": "Email",
    "form.phone": "Phone",
    "form.message": "How may we help?",
    "form.send": "Send enquiry",
    "form.sent": "Thank you — we'll be in touch shortly.",
    "form.errName": "Please share your name.",
    "form.errEmail": "A valid email is required.",
    "form.errMessage": "A short message helps us prepare.",
    "lang.label": "Language",
  },
  he: {
    "nav.home": "בית",
    "nav.treatments": "טיפולים",
    "nav.customer": "לקוח",
    "nav.therapist": "מטפל",
    "nav.admin": "ניהול",
    "auth.signIn": "כניסה",
    "auth.signOut": "יציאה",
    "auth.switchUser": "החלפת משתמש",
    "auth.myPortal": "האזור שלי",
    "auth.quickDemo": "כניסת דמו",
    "brand.name": "Aurelle Spa",
    "brand.tagline": "ספא ורווחה",
    "hero.eyebrow": "מקדש בריאות ושלווה",
    "hero.title": "טקס שקט לנפש המודרנית.",
    "hero.body": "עיסויים משקמים, טיפולי פנים בוטניים וארומתרפיה — בליווי מטפלים מומחים מסורים.",
    "hero.book": "הזמנת טיפול",
    "hero.menu": "צפייה בתפריט",
    "section.signature": "התפריט שלנו",
    "section.treatments": "טיפולים",
    "section.viewAll": "לכל הטיפולים",
    "section.philosophy": "הפילוסופיה שלנו",
    "section.philosophyTitle": "טיפול איטי ומכוון.",
    "section.contact": "הזמנה · פנייה",
    "section.contactTitle": "פתחו את הטקס שלכם.",
    "section.contactBody": "ספרו לנו כיצד נוכל לפנק אתכם. הקונסיירז' שלנו מגיב תוך יום עסקים.",
    "form.name": "שם מלא",
    "form.email": 'דוא"ל',
    "form.phone": "טלפון",
    "form.message": "כיצד נוכל לעזור?",
    "form.send": "שליחה",
    "form.sent": "תודה — נחזור אליכם בקרוב.",
    "form.errName": "נא לציין שם.",
    "form.errEmail": 'נדרש דוא"ל תקין.',
    "form.errMessage": "הודעה קצרה תסייע לנו.",
    "lang.label": "שפה",
  },
  ar: {
    "nav.home": "الرئيسية",
    "nav.treatments": "العلاجات",
    "nav.customer": "العميل",
    "nav.therapist": "المعالج",
    "nav.admin": "الإدارة",
    "auth.signIn": "تسجيل الدخول",
    "auth.signOut": "تسجيل الخروج",
    "auth.switchUser": "تبديل المستخدم",
    "auth.myPortal": "بوابتي",
    "auth.quickDemo": "دخول تجريبي",
    "brand.name": "Aurelle Spa",
    "brand.tagline": "سبا وعافية",
    "hero.eyebrow": "ملاذ العافية والاسترخاء",
    "hero.title": "طقس هادئ للروح المعاصرة.",
    "hero.body":
      "علاجات جسدية مجددة، وعناية نباتية بالبشرة، وعلاج بالروائح — بإشراف نخبة من المعالجين.",
    "hero.book": "احجز جلسة",
    "hero.menu": "استعرض القائمة",
    "section.signature": "قائمتنا المميزة",
    "section.treatments": "العلاجات",
    "section.viewAll": "عرض الكل",
    "section.philosophy": "فلسفتنا",
    "section.philosophyTitle": "عناية بطيئة ومقصودة.",
    "section.contact": "احجز · استفسر",
    "section.contactTitle": "ابدأ طقسك.",
    "section.contactBody": "أخبرنا كيف يمكننا خدمتك. يرد الكونسيرج خلال يوم عمل.",
    "form.name": "الاسم الكامل",
    "form.email": "البريد الإلكتروني",
    "form.phone": "الهاتف",
    "form.message": "كيف يمكننا المساعدة؟",
    "form.send": "إرسال",
    "form.sent": "شكراً — سنعاود التواصل قريباً.",
    "form.errName": "الرجاء إدخال الاسم.",
    "form.errEmail": "بريد إلكتروني صالح مطلوب.",
    "form.errMessage": "رسالة قصيرة تساعدنا.",
    "lang.label": "اللغة",
  },
  ru: {
    "nav.home": "Главная",
    "nav.treatments": "Процедуры",
    "nav.customer": "Клиент",
    "nav.therapist": "Терапевт",
    "nav.admin": "Админ",
    "auth.signIn": "Войти",
    "auth.signOut": "Выйти",
    "auth.switchUser": "Сменить пользователя",
    "auth.myPortal": "Мой кабинет",
    "auth.quickDemo": "Демо-вход",
    "brand.name": "Aurelle Spa",
    "brand.tagline": "Спа и велнес",
    "hero.eyebrow": "Санктуарий велнеса",
    "hero.title": "Тихий ритуал для современной души.",
    "hero.body":
      "Восстанавливающие процедуры, ботанические уходы за лицом и ароматерапия — под руководством наших мастеров.",
    "hero.book": "Записаться",
    "hero.menu": "Смотреть меню",
    "section.signature": "Фирменное меню",
    "section.treatments": "Процедуры",
    "section.viewAll": "Все процедуры",
    "section.philosophy": "Наша философия",
    "section.philosophyTitle": "Медленный, осознанный уход.",
    "section.contact": "Запись · Запрос",
    "section.contactTitle": "Начните свой ритуал.",
    "section.contactBody":
      "Расскажите, чем мы можем помочь. Консьерж ответит в течение рабочего дня.",
    "form.name": "Полное имя",
    "form.email": "Email",
    "form.phone": "Телефон",
    "form.message": "Чем мы можем помочь?",
    "form.send": "Отправить",
    "form.sent": "Спасибо — мы скоро свяжемся.",
    "form.errName": "Пожалуйста, укажите имя.",
    "form.errEmail": "Требуется корректный email.",
    "form.errMessage": "Короткое сообщение поможет нам.",
    "lang.label": "Язык",
  },
  fr: {
    "nav.home": "Accueil",
    "nav.treatments": "Soins",
    "nav.customer": "Client",
    "nav.therapist": "Thérapeute",
    "nav.admin": "Admin",
    "auth.signIn": "Se connecter",
    "auth.signOut": "Se déconnecter",
    "auth.switchUser": "Changer d'utilisateur",
    "auth.myPortal": "Mon espace",
    "auth.quickDemo": "Connexion démo",
    "brand.name": "Aurelle Spa",
    "brand.tagline": "Spa & bien-être",
    "hero.eyebrow": "Sanctuaire de bien-être",
    "hero.title": "Un rituel paisible pour l'âme moderne.",
    "hero.body":
      "Massages réparateurs, soins botaniques et aromathérapie — guidés par notre collectif de thérapeutes experts.",
    "hero.book": "Réserver un soin",
    "hero.menu": "Parcourir le menu",
    "section.signature": "Menu Signature",
    "section.treatments": "Soins",
    "section.viewAll": "Voir tout",
    "section.philosophy": "Notre philosophie",
    "section.philosophyTitle": "Soin lent et intentionnel.",
    "section.contact": "Réserver · Contact",
    "section.contactTitle": "Commencez votre rituel.",
    "section.contactBody":
      "Dites-nous comment vous accompagner. Notre conciergerie répond sous un jour ouvré.",
    "form.name": "Nom complet",
    "form.email": "Email",
    "form.phone": "Téléphone",
    "form.message": "Comment pouvons-nous aider ?",
    "form.send": "Envoyer",
    "form.sent": "Merci — nous revenons vers vous bientôt.",
    "form.errName": "Veuillez indiquer votre nom.",
    "form.errEmail": "Un email valide est requis.",
    "form.errMessage": "Un court message nous aide.",
    "lang.label": "Langue",
  },
  es: {
    "nav.home": "Inicio",
    "nav.treatments": "Tratamientos",
    "nav.customer": "Cliente",
    "nav.therapist": "Terapeuta",
    "nav.admin": "Admin",
    "auth.signIn": "Iniciar sesión",
    "auth.signOut": "Cerrar sesión",
    "auth.switchUser": "Cambiar de usuario",
    "auth.myPortal": "Mi espacio",
    "auth.quickDemo": "Acceso demo",
    "brand.name": "Aurelle Spa",
    "brand.tagline": "Spa y bienestar",
    "hero.eyebrow": "Santuario de bienestar",
    "hero.title": "Un ritual tranquilo para el alma moderna.",
    "hero.body":
      "Masajes reparadores, tratamientos faciales botánicos y aromaterapia, guiados por nuestro equipo de terapeutas expertos.",
    "hero.book": "Reservar un tratamiento",
    "hero.menu": "Ver el menú",
    "section.signature": "Menú de autor",
    "section.treatments": "Tratamientos",
    "section.viewAll": "Ver todo",
    "section.philosophy": "Nuestra filosofía",
    "section.philosophyTitle": "Cuidado lento e intencional.",
    "section.contact": "Reservar · Consultar",
    "section.contactTitle": "Comience su ritual.",
    "section.contactBody":
      "Cuéntenos cómo podemos cuidarle. Nuestro conserje responde en un día hábil.",
    "form.name": "Nombre completo",
    "form.email": "Correo electrónico",
    "form.phone": "Teléfono",
    "form.message": "¿En qué podemos ayudarle?",
    "form.send": "Enviar",
    "form.sent": "Gracias, le responderemos pronto.",
    "form.errName": "Por favor, indique su nombre.",
    "form.errEmail": "Se necesita un correo válido.",
    "form.errMessage": "Un mensaje breve nos ayuda.",
    "lang.label": "Idioma",
  },
};

const STORAGE_KEY = "abcspa.locale";

interface Ctx {
  /** The language the demo spa is shown in. Always English on the international site. */
  locale: Locale;
  dir: "ltr" | "rtl";
  setLocale: (l: Locale) => void;
  t: (key: string) => string;
  market: Market;
  /** True when the whole domain is the Israeli site (its home page is "/"). */
  hostIsIL: boolean;
  setMarket: (m: Market) => void;
  /** Languages a guest can switch between. Empty on the international site. */
  guestLocales: typeof LOCALES;
}

const I18nContext = createContext<Ctx | null>(null);
const MARKET_KEY = MARKET_STORAGE_KEY;

export function LanguageProvider({
  children,
  hostMarket = "intl",
}: {
  children: ReactNode;
  hostMarket?: Market;
}) {
  const [saved, setSaved] = useState<Locale>("he");
  const [stored, setMarketState] = useState<Market>("intl");
  /** The Israeli domain is always Israeli. Elsewhere the market is only Israeli after visiting /he. */
  const market: Market = hostMarket === "il" ? "il" : stored;

  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      // The chosen language lasts for this visit only: a new visit starts in Hebrew again.
      const l = window.sessionStorage.getItem(STORAGE_KEY) as Locale | null;
      if (l && IL_LOCALES.includes(l)) setSaved(l);
      if (window.localStorage.getItem(MARKET_KEY) === "il") setMarketState("il");
    } catch {
      /* noop */
    }
  }, []);

  // On the international site the demo spa is English only, whatever was saved before.
  const locale: Locale = market === "il" ? saved : "en";
  const dir = useMemo(() => LOCALES.find((l) => l.code === locale)?.dir ?? "ltr", [locale]);

  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale, dir]);

  const setLocale = (l: Locale) => {
    setSaved(l);
    try {
      window.sessionStorage.setItem(STORAGE_KEY, l);
    } catch {
      /* noop */
    }
  };

  const setMarket = (m: Market) => {
    setMarketState(m);
    try {
      window.localStorage.setItem(MARKET_KEY, m);
    } catch {
      /* noop */
    }
  };

  const guestLocales = useMemo(
    () =>
      market === "il"
        ? IL_LOCALES.map((c) => LOCALES.find((l) => l.code === c)!)
        : ([] as typeof LOCALES),
    [market],
  );

  const value = useMemo<Ctx>(
    () => ({
      locale,
      dir,
      setLocale,
      t: (key: string) => dictionaries[locale][key] ?? dictionaries.en[key] ?? key,
      market,
      hostIsIL: hostMarket === "il",
      setMarket,
      guestLocales,
    }),
    [locale, dir, market, guestLocales, hostMarket],
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): Ctx {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used inside <LanguageProvider>");
  return ctx;
}

export function useT(): (key: string) => string {
  return useI18n().t;
}

import { seedTreatments, type LiveSummary } from "@/lib/spa-store";
import { translateDemo } from "@/lib/demo-translate";

export type ChatLang = "ru" | "ar" | "fr" | "es";

/** Words that tell what a guest is asking, in all four languages (and English), as lower-case stems. */
const K = {
  change: [
    "отмен",
    "перенес",
    "изменить",
    "возврат",
    "إلغاء",
    "الغاء",
    "تغيير",
    "تعديل",
    "استرد",
    "annul",
    "report",
    "modifi",
    "déplac",
    "rembours",
    "cancel",
    "cambiar",
    "mover",
    "reprogram",
    "reembolso",
  ],
  couple: [
    "вдвоем",
    "вдвоём",
    "пара",
    "парой",
    "двое",
    "друг",
    "групп",
    "زوج",
    "اثنين",
    "صديق",
    "مجموعة",
    "couple",
    "duo",
    "deux personnes",
    "amis",
    "groupe",
    "pareja",
    "dos personas",
    "amig",
    "grupo",
  ],
  pay: [
    "оплат",
    "плат",
    "карт",
    "налич",
    "دفع",
    "ادفع",
    "بطاقة",
    "نقد",
    "payer",
    "paiement",
    "carte",
    "espèces",
    "pagar",
    "pago",
    "tarjeta",
    "efectivo",
  ],
  where: [
    "где",
    "адрес",
    "парковк",
    "добрат",
    "أين",
    "عنوان",
    "موقف",
    "موقع",
    "où",
    "adresse",
    "parking",
    "dónde",
    "donde",
    "dirección",
    "aparcamiento",
  ],
  menu: [
    "цена",
    "цены",
    "стоит",
    "сколько",
    "меню",
    "процедур",
    "услуг",
    "سعر",
    "أسعار",
    "كم",
    "قائمة",
    "علاج",
    "خدمات",
    "prix",
    "coût",
    "combien",
    "soins",
    "services",
    "precio",
    "cuesta",
    "cuánto",
    "cuanto",
    "carta",
    "tratamientos",
    "servicios",
  ],
  times: [
    "свобод",
    "доступн",
    "когда",
    "ближайш",
    "запис",
    "сегодня",
    "завтра",
    "неделе",
    "брон",
    "متاح",
    "متى",
    "أقرب",
    "حجز",
    "احجز",
    "اليوم",
    "غد",
    "موعد",
    "disponible",
    "libre",
    "quand",
    "prochain",
    "réserver",
    "reserver",
    "rendez-vous",
    "aujourd",
    "demain",
    "cette semaine",
    "cuándo",
    "cuando",
    "próxim",
    "reservar",
    "cita",
    "hoy",
    "mañana",
    "esta semana",
  ],
  hours: [
    "часы работы",
    "открыт",
    "закрыва",
    "работаете",
    "график",
    "ساعات",
    "مفتوح",
    "تفتح",
    "تغلق",
    "دوام",
    "horaire",
    "ouvert",
    "ferm",
    "horario",
    "abierto",
    "abren",
    "cierran",
    "apertura",
  ],
  team: [
    "специалист",
    "мастер",
    "команд",
    "кто",
    "معالج",
    "فريق",
    "praticien",
    "thérapeute",
    "équipe",
    "qui ",
    "terapeuta",
    "equipo",
    "quién",
    "quien",
  ],
  pregnant: [
    "беремен",
    "пренатал",
    "حامل",
    "الحمل",
    "enceinte",
    "prénatal",
    "prenatal",
    "grossesse",
    "embaraz",
  ],
  gift: ["подар", "сертификат", "هدية", "قسيمة", "cadeau", "bon ", "regalo", "vale"],
  demo: [
    "demo",
    "elevex",
    "демо",
    "платформ",
    "настоящ",
    "منصة",
    "plateforme",
    "plataforma",
    "demostración",
  ],
  hello: [
    "привет",
    "здравствуй",
    "добрый",
    "مرحبا",
    "أهلا",
    "اهلا",
    "السلام",
    "bonjour",
    "salut",
    "bonsoir",
    "hola",
    "buenos",
    "buenas",
  ],
  thanks: ["спасибо", "شكرا", "merci", "gracias", "thank"],
};

const GENERIC = new Set([
  "массаж",
  "массажа",
  "процедура",
  "ритуал",
  "терапия",
  "уход",
  "للعلاج",
  "العلاج",
  "علاج",
  "مساج",
  "طقس",
  "massage",
  "rituel",
  "soin",
  "thérapie",
  "masaje",
  "ritual",
  "terapia",
  "tratamiento",
]);

type Say = {
  change: string;
  couple: string;
  pay: string;
  where: string;
  hours: string;
  team: string;
  gift: string;
  demo: string;
  hello: string;
  thanks: string;
  fallback: string;
  howTo: string;
  noTimes: string;
  waitlist: string;
  list: (items: string) => string;
  one: (title: string, desc: string, min: number, price: string) => string;
  times: (title: string, min: number, price: string, times: string) => string;
  none: (title: string) => string;
  soonest: (items: string) => string;
  pregnant: (price: string) => string;
  min: string;
};

const SAY: Record<ChatLang, Say> = {
  ru: {
    change:
      "Без проблем. Войдите в кабинет клиента, и любую будущую запись можно перенести на другое время или отменить в пару касаний.",
    couple:
      "Хотите прийти не одни? Забронируйте программу для двоих на 70 минут или две записи на одно время к двум специалистам. Без записи тоже можно, если есть свободный специалист, но запись гарантирует ваш час.",
    pay: "Можно оплатить в спа после процедуры. В тарифах «Сияние» и «Блаженство» гости платят и онлайн: картой, через PayPal, Apple Pay или Google Pay. Демо показывает, как это работает.",
    where:
      "Aurelle Spa — вымышленное демо, поэтому адреса у него нет. В вашей версии здесь будут настоящий адрес, карта и парковка.",
    hours:
      "Мы открыты каждый день с 9:00 до 18:00. Процедуры начинаются ровно в начале часа, после каждой — перерыв 10 минут.",
    team: "У каждого специалиста своя специализация: от глубокого и спортивного массажа до ухода за лицом и массажа для беременных. При записи вы выбираете, к кому идти.",
    gift: "Подарочный сертификат — отличная идея. Обратитесь на ресепшен, и команда всё оформит.",
    demo: "Aurelle Spa — демо от ELEVEX. Система записи, кабинеты специалистов и управляющей и этот помощник работают как единая платформа. Нажмите «Получить цены» вверху, чтобы получить такую для вашего спа.",
    hello:
      "Здравствуйте и добро пожаловать! Я помогу с процедурами и ценами, часами работы, свободным временем или изменением записи. Что вас интересует?",
    thanks: "Пожалуйста. Приятного визита!",
    fallback:
      "Я могу помочь с процедурами и ценами, часами работы, свободным временем или изменением записи. Нажмите одну из кнопок ниже или спросите своими словами.",
    howTo:
      "Записаться онлайн можно за минуту: откройте кабинет клиента, выберите процедуру, затем специалиста и свободный час. Запись появится сразу, и её можно отменить на той же странице.",
    noTimes:
      "В ближайшие две недели свободного времени нет. Можно встать в список ожидания в кабинете клиента.",
    waitlist: "",
    list: (i) => `Наши процедуры: ${i}. О какой из них рассказать подробнее?`,
    one: (t, d, m, p) =>
      `${t}: ${d} Длительность ${m} мин, стоимость ${p}. Записаться можно в кабинете клиента: выберите специалиста и любой свободный час.`,
    times: (t, m, p, x) =>
      `Ближайшее свободное время для процедуры «${t}» (${m} мин, ${p}): ${x}. Записаться можно в кабинете клиента.`,
    none: (t) =>
      `На «${t}» в ближайшие две недели нет свободного времени. Встаньте в список ожидания в кабинете клиента, и мы покажем, когда время освободится.`,
    soonest: (i) =>
      `Ближайшее свободное время сейчас: ${i}. Напишите, какая процедура вам интересна, и я проверю её ближайшие часы.`,
    pregnant: (p) =>
      `Да, у нас есть массаж для беременных: мягкая и безопасная работа с телом для будущих мам, 50 минут, ${p}.`,
    min: "мин",
  },
  ar: {
    change:
      "لا مشكلة. ادخلي إلى بوابة العميلات وبإمكانك نقل أي حجز قادم إلى وقت آخر أو إلغاؤه ببضع نقرات.",
    couple:
      "هل ترغبين في المجيء مع أحد؟ احجزي تجربة الزوجين لمدة 70 دقيقة، أو موعدين في الوقت نفسه مع معالجتين. الحضور بدون حجز ممكن عند توفر معالجة، لكن الحجز يضمن ساعتك.",
    pay: "يمكنك الدفع في السبا بعد العلاج. وفي باقتي إشراق وسعادة يمكن الدفع أيضًا عبر الإنترنت بالبطاقة أو PayPal أو Apple Pay أو Google Pay، والعرض التجريبي يوضح كيف.",
    where:
      "Aurelle Spa سبا خيالي للعرض التجريبي، لذلك لا يوجد له عنوان. في نسختك الخاصة سيظهر هنا عنوانك الحقيقي والخريطة وتفاصيل المواقف.",
    hours:
      "نحن مفتوحون كل يوم من 9:00 حتى 18:00. تبدأ العلاجات في بداية الساعة، وبعد كل علاج استراحة 10 دقائق.",
    team: "لكل معالجة تخصصها، من المساج العميق والرياضي إلى العناية بالوجه ومساج الحامل. عند الحجز يمكنك اختيار من تودين الذهاب إليها.",
    gift: "قسيمة الهدية فكرة جميلة. تواصلي مع الاستقبال وسيرتب لك الفريق واحدة.",
    demo: "Aurelle Spa عرض تجريبي من ELEVEX. نظام الحجز وبوابتا المعالجات والمديرة وهذا المساعد كلها تأتي كمنصة واحدة. اضغطي على «احصلي على الأسعار» في الأعلى لتحصلي على واحدة لسباك.",
    hello:
      "أهلًا بك! يمكنني مساعدتك في العلاجات والأسعار وساعات العمل والأوقات المتاحة أو تغيير الحجز. ماذا تودين أن تعرفي؟",
    thanks: "على الرحب والسعة. زيارة سعيدة!",
    fallback:
      "يمكنني مساعدتك في العلاجات والأسعار وساعات العمل والأوقات المتاحة أو تغيير الحجز. اضغطي على أحد الأزرار أدناه أو اسألي بكلماتك.",
    howTo:
      "يمكنك الحجز عبر الإنترنت خلال دقيقة: افتحي بوابة العميلات، اختاري العلاج ثم المعالجة وساعة متاحة. يظهر حجزك فورًا ويمكنك إلغاؤه من الصفحة نفسها.",
    noTimes:
      "لا توجد أوقات متاحة خلال الأسبوعين القادمين. يمكنك الانضمام إلى قائمة الانتظار من بوابة العميلات.",
    waitlist: "",
    list: (i) => `علاجاتنا: ${i}. عن أيٍّ منها تودين معرفة المزيد؟`,
    one: (t, d, m, p) =>
      `${t}: ${d} مدته ${m} دقيقة وسعره ${p}. يمكنك الحجز من بوابة العميلات: اختاري المعالجة وأي ساعة متاحة.`,
    times: (t, m, p, x) =>
      `أقرب الأوقات المتاحة لـ ${t} (${m} دقيقة، ${p}): ${x}. يمكنك الحجز من بوابة العميلات.`,
    none: (t) =>
      `لا توجد أوقات متاحة لـ ${t} خلال الأسبوعين القادمين. انضمي إلى قائمة الانتظار من بوابة العميلات وسنوضح لك متى يتوفر وقت.`,
    soonest: (i) =>
      `أقرب الأوقات المتاحة الآن: ${i}. أخبريني أي علاج يهمك وسأتحقق من أوقاته القادمة.`,
    pregnant: (p) =>
      `نعم، لدينا مساج الحامل: عمل لطيف وآمن على الجسم للأمهات المنتظرات، 50 دقيقة، ${p}.`,
    min: "دقيقة",
  },
  fr: {
    change:
      "Pas de souci. Connectez-vous à l'espace client : vous pouvez déplacer toute réservation à venir à un autre horaire, ou l'annuler, en quelques gestes.",
    couple:
      "Vous venez accompagnée ? Réservez l'expérience en duo de 70 minutes, ou deux rendez-vous à la même heure avec deux praticiennes. Sans rendez-vous, c'est possible quand une praticienne est libre, mais réserver garantit votre heure.",
    pay: "Vous pouvez payer au spa après le soin. Avec les formules Éclat et Félicité, on peut aussi payer en ligne par carte, PayPal, Apple Pay ou Google Pay, et la démo montre comment.",
    where:
      "Aurelle Spa est une démo fictive, il n'a donc pas d'adresse. Dans votre propre version, votre vraie adresse, la carte et le stationnement apparaîtront ici.",
    hours:
      "Nous sommes ouverts tous les jours de 9 h à 18 h. Les soins commencent à l'heure pile, avec une pause de 10 minutes après chacun.",
    team: "Chaque praticienne a ses spécialités, du massage profond et sportif aux soins du visage et au massage prénatal. En réservant, vous choisissez qui vous souhaitez voir.",
    gift: "Un bon cadeau est une belle idée. Demandez à l'accueil et l'équipe en préparera un pour vous.",
    demo: "Aurelle Spa est une démo d'ELEVEX. Le système de réservation, les espaces praticienne et directrice et cet assistant forment une seule plateforme. Touchez « Recevoir mes tarifs » en haut pour obtenir la vôtre.",
    hello:
      "Bonjour et bienvenue ! Je peux vous aider pour les soins et les tarifs, les horaires d'ouverture, les créneaux libres ou la modification d'une réservation. Que souhaitez-vous savoir ?",
    thanks: "Avec plaisir. Bonne visite !",
    fallback:
      "Je peux vous aider pour les soins et les tarifs, les horaires, les créneaux libres ou la modification d'une réservation. Touchez un des boutons ci-dessous ou posez votre question avec vos mots.",
    howTo:
      "Vous pouvez réserver en ligne en une minute : ouvrez l'espace client, choisissez un soin, puis une praticienne et une heure libre. Votre réservation apparaît tout de suite et vous pouvez l'annuler depuis la même page.",
    noTimes:
      "Il n'y a rien de libre dans les deux prochaines semaines. Vous pouvez rejoindre la liste d'attente depuis l'espace client.",
    waitlist: "",
    list: (i) => `Nos soins : ${i}. Lequel voulez-vous découvrir ?`,
    one: (t, d, m, p) =>
      `${t} : ${d} Durée ${m} minutes, ${p}. Réservez dans l'espace client : choisissez une praticienne et une heure libre.`,
    times: (t, m, p, x) =>
      `Les prochains horaires libres pour ${t} (${m} min, ${p}) : ${x}. Vous pouvez réserver dans l'espace client.`,
    none: (t) =>
      `Rien de libre pour ${t} dans les deux prochaines semaines. Rejoignez la liste d'attente dans l'espace client et nous vous montrerons quand un horaire s'ouvre.`,
    soonest: (i) =>
      `Les horaires libres les plus proches : ${i}. Dites-moi quel soin vous intéresse et je vérifie ses prochains horaires.`,
    pregnant: (p) =>
      `Oui, nous proposons un massage prénatal : un travail corporel doux et sûr pour les futures mamans, 50 minutes, ${p}.`,
    min: "min",
  },
  es: {
    change:
      "Sin problema. Entra en el portal del cliente y podrás mover cualquier reserva próxima a otra hora, o cancelarla, en unos toques.",
    couple:
      "¿Vienes acompañada? Reserva la experiencia en pareja de 70 minutos, o dos citas a la misma hora con dos terapeutas. También puedes venir sin cita si hay una terapeuta libre, pero reservar te asegura tu hora.",
    pay: "Puedes pagar en el spa después del tratamiento. En los paquetes Brillo y Dicha también se paga en línea con tarjeta, PayPal, Apple Pay o Google Pay, y la demo muestra cómo.",
    where:
      "Aurelle Spa es una demo ficticia, así que no tiene dirección. En tu propia versión aparecerán aquí tu dirección real, el mapa y el aparcamiento.",
    hours:
      "Abrimos todos los días de 9:00 a 18:00. Los tratamientos empiezan en punto, con una pausa de 10 minutos después de cada uno.",
    team: "Cada terapeuta tiene sus especialidades, del masaje profundo y deportivo a los faciales y el masaje prenatal. Al reservar eliges con quién quieres ir.",
    gift: "Un vale de regalo es una gran idea. Pregunta en recepción y el equipo te preparará uno.",
    demo: "Aurelle Spa es una demo de ELEVEX. El sistema de reservas, los portales de terapeutas y gerente y este asistente forman una sola plataforma. Toca «Recibir mis precios» arriba para conseguir la tuya.",
    hello:
      "¡Hola y bienvenida! Puedo ayudarte con tratamientos y precios, horario, horas libres o cambios en una reserva. ¿Qué quieres saber?",
    thanks: "De nada. ¡Que disfrutes tu visita!",
    fallback:
      "Puedo ayudarte con tratamientos y precios, horario, horas libres o cambios en una reserva. Toca uno de los botones de abajo o pregunta con tus palabras.",
    howTo:
      "Puedes reservar en línea en un minuto: abre el portal del cliente, elige un tratamiento, luego una terapeuta y una hora libre. Tu reserva aparece al instante y puedes cancelarla desde la misma página.",
    noTimes:
      "No hay nada libre en las próximas dos semanas. Puedes unirte a la lista de espera desde el portal del cliente.",
    waitlist: "",
    list: (i) => `Nuestros tratamientos: ${i}. ¿Sobre cuál quieres saber más?`,
    one: (t, d, m, p) =>
      `${t}: ${d} Dura ${m} minutos y cuesta ${p}. Reserva en el portal del cliente: elige una terapeuta y cualquier hora libre.`,
    times: (t, m, p, x) =>
      `Las próximas horas libres para ${t} (${m} min, ${p}): ${x}. Puedes reservar en el portal del cliente.`,
    none: (t) =>
      `No hay nada libre para ${t} en las próximas dos semanas. Únete a la lista de espera en el portal del cliente y te mostraremos cuándo se abre una hora.`,
    soonest: (i) =>
      `Las horas libres más próximas ahora: ${i}. Dime qué tratamiento te interesa y compruebo sus próximas horas.`,
    pregnant: (p) =>
      `Sí, ofrecemos masaje prenatal: un trabajo corporal suave y seguro para futuras mamás, 50 minutos, ${p}.`,
    min: "min",
  },
};

/** The demo concierge in Russian, Arabic, French or Spanish: same answers, in the guest's language. */
export function demoConciergeReplyMulti(
  message: string,
  live: LiveSummary | undefined,
  lang: ChatLang,
): string {
  const S = SAY[lang];
  const q = message.toLowerCase();
  const has = (words: string[]) => words.some((w) => q.includes(w));
  const tr = (t: string) => translateDemo(lang, t);
  const price = (n: number) => `${n}\u00a0₪`;
  const active = (live?.treatments ?? seedTreatments.filter((t) => t.active)).map((t) => ({
    en: t.title,
    title: tr(t.title),
    description: tr(t.description),
    duration_minutes: t.duration_minutes,
    price: t.price,
    nextTimes: ((t as { nextTimes?: string[] }).nextTimes ?? []).map(tr),
  }));

  if (has(K.change)) return S.change;
  const match = active.find((t) => {
    if (q.includes(t.en.toLowerCase()) || q.includes(t.title.toLowerCase())) return true;
    return t.title
      .toLowerCase()
      .split(/\s+/)
      .some((w) => w.length > 3 && !GENERIC.has(w) && q.includes(w));
  });
  const asksTimes = has(K.times);
  if (match && asksTimes && live) {
    return match.nextTimes.length
      ? S.times(match.title, match.duration_minutes, price(match.price), match.nextTimes.join("; "))
      : S.none(match.title);
  }
  if (match)
    return S.one(match.title, match.description, match.duration_minutes, price(match.price));
  if (has(K.pregnant)) {
    const p = active.find((t) => t.en.toLowerCase().includes("prenatal"));
    return S.pregnant(price(p?.price ?? 0));
  }
  if (has(K.couple)) return S.couple;
  if (has(K.pay)) return S.pay;
  if (has(K.where)) return S.where;
  if (has(K.menu)) {
    const list = active
      .map((t) => `${t.title} (${t.duration_minutes} ${S.min}, ${price(t.price)})`)
      .join(", ");
    return S.list(list);
  }
  if (asksTimes && live) {
    const soonest = active
      .filter((t) => t.nextTimes.length > 0)
      .map((t) => `${t.title}, ${t.nextTimes[0]}`)
      .slice(0, 3);
    return soonest.length ? S.soonest(soonest.join("; ")) : S.noTimes;
  }
  if (asksTimes) return S.howTo;
  if (has(K.hours)) return S.hours;
  if (has(K.team)) return S.team;
  if (has(K.gift)) return S.gift;
  if (has(K.demo)) return S.demo;
  if (has(K.hello)) return S.hello;
  if (has(K.thanks)) return S.thanks;
  return S.fallback;
}

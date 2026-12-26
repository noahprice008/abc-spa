import type { Locale } from "@/lib/i18n";

export type RoleKey = "therapist" | "admin" | "customer";

type GuideCopy = {
  roles: Record<RoleKey, string>;
  /** One plain sentence for each role on the sign-in screen. */
  roleLine: Record<RoleKey, string>;
  title: string;
  sub: string;
  pickPerson: string;
  pending: string;
  /** A short "what to do here" strip at the top of each portal. */
  hint: Record<RoleKey, string>;
  hintTitle: string;
  switchHint: string;
  close: string;
};

const en: GuideCopy = {
  roles: { therapist: "Therapist", admin: "Manager", customer: "Guest" },
  roleLine: {
    therapist: "Tick the hours you can work and see your appointments.",
    admin: "See the whole spa: the calendar, the team and every booking.",
    customer: "Book a treatment in a few taps, like a real guest.",
  },
  title: "Who do you want to be?",
  sub: "Pick a role, then a person. No password. You can switch at any time.",
  pickPerson: "Choose a person",
  pending: "Pending",
  hint: {
    therapist: "Tap the hours you can work, then press the confirm button. That is all a therapist does.",
    admin: "Start with Overview, then open the Master calendar to see every booking in one place.",
    customer: "Pick a treatment, a day and a time. Only hours a therapist confirmed are offered.",
  },
  hintTitle: "What to do here",
  switchHint: "Want to see it as someone else? Use the buttons at the top.",
  close: "Got it",
};

const he: GuideCopy = {
  roles: { therapist: "מטפלים", admin: "מנהלים", customer: "לקוחות" },
  roleLine: {
    therapist: "מסמנים את השעות שאפשר לעבוד ורואים את התורים.",
    admin: "רואים את כל הספא: היומן, הצוות וכל ההזמנות.",
    customer: "מזמינים טיפול בכמה לחיצות, בדיוק כמו לקוחות אמיתיים.",
  },
  title: "מי אתם רוצים להיות?",
  sub: "בחרו תפקיד ואז אדם. בלי סיסמה, ואפשר להחליף בכל רגע.",
  pickPerson: "בחרו אדם",
  pending: "בהמתנה",
  hint: {
    therapist: "לוחצים על השעות שאפשר לעבוד ואז על כפתור האישור. זה כל מה שצריך לעשות.",
    admin: "מתחילים בסקירה, ואז פותחים את היומן הראשי כדי לראות את כל ההזמנות במקום אחד.",
    customer: "בוחרים טיפול, יום ושעה. מוצעות רק שעות שהצוות אישר.",
  },
  hintTitle: "מה עושים כאן",
  switchHint: "רוצים לראות את הצד השני? השתמשו בכפתורים שבראש העמוד.",
  close: "הבנתי",
};

const ar: GuideCopy = {
  roles: { therapist: "معالجة", admin: "مديرة", customer: "عميلة" },
  roleLine: {
    therapist: "حدّدي ساعات عملك واطّلعي على مواعيدك.",
    admin: "شاهدي السبا كله: التقويم والفريق وكل الحجوزات.",
    customer: "احجزي علاجًا بضغطات قليلة، كأي عميلة حقيقية.",
  },
  title: "من تريدون أن تكونوا؟",
  sub: "اختاروا دورًا ثم شخصًا. بلا كلمة مرور، ويمكنكم التبديل في أي وقت.",
  pickPerson: "اختاروا شخصًا",
  pending: "قيد الانتظار",
  hint: {
    therapist: "اضغطوا على الساعات التي يمكنكم العمل فيها ثم على زر التأكيد. هذا كل ما تفعله المعالجة.",
    admin: "ابدؤوا بالنظرة العامة ثم افتحوا التقويم الرئيسي لرؤية كل الحجوزات في مكان واحد.",
    customer: "اختاروا علاجًا ويومًا ووقتًا. تُعرض فقط الساعات التي أكدتها معالجة.",
  },
  hintTitle: "ماذا تفعلون هنا",
  switchHint: "تريدون المشاهدة كشخص آخر؟ استخدموا الأزرار في أعلى الصفحة.",
  close: "فهمت",
};

const ru: GuideCopy = {
  roles: { therapist: "Специалист", admin: "Управляющая", customer: "Гость" },
  roleLine: {
    therapist: "Отметьте часы работы и посмотрите свои записи.",
    admin: "Весь спа-салон: календарь, команда и все записи.",
    customer: "Запишитесь на процедуру в несколько касаний, как настоящий гость.",
  },
  title: "Кем вы хотите быть?",
  sub: "Выберите роль, затем человека. Без пароля, переключаться можно в любой момент.",
  pickPerson: "Выберите человека",
  pending: "Ожидает",
  hint: {
    therapist: "Нажмите на часы, в которые можете работать, затем на кнопку подтверждения. Это всё, что делает специалист.",
    admin: "Начните с обзора, затем откройте главный календарь, чтобы увидеть все записи в одном месте.",
    customer: "Выберите процедуру, день и время. Предлагаются только часы, подтверждённые специалистом.",
  },
  hintTitle: "Что делать здесь",
  switchHint: "Хотите посмотреть глазами другого человека? Используйте кнопки вверху.",
  close: "Понятно",
};

const fr: GuideCopy = {
  roles: { therapist: "Praticienne", admin: "Directrice", customer: "Cliente" },
  roleLine: {
    therapist: "Cochez vos heures de travail et consultez vos rendez-vous.",
    admin: "Voyez tout le spa : le calendrier, l'équipe et chaque réservation.",
    customer: "Réservez un soin en quelques touches, comme une vraie cliente.",
  },
  title: "Qui voulez-vous être ?",
  sub: "Choisissez un rôle, puis une personne. Sans mot de passe, et vous pouvez changer à tout moment.",
  pickPerson: "Choisissez une personne",
  pending: "En attente",
  hint: {
    therapist: "Touchez les heures où vous pouvez travailler, puis le bouton de confirmation. C'est tout ce que fait une praticienne.",
    admin: "Commencez par la vue d'ensemble, puis ouvrez le calendrier principal pour voir toutes les réservations au même endroit.",
    customer: "Choisissez un soin, un jour et une heure. Seules les heures confirmées par une praticienne sont proposées.",
  },
  hintTitle: "Que faire ici",
  switchHint: "Envie de voir en tant qu'une autre personne ? Utilisez les boutons en haut de la page.",
  close: "Compris",
};

const es: GuideCopy = {
  roles: { therapist: "Terapeuta", admin: "Gerente", customer: "Cliente" },
  roleLine: {
    therapist: "Marca las horas en que puedes trabajar y mira tus citas.",
    admin: "Mira todo el spa: el calendario, el equipo y cada reserva.",
    customer: "Reserva un tratamiento en unos toques, como una cliente real.",
  },
  title: "¿Quién quieres ser?",
  sub: "Elige un rol y luego una persona. Sin contraseña, y puedes cambiar en cualquier momento.",
  pickPerson: "Elige una persona",
  pending: "Pendiente",
  hint: {
    therapist: "Toca las horas en que puedes trabajar y luego el botón de confirmar. Eso es todo lo que hace una terapeuta.",
    admin: "Empieza por el resumen y luego abre el calendario principal para ver todas las reservas en un solo lugar.",
    customer: "Elige un tratamiento, un día y una hora. Solo se ofrecen horas confirmadas por una terapeuta.",
  },
  hintTitle: "Qué hacer aquí",
  switchHint: "¿Quieres verlo como otra persona? Usa los botones de arriba.",
  close: "Entendido",
};

const COPY: Record<Locale, GuideCopy> = { en, he, ar, ru, fr, es };

export const guideCopy = (locale: Locale): GuideCopy => COPY[locale] ?? en;

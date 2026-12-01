// خريطة أقسام الموقع: مصدر واحد للقائمة والصفحة الرئيسية وعناوين الصفحات
export const SITE_NAME = "تلاوة وذكر";

export const sections = [
  {
    id: "quran",
    title: "القرآن الكريم",
    icon: "📖",
    items: [
      { path: "/quran", title: "المصحف الشريف", icon: "📖", desc: "قراءة السور كاملة مع الاستماع والتفسير الميسر" },
      { path: "/quran-words", title: "معاني كلمات القرآن", icon: "🔍", desc: "ابحث عن معنى أي كلمة في القرآن مع التفسير الميسر" },
      { path: "/tajweed-rules", title: "أحكام التجويد", icon: "🎙️", desc: "أحكام النون والميم الساكنة والمدود والقلقلة بأمثلة صوتية" },
      { path: "/khatma", title: "ختمة القرآن", icon: "📗", desc: "خطة يومية لختم القرآن مع متابعة الوِرد والإنجاز" },
      { path: "/hifz", title: "متابعة الحفظ", icon: "🧠", desc: "علِّم على السور التي حفظتها وتابع تقدمك ومراجعتك" },
      { path: "/asma-allah", title: "أسماء الله الحسنى", icon: "✨", desc: "الأسماء الحسنى التسعة والتسعون مع معانيها" },
      { path: "/supplications", title: "أدعية من القرآن", icon: "🤲", desc: "أدعية الأنبياء والصالحين كما وردت في القرآن" },
    ],
  },
  {
    id: "adhkar",
    title: "الأذكار والأدعية",
    icon: "📿",
    items: [
      { path: "/azkar", title: "أذكار اليوم والليلة", icon: "🌅", desc: "أذكار الصباح والمساء والنوم والاستيقاظ وبعد الصلاة مع عدّاد واستماع" },
      { path: "/hisn-muslim", title: "حصن المسلم", icon: "🛡️", desc: "أدعية 132 موقفًا من السنة النبوية مع الاستماع لكل دعاء" },
      { path: "/occasions", title: "أذكار المناسبات", icon: "🧳", desc: "أذكار السفر والمطر والكرب والزواج والمرض والطعام وغيرها" },
      { path: "/sebha", title: "السبحة الإلكترونية", icon: "📿", desc: "عدّاد تسبيح مع أذكار مختارة وهدف يومي" },
      { path: "/ruqya", title: "الرقية الشرعية", icon: "🌿", desc: "آيات وأدعية الرقية من القرآن والسنة مع الاستماع" },
    ],
  },
  {
    id: "worship",
    title: "الصلاة والعبادات",
    icon: "🕌",
    items: [
      { path: "/prayer-times", title: "مواقيت الصلاة", icon: "🕌", desc: "مواقيت اليوم حسب مدينتك مع العد التنازلي للصلاة القادمة" },
      { path: "/qibla-direction", title: "اتجاه القبلة", icon: "🧭", desc: "بوصلة تحدد اتجاه الكعبة المشرفة من موقعك" },
      { path: "/nearby-mosques", title: "المساجد القريبة", icon: "📍", desc: "أقرب المساجد إليك على الخريطة" },
      { path: "/wudu-prayer", title: "تعليم الوضوء والصلاة", icon: "💧", desc: "خطوات الوضوء والصلاة بالترتيب مع رسومات توضيحية" },
      { path: "/prayer-types", title: "أنواع الصلوات", icon: "🕋", desc: "صفة صلوات النوافل والمناسبات وأحكامها باختصار" },
      { path: "/fasting-status", title: "الصيام اليوم", icon: "🌙", desc: "وقت الإمساك والإفطار وأيام الصيام المستحبة" },
      { path: "/hajj-umrah-details", title: "الحج والعمرة", icon: "🕋", desc: "مناسك الحج والعمرة بالترتيب مع صور وفيديو" },
    ],
  },
  {
    id: "learn",
    title: "تعلّم واستمع",
    icon: "🎧",
    items: [
      { path: "/radio", title: "إذاعات القرآن الكريم", icon: "📻", desc: "بث مباشر لإذاعات القرآن الكريم ولكبار القراء" },
      { path: "/haramain-live", title: "الحرمين مباشر", icon: "🕋", desc: "بث مباشر بالفيديو من المسجد الحرام والمسجد النبوي" },
      { path: "/islamic-lectures", title: "دروس ومحاضرات", icon: "🎧", desc: "استماع مباشر للتفسير والسيرة والحديث والفتاوى" },
      { path: "/nawawi", title: "الأربعون النووية", icon: "📜", desc: "الأحاديث الأربعون النووية مع فوائدها ومتابعة حفظها" },
      { path: "/prophets-stories", title: "قصص الأنبياء والصحابة", icon: "📚", desc: "قصص 21 نبيًا وسير 18 من الصحابة والصحابيات" },
      { path: "/religious-questions", title: "أسئلة دينية", icon: "❓", desc: "100 سؤال وجواب في القرآن والسيرة والعبادات" },
      { path: "/islamic-nasheeds", title: "أناشيد إسلامية", icon: "🎵", desc: "أناشيد إسلامية بدون موسيقى تُشغَّل داخل الموقع" },
      { path: "/booking", title: "حجز حلقة تحفيظ", icon: "🧑‍🏫", desc: "اطلب موعدًا لحفظ القرآن أونلاين" },
    ],
  },
  {
    id: "tools",
    title: "أدوات يومية",
    icon: "🗓️",
    items: [
      { path: "/zakat", title: "حاسبة الزكاة", icon: "💰", desc: "احسب زكاة مالك وذهبك بسهولة مع شروط الوجوب" },
      { path: "/hijri-calendar", title: "التقويم الهجري", icon: "📅", desc: "الشهر الهجري الحالي والمناسبات الإسلامية" },
      { path: "/self-assessment", title: "حاسبوا أنفسكم", icon: "✅", desc: "متابعة يومية للعبادات مع سجل آخر سبعة أيام" },
    ],
  },
];

export const allPages = sections.flatMap((s) => s.items.map((item) => ({ ...item, section: s.title })));

export const findPage = (path) => allPages.find((p) => p.path === path);

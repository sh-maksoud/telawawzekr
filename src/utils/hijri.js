import { readStore } from "./storage";

// التاريخ الهجري بالاعتماد على تقويم أم القرى المدمج في المتصفح (بدون مكتبات إضافية)
export const HIJRI_MONTHS = [
  "محرم",
  "صفر",
  "ربيع الأول",
  "ربيع الآخر",
  "جمادى الأولى",
  "جمادى الآخرة",
  "رجب",
  "شعبان",
  "رمضان",
  "شوال",
  "ذو القعدة",
  "ذو الحجة",
];

export const WEEK_DAYS = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];

const partsFormatter = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura-nu-latn", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
});

// تعديل يدوي (±1 يوم) لأن بداية الشهر قد تختلف حسب رؤية الهلال في كل بلد
export const getHijriOffset = () => readStore("hijriOffset", 0);

const shift = (date, days) => {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
};

const rawParts = (date) => {
  const parts = partsFormatter.formatToParts(date);
  const get = (type) => parseInt(parts.find((p) => p.type === type)?.value, 10);
  return { day: get("day"), month: get("month"), year: get("year") };
};

export const toHijri = (date = new Date(), offset = getHijriOffset()) => rawParts(shift(date, offset));

export const formatHijri = (date = new Date(), offset = getHijriOffset()) => {
  const h = toHijri(date, offset);
  return `${toArabicDigits(h.day)} ${HIJRI_MONTHS[h.month - 1]} ${toArabicDigits(h.year)} هـ`;
};

export const formatGregorian = (date = new Date()) =>
  date.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });

export const toArabicDigits = (value) => String(value).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

// كل أيام شهر هجري معيّن (مع التاريخ الميلادي المقابل لكل يوم)
export const buildHijriMonth = (year, month, offset = getHijriOffset()) => {
  const today = new Date();
  const now = toHijri(today, offset);
  const monthsDiff = (year - now.year) * 12 + (month - now.month);
  let cursor = shift(today, Math.round(monthsDiff * 29.53) - (now.day - 15));

  // الرجوع حتى أول يوم في الشهر المطلوب
  let guard = 0;
  while (guard++ < 70) {
    const h = toHijri(cursor, offset);
    if (h.year === year && h.month === month && h.day === 1) break;
    const before = h.year < year || (h.year === year && h.month < month);
    cursor = shift(cursor, before ? 1 : -1);
  }

  const days = [];
  let d = cursor;
  while (days.length < 31) {
    const h = toHijri(d, offset);
    if (h.month !== month) break;
    days.push({ hijriDay: h.day, date: d });
    d = shift(d, 1);
  }
  return days;
};

// المناسبات الإسلامية الثابتة في التقويم الهجري
export const OCCASIONS = {
  "1-1": "رأس السنة الهجرية",
  "1-9": "تاسوعاء (يُستحب صيامه مع عاشوراء)",
  "1-10": "يوم عاشوراء",
  "3-12": "ذكرى المولد النبوي (على المشهور)",
  "7-27": "ذكرى الإسراء والمعراج (على المشهور)",
  "8-15": "ليلة النصف من شعبان",
  "9-1": "بداية شهر رمضان المبارك",
  "9-21": "بداية العشر الأواخر من رمضان",
  "10-1": "عيد الفطر المبارك",
  "12-1": "بداية العشر الأوائل من ذي الحجة",
  "12-8": "يوم التروية",
  "12-9": "يوم عرفة",
  "12-10": "عيد الأضحى المبارك",
  "12-11": "أول أيام التشريق",
  "12-12": "ثاني أيام التشريق",
  "12-13": "ثالث أيام التشريق",
};

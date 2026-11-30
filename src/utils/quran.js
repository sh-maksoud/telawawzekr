import { readStore, writeStore } from "./storage";

// القراء المتاحون للاستماع آية بآية (تم التحقق من عمل الروابط)
export const RECITERS = [
  { id: "ar.alafasy", name: "مشاري راشد العفاسي", bitrate: 128 },
  { id: "ar.husary", name: "محمود خليل الحصري", bitrate: 128 },
  { id: "ar.minshawi", name: "محمد صديق المنشاوي", bitrate: 128 },
  { id: "ar.abdulbasitmurattal", name: "عبد الباسط عبد الصمد (مرتل)", bitrate: 192 },
  { id: "ar.mahermuaiqly", name: "ماهر المعيقلي", bitrate: 128 },
  { id: "ar.abdurrahmaansudais", name: "عبد الرحمن السديس", bitrate: 192 },
  { id: "ar.abdulsamad", name: "عبد الباسط عبد الصمد (مجود)", bitrate: 64 },
];

export const ayahAudioUrl = (reciterId, globalNumber) => {
  const r = RECITERS.find((x) => x.id === reciterId) || RECITERS[0];
  return `https://cdn.islamic.network/quran/audio/${r.bitrate}/${r.id}/${globalNumber}.mp3`;
};

export const fetchSurahList = async () => {
  const cached = readStore("surahList", null);
  if (cached && cached.length === 114) return cached;
  const res = await fetch("https://api.alquran.cloud/v1/surah");
  const json = await res.json();
  const list = json.data.map((s) => ({
    number: s.number,
    name: s.name.replace(/^سُورَةُ\s*/, ""),
    englishName: s.englishName,
    ayahs: s.numberOfAyahs,
    type: s.revelationType === "Meccan" ? "مكية" : "مدنية",
  }));
  writeStore("surahList", list);
  return list;
};

// إزالة البسملة من بداية الآية الأولى لعرضها منفصلة (عدا الفاتحة والتوبة)
export const splitBasmala = (surahNumber, ayahNumber, text) => {
  if (ayahNumber !== 1 || surahNumber === 1 || surahNumber === 9) return text;
  const words = text.split(" ");
  // تُكتب أحيانًا "بِّسْمِ" بشدة، لذلك نقارن بعد إزالة التشكيل
  if (words.length > 4 && stripTashkeel(words.slice(0, 4).join(" ")) === "بسم الله الرحمن الرحيم") return words.slice(4).join(" ");
  return text;
};

export const toArabicNumber = (n) => String(n).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]);

// إزالة التشكيل لتسهيل البحث
export const stripTashkeel = (s) =>
  s
    .replace(/[ؐ-ًؚ-ٰٟۖ-ۭ]/g, "")
    .replace(/[ٱأإآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي");

import { readStore, writeStore, todayKey } from "./storage";

// المدن المتاحة لمواقيت الصلاة (بالإحداثيات لضمان الدقة) وطريقة الحساب المعتمدة في كل دولة
export const CITIES = [
  { id: "cairo", name: "القاهرة", country: "مصر", lat: 30.0444, lng: 31.2357, method: 5 },
  { id: "giza", name: "الجيزة", country: "مصر", lat: 30.0131, lng: 31.2089, method: 5 },
  { id: "alexandria", name: "الإسكندرية", country: "مصر", lat: 31.2001, lng: 29.9187, method: 5 },
  { id: "mansoura", name: "المنصورة", country: "مصر", lat: 31.0409, lng: 31.3785, method: 5 },
  { id: "tanta", name: "طنطا", country: "مصر", lat: 30.7865, lng: 31.0004, method: 5 },
  { id: "zagazig", name: "الزقازيق", country: "مصر", lat: 30.5877, lng: 31.502, method: 5 },
  { id: "damietta", name: "دمياط", country: "مصر", lat: 31.4165, lng: 31.8133, method: 5 },
  { id: "kafr-elsheikh", name: "كفر الشيخ", country: "مصر", lat: 31.1107, lng: 30.9388, method: 5 },
  { id: "shibin", name: "شبين الكوم", country: "مصر", lat: 30.5526, lng: 31.0092, method: 5 },
  { id: "benha", name: "بنها", country: "مصر", lat: 30.466, lng: 31.1858, method: 5 },
  { id: "damanhur", name: "دمنهور", country: "مصر", lat: 31.0341, lng: 30.4682, method: 5 },
  { id: "portsaid", name: "بورسعيد", country: "مصر", lat: 31.2653, lng: 32.3019, method: 5 },
  { id: "ismailia", name: "الإسماعيلية", country: "مصر", lat: 30.5965, lng: 32.2715, method: 5 },
  { id: "suez", name: "السويس", country: "مصر", lat: 29.9668, lng: 32.5498, method: 5 },
  { id: "faiyum", name: "الفيوم", country: "مصر", lat: 29.3084, lng: 30.8428, method: 5 },
  { id: "benisuef", name: "بني سويف", country: "مصر", lat: 29.0661, lng: 31.0994, method: 5 },
  { id: "minya", name: "المنيا", country: "مصر", lat: 28.1099, lng: 30.7503, method: 5 },
  { id: "asyut", name: "أسيوط", country: "مصر", lat: 27.1783, lng: 31.1859, method: 5 },
  { id: "sohag", name: "سوهاج", country: "مصر", lat: 26.5591, lng: 31.6957, method: 5 },
  { id: "luxor", name: "الأقصر", country: "مصر", lat: 25.6872, lng: 32.6396, method: 5 },
  { id: "aswan", name: "أسوان", country: "مصر", lat: 24.0889, lng: 32.8998, method: 5 },
  { id: "hurghada", name: "الغردقة", country: "مصر", lat: 27.2579, lng: 33.8116, method: 5 },
  { id: "matruh", name: "مرسى مطروح", country: "مصر", lat: 31.3543, lng: 27.2373, method: 5 },
  { id: "arish", name: "العريش", country: "مصر", lat: 31.1316, lng: 33.7984, method: 5 },
  { id: "makkah", name: "مكة المكرمة", country: "السعودية", lat: 21.4225, lng: 39.8262, method: 4 },
  { id: "madinah", name: "المدينة المنورة", country: "السعودية", lat: 24.4672, lng: 39.6111, method: 4 },
  { id: "riyadh", name: "الرياض", country: "السعودية", lat: 24.7136, lng: 46.6753, method: 4 },
  { id: "jeddah", name: "جدة", country: "السعودية", lat: 21.4858, lng: 39.1925, method: 4 },
  { id: "dammam", name: "الدمام", country: "السعودية", lat: 26.4207, lng: 50.0888, method: 4 },
  { id: "dubai", name: "دبي", country: "الإمارات", lat: 25.2048, lng: 55.2708, method: 16 },
  { id: "abudhabi", name: "أبوظبي", country: "الإمارات", lat: 24.4539, lng: 54.3773, method: 16 },
  { id: "kuwait", name: "الكويت", country: "الكويت", lat: 29.3759, lng: 47.9774, method: 9 },
  { id: "doha", name: "الدوحة", country: "قطر", lat: 25.2854, lng: 51.531, method: 10 },
  { id: "manama", name: "المنامة", country: "البحرين", lat: 26.2285, lng: 50.586, method: 8 },
  { id: "muscat", name: "مسقط", country: "عُمان", lat: 23.588, lng: 58.3829, method: 8 },
  { id: "amman", name: "عمّان", country: "الأردن", lat: 31.9454, lng: 35.9284, method: 23 },
  { id: "jerusalem", name: "القدس", country: "فلسطين", lat: 31.7683, lng: 35.2137, method: 3 },
  { id: "damascus", name: "دمشق", country: "سوريا", lat: 33.5138, lng: 36.2765, method: 3 },
  { id: "baghdad", name: "بغداد", country: "العراق", lat: 33.3152, lng: 44.3661, method: 3 },
  { id: "khartoum", name: "الخرطوم", country: "السودان", lat: 15.5007, lng: 32.5599, method: 5 },
  { id: "tripoli", name: "طرابلس", country: "ليبيا", lat: 32.8872, lng: 13.1913, method: 5 },
  { id: "tunis", name: "تونس", country: "تونس", lat: 36.8065, lng: 10.1815, method: 18 },
  { id: "algiers", name: "الجزائر", country: "الجزائر", lat: 36.7538, lng: 3.0588, method: 19 },
  { id: "casablanca", name: "الدار البيضاء", country: "المغرب", lat: 33.5731, lng: -7.5898, method: 21 },
];

export const DEFAULT_LOCATION = { ...CITIES[0], type: "city" };

export const PRAYERS = [
  { key: "Fajr", name: "الفجر", icon: "🌄" },
  { key: "Sunrise", name: "الشروق", icon: "☀️", notPrayer: true },
  { key: "Dhuhr", name: "الظهر", icon: "🌞" },
  { key: "Asr", name: "العصر", icon: "🌤️" },
  { key: "Maghrib", name: "المغرب", icon: "🌇" },
  { key: "Isha", name: "العشاء", icon: "🌙" },
];

export const getSavedLocation = () => readStore("prayerLocation", DEFAULT_LOCATION);
export const saveLocation = (loc) => {
  writeStore("prayerLocation", loc);
  window.dispatchEvent(new CustomEvent("prayer-location-changed"));
};

const clean = (t) => (t || "").slice(0, 5);

// جلب المواقيت مع حفظها مؤقتًا لنفس اليوم ونفس الموقع
export const fetchTimings = async (loc = getSavedLocation()) => {
  const day = todayKey();
  const cacheKey = `timings:${day}:${loc.lat.toFixed(3)},${loc.lng.toFixed(3)}:${loc.method}`;
  const cached = readStore(cacheKey, null);
  if (cached) return cached;

  const [y, m, d] = day.split("-");
  const url = `https://api.aladhan.com/v1/timings/${d}-${m}-${y}?latitude=${loc.lat}&longitude=${loc.lng}&method=${loc.method}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("تعذر جلب المواقيت");
  const json = await res.json();
  const t = json?.data?.timings;
  if (!t) throw new Error("بيانات غير صالحة");

  const result = {
    timings: {
      Imsak: clean(t.Imsak),
      Fajr: clean(t.Fajr),
      Sunrise: clean(t.Sunrise),
      Dhuhr: clean(t.Dhuhr),
      Asr: clean(t.Asr),
      Maghrib: clean(t.Maghrib),
      Isha: clean(t.Isha),
      Midnight: clean(t.Midnight),
      Lastthird: clean(t.Lastthird),
    },
    timezone: json?.data?.meta?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone,
  };

  // حذف الكاش القديم
  try {
    Object.keys(localStorage)
      .filter((k) => k.startsWith("timings:") && !k.startsWith(`timings:${day}`))
      .forEach((k) => localStorage.removeItem(k));
  } catch {
    /* تجاهل */
  }
  writeStore(cacheKey, result);
  return result;
};

// الدقائق والثواني الحالية في المنطقة الزمنية للمدينة المختارة
export const secondsNowInZone = (timezone) => {
  try {
    const parts = new Intl.DateTimeFormat("en-GB", {
      timeZone: timezone,
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    }).formatToParts(new Date());
    const get = (t) => parseInt(parts.find((p) => p.type === t).value, 10);
    return get("hour") * 3600 + get("minute") * 60 + get("second");
  } catch {
    const n = new Date();
    return n.getHours() * 3600 + n.getMinutes() * 60 + n.getSeconds();
  }
};

export const toSeconds = (hhmm) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 3600 + m * 60;
};

// الصلاة القادمة والوقت المتبقي عليها
export const getNextPrayer = (timings, timezone) => {
  const now = secondsNowInZone(timezone);
  const list = PRAYERS.filter((p) => !p.notPrayer);
  for (const p of list) {
    const s = toSeconds(timings[p.key]);
    if (s > now) return { ...p, time: timings[p.key], remaining: s - now };
  }
  const fajr = list[0];
  return { ...fajr, time: timings.Fajr, remaining: 86400 - now + toSeconds(timings.Fajr), tomorrow: true };
};

export const formatDuration = (totalSeconds) => {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return [h, m, sec].map((v) => String(v).padStart(2, "0")).join(":");
};

// تحويل 24 ساعة إلى 12 ساعة بالعربية
export const to12h = (hhmm) => {
  if (!hhmm) return "";
  const [h, m] = hhmm.split(":").map(Number);
  const period = h < 12 ? "ص" : "م";
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return `${h12}:${String(m).padStart(2, "0")} ${period}`;
};

export const locationLabel = (loc) =>
  loc.type === "gps" ? "موقعي الحالي" : `${loc.name}${loc.country ? " - " + loc.country : ""}`;

// المسافة بين نقطتين بالكيلومتر
export const distanceKm = (lat1, lng1, lat2, lng2) => {
  const R = 6371;
  const toRad = (v) => (v * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
};

export const getPosition = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("المتصفح لا يدعم تحديد الموقع، اختر مدينتك من القائمة."));
      return;
    }
    // المتصفحات تمنع تحديد الموقع على الروابط غير الآمنة (مثل فتح الموقع من الموبايل عبر عنوان الشبكة المحلية)
    if (window.isSecureContext === false) {
      reject(new Error("تحديد الموقع يعمل فقط على رابط آمن (https)، وسيعمل تلقائيًا بعد رفع الموقع. اختر مدينتك من القائمة الآن."));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
      (err) =>
        reject(
          new Error(
            err.code === 1
              ? "لم تسمح للمتصفح بمعرفة موقعك. للسماح: اضغط رمز القفل 🔒 بجوار رابط الموقع ← الموقع/Location ← سماح، ثم أعد المحاولة — أو اختر مدينتك من القائمة."
              : "تعذر تحديد الموقع الآن (تأكد من تشغيل GPS)، حاول مرة أخرى أو اختر مدينتك من القائمة."
          )
        ),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 300000 }
    );
  });

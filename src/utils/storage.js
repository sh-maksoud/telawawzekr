import { useEffect, useState } from "react";

// قراءة وكتابة آمنة في localStorage (لا تكسر الموقع لو التخزين غير متاح)
export const readStore = (key, fallback) => {
  try {
    const raw = localStorage.getItem(key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
};

export const writeStore = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* التخزين غير متاح */
  }
};

export const useLocalStorage = (key, initialValue) => {
  const [value, setValue] = useState(() => readStore(key, initialValue));

  useEffect(() => {
    writeStore(key, value);
  }, [key, value]);

  return [value, setValue];
};

// مفتاح اليوم بالتوقيت المحلي (YYYY-MM-DD)
export const todayKey = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
};

// رقم ثابت لكل يوم لاختيار "حديث اليوم" و"حكمة اليوم"
export const dayNumber = (date = new Date()) =>
  Math.floor(new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() / 86400000);

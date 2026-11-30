import { readStore, writeStore } from "./storage";

// إعدادات تنبيهات الصلاة
export const ALERTS_KEY = "prayerAlerts";
export const DEFAULT_ALERTS = { enabled: false, before: 0, sound: true, prayers: ["Fajr", "Dhuhr", "Asr", "Maghrib", "Isha"] };
export const getAlertSettings = () => ({ ...DEFAULT_ALERTS, ...readStore(ALERTS_KEY, {}) });
export const saveAlertSettings = (s) => {
  writeStore(ALERTS_KEY, s);
  window.dispatchEvent(new CustomEvent("prayer-alerts-changed"));
};

export const notificationsSupported = () => typeof window !== "undefined" && "Notification" in window;

let swRegistration;
export const registerAlertsWorker = async () => {
  if (!("serviceWorker" in navigator)) return null;
  try {
    swRegistration = swRegistration || (await navigator.serviceWorker.register("/sw.js"));
    return swRegistration;
  } catch {
    return null;
  }
};

export const requestNotificationPermission = async () => {
  if (!notificationsSupported()) return "unsupported";
  if (Notification.permission === "granted") return "granted";
  try {
    return await Notification.requestPermission();
  } catch {
    return "denied";
  }
};

// صوت تنبيه هادئ بدون ملفات خارجية
export const playChime = () => {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    [523.25, 659.25, 783.99].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      const t = ctx.currentTime + i * 0.35;
      o.type = "sine";
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(0.25, t + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
      o.connect(g).connect(ctx.destination);
      o.start(t);
      o.stop(t + 1.3);
    });
  } catch {
    /* لا يدعم المتصفح الصوت */
  }
};

export const showPrayerNotification = async (title, body) => {
  const options = { body, icon: "/favicon.svg", badge: "/favicon.svg", tag: title, dir: "rtl", lang: "ar", data: { url: "/prayer-times" } };
  try {
    const reg = await registerAlertsWorker();
    if (reg?.showNotification) return await reg.showNotification(title, options);
    return new Notification(title, options);
  } catch {
    return null;
  }
};

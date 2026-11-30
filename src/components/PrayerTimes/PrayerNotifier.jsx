import { useEffect, useRef } from "react";
import { useToast } from "../../context/ToastContext";
import { fetchTimings, getSavedLocation, PRAYERS, secondsNowInZone, to12h, toSeconds } from "../../utils/prayer";
import { getAlertSettings, playChime, registerAlertsWorker, showPrayerNotification } from "../../utils/prayerAlerts";
import { readStore, todayKey, writeStore } from "../../utils/storage";

// يعمل في الخلفية طوال فتح الموقع: يرسل تنبيهًا عند دخول وقت الصلاة (أو قبلها بدقائق)
const PrayerNotifier = () => {
  const toast = useToast();
  const dataRef = useRef({ day: null, timings: null, timezone: null });

  useEffect(() => {
    let stopped = false;

    const ensureTimings = async () => {
      const day = todayKey();
      if (dataRef.current.day === day && dataRef.current.timings) return dataRef.current;
      const res = await fetchTimings(getSavedLocation());
      dataRef.current = { day, timings: res.timings, timezone: res.timezone };
      return dataRef.current;
    };

    const check = async () => {
      const settings = getAlertSettings();
      if (!settings.enabled || stopped) return;
      try {
        const { timings, timezone, day } = await ensureTimings();
        const now = secondsNowInZone(timezone);
        const fired = readStore("prayerAlertsFired", {});
        const firedToday = fired.day === day ? fired.keys : [];
        for (const p of PRAYERS) {
          if (p.notPrayer || !settings.prayers.includes(p.key) || !timings[p.key]) continue;
          const at = toSeconds(timings[p.key]);
          const events = [{ id: `${p.key}:adhan`, at, title: `🕌 حان الآن وقت صلاة ${p.name}`, body: `الساعة ${to12h(timings[p.key])} — «الصلاة على وقتها من أحب الأعمال إلى الله»` }];
          if (settings.before > 0)
            events.push({ id: `${p.key}:before`, at: at - settings.before * 60, title: `⏰ بقي ${settings.before} دقائق على صلاة ${p.name}`, body: `موعد الأذان ${to12h(timings[p.key])}` });
          for (const ev of events) {
            // نافذة دقيقتين حتى لا يُرسل تنبيه قديم عند فتح الموقع متأخرًا
            if (now >= ev.at && now - ev.at < 120 && !firedToday.includes(ev.id)) {
              firedToday.push(ev.id);
              writeStore("prayerAlertsFired", { day, keys: firedToday });
              if (settings.sound) playChime();
              toast(ev.title);
              if ("Notification" in window && Notification.permission === "granted") showPrayerNotification(ev.title, ev.body);
            }
          }
        }
      } catch {
        /* تعذر جلب المواقيت، نحاول لاحقًا */
      }
    };

    if (getAlertSettings().enabled) registerAlertsWorker();
    check();
    const t = setInterval(check, 20000);
    const onChange = () => {
      dataRef.current.day = null;
      check();
    };
    window.addEventListener("prayer-alerts-changed", onChange);
    window.addEventListener("prayer-location-changed", onChange);
    return () => {
      stopped = true;
      clearInterval(t);
      window.removeEventListener("prayer-alerts-changed", onChange);
      window.removeEventListener("prayer-location-changed", onChange);
    };
  }, [toast]);

  return null;
};

export default PrayerNotifier;

import { useState } from "react";
import { useToast } from "../../context/ToastContext";
import { PRAYERS } from "../../utils/prayer";
import {
  getAlertSettings,
  notificationsSupported,
  playChime,
  registerAlertsWorker,
  requestNotificationPermission,
  saveAlertSettings,
  showPrayerNotification,
} from "../../utils/prayerAlerts";

// إعدادات تنبيهات الصلاة في صفحة المواقيت
const PrayerAlertsCard = () => {
  const [s, setS] = useState(getAlertSettings);
  const [permission, setPermission] = useState(notificationsSupported() ? Notification.permission : "unsupported");
  const toast = useToast();

  const update = (patch) => {
    const next = { ...s, ...patch };
    setS(next);
    saveAlertSettings(next);
  };

  const enable = async () => {
    if (s.enabled) {
      update({ enabled: false });
      toast("تم إيقاف تنبيهات الصلاة");
      return;
    }
    const p = await requestNotificationPermission();
    setPermission(p);
    await registerAlertsWorker();
    update({ enabled: true });
    toast(p === "granted" ? "🔔 تم تفعيل تنبيهات الصلاة" : "🔔 تم التفعيل، وستظهر التنبيهات داخل الموقع فقط");
  };

  const test = async () => {
    if (s.sound) playChime();
    toast("🕌 هذا مثال لتنبيه الصلاة");
    if (permission === "granted") await showPrayerNotification("🕌 تجربة تنبيه الصلاة", "هكذا سيظهر التنبيه عند دخول وقت الصلاة");
  };

  const togglePrayer = (key) =>
    update({ prayers: s.prayers.includes(key) ? s.prayers.filter((k) => k !== key) : [...s.prayers, key] });

  return (
    <section className="card alerts-card">
      <div className="row row-between">
        <div>
          <div className="card-title" style={{ margin: 0 }}>
            🔔 تنبيهات الصلاة
          </div>
          <small className="muted">تنبيه بصوت وإشعار عند دخول وقت كل صلاة</small>
        </div>
        <button type="button" className={`switch ${s.enabled ? "on" : ""}`} onClick={enable} role="switch" aria-checked={s.enabled} aria-label="تفعيل تنبيهات الصلاة">
          <span />
        </button>
      </div>

      {s.enabled && (
        <div className="alerts-body">
          <div className="alerts-row">
            <span>الصلوات:</span>
            <div className="tabs" style={{ margin: 0 }}>
              {PRAYERS.filter((p) => !p.notPrayer).map((p) => (
                <button key={p.key} type="button" className={`tab ${s.prayers.includes(p.key) ? "active" : ""}`} onClick={() => togglePrayer(p.key)}>
                  {p.name}
                </button>
              ))}
            </div>
          </div>
          <div className="alerts-row">
            <span>تذكير قبل الأذان:</span>
            <div className="tabs" style={{ margin: 0 }}>
              {[0, 5, 10, 15, 30].map((m) => (
                <button key={m} type="button" className={`tab ${s.before === m ? "active" : ""}`} onClick={() => update({ before: m })}>
                  {m ? `${m} د` : "لا"}
                </button>
              ))}
            </div>
          </div>
          <div className="alerts-row">
            <label>
              <input type="checkbox" checked={s.sound} onChange={(e) => update({ sound: e.target.checked })} /> 🔊 صوت التنبيه
            </label>
            <button type="button" className="btn btn-sm btn-outline" onClick={test}>
              ▶ جرّب التنبيه
            </button>
          </div>
          {permission === "denied" && (
            <p className="alert small">الإشعارات مرفوضة من المتصفح؛ ستظهر التنبيهات داخل الموقع فقط. يمكنك السماح بها من إعدادات الموقع في المتصفح (رمز القفل بجوار الرابط).</p>
          )}
          {permission === "unsupported" && <p className="alert small">متصفحك لا يدعم الإشعارات؛ ستظهر التنبيهات داخل الموقع فقط.</p>}
          <p className="muted small" style={{ margin: 0 }}>
            ملاحظة: التنبيه يعمل طالما الموقع مفتوح في المتصفح (ولو في تبويب آخر). إذا أُغلق المتصفح تمامًا لن يصل التنبيه.
          </p>
        </div>
      )}
    </section>
  );
};

export default PrayerAlertsCard;

import { useEffect, useState } from "react";
import { PageHeader } from "../layout/Layout";
import LocationPicker from "../PrayerTimes/LocationPicker";
import { fetchTimings, formatDuration, getSavedLocation, saveLocation, secondsNowInZone, to12h, toSeconds } from "../../utils/prayer";
import { formatHijri, HIJRI_MONTHS, toHijri } from "../../utils/hijri";
import "../PrayerTimes/PrayerTimes.css";
import "./FastingStatus.css";

// حكم صيام اليوم حسب التاريخ الهجري واليوم من الأسبوع
const dayStatus = (date) => {
  const h = toHijri(date);
  const weekday = date.getDay(); // 0 الأحد
  const notes = [];
  let type = "normal";

  if ((h.month === 10 && h.day === 1) || (h.month === 12 && h.day === 10)) {
    return { type: "forbidden", title: "يوم عيد: يحرم صيامه", notes: ["يحرم صيام يومي عيد الفطر وعيد الأضحى."] };
  }
  if (h.month === 12 && h.day >= 11 && h.day <= 13) {
    return { type: "forbidden", title: "من أيام التشريق: لا يجوز صيامه", notes: ["أيام التشريق أيام أكل وشرب وذكر لله، إلا لمن لم يجد الهدي من الحجاج."] };
  }
  if (h.month === 9) {
    return { type: "ramadan", title: `اليوم ${h.day} من رمضان المبارك 🌙`, notes: ["صيام رمضان ركن من أركان الإسلام، تقبّل الله منا ومنكم."] };
  }
  if (h.month === 12 && h.day === 9) {
    type = "sunnah";
    notes.push("يوم عرفة: صيامه يكفّر السنة الماضية والباقية (لغير الحاج) - مسلم.");
  }
  if (h.month === 12 && h.day < 9) {
    type = "sunnah";
    notes.push("من العشر الأوائل من ذي الحجة، والعمل الصالح فيها أحب إلى الله.");
  }
  if (h.month === 1 && (h.day === 9 || h.day === 10)) {
    type = "sunnah";
    notes.push(h.day === 10 ? "يوم عاشوراء: صيامه يكفّر السنة الماضية - مسلم." : "تاسوعاء: يُستحب صيامه مع عاشوراء.");
  }
  if (h.month === 1 && type === "normal") notes.push("شهر الله المحرم: أفضل الصيام بعد رمضان - مسلم.");
  if (h.month === 10 && h.day > 1) notes.push("يُستحب صيام ست من شوال: «كان كصيام الدهر» - مسلم.");
  if (h.month === 8) notes.push("كان النبي ﷺ يكثر الصيام في شعبان.");
  if ([13, 14, 15].includes(h.day)) {
    type = "sunnah";
    notes.push("من الأيام البيض (13 و14 و15 من كل شهر هجري).");
  }
  if (weekday === 1 || weekday === 4) {
    type = "sunnah";
    notes.push(`يوم ${weekday === 1 ? "الاثنين" : "الخميس"}: تُعرض فيه الأعمال على الله، ويُستحب صيامه.`);
  }
  if (weekday === 5 && type === "normal") notes.push("يُكره إفراد يوم الجمعة بالصيام إلا مع يوم قبله أو بعده.");

  return {
    type,
    title: type === "sunnah" ? "يُستحب صيام هذا اليوم ✨" : "يوم عادي، ويجوز فيه صيام التطوع",
    notes,
  };
};

const FastingStatus = () => {
  const [location, setLocation] = useState(getSavedLocation);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [, tick] = useState(0);
  const today = new Date();
  const status = dayStatus(today);
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);
  const tomorrowStatus = dayStatus(tomorrow);
  const h = toHijri(today);

  useEffect(() => {
    setData(null);
    setError(false);
    saveLocation(location);
    fetchTimings(location)
      .then(setData)
      .catch(() => setError(true));
  }, [location]);

  useEffect(() => {
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
  }, []);

  let countdown = null;
  if (data) {
    const now = secondsNowInZone(data.timezone);
    const imsak = toSeconds(data.timings.Imsak);
    const fajr = toSeconds(data.timings.Fajr);
    const maghrib = toSeconds(data.timings.Maghrib);
    if (now < fajr) countdown = { label: "متبقٍ على أذان الفجر (بداية الصيام)", value: fajr - now, warn: now >= imsak };
    else if (now < maghrib) countdown = { label: "متبقٍ على أذان المغرب (موعد الإفطار)", value: maghrib - now };
    else countdown = { label: "متبقٍ على فجر الغد", value: 86400 - now + fajr };
  }

  return (
    <div className="container container-narrow page">
      <PageHeader />

      <div className={`card fasting-status ${status.type}`}>
        <span className="muted small">
          {formatHijri(today)} • {HIJRI_MONTHS[h.month - 1]}
        </span>
        <h2>{status.title}</h2>
        {status.notes.length > 0 && (
          <ul>
            {status.notes.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        )}
      </div>

      <LocationPicker location={location} onChange={setLocation} />

      {error && <div className="alert alert-danger">تعذر تحميل مواقيت الإمساك والإفطار.</div>}
      {!error && !data && <div className="spinner" />}
      {data && (
        <>
          <div className="grid grid-3">
            <div className="card center">
              <small className="muted">🕰️ الإمساك</small>
              <div className="extra-time">{to12h(data.timings.Imsak)}</div>
            </div>
            <div className="card center">
              <small className="muted">🌄 أذان الفجر</small>
              <div className="extra-time">{to12h(data.timings.Fajr)}</div>
            </div>
            <div className="card center">
              <small className="muted">🌇 أذان المغرب (الإفطار)</small>
              <div className="extra-time">{to12h(data.timings.Maghrib)}</div>
            </div>
          </div>
          {countdown && (
            <div className="card next-card" style={{ marginTop: 16 }}>
              <span>{countdown.label}</span>
              <span className="big-countdown">{formatDuration(countdown.value)}</span>
              {countdown.warn && <span className="small">⚠️ دخل وقت الإمساك (احتياطًا)</span>}
            </div>
          )}
        </>
      )}

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title">📅 غدًا</div>
        <p style={{ margin: 0 }}>
          <strong>{tomorrowStatus.title}</strong>
        </p>
        {tomorrowStatus.notes.length > 0 && <p className="muted small" style={{ margin: "6px 0 0" }}>{tomorrowStatus.notes.join(" • ")}</p>}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title">🌙 دعاء الإفطار</div>
        <p className="zekr-text" style={{ margin: 0 }}>
          ذَهَبَ الظَّمَأُ، وَابْتَلَّتِ الْعُرُوقُ، وَثَبَتَ الْأَجْرُ إِنْ شَاءَ اللَّهُ.
        </p>
        <span className="chip chip-accent">📚 أبو داود</span>
      </div>
    </div>
  );
};

export default FastingStatus;

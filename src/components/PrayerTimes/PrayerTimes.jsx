import { useEffect, useState } from "react";
import { PageHeader } from "../layout/Layout";
import LocationPicker from "./LocationPicker";
import PrayerAlertsCard from "./PrayerAlertsCard";
import { fetchTimings, formatDuration, getNextPrayer, getSavedLocation, PRAYERS, saveLocation, to12h } from "../../utils/prayer";
import { formatHijri } from "../../utils/hijri";
import "./PrayerTimes.css";

const METHOD_NAMES = {
  3: "رابطة العالم الإسلامي",
  4: "أم القرى - مكة المكرمة",
  5: "الهيئة المصرية العامة للمساحة",
  8: "منطقة الخليج",
  9: "الكويت",
  10: "قطر",
  16: "دبي",
  18: "تونس",
  19: "الجزائر",
  21: "المغرب",
  23: "الأردن",
};

const PrayerTimes = () => {
  const [location, setLocation] = useState(getSavedLocation);
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [, tick] = useState(0);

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

  const next = data ? getNextPrayer(data.timings, data.timezone) : null;

  return (
    <div className="container container-narrow page">
      <PageHeader />
      <LocationPicker location={location} onChange={setLocation} />

      {error && <div className="alert alert-danger">تعذر تحميل المواقيت، تحقق من اتصالك بالإنترنت ثم أعد المحاولة.</div>}
      {!error && !data && <div className="spinner" />}

      {data && next && (
        <>
          <div className="card next-card">
            <span>الصلاة القادمة{next.tomorrow ? " (غدًا)" : ""}</span>
            <strong>
              {next.icon} {next.name} — {to12h(next.time)}
            </strong>
            <span className="big-countdown">{formatDuration(next.remaining)}</span>
            <span className="small">متبقٍ على الأذان</span>
          </div>

          <div className="prayer-list">
            {PRAYERS.map((p) => (
              <div key={p.key} className={`prayer-row card ${p.key === next.key ? "current" : ""} ${p.notPrayer ? "sunrise" : ""}`}>
                <span className="prayer-icon">{p.icon}</span>
                <span className="prayer-name">{p.name}</span>
                <span className="prayer-time">{to12h(data.timings[p.key])}</span>
              </div>
            ))}
          </div>

          <PrayerAlertsCard />

          <div className="grid grid-3" style={{ marginTop: 16 }}>
            <div className="card center">
              <small className="muted">الإمساك</small>
              <div className="extra-time">{to12h(data.timings.Imsak)}</div>
            </div>
            <div className="card center">
              <small className="muted">منتصف الليل</small>
              <div className="extra-time">{to12h(data.timings.Midnight)}</div>
            </div>
            <div className="card center">
              <small className="muted">بداية الثلث الأخير من الليل</small>
              <div className="extra-time">{to12h(data.timings.Lastthird)}</div>
            </div>
          </div>

          <p className="muted small center" style={{ marginTop: 16 }}>
            {formatHijri()} • طريقة الحساب: {METHOD_NAMES[location.method] || "رابطة العالم الإسلامي"} • المصدر: aladhan.com
            <br />
            قد تختلف المواقيت دقيقة أو دقيقتين عن تقويم الأوقاف المحلي.
          </p>
        </>
      )}
    </div>
  );
};

export default PrayerTimes;

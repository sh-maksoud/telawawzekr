import { useEffect, useRef, useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { CITIES, distanceKm, getPosition, getSavedLocation } from "../../utils/prayer";
import "./QiblaDirection.css";

const KAABA = { lat: 21.4225, lng: 39.8262 };

// زاوية القبلة من الشمال الجغرافي باتجاه عقارب الساعة
const qiblaBearing = (lat, lng) => {
  const toRad = (d) => (d * Math.PI) / 180;
  const dLng = toRad(KAABA.lng - lng);
  const y = Math.sin(dLng) * Math.cos(toRad(KAABA.lat));
  const x = Math.cos(toRad(lat)) * Math.sin(toRad(KAABA.lat)) - Math.sin(toRad(lat)) * Math.cos(toRad(KAABA.lat)) * Math.cos(dLng);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
};

const QiblaDirection = () => {
  const saved = getSavedLocation();
  const [pos, setPos] = useState({ lat: saved.lat, lng: saved.lng, label: saved.type === "gps" ? "موقعك المحفوظ" : saved.name });
  const [heading, setHeading] = useState(null);
  const [compassState, setCompassState] = useState("idle"); // idle | active | unsupported | denied
  const [locError, setLocError] = useState("");
  const [busy, setBusy] = useState(false);

  const locate = async () => {
    setBusy(true);
    setLocError("");
    try {
      const p = await getPosition();
      setPos({ ...p, label: "موقعك الحالي" });
    } catch (e) {
      setLocError(e.message);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    locate();
  }, []);

  const handlerRef = useRef(null);
  if (!handlerRef.current) {
    handlerRef.current = (e) => {
      let h = null;
      if (typeof e.webkitCompassHeading === "number") h = e.webkitCompassHeading; // iPhone
      else if (e.absolute && typeof e.alpha === "number") h = 360 - e.alpha; // Android
      if (h !== null) {
        setHeading(h);
        setCompassState("active");
      }
    };
  }

  const startCompass = async () => {
    if (typeof window.DeviceOrientationEvent === "undefined") {
      setCompassState("unsupported");
      return;
    }
    try {
      if (typeof DeviceOrientationEvent.requestPermission === "function") {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== "granted") {
          setCompassState("denied");
          return;
        }
      }
      window.addEventListener("deviceorientationabsolute", handlerRef.current, true);
      window.addEventListener("deviceorientation", handlerRef.current, true);
      setTimeout(() => setCompassState((s) => (s === "active" ? s : "unsupported")), 3000);
    } catch {
      setCompassState("unsupported");
    }
  };

  useEffect(() => {
    const h = handlerRef.current;
    return () => {
      window.removeEventListener("deviceorientationabsolute", h, true);
      window.removeEventListener("deviceorientation", h, true);
    };
  }, []);

  const bearing = qiblaBearing(pos.lat, pos.lng);
  const distance = Math.round(distanceKm(pos.lat, pos.lng, KAABA.lat, KAABA.lng));
  const dialRotation = heading !== null ? -heading : 0;
  const diff = heading !== null ? Math.abs(((bearing - heading + 540) % 360) - 180) : null;
  const aligned = diff !== null && diff < 5;

  return (
    <div className="container container-narrow page">
      <PageHeader />

      <div className={`card qibla-card ${aligned ? "aligned" : ""}`}>
        <div className="compass" aria-label={`زاوية القبلة ${Math.round(bearing)} درجة من الشمال`}>
          <div className="dial" style={{ transform: `rotate(${dialRotation}deg)` }}>
            {["ش", "شر", "ج", "غ"].map((d, i) => (
              <span key={d} className={`dir dir-${i}`}>
                {d}
              </span>
            ))}
            {Array.from({ length: 72 }).map((_, i) => (
              <span key={i} className={`tick ${i % 18 === 0 ? "major" : ""}`} style={{ transform: `rotate(${i * 5}deg)` }} />
            ))}
            <div className="needle" style={{ transform: `rotate(${bearing}deg)` }}>
              <span className="kaaba">🕋</span>
            </div>
          </div>
          <div className="center-dot" />
          {heading !== null && <div className="phone-mark" aria-hidden="true">▲</div>}
        </div>

        <div className="qibla-info">
          <div>
            <strong>{Math.round(bearing)}°</strong>
            <small>زاوية القبلة من الشمال</small>
          </div>
          <div>
            <strong>{distance.toLocaleString("ar-EG")} كم</strong>
            <small>المسافة إلى مكة المكرمة</small>
          </div>
        </div>

        {aligned && <p className="alert alert-info center">✅ أنت تتجه نحو القبلة الآن</p>}

        <p className="muted small center">📍 {pos.label}</p>
        <div className="row" style={{ justifyContent: "center" }}>
          <button type="button" className="btn btn-outline btn-sm" onClick={locate} disabled={busy}>
            {busy ? "جاري التحديد..." : "🎯 تحديث موقعي"}
          </button>
          {compassState !== "active" && (
            <button type="button" className="btn btn-primary btn-sm" onClick={startCompass}>
              🧭 تشغيل البوصلة (للجوال)
            </button>
          )}
        </div>
        {locError && <p className="alert small">{locError}</p>}
        <div className="qibla-city">
          <label htmlFor="q-city">أو اختر مدينتك:</label>
          <select
            id="q-city"
            className="select"
            value=""
            onChange={(e) => {
              const c = CITIES.find((x) => x.id === e.target.value);
              if (c) {
                setPos({ lat: c.lat, lng: c.lng, label: `${c.name}، ${c.country}` });
                setLocError("");
              }
            }}
          >
            <option value="">— اختر من القائمة —</option>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.country})
              </option>
            ))}
          </select>
        </div>
        {compassState === "unsupported" && (
          <p className="alert small">
            جهازك لا يدعم البوصلة في المتصفح. استخدم الزاوية الموضحة: وجّه الشمال ثم استدر باتجاه عقارب الساعة {Math.round(bearing)} درجة.
          </p>
        )}
        {compassState === "denied" && <p className="alert alert-danger small">لم يتم السماح باستخدام مستشعر الاتجاه.</p>}
      </div>

      <div className="alert" style={{ marginTop: 16 }}>
        💡 للحصول على أفضل دقة: أمسك الجوال بشكل مستوٍ بعيدًا عن المعادن والأجهزة الكهربائية، وحرّكه على شكل رقم 8 لمعايرة البوصلة.
      </div>
    </div>
  );
};

export default QiblaDirection;

import { useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { CITIES, distanceKm, getPosition, getSavedLocation } from "../../utils/prayer";
import "./NearbyMosques.css";

// البحث عن المساجد من خرائط OpenStreetMap المجانية (بدون مفتاح API)
const ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://overpass.kumi.systems/api/interpreter"];

const fetchMosques = async (lat, lng, radius) => {
  const query = `[out:json][timeout:25];(node["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng});way["amenity"="place_of_worship"]["religion"="muslim"](around:${radius},${lat},${lng}););out center 60;`;
  let lastError;
  for (const url of ENDPOINTS) {
    try {
      const res = await fetch(`${url}?data=${encodeURIComponent(query)}`);
      if (!res.ok) throw new Error(String(res.status));
      const json = await res.json();
      return json.elements
        .map((el) => {
          const pLat = el.lat ?? el.center?.lat;
          const pLng = el.lon ?? el.center?.lon;
          return {
            id: el.id,
            name: el.tags?.["name:ar"] || el.tags?.name || "مسجد (بدون اسم على الخريطة)",
            street: el.tags?.["addr:street"] || "",
            lat: pLat,
            lng: pLng,
            distance: distanceKm(lat, lng, pLat, pLng),
          };
        })
        .filter((m) => m.lat && m.lng)
        .sort((a, b) => a.distance - b.distance);
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError;
};

const formatDistance = (km) => (km < 1 ? `${Math.round(km * 1000)} متر` : `${km.toFixed(1)} كم`);

const NearbyMosques = () => {
  const [state, setState] = useState("idle"); // idle | locating | loading | done | error
  const [error, setError] = useState("");
  const [mosques, setMosques] = useState([]);
  const [position, setPosition] = useState(null);
  const [radius, setRadius] = useState(2000);

  const search = async (r = radius) => {
    setError("");
    try {
      let p = position;
      if (!p) {
        setState("locating");
        p = await getPosition();
        setPosition(p);
      }
      setState("loading");
      const list = await fetchMosques(p.lat, p.lng, r);
      setMosques(list);
      setState("done");
    } catch (e) {
      setError(e.message && !/^\d+$/.test(e.message) ? e.message : "خادم الخرائط مشغول حاليًا، حاول بعد قليل أو افتح خرائط جوجل.");
      setState("error");
    }
  };

  const searchAt = async (p) => {
    setError("");
    try {
      setState("loading");
      const list = await fetchMosques(p.lat, p.lng, radius);
      setMosques(list);
      setState("done");
    } catch {
      setError("خادم الخرائط مشغول حاليًا، حاول بعد قليل أو افتح خرائط جوجل.");
      setState("error");
    }
  };

  const googleLink = position
    ? `https://www.google.com/maps/search/مسجد/@${position.lat},${position.lng},15z`
    : "https://www.google.com/maps/search/مسجد+قريب+مني";

  return (
    <div className="container container-narrow page">
      <PageHeader />

      <div className="card mosque-controls">
        <div className="field" style={{ minWidth: 180 }}>
          <label htmlFor="radius">نطاق البحث</label>
          <select
            id="radius"
            className="select"
            value={radius}
            onChange={(e) => {
              const r = Number(e.target.value);
              setRadius(r);
              if (state === "done") search(r);
            }}
          >
            <option value={1000}>1 كم</option>
            <option value={2000}>2 كم</option>
            <option value={5000}>5 كم</option>
          </select>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => search()} disabled={state === "locating" || state === "loading"}>
          {state === "locating" ? "📍 جاري تحديد موقعك..." : state === "loading" ? "🔎 جاري البحث..." : "🔎 ابحث عن المساجد القريبة"}
        </button>
        <a href={googleLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
          🗺️ فتح في خرائط جوجل
        </a>
      </div>

      {(state === "locating" || state === "loading") && <div className="spinner" />}
      {state === "error" && <div className="alert">{error}</div>}
      {(state === "error" || state === "idle") && (
        <div className="card mosque-city">
          <label htmlFor="m-city">📍 ابحث حول مدينة بدلًا من موقعك:</label>
          <select
            id="m-city"
            className="select"
            value=""
            onChange={(e) => {
              const v = e.target.value;
              const saved = getSavedLocation();
              const c = v === "saved" ? saved : CITIES.find((x) => x.id === v);
              if (!c) return;
              const p = { lat: c.lat, lng: c.lng };
              setPosition(p);
              searchAt(p);
            }}
          >
            <option value="">— اختر المدينة —</option>
            <option value="saved">مدينتي المحفوظة ({getSavedLocation().name})</option>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.country})
              </option>
            ))}
          </select>
          <small className="muted">سيتم عرض المساجد حول وسط المدينة.</small>
        </div>
      )}
      {state === "idle" && <p className="empty">اضغط زر البحث واسمح للمتصفح بمعرفة موقعك لعرض أقرب المساجد إليك.</p>}

      {state === "done" && (
        <>
          <p className="muted">تم العثور على {mosques.length} مسجد ضمن {radius / 1000} كم</p>
          {mosques.length === 0 && <p className="empty">لا توجد مساجد مسجلة على الخريطة في هذا النطاق، جرّب نطاقًا أوسع.</p>}
          <ul className="mosque-list">
            {mosques.map((m) => (
              <li key={m.id} className="card mosque-item">
                <span className="mosque-icon">🕌</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <strong>{m.name}</strong>
                  <small className="muted">
                    {formatDistance(m.distance)}
                    {m.street && ` • ${m.street}`}
                  </small>
                </div>
                <a
                  className="btn btn-sm btn-outline"
                  href={`https://www.google.com/maps/dir/?api=1&destination=${m.lat},${m.lng}&travelmode=walking`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  🚶 الاتجاهات
                </a>
              </li>
            ))}
          </ul>
          <p className="muted small center">بيانات الخرائط © مساهمو OpenStreetMap</p>
        </>
      )}
    </div>
  );
};

export default NearbyMosques;

import { useState } from "react";
import { CITIES, distanceKm, getPosition } from "../../utils/prayer";

// اختيار المدينة أو استخدام الموقع الحالي (مشترك بين المواقيت والصيام)
const LocationPicker = ({ location, onChange }) => {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const useGps = async () => {
    setBusy(true);
    setError("");
    try {
      const pos = await getPosition();
      // طريقة الحساب حسب أقرب مدينة معروفة
      const nearest = CITIES.reduce((best, c) => {
        const d = distanceKm(pos.lat, pos.lng, c.lat, c.lng);
        return d < best.d ? { c, d } : best;
      }, { c: CITIES[0], d: Infinity }).c;
      onChange({ type: "gps", id: "gps", name: "موقعي الحالي", country: "", lat: pos.lat, lng: pos.lng, method: nearest.method });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };

  const countries = [...new Set(CITIES.map((c) => c.country))];

  return (
    <div className="card location-picker">
      <div className="field" style={{ flex: 1, minWidth: 220 }}>
        <label htmlFor="city-select">📍 المدينة</label>
        <select
          id="city-select"
          className="select"
          value={location.type === "gps" ? "gps" : location.id}
          onChange={(e) => {
            const c = CITIES.find((x) => x.id === e.target.value);
            if (c) onChange({ ...c, type: "city" });
          }}
        >
          {location.type === "gps" && <option value="gps">موقعي الحالي (GPS)</option>}
          {countries.map((country) => (
            <optgroup key={country} label={country}>
              {CITIES.filter((c) => c.country === country).map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </div>
      <button type="button" className="btn btn-outline" onClick={useGps} disabled={busy} style={{ alignSelf: "flex-end" }}>
        {busy ? "جاري التحديد..." : "🎯 استخدم موقعي الحالي"}
      </button>
      {error && <p className="alert alert-danger" style={{ width: "100%", margin: 0 }}>{error}</p>}
    </div>
  );
};

export default LocationPicker;

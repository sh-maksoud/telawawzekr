import { useRadio } from "../../context/RadioContext";

// بطاقة إذاعة واحدة مع زر التشغيل/الإيقاف
const StationCard = ({ station }) => {
  const radio = useRadio();
  const active = radio.station?.url === station.url;
  const loading = active && radio.status === "loading";

  return (
    <button type="button" className={`station-card ${active ? "active" : ""}`} onClick={() => radio.play(station)} aria-pressed={active}>
      <span className="station-icon">{station.icon || "📻"}</span>
      <span className="station-name">{station.name}</span>
      <span className="station-action">{loading ? "⏳" : active ? "⏹" : "▶"}</span>
    </button>
  );
};

export default StationCard;

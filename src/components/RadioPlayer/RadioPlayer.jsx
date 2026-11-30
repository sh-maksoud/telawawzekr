import { useMemo, useState } from "react";
import { PageHeader } from "../layout/Layout";
import StationCard from "./StationCard";
import { FEATURED_RADIOS, RECITER_RADIOS } from "../../data/radios";
import { stripTashkeel } from "../../utils/quran";
import "./RadioPlayer.css";

const GROUPS = ["الكل", "مصر", "الحرمين", "الخليج"];

const RadioPlayer = () => {
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState("الكل");

  const filtered = useMemo(() => {
    const q = stripTashkeel(query.trim());
    return RECITER_RADIOS.filter((r) => (group === "الكل" || r.group === group) && (!q || stripTashkeel(r.name).includes(q)));
  }, [query, group]);

  return (
    <div className="container page">
      <PageHeader />

      <h2 className="section-title">📡 بث مباشر</h2>
      <div className="station-grid">
        {FEATURED_RADIOS.map((s) => (
          <StationCard key={s.url} station={s} />
        ))}
      </div>

      <div className="row row-between" style={{ marginTop: 32, marginBottom: 14 }}>
        <h2 className="section-title" style={{ margin: 0 }}>
          🎙️ إذاعات كبار القراء
        </h2>
        <div className="search-box" style={{ minWidth: 240 }}>
          <input className="input" placeholder="ابحث باسم القارئ..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      <div className="tabs sticky-tabs">
        {GROUPS.map((g) => (
          <button key={g} type="button" className={`tab ${group === g ? "active" : ""}`} onClick={() => setGroup(g)}>
            {g === "مصر" ? "🇪🇬 قراء مصر" : g === "الحرمين" ? "🕋 أئمة الحرمين" : g === "الخليج" ? "🌴 قراء الخليج" : "الكل"}
          </button>
        ))}
      </div>
      <div className="station-grid">
        {filtered.map((s) => (
          <StationCard key={s.url} station={{ ...s, icon: "🎙️" }} />
        ))}
      </div>
      {filtered.length === 0 && <p className="empty">لا يوجد قارئ بهذا الاسم</p>}
      <p className="muted small center" style={{ marginTop: 20 }}>
        البث متواصل على مدار الساعة، ويستمر أثناء تنقلك بين صفحات الموقع، ويمكنك إيقافه من الشريط السفلي. المصدر: mp3quran.net
      </p>
    </div>
  );
};

export default RadioPlayer;

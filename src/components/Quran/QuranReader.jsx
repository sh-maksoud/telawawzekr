import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../layout/Layout";
import { fetchSurahList, stripTashkeel, toArabicNumber } from "../../utils/quran";
import { readStore } from "../../utils/storage";
import "./QuranReader.css";

// فهرس سور القرآن الكريم
const QuranReader = () => {
  const [surahs, setSurahs] = useState([]);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState("");
  const [type, setType] = useState("all");
  const lastRead = readStore("lastRead", null);

  const load = () => {
    setError(false);
    fetchSurahList()
      .then(setSurahs)
      .catch(() => setError(true));
  };

  useEffect(load, []);

  const filtered = useMemo(() => {
    const q = stripTashkeel(query.trim());
    return surahs.filter((s) => {
      if (type !== "all" && s.type !== type) return false;
      if (!q) return true;
      return stripTashkeel(s.name).includes(q) || String(s.number) === q || s.englishName.toLowerCase().includes(q.toLowerCase());
    });
  }, [surahs, query, type]);

  return (
    <div className="container page">
      <PageHeader />

      {lastRead && (
        <Link to={`/quran/${lastRead.surah}#ayah-${lastRead.ayah}`} className="card card-link continue-card">
          <span className="feature-icon">🔖</span>
          <span>
            <strong>أكمل من حيث توقفت</strong>
            <small className="muted">
              سورة {lastRead.name} — الآية {toArabicNumber(lastRead.ayah)}
            </small>
          </span>
        </Link>
      )}

      <div className="card quran-filters">
        <div className="search-box" style={{ flex: 1, minWidth: 220 }}>
          <input className="input" placeholder="ابحث باسم السورة أو رقمها..." value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
        <div className="tabs" style={{ margin: 0 }}>
          {[
            ["all", "الكل"],
            ["مكية", "المكية"],
            ["مدنية", "المدنية"],
          ].map(([v, label]) => (
            <button key={v} type="button" className={`tab ${type === v ? "active" : ""}`} onClick={() => setType(v)}>
              {label}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="alert alert-danger row row-between">
          <span>تعذر تحميل فهرس السور. تأكد من الاتصال بالإنترنت.</span>
          <button type="button" className="btn btn-sm btn-outline" onClick={load}>
            إعادة المحاولة
          </button>
        </div>
      )}
      {!error && surahs.length === 0 && <div className="spinner" />}

      <div className="surah-grid">
        {filtered.map((s) => (
          <Link key={s.number} to={`/quran/${s.number}`} className="surah-card">
            <span className="surah-number">{toArabicNumber(s.number)}</span>
            <span className="surah-info">
              <strong className="surah-name">سورة {s.name}</strong>
              <small>
                {s.type} • {toArabicNumber(s.ayahs)} آية
              </small>
            </span>
            <span className="surah-en">{s.englishName}</span>
          </Link>
        ))}
      </div>
      {surahs.length > 0 && filtered.length === 0 && <p className="empty">لا توجد سورة بهذا الاسم</p>}
    </div>
  );
};

export default QuranReader;

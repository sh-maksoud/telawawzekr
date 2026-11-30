import { useCallback, useEffect, useMemo, useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { NAWAWI_META } from "../../data/nawawiMeta";
import { useCopy, useShare } from "../../context/ToastContext";
import { stripTashkeel, toArabicNumber } from "../../utils/quran";
import { readStore, useLocalStorage, writeStore } from "../../utils/storage";
import "./Nawawi.css";

// نصوص الأربعين النووية من مشروع hadith-api المفتوح (عبر شبكة jsDelivr) مع نسخة احتياطية
const SOURCES = [
  "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-nawawi.min.json",
  "https://fastly.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/ara-nawawi.min.json",
  "https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/ara-nawawi.min.json",
];
const CACHE = "nawawi:v1";

const clean = (t) =>
  t
    .replace(/<br\s*\/?>/g, " ")
    .replace(/صلى الله عليه و ?سلم/g, "ﷺ")
    .replace(/\s*\[(راجع )?رقم:[^\]]*\]?/g, "")
    .replace(/[‪-‮]/g, "")
    .replace(/\s+([،.:؛])/g, "$1")
    .replace(/\s+/g, " ")
    .trim();

// فصل التخريج (رواه ...) عن نص الحديث
const split = (t) => {
  const m = t.match(/^(.*?)(\s*(?:\[رَوَاهُ|رَوَاهُ|حَدِيثٌ حَسَنٌ|حديث حسن|رواه)[\s\S]*)$/);
  if (!m || m[1].length < 40) return { body: t, source: "" };
  const source = m[2].replace(/[[\]]/g, "").trim();
  // بعض الأحاديث فيها رواية ثانية بعد التخريج، فنعرضها كاملة ضمن النص
  return source.length > 110 ? { body: t.replace(/[[\]]/g, ""), source: "" } : { body: m[1].trim(), source };
};

const loadNawawi = async () => {
  const cached = readStore(CACHE, null);
  if (cached?.length === 42) return cached;
  let lastError;
  for (const url of SOURCES) {
    try {
      const json = await fetch(url).then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      });
      const list = json.hadiths.map((h) => clean(h.text));
      if (list.length >= 42) {
        writeStore(CACHE, list.slice(0, 42));
        return list.slice(0, 42);
      }
    } catch (e) {
      lastError = e;
    }
  }
  throw lastError || new Error("load failed");
};

const norm = (s) => stripTashkeel(s).replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

const Nawawi = () => {
  const [texts, setTexts] = useState(null);
  const [error, setError] = useState(false);
  const [current, setCurrent] = useState(0);
  const [query, setQuery] = useState("");
  const [memorized, setMemorized] = useLocalStorage("nawawiDone", []);
  const copy = useCopy();
  const share = useShare();

  const load = useCallback(() => {
    setError(false);
    loadNawawi()
      .then(setTexts)
      .catch(() => setError(true));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const list = useMemo(() => {
    const q = norm(query.trim());
    return NAWAWI_META.map(([title, lesson], i) => ({ i, title, lesson })).filter(
      (x) => !q || norm(x.title).includes(q) || norm(x.lesson).includes(q) || (texts && norm(texts[x.i]).includes(q))
    );
  }, [query, texts]);

  const meta = NAWAWI_META[current];
  const parts = texts ? split(texts[current]) : null;
  const done = memorized.includes(current);

  const go = (i) => {
    setCurrent(i);
    document.getElementById("hadith-view")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="container page">
      <PageHeader />

      <div className="split">
        <nav className="nawawi-side" aria-label="قائمة الأحاديث">
          <div className="search-box">
            <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث في الأحاديث..." />
          </div>
          <p className="muted small nawawi-count">
            حفظت {toArabicNumber(memorized.length)} من ٤٢
          </p>
          <div className="side-list nawawi-list">
            {list.map((x) => (
              <button key={x.i} type="button" className={`side-item ${x.i === current ? "active" : ""}`} onClick={() => go(x.i)}>
                <span className="hisn-num">{memorized.includes(x.i) ? "✓" : toArabicNumber(x.i + 1)}</span>
                {x.title}
              </button>
            ))}
            {list.length === 0 && <p className="muted small">لا توجد نتائج</p>}
          </div>
        </nav>

        <section id="hadith-view" className="nawawi-view">
          <article className="card hadith-card">
            <div className="row row-between">
              <span className="chip chip-accent">الحديث {toArabicNumber(current + 1)}</span>
              <span className="muted small">{toArabicNumber(current + 1)} / ٤٢</span>
            </div>
            <h2 className="hadith-title">{meta[0]}</h2>

            {error && (
              <div className="alert">
                تعذر تحميل نص الحديث الآن.{" "}
                <button type="button" className="btn btn-sm btn-primary" onClick={load}>
                  🔄 إعادة المحاولة
                </button>
              </div>
            )}
            {!error && !texts && <div className="spinner" />}
            {parts && (
              <>
                <p className="hadith-text">{parts.body}</p>
                {parts.source && <p className="hadith-source">📚 {parts.source}</p>}
              </>
            )}

            <div className="hadith-lesson">
              <strong>💡 من فوائد الحديث</strong>
              <p>{meta[1]}</p>
            </div>

            <div className="row hadith-actions">
              <button
                type="button"
                className={`btn btn-sm ${done ? "btn-primary" : "btn-outline"}`}
                onClick={() => setMemorized(done ? memorized.filter((x) => x !== current) : [...memorized, current])}
              >
                {done ? "✓ حفظته" : "☐ حفظته"}
              </button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => texts && copy(`${meta[0]}\n${texts[current]}`)}>
                📋 نسخ
              </button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => texts && share(`${meta[0]}\n${texts[current]}`)}>
                📤 مشاركة
              </button>
            </div>
          </article>

          <div className="row row-between" style={{ marginTop: 12 }}>
            <button type="button" className="btn btn-outline" disabled={current === 0} onClick={() => go(current - 1)}>
              → السابق
            </button>
            <button type="button" className="btn btn-primary" disabled={current === 41} onClick={() => go(current + 1)}>
              التالي ←
            </button>
          </div>
          <p className="muted small center" style={{ marginTop: 14 }}>
            الأربعون النووية: ٤٢ حديثًا جمعها الإمام النووي رحمه الله، وهي من جوامع كَلِمِه ﷺ وعليها مدار الإسلام.
          </p>
        </section>
      </div>
    </div>
  );
};

export default Nawawi;

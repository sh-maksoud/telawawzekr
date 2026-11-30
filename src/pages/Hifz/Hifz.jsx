import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/layout/Layout";
import { AYAH_COUNTS, JUZ_START_PAGE, SURAH_NAMES, SURAH_START_PAGE, TOTAL_AYAHS } from "../../data/mushafPages";
import { useToast } from "../../context/ToastContext";
import { toArabicNumber } from "../../utils/quran";
import { todayKey, useLocalStorage } from "../../utils/storage";
import "./Hifz.css";

// حالات الحفظ: 0 لم أبدأ • 1 أحفظها الآن • 2 حفظتها
const STATES = [
  { label: "لم أبدأ", icon: "○" },
  { label: "أحفظها الآن", icon: "◐" },
  { label: "حفظتها", icon: "●" },
];
const REVIEW_DAYS = 14;

const juzOfSurah = (s) => {
  const page = SURAH_START_PAGE[s - 1];
  let j = 0;
  for (let i = 0; i < JUZ_START_PAGE.length; i++) if (JUZ_START_PAGE[i] <= page) j = i;
  return j + 1;
};

const daysSince = (d) => (d ? Math.floor((new Date(todayKey()) - new Date(d)) / 86400000) : Infinity);

const FILTERS = [
  { id: "all", label: "كل السور" },
  { id: "short", label: "جزء عمّ وتبارك" },
  { id: "done", label: "ما حفظته" },
  { id: "learning", label: "أحفظها الآن" },
  { id: "review", label: "تحتاج مراجعة" },
];

const Hifz = () => {
  const [data, setData] = useLocalStorage("hifzData", {}); // { [surah]: { s: 0|1|2, r: "YYYY-MM-DD" } }
  const [filter, setFilter] = useState("all");
  const toast = useToast();

  const get = (n) => data[n] || { s: 0 };
  const memorizedAyahs = useMemo(
    () => Object.entries(data).reduce((sum, [n, v]) => sum + (v?.s === 2 ? AYAH_COUNTS[n - 1] : 0), 0),
    [data]
  );
  const counts = useMemo(() => {
    const c = { done: 0, learning: 0, review: 0 };
    Object.values(data).forEach((v) => {
      if (!v) return;
      if (v.s === 2) {
        c.done += 1;
        if (daysSince(v.r) >= REVIEW_DAYS) c.review += 1;
      }
      if (v.s === 1) c.learning += 1;
    });
    return c;
  }, [data]);
  const percent = (memorizedAyahs / TOTAL_AYAHS) * 100;

  const cycle = (n) => {
    const cur = get(n);
    const s = (cur.s + 1) % 3;
    const next = { ...data };
    if (s === 0) delete next[n];
    else next[n] = { s, r: s === 2 ? todayKey() : cur.r };
    setData(next);
    if (s === 2) toast(`🎉 ما شاء الله! حفظت سورة ${SURAH_NAMES[n - 1]}`);
  };

  const review = (n) => {
    setData({ ...data, [n]: { ...get(n), r: todayKey() } });
    toast(`✓ تمت مراجعة سورة ${SURAH_NAMES[n - 1]}`);
  };

  // اقتراح مراجعة اليوم: أقدم سورة محفوظة لم تُراجع
  const suggestion = useMemo(() => {
    const done = Object.entries(data).filter(([, v]) => v?.s === 2);
    if (!done.length) return null;
    done.sort((a, b) => daysSince(b[1].r) - daysSince(a[1].r));
    return Number(done[0][0]);
  }, [data]);

  const surahs = Array.from({ length: 114 }, (_, i) => i + 1).filter((n) => {
    const v = get(n);
    if (filter === "short") return n >= 67;
    if (filter === "done") return v.s === 2;
    if (filter === "learning") return v.s === 1;
    if (filter === "review") return v.s === 2 && daysSince(v.r) >= REVIEW_DAYS;
    return true;
  });

  const juzProgress = Array.from({ length: 30 }, (_, j) => {
    const list = Array.from({ length: 114 }, (_, i) => i + 1).filter((n) => juzOfSurah(n) === j + 1);
    const total = list.reduce((s, n) => s + AYAH_COUNTS[n - 1], 0);
    const done = list.reduce((s, n) => s + (get(n).s === 2 ? AYAH_COUNTS[n - 1] : 0), 0);
    return total ? done / total : 0;
  });

  return (
    <div className="container page">
      <PageHeader />

      <div className="hifz-top">
        <section className="card hifz-summary">
          <div className="hifz-ring" style={{ "--p": percent }}>
            <span>
              {toArabicNumber(percent < 10 ? percent.toFixed(1) : Math.round(percent))}٪
            </span>
          </div>
          <div className="hifz-stats">
            <div>
              <strong>{toArabicNumber(counts.done)}</strong>
              <small>سورة محفوظة</small>
            </div>
            <div>
              <strong>{toArabicNumber(memorizedAyahs)}</strong>
              <small>آية من ٦٢٣٦</small>
            </div>
            <div>
              <strong>{toArabicNumber(counts.learning)}</strong>
              <small>أحفظها الآن</small>
            </div>
            <div>
              <strong>{toArabicNumber(counts.review)}</strong>
              <small>تحتاج مراجعة</small>
            </div>
          </div>
        </section>

        <section className="card hifz-suggest">
          <div className="card-title">🔁 مراجعة اليوم</div>
          {suggestion ? (
            <>
              <p>
                راجع سورة <strong>{SURAH_NAMES[suggestion - 1]}</strong>
                <br />
                <small className="muted">
                  {Number.isFinite(daysSince(get(suggestion).r)) ? `آخر مراجعة منذ ${toArabicNumber(daysSince(get(suggestion).r))} يوم` : "لم تُراجع بعد"}
                </small>
              </p>
              <div className="row">
                <Link to={`/quran/${suggestion}`} className="btn btn-sm btn-outline">
                  📖 افتح السورة
                </Link>
                <button type="button" className="btn btn-sm btn-primary" onClick={() => review(suggestion)}>
                  ✓ راجعتها
                </button>
              </div>
            </>
          ) : (
            <p className="muted">علِّم على السور التي حفظتها لتظهر لك اقتراحات المراجعة.</p>
          )}
        </section>
      </div>

      <section className="card">
        <div className="card-title">📊 تقدّمك في الأجزاء</div>
        <div className="juz-grid">
          {juzProgress.map((p, j) => (
            <div key={j} className={`juz-cell ${p >= 1 ? "full" : ""}`} title={`الجزء ${j + 1}: ${Math.round(p * 100)}%`}>
              <span className="juz-fill" style={{ height: `${p * 100}%` }} />
              <span className="juz-num">{toArabicNumber(j + 1)}</span>
            </div>
          ))}
        </div>
        <p className="muted small" style={{ marginBottom: 0 }}>
          كل مربع جزء، ويمتلئ حسب السور التي حفظتها منه (السورة تُحسب في الجزء الذي تبدأ فيه).
        </p>
      </section>

      <div className="tabs sticky-tabs" style={{ marginTop: 16 }}>
        {FILTERS.map((f) => (
          <button key={f.id} type="button" className={`tab ${filter === f.id ? "active" : ""}`} onClick={() => setFilter(f.id)}>
            {f.label}
          </button>
        ))}
      </div>
      <p className="muted small">اضغط على دائرة السورة لتغيير حالتها: لم أبدأ ← أحفظها الآن ← حفظتها.</p>

      <div className="hifz-grid">
        {surahs.map((n) => {
          const v = get(n);
          const needsReview = v.s === 2 && daysSince(v.r) >= REVIEW_DAYS;
          return (
            <div key={n} className={`hifz-item s${v.s} ${needsReview ? "review" : ""}`}>
              <button type="button" className="hifz-state" onClick={() => cycle(n)} aria-label={`حالة سورة ${SURAH_NAMES[n - 1]}: ${STATES[v.s].label}`}>
                {STATES[v.s].icon}
              </button>
              <Link to={`/quran/${n}`} className="hifz-name">
                <strong>
                  {toArabicNumber(n)}. {SURAH_NAMES[n - 1]}
                </strong>
                <small>
                  {toArabicNumber(AYAH_COUNTS[n - 1])} آية • {STATES[v.s].label}
                  {needsReview && " • تحتاج مراجعة"}
                </small>
              </Link>
              {v.s === 2 && (
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => review(n)} title="سجّل مراجعة اليوم">
                  🔁
                </button>
              )}
            </div>
          );
        })}
      </div>
      {surahs.length === 0 && <p className="empty">لا توجد سور في هذا القسم</p>}
      <p className="muted small center" style={{ marginTop: 16 }}>
        بياناتك محفوظة على هذا الجهاز فقط (داخل المتصفح).
      </p>
    </div>
  );
};

export default Hifz;

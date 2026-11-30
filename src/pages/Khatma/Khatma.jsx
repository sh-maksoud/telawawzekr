import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/layout/Layout";
import { useToast } from "../../context/ToastContext";
import { JUZ_START_PAGE, juzAtPage, lastSurahAtPage, SURAH_NAMES, surahAtPage, TOTAL_PAGES } from "../../data/mushafPages";
import { toArabicNumber } from "../../utils/quran";
import { todayKey, useLocalStorage } from "../../utils/storage";
import "./Khatma.css";

const PRESETS = [
  { days: 7, label: "أسبوع" },
  { days: 10, label: "10 أيام" },
  { days: 15, label: "15 يومًا" },
  { days: 30, label: "شهر (جزء يوميًا)" },
  { days: 60, label: "شهران" },
];

const dayDiff = (from, to = todayKey()) => Math.round((new Date(to) - new Date(from)) / 86400000);

// تقسيم 604 صفحات على عدد الأيام بالتساوي
const buildPlan = (days) => {
  // خطة الشهر: جزء كامل كل يوم بحدود الأجزاء الحقيقية
  if (days === 30) return JUZ_START_PAGE.map((from, i) => ({ from, to: (JUZ_START_PAGE[i + 1] || TOTAL_PAGES + 1) - 1 }));
  const list = [];
  let start = 1;
  for (let i = 0; i < days; i++) {
    const end = Math.round(((i + 1) * TOTAL_PAGES) / days);
    if (end >= start) list.push({ from: start, to: end });
    start = end + 1;
  }
  return list;
};

const describe = ({ from, to }) => {
  const s1 = surahAtPage(from);
  const s2 = lastSurahAtPage(to);
  const j1 = juzAtPage(from);
  const j2 = juzAtPage(to);
  return {
    pages: `من صفحة ${toArabicNumber(from)} إلى ${toArabicNumber(to)}`,
    surahs: s1 === s2 ? `سورة ${SURAH_NAMES[s1 - 1]}` : `من سورة ${SURAH_NAMES[s1 - 1]} إلى سورة ${SURAH_NAMES[s2 - 1]}`,
    juz: j1 === j2 ? `الجزء ${toArabicNumber(j1)}` : `الجزء ${toArabicNumber(j1)} – ${toArabicNumber(j2)}`,
    surah: s1,
    count: to - from + 1,
  };
};

const Khatma = () => {
  const [plan, setPlan] = useLocalStorage("khatmaPlan", null); // { start, days, done: [] }
  const [completed, setCompleted] = useLocalStorage("khatmaCount", 0);
  const [custom, setCustom] = useState(20);
  const [showAll, setShowAll] = useState(false);
  const toast = useToast();

  const portions = useMemo(() => (plan ? buildPlan(plan.days) : []), [plan]);
  const doneSet = new Set(plan?.done || []);
  const todayIndex = plan ? Math.min(Math.max(dayDiff(plan.start), 0), portions.length - 1) : 0;
  const nextIndex = portions.findIndex((_, i) => !doneSet.has(i));
  const focusIndex = nextIndex === -1 ? todayIndex : nextIndex;
  const pagesDone = portions.reduce((s, p, i) => s + (doneSet.has(i) ? p.to - p.from + 1 : 0), 0);
  const percent = Math.round((pagesDone / TOTAL_PAGES) * 100);
  const expected = plan ? Math.min(dayDiff(plan.start) + 1, portions.length) : 0;
  const behind = Math.max(0, expected - doneSet.size);
  const finished = plan && doneSet.size === portions.length;

  const start = (days) => {
    const d = Math.min(Math.max(Math.round(days), 1), 604);
    setPlan({ start: todayKey(), days: d, done: [] });
    toast(`بدأت ختمة جديدة في ${toArabicNumber(d)} يومًا، بارك الله فيك`);
  };

  const toggle = (i) => {
    const done = doneSet.has(i) ? plan.done.filter((x) => x !== i) : [...plan.done, i];
    setPlan({ ...plan, done });
    if (!doneSet.has(i) && done.length === portions.length) {
      setCompleted((c) => c + 1);
      toast("🎉 مبارك! أتممت ختم القرآن الكريم، تقبّل الله منك");
    }
  };

  if (!plan) {
    return (
      <div className="container page">
        <PageHeader />
        <section className="card khatma-start">
          <h2 className="card-title">📖 ابدأ ختمة جديدة</h2>
          <p className="muted">
            اختر المدة التي تريد أن تختم فيها القرآن، وسنقسم لك صفحات المصحف (٦٠٤ صفحات) على الأيام، مع متابعة يومية لوِردك.
          </p>
          <div className="khatma-presets">
            {PRESETS.map((p) => (
              <button key={p.days} type="button" className="khatma-preset" onClick={() => start(p.days)}>
                <strong>{p.label}</strong>
                <small>≈ {toArabicNumber(Math.ceil(TOTAL_PAGES / p.days))} صفحة يوميًا</small>
              </button>
            ))}
          </div>
          <div className="khatma-custom">
            <label htmlFor="k-days">مدة أخرى (بالأيام):</label>
            <input id="k-days" className="input" type="number" min="1" max="604" value={custom} onChange={(e) => setCustom(e.target.value)} />
            <span className="muted small">≈ {toArabicNumber(Math.ceil(TOTAL_PAGES / Math.max(1, Number(custom) || 1)))} صفحة يوميًا</span>
            <button type="button" className="btn btn-primary" onClick={() => start(Number(custom) || 30)}>
              ابدأ
            </button>
          </div>
          {completed > 0 && <p className="chip">🏆 ختمات سابقة: {toArabicNumber(completed)}</p>}
          <p className="muted small" style={{ marginBottom: 0 }}>
            قال ﷺ: «اقرؤوا القرآن فإنه يأتي يوم القيامة شفيعًا لأصحابه» (مسلم).
          </p>
        </section>
      </div>
    );
  }

  const today = describe(portions[focusIndex]);
  const visible = showAll ? portions.map((p, i) => i) : portions.map((p, i) => i).filter((i) => Math.abs(i - focusIndex) <= 3);

  return (
    <div className="container page">
      <PageHeader />

      <div className="khatma-layout">
        <section className="card khatma-today">
          {finished ? (
            <div className="center">
              <div className="khatma-done-icon">🎉</div>
              <h2>مبارك! أتممت الختمة</h2>
              <p className="muted">تقبّل الله منك، واجعل القرآن ربيع قلبك. يُستحب الدعاء عند ختم القرآن.</p>
              <button type="button" className="btn btn-primary" onClick={() => setPlan(null)}>
                ابدأ ختمة جديدة
              </button>
            </div>
          ) : (
            <>
              <span className="chip chip-accent">وِرد اليوم {toArabicNumber(focusIndex + 1)} من {toArabicNumber(portions.length)}</span>
              <h2 className="khatma-surahs">{today.surahs}</h2>
              <p className="khatma-pages">
                {today.pages} • {today.juz} • {toArabicNumber(today.count)} صفحة
              </p>
              <div className="row" style={{ justifyContent: "center" }}>
                <Link to={`/quran/${today.surah}`} className="btn btn-outline">
                  📖 افتح المصحف
                </Link>
                <button type="button" className="btn btn-primary" onClick={() => toggle(focusIndex)}>
                  ✓ أتممت ورد اليوم
                </button>
              </div>
            </>
          )}
        </section>

        <aside className="card khatma-stats">
          <div className="khatma-ring" style={{ "--p": percent }}>
            <span>{toArabicNumber(percent)}٪</span>
          </div>
          <ul>
            <li>
              <span>الصفحات المقروءة</span>
              <strong>
                {toArabicNumber(pagesDone)} / ٦٠٤
              </strong>
            </li>
            <li>
              <span>الأيام المنجزة</span>
              <strong>
                {toArabicNumber(doneSet.size)} / {toArabicNumber(portions.length)}
              </strong>
            </li>
            <li>
              <span>ختمات سابقة</span>
              <strong>{toArabicNumber(completed)}</strong>
            </li>
          </ul>
          {behind > 0 && !finished && <p className="alert small">⏰ متأخر {toArabicNumber(behind)} {behind === 1 ? "يوم" : "أيام"} عن الخطة — لا بأس، عوّضها بهدوء.</p>}
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => {
              if (window.confirm("هل تريد إلغاء الختمة الحالية والبدء من جديد؟")) setPlan(null);
            }}
          >
            🔄 تغيير الخطة
          </button>
        </aside>
      </div>

      <h2 className="section-title">جدول الختمة</h2>
      <ol className="khatma-list">
        {visible.map((i) => {
          const d = describe(portions[i]);
          const done = doneSet.has(i);
          return (
            <li key={i} className={`khatma-day ${done ? "done" : ""} ${i === focusIndex && !finished ? "current" : ""}`}>
              <button type="button" className="khatma-check" onClick={() => toggle(i)} aria-label={done ? "إلغاء الإنجاز" : "تم"}>
                {done ? "✓" : toArabicNumber(i + 1)}
              </button>
              <div>
                <strong>{d.surahs}</strong>
                <small>
                  {d.pages} • {d.juz}
                </small>
              </div>
            </li>
          );
        })}
      </ol>
      {portions.length > 7 && (
        <div className="center" style={{ marginTop: 10 }}>
          <button type="button" className="btn btn-sm btn-outline" onClick={() => setShowAll((v) => !v)}>
            {showAll ? "عرض أيام قليلة" : `عرض كل الأيام (${toArabicNumber(portions.length)})`}
          </button>
        </div>
      )}
    </div>
  );
};

export default Khatma;

import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/layout/Layout";
import { useToast } from "../../context/ToastContext";
import { AYAH_COUNTS, ayahFromIndex, ayahIndex, juzRange, SURAH_NAMES, TOTAL_AYAHS } from "../../data/mushafPages";
import { toArabicNumber } from "../../utils/quran";
import { todayKey, useLocalStorage } from "../../utils/storage";
import "./Khatma.css";

// ختمة مرنة: تسجّل ما قرأته كل يوم (جزء، أجزاء، سورة، سور، أو آيات) بلا عدد ثابت
const TARGETS = [
  { days: 0, label: "بدون مدة" },
  { days: 7, label: "أسبوع" },
  { days: 10, label: "10 أيام" },
  { days: 15, label: "15 يومًا" },
  { days: 30, label: "شهر" },
  { days: 60, label: "شهران" },
];

const TYPES = [
  { id: "juz", label: "جزء" },
  { id: "juzs", label: "أجزاء" },
  { id: "surah", label: "سورة" },
  { id: "surahs", label: "سور" },
  { id: "ayat", label: "آيات" },
];

const JUZ_AYAHS = TOTAL_AYAHS / 30;
const dayDiff = (from, to = todayKey()) => Math.round((new Date(to) - new Date(from)) / 86400000);
const fmtDay = (d) => new Date(d).toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" });
const juzAmount = (ayahs) => {
  const j = ayahs / JUZ_AYAHS;
  return j >= 0.95 ? `${toArabicNumber(Math.round(j * 10) / 10)} جزء` : `${toArabicNumber(ayahs)} آية`;
};

// وصف مقروء لنطاق من الآيات
const describeRange = (start, end) => {
  const [s1, a1] = ayahFromIndex(start);
  const [s2, a2] = ayahFromIndex(end);
  const whole1 = a1 === 1;
  const whole2 = a2 === AYAH_COUNTS[s2 - 1];
  if (s1 === s2) return whole1 && whole2 ? `سورة ${SURAH_NAMES[s1 - 1]}` : `سورة ${SURAH_NAMES[s1 - 1]} (${toArabicNumber(a1)}–${toArabicNumber(a2)})`;
  return `من ${SURAH_NAMES[s1 - 1]}${whole1 ? "" : ` ${toArabicNumber(a1)}`} إلى ${SURAH_NAMES[s2 - 1]}${whole2 ? "" : ` ${toArabicNumber(a2)}`}`;
};

const newKhatma = (days) => ({ start: todayKey(), days, entries: [] });

const Khatma = () => {
  const [khatma, setKhatma] = useLocalStorage("khatmaV2", null);
  const [completed, setCompleted] = useLocalStorage("khatmaCount", 0);
  const [customDays, setCustomDays] = useState(20);
  const toast = useToast();

  // نموذج التسجيل
  const [type, setType] = useState("juz");
  const [juzA, setJuzA] = useState(1);
  const [juzB, setJuzB] = useState(2);
  const [surA, setSurA] = useState(1);
  const [surB, setSurB] = useState(2);
  const [ayA, setAyA] = useState(1);
  const [ayB, setAyB] = useState(7);
  const [date, setDate] = useState(todayKey());
  const [showAllLog, setShowAllLog] = useState(false);

  // الآيات المقروءة (بدون تكرار)
  const covered = useMemo(() => {
    const arr = new Uint8Array(TOTAL_AYAHS);
    (khatma?.entries || []).forEach((e) => arr.fill(1, e.start, e.end + 1));
    return arr;
  }, [khatma]);
  const readCount = useMemo(() => covered.reduce((s, x) => s + x, 0), [covered]);
  const percent = (readCount / TOTAL_AYAHS) * 100;
  const finished = khatma && readCount >= TOTAL_AYAHS;

  const juzProgress = useMemo(
    () =>
      Array.from({ length: 30 }, (_, i) => {
        const [a, b] = juzRange(i + 1);
        let n = 0;
        for (let k = a; k <= b; k++) n += covered[k];
        return n / (b - a + 1);
      }),
    [covered]
  );

  // أول موضع لم يُقرأ بعد (للمتابعة)
  const nextIndex = useMemo(() => covered.findIndex((x) => !x), [covered]);
  const nextJuz = nextIndex === -1 ? null : juzProgress.findIndex((p) => p < 1) + 1;

  const today = todayKey();
  const todayAyahs = (khatma?.entries || []).filter((e) => e.date === today).reduce((s, e) => s + e.end - e.start + 1, 0);
  const elapsed = khatma ? dayDiff(khatma.start) : 0;
  const daysLeft = khatma?.days ? Math.max(1, khatma.days - elapsed) : null;
  const neededToday = daysLeft ? Math.max(0, (TOTAL_AYAHS - readCount + todayAyahs) / daysLeft - todayAyahs) : null;

  const rangeFromForm = () => {
    if (type === "juz") return juzRange(Number(juzA));
    if (type === "juzs") {
      const a = Math.min(juzA, juzB);
      const b = Math.max(juzA, juzB);
      return [juzRange(Number(a))[0], juzRange(Number(b))[1]];
    }
    if (type === "surah") return [ayahIndex(Number(surA), 1), ayahIndex(Number(surA), AYAH_COUNTS[surA - 1])];
    if (type === "surahs") {
      const a = Math.min(surA, surB);
      const b = Math.max(surA, surB);
      return [ayahIndex(Number(a), 1), ayahIndex(Number(b), AYAH_COUNTS[b - 1])];
    }
    const max = AYAH_COUNTS[surA - 1];
    const a = Math.min(Math.max(1, Number(ayA) || 1), max);
    const b = Math.min(Math.max(a, Number(ayB) || a), max);
    return [ayahIndex(Number(surA), a), ayahIndex(Number(surA), b)];
  };

  const addEntry = (start, end, label) => {
    const wasDone = readCount >= TOTAL_AYAHS;
    const entry = { id: Date.now(), date, start, end, label: label || describeRange(start, end) };
    const entries = [...khatma.entries, entry];
    setKhatma({ ...khatma, entries });
    // حساب الإنجاز بعد الإضافة
    const arr = covered.slice();
    arr.fill(1, start, end + 1);
    const total = arr.reduce((s, x) => s + x, 0);
    if (!wasDone && total >= TOTAL_AYAHS) {
      setCompleted((c) => c + 1);
      toast("🎉 مبارك! أتممت ختم القرآن الكريم، تقبّل الله منك");
    } else toast(`✓ سُجّل: ${entry.label}`);
  };

  const submit = (e) => {
    e.preventDefault();
    const [start, end] = rangeFromForm();
    const label =
      type === "juz"
        ? `الجزء ${toArabicNumber(juzA)}`
        : type === "juzs"
        ? `الأجزاء ${toArabicNumber(Math.min(juzA, juzB))}–${toArabicNumber(Math.max(juzA, juzB))}`
        : undefined;
    addEntry(start, end, label);
  };

  const removeEntry = (id) => setKhatma({ ...khatma, entries: khatma.entries.filter((e) => e.id !== id) });

  const surahOptions = SURAH_NAMES.map((n, i) => (
    <option key={n} value={i + 1}>
      {toArabicNumber(i + 1)}. {n}
    </option>
  ));
  const juzOptions = Array.from({ length: 30 }, (_, i) => (
    <option key={i} value={i + 1}>
      الجزء {toArabicNumber(i + 1)}
    </option>
  ));

  if (!khatma) {
    return (
      <div className="container page">
        <PageHeader />
        <section className="card khatma-start">
          <h2 className="card-title">📖 ابدأ ختمة جديدة</h2>
          <p className="muted">
            سجّل كل يوم ما قرأته بالضبط: جزء أو أكثر، أو سورة، أو مجموعة سور، أو آيات محددة — بلا عدد ثابت. ويمكنك اختيار مدة تريد أن تختم فيها ليظهر لك الوِرد المقترح كل يوم.
          </p>
          <strong>كم تريد مدة الختمة؟</strong>
          <div className="khatma-presets">
            {TARGETS.map((t) => (
              <button
                key={t.days}
                type="button"
                className="khatma-preset"
                onClick={() => {
                  setKhatma(newKhatma(t.days));
                  toast("بدأت ختمة جديدة، بارك الله فيك");
                }}
              >
                <strong>{t.label}</strong>
                <small>{t.days ? `≈ ${juzAmount(Math.ceil(TOTAL_AYAHS / t.days))} يوميًا` : "تقرأ براحتك"}</small>
              </button>
            ))}
          </div>
          <div className="khatma-custom">
            <label htmlFor="k-days">مدة أخرى (بالأيام):</label>
            <input id="k-days" className="input" type="number" min="1" max="365" value={customDays} onChange={(e) => setCustomDays(e.target.value)} />
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setKhatma(newKhatma(Math.min(365, Math.max(1, Number(customDays) || 30))))}
            >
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

  const [nextS, nextA] = nextIndex === -1 ? [1, 1] : ayahFromIndex(nextIndex);
  const log = [...khatma.entries].sort((a, b) => (a.date === b.date ? b.id - a.id : a.date < b.date ? 1 : -1));
  const visibleLog = showAllLog ? log : log.slice(0, 8);

  return (
    <div className="container page">
      <PageHeader />

      <div className="khatma-layout">
        <section className="card khatma-today">
          {finished ? (
            <div className="center">
              <div className="khatma-done-icon">🎉</div>
              <h2>مبارك! أتممت الختمة</h2>
              <p className="muted">تقبّل الله منك، واجعل القرآن ربيع قلبك.</p>
              <button type="button" className="btn btn-primary" onClick={() => setKhatma(null)}>
                ابدأ ختمة جديدة
              </button>
            </div>
          ) : (
            <>
              <span className="chip chip-accent">
                اليوم {toArabicNumber(elapsed + 1)}
                {khatma.days ? ` من ${toArabicNumber(khatma.days)}` : ""}
              </span>
              <h2 className="khatma-surahs">
                تابع من سورة {SURAH_NAMES[nextS - 1]} {nextA > 1 ? `(الآية ${toArabicNumber(nextA)})` : ""}
              </h2>
              <p className="khatma-pages">
                قرأت اليوم: <strong>{todayAyahs ? juzAmount(todayAyahs) : "لا شيء بعد"}</strong>
                {neededToday !== null && neededToday > 0 && <> • المقترح لتختم في موعدك: {juzAmount(Math.ceil(neededToday))}</>}
                {neededToday !== null && neededToday <= 0 && todayAyahs > 0 && <> • ✅ أنجزت ورد اليوم</>}
              </p>
              <div className="row" style={{ justifyContent: "center" }}>
                <Link to={`/quran/${nextS}#ayah-${nextA}`} className="btn btn-outline">
                  📖 افتح المصحف
                </Link>
                {nextJuz > 0 && (
                  <button type="button" className="btn btn-primary" onClick={() => addEntry(...juzRange(nextJuz), `الجزء ${toArabicNumber(nextJuz)}`)}>
                    ✓ قرأت الجزء {toArabicNumber(nextJuz)}
                  </button>
                )}
              </div>
            </>
          )}
        </section>

        <aside className="card khatma-stats">
          <div className="khatma-ring" style={{ "--p": percent }}>
            <span>{toArabicNumber(percent >= 99.5 && !finished ? 99 : Math.round(percent))}٪</span>
          </div>
          <ul>
            <li>
              <span>المقروء</span>
              <strong>{juzAmount(readCount)}</strong>
            </li>
            <li>
              <span>المتبقي</span>
              <strong>{juzAmount(TOTAL_AYAHS - readCount)}</strong>
            </li>
            <li>
              <span>ختمات سابقة</span>
              <strong>{toArabicNumber(completed)}</strong>
            </li>
          </ul>
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => {
              if (window.confirm("هل تريد إلغاء الختمة الحالية والبدء من جديد؟")) setKhatma(null);
            }}
          >
            🔄 ختمة جديدة
          </button>
        </aside>
      </div>

      {!finished && (
        <form className="card khatma-form" onSubmit={submit}>
          <div className="card-title">✍️ سجّل ما قرأته</div>
          <div className="tabs" style={{ margin: 0 }}>
            {TYPES.map((t) => (
              <button key={t.id} type="button" className={`tab ${type === t.id ? "active" : ""}`} onClick={() => setType(t.id)}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="khatma-fields">
            {(type === "juz" || type === "juzs") && (
              <label>
                {type === "juzs" ? "من" : "الجزء"}
                <select className="select" value={juzA} onChange={(e) => setJuzA(Number(e.target.value))}>
                  {juzOptions}
                </select>
              </label>
            )}
            {type === "juzs" && (
              <label>
                إلى
                <select className="select" value={juzB} onChange={(e) => setJuzB(Number(e.target.value))}>
                  {juzOptions}
                </select>
              </label>
            )}
            {(type === "surah" || type === "surahs" || type === "ayat") && (
              <label>
                {type === "surahs" ? "من سورة" : "السورة"}
                <select
                  className="select"
                  value={surA}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setSurA(v);
                    setAyA(1);
                    setAyB(AYAH_COUNTS[v - 1]);
                  }}
                >
                  {surahOptions}
                </select>
              </label>
            )}
            {type === "surahs" && (
              <label>
                إلى سورة
                <select className="select" value={surB} onChange={(e) => setSurB(Number(e.target.value))}>
                  {surahOptions}
                </select>
              </label>
            )}
            {type === "ayat" && (
              <>
                <label>
                  من آية
                  <input className="input" type="number" min="1" max={AYAH_COUNTS[surA - 1]} value={ayA} onChange={(e) => setAyA(e.target.value)} />
                </label>
                <label>
                  إلى آية
                  <input className="input" type="number" min="1" max={AYAH_COUNTS[surA - 1]} value={ayB} onChange={(e) => setAyB(e.target.value)} />
                </label>
              </>
            )}
            <label>
              اليوم
              <input className="input" type="date" value={date} max={today} onChange={(e) => setDate(e.target.value || today)} />
            </label>
          </div>
          <div className="row row-between">
            <small className="muted">{(() => {
              const [a, b] = rangeFromForm();
              return `${describeRange(a, b)} — ${juzAmount(b - a + 1)}`;
            })()}</small>
            <button type="submit" className="btn btn-primary">
              ➕ أضف للختمة
            </button>
          </div>
        </form>
      )}

      <section className="card">
        <div className="card-title">📊 الأجزاء</div>
        <div className="juz-grid">
          {juzProgress.map((p, j) => (
            <button
              key={j}
              type="button"
              className={`juz-cell ${p >= 1 ? "full" : ""}`}
              title={`الجزء ${j + 1}: ${Math.round(p * 100)}%`}
              onClick={() => {
                if (p >= 1 || finished) return;
                setType("juz");
                setJuzA(j + 1);
                addEntry(...juzRange(j + 1), `الجزء ${toArabicNumber(j + 1)}`);
              }}
            >
              <span className="juz-fill" style={{ height: `${p * 100}%` }} />
              <span className="juz-num">{toArabicNumber(j + 1)}</span>
            </button>
          ))}
        </div>
        <p className="muted small" style={{ marginBottom: 0 }}>
          اضغط على أي جزء لتسجيله مقروءًا كاملًا، أو استخدم النموذج بالأعلى لتسجيل سورة أو آيات.
        </p>
      </section>

      <h2 className="section-title">سجلّ القراءة</h2>
      {log.length === 0 ? (
        <p className="empty">لم تسجّل أي قراءة بعد.</p>
      ) : (
        <ol className="khatma-list">
          {visibleLog.map((e) => (
            <li key={e.id} className="khatma-day done">
              <span className="khatma-check">✓</span>
              <div style={{ flex: 1, minWidth: 0 }}>
                <strong>{e.label}</strong>
                <small>
                  {fmtDay(e.date)} • {juzAmount(e.end - e.start + 1)}
                </small>
              </div>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => removeEntry(e.id)} aria-label="حذف">
                🗑
              </button>
            </li>
          ))}
        </ol>
      )}
      {log.length > 8 && (
        <div className="center" style={{ marginTop: 10 }}>
          <button type="button" className="btn btn-sm btn-outline" onClick={() => setShowAllLog((v) => !v)}>
            {showAllLog ? "عرض أقل" : `عرض السجل كاملًا (${toArabicNumber(log.length)})`}
          </button>
        </div>
      )}
    </div>
  );
};

export default Khatma;

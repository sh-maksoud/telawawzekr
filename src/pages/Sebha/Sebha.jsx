import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { useToast } from "../../context/ToastContext";
import { todayKey, useLocalStorage } from "../../utils/storage";
import "./Sebha.css";

const DHIKR = [
  { text: "سُبْحَانَ اللَّهِ", virtue: "تملأ ما بين السماء والأرض مع الحمد لله (مسلم)" },
  { text: "الْحَمْدُ لِلَّهِ", virtue: "الحمد لله تملأ الميزان (مسلم)" },
  { text: "اللَّهُ أَكْبَرُ", virtue: "من الباقيات الصالحات" },
  { text: "لَا إِلَهَ إِلَّا اللَّهُ", virtue: "أفضل الذكر لا إله إلا الله (الترمذي)" },
  { text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", virtue: "من قالها مئة مرة حُطّت خطاياه وإن كانت مثل زبد البحر (متفق عليه)" },
  { text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ", virtue: "كلمتان خفيفتان على اللسان ثقيلتان في الميزان (متفق عليه)" },
  { text: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ", virtue: "كان النبي ﷺ يستغفر في اليوم أكثر من سبعين مرة (البخاري)" },
  { text: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", virtue: "كنز من كنوز الجنة (متفق عليه)" },
  { text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", virtue: "من صلى عليّ صلاة صلى الله عليه بها عشرًا (مسلم)" },
  {
    text: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
    virtue: "من قالها مئة مرة كانت له عدل عشر رقاب، وكُتبت له مئة حسنة (متفق عليه)",
  },
  { text: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ", virtue: "أحب الكلام إلى الله (مسلم)" },
];

// تسبيح ما بعد الصلاة: 33 + 33 + 33 ثم التهليل تمام المئة (مسلم)
const SALAH_STEPS = [
  { text: "سُبْحَانَ اللَّهِ", count: 33 },
  { text: "الْحَمْدُ لِلَّهِ", count: 33 },
  { text: "اللَّهُ أَكْبَرُ", count: 33 },
  { text: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", count: 1 },
];
const SALAH_VIRTUE = "«من سبّح الله في دبر كل صلاة ثلاثًا وثلاثين... وقال تمام المئة: لا إله إلا الله وحده لا شريك له... غُفرت خطاياه وإن كانت مثل زبد البحر» (مسلم)";

const TARGETS = [33, 100, 1000, 0];
const BEADS = 33;
const WEEK = ["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"];

// صوت نقرة خفيف بدون ملفات خارجية
let audioCtx;
const click = (high = false) => {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const o = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    o.type = "sine";
    o.frequency.value = high ? 880 : 520;
    g.gain.setValueAtTime(0.0001, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.18, audioCtx.currentTime + 0.005);
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + (high ? 0.35 : 0.07));
    o.connect(g).connect(audioCtx.destination);
    o.start();
    o.stop(audioCtx.currentTime + (high ? 0.4 : 0.08));
  } catch {
    /* المتصفح لا يدعم الصوت */
  }
};

const lastDays = (n) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return { key: todayKey(d), label: WEEK[d.getDay()] };
  });

const Sebha = () => {
  const [dhikrIndex, setDhikrIndex] = useLocalStorage("sebhaDhikr", 0);
  const [target, setTarget] = useLocalStorage("sebhaTarget", 33);
  const [count, setCount] = useLocalStorage("sebhaCount", 0);
  const [daily, setDaily] = useLocalStorage("sebhaDaily", { day: todayKey(), total: 0 });
  const [allTime, setAllTime] = useLocalStorage("sebhaAllTime", 0);
  const [history, setHistory] = useLocalStorage("sebhaHistory", {});
  const [perDhikr, setPerDhikr] = useLocalStorage("sebhaPerDhikr", { day: todayKey(), counts: {} });
  const [custom, setCustom] = useLocalStorage("sebhaCustom", []);
  const [settings, setSettings] = useLocalStorage("sebhaSettings", { sound: false, vibrate: true });
  const [mode, setMode] = useLocalStorage("sebhaMode", "free"); // free | salah
  const [salah, setSalah] = useState({ step: 0, n: 0 });
  const [pulse, setPulse] = useState(false);
  const [focus, setFocus] = useState(false);
  const [newDhikr, setNewDhikr] = useState("");
  const [confirmReset, setConfirmReset] = useState(null); // "today" | "all"
  const toast = useToast();
  const pulseTimer = useRef(null);

  const list = useMemo(() => [...DHIKR, ...custom.map((t) => ({ text: t, virtue: "ذكر أضفته بنفسك", custom: true }))], [custom]);
  const today = todayKey();
  const todayTotal = daily.day === today ? daily.total : 0;
  const todayPer = perDhikr.day === today ? perDhikr.counts : {};

  // الذكر الحالي والعدّاد حسب الوضع
  const isSalah = mode === "salah";
  const step = SALAH_STEPS[salah.step];
  const dhikr = isSalah ? { text: step.text, virtue: SALAH_VIRTUE } : list[dhikrIndex] || list[0];
  const shown = isSalah ? salah.n : count;
  const ringMax = isSalah ? step.count : target || 33;
  const ringValue = isSalah ? salah.n : target ? count % target : count % 33;
  const rounds = !isSalah && target ? Math.floor(count / target) : 0;
  const salahDone = SALAH_STEPS.slice(0, salah.step).reduce((s, x) => s + x.count, 0) + salah.n;

  const feedback = useCallback(
    (big) => {
      if (settings.vibrate && navigator.vibrate) navigator.vibrate(big ? [60, 40, 60] : 12);
      if (settings.sound) click(big);
    },
    [settings]
  );

  const record = (text) => {
    setDaily({ day: today, total: todayTotal + 1 });
    setAllTime((n) => n + 1);
    setHistory((h) => {
      const next = { ...h, [today]: (h[today] || 0) + 1 };
      const keys = Object.keys(next).sort();
      while (keys.length > 60) delete next[keys.shift()];
      return next;
    });
    setPerDhikr((p) => {
      const counts = p.day === today ? { ...p.counts } : {};
      counts[text] = (counts[text] || 0) + 1;
      return { day: today, counts };
    });
  };

  const tap = () => {
    clearTimeout(pulseTimer.current);
    setPulse(true);
    pulseTimer.current = setTimeout(() => setPulse(false), 110);
    record(dhikr.text);

    if (isSalah) {
      const n = salah.n + 1;
      if (n >= step.count) {
        feedback(true);
        if (salah.step + 1 < SALAH_STEPS.length) {
          setSalah({ step: salah.step + 1, n: 0 });
          toast(`✅ ${step.text} — انتقل إلى: ${SALAH_STEPS[salah.step + 1].text.split("،")[0]}`);
        } else {
          setSalah({ step: 0, n: 0 });
          toast("🎉 أتممت تسبيح ما بعد الصلاة (100)، تقبّل الله منك");
        }
      } else {
        setSalah({ ...salah, n });
        feedback(false);
      }
      return;
    }

    const next = count + 1;
    setCount(next);
    if (target && next % target === 0) {
      feedback(true);
      toast(`✨ أتممت ${target} — ${dhikr.text}`);
    } else feedback(false);
  };

  // العدّ بزر المسافة أو Enter
  const tapRef = useRef(tap);
  tapRef.current = tap;
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape") return setFocus(false);
      if (e.target.closest?.("input, textarea, select, button")) return;
      if (e.code === "Space" || e.key === "Enter") {
        e.preventDefault();
        tapRef.current();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const selectDhikr = (i) => {
    setMode("free");
    setDhikrIndex(i);
    setCount(0);
  };

  const addCustom = (e) => {
    e.preventDefault();
    const t = newDhikr.trim();
    if (t.length < 3) return toast("اكتب الذكر أولًا");
    if (list.some((d) => d.text === t)) return toast("هذا الذكر موجود بالفعل");
    setCustom([...custom, t]);
    setNewDhikr("");
    setMode("free");
    setDhikrIndex(list.length);
    setCount(0);
    toast("تمت إضافة الذكر ✅");
  };

  const removeCustom = (text) => {
    const idx = list.findIndex((d) => d.text === text);
    setCustom(custom.filter((t) => t !== text));
    if (idx === dhikrIndex) setDhikrIndex(0);
    else if (idx < dhikrIndex) setDhikrIndex(dhikrIndex - 1);
  };

  const resetCounter = () => {
    if (isSalah) setSalah({ step: 0, n: 0 });
    else setCount(0);
  };

  // حبات السبحة
  const filled = Math.round((ringValue / ringMax) * BEADS);
  const beads = Array.from({ length: BEADS }, (_, i) => {
    const angle = (i / BEADS) * 2 * Math.PI - Math.PI / 2;
    return { x: 130 + 112 * Math.cos(angle), y: 130 + 112 * Math.sin(angle), on: i < filled, current: i === filled - 1 };
  });

  const days = lastDays(7).map((d) => ({ ...d, total: d.key === today ? Math.max(todayTotal, history[d.key] || 0) : history[d.key] || 0 }));
  const maxDay = Math.max(1, ...days.map((d) => d.total));
  const topToday = Object.entries(todayPer)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);

  const counter = (
    <button
      type="button"
      className={`sebha-button ${pulse ? "pulse" : ""}`}
      // العدّ لحظة لمس الشاشة (أسرع وأدق من click الذي قد يضيع مع الضغط السريع على الموبايل)
      onPointerDown={(e) => {
        if (e.button !== undefined && e.button !== 0) return;
        e.preventDefault();
        tap();
      }}
      // لوحة المفاتيح (Enter / مسافة) عند التركيز على الزر
      onClick={(e) => {
        if (e.detail === 0) tap();
      }}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={`تسبيح: ${dhikr.text}`}
    >
      <svg viewBox="0 0 260 260" aria-hidden="true">
        <circle cx="130" cy="130" r="112" className="bead-string" />
        {beads.map((b, i) => (
          <circle key={i} cx={b.x} cy={b.y} r={b.current ? 9 : 7} className={`bead ${b.on ? "on" : ""} ${b.current ? "current" : ""}`} />
        ))}
      </svg>
      <span className="sebha-center">
        <span className="sebha-count">{shown}</span>
        <span className="sebha-hint">{isSalah || target ? `${ringValue} / ${ringMax}` : "بدون حد"}</span>
      </span>
    </button>
  );

  return (
    <div className="container page">
      <PageHeader />

      <div className="tabs sebha-modes">
        <button type="button" className={`tab ${!isSalah ? "active" : ""}`} onClick={() => setMode("free")}>
          📿 تسبيح حر
        </button>
        <button
          type="button"
          className={`tab ${isSalah ? "active" : ""}`}
          onClick={() => {
            setMode("salah");
            setSalah({ step: 0, n: 0 });
          }}
        >
          🕌 تسبيح بعد الصلاة (33 × 3)
        </button>
      </div>

      <div className="sebha-layout">
        <div className="card sebha-card">
          {isSalah && (
            <div className="salah-steps">
              {SALAH_STEPS.map((s, i) => (
                <span key={s.text} className={`salah-step ${i < salah.step ? "done" : ""} ${i === salah.step ? "now" : ""}`}>
                  {i < salah.step ? "✓ " : ""}
                  {s.text.split("،")[0]} {s.count > 1 ? `(${s.count})` : ""}
                </span>
              ))}
            </div>
          )}
          <p className="sebha-dhikr">{dhikr.text}</p>
          <p className="muted small center" style={{ margin: 0 }}>
            {dhikr.virtue}
          </p>

          {counter}

          <p className="muted small center" style={{ margin: 0 }}>
            اضغط على السبحة، أو زر المسافة في الكيبورد
            {isSalah && ` • المجموع ${salahDone} / 100`}
          </p>

          <div className="row" style={{ justifyContent: "center" }}>
            {rounds > 0 && <span className="chip">🔁 {rounds} دورة مكتملة</span>}
            <button type="button" className="btn btn-sm btn-outline" onClick={() => setFocus(true)}>
              ⛶ وضع التركيز
            </button>
            <button type="button" className="btn btn-sm btn-danger" onClick={resetCounter}>
              🔄 تصفير العداد
            </button>
          </div>

          <div className="sebha-toggles">
            <label>
              <input type="checkbox" checked={settings.vibrate} onChange={(e) => setSettings({ ...settings, vibrate: e.target.checked })} /> 📳 اهتزاز
            </label>
            <label>
              <input type="checkbox" checked={settings.sound} onChange={(e) => setSettings({ ...settings, sound: e.target.checked })} /> 🔔 صوت عند العدّ
            </label>
          </div>
        </div>

        <div className="stack">
          {!isSalah && (
            <div className="card">
              <div className="card-title">🎯 الهدف</div>
              <div className="tabs" style={{ margin: 0 }}>
                {TARGETS.map((t) => (
                  <button key={t} type="button" className={`tab ${target === t ? "active" : ""}`} onClick={() => setTarget(t)}>
                    {t ? t : "مفتوح"}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="card">
            <div className="card-title">📿 اختر الذكر</div>
            <div className="dhikr-list">
              {list.map((d, i) => (
                <div key={d.text} className="dhikr-row">
                  <button type="button" className={`side-item ${!isSalah && i === dhikrIndex ? "active" : ""}`} onClick={() => selectDhikr(i)}>
                    <span>{d.text}</span>
                    {todayPer[d.text] > 0 && <span className="dhikr-today">{todayPer[d.text]}</span>}
                  </button>
                  {d.custom && (
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => removeCustom(d.text)} aria-label="حذف الذكر">
                      ✕
                    </button>
                  )}
                </div>
              ))}
            </div>
            <form className="add-dhikr" onSubmit={addCustom}>
              <input className="input" value={newDhikr} onChange={(e) => setNewDhikr(e.target.value)} placeholder="أضف ذكرًا خاصًا بك..." maxLength={160} />
              <button type="submit" className="btn btn-primary btn-sm">
                ➕ إضافة
              </button>
            </form>
          </div>

          <div className="card">
            <div className="card-title">📊 تسبيحاتك</div>
            <div className="stats">
              <div>
                <strong>{todayTotal}</strong>
                <small>تسبيحة اليوم</small>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirmReset("today")}>
                  🔄 تصفير
                </button>
              </div>
              <div>
                <strong>{allTime}</strong>
                <small>المجموع الكلي</small>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirmReset("all")}>
                  🔄 تصفير
                </button>
              </div>
            </div>
            {confirmReset && (
              <div className="alert reset-confirm">
                <span>{confirmReset === "today" ? "تصفير تسبيحات اليوم؟" : "تصفير المجموع الكلي وكل السجل؟"}</span>
                <span className="row" style={{ gap: 6 }}>
                  <button
                    type="button"
                    className="btn btn-sm btn-danger"
                    onClick={() => {
                      setDaily({ day: today, total: 0 });
                      setPerDhikr({ day: today, counts: {} });
                      setHistory((h) => ({ ...h, [today]: 0 }));
                      if (confirmReset === "all") {
                        setAllTime(0);
                        setHistory({});
                      }
                      setConfirmReset(null);
                      toast("تم التصفير ✅");
                    }}
                  >
                    نعم، صفّر
                  </button>
                  <button type="button" className="btn btn-sm btn-outline" onClick={() => setConfirmReset(null)}>
                    إلغاء
                  </button>
                </span>
              </div>
            )}

            <div className="week-chart" aria-label="تسبيحات آخر 7 أيام">
              {days.map((d) => (
                <div key={d.key} className={`week-bar ${d.key === today ? "today" : ""}`} title={`${d.label}: ${d.total}`}>
                  <span className="week-val">{d.total || ""}</span>
                  <span className="week-fill" style={{ height: `${(d.total / maxDay) * 100}%` }} />
                  <span className="week-label">{d.label}</span>
                </div>
              ))}
            </div>

            {topToday.length > 0 && (
              <ul className="top-today">
                {topToday.map(([t, n]) => (
                  <li key={t}>
                    <span>{t}</span>
                    <strong>{n}</strong>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>

      {focus && (
        <div className="sebha-focus" role="dialog" aria-label="وضع التركيز">
          <button type="button" className="btn btn-sm btn-outline focus-close" onClick={() => setFocus(false)}>
            ✕ خروج
          </button>
          <p className="sebha-dhikr">{dhikr.text}</p>
          {counter}
          <p className="muted small">اضغط على السبحة للعدّ</p>
        </div>
      )}
    </div>
  );
};

export default Sebha;

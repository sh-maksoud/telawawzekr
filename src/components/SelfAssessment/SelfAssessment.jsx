import { PageHeader } from "../layout/Layout";
import { todayKey, useLocalStorage } from "../../utils/storage";
import "./SelfAssessment.css";

// قائمة المحاسبة اليومية
const groups = [
  {
    title: "الصلوات المفروضة",
    items: [
      ["fajr", "صلاة الفجر في وقتها"],
      ["dhuhr", "صلاة الظهر في وقتها"],
      ["asr", "صلاة العصر في وقتها"],
      ["maghrib", "صلاة المغرب في وقتها"],
      ["isha", "صلاة العشاء في وقتها"],
    ],
  },
  {
    title: "النوافل",
    items: [
      ["sunan", "السنن الرواتب"],
      ["duha", "صلاة الضحى"],
      ["witr", "صلاة الوتر أو قيام الليل"],
    ],
  },
  {
    title: "الأذكار والقرآن",
    items: [
      ["morning", "أذكار الصباح"],
      ["evening", "أذكار المساء"],
      ["sleep", "أذكار النوم"],
      ["quran", "قراءة ورد من القرآن"],
      ["istighfar", "الاستغفار (100 مرة)"],
      ["salawat", "الصلاة على النبي ﷺ"],
    ],
  },
  {
    title: "الأخلاق والمعاملات",
    items: [
      ["parents", "بر الوالدين وصلة الرحم"],
      ["sadaqa", "صدقة ولو بالقليل"],
      ["tongue", "حفظ اللسان من الغيبة والكذب"],
      ["help", "مساعدة شخص أو كلمة طيبة"],
    ],
  },
];

const ALL = groups.flatMap((g) => g.items.map(([k]) => k));

const lastDays = (n) =>
  Array.from({ length: n }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (n - 1 - i));
    return d;
  });

const SelfAssessment = () => {
  const [history, setHistory] = useLocalStorage("selfAssessment", {});
  const day = todayKey();
  const today = history[day] || {};
  const done = ALL.filter((k) => today[k]).length;
  const percent = Math.round((done / ALL.length) * 100);

  const toggle = (key) => {
    setHistory((h) => {
      const next = { ...h, [day]: { ...(h[day] || {}), [key]: !(h[day] || {})[key] } };
      // الاحتفاظ بآخر 60 يومًا فقط
      const keys = Object.keys(next).sort();
      while (keys.length > 60) delete next[keys.shift()];
      return next;
    });
  };

  const message =
    percent === 100 ? "ما شاء الله! يوم كامل من الطاعات 🌟" : percent >= 70 ? "أحسنت، استمر 💪" : percent >= 40 ? "بداية طيبة، أكمل ما تبقى 🌱" : "لم يفت الأوان، ابدأ الآن 🤲";

  return (
    <div className="container container-narrow page">
      <PageHeader />

      <div className="card assess-summary">
        <div className="score-ring" style={{ "--p": percent }}>
          <span>{percent}%</span>
        </div>
        <div>
          <strong>{message}</strong>
          <p className="muted small" style={{ margin: 0 }}>
            أنجزت {done} من {ALL.length} • {new Date().toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" })}
          </p>
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: 16 }}>
        {groups.map((g) => (
          <div key={g.title} className="card">
            <div className="card-title">{g.title}</div>
            {g.items.map(([key, label]) => (
              <label key={key} className={`check-row ${today[key] ? "checked" : ""}`}>
                <input type="checkbox" checked={Boolean(today[key])} onChange={() => toggle(key)} />
                <span>{label}</span>
              </label>
            ))}
          </div>
        ))}
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <div className="card-title">📊 آخر 7 أيام</div>
        <div className="week-chart">
          {lastDays(7).map((d) => {
            const k = todayKey(d);
            const v = Math.round((ALL.filter((x) => (history[k] || {})[x]).length / ALL.length) * 100);
            return (
              <div key={k} className="bar-col" title={`${v}%`}>
                <div className="bar-track">
                  <div className="bar" style={{ height: `${v}%` }} />
                </div>
                <small>{d.toLocaleDateString("ar-EG", { weekday: "short" })}</small>
                <small className="muted">{v}%</small>
              </div>
            );
          })}
        </div>
      </div>
      <p className="muted small center" style={{ marginTop: 12 }}>
        تُحفظ بياناتك على جهازك فقط، ولا يطّلع عليها أحد.
      </p>
    </div>
  );
};

export default SelfAssessment;

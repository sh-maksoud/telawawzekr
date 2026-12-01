import { useEffect, useRef, useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { useRadio } from "../../context/RadioContext";
import { useCopy, useShare, useToast } from "../../context/ToastContext";
import { fetchHisnCategory } from "../../utils/hisn";
import { useLocalStorage } from "../../utils/storage";
import "./Occasions.css";
import { scrollToEl } from "../../utils/scroll";

// أذكار وأدعية المناسبات مرتبة في مجموعات، والنصوص والتسجيلات من كتاب حصن المسلم
const GROUPS = [
  {
    id: "travel",
    title: "السفر والركوب",
    icon: "✈️",
    items: [
      [95, "دعاء الركوب"],
      [96, "دعاء السفر"],
      [101, "دعاء المقيم للمسافر"],
      [100, "دعاء المسافر للمقيم"],
      [102, "التكبير والتسبيح في السفر"],
      [97, "دعاء دخول البلدة"],
      [104, "إذا نزل منزلًا"],
      [105, "ذكر الرجوع من السفر"],
    ],
  },
  {
    id: "weather",
    title: "المطر والطقس",
    icon: "🌧️",
    items: [
      [64, "إذا نزل المطر"],
      [65, "بعد نزول المطر"],
      [63, "أدعية الاستسقاء"],
      [66, "أدعية الاستصحاء"],
      [61, "دعاء الريح"],
      [62, "دعاء الرعد"],
      [67, "دعاء رؤية الهلال"],
    ],
  },
  {
    id: "distress",
    title: "الهم والكرب",
    icon: "🤲",
    items: [
      [34, "دعاء الهم والحزن"],
      [35, "دعاء الكرب"],
      [43, "من استصعب عليه أمر"],
      [41, "دعاء قضاء الدين"],
      [53, "من أصيب بمصيبة"],
      [46, "إذا وقع ما لا يرضاه"],
      [37, "من خاف ظلم السلطان"],
      [126, "عند الفزع"],
    ],
  },
  {
    id: "family",
    title: "الزواج والمولود",
    icon: "💍",
    items: [
      [79, "الدعاء للمتزوج"],
      [80, "دعاء المتزوج"],
      [47, "تهنئة المولود"],
      [48, "ما يُعوَّذ به الأولاد"],
    ],
  },
  {
    id: "health",
    title: "المرض والعزاء",
    icon: "🩺",
    items: [
      [49, "الدعاء للمريض"],
      [124, "من أحس وجعًا في جسده"],
      [125, "من خشي أن يصيب بعينه"],
      [83, "من رأى مبتلى"],
      [57, "دعاء التعزية"],
      [60, "دعاء زيارة القبور"],
    ],
  },
  {
    id: "food",
    title: "الطعام والضيافة",
    icon: "🍽️",
    items: [
      [69, "قبل الطعام"],
      [70, "بعد الطعام"],
      [71, "دعاء الضيف لصاحب الطعام"],
      [73, "إذا أفطر عند أهل بيت"],
      [68, "عند إفطار الصائم"],
      [76, "عند رؤية باكورة الثمر"],
    ],
  },
  {
    id: "daily",
    title: "البيت واليوم",
    icon: "🏠",
    items: [
      [10, "الخروج من المنزل"],
      [11, "دخول المنزل"],
      [12, "الذهاب إلى المسجد"],
      [13, "دخول المسجد"],
      [14, "الخروج من المسجد"],
      [98, "دخول السوق"],
      [3, "لبس الثوب الجديد"],
    ],
  },
  {
    id: "manners",
    title: "المعاملات والأخلاق",
    icon: "🤝",
    items: [
      [77, "العطاس"],
      [82, "دعاء الغضب"],
      [85, "كفارة المجلس"],
      [87, "لمن صنع إليك معروفًا"],
      [93, "لمن قال بارك الله فيك"],
      [89, "لمن قال إني أحبك في الله"],
      [122, "عند التعجب والأمر السار"],
    ],
  },
];

const Occasions = () => {
  const [groupId, setGroupId] = useLocalStorage("occasionsGroup", GROUPS[0].id);
  const group = GROUPS.find((g) => g.id === groupId) || GROUPS[0];
  const [catId, setCatId] = useState(group.items[0][0]);
  const [items, setItems] = useState(null);
  const [error, setError] = useState(false);
  const [playing, setPlaying] = useState(null);
  const [retry, setRetry] = useState(0);
  const audioRef = useRef(null);
  const radio = useRadio();
  const copy = useCopy();
  const share = useShare();
  const toast = useToast();

  const current = group.items.find(([id]) => id === catId) || group.items[0];

  useEffect(() => {
    let cancelled = false;
    setItems(null);
    setError(false);
    audioRef.current?.pause();
    setPlaying(null);
    fetchHisnCategory(current[0])
      .then((list) => !cancelled && setItems(list))
      .catch(() => !cancelled && setError(true));
    return () => {
      cancelled = true;
    };
  }, [current[0], retry]); // eslint-disable-line react-hooks/exhaustive-deps

  const chooseGroup = (g) => {
    setGroupId(g.id);
    setCatId(g.items[0][0]);
  };

  const play = (i) => {
    const a = audioRef.current;
    const z = items?.[i];
    if (!a || !z?.audio) return;
    if (playing === i) {
      a.pause();
      setPlaying(null);
      return;
    }
    if (radio?.station) radio.stop();
    a.src = z.audio;
    a.play()
      .then(() => setPlaying(i))
      .catch(() => toast("تعذر تشغيل الصوت، تحقق من الاتصال"));
  };

  return (
    <div className="container page">
      <PageHeader />

      <div className="occ-groups" role="tablist" aria-label="المجموعات">
        {GROUPS.map((g) => (
          <button
            key={g.id}
            type="button"
            role="tab"
            aria-selected={g.id === group.id}
            className={`occ-group ${g.id === group.id ? "active" : ""}`}
            onClick={() => chooseGroup(g)}
          >
            <span className="occ-group-icon">{g.icon}</span>
            <span className="occ-group-title">{g.title}</span>
          </button>
        ))}
      </div>

      <div className="split occ-split">
        <nav className="side-list occ-list" aria-label={group.title}>
          {group.items.map(([id, title], i) => (
            <button
              key={id}
              type="button"
              className={`side-item ${id === current[0] ? "active" : ""}`}
              onClick={() => {
                setCatId(id);
                if (window.innerWidth < 760) setTimeout(() => scrollToEl("occ-content"), 50);
              }}
            >
              <span className="hisn-num">{i + 1}</span>
              {title}
            </button>
          ))}
        </nav>

      <section className="stack" id="occ-content">
        <h2 className="card-title" style={{ fontSize: "1.25rem" }}>
          {group.icon} {current[1]}
        </h2>
        {!items && !error && <div className="spinner" />}
        {error && (
          <div className="alert">
            تعذر تحميل الأدعية الآن، تحقق من الاتصال.{" "}
            <button type="button" className="btn btn-sm btn-primary" onClick={() => setRetry((r) => r + 1)}>
              🔄 إعادة المحاولة
            </button>
          </div>
        )}
        {items?.map((d, i) => (
          <article key={i} className={`card dua-card ${playing === i ? "playing" : ""}`}>
            <p className="zekr-text">{d.text}</p>
            <div className="row row-between">
              <span>{d.count > 1 && <span className="chip">🔁 {d.count} مرات</span>}</span>
              <span className="row" style={{ gap: 4 }}>
                {d.audio && (
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => play(i)}>
                    {playing === i ? "⏸ إيقاف" : "🔊 استماع"}
                  </button>
                )}
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => copy(d.text)}>
                  📋 نسخ
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => share(d.text)}>
                  📤 مشاركة
                </button>
              </span>
            </div>
          </article>
        ))}
        <audio ref={audioRef} onEnded={() => setPlaying(null)} preload="none" hidden />
      </section>
      </div>

      <p className="muted small center" style={{ marginTop: 20 }}>
        النصوص والتسجيلات من كتاب حصن المسلم (hisnmuslim.com)، ولباقي المواقف افتح صفحة «حصن المسلم».
      </p>
    </div>
  );
};

export default Occasions;

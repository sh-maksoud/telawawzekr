import { useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { useRadio } from "../../context/RadioContext";
import "./HaramainLive.css";

// البث المباشر الرسمي من الهيئة السعودية (قناة القرآن الكريم وقناة السنة النبوية)
// نشغّل فيديو البث الرسمي، ومعه رابط "البث الحالي للقناة" كمصدر بديل إذا تغيّر رقم الفيديو
const STREAMS = [
  {
    id: "makkah",
    title: "المسجد الحرام — مكة المكرمة",
    short: "مكة المكرمة",
    icon: "🕋",
    channel: "UCos52azQNBgW63_9uDJoPDA",
    video: "IsJTAdC3-Jw",
    source: "قناة القرآن الكريم السعودية",
  },
  {
    id: "madinah",
    title: "المسجد النبوي — المدينة المنورة",
    short: "المدينة المنورة",
    icon: "🕌",
    channel: "UCROKYPep-UuODNwyipe6JMw",
    video: "10aUPlTW8wQ",
    source: "قناة السنة النبوية",
  },
];

const HaramainLive = () => {
  const [current, setCurrent] = useState(STREAMS[0]);
  const [useVideoId, setUseVideoId] = useState(true);
  const [started, setStarted] = useState(false);
  const radio = useRadio();

  const src = useVideoId
    ? `https://www.youtube.com/embed/${current.video}`
    : `https://www.youtube.com/embed/live_stream?channel=${current.channel}`;

  const choose = (s) => {
    if (radio?.station) radio.stop();
    setCurrent(s);
    setUseVideoId(true);
    setStarted(true);
  };

  return (
    <div className="container page">
      <PageHeader />

      <div className="live-switch" role="tablist" aria-label="اختر البث">
        {STREAMS.map((s) => (
          <button
            key={s.id}
            type="button"
            role="tab"
            aria-selected={current.id === s.id}
            className={`live-tab ${current.id === s.id ? "active" : ""}`}
            onClick={() => choose(s)}
          >
            <span className="live-tab-icon">{s.icon}</span>
            <span>
              <strong>{s.short}</strong>
              <small>{s.source}</small>
            </span>
          </button>
        ))}
      </div>

      <section className="card live-card">
        <div className="live-head">
          <span className="live-badge">مباشر</span>
          <h2>{current.title}</h2>
        </div>
        <div className="video-wrap live-video">
          <iframe
            key={current.id + useVideoId + started}
            src={`${src}${src.includes("?") ? "&" : "?"}rel=0&modestbranding=1&playsinline=1${started ? "&autoplay=1" : ""}`}
            title={current.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
          />
        </div>
        <div className="live-foot">
          <p className="muted small" style={{ margin: 0 }}>
            إذا ظهرت رسالة أن البث غير متاح، اضغط «مصدر بديل».
          </p>
          <div className="row">
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setUseVideoId((v) => !v)}>
              🔄 مصدر بديل
            </button>
            <a className="btn btn-ghost btn-sm" href={`https://www.youtube.com/watch?v=${current.video}`} target="_blank" rel="noreferrer">
              فتح في يوتيوب ↗
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};

export default HaramainLive;

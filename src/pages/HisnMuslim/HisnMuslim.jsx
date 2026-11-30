import { useEffect, useMemo, useRef, useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { hisnData } from "../../data/hisn";
import { useRadio } from "../../context/RadioContext";
import { useCopy, useShare, useToast } from "../../context/ToastContext";
import { fetchHisnCategory, fetchHisnIndex } from "../../utils/hisn";
import { stripTashkeel } from "../../utils/quran";
import "./HisnMuslim.css";
import { scrollToEl } from "../../utils/scroll";

// نسخة محلية تُستخدم عند انقطاع الإنترنت
const offline = hisnData.map((c, i) => ({ id: `local-${i}`, title: c.category, items: c.items.map((x) => ({ text: x.text, source: x.source, count: 1 })) }));

const HisnMuslim = () => {
  const [index, setIndex] = useState(null);
  const [activeId, setActiveId] = useState(null);
  const [items, setItems] = useState(null);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState("");
  const [playing, setPlaying] = useState(null);
  const contentRef = useRef(null);
  const audioRef = useRef(null);
  const radio = useRadio();
  const copy = useCopy();
  const share = useShare();
  const toast = useToast();

  useEffect(() => {
    fetchHisnIndex()
      .then((list) => {
        setIndex(list);
        setActiveId(list[0].id);
      })
      .catch(() => {
        setIndex(offline);
        setActiveId(offline[0].id);
      });
  }, []);

  useEffect(() => {
    if (activeId === null || !index) return;
    audioRef.current?.pause();
    setPlaying(null);
    const local = offline.find((c) => c.id === activeId);
    if (local) {
      setItems(local.items);
      return;
    }
    setLoading(true);
    fetchHisnCategory(activeId)
      .then(setItems)
      .catch(() => setItems([]))
      .finally(() => setLoading(false));
  }, [activeId, index]);

  const filtered = useMemo(() => {
    if (!index) return [];
    const q = stripTashkeel(query.trim());
    return q ? index.filter((c) => stripTashkeel(c.title).includes(q)) : index;
  }, [index, query]);

  const active = index?.find((c) => c.id === activeId);

  // عند اختيار موقف: القفز مباشرة لمكان الأدعية
  const select = (id) => {
    setActiveId(id);
    setTimeout(() => scrollToEl(contentRef.current), 80);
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
      {!index && <div className="spinner" />}
      {index && (
        <div className="split">
          <div className="hisn-side">
            <div className="search-box" style={{ marginBottom: 8 }}>
              <input className="input" placeholder={`ابحث في ${index.length} موقفًا...`} value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
            <nav className="side-list hisn-list" aria-label="مواقف الأدعية">
              {filtered.map((c, i) => (
                <button key={c.id} type="button" className={`side-item ${c.id === activeId ? "active" : ""}`} onClick={() => select(c.id)}>
                  <span className="hisn-num">{i + 1}</span> {c.title}
                </button>
              ))}
              {filtered.length === 0 && <p className="empty small">لا توجد نتائج</p>}
            </nav>
          </div>

          <section className="stack" ref={contentRef} style={{ scrollMarginTop: 80 }}>
            <h2 className="card-title" style={{ fontSize: "1.3rem" }}>
              🛡️ {active?.title}
            </h2>
            {loading && <div className="spinner" />}
            {!loading && items?.length === 0 && <div className="alert alert-danger">تعذر تحميل الأدعية، تحقق من الاتصال.</div>}
            {!loading &&
              items?.map((d, i) => (
                <article key={i} className={`card dua-card ${playing === i ? "playing" : ""}`}>
                  <p className="zekr-text">{d.text}</p>
                  <div className="row row-between">
                    <span className="row" style={{ gap: 6 }}>
                      {d.count > 1 && <span className="chip">🔁 {d.count} مرات</span>}
                      {d.source && <span className="chip chip-accent">📚 {d.source}</span>}
                    </span>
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
      )}
      <p className="muted small center" style={{ marginTop: 20 }}>
        النصوص والتسجيلات من كتاب حصن المسلم للشيخ سعيد بن وهف القحطاني (hisnmuslim.com).
      </p>
    </div>
  );
};

export default HisnMuslim;

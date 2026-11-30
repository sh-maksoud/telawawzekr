import { useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/layout/Layout";
import { QURAN_DUAS } from "../../data/quranDuas";
import { DUA_AYAHS, DUA_SURAH_NAMES } from "../../data/quranDuasText";
import { useRadio } from "../../context/RadioContext";
import { useCopy, useShare } from "../../context/ToastContext";
import { stripTashkeel, toArabicNumber } from "../../utils/quran";
import "./Supplications.css";


const norm = (w) => stripTashkeel(w).replace(/ء/g, "").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/۞/g, "").trim();

// اقتطاع موضع الدعاء من نص الآية
const trimDua = (text, from, to) => {
  const all = text.split(" ");
  const idx = all.map((w, i) => (norm(w) ? i : -1)).filter((i) => i !== -1); // نتجاهل علامات الوقف في المطابقة فقط
  const n = idx.map((i) => norm(all[i]));
  const findSeq = (phrase, startAt = 0) => {
    const p = phrase.split(" ");
    for (let i = startAt; i <= n.length - p.length; i++) if (p.every((x, k) => n[i + k] === x)) return i;
    return -1;
  };
  let start = 0;
  if (from) start = Math.max(0, findSeq(from));
  else {
    const i = n.findIndex((w) => ["رب", "ربنا", "اللهم"].includes(w));
    start = i === -1 ? 0 : i;
  }
  let endWord = n.length - 1;
  if (to) {
    const j = findSeq(to, start);
    if (j !== -1) endWord = j + to.split(" ").length - 1;
  }
  return all.slice(idx[start], idx[endWord] + 1).join(" ").replace(/^۞\s*/, "");
};

// تجهيز الأدعية من النص المحفوظ داخل الموقع (بدون انتظار الإنترنت)
const buildAll = () =>
  QURAN_DUAS.map((d) => {
    const [s, r] = d.ref.split(":");
    const [a, b] = r.split("-").map(Number);
    const nums = Array.from({ length: (b || a) - a + 1 }, (_, i) => a + i);
    const parts = nums.map((k, i) => {
      const [g, full] = DUA_AYAHS[`${s}:${k}`];
      return { n: k, g, full, dua: i === 0 ? trimDua(full, d.from, d.to) : full };
    });
    return { ...d, surah: DUA_SURAH_NAMES[s], surahNumber: Number(s), parts };
  });

const Supplications = () => {
  const duas = useMemo(buildAll, []);
  const [query, setQuery] = useState("");
  const [showFull, setShowFull] = useState({});
  const [playing, setPlaying] = useState(null);
  const audioRef = useRef(null);
  const queueRef = useRef([]);
  const radio = useRadio();
  const copy = useCopy();
  const share = useShare();

  const list = useMemo(() => {
    if (!duas) return [];
    const q = norm(query.trim());
    if (!q) return duas;
    return duas.filter((d) => norm(d.parts.map((p) => p.dua).join(" ") + " " + d.theme + " " + d.who + " " + d.surah).includes(q));
  }, [duas, query]);

  const playNext = () => {
    const a = audioRef.current;
    const g = queueRef.current.shift();
    if (!a || !g) {
      setPlaying(null);
      return;
    }
    a.src = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${g}.mp3`;
    a.play().catch(() => setPlaying(null));
  };

  const play = (d) => {
    if (playing === d.ref) {
      audioRef.current?.pause();
      setPlaying(null);
      return;
    }
    if (radio?.station) radio.stop();
    queueRef.current = d.parts.map((p) => p.g);
    setPlaying(d.ref);
    playNext();
  };

  const textOf = (d) => d.parts.map((p) => p.dua).join(" ۝ ");

  return (
    <div className="container page">
      <PageHeader />

      <div className="search-box" style={{ marginBottom: 16 }}>
        <input className="input" placeholder="ابحث في الأدعية: مغفرة، ذرية، رزق، موسى..." value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      {duas && (
        <p className="muted small">
          {toArabicNumber(list.length)} دعاءً من القرآن الكريم مرتبة حسب ترتيب المصحف • النص من المصحف بالرسم العثماني • اضغط «استماع» لسماع الآية بصوت العفاسي
        </p>
      )}
      <audio ref={audioRef} onEnded={playNext} preload="none" hidden />

      <div className="grid grid-2">
        {list.map((d) => (
          <article key={d.ref} className={`card dua-quran ${playing === d.ref ? "playing" : ""}`}>
            <div className="row row-between">
              <span className="chip">{d.theme}</span>
              <span className="muted small">🤲 {d.who}</span>
            </div>
            <p className="quran-text dua-text">﴿ {textOf(d)} ﴾</p>
            {showFull[d.ref] && (
              <p className="dua-full">
                <strong>الآية كاملة: </strong>
                {d.parts.map((p) => `${p.full} (${toArabicNumber(p.n)})`).join(" ")}
              </p>
            )}
            <div className="row row-between">
              <Link to={`/quran/${d.surahNumber}#ayah-${d.parts[0].n}`} className="chip chip-accent">
                📖 سورة {d.surah}: {toArabicNumber(d.ref.split(":")[1])}
              </Link>
              <span className="row" style={{ gap: 2 }}>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => play(d)}>
                  {playing === d.ref ? "⏸ إيقاف" : "🔊 استماع"}
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => setShowFull((s) => ({ ...s, [d.ref]: !s[d.ref] }))}>
                  📄 {showFull[d.ref] ? "إخفاء" : "الآية كاملة"}
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => copy(`﴿${textOf(d)}﴾ [${d.surah}: ${d.ref.split(":")[1]}]`)}>
                  📋 نسخ
                </button>
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => share(`﴿${textOf(d)}﴾\n[سورة ${d.surah}: ${d.ref.split(":")[1]}]`)}>
                  📤 مشاركة
                </button>
              </span>
            </div>
          </article>
        ))}
      </div>
      {duas && list.length === 0 && <p className="empty">لا توجد نتائج</p>}
    </div>
  );
};

export default Supplications;

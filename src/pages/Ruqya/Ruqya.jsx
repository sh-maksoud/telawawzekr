import { useEffect, useRef, useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { useRadio } from "../../context/RadioContext";
import { useCopy } from "../../context/ToastContext";
import { splitBasmala, toArabicNumber } from "../../utils/quran";
import { readStore, writeStore } from "../../utils/storage";
import "./Ruqya.css";
import { AYAH_COUNTS } from "../../data/mushafPages";

// الرقية الشرعية كاملة: آيات الرقية المشهورة (النص من المصحف بالرسم العثماني)
const QURAN_PARTS = [
  { title: "سورة الفاتحة", s: 1, from: 1, to: 7 },
  { title: "أول سورة البقرة", s: 2, from: 1, to: 5 },
  { title: "آية السحر (البقرة 102)", s: 2, from: 102, to: 102 },
  { title: "البقرة 163-164", s: 2, from: 163, to: 164 },
  { title: "آية الكرسي وما بعدها", s: 2, from: 255, to: 257 },
  { title: "خواتيم سورة البقرة", s: 2, from: 284, to: 286 },
  { title: "آل عمران 18-19", s: 3, from: 18, to: 19 },
  { title: "الأعراف 54-56", s: 7, from: 54, to: 56 },
  { title: "إبطال السحر (الأعراف 117-122)", s: 7, from: 117, to: 122 },
  { title: "يونس 81-82", s: 10, from: 81, to: 82 },
  { title: "طه 69", s: 20, from: 69, to: 69 },
  { title: "خواتيم سورة المؤمنون", s: 23, from: 115, to: 118 },
  { title: "أول سورة الصافات", s: 37, from: 1, to: 10 },
  { title: "الأحقاف 29-32", s: 46, from: 29, to: 32 },
  { title: "الرحمن 33-36", s: 55, from: 33, to: 36 },
  { title: "خواتيم سورة الحشر", s: 59, from: 21, to: 24 },
  { title: "أول سورة الجن", s: 72, from: 1, to: 9 },
  { title: "سورة الكافرون", s: 109, from: 1, to: 6 },
  { title: "سورة الإخلاص (ثلاث مرات)", s: 112, from: 1, to: 4, repeat: 3 },
  { title: "سورة الفلق (ثلاث مرات)", s: 113, from: 1, to: 5, repeat: 3 },
  { title: "سورة الناس (ثلاث مرات)", s: 114, from: 1, to: 6, repeat: 3 },
];

const SUNNAH_RUQYA = [
  {
    text: "بِسْمِ اللَّهِ أَرْقِيكَ، مِنْ كُلِّ شَيْءٍ يُؤْذِيكَ، مِنْ شَرِّ كُلِّ نَفْسٍ أَوْ عَيْنِ حَاسِدٍ، اللَّهُ يَشْفِيكَ، بِسْمِ اللَّهِ أَرْقِيكَ.",
    source: "رقية جبريل للنبي ﷺ - مسلم",
  },
  {
    text: "بِسْمِ اللَّهِ يُبْرِيكَ، وَمِنْ كُلِّ دَاءٍ يَشْفِيكَ، وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ، وَشَرِّ كُلِّ ذِي عَيْنٍ.",
    source: "مسلم",
  },
  {
    text: "اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَأْسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا.",
    source: "متفق عليه",
  },
  {
    text: "امْسَحِ الْبَأْسَ رَبَّ النَّاسِ، بِيَدِكَ الشِّفَاءُ، لَا كَاشِفَ لَهُ إِلَّا أَنْتَ.",
    source: "البخاري",
  },
  {
    text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّةِ، مِنْ كُلِّ شَيْطَانٍ وَهَامَّةٍ، وَمِنْ كُلِّ عَيْنٍ لَامَّةٍ.",
    source: "كان النبي ﷺ يعوّذ بها الحسن والحسين - البخاري",
  },
  {
    text: "يضع يده على موضع الألم ويقول: بِسْمِ اللَّهِ (ثلاثًا)، ثم يقول سبع مرات: أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ.",
    source: "مسلم",
  },
  {
    text: "أَسْأَلُ اللَّهَ الْعَظِيمَ، رَبَّ الْعَرْشِ الْعَظِيمِ، أَنْ يَشْفِيَكَ. (سبع مرات)",
    source: "أبو داود والترمذي",
  },
  {
    text: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ. (ثلاث مرات مساءً، ولمن نزل منزلًا)",
    source: "مسلم",
  },
  {
    text: "إذا رأى المسلم ما يعجبه من نفسه أو ماله أو أخيه فليدعُ بالبركة، فيقول: «اللَّهُمَّ بَارِكْ عَلَيْهِ»، أو «مَا شَاءَ اللَّهُ، تَبَارَكَ اللَّهُ».",
    source: "الوقاية من العين - مالك وابن ماجه",
  },
];

const RUQYA_STREAM = { name: "إذاعة الرقية الشرعية", url: "https://qurango.net/radio/roqiah" };
const CACHE = "ruqyaFull:v2";

// رقم الآية في المصحف كله (لتشغيل صوتها)
const globalAyah = (surah, n) => AYAH_COUNTS.slice(0, surah - 1).reduce((x, y) => x + y, 0) + n;

// جلب سورة كاملة من مصدرين (jsDelivr ثم alquran.cloud) مع إعادة المحاولة
const fetchSurah = async (s) => {
  const sources = [
    async () => {
      const j = await fetch(`https://cdn.jsdelivr.net/npm/quran-json@3.1.2/dist/chapters/${s}.json`).then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      });
      return j.verses.map((v) => ({ n: v.id, text: v.text }));
    },
    async () => {
      const j = await fetch(`https://api.alquran.cloud/v1/surah/${s}/quran-uthmani`).then((r) => {
        if (!r.ok) throw new Error(r.status);
        return r.json();
      });
      return j.data.ayahs.map((a) => ({ n: a.numberInSurah, text: a.text }));
    },
  ];
  for (let attempt = 0; attempt < 2; attempt++) {
    for (const src of sources) {
      try {
        const list = await src();
        if (list?.length) return list;
      } catch {
        /* نجرب المصدر التالي */
      }
    }
    await new Promise((r) => setTimeout(r, 800));
  }
  throw new Error(`surah ${s}`);
};

// تحميل أجزاء الرقية: كل سورة مرة واحدة، بالتتابع حتى لا يرفض الخادم الطلبات الكثيرة
const fetchParts = async (onProgress) => {
  const cached = readStore(CACHE, null);
  if (cached?.length === QURAN_PARTS.length && cached.every(Boolean)) return cached;
  const surahs = [...new Set(QURAN_PARTS.map((p) => p.s))];
  const bySurah = {};
  let failed = false;
  for (let i = 0; i < surahs.length; i += 3) {
    await Promise.all(
      surahs.slice(i, i + 3).map((s) =>
        fetchSurah(s)
          .then((list) => {
            bySurah[s] = list;
          })
          .catch(() => {
            failed = true;
          })
      )
    );
    onProgress?.(Math.min(100, Math.round(((i + 3) / surahs.length) * 100)));
  }
  const res = QURAN_PARTS.map((p) =>
    bySurah[p.s]
      ? bySurah[p.s]
          .filter((a) => a.n >= p.from && a.n <= p.to)
          .map((a) => ({ n: a.n, g: globalAyah(p.s, a.n), text: splitBasmala(p.s, a.n, a.text) }))
      : null
  );
  if (!failed) writeStore(CACHE, res);
  return res;
};

const Ruqya = () => {
  const [parts, setParts] = useState(null);
  const [error, setError] = useState(false);
  const [current, setCurrent] = useState(-1); // رقم المقطع الجاري تشغيله
  const radio = useRadio();
  const copy = useCopy();
  const playing = radio?.station?.url === RUQYA_STREAM.url;
  const audioRef = useRef(null);
  const queueRef = useRef([]);

  const [progress, setProgress] = useState(0);
  const load = () => {
    setError(false);
    fetchParts(setProgress)
      .then((res) => {
        setParts(res);
        if (res.some((p) => !p)) setError(true);
      })
      .catch(() => setError(true));
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const a = audioRef.current;
    return () => a?.pause();
  }, []);

  const playNext = () => {
    const a = audioRef.current;
    const item = queueRef.current.shift();
    if (!a || !item) {
      setCurrent(-1);
      return;
    }
    setCurrent(item.part);
    a.src = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${item.g}.mp3`;
    a.play().catch(() => setCurrent(-1));
  };

  const buildQueue = (fromPart = 0, onlyOne = false) => {
    const q = [];
    // الصوت يعمل حتى لو لم يُحمَّل النص، لأن أرقام الآيات معروفة
    QURAN_PARTS.forEach((p, i) => {
      if (i < fromPart || (onlyOne && i !== fromPart)) return;
      const times = p.repeat || 1;
      for (let t = 0; t < times; t++) for (let n = p.from; n <= p.to; n++) q.push({ part: i, g: globalAyah(p.s, n) });
    });
    return q;
  };

  const start = (fromPart = 0, onlyOne = false) => {
    if (radio?.station) radio.stop();
    queueRef.current = buildQueue(fromPart, onlyOne);
    playNext();
  };

  const stop = () => {
    audioRef.current?.pause();
    queueRef.current = [];
    setCurrent(-1);
  };

  const total = QURAN_PARTS.length;

  return (
    <div className="container container-narrow page">
      <PageHeader />

      <div className="card ruqya-listen">
        <div style={{ flex: 1 }}>
          <strong>🎧 استمع للرقية الشرعية كاملة</strong>
          <p className="muted small" style={{ margin: 0 }}>
            {toArabicNumber(total)} مقطعًا من القرآن بصوت الشيخ مشاري العفاسي، والمعوذات ثلاثًا
          </p>
          {current >= 0 && (
            <>
              <div className="progress" style={{ marginTop: 8 }}>
                <span style={{ width: `${((current + 1) / total) * 100}%` }} />
              </div>
              <p className="small" style={{ margin: "4px 0 0" }}>
                يُتلى الآن: <strong>{QURAN_PARTS[current].title}</strong>
              </p>
            </>
          )}
        </div>
        <button type="button" className={`btn ${current >= 0 ? "btn-danger" : "btn-primary"}`} onClick={() => (current >= 0 ? stop() : start(0))}>
          {current >= 0 ? "⏹ إيقاف" : "▶ تشغيل الرقية"}
        </button>
      </div>
      <audio ref={audioRef} onEnded={playNext} preload="none" hidden />

      <div className="card ruqya-listen" style={{ borderInlineStartColor: "var(--primary)" }}>
        <div>
          <strong>📻 إذاعة الرقية الشرعية</strong>
          <p className="muted small" style={{ margin: 0 }}>
            بث متواصل على مدار الساعة
          </p>
        </div>
        <button
          type="button"
          className={`btn ${playing ? "btn-danger" : "btn-outline"}`}
          onClick={() => {
            stop();
            radio.play(RUQYA_STREAM);
          }}
        >
          {playing ? "⏹ إيقاف" : "▶ تشغيل الإذاعة"}
        </button>
      </div>

      <div className="alert alert-info" style={{ marginBottom: 16 }}>
        💡 يقرأ المسلم الرقية على نفسه أو على غيره مع اليقين بأن الشفاء من الله وحده، ويُستحب النفث (النفخ مع قليل من الريق) بعد القراءة، ويمكن القراءة في ماء
        وشربه، ويُستعان بالمحافظة على الصلاة وأذكار الصباح والمساء.
      </div>

      <nav className="ruqya-index" aria-label="فهرس الرقية">
        {QURAN_PARTS.map((p, i) => (
          <a key={p.title} href={`#ruqya-${i}`} className={`chip ${current === i ? "chip-accent" : ""}`}>
            {toArabicNumber(i + 1)}. {p.title}
          </a>
        ))}
      </nav>

      <h2 className="section-title">آيات الرقية من القرآن الكريم</h2>
      {error && (
        <div className="alert">
          {parts ? "تعذر تحميل نص بعض الأجزاء (الاستماع يعمل)." : "تعذر تحميل نص الآيات الآن، والاستماع يعمل بشكل طبيعي."}{" "}
          <button type="button" className="btn btn-sm btn-primary" onClick={load}>
            🔄 إعادة المحاولة
          </button>
        </div>
      )}
      {!error && !parts && (
        <div className="center">
          <div className="spinner" />
          <small className="muted">جارٍ تحميل الآيات {progress ? `${toArabicNumber(progress)}٪` : ""}</small>
        </div>
      )}
      {parts && (
        <div className="stack">
          {QURAN_PARTS.map((p, i) => (
            <article key={p.title} id={`ruqya-${i}`} className={`card ruqya-part ${current === i ? "playing" : ""}`}>
              <div className="row row-between">
                <div className="card-title" style={{ margin: 0 }}>
                  📖 {toArabicNumber(i + 1)}. {p.title}
                </div>
                <span className="row" style={{ gap: 2 }}>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => (current === i ? stop() : start(i, true))}>
                    {current === i ? "⏸ إيقاف" : "🔊 استماع"}
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => parts[i] && copy(parts[i].map((a) => a.text).join(" "))}>
                    📋 نسخ
                  </button>
                </span>
              </div>
              <p className="quran-text" style={{ margin: "10px 0 0" }}>
                {p.s !== 1 && p.s !== 9 && p.from === 1 ? <span className="ruqya-basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ </span> : null}
                {!parts[i] && <span className="muted small">تعذر تحميل نص هذا الجزء — يمكنك الاستماع إليه.</span>}
                {parts[i]?.map((a) => (
                  <span key={a.n}>
                    {a.text} <span className="ayah-num">{toArabicNumber(a.n)}</span>{" "}
                  </span>
                ))}
              </p>
            </article>
          ))}
        </div>
      )}

      <h2 className="section-title">الرقية من السنة النبوية</h2>
      <div className="stack">
        {SUNNAH_RUQYA.map((d) => (
          <article key={d.text} className="card dua-card">
            <p className="zekr-text">{d.text}</p>
            <div className="row row-between">
              <span className="chip chip-accent">📚 {d.source}</span>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => copy(d.text)}>
                📋 نسخ
              </button>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};

export default Ruqya;

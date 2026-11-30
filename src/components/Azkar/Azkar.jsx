import { useEffect, useMemo, useRef, useState } from "react";
import { PageHeader } from "../layout/Layout";
import { azkarCategories } from "../../data/azkar";
import { useRadio } from "../../context/RadioContext";
import { useCopy, useShare, useToast } from "../../context/ToastContext";
import { readStore, todayKey, writeStore } from "../../utils/storage";
import { fetchHisnCategory } from "../../utils/hisn";
import { stripTashkeel } from "../../utils/quran";
import "./Azkar.css";

// بصمة نصية لمطابقة الذكر مع تسجيله الصوتي (أذكار المساء المشتركة مع الصباح)
const signature = (t) =>
  stripTashkeel(t)
    .replace(/ـ/g, "")
    .replace(/ماوات/g, "موات")
    .replace(/\([^)]*\)|\[[^\]]*\]/g, " ")
    .replace(/[^\u0621-\u064A\s]/g, " ")
    .replace(/^\s*(اعوذ بالله من الشيطان الرجيم|بسم الله الرحمن الرحيم)\s*/, "")
    .replace(/^\s*(اعوذ بالله من الشيطان الرجيم|بسم الله الرحمن الرحيم)\s*/, "")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 10);

const attachAudio = (items, hisnItems) =>
  items.map((z) => {
    const sig = signature(z.text);
    let best = null;
    let bestScore = 0;
    hisnItems.forEach((h) => {
      if (/اصبح/.test(stripTashkeel(h.text))) return;
      const hs = signature(h.text);
      const len = Math.min(sig.length, hs.length);
      if (len < 2 || !sig.slice(0, len).every((w, i) => w === hs[i])) return;
      const score = len * 10 + (h.count === z.count ? 1 : 0);
      if (score > bestScore) {
        bestScore = score;
        best = h;
      }
    });
    return best ? { ...z, audio: best.audio } : z;
  });

// اختيار القسم المناسب للوقت تلقائيًا
const defaultCategory = () => {
  const h = new Date().getHours();
  if (h >= 3 && h < 12) return "morning";
  if (h >= 15 && h < 21) return "evening";
  if (h >= 21 || h < 3) return "sleep";
  return "after-prayer";
};

const Azkar = () => {
  const [catId, setCatId] = useState(() => new URLSearchParams(window.location.search).get("c") || defaultCategory());
  const category = azkarCategories.find((c) => c.id === catId) || azkarCategories[0];
  const [remote, setRemote] = useState({}); // نصوص حصن المسلم مع الصوت لكل قسم
  const items = remote[category.id] || category.items;
  const storeKey = `azkar:${todayKey()}:${category.id}${remote[category.id] && category.hisn ? ":h" : ""}`;
  const [saved, setSaved] = useState(() => ({ key: storeKey, counts: readStore(storeKey, {}) }));
  const counts = saved.key === storeKey ? saved.counts : readStore(storeKey, {});
  const [playing, setPlaying] = useState(null);
  const audioRef = useRef(null);
  const radio = useRadio();
  const copy = useCopy();
  const share = useShare();
  const toast = useToast();

  // تحميل الأذكار الصوتية من حصن المسلم (مع بقاء النصوص المحلية عند انقطاع الإنترنت)
  useEffect(() => {
    if ((!category.hisn && !category.audioFrom) || remote[category.id]) return;
    let cancelled = false;
    if (category.audioFrom) {
      fetchHisnCategory(category.audioFrom)
        .then((hisnItems) => !cancelled && setRemote((r) => ({ ...r, [category.id]: attachAudio(category.items, hisnItems) })))
        .catch(() => {});
      return () => {
        cancelled = true;
      };
    }
    Promise.all(category.hisn.map(fetchHisnCategory))
      .then((lists) => {
        if (cancelled) return;
        const merged = [...lists.flat(), ...(category.extra || [])];
        setRemote((r) => ({ ...r, [category.id]: merged }));
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [category, remote]);

  useEffect(() => {
    audioRef.current?.pause();
    setPlaying(null);
  }, [catId]);

  const setCounts = (updater) => {
    const next = typeof updater === "function" ? updater(counts) : updater;
    writeStore(storeKey, next);
    setSaved({ key: storeKey, counts: next });
  };

  const total = items.reduce((s, z) => s + z.count, 0);
  const done = items.reduce((s, z, i) => s + Math.min(counts[i] || 0, z.count), 0);
  const percent = total ? Math.round((done / total) * 100) : 0;
  const finishedAll = useMemo(() => items.every((z, i) => (counts[i] || 0) >= z.count), [items, counts]);

  const increase = (i) => {
    const target = items[i].count;
    const current = counts[i] || 0;
    if (current >= target) return;
    const next = current + 1;
    setCounts((c) => ({ ...c, [i]: next }));
    if (navigator.vibrate) navigator.vibrate(next === target ? [40, 40, 40] : 15);
    if (next === target) {
      setTimeout(() => document.getElementById(`zekr-${i + 1}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 250);
    }
  };

  // تشغيل الذكر صوتيًا، ومع "استماع للكل" ينتقل تلقائيًا للذكر التالي
  const playItem = (i, continuous = false) => {
    const a = audioRef.current;
    const z = items[i];
    if (!a || !z?.audio) return;
    if (radio?.station) radio.stop();
    a.dataset.continuous = continuous ? "1" : "";
    fullRef.current?.pause();
    a.src = z.audio;
    a.play()
      .then(() => setPlaying(i))
      .catch(() => toast("تعذر تشغيل الصوت، تحقق من الاتصال"));
    document.getElementById(`zekr-${i}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const stopAudio = () => {
    audioRef.current?.pause();
    setPlaying(null);
  };

  const onEnded = () => {
    const a = audioRef.current;
    if (a?.dataset.continuous && playing !== null) {
      const next = items.findIndex((z, idx) => idx > playing && z.audio);
      if (next !== -1) return playItem(next, true);
    }
    setPlaying(null);
  };

  useEffect(() => {
    if (finishedAll && done > 0) toast(`🎉 أتممت ${category.title}، تقبّل الله منك`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishedAll]);

  const hasAudio = items.some((z) => z.audio);
  const [fullIdx, setFullIdx] = useState(0);
  const fullRef = useRef(null);
  const full = category.full?.[fullIdx] || category.full?.[0];
  const playFull = () => {
    stopAudio();
    if (radio?.station) radio.stop();
    document.getElementById("azkar-full")?.scrollIntoView({ behavior: "smooth", block: "center" });
    fullRef.current?.play().catch(() => toast("تعذر تشغيل التسجيل، تحقق من الاتصال"));
  };
  const streamActive = radio?.station?.url === category.stream;

  return (
    <div className="container container-narrow page">
      <PageHeader />

      <div className="tabs">
        {azkarCategories.map((c) => (
          <button key={c.id} type="button" className={`tab ${c.id === category.id ? "active" : ""}`} onClick={() => setCatId(c.id)}>
            {c.icon} {c.title}
          </button>
        ))}
      </div>

      <div className="card azkar-summary">
        <div className="row row-between">
          <div>
            <h2 className="azkar-cat-title">
              {category.icon} {category.title}
            </h2>
            <p className="muted small" style={{ margin: 0 }}>
              {category.hint}
            </p>
          </div>
          <div className="row" style={{ gap: 6 }}>
            {hasAudio &&
              (playing !== null ? (
                <button type="button" className="btn btn-sm btn-danger" onClick={stopAudio}>
                  ⏹ إيقاف الاستماع
                </button>
              ) : (
                <button type="button" className="btn btn-sm btn-primary" onClick={() => playItem(items.findIndex((z) => z.audio), true)}>
                  🎧 استماع للأذكار
                </button>
              ))}
            {category.stream && (
              <button
                type="button"
                className={`btn btn-sm ${streamActive ? "btn-danger" : hasAudio ? "btn-outline" : "btn-primary"}`}
                onClick={() => {
                  stopAudio();
                  radio.play({ name: `إذاعة ${category.title}`, url: category.stream });
                }}
              >
                {streamActive ? "⏹ إيقاف" : `📻 ${category.title} كاملة (بث صوتي)`}
              </button>
            )}
            <button type="button" className="btn btn-sm btn-outline" onClick={() => setCounts({})}>
              🔄 البدء من جديد
            </button>
          </div>
        </div>
        <div className="progress" style={{ marginTop: 12 }}>
          <span style={{ width: `${percent}%` }} />
        </div>
        <p className="small muted" style={{ margin: "6px 0 0" }}>
          الإنجاز: {percent}% ({done} من {total})
        </p>
      </div>

      {category.full && (
        <div id="azkar-full" className="card azkar-full">
          <div className="row row-between" style={{ gap: 8 }}>
            <strong>🎧 {category.title} كاملة (تسجيل صوتي)</strong>
            <div className="tabs" style={{ margin: 0 }}>
              {category.full.map((f, i) => (
                <button key={f.url} type="button" className={`tab ${i === fullIdx ? "active" : ""}`} onClick={() => setFullIdx(i)}>
                  {f.name}
                </button>
              ))}
            </div>
          </div>
          <audio
            key={full.url}
            ref={fullRef}
            className="azkar-full-audio"
            src={full.url}
            controls
            preload="none"
            onPlay={() => {
              stopAudio();
              if (radio?.station) radio.stop();
            }}
          />
        </div>
      )}

      <audio ref={audioRef} onEnded={onEnded} preload="none" hidden />

      <ol className="azkar-list">
        {items.map((z, i) => {
          const c = counts[i] || 0;
          const complete = c >= z.count;
          return (
            <li key={`${category.id}-${i}`} id={`zekr-${i}`} className={`zekr-card ${complete ? "complete" : ""} ${playing === i ? "playing" : ""}`}>
              <p className="zekr-text">{z.text}</p>
              <div className="zekr-footer">
                <div className="row" style={{ gap: 4 }}>
                  {z.audio && (
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => (playing === i ? stopAudio() : playItem(i))}>
                      {playing === i ? "⏸ إيقاف" : "🔊 استماع"}
                    </button>
                  )}
                  {!z.audio && category.full && (
                    <button type="button" className="btn btn-sm btn-ghost" onClick={playFull} title="هذا الذكر موجود في التسجيل الكامل">
                      🎧 استماع (التسجيل الكامل)
                    </button>
                  )}
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => copy(z.text)}>
                    📋 نسخ
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => share(z.text)}>
                    📤 مشاركة
                  </button>
                </div>
                <div className="row" style={{ gap: 8 }}>
                  <span className="muted small">التكرار: {z.count}</span>
                  <button
                    type="button"
                    className={`counter-btn ${complete ? "done" : ""}`}
                    onClick={() => increase(i)}
                    aria-label={complete ? "تم" : `اضغط للعد، المتبقي ${z.count - c}`}
                  >
                    {complete ? "✓" : z.count - c}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ol>
      <p className="muted small center" style={{ marginTop: 16 }}>
        التسجيلات الصوتية لكل ذكر من كتاب حصن المسلم (hisnmuslim.com)، والتسجيلات الكاملة من أرشيف الإنترنت.
      </p>
    </div>
  );
};

export default Azkar;

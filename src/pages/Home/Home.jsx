import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import ReminderMessages from "./ReminderMessages/ReminderMessages";
import { sections } from "../../data/routes";
import { ahadith, wisdoms, challenges } from "../../data/daily";
import { dayNumber, readStore, todayKey, useLocalStorage } from "../../utils/storage";
import { fetchTimings, formatDuration, getNextPrayer, getSavedLocation, locationLabel, PRAYERS, to12h } from "../../utils/prayer";
import { formatGregorian, formatHijri } from "../../utils/hijri";
import { splitBasmala, toArabicNumber } from "../../utils/quran";
import { useDocumentTitle } from "../../components/layout/Layout";
import { useRadio } from "../../context/RadioContext";
import { useCopy, useShare, useToast } from "../../context/ToastContext";
import "./Home.css";

// توقيع يُضاف للنصوص المشاركة
const SIGN = `\n\n— من موقع تلاوة وذكر ${typeof window !== "undefined" ? window.location.origin : ""}`;

const QUICK = [
  { path: "/quran", icon: "📖", label: "المصحف" },
  { path: "/azkar", icon: "🌅", label: "الأذكار" },
  { path: "/prayer-times", icon: "🕌", label: "المواقيت" },
  { path: "/qibla-direction", icon: "🧭", label: "القبلة" },
  { path: "/sebha", icon: "📿", label: "السبحة" },
  { path: "/radio", icon: "📻", label: "الإذاعة" },
  { path: "/hisn-muslim", icon: "🛡️", label: "حصن المسلم" },
  { path: "/hijri-calendar", icon: "📅", label: "التقويم" },
];

const greeting = () => {
  const h = new Date().getHours();
  if (h < 5) return "ليلة مباركة";
  if (h < 12) return "صباح الخير والبركة";
  if (h < 17) return "طاب يومك بذكر الله";
  return "مساء الخير والطمأنينة";
};

// يتحدث تلقائيًا عند بداية يوم جديد دون الحاجة لتحديث الصفحة
const useToday = () => {
  const [day, setDay] = useState(dayNumber());
  useEffect(() => {
    const t = setInterval(() => setDay(dayNumber()), 30000);
    return () => clearInterval(t);
  }, []);
  return day;
};

// فصل نص الحديث عن مصدره لعرضه بشكل أوضح
const splitHadith = (text) => {
  const m = text.match(/^(.*?)\((.*)\)\s*[–-]\s*(.*?)\.?$/);
  if (!m) return { body: text, source: "" };
  return { body: m[2], source: m[3] };
};

const NextPrayerCard = () => {
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [, tick] = useState(0);
  const loc = getSavedLocation();

  useEffect(() => {
    fetchTimings(loc)
      .then(setData)
      .catch(() => setError(true));
    const t = setInterval(() => tick((n) => n + 1), 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (error)
    return (
      <div className="prayer-widget">
        <p>تعذر تحميل مواقيت الصلاة، تأكد من اتصالك بالإنترنت.</p>
        <Link to="/prayer-times" className="btn btn-sm hero-btn">
          صفحة المواقيت
        </Link>
      </div>
    );

  if (!data)
    return (
      <div className="prayer-widget">
        <div className="spinner" />
      </div>
    );

  const next = getNextPrayer(data.timings, data.timezone);
  return (
    <div className="prayer-widget">
      <div className="row row-between">
        <span className="widget-chip">📍 {locationLabel(loc)}</span>
        <Link to="/prayer-times" className="widget-link">
          تغيير
        </Link>
      </div>
      <div className="next-prayer-main">
        <span>الصلاة القادمة{next.tomorrow ? " (غدًا)" : ""}</span>
        <strong>
          {next.icon} {next.name} • {to12h(next.time)}
        </strong>
        <span className="countdown">{formatDuration(next.remaining)}</span>
      </div>
      <div className="mini-times">
        {PRAYERS.map((p) => (
          <div key={p.key} className={`mini-time ${p.key === next.key ? "current" : ""}`}>
            <small>{p.name}</small>
            <b>{to12h(data.timings[p.key])}</b>
          </div>
        ))}
      </div>
    </div>
  );
};

const DailyAyah = ({ day }) => {
  const [ayah, setAyah] = useState(null);
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef(null);
  const share = useShare();
  const copy = useCopy();
  const radio = useRadio();

  useEffect(() => {
    const n = (day % 6236) + 1;
    const cacheKey = `ayah:${todayKey()}`;
    const cached = readStore(cacheKey, null);
    if (cached?.global === n) {
      setAyah(cached);
      return;
    }
    setAyah(null);
    fetch(`https://api.alquran.cloud/v1/ayah/${n}/editions/quran-uthmani,ar.muyassar`)
      .then((r) => r.json())
      .then((j) => {
        const [t, tf] = j.data;
        const a = {
          global: n,
          text: splitBasmala(t.surah.number, t.numberInSurah, t.text),
          tafsir: tf.text,
          surah: t.surah.name.replace(/^سُورَةُ\s*/, ""),
          surahNumber: t.surah.number,
          number: t.numberInSurah,
        };
        setAyah(a);
        try {
          localStorage.setItem(cacheKey, JSON.stringify(a));
        } catch {
          /* تجاهل */
        }
      })
      .catch(() => setAyah(false));
  }, [day]);

  const toggleAudio = () => {
    const a = audioRef.current;
    if (!a || !ayah) return;
    if (playing) {
      a.pause();
      setPlaying(false);
      return;
    }
    if (radio?.station) radio.stop();
    a.src = `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${ayah.global}.mp3`;
    a.play()
      .then(() => setPlaying(true))
      .catch(() => setPlaying(false));
  };

  if (ayah === false) return null;

  return (
    <article className="ayah-banner">
      <div className="ayah-banner-head">
        <span className="daily-label">📖 آية اليوم</span>
        {ayah && (
          <span className="ayah-ref">
            سورة {ayah.surah} • الآية {toArabicNumber(ayah.number)}
          </span>
        )}
      </div>
      {ayah ? (
        <>
          <p className="ayah-banner-text">﴿ {ayah.text} ﴾</p>
          <p className="ayah-banner-tafsir">
            <strong>التفسير الميسر: </strong>
            {ayah.tafsir}
          </p>
          <div className="row ayah-actions">
            <button type="button" className="btn btn-sm hero-btn" onClick={toggleAudio}>
              {playing ? "⏸ إيقاف" : "🔊 استماع"}
            </button>
            <Link to={`/quran/${ayah.surahNumber}#ayah-${ayah.number}`} className="btn btn-sm hero-btn">
              📖 في المصحف
            </Link>
            <button type="button" className="btn btn-sm hero-btn" onClick={() => copy(`﴿${ayah.text}﴾ [سورة ${ayah.surah}: ${ayah.number}]${ayah.tafsir ? `\n\n📘 التفسير الميسر:\n${ayah.tafsir}` : ""}`)}>
              📋 نسخ
            </button>
            <button type="button" className="btn btn-sm hero-btn" onClick={() => share(`﴿${ayah.text}﴾\n[سورة ${ayah.surah}: ${ayah.number}]${ayah.tafsir ? `\n\n📘 التفسير الميسر:\n${ayah.tafsir}` : ""}${SIGN}`)}>
              📤 مشاركة
            </button>
          </div>
          <audio ref={audioRef} onEnded={() => setPlaying(false)} preload="none" hidden />
        </>
      ) : (
        <div className="spinner" />
      )}
    </article>
  );
};

const Home = () => {
  useDocumentTitle();
  const day = useToday();
  const hadith = splitHadith(ahadith[day % ahadith.length].text);
  const hadithExplain = ahadith[day % ahadith.length].explanation;
  const wisdom = wisdoms[day % wisdoms.length];
  const challenge = challenges[day % challenges.length];
  const [doneDays, setDoneDays] = useLocalStorage("challengeDays", []);
  const done = doneDays.includes(todayKey());
  const toast = useToast();
  const share = useShare();
  const lastRead = readStore("lastRead", null);
  const now = new Date();

  return (
    <div className="home">
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-text">
            <p className="hero-greeting">{greeting()} 🌿</p>
            <h1>
              مرحبًا بك في <span>تلاوة وذكر</span>
            </h1>
            <p className="hero-date">
              <strong>{formatHijri(now)}</strong>
              <span>{formatGregorian(now)}</span>
            </p>
            <ReminderMessages />
            <div className="row hero-actions">
              <Link to="/quran" className="btn btn-accent">
                📖 اقرأ القرآن
              </Link>
              {lastRead ? (
                <Link to={`/quran/${lastRead.surah}#ayah-${lastRead.ayah}`} className="btn hero-btn">
                  🔖 أكمل: سورة {lastRead.name} ({toArabicNumber(lastRead.ayah)})
                </Link>
              ) : (
                <Link to="/azkar" className="btn hero-btn">
                  🌅 أذكار اليوم
                </Link>
              )}
            </div>
          </div>
          <NextPrayerCard />
        </div>
      </section>

      <div className="container">
        <nav className="quick-grid" aria-label="وصول سريع">
          {QUICK.map((q) => (
            <Link key={q.path} to={q.path} className="quick-item">
              <span className="quick-icon">{q.icon}</span>
              <span>{q.label}</span>
            </Link>
          ))}
        </nav>
      </div>

      <div className="container page" style={{ paddingTop: 8 }}>
        <div className="daily-head">
          <h2 className="section-title" style={{ margin: 0 }}>
            🌙 زادك اليوم
          </h2>
          <span className="chip">🔄 يتجدد تلقائيًا كل يوم</span>
        </div>

        <DailyAyah day={day} />

        <div className="daily-grid">
          <article className="daily-card hadith">
            <span className="daily-label">📜 حديث اليوم</span>
            <p className="daily-quote">«{hadith.body}»</p>
            {hadith.source && <span className="chip chip-accent">رواه {hadith.source}</span>}
            <p className="daily-note">💡 {hadithExplain}</p>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => share(`📜 حديث اليوم\nقال رسول الله ﷺ: «${hadith.body}»${hadith.source ? ` (رواه ${hadith.source})` : ""}\n\n💡 ${hadithExplain}${SIGN}`)}>
              📤 مشاركة
            </button>
          </article>

          <article className="daily-card wisdom">
            <span className="daily-label">💡 حكمة اليوم</span>
            <p className="daily-quote">{wisdom}</p>
            <button type="button" className="btn btn-sm btn-ghost" onClick={() => share(`💡 حكمة اليوم\n${wisdom}${SIGN}`)}>
              📤 مشاركة
            </button>
          </article>

          <article className={`daily-card challenge ${done ? "done" : ""}`}>
            <span className="daily-label">🎯 تحدي اليوم</span>
            <p className="daily-quote">{challenge}</p>
            <button
              type="button"
              className={`btn ${done ? "btn-outline" : "btn-primary"}`}
              disabled={done}
              onClick={() => {
                setDoneDays((d) => [...d.filter((x) => x !== todayKey()).slice(-59), todayKey()]);
                toast("🎉 أحسنت! تقبّل الله منك");
              }}
            >
              {done ? "✅ أنجزت تحدي اليوم" : "☑️ أنجزت التحدي"}
            </button>
            <div className="row row-between" style={{ gap: 6 }}>
              <small className="muted">🔥 أنجزت {doneDays.length} تحديًا حتى الآن</small>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => share(`🎯 تحدي اليوم\n${challenge}\nشاركني التحدي!${SIGN}`)}>
                📤 مشاركة
              </button>
            </div>
          </article>
        </div>

        {sections.map((s) => (
          <section key={s.id}>
            <h2 className="section-title">
              {s.icon} {s.title}
            </h2>
            <div className="grid grid-3">
              {s.items.map((item) => (
                <Link key={item.path} to={item.path} className="card card-link feature-card">
                  <span className="feature-icon">{item.icon}</span>
                  <span>
                    <strong>{item.title}</strong>
                    <small>{item.desc}</small>
                  </span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};

export default Home;

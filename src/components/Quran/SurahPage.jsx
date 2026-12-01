import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import { PageHeader } from "../layout/Layout";
import { useRadio } from "../../context/RadioContext";
import { useCopy, useShare, useToast } from "../../context/ToastContext";
import { ayahAudioUrl, fetchSurahList, RECITERS, splitBasmala, toArabicNumber } from "../../utils/quran";
import { useLocalStorage } from "../../utils/storage";
import "./QuranReader.css";

// صفحة قراءة السورة: النص العثماني + الاستماع + التفسير الميسر + العلامة المرجعية
const SurahPage = () => {
  const { surahId } = useParams();
  const number = parseInt(surahId, 10);
  const location = useLocation();
  const [info, setInfo] = useState(null);
  const [ayahs, setAyahs] = useState([]);
  const [error, setError] = useState(false);
  const [reciter, setReciter] = useLocalStorage("reciter", RECITERS[0].id);
  const [fontSize, setFontSize] = useLocalStorage("quranFont", 1.6);
  const [showAllTafsir, setShowAllTafsir] = useState(false);
  const [openTafsir, setOpenTafsir] = useState(null);
  const [playing, setPlaying] = useState(null); // رقم الآية في السورة
  const [continuous, setContinuous] = useState(false);
  const [lastRead, setLastRead] = useLocalStorage("lastRead", null);
  const audioRef = useRef(null);
  const continuousRef = useRef(false);
  const radio = useRadio();
  const toast = useToast();
  const copy = useCopy();
  const share = useShare();

  const valid = Number.isInteger(number) && number >= 1 && number <= 114;

  useEffect(() => {
    if (!valid) return;
    setAyahs([]);
    setError(false);
    setPlaying(null);
    setOpenTafsir(null);
    fetchSurahList()
      .then((list) => setInfo(list[number - 1]))
      .catch(() => {});
    fetch(`https://api.alquran.cloud/v1/surah/${number}/editions/quran-uthmani,ar.muyassar`)
      .then((r) => r.json())
      .then((j) => {
        const [text, tafsir] = j.data;
        setAyahs(
          text.ayahs.map((a, i) => ({
            global: a.number,
            n: a.numberInSurah,
            text: splitBasmala(number, a.numberInSurah, a.text),
            tafsir: tafsir.ayahs[i]?.text || "",
          }))
        );
      })
      .catch(() => setError(true));
  }, [number, valid]);

  // الانتقال للآية المطلوبة في الرابط (#ayah-5)
  useEffect(() => {
    if (!ayahs.length || !location.hash) return;
    const el = document.getElementById(location.hash.slice(1));
    if (el) setTimeout(() => el.scrollIntoView({ behavior: "smooth", block: "center" }), 150);
  }, [ayahs, location.hash]);

  // إيقاف الصوت عند مغادرة الصفحة
  useEffect(() => {
    const a = audioRef.current;
    return () => {
      if (a) a.pause();
    };
  }, []);

  const stopAudio = useCallback(() => {
    continuousRef.current = false;
    setContinuous(false);
    setPlaying(null);
    if (audioRef.current) audioRef.current.pause();
  }, []);

  const playAyah = useCallback(
    (n, keepGoing = false) => {
      const ayah = ayahs.find((a) => a.n === n);
      const audio = audioRef.current;
      if (!ayah || !audio) return;
      if (radio?.station) radio.stop();
      continuousRef.current = keepGoing;
      setContinuous(keepGoing);
      setPlaying(n);
      audio.src = ayahAudioUrl(reciter, ayah.global);
      audio.play().catch(() => {
        toast("تعذر تشغيل التلاوة، تحقق من الاتصال");
        setPlaying(null);
      });
      document.getElementById(`ayah-${n}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
    },
    [ayahs, reciter, radio, toast]
  );

  const onEnded = () => {
    if (continuousRef.current && playing && playing < ayahs.length) {
      playAyah(playing + 1, true);
    } else {
      stopAudio();
    }
  };

  // الضغط على الموضع المحفوظ نفسه يلغيه، والضغط على آية أخرى ينقل العلامة إليها
  const bookmark = (n) => {
    if (lastRead?.surah === number && lastRead?.ayah === n) {
      setLastRead(null);
      toast("تم إلغاء حفظ الموضع");
      return;
    }
    setLastRead({ surah: number, name: info?.name || "", ayah: n });
    toast("🔖 تم حفظ موضع القراءة");
  };

  if (!valid)
    return (
      <div className="container page">
        <PageHeader path="/quran" title="سورة غير موجودة" desc="رقم السورة يجب أن يكون من ١ إلى ١١٤" />
        <Link to="/quran" className="btn btn-primary">
          فهرس السور
        </Link>
      </div>
    );

  const title = info ? `سورة ${info.name}` : "المصحف الشريف";

  return (
    <div className="container container-narrow page">
      <PageHeader
        path="/quran"
        title={title}
        icon="📖"
        desc={info ? `${info.type} • ${toArabicNumber(info.ayahs)} آية • ترتيبها في المصحف ${toArabicNumber(number)}` : "جاري التحميل..."}
      />

      <div className="card surah-toolbar">
        <select className="select" value={reciter} onChange={(e) => setReciter(e.target.value)} aria-label="اختيار القارئ">
          {RECITERS.map((r) => (
            <option key={r.id} value={r.id}>
              🎙️ {r.name}
            </option>
          ))}
        </select>
        {continuous || playing ? (
          <button type="button" className="btn btn-danger btn-sm" onClick={stopAudio}>
            ⏹ إيقاف التلاوة
          </button>
        ) : (
          <button type="button" className="btn btn-primary btn-sm" onClick={() => playAyah(1, true)} disabled={!ayahs.length}>
            ▶ استماع للسورة كاملة
          </button>
        )}
        <button type="button" className={`btn btn-sm ${showAllTafsir ? "btn-primary" : "btn-outline"}`} onClick={() => setShowAllTafsir((v) => !v)}>
          📘 {showAllTafsir ? "إخفاء التفسير" : "عرض التفسير"}
        </button>
        <div className="font-control" role="group" aria-label="حجم خط المصحف">
          <button type="button" onClick={() => setFontSize((f) => Math.max(1.1, +(f - 0.15).toFixed(2)))} aria-label="تصغير الخط" disabled={fontSize <= 1.1}>
            −
          </button>
          <span className="font-label">
            <span className="font-aa">أ</span>
            {Math.round((fontSize / 1.6) * 100)}٪
          </span>
          <button type="button" onClick={() => setFontSize((f) => Math.min(3, +(f + 0.15).toFixed(2)))} aria-label="تكبير الخط" disabled={fontSize >= 3}>
            +
          </button>
        </div>
      </div>

      <audio ref={audioRef} onEnded={onEnded} preload="none" hidden />

      {error && <div className="alert alert-danger">تعذر تحميل السورة. تأكد من اتصالك بالإنترنت ثم أعد تحميل الصفحة.</div>}
      {!error && ayahs.length === 0 && <div className="spinner" />}

      {ayahs.length > 0 && (
        <article className="card mushaf">
          {number !== 1 && number !== 9 && <p className="basmala">بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ</p>}
          {ayahs.map((a) => {
            const isMarked = lastRead?.surah === number && lastRead?.ayah === a.n;
            const tafsirOpen = showAllTafsir || openTafsir === a.n;
            return (
              <div key={a.n} id={`ayah-${a.n}`} className={`ayah ${playing === a.n ? "playing" : ""} ${isMarked ? "bookmarked" : ""}`}>
                <p className="quran-text ayah-text" style={{ fontSize: `${fontSize}rem` }}>
                  {a.text}
                  <span className="ayah-num">{toArabicNumber(a.n)}</span>
                </p>
                <div className="ayah-actions">
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => (playing === a.n ? stopAudio() : playAyah(a.n, false))}>
                    {playing === a.n ? <><span className="aa-ic">⏹</span><span>إيقاف</span></> : <><span className="aa-ic">🔊</span><span>استماع</span></>}
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => setOpenTafsir(openTafsir === a.n ? null : a.n)}>
                    <span className="aa-ic">📘</span><span>التفسير</span>
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => bookmark(a.n)}>
                    {isMarked ? <><span className="aa-ic">✕</span><span>إلغاء الحفظ</span></> : <><span className="aa-ic">🔖</span><span>حفظ الموضع</span></>}
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => copy(`${a.text} [${info?.name || ""}: ${a.n}]`)}>
                    <span className="aa-ic">📋</span><span>نسخ</span>
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => share(`${a.text}\n[سورة ${info?.name || ""}: ${a.n}]`)}>
                    <span className="aa-ic">📤</span><span>مشاركة</span>
                  </button>
                </div>
                {tafsirOpen && (
                  <div className="tafsir-box">
                    <strong>التفسير الميسر: </strong>
                    {a.tafsir || "التفسير غير متاح لهذه الآية."}
                  </div>
                )}
              </div>
            );
          })}
        </article>
      )}

      <nav className="surah-nav" aria-label="التنقل بين السور">
        {number > 1 ? (
          <Link to={`/quran/${number - 1}`} className="btn btn-outline">
            → السورة السابقة
          </Link>
        ) : (
          <span />
        )}
        <Link to="/quran" className="btn btn-ghost">
          فهرس السور
        </Link>
        {number < 114 ? (
          <Link to={`/quran/${number + 1}`} className="btn btn-outline">
            السورة التالية ←
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </div>
  );
};

export default SurahPage;

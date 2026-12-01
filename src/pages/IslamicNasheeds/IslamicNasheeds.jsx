import { useEffect, useRef, useState } from "react";
import { scrollToEl } from "../../utils/scroll";
import { PageHeader } from "../../components/layout/Layout";
import { useRadio } from "../../context/RadioContext";
import "./IslamicNasheeds.css";

// أناشيد مختارة بدون موسيقى (صوت فقط) من القنوات الرسمية للمنشدين، تُشغَّل داخل الموقع مباشرة
const groups = [
  {
    artist: "مشاري راشد العفاسي",
    items: [
      { id: "Xh_p7gAOrE0", title: "طلع البدر علينا", note: "النشيد الذي استُقبل به النبي ﷺ في المدينة على المشهور" },
      { id: "9gseGLnjppI", title: "يا طيبة", note: "في حب المدينة المنورة" },
      { id: "lRNHaFAZqhc", title: "هل لك سر عند الله", note: "في إخلاص العمل لله" },
      { id: "te9S-G_AkS0", title: "يا ربي أسألك التقى", note: "دعاء ومناجاة" },
      { id: "ZRhD0bdXMk4", title: "رباه", note: "مناجاة" },
      { id: "iqDpPu0OSbo", title: "أدعوك", note: "دعاء ومناجاة" },
    ],
  },
  {
    artist: "ماهر زين (بدون موسيقى)",
    items: [
      { id: "25wH52RSam8", title: "يا نبي سلام عليك", note: "في الصلاة والسلام على النبي ﷺ" },
      { id: "IxwdZLtMf7I", title: "قلبي في المدينة", note: "مع هاريس جيه، في الشوق للمدينة" },
      { id: "cuZ3HHlgOJM", title: "ما لي سواك", note: "في التوكل على الله" },
      { id: "Tr7o2I0BKAE", title: "أعمارنا أعمالنا", note: "في اغتنام العمر" },
      { id: "9eF4JZVq4M4", title: "ليتك معنا", note: "في الشوق إلى النبي ﷺ" },
      { id: "YMBJL11tEmE", title: "إن شاء الله", note: "في الأمل والتوبة" },
    ],
  },
  {
    artist: "مسعود كُرتِس (بدون موسيقى)",
    items: [
      { id: "JqocS73bSTY", title: "روحي فداك", note: "في حب النبي ﷺ" },
      { id: "qbzSZEA8nbc", title: "أتيت بذنبي", note: "في التوبة والرجوع إلى الله" },
      { id: "OKlqOW8Qc2M", title: "يا من بحالي", note: "مناجاة" },
      { id: "XFmZurWf_Ps", title: "فرحة", note: "نشيد للعيد والفرح" },
    ],
  },
  {
    artist: "حمود الخضر (بدون موسيقى)",
    items: [
      { id: "LByFT03KOwA", title: "أصير أحسن", note: "في تحسين النفس" },
      { id: "pqu-RvuUrY4", title: "اضحك", note: "في التفاؤل والابتسامة" },
    ],
  },
  {
    artist: "للأطفال (بدون إيقاع)",
    items: [{ id: "5sdp84Zab1w", title: "أسماء الله الحسنى", note: "إنشاد أسماء الله الحسنى للصغار والكبار — قناة ريحانة" }],
  },
];

const nasheeds = groups.flatMap((g) => g.items.map((n) => ({ ...n, artist: g.artist })));

// تحميل مشغل يوتيوب مرة واحدة لاستخدامه كمشغل صوتي
let ytPromise;
const loadYT = () => {
  if (window.YT?.Player) return Promise.resolve(window.YT);
  if (!ytPromise) {
    ytPromise = new Promise((resolve) => {
      const prev = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prev?.();
        resolve(window.YT);
      };
      const tag = document.createElement("script");
      tag.src = "https://www.youtube.com/iframe_api";
      document.head.appendChild(tag);
    });
  }
  return ytPromise;
};

const fmt = (t) => {
  const s = Math.max(0, Math.floor(t || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
};

const IslamicNasheeds = () => {
  const [index, setIndex] = useState(0);
  const current = nasheeds[index];
  const [state, setState] = useState("idle"); // idle | loading | playing | paused | error
  const [time, setTime] = useState({ now: 0, total: 0 });
  const [showVideo, setShowVideo] = useState(false);
  const [autoNext, setAutoNext] = useState(true);
  const playerRef = useRef(null);
  const hostRef = useRef(null);
  const autoNextRef = useRef(autoNext);
  const indexRef = useRef(index);
  const radio = useRadio();
  autoNextRef.current = autoNext;
  indexRef.current = index;

  // إنشاء المشغل مرة واحدة؛ ويُحفظ جاهزًا ليبدأ الصوت فورًا داخل نفس ضغطة المستخدم
  const readyRef = useRef(null);
  const loadedIdRef = useRef(null);
  const ensurePlayer = (id) => {
    if (readyRef.current) return readyRef.current;
    readyRef.current = loadYT().then(
      (YT) =>
        new Promise((resolve) => {
          playerRef.current = new YT.Player(hostRef.current, {
            videoId: id,
            host: "https://www.youtube-nocookie.com",
            playerVars: { rel: 0, modestbranding: 1, playsinline: 1 },
            events: {
              onReady: (e) => {
                loadedIdRef.current = id;
                playerRef.current = e.target;
                playerRef.current.ready = true;
                resolve(e.target);
              },
              onStateChange: (e) => {
                if (e.data === 1) setState("playing");
                else if (e.data === 2) setState("paused");
                else if (e.data === 3) setState("loading");
                else if (e.data === 0) {
                  setState("paused");
                  if (autoNextRef.current) {
                    const next = (indexRef.current + 1) % nasheeds.length;
                    setIndex(next);
                    startVideo(next);
                  }
                }
              },
              onError: () => setState("error"),
            },
          });
        })
    );
    return readyRef.current;
  };

  const startVideo = (i) => {
    const p = playerRef.current;
    const id = nasheeds[i].id;
    if (loadedIdRef.current !== id) {
      loadedIdRef.current = id;
      p.loadVideoById(id); // يبدأ التشغيل تلقائيًا
    } else {
      p.playVideo();
    }
  };

  const playIndex = (i) => {
    if (radio?.station) radio.stop();
    setIndex(i);
    setState("loading");
    // لو المشغل جاهز نشغّل فورًا (بدون انتظار) حتى لا يمنع المتصفح التشغيل على الجوال
    if (playerRef.current?.ready) return startVideo(i);
    return ensurePlayer(nasheeds[i].id).then(() => startVideo(i));
  };

  // لو تأخر التحميل كثيرًا نُظهر رسالة مع خيار المحاولة مرة أخرى
  useEffect(() => {
    if (state !== "loading") return undefined;
    const t = setTimeout(() => setState((st) => (st === "loading" ? "error" : st)), 15000);
    return () => clearTimeout(t);
  }, [state, index]);

  // تحديث شريط التقدم
  useEffect(() => {
    const t = setInterval(() => {
      const p = playerRef.current;
      if (p?.getCurrentTime) setTime({ now: p.getCurrentTime(), total: p.getDuration() || 0 });
    }, 500);
    return () => {
      clearInterval(t);
    };
  }, []);

  // تجهيز المشغل مسبقًا حتى يبدأ الصوت فور الضغط
  useEffect(() => {
    ["https://www.youtube-nocookie.com", "https://www.youtube.com", "https://i.ytimg.com", "https://www.google.com"].forEach((href) => {
      if (document.querySelector(`link[rel="preconnect"][href="${href}"]`)) return;
      const l = document.createElement("link");
      l.rel = "preconnect";
      l.href = href;
      document.head.appendChild(l);
    });
    ensurePlayer(nasheeds[0].id).catch(() => {});
    return () => playerRef.current?.destroy?.();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toggle = () => {
    const p = playerRef.current;
    if (!p || state === "idle" || state === "error") return playIndex(index);
    if (state === "playing") p.pauseVideo();
    else p.playVideo();
  };

  const seek = (e) => {
    const p = playerRef.current;
    if (!p?.seekTo || !time.total) return;
    const v = Number(e.target.value);
    p.seekTo(v, true);
    setTime((t) => ({ ...t, now: v }));
  };

  const choose = (n) => {
    playIndex(nasheeds.findIndex((x) => x.id === n.id));
    scrollToEl("nasheed-player");
  };
  const started = state !== "idle";

  return (
    <div className="container page">
      <PageHeader />

      <div className="nasheed-layout">
        <section id="nasheed-player" className="card nasheed-player">
          <div className={`audio-disc ${state === "playing" ? "spin" : ""}`} aria-hidden="true">
            🎙️
          </div>
          <h2 className="nasheed-now">{current.title}</h2>
          <p className="muted" style={{ margin: "0 0 12px" }}>
            {current.artist} — {current.note}
          </p>

          <div className="audio-progress">
            <span>{fmt(time.now)}</span>
            <input
              type="range"
              min="0"
              max={Math.max(1, Math.floor(time.total))}
              value={Math.min(Math.floor(time.now), Math.floor(time.total) || 0)}
              onChange={seek}
              aria-label="موضع التشغيل"
              disabled={!started}
            />
            <span>{fmt(time.total)}</span>
          </div>

          <div className="audio-controls">
            <button type="button" className="audio-btn" onClick={() => playIndex((index - 1 + nasheeds.length) % nasheeds.length)} aria-label="السابق">
              ⏭
            </button>
            <button type="button" className="audio-btn main" onClick={toggle} aria-label={state === "playing" ? "إيقاف مؤقت" : "تشغيل"}>
              {state === "loading" ? "⏳" : state === "playing" ? "⏸" : "▶"}
            </button>
            <button type="button" className="audio-btn" onClick={() => playIndex((index + 1) % nasheeds.length)} aria-label="التالي">
              ⏮
            </button>
          </div>

          {state === "error" && <p className="alert alert-danger small">تعذر تشغيل هذا النشيد الآن (قد يكون الإنترنت بطيئًا). اضغط ▶ للمحاولة مرة أخرى أو جرّب نشيدًا آخر.</p>}

          <div className="audio-options">
            <label className="small">
              <input type="checkbox" checked={autoNext} onChange={(e) => setAutoNext(e.target.checked)} /> تشغيل التالي تلقائيًا
            </label>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowVideo((v) => !v)}>
              {showVideo ? "🎧 صوت فقط" : "🎬 عرض الفيديو"}
            </button>
          </div>

          <div className={`video-wrap nasheed-video ${showVideo ? "" : "audio-only"}`}>
            <div ref={hostRef} />
          </div>
        </section>

        <div className="nasheed-list-wrap">
          <p className="nasheed-badge">🎙️ كل الأناشيد هنا صوت فقط بدون موسيقى</p>
          {groups.map((g) => (
            <div key={g.artist} className="nasheed-group">
              <h3 className="nasheed-group-title">{g.artist}</h3>
              <ol className="nasheed-list">
                {g.items.map((n) => {
                  const num = nasheeds.findIndex((x) => x.id === n.id) + 1;
                  const active = current.id === n.id;
                  const isPlaying = active && state === "playing";
                  return (
                    <li key={n.id}>
                      <button type="button" className={`nasheed-item ${active ? "active" : ""}`} onClick={() => choose({ ...n, artist: g.artist })}>
                        <span className="nasheed-num">{isPlaying ? "🔊" : num}</span>
                        <span>
                          <strong>{n.title}</strong>
                          <small>{n.note}</small>
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default IslamicNasheeds;

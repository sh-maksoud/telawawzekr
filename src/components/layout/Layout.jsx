import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useNavigationType } from "react-router-dom";
import { findPage, SITE_NAME } from "../../data/routes";
import { formatGregorian, formatHijri } from "../../utils/hijri";
import { useRadio } from "../../context/RadioContext";
import "./Layout.css";

// شريط التاريخ والوقت
export const DateBar = () => {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="datebar">
      <div className="container datebar-inner">
        <span>📅 {formatGregorian(now)}</span>
        <span className="datebar-sep" aria-hidden="true">•</span>
        <span>🌙 {formatHijri(now)}</span>
        <span className="datebar-sep" aria-hidden="true">•</span>
        <span className="datebar-time">🕰️ {now.toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
      </div>
    </div>
  );
};

// رأس الصفحة الموحد: العنوان والوصف من خريطة الأقسام، ويضبط عنوان تبويب المتصفح
export const PageHeader = ({ path, title, desc, icon, children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const meta = findPage(path || location.pathname) || {};
  const finalTitle = title || meta.title || SITE_NAME;
  const finalDesc = desc ?? meta.desc;
  const finalIcon = icon || meta.icon || "📖";
  const ref = useRef(null);
  const [stuck, setStuck] = useState(false);

  useDocumentTitle(finalTitle);

  // عند النزول في الصفحة يظهر شريط صغير ثابت فيه الرجوع والعنوان
  useEffect(() => {
    const el = ref.current;
    if (!el || !("IntersectionObserver" in window)) return undefined;
    const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue("--header-h"), 10) || 64;
    const obs = new IntersectionObserver(([entry]) => setStuck(!entry.isIntersecting && entry.boundingClientRect.top < headerH), {
      rootMargin: `-${headerH}px 0px 0px 0px`,
      threshold: 0,
    });
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("has-mini-header", stuck);
    return () => document.documentElement.classList.remove("has-mini-header");
  }, [stuck]);

  const goBack = () => (location.key !== "default" ? navigate(-1) : navigate("/"));

  return (
    <>
      <header className="page-header" ref={ref}>
        <div className="page-header-icon" aria-hidden="true">
          {finalIcon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="breadcrumb">
            <button type="button" className="back-btn" onClick={goBack} aria-label="رجوع للصفحة السابقة">
              → رجوع
            </button>
            <Link to="/">الرئيسية</Link>
            {meta.section && <> ‹ {meta.section}</>}
          </div>
          <h1>{finalTitle}</h1>
          {finalDesc && <p>{finalDesc}</p>}
        </div>
        {children}
      </header>
      <div className={`page-mini ${stuck ? "show" : ""}`} aria-hidden={!stuck}>
        <div className="container page-mini-inner">
          <button type="button" className="back-btn" onClick={goBack} tabIndex={stuck ? 0 : -1} aria-label="رجوع للصفحة السابقة">
            → رجوع
          </button>
          <span className="page-mini-icon" aria-hidden="true">
            {finalIcon}
          </span>
          <strong className="page-mini-title">{finalTitle}</strong>
          {meta.section && <span className="page-mini-section">{meta.section}</span>}
        </div>
      </div>
    </>
  );
};

export const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title && title !== SITE_NAME ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | قرآن وأذكار ومواقيت الصلاة`;
  }, [title]);
};

// إدارة موضع الصفحة: صفحة جديدة تبدأ من أعلى، والرجوع يعيدك لنفس المكان الذي كنت فيه
const SCROLL_KEY = "scrollPositions";
const readPositions = () => {
  try {
    return JSON.parse(sessionStorage.getItem(SCROLL_KEY)) || {};
  } catch {
    return {};
  }
};

// المواضع محفوظة في الذاكرة وتُنسخ إلى sessionStorage لتبقى بعد تحديث الصفحة
const positions = readPositions();
let persistTimer;
let restoring = false;
let appStarted = false;
const storeKey = (loc) => (loc.key === "default" ? `default:${loc.pathname}${loc.search}` : loc.key);
const persistPositions = () => {
  clearTimeout(persistTimer);
  persistTimer = setTimeout(() => {
    const keys = Object.keys(positions);
    if (keys.length > 60) keys.slice(0, keys.length - 60).forEach((k) => delete positions[k]);
    try {
      sessionStorage.setItem(SCROLL_KEY, JSON.stringify(positions));
    } catch {
      /* تجاهل */
    }
  }, 150);
};

export const ScrollToTop = () => {
  const location = useLocation();
  const navType = useNavigationType();
  // يتحدث أثناء الرسم نفسه، فأي تمرير يحدث بسبب تغيّر الصفحة لا يُحسب على الصفحة القديمة
  const keyRef = useRef(location.key);
  keyRef.current = location.key;

  useEffect(() => {
    if ("scrollRestoration" in window.history) window.history.scrollRestoration = "manual";
  }, []);

  // حفظ موضع الصفحة الحالية أثناء التمرير فقط (وليس عند مغادرتها)
  useEffect(() => {
    const key = location.key;
    const sk = storeKey(location);
    const save = () => {
      if (keyRef.current !== key || restoring) return;
      positions[sk] = window.scrollY;
      persistPositions();
    };
    window.addEventListener("scroll", save, { passive: true });
    return () => window.removeEventListener("scroll", save);
  }, [location.key]);

  useEffect(() => {
    // الصفحة الأولى المفتوحة في التبويب ليس لها مفتاح خاص، فنميّزها بمسارها
    const firstLoad = !appStarted;
    appStarted = true;
    if (firstLoad && location.key === "default") delete positions[storeKey(location)];
    const target = navType === "POP" && !firstLoad ? positions[storeKey(location)] : undefined;
    if (!target) {
      if (!location.hash) window.scrollTo({ top: 0, behavior: "instant" });
      return undefined;
    }
    // ننتظر حتى تُحمَّل الصفحة وبياناتها ويصبح طولها كافيًا ثم نرجع لنفس الموضع
    let tries = 0;
    let userMoved = false;
    restoring = true;
    const stopOnUser = () => {
      userMoved = true;
    };
    window.addEventListener("wheel", stopOnUser, { passive: true });
    window.addEventListener("touchstart", stopOnUser, { passive: true });
    const done = () => {
      restoring = false;
      clearInterval(timer);
      window.removeEventListener("wheel", stopOnUser);
      window.removeEventListener("touchstart", stopOnUser);
    };
    const timer = setInterval(() => {
      tries += 1;
      if (userMoved || tries > 100) return done();
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      window.scrollTo({ top: Math.min(target, maxScroll), behavior: "instant" });
      if (maxScroll >= target - 4 && Math.abs(window.scrollY - target) < 6) {
        positions[storeKey(location)] = target;
        done();
      }
      return undefined;
    }, 80);
    return done;
  }, [location.key, navType, location.hash]);

  return null;
};

// أزرار عائمة تظهر عند النزول في الصفحة: رجوع للصفحة السابقة + العودة لأعلى
export const BackToTop = () => {
  const [show, setShow] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 300);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  if (!show) return null;
  const isHome = location.pathname === "/";
  return (
    <div className="floating-nav">
      {!isHome && (
        <button
          type="button"
          className="btn btn-primary floating-back"
          onClick={() => (location.key !== "default" ? navigate(-1) : navigate("/"))}
          aria-label="رجوع للصفحة السابقة"
        >
          → رجوع
        </button>
      )}
      <button type="button" className="btn btn-outline btn-icon floating-top" onClick={() => window.scrollTo({ top: 0 })} aria-label="العودة لأعلى الصفحة" title="لأعلى الصفحة">
        ↑
      </button>
    </div>
  );
};

// مشغل صغير ثابت أسفل الشاشة أثناء تشغيل أي إذاعة
export const MiniPlayer = () => {
  const radio = useRadio();
  const active = Boolean(radio?.station);

  useEffect(() => {
    document.documentElement.style.setProperty("--player-h", active ? "64px" : "0px");
  }, [active]);

  if (!active) return null;
  const { station, status, stop, togglePause, retry, volume, setVolume } = radio;
  const statusText = { loading: "جاري التحميل...", playing: "يُبث الآن", paused: "متوقف مؤقتًا", error: "تعذر الاتصال بالبث" }[status] || "";

  return (
    <div className="mini-player" role="region" aria-label="مشغل الإذاعة">
      <div className="container mini-player-inner">
        <span className={`live-dot ${status === "playing" ? "on" : ""}`} aria-hidden="true" />
        <div className="mini-player-info">
          <strong>{station.name}</strong>
          <small>{statusText}</small>
        </div>
        {status === "error" && (
          <button type="button" className="btn btn-sm btn-accent" onClick={retry}>
            🔄 إعادة المحاولة
          </button>
        )}
        {station.type !== "youtube" && status !== "error" && (
          <>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={(e) => setVolume(parseFloat(e.target.value))}
              className="volume"
              aria-label="مستوى الصوت"
            />
            <button type="button" className="btn btn-sm btn-outline" onClick={togglePause}>
              {status === "paused" ? "▶ استئناف" : "⏸ إيقاف مؤقت"}
            </button>
          </>
        )}
        <button type="button" className="btn btn-sm btn-danger" onClick={stop}>
          ⏹ إيقاف
        </button>
      </div>
    </div>
  );
};

export const Footer = () => (
  <footer className="footer">
    <div className="container">
      <div className="footer-grid">
        <div>
          <h3>📖 تلاوة وذكر</h3>
          <p className="muted">
            موقع إسلامي شامل للقرآن الكريم والأذكار ومواقيت الصلاة، صدقة جارية لروح <strong className="footer-dedic">الأستاذ عبد المقصود محمد رشاد</strong> و<strong className="footer-dedic">موتى المسلمين أجمعين</strong>.
          </p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>جميع الحقوق محفوظة © {new Date().getFullYear()} تلاوة وذكر</span>
        <span className="muted small">مصادر البيانات: alquran.cloud · aladhan.com · mp3quran.net</span>
      </div>
    </div>
  </footer>
);

export const NotFound = () => {
  useDocumentTitle("الصفحة غير موجودة");
  return (
    <div className="container page">
      <div className="card center" style={{ padding: 48 }}>
        <div style={{ fontSize: "3rem" }}>🧭</div>
        <h1>الصفحة غير موجودة</h1>
        <p className="muted">ربما تغيّر الرابط أو كُتب بشكل غير صحيح.</p>
        <Link to="/" className="btn btn-primary">
          العودة للرئيسية
        </Link>
      </div>
    </div>
  );
};

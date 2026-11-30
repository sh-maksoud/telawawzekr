import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { findPage, SITE_NAME, sections } from "../../data/routes";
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

  useDocumentTitle(finalTitle);

  return (
    <header className="page-header">
      <div className="page-header-icon" aria-hidden="true">
        {finalIcon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="breadcrumb">
          <button
            type="button"
            className="back-btn"
            onClick={() => (location.key !== "default" ? navigate(-1) : navigate("/"))}
            aria-label="رجوع للصفحة السابقة"
          >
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
  );
};

export const useDocumentTitle = (title) => {
  useEffect(() => {
    document.title = title && title !== SITE_NAME ? `${title} | ${SITE_NAME}` : `${SITE_NAME} | قرآن وأذكار ومواقيت الصلاة`;
  }, [title]);
};

// الرجوع لأعلى الصفحة عند الانتقال بين الصفحات
export const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);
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
            موقع إسلامي شامل للقرآن الكريم والأذكار ومواقيت الصلاة، صدقة جارية لروح الأستاذ عبد المقصود محمد رشاد وموتى المسلمين.
          </p>
        </div>
        {sections.slice(0, 3).map((s) => (
          <div key={s.id}>
            <h4>{s.title}</h4>
            <ul>
              {s.items.slice(0, 4).map((i) => (
                <li key={i.path}>
                  <Link to={i.path}>{i.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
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

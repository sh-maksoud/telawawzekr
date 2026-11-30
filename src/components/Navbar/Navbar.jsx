import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { sections, allPages, SITE_NAME } from "../../data/routes";
import { useLocalStorage } from "../../utils/storage";
import "./Navbar.css";

const normalize = (s) => s.replace(/[ً-ْٰ]/g, "").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

// ألوان الوضع النهاري المتاحة
const PALETTES = [
  { id: "emerald", name: "زمردي (الافتراضي)", colors: ["#0f7a5a", "#f2f7f5", "#c0922e"] },
  { id: "classic", name: "كريمي كلاسيكي", colors: ["#0f6b4f", "#f5f1e8", "#b8892c"] },
  { id: "blue", name: "أزرق هادئ", colors: ["#1d5fa3", "#f1f5fb", "#c0922e"] },
  { id: "teal", name: "فيروزي", colors: ["#0e7c86", "#eff8f9", "#d0873a"] },
  { id: "purple", name: "بنفسجي", colors: ["#5b3f8c", "#f6f3fb", "#c0922e"] },
  { id: "rose", name: "عنابي", colors: ["#8e3b4c", "#fbf4f4", "#b8892c"] },
];

const Navbar = () => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openSection, setOpenSection] = useState(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [theme, setTheme] = useLocalStorage("theme", "light");
  const [palette, setPalette] = useLocalStorage("palette", "emerald");
  const [paletteOpen, setPaletteOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const navRef = useRef(null);
  const searchRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    document.documentElement.setAttribute("data-palette", palette);
    const p = PALETTES.find((x) => x.id === palette) || PALETTES[0];
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#0d1512" : p.colors[0]);
  }, [theme, palette]);

  // إغلاق قائمة الألوان عند الضغط خارجها
  useEffect(() => {
    if (!paletteOpen) return undefined;
    const close = (e) => {
      if (!e.target.closest?.(".palette-wrap")) setPaletteOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [paletteOpen]);

  // إغلاق القوائم عند الانتقال لصفحة جديدة
  useEffect(() => {
    setDrawerOpen(false);
    setOpenSection(null);
    setSearchOpen(false);
  }, [location.pathname]);

  // إغلاق القائمة المنسدلة عند الضغط خارجها
  useEffect(() => {
    const onClick = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpenSection(null);
    };
    const onKey = (e) => {
      if (e.key === "Escape") {
        setOpenSection(null);
        setSearchOpen(false);
        setDrawerOpen(false);
      }
    };
    document.addEventListener("click", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("click", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawerOpen || searchOpen ? "hidden" : "";
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 50);
    else setQuery("");
  }, [drawerOpen, searchOpen]);

  const q = normalize(query.trim());
  const results = q
    ? allPages.filter((p) => normalize(p.title + " " + p.desc + " " + p.section).includes(q))
    : allPages;

  const isSectionActive = (s) => s.items.some((i) => location.pathname.startsWith(i.path));

  return (
    <>
      <header className="topbar" ref={navRef}>
        <div className="container topbar-inner">
          <Link to="/" className="brand" aria-label={`${SITE_NAME} - الصفحة الرئيسية`}>
            <span className="brand-mark">📖</span>
            <span className="brand-name">{SITE_NAME}</span>
          </Link>

          <nav className="desktop-nav" aria-label="الأقسام الرئيسية">
            <NavLink to="/" end className="nav-link">
              الرئيسية
            </NavLink>
            {sections.map((s) => (
              <div key={s.id} className="nav-group">
                <button
                  type="button"
                  className={`nav-link ${isSectionActive(s) ? "active" : ""}`}
                  aria-expanded={openSection === s.id}
                  onClick={() => setOpenSection(openSection === s.id ? null : s.id)}
                >
                  {s.title} <span className="caret">▾</span>
                </button>
                {openSection === s.id && (
                  <div className="dropdown">
                    {s.items.map((item) => (
                      <NavLink key={item.path} to={item.path} className="dropdown-item">
                        <span className="dropdown-icon">{item.icon}</span>
                        <span>
                          <strong>{item.title}</strong>
                          <small>{item.desc}</small>
                        </span>
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          <div className="topbar-actions">
            <button type="button" className="icon-btn" onClick={() => setSearchOpen(true)} aria-label="بحث في الأقسام" title="بحث">
              🔍
            </button>
            <div className="palette-wrap" style={{ position: "relative" }}>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setPaletteOpen((o) => !o)}
                aria-label="ألوان الموقع"
                aria-expanded={paletteOpen}
                title="ألوان الموقع"
              >
                🎨
              </button>
              {paletteOpen && (
                <div className="palette-menu" role="menu">
                  <strong>ألوان الوضع النهاري</strong>
                  {PALETTES.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={palette === p.id}
                      className={`palette-option ${palette === p.id ? "active" : ""}`}
                      onClick={() => {
                        setPalette(p.id);
                        setTheme("light");
                        setPaletteOpen(false);
                      }}
                    >
                      <span className="palette-swatch">
                        {p.colors.map((c) => (
                          <i key={c} style={{ background: c }} />
                        ))}
                      </span>
                      {p.name}
                      {palette === p.id && " ✓"}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              aria-label={theme === "dark" ? "الوضع النهاري" : "الوضع الليلي"}
              title={theme === "dark" ? "الوضع النهاري" : "الوضع الليلي"}
            >
              {theme === "dark" ? "☀️" : "🌙"}
            </button>
            <button type="button" className="icon-btn menu-btn" onClick={() => setDrawerOpen(true)} aria-label="فتح القائمة">
              ☰
            </button>
          </div>
        </div>
      </header>

      {/* قائمة الجوال */}
      {drawerOpen && <div className="overlay" onClick={() => setDrawerOpen(false)} />}
      <aside className={`drawer ${drawerOpen ? "open" : ""}`} aria-hidden={!drawerOpen}>
        <div className="drawer-head">
          <strong>📖 {SITE_NAME}</strong>
          <button type="button" className="icon-btn" onClick={() => setDrawerOpen(false)} aria-label="إغلاق القائمة">
            ✕
          </button>
        </div>
        <NavLink to="/" end className="drawer-link">
          🏠 الرئيسية
        </NavLink>
        {sections.map((s) => (
          <div key={s.id} className="drawer-section">
            <div className="drawer-section-title">
              {s.icon} {s.title}
            </div>
            {s.items.map((item) => (
              <NavLink key={item.path} to={item.path} className="drawer-link">
                <span>{item.icon}</span> {item.title}
              </NavLink>
            ))}
          </div>
        ))}
      </aside>

      {/* نافذة البحث */}
      {searchOpen && (
        <div className="search-modal" role="dialog" aria-modal="true" aria-label="بحث في أقسام الموقع" onClick={() => setSearchOpen(false)}>
          <div className="search-panel" onClick={(e) => e.stopPropagation()}>
            <div className="search-box">
              <input
                ref={searchRef}
                className="input"
                placeholder="ابحث عن قسم: أذكار، قبلة، تجويد..."
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && results[0]) navigate(results[0].path);
                }}
              />
            </div>
            <div className="search-results">
              {results.length === 0 && <p className="empty">لا توجد نتائج مطابقة</p>}
              {results.map((p) => (
                <Link key={p.path} to={p.path} className="search-result">
                  <span className="dropdown-icon">{p.icon}</span>
                  <span>
                    <strong>{p.title}</strong>
                    <small>{p.desc}</small>
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;

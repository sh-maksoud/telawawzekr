import { useMemo, useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { buildHijriMonth, HIJRI_MONTHS, OCCASIONS, toArabicDigits, toHijri, WEEK_DAYS } from "../../utils/hijri";
import { useLocalStorage } from "../../utils/storage";
import "./HijriCalendar.css";

// اسم مختصر يظهر داخل خانة اليوم
const shortLabel = (text) => text.replace(/\(.*?\)/g, "").replace("ذكرى ", "").replace("المبارك", "").trim();

const MONTH_HINTS = {
  1: "شهر الله المحرم: أفضل الصيام بعد رمضان",
  7: "من الأشهر الحرم",
  8: "كان النبي ﷺ يكثر فيه الصيام",
  9: "شهر الصيام والقرآن",
  10: "يُستحب صيام ست من شوال",
  11: "من الأشهر الحرم",
  12: "شهر الحج، وفيه أفضل أيام الدنيا",
};

const useUpcoming = (offset) =>
  useMemo(() => {
    const list = [];
    const start = new Date();
    start.setHours(12, 0, 0, 0);
    for (let i = 0; i < 360 && list.length < 6; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      const h = toHijri(d, offset);
      const key = `${h.month}-${h.day}`;
      if (OCCASIONS[key]) list.push({ key: `${h.year}-${key}`, title: OCCASIONS[key], h, date: d, inDays: i });
    }
    return list;
  }, [offset]);

const HijriCalendar = () => {
  const [offset, setOffset] = useLocalStorage("hijriOffset", 0);
  const today = toHijri(new Date(), offset);
  const [view, setView] = useState({ year: today.year, month: today.month });

  const days = useMemo(() => buildHijriMonth(view.year, view.month, offset), [view, offset]);
  const leading = days.length ? days[0].date.getDay() : 0;
  const isCurrentMonth = view.year === today.year && view.month === today.month;

  const move = (delta) => {
    setView((v) => {
      let m = v.month + delta;
      let y = v.year;
      if (m < 1) {
        m = 12;
        y -= 1;
      }
      if (m > 12) {
        m = 1;
        y += 1;
      }
      return { year: y, month: m };
    });
  };

  const gregRange =
    days.length > 0
      ? `${days[0].date.toLocaleDateString("ar-EG", { day: "numeric", month: "long" })} – ${days[days.length - 1].date.toLocaleDateString("ar-EG", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })}`
      : "";

  const occasions = days.filter((d) => OCCASIONS[`${view.month}-${d.hijriDay}`]);
  const upcoming = useUpcoming(offset);
  const now = new Date();
  const todayOcc = OCCASIONS[`${today.month}-${today.day}`];
  const isWhite = [13, 14, 15].includes(today.day);
  const weekday = now.getDay();
  const fastHint = todayOcc
    ? todayOcc
    : isWhite
    ? "اليوم من الأيام البيض، يُستحب صيامه"
    : weekday === 1 || weekday === 4
    ? `يُستحب صيام يوم ${WEEK_DAYS[weekday]}`
    : weekday === 5
    ? "يوم الجمعة: سورة الكهف والإكثار من الصلاة على النبي ﷺ"
    : MONTH_HINTS[today.month] || "";

  return (
    <div className="container page">
      <PageHeader />

      <section className="cal-hero">
        <div className="cal-hero-day">
          <span className="cal-hero-num">{toArabicDigits(today.day)}</span>
          <span className="cal-hero-month">{HIJRI_MONTHS[today.month - 1]}</span>
        </div>
        <div className="cal-hero-info">
          <span className="cal-hero-weekday">{WEEK_DAYS[weekday]}</span>
          <strong className="cal-hero-full">
            {toArabicDigits(today.day)} {HIJRI_MONTHS[today.month - 1]} {toArabicDigits(today.year)} هـ
          </strong>
          <span className="cal-hero-greg">{now.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" })} م</span>
          {fastHint && <span className="cal-hero-hint">✨ {fastHint}</span>}
        </div>
      </section>

      <div className="cal-layout">
        <div className="card calendar">
          <div className="calendar-head">
            <button type="button" className="cal-nav" onClick={() => move(-1)} aria-label="الشهر السابق" title="الشهر السابق">
              ›
            </button>
            <div className="center">
              <h2>
                {HIJRI_MONTHS[view.month - 1]} <span className="cal-year">{toArabicDigits(view.year)} هـ</span>
              </h2>
              <small className="muted">{gregRange}</small>
            </div>
            <button type="button" className="cal-nav" onClick={() => move(1)} aria-label="الشهر التالي" title="الشهر التالي">
              ‹
            </button>
          </div>
          {MONTH_HINTS[view.month] && <p className="cal-month-hint">{MONTH_HINTS[view.month]}</p>}

          <div className="calendar-grid">
            {WEEK_DAYS.map((d, i) => (
              <div key={d} className={`weekday ${i === 5 ? "fri" : ""}`}>
                <span className="wd-long">{d}</span>
                <span className="wd-short">{["أحد", "اثنين", "ثلاثاء", "أربعاء", "خميس", "جمعة", "سبت"][i]}</span>
              </div>
            ))}
            {Array.from({ length: leading }).map((_, i) => (
              <div key={`e${i}`} className="day empty" />
            ))}
            {days.map((d) => {
              const key = `${view.month}-${d.hijriDay}`;
              const isToday = isCurrentMonth && d.hijriDay === today.day;
              const white = [13, 14, 15].includes(d.hijriDay);
              const fri = d.date.getDay() === 5;
              return (
                <div
                  key={d.hijriDay}
                  className={`day ${isToday ? "today" : ""} ${OCCASIONS[key] ? "occasion" : ""} ${white ? "white" : ""} ${fri ? "fri" : ""}`}
                  title={OCCASIONS[key] || (white ? "من الأيام البيض" : "")}
                >
                  <span className="hd">{toArabicDigits(d.hijriDay)}</span>
                  <span className="gd">
                    {toArabicDigits(d.date.getDate())}
                    <span className="gd-m"> {d.date.toLocaleDateString("ar-EG", { month: "short" })}</span>
                  </span>
                  {OCCASIONS[key] && <span className="occ-label">{shortLabel(OCCASIONS[key])}</span>}
                  {!OCCASIONS[key] && white && <span className="occ-label white-label">الأيام البيض</span>}
                </div>
              );
            })}
          </div>

          <div className="cal-foot">
            <span className="legend today-l">اليوم</span>
            <span className="legend occasion-l">مناسبة</span>
            <span className="legend white-l">الأيام البيض</span>
            <span className="legend fri-l">الجمعة</span>
            {!isCurrentMonth && (
              <button type="button" className="btn btn-sm btn-primary" onClick={() => setView({ year: today.year, month: today.month })}>
                ↩ الشهر الحالي
              </button>
            )}
          </div>
        </div>

        <aside className="card upcoming">
          <div className="card-title">⏳ المناسبات القادمة</div>
          <ul className="upcoming-list">
            {upcoming.map((u) => (
              <li key={u.key}>
                <div className="up-date">
                  <strong>{toArabicDigits(u.h.day)}</strong>
                  <small>{HIJRI_MONTHS[u.h.month - 1]}</small>
                </div>
                <div className="up-info">
                  <span>{u.title}</span>
                  <small className="muted">{u.date.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" })}</small>
                </div>
                <span className={`up-left ${u.inDays === 0 ? "now" : ""}`}>
                  {u.inDays === 0 ? "اليوم" : u.inDays === 1 ? "غدًا" : `بعد ${toArabicDigits(u.inDays)} يوم`}
                </span>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      <div className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="card">
          <div className="card-title">🌟 مناسبات هذا الشهر</div>
          {occasions.length ? (
            <ul className="occasion-list">
              {occasions.map((d) => (
                <li key={d.hijriDay}>
                  <strong>{toArabicDigits(d.hijriDay)} {HIJRI_MONTHS[view.month - 1]}</strong>
                  <span>{OCCASIONS[`${view.month}-${d.hijriDay}`]}</span>
                  <small className="muted">{d.date.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long" })}</small>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">لا توجد مناسبات ثابتة في هذا الشهر، ويُستحب فيه صيام الأيام البيض.</p>
          )}
        </div>
        <div className="card">
          <div className="card-title">⚙️ ضبط التاريخ الهجري</div>
          <p className="muted small">
            التقويم مبني على حساب أم القرى، وقد يختلف يومًا عن رؤية الهلال في بلدك. يمكنك تعديله هنا وسيُطبق على الموقع كله.
          </p>
          <div className="tabs" style={{ margin: 0 }}>
            {[-1, 0, 1].map((o) => (
              <button key={o} type="button" className={`tab ${offset === o ? "active" : ""}`} onClick={() => setOffset(o)}>
                {o === 0 ? "بدون تعديل" : o > 0 ? "+ يوم" : "- يوم"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default HijriCalendar;

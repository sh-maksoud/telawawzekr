import { useEffect, useState } from "react";
import { useCopy } from "../../context/ToastContext";

// ضع هنا رقم واتساب المحفّظ بالصيغة الدولية بدون + أو أصفار (مثال: 201001234567)
// لو تُرك فارغًا سيختار المستخدم جهة الاتصال بنفسه داخل واتساب
const WHATSAPP_NUMBER = "";

const DAYS = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];

const BookingForm = ({ programs }) => {
  const [form, setForm] = useState({
    name: "",
    age: "",
    program: programs[0].id,
    gender: "ذكر",
    phone: "",
    country: "",
    level: "مبتدئ",
    memorized: "",
    type: "فردية",
    teacher: "لا يهم",
    perWeek: "3 حصص",
    duration: "30 دقيقة",
    days: [],
    time: "مساءً",
    goal: "",
    notes: "",
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const copy = useCopy();

  useEffect(() => {
    const onSelect = (e) => setForm((f) => ({ ...f, program: e.detail }));
    window.addEventListener("select-program", onSelect);
    return () => window.removeEventListener("select-program", onSelect);
  }, []);

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const toggleDay = (d) => setForm((f) => ({ ...f, days: f.days.includes(d) ? f.days.filter((x) => x !== d) : [...f.days, d] }));

  const submit = (e) => {
    e.preventDefault();
    if (form.name.trim().length < 3) return setError("من فضلك اكتب الاسم بشكل صحيح");
    if (form.phone && !/^[+\d\s-]{7,}$/.test(form.phone.trim())) return setError("رقم التواصل غير صحيح");
    if (!form.days.length) return setError("اختر يومًا واحدًا على الأقل");
    setError("");
    const program = programs.find((p) => p.id === form.program)?.title;
    const text = [
      "السلام عليكم ورحمة الله،",
      "أرغب في حجز حلقة قرآن أونلاين:",
      `• الاسم: ${form.name.trim()}`,
      form.age && `• العمر: ${form.age}`,
      `• المسار: ${program}`,
      `• النوع: ${form.gender}`,
      form.phone.trim() && `• رقم التواصل: ${form.phone.trim()}`,
      form.country.trim() && `• البلد: ${form.country.trim()}`,
      `• المستوى: ${form.level}`,
      form.memorized.trim() && `• المحفوظ حاليًا: ${form.memorized.trim()}`,
      `• نوع الحلقة: ${form.type}`,
      `• المحفّظ: ${form.teacher}`,
      `• عدد الحصص: ${form.perWeek} أسبوعيًا`,
      `• مدة الحصة: ${form.duration}`,
      `• الأيام المناسبة: ${form.days.join("، ")}`,
      `• الوقت المفضل: ${form.time}`,
      form.goal.trim() && `• الهدف: ${form.goal.trim()}`,
      form.notes.trim() && `• ملاحظات: ${form.notes.trim()}`,
    ]
      .filter(Boolean)
      .join("\n");
    setMessage(text);
  };

  const waLink = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

  return (
    <form id="booking-form" className="card booking-form" onSubmit={submit} noValidate>
      <div className="grid grid-2">
        <div className="field">
          <label htmlFor="b-name">الاسم *</label>
          <input id="b-name" className="input" value={form.name} onChange={update("name")} placeholder="اسم الطالب" />
        </div>
        <div className="field">
          <label htmlFor="b-age">العمر</label>
          <input id="b-age" className="input" type="number" min="4" max="99" value={form.age} onChange={update("age")} placeholder="اختياري" />
        </div>
        <div className="field">
          <label htmlFor="b-program">المسار</label>
          <select id="b-program" className="select" value={form.program} onChange={update("program")}>
            {programs.map((p) => (
              <option key={p.id} value={p.id}>
                {p.title}
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="b-level">المستوى الحالي</label>
          <select id="b-level" className="select" value={form.level} onChange={update("level")}>
            <option>مبتدئ</option>
            <option>متوسط (يحفظ بعض الأجزاء)</option>
            <option>متقدم</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="b-gender">النوع</label>
          <select id="b-gender" className="select" value={form.gender} onChange={update("gender")}>
            <option>ذكر</option>
            <option>أنثى</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="b-phone">رقم واتساب للتواصل</label>
          <input id="b-phone" className="input" type="tel" dir="ltr" value={form.phone} onChange={update("phone")} placeholder="مثال: 01001234567" />
        </div>
        <div className="field">
          <label htmlFor="b-country">البلد / المدينة</label>
          <input id="b-country" className="input" value={form.country} onChange={update("country")} placeholder="لتنسيق المواعيد حسب التوقيت" />
        </div>
        <div className="field">
          <label htmlFor="b-mem">المحفوظ حاليًا</label>
          <input id="b-mem" className="input" value={form.memorized} onChange={update("memorized")} placeholder="مثال: جزء عمّ وتبارك" />
        </div>
      </div>

      <h3 className="booking-sub">⚙️ تفاصيل الحلقة</h3>
      <div className="grid grid-2">
        <div className="field">
          <label htmlFor="b-type">نوع الحلقة</label>
          <select id="b-type" className="select" value={form.type} onChange={update("type")}>
            <option>فردية</option>
            <option>جماعية (مجموعة صغيرة)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="b-teacher">المحفّظ</label>
          <select id="b-teacher" className="select" value={form.teacher} onChange={update("teacher")}>
            <option>لا يهم</option>
            <option>محفّظ</option>
            <option>محفّظة</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="b-week">عدد الحصص أسبوعيًا</label>
          <select id="b-week" className="select" value={form.perWeek} onChange={update("perWeek")}>
            <option>حصتان</option>
            <option>3 حصص</option>
            <option>4 حصص</option>
            <option>5 حصص</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="b-dur">مدة الحصة</label>
          <select id="b-dur" className="select" value={form.duration} onChange={update("duration")}>
            <option>30 دقيقة</option>
            <option>45 دقيقة</option>
            <option>60 دقيقة</option>
          </select>
        </div>
      </div>

      <div className="field" style={{ marginTop: 16 }}>
        <label>الأيام المناسبة *</label>
        <div className="tabs" style={{ margin: 0 }}>
          {DAYS.map((d) => (
            <button key={d} type="button" className={`tab ${form.days.includes(d) ? "active" : ""}`} onClick={() => toggleDay(d)}>
              {d}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-2" style={{ marginTop: 16 }}>
        <div className="field">
          <label htmlFor="b-time">الوقت المفضل</label>
          <select id="b-time" className="select" value={form.time} onChange={update("time")}>
            <option>صباحًا</option>
            <option>ظهرًا</option>
            <option>عصرًا</option>
            <option>مساءً</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="b-goal">هدفك من الحلقة</label>
          <input id="b-goal" className="input" value={form.goal} onChange={update("goal")} placeholder="مثال: ختم القرآن خلال سنتين" />
        </div>
        <div className="field" style={{ gridColumn: "1 / -1" }}>
          <label htmlFor="b-notes">ملاحظات</label>
          <textarea id="b-notes" className="textarea" value={form.notes} onChange={update("notes")} placeholder="أي تفاصيل تحب إضافتها" />
        </div>
      </div>

      {error && <p className="alert alert-danger" style={{ marginTop: 12 }}>{error}</p>}

      <button type="submit" className="btn btn-primary" style={{ marginTop: 16 }}>
        📝 تجهيز طلب الحجز
      </button>

      {message && (
        <div className="booking-result">
          <p className="muted small">هذا نص طلبك، أرسله للمحفّظ عبر واتساب أو انسخه:</p>
          <pre>{message}</pre>
          <div className="row">
            <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              💬 إرسال عبر واتساب
            </a>
            <button type="button" className="btn btn-outline" onClick={() => copy(message, "تم نسخ الطلب ✅")}>
              📋 نسخ الطلب
            </button>
          </div>
        </div>
      )}
    </form>
  );
};

export default BookingForm;

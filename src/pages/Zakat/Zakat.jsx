import { PageHeader } from "../../components/layout/Layout";
import { useLocalStorage } from "../../utils/storage";
import "./Zakat.css";

const GOLD_NISAB = 85; // جرام ذهب عيار 24
const SILVER_NISAB = 595; // جرام فضة خالصة
const RATE = 0.025; // ربع العشر

const num = (v) => {
  const n = parseFloat(String(v).replace(/[٠-٩]/g, (d) => "٠١٢٣٤٥٦٧٨٩".indexOf(d)).replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

const money = (n, cur) => `${Math.round(n).toLocaleString("ar-EG")} ${cur}`;

const FIELDS = [
  { key: "cash", label: "النقود والمدخرات (في البيت والبنك)", hint: "كل ما تملكه من نقود حال عليه الحول" },
  { key: "trade", label: "عروض التجارة", hint: "قيمة البضائع المعدّة للبيع بسعر اليوم" },
  { key: "receivable", label: "ديون لك عند الآخرين (مرجوّة السداد)", hint: "الديون التي يُتوقع سدادها" },
  { key: "stocks", label: "أسهم وصناديق استثمار (بنية التجارة)", hint: "القيمة السوقية الحالية" },
];

const Zakat = () => {
  const [v, setV] = useLocalStorage("zakatInputs", {
    currency: "جنيه",
    goldPrice: "",
    silverPrice: "",
    basis: "gold",
    gold24: "",
    gold21: "",
    gold18: "",
    silver: "",
    cash: "",
    trade: "",
    receivable: "",
    stocks: "",
    debts: "",
  });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });

  const goldPrice = num(v.goldPrice);
  const silverPrice = num(v.silverPrice);
  const pureGold = num(v.gold24) + (num(v.gold21) * 21) / 24 + (num(v.gold18) * 18) / 24;
  const goldValue = pureGold * goldPrice;
  const silverValue = num(v.silver) * silverPrice;
  const others = FIELDS.reduce((s, f) => s + num(v[f.key]), 0);
  const gross = goldValue + silverValue + others;
  const net = Math.max(0, gross - num(v.debts));
  const nisab = v.basis === "gold" ? GOLD_NISAB * goldPrice : SILVER_NISAB * silverPrice;
  const priceMissing = v.basis === "gold" ? !goldPrice : !silverPrice;
  const due = !priceMissing && net >= nisab && net > 0;
  const zakat = due ? net * RATE : 0;

  return (
    <div className="container page">
      <PageHeader />

      <div className="zakat-layout">
        <div className="stack">
          <section className="card">
            <h2 className="card-title">💱 الأسعار والعملة</h2>
            <div className="grid grid-3">
              <div className="field">
                <label htmlFor="z-cur">العملة</label>
                <input id="z-cur" className="input" value={v.currency} onChange={set("currency")} />
              </div>
              <div className="field">
                <label htmlFor="z-gp">سعر جرام الذهب عيار 24 اليوم</label>
                <input id="z-gp" className="input" inputMode="decimal" value={v.goldPrice} onChange={set("goldPrice")} placeholder="مثال: 4500" />
              </div>
              <div className="field">
                <label htmlFor="z-sp">سعر جرام الفضة اليوم</label>
                <input id="z-sp" className="input" inputMode="decimal" value={v.silverPrice} onChange={set("silverPrice")} placeholder="اختياري" />
              </div>
            </div>
            <div className="tabs" style={{ margin: "12px 0 0" }}>
              <button type="button" className={`tab ${v.basis === "gold" ? "active" : ""}`} onClick={() => setV({ ...v, basis: "gold" })}>
                النصاب بالذهب (85 جرامًا)
              </button>
              <button type="button" className={`tab ${v.basis === "silver" ? "active" : ""}`} onClick={() => setV({ ...v, basis: "silver" })}>
                النصاب بالفضة (595 جرامًا)
              </button>
            </div>
            <p className="muted small" style={{ marginBottom: 0 }}>
              اكتب سعر اليوم من محل الذهب أو موقع موثوق. النصاب بالفضة أحوط للفقراء، وبالذهب أيسر على المزكي.
            </p>
          </section>

          <section className="card">
            <h2 className="card-title">🪙 الذهب والفضة (بالجرام)</h2>
            <div className="grid grid-4">
              {[
                ["gold24", "ذهب عيار 24"],
                ["gold21", "ذهب عيار 21"],
                ["gold18", "ذهب عيار 18"],
                ["silver", "فضة"],
              ].map(([k, l]) => (
                <div className="field" key={k}>
                  <label htmlFor={`z-${k}`}>{l}</label>
                  <input id={`z-${k}`} className="input" inputMode="decimal" value={v[k]} onChange={set(k)} placeholder="0" />
                </div>
              ))}
            </div>
            <p className="muted small" style={{ marginBottom: 0 }}>
              ذهب الزينة المستعمل للمرأة فيه خلاف بين العلماء؛ فمن رأى وجوب زكاته فليُدخله هنا، والجمهور على أنه لا زكاة فيه.
            </p>
          </section>

          <section className="card">
            <h2 className="card-title">💰 الأموال الأخرى</h2>
            <div className="grid grid-2">
              {FIELDS.map((f) => (
                <div className="field" key={f.key}>
                  <label htmlFor={`z-${f.key}`}>{f.label}</label>
                  <input id={`z-${f.key}`} className="input" inputMode="decimal" value={v[f.key]} onChange={set(f.key)} placeholder="0" />
                  <small className="muted">{f.hint}</small>
                </div>
              ))}
              <div className="field">
                <label htmlFor="z-debts">ديون عليك حالّة (تُخصم)</label>
                <input id="z-debts" className="input" inputMode="decimal" value={v.debts} onChange={set("debts")} placeholder="0" />
                <small className="muted">الأقساط والديون المستحقة الآن فقط</small>
              </div>
            </div>
          </section>
        </div>

        <aside className="card zakat-result">
          <h2 className="card-title">🧮 النتيجة</h2>
          <dl>
            <div>
              <dt>قيمة الذهب ({pureGold.toFixed(1)} جم صافي)</dt>
              <dd>{money(goldValue, v.currency)}</dd>
            </div>
            <div>
              <dt>قيمة الفضة</dt>
              <dd>{money(silverValue, v.currency)}</dd>
            </div>
            <div>
              <dt>الأموال الأخرى</dt>
              <dd>{money(others, v.currency)}</dd>
            </div>
            <div>
              <dt>الديون المخصومة</dt>
              <dd>− {money(num(v.debts), v.currency)}</dd>
            </div>
            <div className="total">
              <dt>صافي المال الزكوي</dt>
              <dd>{money(net, v.currency)}</dd>
            </div>
            <div>
              <dt>النصاب</dt>
              <dd>{priceMissing ? "اكتب السعر أولًا" : money(nisab, v.currency)}</dd>
            </div>
          </dl>
          {priceMissing ? (
            <p className="alert">✍️ اكتب سعر جرام {v.basis === "gold" ? "الذهب" : "الفضة"} لحساب النصاب.</p>
          ) : due ? (
            <div className="zakat-due">
              <span>الزكاة الواجبة (2.5%)</span>
              <strong>{money(zakat, v.currency)}</strong>
            </div>
          ) : (
            <p className="alert">مالك لم يبلغ النصاب، فلا زكاة عليك فيه الآن.</p>
          )}
          <button
            type="button"
            className="btn btn-sm btn-ghost"
            onClick={() => setV({ ...v, gold24: "", gold21: "", gold18: "", silver: "", cash: "", trade: "", receivable: "", stocks: "", debts: "" })}
          >
            🔄 مسح المبالغ
          </button>
        </aside>
      </div>

      <section className="card zakat-rules">
        <h2 className="card-title">📘 شروط وجوب زكاة المال باختصار</h2>
        <ol>
          <li>أن يبلغ المال النصاب: ما يعادل 85 جرامًا من الذهب الخالص أو 595 جرامًا من الفضة.</li>
          <li>أن يحول عليه الحول: أي يمر عام هجري كامل وهو في ملكك وفوق النصاب.</li>
          <li>أن يكون الملك تامًا، والمقدار الواجب ربع العشر (2.5%).</li>
          <li>مصارف الزكاة ثمانية ذكرها الله في سورة التوبة (الآية 60): الفقراء، والمساكين، والعاملون عليها، والمؤلفة قلوبهم، وفي الرقاب، والغارمون، وفي سبيل الله، وابن السبيل.</li>
          <li>هذه الحاسبة للتقريب، وفي الحالات الخاصة (الشركات، العقارات، الديون المتعثرة) يُرجع لأهل العلم أو دار الإفتاء.</li>
        </ol>
      </section>
    </div>
  );
};

export default Zakat;

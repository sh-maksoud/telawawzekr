import { useCallback, useEffect, useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { useLocalStorage } from "../../utils/storage";
import { scrollToEl } from "../../utils/scroll";
import "./Zakat.css";

const GOLD_NISAB = 85; // جرام ذهب عيار 24
const SILVER_NISAB = 595; // جرام فضة خالصة
const RATE = 0.025; // ربع العشر

const OUNCE = 31.1034768; // جرام في الأونصة
const CURRENCIES = [
  ["EGP", "جنيه مصري"],
  ["SAR", "ريال سعودي"],
  ["AED", "درهم إماراتي"],
  ["KWD", "دينار كويتي"],
  ["QAR", "ريال قطري"],
  ["BHD", "دينار بحريني"],
  ["OMR", "ريال عماني"],
  ["JOD", "دينار أردني"],
  ["MAD", "درهم مغربي"],
  ["DZD", "دينار جزائري"],
  ["TND", "دينار تونسي"],
  ["IQD", "دينار عراقي"],
  ["USD", "دولار أمريكي"],
  ["EUR", "يورو"],
  ["GBP", "جنيه إسترليني"],
  ["TRY", "ليرة تركية"],
];

// أسعار الذهب والفضة العالمية لحظيًا (gold-api.com) مع تحويل العملة (open.er-api.com)
const fetchMetalPrices = async (code) => {
  const getJson = (u) =>
    fetch(u, { cache: "no-store" }).then((r) => {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    });
  const [gold, silver, fx] = await Promise.all([
    getJson("https://api.gold-api.com/price/XAU"),
    getJson("https://api.gold-api.com/price/XAG"),
    code === "USD" ? Promise.resolve({ rates: { USD: 1 } }) : getJson("https://open.er-api.com/v6/latest/USD"),
  ]);
  const rate = fx.rates?.[code];
  if (!gold?.price || !silver?.price || !rate) throw new Error("bad data");
  return {
    gold: (gold.price / OUNCE) * rate,
    silver: (silver.price / OUNCE) * rate,
    at: gold.updatedAt || new Date().toISOString(),
  };
};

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
    code: "EGP",
    manual: false,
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
  const [flash, setFlash] = useState(false);
  const calculate = () => {
    document.activeElement?.blur?.();
    scrollToEl("zakat-result");
    setFlash(true);
    setTimeout(() => setFlash(false), 1400);
  };
  const set = (k) => (e) => setV({ ...v, [k]: e.target.value });
  const code = v.code || "EGP";
  const [live, setLive] = useState({ loading: false, error: false, at: null });

  // تحديث الأسعار تلقائيًا من الإنترنت
  const refresh = useCallback(
    async (silent = false) => {
      setLive((l) => ({ ...l, loading: true, error: false }));
      try {
        const p = await fetchMetalPrices(code);
        setV((cur) => ({
          ...cur,
          goldPrice: String(Math.round(p.gold * 100) / 100),
          silverPrice: String(Math.round(p.silver * 100) / 100),
          manual: false,
        }));
        setLive({ loading: false, error: false, at: p.at });
      } catch {
        setLive({ loading: false, error: true, at: null });
      }
    },
    [code, setV]
  );

  useEffect(() => {
    if (!v.manual) refresh(true);
    const t = setInterval(() => !v.manual && refresh(true), 5 * 60 * 1000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, v.manual]);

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
                <select
                  id="z-cur"
                  className="select"
                  value={code}
                  onChange={(e) => {
                    const c = CURRENCIES.find((x) => x[0] === e.target.value);
                    setV({ ...v, code: c[0], currency: c[1], manual: false });
                  }}
                >
                  {CURRENCIES.map(([c, n]) => (
                    <option key={c} value={c}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>
              <div className="field">
                <label htmlFor="z-gp">سعر جرام الذهب عيار 24</label>
                <input id="z-gp" className="input" inputMode="decimal" value={v.goldPrice} onChange={(e) => setV({ ...v, goldPrice: e.target.value, manual: true })} placeholder="مثال: 4500" />
              </div>
              <div className="field">
                <label htmlFor="z-sp">سعر جرام الفضة اليوم</label>
                <input id="z-sp" className="input" inputMode="decimal" value={v.silverPrice} onChange={(e) => setV({ ...v, silverPrice: e.target.value, manual: true })} placeholder="0" />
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
            <div className="live-price">
              {live.loading ? (
                <span>⏳ جارٍ جلب الأسعار...</span>
              ) : live.error ? (
                <span>⚠️ تعذر جلب الأسعار الآن، اكتبها يدويًا أو حاول مرة أخرى.</span>
              ) : v.manual ? (
                <span>✍️ تستخدم أسعارًا كتبتها بنفسك.</span>
              ) : (
                live.at && (
                  <span>
                    🟢 سعر عالمي لحظي • آخر تحديث {new Date(live.at).toLocaleTimeString("ar-EG", { hour: "numeric", minute: "2-digit" })}
                  </span>
                )
              )}
              <button type="button" className="btn btn-sm btn-outline" onClick={() => refresh(false)} disabled={live.loading}>
                🔄 تحديث الأسعار
              </button>
            </div>
            {goldPrice > 0 && (
              <div className="karat-grid">
                {[
                  ["عيار 24", goldPrice],
                  ["عيار 22", (goldPrice * 22) / 24],
                  ["عيار 21", (goldPrice * 21) / 24],
                  ["عيار 18", (goldPrice * 18) / 24],
                  ["الجنيه الذهب", ((goldPrice * 21) / 24) * 8],
                  ["الأونصة", goldPrice * OUNCE],
                  ["فضة (جرام)", silverPrice],
                ].map(([label, val]) =>
                  val > 0 ? (
                    <div key={label} className="karat-item">
                      <small>{label}</small>
                      <strong>{money(val, v.currency)}</strong>
                    </div>
                  ) : null
                )}
              </div>
            )}
            <p className="muted small" style={{ marginBottom: 0 }}>
              الأسعار المعروضة هي سعر البورصة العالمي محوّلًا لعملتك، وقد يختلف قليلًا عن سعر محلات الذهب؛ ويمكنك تعديله يدويًا. النصاب بالفضة أحوط للفقراء، وبالذهب أيسر على المزكي.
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
          <button type="button" className="btn btn-primary zakat-calc" onClick={calculate}>
            🧮 احسب الزكاة
          </button>
        </div>

        <aside className={`card zakat-result ${flash ? "flash" : ""}`} id="zakat-result">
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

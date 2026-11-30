import { useMemo, useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { ASMA } from "../../data/asmaAllah";
import { useCopy } from "../../context/ToastContext";
import { stripTashkeel, toArabicNumber } from "../../utils/quran";
import "./AsmaAllah.css";

const norm = (s) => stripTashkeel(s).replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

const AsmaAllah = () => {
  const [query, setQuery] = useState("");
  const copy = useCopy();

  const list = useMemo(() => {
    const q = norm(query.trim());
    return ASMA.map(([name, meaning], i) => ({ i, name, meaning })).filter(
      (x) => (!q || norm(x.name).includes(q) || norm(x.meaning).includes(q))
    );
  }, [query]);

  const today = ASMA[Math.floor(Date.now() / 86400000) % ASMA.length];

  return (
    <div className="container page">
      <PageHeader />

      <section className="asma-hero card">
        <p className="asma-hadith">
          قال ﷺ: «إنَّ لله تسعةً وتسعين اسمًا، مائةً إلا واحدًا، مَن أحصاها دخل الجنة» (متفق عليه). وإحصاؤها: حفظها، وفهم معانيها، والعمل بها، ودعاء الله بها ﴿وَلِلَّهِ الْأَسْمَاءُ الْحُسْنَىٰ فَادْعُوهُ بِهَا﴾.
        </p>
        <div className="asma-today">
          <span className="muted small">اسم اليوم</span>
          <strong>{today[0]}</strong>
          <small>{today[1]}</small>
        </div>
      </section>

      <div className="asma-tools">
        <div className="search-box">
          <input className="input" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="ابحث عن اسم أو معنى..." />
        </div>
      </div>

      <div className="asma-grid">
        {list.map((x) => {
          return (
            <article key={x.i} className="asma-card">
              <div className="asma-main">
                <span className="asma-num">{toArabicNumber(x.i + 1)}</span>
                <span className="asma-name">{x.name}</span>
                <span className="asma-meaning">{x.meaning}</span>
              </div>
              <div className="asma-actions">
                <button type="button" className="btn btn-sm btn-ghost" onClick={() => copy(`${x.name}: ${x.meaning}`)}>
                  📋 نسخ
                </button>
              </div>
            </article>
          );
        })}
      </div>
      {list.length === 0 && <p className="empty">لا توجد نتائج</p>}
      <p className="muted small center" style={{ marginTop: 16 }}>
        هذا السرد على المشهور في رواية الترمذي، وقد اختلف العلماء في تعيين الأسماء التسعة والتسعين، وأسماء الله تعالى أكثر من ذلك.
      </p>
    </div>
  );
};

export default AsmaAllah;

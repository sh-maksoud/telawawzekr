import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { PageHeader } from "../../components/layout/Layout";
import { useShare } from "../../context/ToastContext";
import { stripTashkeel } from "../../utils/quran";
import { dayNumber } from "../../utils/storage";
import "./QuranWords.css";

// معاني الكلمات الغريبة في القرآن (مراجعة: كل كلمة بموضعها الصحيح في المصحف)
const words = [
  { word: "الصَّمَدُ", meaning: "السيد الكامل الذي يُقصد في الحوائج كلها، ولا يحتاج إلى أحد", ref: "الإخلاص: 2" },
  { word: "كَلَالَةً", meaning: "من مات وليس له والد ولا ولد يرثه", ref: "النساء: 12" },
  { word: "لَيَسْتَفِزُّونَكَ", meaning: "ليُزعجونك ويستخفّونك ليُخرجوك", ref: "الإسراء: 76" },
  { word: "الْمَوْقُوذَةُ", meaning: "البهيمة التي ضُربت بعصا أو حجر حتى ماتت", ref: "المائدة: 3" },
  { word: "الْحُبُكِ", meaning: "الطرق المحكمة والخلق الحسن المتقن", ref: "الذاريات: 7" },
  { word: "الْوَدْقَ", meaning: "المطر", ref: "النور: 43" },
  { word: "أَوَّاهٌ", meaning: "كثير التأوّه والتضرع والدعاء خوفًا من الله", ref: "هود: 75" },
  { word: "يَزِفُّونَ", meaning: "يُسرعون في المشي", ref: "الصافات: 94" },
  { word: "الصَّدَفَيْنِ", meaning: "جانبا الجبلين المتقابلين", ref: "الكهف: 96" },
  { word: "تَلَهَّى", meaning: "تتشاغل وتُعرض", ref: "عبس: 10" },
  { word: "بَاسِقَاتٍ", meaning: "طويلات مرتفعات", ref: "ق: 10" },
  { word: "مَوْضُونَةٍ", meaning: "منسوجة ومشبّكة بإحكام", ref: "الواقعة: 15" },
  { word: "مِهَادًا", meaning: "فراشًا ممهدًا للاستقرار عليه", ref: "النبأ: 6" },
  { word: "الْغَاوُونَ", meaning: "الضالون عن طريق الحق", ref: "الشعراء: 94" },
  { word: "سَلْسَبِيلًا", meaning: "اسم عين في الجنة، ماؤها سهل عذب سلس في الحلق", ref: "الإنسان: 18" },
  { word: "هُزُوًا", meaning: "سخرية واستهزاء", ref: "البقرة: 67" },
  { word: "حَصَبُ", meaning: "وقود يُرمى به في النار", ref: "الأنبياء: 98" },
  { word: "دُحُورًا", meaning: "طردًا وإبعادًا", ref: "الصافات: 9" },
  { word: "كِفَاتًا", meaning: "وعاءً جامعًا يضم الأحياء على ظهرها والأموات في بطنها", ref: "المرسلات: 25" },
  { word: "النَّاصِيَةِ", meaning: "مقدمة شعر الرأس", ref: "العلق: 15" },
  { word: "أَكِنَّةً", meaning: "أغطية على القلوب", ref: "الأنعام: 25" },
  { word: "إِرَمَ", meaning: "اسم لقبيلة عاد الأولى", ref: "الفجر: 7" },
  { word: "الْبَأْسَاءِ", meaning: "الفقر والشدة", ref: "البقرة: 177" },
  { word: "تَبَّتْ", meaning: "خسرت وهلكت", ref: "المسد: 1" },
  { word: "جُفَاءً", meaning: "ما يرمي به السيل من الزبد فيذهب باطلًا", ref: "الرعد: 17" },
  { word: "حَصِيدًا", meaning: "محصودة مستأصلة كأنها لم تكن", ref: "يونس: 24" },
  { word: "رُجُومًا", meaning: "ما يُرمى ويُرجم به", ref: "الملك: 5" },
  { word: "زُبُرًا", meaning: "قطعًا وفرقًا وأحزابًا", ref: "المؤمنون: 53" },
  { word: "شَاكِلَتِهِ", meaning: "طريقته ومذهبه الذي يشاكل حاله", ref: "الإسراء: 84" },
  { word: "صَعِيدًا زَلَقًا", meaning: "أرضًا ملساء لا نبات فيها ولا يثبت عليها قدم", ref: "الكهف: 40" },
  { word: "ضِيزَى", meaning: "جائرة غير عادلة", ref: "النجم: 22" },
  { word: "الطَّاغُوتِ", meaning: "كل ما عُبد من دون الله وهو راضٍ", ref: "البقرة: 256" },
  { word: "عَسْعَسَ", meaning: "أقبل بظلامه أو أدبر", ref: "التكوير: 17" },
  { word: "الْغَائِطِ", meaning: "المكان المنخفض، كناية عن قضاء الحاجة", ref: "النساء: 43" },
  { word: "فَاقِرَةٌ", meaning: "داهية عظيمة تكسر فقار الظهر", ref: "القيامة: 25" },
  { word: "قِطْمِيرٍ", meaning: "القشرة الرقيقة التي على نواة التمر", ref: "فاطر: 13" },
  { word: "لِبَدًا", meaning: "جماعات متراكمة بعضها فوق بعض", ref: "الجن: 19" },
  { word: "مَحِيصًا", meaning: "مهربًا ومخلصًا", ref: "النساء: 121" },
  { word: "وَجِلَةٌ", meaning: "خائفة", ref: "المؤمنون: 60" },
  { word: "يُوزَعُونَ", meaning: "يُحبس أولهم على آخرهم حتى يجتمعوا", ref: "النمل: 17" },
  { word: "سِجِّيلٍ", meaning: "طين متحجر", ref: "الفيل: 4" },
  { word: "الْمَاعُونَ", meaning: "ما يُتعاون به ويُعار بين الناس من أدوات البيت ونحوها", ref: "الماعون: 7" },
  { word: "الْقَارِعَةُ", meaning: "اسم من أسماء يوم القيامة؛ لأنها تقرع القلوب بأهوالها", ref: "القارعة: 1" },
  { word: "غَسَّاقًا", meaning: "صديد أهل النار شديد البرودة والنتن", ref: "النبأ: 25" },
  { word: "الْعَرِمِ", meaning: "السد الذي كان يحبس الماء، أو السيل الشديد", ref: "سبأ: 16" },
  { word: "وَأَبًّا", meaning: "الكلأ والمرعى الذي تأكله البهائم", ref: "عبس: 31" },
  { word: "غَاسِقٍ", meaning: "الليل إذا أظلم واشتد ظلامه", ref: "الفلق: 3" },
  { word: "النَّفَّاثَاتِ", meaning: "الساحرات اللاتي ينفثن في العُقد", ref: "الفلق: 4" },
  { word: "الْخَنَّاسِ", meaning: "الشيطان الذي يتأخر ويختفي إذا ذُكر الله", ref: "الناس: 4" },
  { word: "كُفُوًا", meaning: "مكافئًا ومماثلًا", ref: "الإخلاص: 4" },
  { word: "شَانِئَكَ", meaning: "مُبغضك", ref: "الكوثر: 3" },
  { word: "مَسَدٍ", meaning: "ليف أو حبل مفتول فتلًا محكمًا", ref: "المسد: 5" },
  { word: "ضَبْحًا", meaning: "صوت أنفاس الخيل حين تعدو", ref: "العاديات: 1" },
  { word: "نَقْعًا", meaning: "غبارًا", ref: "العاديات: 4" },
  { word: "لَكَنُودٌ", meaning: "لكفور جحود لنعم ربه", ref: "العاديات: 6" },
  { word: "الْمَبْثُوثِ", meaning: "المتفرق المنتشر", ref: "القارعة: 4" },
  { word: "كَالْعِهْنِ", meaning: "كالصوف", ref: "القارعة: 5" },
  { word: "هُمَزَةٍ", meaning: "الذي يعيب الناس ويطعن فيهم", ref: "الهمزة: 1" },
  { word: "الْحُطَمَةِ", meaning: "النار التي تحطم كل ما يُلقى فيها", ref: "الهمزة: 4" },
  { word: "مُؤْصَدَةٌ", meaning: "مُطبقة مغلقة", ref: "الهمزة: 8" },
  { word: "أَبَابِيلَ", meaning: "جماعات متتابعة", ref: "الفيل: 3" },
  { word: "كَعَصْفٍ", meaning: "كورق الزرع اليابس", ref: "الفيل: 5" },
  { word: "يَدُعُّ", meaning: "يدفع بعنف وقسوة", ref: "الماعون: 2" },
  { word: "سَجَى", meaning: "سكن وأظلم", ref: "الضحى: 2" },
  { word: "قَلَى", meaning: "أبغض", ref: "الضحى: 3" },
  { word: "أَنْقَضَ", meaning: "أثقل", ref: "الشرح: 3" },
  { word: "فَانْصَبْ", meaning: "فاجتهد في العبادة", ref: "الشرح: 7" },
  { word: "سِينِينَ", meaning: "اسم لجبل الطور الذي كلّم الله عنده موسى", ref: "التين: 2" },
  { word: "الزَّبَانِيَةَ", meaning: "ملائكة العذاب", ref: "العلق: 18" },
  { word: "مُنْفَكِّينَ", meaning: "منتهين عن كفرهم وتاركين له", ref: "البينة: 1" },
  { word: "ضَرِيعٍ", meaning: "نبات ذو شوك يابس", ref: "الغاشية: 6" },
  { word: "وَنَمَارِقُ", meaning: "وسائد", ref: "الغاشية: 15" },
  { word: "وَزَرَابِيُّ", meaning: "بُسط فاخرة", ref: "الغاشية: 16" },
  { word: "بِمُصَيْطِرٍ", meaning: "بمتسلط عليهم تجبرهم على الإيمان", ref: "الغاشية: 22" },
  { word: "حِجْرٍ", meaning: "عقل", ref: "الفجر: 5" },
  { word: "جَابُوا", meaning: "قطعوا ونحتوا", ref: "الفجر: 9" },
  { word: "لَبِالْمِرْصَادِ", meaning: "يرقب أعمال العباد ويجازيهم", ref: "الفجر: 14" },
  { word: "لَمًّا", meaning: "أكلًا شديدًا جامعًا للحلال والحرام", ref: "الفجر: 19" },
  { word: "مَتْرَبَةٍ", meaning: "فقر شديد", ref: "البلد: 16" },
  { word: "دَسَّاهَا", meaning: "أخفاها وأخملها بالمعاصي", ref: "الشمس: 10" },
  { word: "فَدَمْدَمَ", meaning: "أطبق عليهم العذاب", ref: "الشمس: 14" },
  { word: "الرَّجْعِ", meaning: "المطر يرجع مرة بعد مرة", ref: "الطارق: 11" },
  { word: "سِجِّينٍ", meaning: "كتاب أعمال الفجار في أسفل سافلين", ref: "المطففين: 7" },
  { word: "عِلِّيِّينَ", meaning: "كتاب أعمال الأبرار في أعلى الجنة", ref: "المطففين: 18" },
  { word: "رَحِيقٍ", meaning: "شراب صافٍ من خمر الجنة", ref: "المطففين: 25" },
  { word: "تَسْنِيمٍ", meaning: "عين في الجنة عالية المكان", ref: "المطففين: 27" },
  { word: "كُوِّرَتْ", meaning: "لُفّت وذهب ضوؤها", ref: "التكوير: 1" },
  { word: "الْعِشَارُ", meaning: "النوق الحوامل", ref: "التكوير: 4" },
  { word: "سُجِّرَتْ", meaning: "أُوقدت فصارت نارًا", ref: "التكوير: 6" },
  { word: "الْمَوْءُودَةُ", meaning: "البنت التي دُفنت حية", ref: "التكوير: 8" },
  { word: "بِالْخُنَّسِ", meaning: "النجوم التي تختفي بالنهار", ref: "التكوير: 15" },
  { word: "وَقَضْبًا", meaning: "علفًا رطبًا للدواب", ref: "عبس: 28" },
  { word: "غُلْبًا", meaning: "عظيمة الأشجار ملتفة", ref: "عبس: 30" },
  { word: "الصَّاخَّةُ", meaning: "صيحة القيامة التي تصخ الآذان", ref: "عبس: 33" },
  { word: "بِالسَّاهِرَةِ", meaning: "على وجه الأرض بعد البعث", ref: "النازعات: 14" },
  { word: "دَحَاهَا", meaning: "بسطها ومهّدها", ref: "النازعات: 30" },
  { word: "أَلْفَافًا", meaning: "ملتفة الأشجار", ref: "النبأ: 16" },
  { word: "ثَجَّاجًا", meaning: "منصبًا بكثرة", ref: "النبأ: 14" },
  { word: "أَحْقَابًا", meaning: "دهورًا متتابعة لا تنقطع", ref: "النبأ: 23" },
  { word: "دِهَاقًا", meaning: "مملوءة", ref: "النبأ: 34" },
];

// البحث عن أي كلمة في القرآن كله، ثم عرض معناها من التفسير الميسر للآية
const removeHarakat = (t) => t.replace(/[ؐ-ًؚ-ٰٟۖ-ۭ]/g, "").trim();

const QuranSearch = ({ term }) => {
  const [state, setState] = useState({ status: "idle", matches: [], count: 0 });
  const [tafsir, setTafsir] = useState({});
  const share = useShare();

  useEffect(() => {
    const q = removeHarakat(term);
    if (q.length < 2) {
      setState({ status: "idle", matches: [], count: 0 });
      return;
    }
    setState((s) => ({ ...s, status: "loading" }));
    const t = setTimeout(() => {
      fetch(`https://api.alquran.cloud/v1/search/${encodeURIComponent(q)}/all/quran-simple-clean`)
        .then((r) => r.json())
        .then((j) => {
          const matches = j?.data?.matches || [];
          setState({ status: "done", matches: matches.slice(0, 30), count: j?.data?.count || 0 });
        })
        .catch(() => setState({ status: "error", matches: [], count: 0 }));
    }, 450);
    return () => clearTimeout(t);
  }, [term]);

  const loadTafsir = (n) => {
    if (tafsir[n]) return setTafsir((t) => ({ ...t, [n]: { ...t[n], open: !t[n].open } }));
    setTafsir((t) => ({ ...t, [n]: { open: true, text: "جاري التحميل..." } }));
    fetch(`https://api.alquran.cloud/v1/ayah/${n}/ar.muyassar`)
      .then((r) => r.json())
      .then((j) => setTafsir((t) => ({ ...t, [n]: { open: true, text: j.data.text } })))
      .catch(() => setTafsir((t) => ({ ...t, [n]: { open: true, text: "تعذر تحميل التفسير." } })));
  };

  if (state.status === "idle") return null;

  const highlight = (text) => {
    const q = removeHarakat(term);
    const parts = text.split(q);
    return parts.map((p, i) => (
      <span key={i}>
        {p}
        {i < parts.length - 1 && <mark>{q}</mark>}
      </span>
    ));
  };

  return (
    <section className="card quran-search">
      <h2 className="card-title">📖 «{removeHarakat(term)}» في القرآن الكريم</h2>
      {state.status === "loading" && <div className="spinner" />}
      {state.status === "error" && <p className="alert alert-danger">تعذر البحث، تحقق من الاتصال.</p>}
      {state.status === "done" && state.count === 0 && (
        <p className="muted">لم ترد هذه الكلمة بهذا الرسم في القرآن. جرّب كتابتها بدون «ال» أو بصيغة أخرى.</p>
      )}
      {state.status === "done" && state.count > 0 && (
        <>
          <p className="muted small">
            وردت في {state.count} آية{state.count > 30 ? " (تُعرض أول 30 نتيجة)" : ""}. اضغط «المعنى والتفسير» لمعرفة معناها في سياق الآية.
          </p>
          <ol className="search-results-list">
            {state.matches.map((m) => (
              <li key={m.number}>
                <p className="search-ayah">{highlight(m.text)}</p>
                <div className="row row-between">
                  <Link className="chip" to={`/quran/${m.surah.number}#ayah-${m.numberInSurah}`}>
                    {m.surah.name.replace(/^سُورَةُ\s*/, "سورة ")} — الآية {m.numberInSurah}
                  </Link>
                  <span className="row" style={{ gap: 4 }}>
                    <button type="button" className="btn btn-sm btn-outline" onClick={() => loadTafsir(m.number)}>
                      📘 المعنى والتفسير
                    </button>
                    <button type="button" className="btn btn-sm btn-ghost" onClick={() => share(`${m.text}\n[${m.surah.name}: ${m.numberInSurah}]`)}>
                      📤 مشاركة
                    </button>
                  </span>
                </div>
                {tafsir[m.number]?.open && <p className="tafsir-inline">{tafsir[m.number].text}</p>}
              </li>
            ))}
          </ol>
        </>
      )}
    </section>
  );
};

const QuranWords = () => {
  const [query, setQuery] = useState("");
  const share = useShare();
  const daily = words[dayNumber() % words.length];

  const list = useMemo(() => {
    const q = stripTashkeel(query.trim());
    if (!q) return words;
    return words.filter((w) => stripTashkeel(w.word).includes(q) || stripTashkeel(w.meaning).includes(q) || w.ref.includes(query.trim()));
  }, [query]);

  return (
    <div className="container page">
      <PageHeader />

      <div className="card card-accent word-of-day">
        <span className="chip chip-accent">كلمة اليوم</span>
        <p className="word">{daily.word}</p>
        <p>{daily.meaning}</p>
        <span className="muted small">📖 {daily.ref}</span>
      </div>

      <div className="search-box" style={{ margin: "20px 0 8px" }}>
        <input
          className="input search-big"
          placeholder="اكتب أي كلمة من القرآن لمعرفة معناها ومواضعها..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <p className="muted small" style={{ marginBottom: 16 }}>
        يبحث في قاموس الكلمات الغريبة أدناه، وفي القرآن الكريم كله مع التفسير الميسر لكل آية.
      </p>

      <QuranSearch term={query} />

      {query.trim() && <h2 className="section-title">من قاموس الكلمات الغريبة ({list.length})</h2>}

      <div className="grid grid-3">
        {list.map((w) => (
          <article key={w.word} className="card word-card">
            <p className="word">{w.word}</p>
            <p className="meaning">{w.meaning}</p>
            <div className="row row-between">
              <span className="chip">📖 {w.ref}</span>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => share(`كلمة: ${w.word}\nالمعنى: ${w.meaning}\nالموضع: ${w.ref}`)}>
                📤 مشاركة
              </button>
            </div>
          </article>
        ))}
      </div>
      {list.length === 0 && <p className="empty">لا توجد الكلمة في القاموس، راجع نتائج البحث في القرآن أعلاه.</p>}
      <p className="muted small center" style={{ marginTop: 20 }}>
        المعاني مختصرة من كتب غريب القرآن والتفسير الميسر.
      </p>
    </div>
  );
};

export default QuranWords;

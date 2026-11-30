import { useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { Illustration } from "./Illustrations";
import "./WuduPrayer.css";

const guides = {
  wudu: {
    title: "صفة الوضوء",
    icon: "💧",
    steps: [
      { img: "heart", title: "النية", description: "أن تنوي بقلبك رفع الحدث والوضوء للصلاة، ومحل النية القلب ولا يُشرع التلفظ بها." },
      { img: "bismillah", title: "التسمية", description: "تقول: «بسم الله» عند بدء الوضوء." },
      { img: "hands", title: "غسل الكفين", description: "اغسل كفيك ثلاث مرات." },
      { img: "mouth-nose", title: "المضمضة والاستنشاق", description: "خذ الماء بيمينك فتمضمض واستنشق واستنثر بشمالك، ثلاث مرات." },
      { img: "face", title: "غسل الوجه", description: "اغسل وجهك ثلاث مرات، من منابت شعر الرأس إلى أسفل الذقن طولًا، ومن الأذن إلى الأذن عرضًا." },
      { img: "arms", title: "غسل اليدين إلى المرفقين", description: "اغسل يدك اليمنى من أطراف الأصابع إلى المرفق مع إدخاله ثلاثًا، ثم اليسرى كذلك." },
      { img: "head", title: "مسح الرأس", description: "امسح رأسك مرة واحدة: تبدأ بمقدمه حتى قفاك ثم تردهما إلى المكان الذي بدأت منه." },
      { img: "ears", title: "مسح الأذنين", description: "أدخل السبابتين في صماخ الأذنين وامسح بالإبهامين ظاهرهما، مرة واحدة." },
      { img: "feet", title: "غسل القدمين إلى الكعبين", description: "اغسل القدم اليمنى إلى الكعبين مع إدخالهما ثلاثًا، ثم اليسرى كذلك، مع تخليل الأصابع." },
      {
        img: "dua", title: "الدعاء بعد الوضوء",
        description: "«أشهد أن لا إله إلا الله وحده لا شريك له، وأشهد أن محمدًا عبده ورسوله» (مسلم)، «اللهم اجعلني من التوابين واجعلني من المتطهرين» (الترمذي).",
      },
    ],
    note: "فرائض الوضوء: غسل الوجه، وغسل اليدين إلى المرفقين، ومسح الرأس، وغسل الرجلين إلى الكعبين، والترتيب والموالاة. والتثليث سنة، والواجب مرة واحدة.",
  },
  prayer: {
    title: "صفة الصلاة",
    icon: "🕌",
    steps: [
      { img: "qibla", title: "استقبال القبلة والنية", description: "تتوجه إلى القبلة بعد الطهارة وستر العورة ودخول الوقت، وتنوي الصلاة بقلبك." },
      { img: "takbir", title: "تكبيرة الإحرام", description: "ترفع يديك حذو منكبيك أو أذنيك وتقول: «الله أكبر»، ثم تضع اليد اليمنى على اليسرى على صدرك." },
      { img: "qiyam", title: "دعاء الاستفتاح", description: "مثل: «سبحانك اللهم وبحمدك، وتبارك اسمك، وتعالى جدك، ولا إله غيرك»." },
      { img: "qiyam", title: "الاستعاذة والفاتحة", description: "تقول: «أعوذ بالله من الشيطان الرجيم، بسم الله الرحمن الرحيم» ثم تقرأ الفاتحة، وهي ركن في كل ركعة." },
      { img: "qiyam", title: "قراءة ما تيسر", description: "تقرأ سورة أو آيات بعد الفاتحة في الركعتين الأوليين." },
      { img: "ruku", title: "الركوع", description: "تكبّر وتركع جاعلًا ظهرك مستويًا ويديك على ركبتيك، وتقول: «سبحان ربي العظيم» ثلاثًا." },
      { img: "itidal", title: "الرفع من الركوع", description: "ترفع قائلًا: «سمع الله لمن حمده»، فإذا اعتدلت قلت: «ربنا ولك الحمد»." },
      { img: "sujud", title: "السجود", description: "تكبّر وتسجد على الأعضاء السبعة: الجبهة مع الأنف، والكفين، والركبتين، وأطراف القدمين، وتقول: «سبحان ربي الأعلى» ثلاثًا." },
      { img: "jalsa", title: "الجلوس بين السجدتين", description: "ترفع مكبرًا وتجلس مطمئنًا وتقول: «رب اغفر لي، رب اغفر لي»، ثم تسجد السجدة الثانية." },
      { img: "qiyam", title: "الركعة الثانية", description: "تقوم مكبرًا وتصنع كما صنعت في الركعة الأولى." },
      {
        img: "tashahhud", title: "التشهد",
        description: "تجلس بعد الركعة الثانية وتقرأ: «التحيات لله والصلوات والطيبات، السلام عليك أيها النبي ورحمة الله وبركاته، السلام علينا وعلى عباد الله الصالحين، أشهد أن لا إله إلا الله، وأشهد أن محمدًا عبده ورسوله». وفي الصلاة الثلاثية والرباعية تقوم بعده لإكمال الركعات.",
      },
      { img: "tashahhud", title: "الصلاة الإبراهيمية والدعاء", description: "في التشهد الأخير تصلي على النبي ﷺ بالصلاة الإبراهيمية، ثم تستعيذ من عذاب جهنم وعذاب القبر وتدعو بما شئت." },
      { img: "taslim", title: "التسليم", description: "تلتفت يمينًا قائلًا: «السلام عليكم ورحمة الله»، ثم يسارًا كذلك." },
    ],
    note: "عدد ركعات الفرائض: الفجر ركعتان، الظهر أربع، العصر أربع، المغرب ثلاث، العشاء أربع.",
  },
};

function WuduPrayer() {
  const [mode, setMode] = useState("wudu");
  const [step, setStep] = useState(0);
  const [showAll, setShowAll] = useState(false);
  const guide = guides[mode];
  const s = guide.steps[step];

  const switchMode = (m) => {
    setMode(m);
    setStep(0);
  };

  return (
    <div className="container container-narrow page">
      <PageHeader />

      <div className="tabs sticky-tabs">
        {Object.entries(guides).map(([key, g]) => (
          <button key={key} type="button" className={`tab ${mode === key ? "active" : ""}`} onClick={() => switchMode(key)}>
            {g.icon} {g.title}
          </button>
        ))}
        <button type="button" className={`tab ${showAll ? "active" : ""}`} onClick={() => setShowAll((v) => !v)} style={{ marginInlineStart: "auto" }}>
          {showAll ? "عرض خطوة بخطوة" : "عرض كل الخطوات"}
        </button>
      </div>

      {showAll ? (
        <ol className="steps-all">
          {guide.steps.map((x, i) => (
            <li key={x.title} className="card">
              <span className="step-badge">{i + 1}</span>
              <Illustration type={x.img} kind={mode === "wudu" ? "wudu" : "prayer"} />
              <div>
                <h3>{x.title}</h3>
                <p>{x.description}</p>
              </div>
            </li>
          ))}
        </ol>
      ) : (
        <div className="card step-card">
          <div className="progress">
            <span style={{ width: `${((step + 1) / guide.steps.length) * 100}%` }} />
          </div>
          <p className="muted small center" style={{ marginTop: 8 }}>
            الخطوة {step + 1} من {guide.steps.length}
          </p>
          <div className="step-body">
            <Illustration type={s.img} kind={mode === "wudu" ? "wudu" : "prayer"} />
            <span className="step-badge big">{step + 1}</span>
            <h2>{s.title}</h2>
            <p>{s.description}</p>
          </div>
          <div className="row" style={{ justifyContent: "space-between" }}>
            <button type="button" className="btn btn-outline" onClick={() => setStep(step - 1)} disabled={step === 0}>
              → السابق
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setStep(step + 1)} disabled={step === guide.steps.length - 1}>
              التالي ←
            </button>
          </div>
        </div>
      )}

      <div className="alert" style={{ marginTop: 16 }}>
        📌 {guide.note}
      </div>
    </div>
  );
}

export default WuduPrayer;

import { useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { SCENES } from "./HajjScenes";
import "./HajjUmrahDetails.css";

const content = {
  umrah: {
    title: "مناسك العمرة",
    intro: "العمرة أربعة أعمال: الإحرام، والطواف، والسعي، والحلق أو التقصير. وتصح في أي وقت من السنة.",
    steps: [
      {
        title: "الإحرام من الميقات",
        text: "يغتسل ويتطيب في بدنه، ويلبس الرجل إزارًا ورداءً أبيضين، وتلبس المرأة ثيابها الساترة دون نقاب أو قفازين، ثم ينوي العمرة قائلًا: «لبيك عمرة».",
      },
      {
        title: "التلبية",
        text: "يردد: «لبيك اللهم لبيك، لبيك لا شريك لك لبيك، إن الحمد والنعمة لك والملك، لا شريك لك» حتى يبدأ الطواف.",
      },
      {
        title: "الطواف بالكعبة",
        text: "يطوف سبعة أشواط يبدأ كل شوط من الحجر الأسود ويجعل الكعبة عن يساره، ويقول عند البدء: «بسم الله والله أكبر»، ويُسن للرجل الاضطباع والرمل في الأشواط الثلاثة الأولى.",
      },
      { title: "ركعتا الطواف", text: "يصلي ركعتين خلف مقام إبراهيم إن تيسر، أو في أي مكان من المسجد." },
      {
        title: "السعي بين الصفا والمروة",
        text: "يسعى سبعة أشواط تبدأ بالصفا وتنتهي بالمروة، ويُسن للرجل الإسراع بين العلمين الأخضرين، ويكثر من الذكر والدعاء.",
      },
      { title: "الحلق أو التقصير", text: "يحلق الرجل رأسه أو يقصّر من جميع شعره، والحلق أفضل، وتقصّر المرأة من أطراف شعرها قدر أنملة. وبذلك تمت العمرة وحلّ له كل ما حُرّم عليه بالإحرام." },
    ],
    images: [
      { src: "/images/صفة-العمرة.jpg", alt: "صفة العمرة" },
      { src: "/images/ihraam.jpg", alt: "لباس الإحرام" },
    ],
    video: "https://www.youtube.com/embed/IUjFKJGa9Jw",
  },
  hajj: {
    title: "مناسك الحج (التمتع)",
    intro: "الحج ركن الإسلام الخامس على المستطيع مرة في العمر. وصفة التمتع: أن يحرم بالعمرة في أشهر الحج ثم يتحلل، ثم يحرم بالحج يوم التروية.",
    steps: [
      { title: "اليوم الثامن (يوم التروية)", text: "يحرم بالحج من مكانه ضحى، ويتوجه إلى منى فيصلي فيها الظهر والعصر والمغرب والعشاء والفجر قصرًا بلا جمع." },
      {
        title: "اليوم التاسع (يوم عرفة)",
        text: "يسير إلى عرفة بعد طلوع الشمس، ويصلي الظهر والعصر جمعًا وقصرًا، ويقف بها متفرغًا للدعاء حتى غروب الشمس، والوقوف بعرفة هو ركن الحج الأعظم.",
      },
      { title: "ليلة المزدلفة", text: "بعد الغروب ينصرف إلى مزدلفة فيصلي المغرب والعشاء جمعًا، ويبيت بها حتى يصلي الفجر، ويُرخّص للضعفة الانصراف بعد منتصف الليل." },
      {
        title: "اليوم العاشر (يوم النحر)",
        text: "يرمي جمرة العقبة بسبع حصيات، ثم يذبح الهدي، ثم يحلق أو يقصّر، ثم يطوف طواف الإفاضة ويسعى سعي الحج. وبعد الرمي والحلق يتحلل التحلل الأول.",
      },
      {
        title: "أيام التشريق (11 و12 و13)",
        text: "يبيت بمنى ويرمي الجمرات الثلاث بعد الزوال كل يوم: الصغرى ثم الوسطى ثم الكبرى، كل واحدة بسبع حصيات. ومن تعجّل خرج يوم 12 قبل الغروب.",
      },
      { title: "طواف الوداع", text: "آخر أعمال الحج قبل السفر من مكة، ويسقط عن الحائض والنفساء." },
    ],
    note: "من لم يجد الهدي صام ثلاثة أيام في الحج وسبعة إذا رجع إلى أهله.",
    images: [
      { src: "/images/صفة-الحج.jpg", alt: "صفة الحج" },
      { src: "/images/hajj.jpeg", alt: "الحج" },
    ],
    video: "https://www.youtube.com/embed/x071Eb_d_KU",
  },
};

const HajjUmrahDetails = () => {
  const [active, setActive] = useState("umrah");
  const c = content[active];

  return (
    <div className="container container-narrow page">
      <PageHeader />
      <div className="tabs sticky-tabs">
        <button type="button" className={`tab ${active === "umrah" ? "active" : ""}`} onClick={() => setActive("umrah")}>
          🕋 العمرة
        </button>
        <button type="button" className={`tab ${active === "hajj" ? "active" : ""}`} onClick={() => setActive("hajj")}>
          🐪 الحج
        </button>
      </div>

      <article className="card">
        <h2 className="card-title" style={{ fontSize: "1.35rem" }}>
          {c.title}
        </h2>
        <p className="alert alert-info">{c.intro}</p>
        <ol className="timeline">
          {c.steps.map((s, i) => (
            <li key={s.title}>
              <span className="timeline-dot">{i + 1}</span>
              <div>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        {c.note && <p className="alert">📌 {c.note}</p>}
      </article>

      <h2 className="section-title">صور توضيحية</h2>
      <div className="hajj-scenes">
        {SCENES[active].map(({ C: Scene, title }) => (
          <figure key={title} className="hajj-scene">
            <Scene />
            <figcaption>{title}</figcaption>
          </figure>
        ))}
      </div>

      <h2 className="section-title">شرح بالفيديو</h2>
      <div className="video-wrap">
        <iframe
          key={c.video}
          src={c.video}
          title={c.title}
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />
      </div>
    </div>
  );
};

export default HajjUmrahDetails;

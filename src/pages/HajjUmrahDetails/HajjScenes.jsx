// رسوم توضيحية مبسطة لمناسك العمرة والحج (SVG داخل الموقع، تعمل دائمًا وبدون إنترنت)
const C = {
  sky: "#e8f3ef",
  sand: "#efe3c8",
  kaaba: "#1d1d1d",
  gold: "#d4a62a",
  green: "#0f7a5a",
  white: "#ffffff",
  stone: "#c9c1b0",
  tent: "#f7f7f2",
};

const Frame = ({ children, title }) => (
  <svg viewBox="0 0 320 200" role="img" aria-label={title}>
    <rect width="320" height="200" rx="14" fill={C.sky} />
    {children}
  </svg>
);

const Person = ({ x, y, s = 1, ihram = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <circle cx="0" cy="-26" r="6" fill="#c98f6b" />
    <path d="M-8 -18 Q0 -22 8 -18 L9 6 L-9 6 Z" fill={ihram ? C.white : "#5c7c8a"} stroke="#cfd8d3" strokeWidth="1" />
    <path d="M-8 -18 L8 0" stroke="#dfe7e3" strokeWidth="3" />
    <rect x="-7" y="6" width="5" height="12" rx="2" fill="#c98f6b" />
    <rect x="2" y="6" width="5" height="12" rx="2" fill="#c98f6b" />
  </g>
);

const Kaaba = ({ x = 160, y = 100, w = 54 }) => (
  <g>
    <rect x={x - w / 2} y={y - w / 2} width={w} height={w} rx="3" fill={C.kaaba} />
    <rect x={x - w / 2} y={y - w / 2 + 12} width={w} height="7" fill={C.gold} />
    <rect x={x + w / 6} y={y + 2} width="9" height="16" rx="1.5" fill={C.gold} />
  </g>
);

export const IhramScene = () => (
  <Frame title="الإحرام والتلبية">
    <rect y="150" width="320" height="50" fill={C.sand} />
    <Person x={110} y={150} s={1.8} />
    <Person x={200} y={150} s={1.8} />
    <text x="160" y="40" textAnchor="middle" fontSize="15" fill={C.green} fontWeight="700">
      لبيك اللهم لبيك
    </text>
    <text x="160" y="190" textAnchor="middle" fontSize="12" fill="#6b5e45">
      الإحرام من الميقات بإزار ورداء أبيضين
    </text>
  </Frame>
);

export const TawafScene = () => (
  <Frame title="الطواف حول الكعبة">
    <ellipse cx="160" cy="105" rx="135" ry="80" fill="#f4f1ea" />
    <ellipse cx="160" cy="105" rx="105" ry="60" fill="none" stroke={C.green} strokeWidth="2" strokeDasharray="6 6" />
    <path d="M262 95 l8 10 l-12 2" fill="none" stroke={C.green} strokeWidth="2.5" />
    <Kaaba />
    {[0, 50, 100, 160, 210, 260, 310].map((a) => {
      const r = (a * Math.PI) / 180;
      return <Person key={a} x={160 + 105 * Math.cos(r)} y={112 + 60 * Math.sin(r)} s={0.8} />;
    })}
    <text x="160" y="192" textAnchor="middle" fontSize="12" fill="#6b5e45">
      سبعة أشواط والكعبة عن يسارك
    </text>
  </Frame>
);

export const SaiScene = () => (
  <Frame title="السعي بين الصفا والمروة">
    <rect y="120" width="320" height="80" fill="#f4f1ea" />
    <path d="M10 130 Q35 70 70 130 Z" fill={C.stone} />
    <path d="M250 130 Q285 75 310 130 Z" fill={C.stone} />
    <text x="40" y="150" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.green}>
      الصفا
    </text>
    <text x="280" y="150" textAnchor="middle" fontSize="13" fontWeight="700" fill={C.green}>
      المروة
    </text>
    <rect x="135" y="40" width="50" height="8" rx="4" fill="#3fbf7f" />
    <text x="160" y="35" textAnchor="middle" fontSize="10" fill="#2f7d55">
      العلمان الأخضران
    </text>
    <path d="M80 112 H240" stroke={C.green} strokeWidth="2" strokeDasharray="5 5" />
    <path d="M232 106 l10 6 l-10 6" fill="none" stroke={C.green} strokeWidth="2" />
    <Person x={120} y={115} s={1.1} />
    <Person x={190} y={115} s={1.1} />
    <text x="160" y="185" textAnchor="middle" fontSize="12" fill="#6b5e45">
      سبعة أشواط تبدأ بالصفا وتنتهي بالمروة
    </text>
  </Frame>
);

export const HalqScene = () => (
  <Frame title="الحلق أو التقصير">
    <circle cx="110" cy="95" r="42" fill="#c98f6b" />
    <path d="M70 80 Q110 40 150 80" fill="none" stroke="#3b2a20" strokeWidth="6" strokeDasharray="3 5" />
    <g transform="translate(200 70) rotate(25)">
      <circle cx="0" cy="0" r="10" fill="none" stroke="#555" strokeWidth="4" />
      <circle cx="0" cy="28" r="10" fill="none" stroke="#555" strokeWidth="4" />
      <path d="M8 6 L50 -14 M8 22 L50 42" stroke="#888" strokeWidth="5" strokeLinecap="round" />
    </g>
    <text x="160" y="175" textAnchor="middle" fontSize="13" fill={C.green} fontWeight="700">
      الحلق أفضل للرجال، والمرأة تقصّر قدر أنملة
    </text>
  </Frame>
);

export const MinaScene = () => (
  <Frame title="منى">
    <rect y="140" width="320" height="60" fill={C.sand} />
    <path d="M0 140 L60 70 L120 140 Z M180 140 L250 60 L320 140 Z" fill="#d9cdb0" />
    {[30, 90, 150, 210, 270].map((x) => (
      <g key={x}>
        <path d={`M${x - 22} 150 L${x} 118 L${x + 22} 150 Z`} fill={C.tent} stroke="#d8d3c4" />
      </g>
    ))}
    <text x="160" y="40" textAnchor="middle" fontSize="15" fontWeight="700" fill={C.green}>
      منى — يوم التروية والمبيت أيام التشريق
    </text>
    <text x="160" y="185" textAnchor="middle" fontSize="12" fill="#6b5e45">
      خيام الحجاج في منى
    </text>
  </Frame>
);

export const ArafatScene = () => (
  <Frame title="الوقوف بعرفة">
    <rect y="135" width="320" height="65" fill={C.sand} />
    <path d="M110 135 Q160 50 210 135 Z" fill="#cdbf9f" />
    <rect x="156" y="62" width="8" height="26" fill={C.white} />
    <circle cx="270" cy="45" r="16" fill="#f4c542" />
    <Person x={80} y={160} s={1.2} />
    <Person x={240} y={160} s={1.2} />
    <text x="160" y="30" textAnchor="middle" fontSize="15" fontWeight="700" fill={C.green}>
      «الحج عرفة» — التاسع من ذي الحجة
    </text>
    <text x="160" y="192" textAnchor="middle" fontSize="12" fill="#6b5e45">
      جبل الرحمة والدعاء حتى غروب الشمس
    </text>
  </Frame>
);

export const MuzdalifahScene = () => (
  <Frame title="المبيت بمزدلفة">
    <rect width="320" height="200" rx="14" fill="#1f2d4a" />
    <circle cx="260" cy="45" r="16" fill="#f5f1d8" />
    <circle cx="250" cy="40" r="15" fill="#1f2d4a" />
    {[[40, 30], [90, 55], [150, 25], [200, 60], [300, 90], [20, 90]].map(([x, y]) => (
      <circle key={`${x}-${y}`} cx={x} cy={y} r="1.8" fill="#fff" />
    ))}
    <rect y="140" width="320" height="60" fill="#5b5140" />
    {[60, 90, 120, 150, 180, 210, 240].map((x, i) => (
      <circle key={x} cx={x} cy={160 + (i % 2) * 6} r="5" fill="#9c917c" />
    ))}
    <text x="160" y="125" textAnchor="middle" fontSize="14" fontWeight="700" fill="#f5f1d8">
      المبيت بمزدلفة وجمع الحصى
    </text>
  </Frame>
);

export const JamaratScene = () => (
  <Frame title="رمي الجمرات">
    <rect y="150" width="320" height="50" fill="#e4e0d6" />
    {[70, 160, 250].map((x, i) => (
      <g key={x}>
        <rect x={x - 14} y={150 - (40 + i * 10)} width="28" height={40 + i * 10} rx="4" fill="#8f8a80" />
        <ellipse cx={x} cy="152" rx="30" ry="7" fill="#b9b3a6" />
      </g>
    ))}
    {[0, 1, 2, 3].map((i) => (
      <circle key={i} cx={210 + i * 9} cy={70 - i * 6} r="3" fill="#6d665a" />
    ))}
    <text x="160" y="35" textAnchor="middle" fontSize="15" fontWeight="700" fill={C.green}>
      رمي الجمرات بسبع حصيات مع التكبير
    </text>
    <text x="160" y="190" textAnchor="middle" fontSize="12" fill="#6b5e45">
      الصغرى • الوسطى • الكبرى (العقبة)
    </text>
  </Frame>
);

export const SCENES = {
  umrah: [
    { C: IhramScene, title: "١. الإحرام والتلبية" },
    { C: TawafScene, title: "٢. الطواف" },
    { C: SaiScene, title: "٣. السعي" },
    { C: HalqScene, title: "٤. الحلق أو التقصير" },
  ],
  hajj: [
    { C: MinaScene, title: "منى" },
    { C: ArafatScene, title: "عرفة" },
    { C: MuzdalifahScene, title: "مزدلفة" },
    { C: JamaratScene, title: "رمي الجمرات" },
    { C: TawafScene, title: "طواف الإفاضة" },
    { C: SaiScene, title: "السعي" },
  ],
};

// رسومات توضيحية بسيطة (SVG) لخطوات الوضوء وهيئات الصلاة — مرسومة خصيصًا للموقع
const SKIN = "#e7bf98";
const SKIN_DARK = "#cf9f74";
const WATER = "#2b9be0";
const CLOTH = "var(--primary)";
const CLOTH_DARK = "var(--primary-700)";
const MAT = "var(--accent)";

const Drop = ({ x, y, s = 1 }) => (
  <path
    d={`M${x} ${y} c ${-4 * s} ${6 * s} ${-6 * s} ${9 * s} ${-6 * s} ${12 * s} a ${6 * s} ${6 * s} 0 0 0 ${12 * s} 0 c 0 ${-3 * s} ${-2 * s} ${-6 * s} ${-6 * s} ${-12 * s} z`}
    fill={WATER}
    opacity="0.9"
  />
);

const Mat = () => <rect x="30" y="170" width="180" height="10" rx="5" fill={MAT} opacity="0.85" />;

const Limb = ({ d, w = 12, c = CLOTH_DARK }) => <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />;

// ===================== هيئات الصلاة =====================
const StandingBody = () => (
  <>
    <path d="M94 74 Q120 64 146 74 L154 170 L86 170 Z" fill={CLOTH} />
    <circle cx="120" cy="48" r="17" fill={SKIN} />
    <path d="M103 44 a17 17 0 0 1 34 0 z" fill="#fff" stroke="#ddd" />
  </>
);

const poses = {
  qibla: (
    <>
      <Mat />
      <StandingBody />
      <Limb d="M98 82 L92 140" />
      <Limb d="M142 82 L148 140" />
      <circle cx="92" cy="144" r="6" fill={SKIN} />
      <circle cx="148" cy="144" r="6" fill={SKIN} />
      <g transform="translate(176 40)">
        <rect width="34" height="34" fill="#222" rx="2" />
        <rect y="8" width="34" height="5" fill="#d8b25a" />
      </g>
      <path d="M170 92 l-14 0 m6 -6 l-6 6 l6 6" stroke="var(--muted)" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  ),
  takbir: (
    <>
      <Mat />
      <StandingBody />
      <Limb d="M100 82 L90 52" />
      <Limb d="M140 82 L150 52" />
      <rect x="83" y="38" width="12" height="16" rx="5" fill={SKIN} />
      <rect x="145" y="38" width="12" height="16" rx="5" fill={SKIN} />
      <text x="120" y="22" textAnchor="middle" fontSize="15" fontWeight="700" fill="var(--primary)">الله أكبر</text>
    </>
  ),
  qiyam: (
    <>
      <Mat />
      <StandingBody />
      <Limb d="M98 82 Q100 104 118 104" />
      <Limb d="M142 82 Q140 100 124 100" />
      <ellipse cx="121" cy="101" rx="11" ry="6" fill={SKIN} />
    </>
  ),
  ruku: (
    <>
      <Mat />
      <rect x="132" y="104" width="22" height="66" rx="8" fill={CLOTH} />
      <rect x="62" y="92" width="92" height="26" rx="13" fill={CLOTH} />
      <circle cx="56" cy="104" r="15" fill={SKIN} />
      <path d="M44 98 a15 15 0 0 1 14 -9 l2 14 z" fill="#fff" />
      <Limb d="M88 112 L134 138" />
      <circle cx="137" cy="140" r="7" fill={SKIN} />
      <text x="120" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--primary)">سبحان ربي العظيم</text>
    </>
  ),
  itidal: (
    <>
      <Mat />
      <StandingBody />
      <Limb d="M98 82 L92 140" />
      <Limb d="M142 82 L148 140" />
      <circle cx="92" cy="144" r="6" fill={SKIN} />
      <circle cx="148" cy="144" r="6" fill={SKIN} />
      <text x="120" y="20" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--primary)">ربنا ولك الحمد</text>
    </>
  ),
  sujud: (
    <>
      <Mat />
      <Limb d="M84 150 L146 118" w={28} c={CLOTH} />
      <Limb d="M148 120 L156 162" w={24} c={CLOTH} />
      <Limb d="M156 164 L196 166" w={16} c={CLOTH_DARK} />
      <circle cx="68" cy="156" r="14" fill={SKIN} />
      <Limb d="M96 146 L88 166" w={10} />
      <ellipse cx="84" cy="168" rx="9" ry="4" fill={SKIN} />
      <text x="120" y="60" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--primary)">سبحان ربي الأعلى</text>
    </>
  ),
  jalsa: (
    <>
      <Mat />
      <Limb d="M104 164 L160 164" w={18} c={CLOTH_DARK} />
      <Limb d="M110 152 L156 150" w={22} c={CLOTH} />
      <path d="M126 152 L136 92 Q140 82 150 92 L160 152 Z" fill={CLOTH} />
      <circle cx="142" cy="70" r="16" fill={SKIN} />
      <path d="M126 66 a16 16 0 0 1 32 0 z" fill="#fff" stroke="#ddd" />
      <Limb d="M136 100 L116 146" />
      <ellipse cx="113" cy="148" rx="9" ry="5" fill={SKIN} />
      <text x="110" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--primary)">رب اغفر لي</text>
    </>
  ),
  tashahhud: (
    <>
      <Mat />
      <Limb d="M104 164 L160 164" w={18} c={CLOTH_DARK} />
      <Limb d="M110 152 L156 150" w={22} c={CLOTH} />
      <path d="M126 152 L136 92 Q140 82 150 92 L160 152 Z" fill={CLOTH} />
      <circle cx="142" cy="70" r="16" fill={SKIN} />
      <path d="M126 66 a16 16 0 0 1 32 0 z" fill="#fff" stroke="#ddd" />
      <Limb d="M136 100 L116 146" />
      <ellipse cx="113" cy="148" rx="9" ry="5" fill={SKIN} />
      <Limb d="M110 146 L104 130" w={4} c={SKIN_DARK} />
      <text x="100" y="34" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--primary)">التحيات لله</text>
    </>
  ),
  taslim: (
    <>
      <Mat />
      <Limb d="M104 164 L160 164" w={18} c={CLOTH_DARK} />
      <Limb d="M110 152 L156 150" w={22} c={CLOTH} />
      <path d="M126 152 L136 92 Q140 82 150 92 L160 152 Z" fill={CLOTH} />
      <circle cx="142" cy="70" r="16" fill={SKIN} />
      <path d="M126 66 a16 16 0 0 1 32 0 z" fill="#fff" stroke="#ddd" />
      <Limb d="M136 100 L116 146" />
      <ellipse cx="113" cy="148" rx="9" ry="5" fill={SKIN} />
      <path d="M170 64 q16 6 22 -6 m0 0 l-8 -2 m8 2 l2 8" stroke="var(--accent)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M114 64 q-16 6 -22 -6 m0 0 l8 -2 m-8 2 l-2 8" stroke="var(--accent)" strokeWidth="3" fill="none" strokeLinecap="round" />
      <text x="120" y="28" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--primary)">السلام عليكم ورحمة الله</text>
    </>
  ),
};

// ===================== الوضوء =====================
const Bust = ({ hi }) => (
  <>
    <path d="M60 196 Q60 140 120 134 Q180 140 180 196 Z" fill={CLOTH} />
    <rect x="110" y="112" width="20" height="26" fill={SKIN_DARK} />
    <ellipse cx="80" cy="84" rx="7" ry="11" fill={hi === "ears" ? WATER : SKIN_DARK} />
    <ellipse cx="160" cy="84" rx="7" ry="11" fill={hi === "ears" ? WATER : SKIN_DARK} />
    <ellipse cx="120" cy="80" rx="40" ry="46" fill={SKIN} stroke={hi === "face" ? WATER : "none"} strokeWidth="6" />
    <path d="M80 70 Q84 30 120 30 Q156 30 160 70 Q150 44 120 44 Q90 44 80 70 Z" fill={hi === "head" ? WATER : "#4a3528"} />
    <circle cx="104" cy="76" r="4" fill="#333" />
    <circle cx="136" cy="76" r="4" fill="#333" />
    <path d="M120 80 L114 96 L122 97" stroke={hi === "nose" ? WATER : SKIN_DARK} strokeWidth={hi === "nose" ? 5 : 3} fill="none" strokeLinecap="round" />
    <path d="M106 108 Q120 118 134 108" stroke={hi === "mouth" ? WATER : "#a0522d"} strokeWidth={hi === "mouth" ? 6 : 3} fill="none" strokeLinecap="round" />
  </>
);

const Hand = ({ x, y, flip = 1, color = SKIN }) => (
  <g transform={`translate(${x} ${y}) scale(${flip} 1)`}>
    <rect x="-14" y="-10" width="28" height="26" rx="10" fill={color} />
    <rect x="-14" y="-24" width="7" height="18" rx="3.5" fill={color} />
    <rect x="-6" y="-28" width="7" height="22" rx="3.5" fill={color} />
    <rect x="2" y="-26" width="7" height="20" rx="3.5" fill={color} />
    <rect x="10" y="-20" width="6" height="16" rx="3" fill={color} />
    <rect x="-22" y="-4" width="12" height="7" rx="3.5" fill={color} transform="rotate(-30 -16 0)" />
  </g>
);

const wudu = {
  heart: (
    <>
      <path d="M120 170 C40 120 60 50 120 86 C180 50 200 120 120 170 Z" fill="var(--primary)" opacity="0.9" />
      <text x="120" y="128" textAnchor="middle" fontSize="20" fontWeight="800" fill="#fff">النية</text>
    </>
  ),
  bismillah: (
    <>
      <rect x="30" y="50" width="180" height="80" rx="20" fill="var(--primary-soft)" stroke="var(--primary)" strokeWidth="3" />
      <path d="M90 130 l-10 28 l30 -28 z" fill="var(--primary-soft)" stroke="var(--primary)" strokeWidth="3" strokeLinejoin="round" />
      <text x="120" y="100" textAnchor="middle" fontSize="26" fontWeight="800" fill="var(--primary)">بسم الله</text>
    </>
  ),
  hands: (
    <>
      <Hand x={95} y={120} />
      <Hand x={145} y={120} flip={-1} />
      <Drop x={100} y={50} s={1.3} />
      <Drop x={120} y={36} />
      <Drop x={140} y={52} s={1.2} />
      <text x="120" y="185" textAnchor="middle" fontSize="14" fontWeight="700" fill="var(--primary)">٣ مرات</text>
    </>
  ),
  "mouth-nose": (
    <>
      <Bust hi="mouth" />
      <path d="M120 80 L114 96 L122 97" stroke={WATER} strokeWidth="5" fill="none" strokeLinecap="round" />
      <Drop x={186} y={70} />
      <Drop x={196} y={96} s={0.8} />
    </>
  ),
  face: (
    <>
      <Bust hi="face" />
      <Drop x={60} y={40} />
      <Drop x={186} y={46} />
      <Drop x={50} y={100} s={0.8} />
    </>
  ),
  arms: (
    <>
      <path d="M40 150 L110 110" stroke={WATER} strokeWidth="26" strokeLinecap="round" />
      <path d="M40 150 L110 110" stroke={SKIN} strokeWidth="18" strokeLinecap="round" />
      <path d="M200 150 L130 110" stroke={SKIN} strokeWidth="18" strokeLinecap="round" />
      <circle cx="110" cy="110" r="5" fill="var(--accent)" />
      <text x="60" y="186" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--primary)">اليمنى أولًا</text>
      <text x="112" y="96" textAnchor="middle" fontSize="11" fill="var(--muted)">المرفق</text>
      <Drop x={70} y={92} />
      <Drop x={90} y={80} s={0.8} />
    </>
  ),
  head: (
    <>
      <Bust hi="head" />
      <Hand x={120} y={30} />
      <path d="M78 22 Q120 0 162 22" stroke="var(--accent)" strokeWidth="3" fill="none" strokeDasharray="5 5" markerEnd="url(#arr)" />
    </>
  ),
  ears: (
    <>
      <Bust hi="ears" />
      <Drop x={64} y={50} s={0.8} />
      <Drop x={176} y={50} s={0.8} />
    </>
  ),
  feet: (
    <>
      <path d="M70 60 L70 140 Q70 170 100 170 L112 170 Q118 158 104 150 L100 60 Z" fill={SKIN} stroke={WATER} strokeWidth="5" />
      <path d="M140 60 L140 150 Q126 158 132 170 L144 170 Q174 170 174 140 L174 60 Z" fill={SKIN} />
      <circle cx="94" cy="132" r="5" fill="var(--accent)" />
      <text x="94" y="120" textAnchor="middle" fontSize="10" fill="var(--muted)">الكعب</text>
      <Drop x={58} y={40} />
      <Drop x={86} y={30} s={0.8} />
      <text x="120" y="194" textAnchor="middle" fontSize="12" fontWeight="700" fill="var(--primary)">اليمنى أولًا إلى الكعبين</text>
    </>
  ),
  dua: (
    <>
      <Hand x={95} y={130} />
      <Hand x={145} y={130} flip={-1} />
      <path d="M120 30 l5 12 13 1 -10 8 4 13 -12 -7 -12 7 4 -13 -10 -8 13 -1 z" fill="var(--accent)" />
      <text x="120" y="190" textAnchor="middle" fontSize="13" fontWeight="700" fill="var(--primary)">أشهد أن لا إله إلا الله</text>
    </>
  ),
};

export const Illustration = ({ type, kind }) => {
  const content = (kind === "wudu" ? wudu : poses)[type];
  if (!content) return null;
  return (
    <svg viewBox="0 0 240 200" className="step-illustration" role="img" aria-hidden="true">
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
          <path d="M0 0 L10 5 L0 10 z" fill="var(--accent)" />
        </marker>
      </defs>
      {content}
    </svg>
  );
};

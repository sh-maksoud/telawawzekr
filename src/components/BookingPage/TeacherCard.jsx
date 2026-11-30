// بطاقة مسار من مسارات الحلقات: الوصف ولمن يناسب وماذا سيتعلم الطالب
const TeacherCard = ({ program }) => (
  <a
    href="#booking-form"
    className="card card-link program-card"
    onClick={() => window.dispatchEvent(new CustomEvent("select-program", { detail: program.id }))}
  >
    <span className="program-icon">{program.icon}</span>
    <strong>{program.title}</strong>
    <small>{program.desc}</small>
    {program.who && (
      <span className="program-who">
        👥 <b>يناسب:</b> {program.who}
      </span>
    )}
    {program.points && (
      <ul className="program-points">
        {program.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
    )}
    <span className="program-cta">احجز هذا المسار ←</span>
  </a>
);

export default TeacherCard;

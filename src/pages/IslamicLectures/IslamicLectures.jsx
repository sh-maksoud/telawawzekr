import { PageHeader } from "../../components/layout/Layout";
import StationCard from "../../components/RadioPlayer/StationCard";
import { LECTURE_STATIONS } from "../../data/radios";
import "../../components/RadioPlayer/RadioPlayer.css";
import "./IslamicLectures.css";

// دروس صوتية متواصلة (بث مباشر) في التفسير والسيرة والحديث والفقه
const groups = [...new Set(LECTURE_STATIONS.map((s) => s.group))];

const IslamicLectures = () => (
  <div className="container page">
    <PageHeader />
    <p className="alert alert-info">🎧 اختر أي قسم ليبدأ الاستماع مباشرة، ويستمر الصوت أثناء تصفحك لباقي صفحات الموقع.</p>
    {groups.map((g) => (
      <section key={g}>
        <h2 className="section-title">{g}</h2>
        <div className="station-grid">
          {LECTURE_STATIONS.filter((s) => s.group === g).map((s) => (
            <StationCard key={s.url} station={s} />
          ))}
        </div>
      </section>
    ))}
  </div>
);

export default IslamicLectures;

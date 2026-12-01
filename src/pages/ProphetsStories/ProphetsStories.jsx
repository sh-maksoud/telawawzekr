import { useState } from "react";
import { PageHeader } from "../../components/layout/Layout";
import { useRadio } from "../../context/RadioContext";
import { stories } from "../../data/stories";
import "./ProphetsStories.css";


const ProphetsStories = () => {
  const [open, setOpen] = useState(null);
  const [group, setGroup] = useState("الأنبياء");
  const [q, setQ] = useState("");
  const radio = useRadio();
  const STREAM = { name: "إذاعة قصص الأنبياء", url: "https://backup.qurango.net/radio/alanbiya" };
  const STREAM2 = { name: "إذاعة صور من حياة الصحابة", url: "https://backup.qurango.net/radio/sahabah" };
  const listen = group === "الأنبياء" ? STREAM : STREAM2;
  const playing = radio?.station?.url === listen.url;

  return (
    <div className="container page">
      <PageHeader />
      <div className="row row-between" style={{ marginBottom: 16 }}>
        <div className="tabs" style={{ margin: 0 }}>
          {["الأنبياء", "الصحابة"].map((g) => (
            <button key={g} type="button" className={`tab ${group === g ? "active" : ""}`} onClick={() => { setGroup(g); setOpen(null); setQ(""); }}>
              {g === "الأنبياء" ? `📜 قصص الأنبياء (${stories.filter((x) => x.group === g).length})` : `🌟 سير الصحابة (${stories.filter((x) => x.group === g).length})`}
            </button>
          ))}
        </div>
        <button type="button" className={`btn btn-sm ${playing ? "btn-danger" : "btn-outline"}`} onClick={() => radio.play(listen)}>
          {playing ? "⏹ إيقاف الاستماع" : `🎧 استمع: ${listen.name}`}
        </button>
      </div>

      <input
        className="input story-search"
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={group === "الأنبياء" ? "🔍 ابحث باسم النبي..." : "🔍 ابحث باسم الصحابي..."}
        aria-label="بحث"
      />

      <div className="grid grid-2">
        {stories
          .filter((s) => s.group === group && (!q.trim() || (s.title + s.brief).includes(q.trim())))
          .map((s, idx) => {
            const isOpen = open === s.title;
            return (
              <article key={s.title} className={`card story ${isOpen ? "open" : ""}`}>
                <button type="button" className="story-head" onClick={() => setOpen(isOpen ? null : s.title)} aria-expanded={isOpen}>
                  <span className="story-num">{idx + 1}</span>
                  <span className="story-name">
                    <strong>{s.title}</strong>
                    <small>{s.brief}</small>
                  </span>
                  <span className="story-toggle">{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen && (
                  <div className="story-body">
                    {s.info && (
                      <dl className="story-info">
                        {s.info.map(([k, v]) => (
                          <div key={k}>
                            <dt>{k}</dt>
                            <dd>{v}</dd>
                          </div>
                        ))}
                      </dl>
                    )}
                    {s.content.map((p) => (
                      <p key={p}>{p}</p>
                    ))}
                    <p className="alert">💡 العبرة: {s.lesson}</p>
                  </div>
                )}
              </article>
            );
          })}
      </div>
    </div>
  );
};

export default ProphetsStories;

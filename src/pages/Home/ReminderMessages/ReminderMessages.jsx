import { useEffect, useState } from "react";
import "./ReminderMessages.css";

const messages = [
  "سبحان الله وبحمده، سبحان الله العظيم",
  "أستغفر الله العظيم وأتوب إليه",
  "لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير",
  "اللهم صلِّ وسلم على نبينا محمد",
  "لا حول ولا قوة إلا بالله",
  "اللهم إنك عفو تحب العفو فاعفُ عني",
  "حسبي الله لا إله إلا هو عليه توكلت وهو رب العرش العظيم",
  "أعوذ بكلمات الله التامات من شر ما خلق",
];

// شريط تذكير بالأذكار يتغير كل 6 ثوانٍ
const ReminderMessages = () => {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % messages.length), 6000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="reminder" aria-live="polite">
      <span className="reminder-icon" aria-hidden="true">
        📿
      </span>
      <p key={index} className="reminder-text">
        {messages[index]}
      </p>
    </div>
  );
};

export default ReminderMessages;

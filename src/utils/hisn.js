import { readStore, writeStore } from "./storage";

// حصن المسلم من موقع hisnmuslim.com (نصوص الكتاب مع ملف صوتي لكل ذكر)
const BASE = "https://www.hisnmuslim.com/api/ar";

const https = (u) => (u ? u.replace(/^http:\/\//, "https://") : "");

export const cleanHisnText = (t) =>
  (t || "")
    .replace(/\(\(\s*/g, "")
    .replace(/\s*\)\)/g, "")
    .replace(/\s*\*\s*/g, " ۝ ")
    .replace(/[ \t]+/g, " ")
    .trim();

export const fetchHisnIndex = async () => {
  const cached = readStore("hisnIndex", null);
  if (cached?.length) return cached;
  const json = await fetch(`${BASE}/husn_ar.json`).then((r) => r.json());
  const list = Object.values(json)[0].map((c) => ({ id: c.ID, title: c.TITLE.replace(/ُ/g, "ُ").trim() }));
  writeStore("hisnIndex", list);
  return list;
};

export const fetchHisnCategory = async (id) => {
  const key = `hisn:${id}`;
  const cached = readStore(key, null);
  if (cached?.length) return cached;
  const json = await fetch(`${BASE}/${id}.json`).then((r) => r.json());
  const items = Object.values(json)[0].map((x) => ({
    id: x.ID,
    text: cleanHisnText(x.ARABIC_TEXT),
    count: Number(x.REPEAT) > 0 ? Number(x.REPEAT) : 1,
    audio: https(x.AUDIO),
  }));
  writeStore(key, items);
  return items;
};

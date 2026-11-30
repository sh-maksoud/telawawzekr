// التمرير إلى عنصر مع ترك مسافة للشريط العلوي وشريط العنوان الثابت
export const scrollToEl = (elOrId, extra = 12) => {
  const el = typeof elOrId === "string" ? document.getElementById(elOrId) : elOrId;
  if (!el) return;
  const root = getComputedStyle(document.documentElement);
  const headerH = parseInt(root.getPropertyValue("--header-h"), 10) || 64;
  const y = el.getBoundingClientRect().top + window.scrollY - headerH - 58 - extra;
  window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
};

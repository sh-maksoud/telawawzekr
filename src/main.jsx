// التنسيقات العامة أولًا حتى تستطيع تنسيقات كل صفحة تعديلها
import "./styles/global.css";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App.jsx";
import { Analytics } from '@vercel/analytics/react';

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
    <Analytics />
  </StrictMode>
);

// تفعيل وضع التطبيق والعمل بدون إنترنت (لا يعمل أثناء التطوير على localhost حتى لا يتعارض مع التحديث المباشر)
if ("serviceWorker" in navigator && !["localhost", "127.0.0.1"].includes(window.location.hostname)) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {});
  });
}

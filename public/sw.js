// Service Worker لموقع تلاوة وذكر:
// 1) يجعل الموقع قابلًا للتثبيت كتطبيق ويعمل بدون إنترنت للصفحات التي فُتحت من قبل
// 2) يعرض تنبيهات مواقيت الصلاة
const VERSION = "telawa-v2";
const SHELL = `${VERSION}-shell`;
const RUNTIME = `${VERSION}-runtime`;
const DATA = `${VERSION}-data`;

// مصادر البيانات التي نحفظ آخر نسخة منها لاستخدامها بدون إنترنت
const DATA_HOSTS = ["api.alquran.cloud", "api.aladhan.com", "www.hisnmuslim.com", "cdn.jsdelivr.net", "fastly.jsdelivr.net", "fonts.googleapis.com", "fonts.gstatic.com"];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(SHELL)
      .then((c) => c.addAll(["/", "/manifest.webmanifest", "/favicon.svg", "/icon-192.png"]))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => !k.startsWith(VERSION)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const putInCache = async (cacheName, request, response) => {
  if (response && (response.ok || response.type === "opaque")) {
    const cache = await caches.open(cacheName);
    cache.put(request, response.clone()).catch(() => {});
  }
  return response;
};

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  // أثناء التطوير على الجهاز لا نخزّن شيئًا حتى تظهر التعديلات فورًا
  if (["localhost", "127.0.0.1"].includes(self.location.hostname)) return;
  const url = new URL(req.url);

  // الصوت والفيديو والبث المباشر لا يُخزَّن (كبير الحجم)
  if (req.headers.has("range") || /\.(mp3|m4a|ogg|mp4)$/i.test(url.pathname) || url.hostname.includes("youtube") || url.hostname.includes("qurango")) return;

  // صفحات الموقع: من الشبكة أولًا، وعند انقطاع الإنترنت نعرض النسخة المحفوظة
  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then(async (res) => {
          // لو الخادم رجّع خطأ (مثل 404) نعرض الصفحة الرئيسية المحفوظة ويتولى الموقع فتح الرابط الصحيح
          if (!res.ok) return (await caches.match("/")) || res;
          return putInCache(SHELL, "/", res);
        })
        .catch(() => caches.match("/").then((r) => r || caches.match(req)))
    );
    return;
  }

  // ملفات الموقع نفسه (JS/CSS/الصور): من الذاكرة أولًا لأنها تحمل بصمة الإصدار
  if (url.origin === self.location.origin) {
    if (url.pathname === "/sw.js") return;
    event.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => putInCache(RUNTIME, req, res))));
    return;
  }

  // بيانات القرآن والمواقيت والأذكار والخطوط: الشبكة أولًا ثم النسخة المحفوظة
  if (DATA_HOSTS.includes(url.hostname)) {
    event.respondWith(
      fetch(req)
        .then((res) => putInCache(DATA, req, res))
        .catch(() => caches.match(req).then((r) => r || Response.error()))
    );
  }
});

// فتح الموقع عند الضغط على تنبيه الصلاة
self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const url = event.notification.data?.url || "/prayer-times";
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const c of list) {
        if ("focus" in c) {
          c.navigate?.(url);
          return c.focus();
        }
      }
      return self.clients.openWindow(url);
    })
  );
});

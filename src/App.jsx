import { Component, lazy, Suspense, useEffect } from "react";
import { BrowserRouter, Navigate, Route, Routes, useLocation } from "react-router-dom";
import Header from "./components/Header/Header";
import Navbar from "./components/Navbar/Navbar";
import InstallPrompt from "./components/layout/InstallPrompt";
import PrayerNotifier from "./components/PrayerTimes/PrayerNotifier";
import { BackToTop, DateBar, Footer, MiniPlayer, NotFound, ScrollToTop } from "./components/layout/Layout";
import { RadioProvider } from "./context/RadioContext";
import { ToastProvider } from "./context/ToastContext";
import Home from "./pages/Home/Home";

// تحميل كل صفحة عند الحاجة فقط لتسريع فتح الموقع
// كل صفحة تُحمَّل عند الحاجة، ونحتفظ بدالة التحميل لنجهّز الصفحات مسبقًا للعمل بدون إنترنت
const loaders = [];
const page = (load) => {
  loaders.push(load);
  return lazy(load);
};

const Azkar = page(() => import("./components/Azkar/Azkar"));
const RadioPlayer = page(() => import("./components/RadioPlayer/RadioPlayer"));
const PrayerTimes = page(() => import("./components/PrayerTimes/PrayerTimes"));
const QuranReader = page(() => import("./components/Quran/QuranReader"));
const SurahPage = page(() => import("./components/Quran/SurahPage"));
const Sebha = page(() => import("./pages/Sebha/Sebha"));
const SelfAssessment = page(() => import("./components/SelfAssessment/SelfAssessment"));
const HijriCalendar = page(() => import("./pages/HijriCalendar/HijriCalendar"));
const QiblaDirection = page(() => import("./pages/QiblaDirection/QiblaDirection"));
const ProphetsStories = page(() => import("./pages/ProphetsStories/ProphetsStories"));
const NearbyMosques = page(() => import("./pages/NearbyMosques/NearbyMosques"));
const IslamicLectures = page(() => import("./pages/IslamicLectures/IslamicLectures"));
const Supplications = page(() => import("./pages/Supplications/Supplications"));
const IslamicNasheeds = page(() => import("./pages/IslamicNasheeds/IslamicNasheeds"));
const Ruqya = page(() => import("./pages/Ruqya/Ruqya"));
const BookingPage = page(() => import("./components/BookingPage/BookingPage"));
const ReligiousQuestions = page(() => import("./pages/ReligiousQuestions/ReligiousQuestions"));
const HajjUmrahDetails = page(() => import("./pages/HajjUmrahDetails/HajjUmrahDetails"));
const WuduPrayer = page(() => import("./pages/WuduPrayer/WuduPrayer"));
const FastingStatus = page(() => import("./components/FastingStatus/FastingStatus"));
const TajweedRules = page(() => import("./pages/TajweedRules/TajweedRules"));
const PrayerTypes = page(() => import("./pages/PrayerTypes/PrayerTypes"));
const HisnMuslim = page(() => import("./pages/HisnMuslim/HisnMuslim"));
const QuranWords = page(() => import("./pages/QuranWords/QuranWords"));
const Nawawi = page(() => import("./pages/Nawawi/Nawawi"));
const Occasions = page(() => import("./pages/Occasions/Occasions"));
const Hifz = page(() => import("./pages/Hifz/Hifz"));
const HaramainLive = page(() => import("./pages/HaramainLive/HaramainLive"));
const AsmaAllah = page(() => import("./pages/AsmaAllah/AsmaAllah"));
const Zakat = page(() => import("./pages/Zakat/Zakat"));
const Khatma = page(() => import("./pages/Khatma/Khatma"));

// عند فشل تحميل صفحة (مثلًا بدون إنترنت) نعرض رسالة بدل صفحة بيضاء
class PageErrorBoundary extends Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error) {
    // بعد نشر نسخة جديدة قد تختفي ملفات النسخة القديمة؛ نعيد تحميل الصفحة مرة واحدة تلقائيًا
    const msg = String(error?.message || "");
    if (/dynamically imported module|Importing a module script failed|Failed to fetch|ChunkLoadError|Loading chunk/i.test(msg) && navigator.onLine) {
      const last = Number(sessionStorage.getItem("chunkReload") || 0);
      if (Date.now() - last > 30000) {
        sessionStorage.setItem("chunkReload", String(Date.now()));
        window.location.reload();
      }
    }
  }
  componentDidUpdate(prev) {
    if (prev.resetKey !== this.props.resetKey && this.state.failed) this.setState({ failed: false });
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="container page center">
        <div className="card" style={{ maxWidth: 520, margin: "40px auto" }}>
          <div style={{ fontSize: "2.5rem" }}>📡</div>
          <h2>تعذر فتح هذه الصفحة</h2>
          <p className="muted">
            {navigator.onLine ? "حدث خطأ أثناء التحميل، حاول مرة أخرى." : "أنت غير متصل بالإنترنت، وهذه الصفحة لم تُفتح من قبل على هذا الجهاز."}
          </p>
          <button type="button" className="btn btn-primary" onClick={() => window.location.reload()}>
            🔄 إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }
}

const RouteBoundary = ({ children }) => {
  const { pathname } = useLocation();
  return <PageErrorBoundary resetKey={pathname}>{children}</PageErrorBoundary>;
};

// بعد فتح الموقع بقليل نحمّل باقي الصفحات في الخلفية لتعمل بدون إنترنت لاحقًا
const PreloadPages = () => {
  useEffect(() => {
    const conn = navigator.connection;
    if (!navigator.onLine || conn?.saveData || /2g/.test(conn?.effectiveType || "")) return undefined;
    const t = setTimeout(() => {
      loaders.reduce((p, load) => p.then(() => load().catch(() => {})), Promise.resolve());
    }, 6000);
    return () => clearTimeout(t);
  }, []);
  return null;
};

const Loading = () => (
  <div className="container page">
    <div className="spinner" aria-label="جاري التحميل" />
  </div>
);

function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <RadioProvider>
          <div className="app">
            <ScrollToTop />
            <Header />
            <Navbar />
            <DateBar />
            <main className="app-main">
              <RouteBoundary>
              <Suspense fallback={<Loading />}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/quran" element={<QuranReader />} />
                  <Route path="/quran/:surahId" element={<SurahPage />} />
                  <Route path="/quran-edition" element={<Navigate to="/quran" replace />} />
                  <Route path="/quran-words" element={<QuranWords />} />
                  <Route path="/tajweed-rules" element={<TajweedRules />} />
                  <Route path="/supplications" element={<Supplications />} />
                  <Route path="/azkar" element={<Azkar />} />
                  <Route path="/hisn-muslim" element={<HisnMuslim />} />
                  <Route path="/sebha" element={<Sebha />} />
                  <Route path="/ruqya" element={<Ruqya />} />
                  <Route path="/prayer-times" element={<PrayerTimes />} />
                  <Route path="/qibla-direction" element={<QiblaDirection />} />
                  <Route path="/nearby-mosques" element={<NearbyMosques />} />
                  <Route path="/wudu-prayer" element={<WuduPrayer />} />
                  <Route path="/prayer-types" element={<PrayerTypes />} />
                  <Route path="/fasting-status" element={<FastingStatus />} />
                  <Route path="/hajj-umrah-details" element={<HajjUmrahDetails />} />
                  <Route path="/radio" element={<RadioPlayer />} />
                  <Route path="/haramain-live" element={<HaramainLive />} />
                  <Route path="/asma-allah" element={<AsmaAllah />} />
                  <Route path="/zakat" element={<Zakat />} />
                  <Route path="/khatma" element={<Khatma />} />
                  <Route path="/hifz" element={<Hifz />} />
                  <Route path="/nawawi" element={<Nawawi />} />
                  <Route path="/occasions" element={<Occasions />} />
                  <Route path="/islamic-lectures" element={<IslamicLectures />} />
                  <Route path="/prophets-stories" element={<ProphetsStories />} />
                  <Route path="/religious-questions" element={<ReligiousQuestions />} />
                  <Route path="/islamic-nasheeds" element={<IslamicNasheeds />} />
                  <Route path="/booking" element={<BookingPage />} />
                  <Route path="/hijri-calendar" element={<HijriCalendar />} />
                  <Route path="/self-assessment" element={<SelfAssessment />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
              </RouteBoundary>
            </main>
            <Footer />
            <BackToTop />
            <MiniPlayer />
            <PrayerNotifier />
            <InstallPrompt />
            <PreloadPages />
          </div>
        </RadioProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}

export default App;

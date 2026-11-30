import { useEffect, useState } from "react";
import { readStore, writeStore } from "../../utils/storage";

// شريط يقترح تثبيت الموقع كتطبيق على الموبايل أو الكمبيوتر
const isIos = () => /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
const isStandalone = () => window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true;

export const useInstall = () => {
  const [promptEvent, setPromptEvent] = useState(() => window.__installPrompt || null);
  const [installed, setInstalled] = useState(isStandalone);

  useEffect(() => {
    const onPrompt = (e) => {
      e.preventDefault();
      window.__installPrompt = e;
      setPromptEvent(e);
    };
    const onInstalled = () => {
      setInstalled(true);
      setPromptEvent(null);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!promptEvent) return false;
    promptEvent.prompt();
    const { outcome } = await promptEvent.userChoice.catch(() => ({}));
    window.__installPrompt = null;
    setPromptEvent(null);
    return outcome === "accepted";
  };

  return { canInstall: Boolean(promptEvent), install, installed, ios: isIos() };
};

const InstallPrompt = () => {
  const { canInstall, install, installed, ios } = useInstall();
  const [dismissed, setDismissed] = useState(() => readStore("installDismissed", 0) > Date.now());
  const [showIosHelp, setShowIosHelp] = useState(false);

  if (installed || dismissed || (!canInstall && !ios)) return null;

  const dismiss = () => {
    writeStore("installDismissed", Date.now() + 14 * 86400000); // لا نعرضه مرة أخرى لمدة أسبوعين
    setDismissed(true);
  };

  return (
    <div className="install-bar" role="dialog" aria-label="تثبيت التطبيق">
      <img src="/icon-192.png" alt="" width="44" height="44" />
      <div className="install-text">
        <strong>ثبّت «تلاوة وذكر» على جهازك</strong>
        {showIosHelp ? (
          <small>
            اضغط زر المشاركة <b>⬆️</b> أسفل Safari، ثم اختر <b>«إضافة إلى الشاشة الرئيسية»</b>.
          </small>
        ) : (
          <small>افتحه بضغطة من الشاشة الرئيسية، ويعمل بدون إنترنت للصفحات التي فتحتها.</small>
        )}
      </div>
      {canInstall ? (
        <button type="button" className="btn btn-sm btn-primary" onClick={install}>
          📲 تثبيت
        </button>
      ) : (
        !showIosHelp && (
          <button type="button" className="btn btn-sm btn-primary" onClick={() => setShowIosHelp(true)}>
            كيف؟
          </button>
        )
      )}
      <button type="button" className="install-close" onClick={dismiss} aria-label="إغلاق">
        ✕
      </button>
    </div>
  );
};

export default InstallPrompt;

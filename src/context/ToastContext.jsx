import { createContext, useCallback, useContext, useState } from "react";

const ToastContext = createContext(() => {});

// تنبيهات صغيرة تظهر أسفل الشاشة لثوانٍ (بديل خفيف لمكتبة react-toastify)
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const show = useCallback((message) => {
    const id = Date.now() + Math.random();
    setToasts((list) => [...list, { id, message }]);
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), 2600);
  }, []);

  return (
    <ToastContext.Provider value={show}>
      {children}
      <div className="toast-stack" role="status" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className="toast">
            {t.message}
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);

// نسخ نص مع تنبيه
export const useCopy = () => {
  const toast = useToast();
  return useCallback(
    async (text, message = "تم النسخ ✅") => {
      try {
        await navigator.clipboard.writeText(text);
        toast(message);
      } catch {
        toast("تعذر النسخ، انسخ النص يدويًا");
      }
    },
    [toast]
  );
};

// مشاركة نص (أو نسخه إن لم تكن المشاركة مدعومة)
export const useShare = () => {
  const copy = useCopy();
  return useCallback(
    async (text, title = "تلاوة وذكر") => {
      if (navigator.share) {
        try {
          await navigator.share({ title, text });
          return;
        } catch {
          return;
        }
      }
      copy(text, "تم نسخ النص لمشاركته ✅");
    },
    [copy]
  );
};

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export const RadioContext = createContext(null);

// مشغل صوتي واحد للموقع كله: يستمر البث أثناء التنقل بين الصفحات
export const RadioProvider = ({ children }) => {
  const audioRef = useRef(null);
  const [station, setStation] = useState(null); // { name, url, type: 'audio' | 'youtube' }
  const [status, setStatus] = useState("idle"); // idle | loading | playing | paused | error
  const [volume, setVolume] = useState(() => {
    const v = parseFloat(localStorage.getItem("radioVolume"));
    return Number.isFinite(v) ? v : 0.9;
  });

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume;
    try {
      localStorage.setItem("radioVolume", String(volume));
    } catch {
      /* تجاهل */
    }
  }, [volume]);

  const stop = useCallback(() => {
    const a = audioRef.current;
    if (a) {
      a.pause();
      a.removeAttribute("src");
      a.load();
    }
    setStation(null);
    setStatus("idle");
  }, []);

  const stationRef = useRef(null);
  const triedRef = useRef(0);

  // روابط بديلة لنفس الإذاعة (خوادم mp3quran لها نسختان)
  const alternatives = (url) => {
    if (url.includes("://backup.qurango.net/")) return [url.replace("://backup.qurango.net/", "://qurango.net/")];
    if (url.includes("://qurango.net/")) return [url.replace("://qurango.net/", "://backup.qurango.net/")];
    return [url];
  };

  // عند فشل البث: تجربة الرابط البديل ثم إعادة المحاولة مرة أخرى
  const handleError = () => {
    const a = audioRef.current;
    const st = stationRef.current;
    if (!a || !st || st.type === "youtube") return;
    const options = [...alternatives(st.url), st.url];
    if (triedRef.current < options.length) {
      const next = options[triedRef.current];
      triedRef.current += 1;
      setStatus("loading");
      setTimeout(() => {
        if (stationRef.current !== st) return;
        a.src = next;
        a.play().catch((e) => e?.name === "NotAllowedError" && setStatus("paused"));
      }, 600);
      return;
    }
    setStatus("error");
  };

  const retry = () => {
    const a = audioRef.current;
    const st = stationRef.current;
    if (!a || !st) return;
    triedRef.current = 0;
    setStatus("loading");
    a.src = st.url;
    a.play().catch((e) => e?.name === "NotAllowedError" && setStatus("paused"));
  };
  stationRef.current = station;

  const play = useCallback(
    (next) => {
      // الضغط على نفس الإذاعة يوقفها
      if (stationRef.current && stationRef.current.url === next.url) {
        stop();
        return;
      }
      setStation({ type: "audio", ...next });
    },
    [stop]
  );

  // تشغيل الإذاعة الصوتية عند تغييرها
  useEffect(() => {
    const a = audioRef.current;
    if (!a || !station) return;
    if (station.type === "youtube") {
      a.pause();
      a.removeAttribute("src");
      setStatus("playing");
      return;
    }
    setStatus("loading");
    triedRef.current = 0;
    a.src = station.url;
    a.volume = volume;
    a.play().catch((e) => e?.name === "NotAllowedError" && setStatus("paused"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [station]);

  const togglePause = useCallback(() => {
    const a = audioRef.current;
    if (!a || !station || station.type === "youtube") return;
    if (a.paused) {
      a.play().catch(() => setStatus("error"));
    } else {
      a.pause();
    }
  }, [station]);

  const value = { station, status, play, stop, togglePause, retry, volume, setVolume };

  return (
    <RadioContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="none"
        onPlaying={() => setStatus("playing")}
        onPause={() => station && station.type !== "youtube" && setStatus((s) => (s === "idle" ? s : "paused"))}
        onWaiting={() => setStatus("loading")}
        onError={handleError}
        hidden
      />
      {station?.type === "youtube" && (
        <iframe
          key={station.url}
          src={station.url}
          title={station.name}
          allow="autoplay; encrypted-media"
          style={{ position: "fixed", width: 1, height: 1, opacity: 0, pointerEvents: "none", bottom: 0, left: 0, border: 0 }}
        />
      )}
    </RadioContext.Provider>
  );
};

export const useRadio = () => useContext(RadioContext);

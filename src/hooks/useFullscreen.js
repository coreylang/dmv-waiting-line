import { useCallback, useEffect, useState } from "react";

/**
 * Distraction-free display mode for the board. `fs` drives the app layout (header /
 * nav hidden); we also request the real browser Fullscreen API so a wall-mounted
 * display fills the screen. The two are decoupled: if the Fullscreen API is blocked
 * (needs a user gesture, or is unsupported) the in-app layout still goes full-bleed.
 * Escape exits both — via the native fullscreenchange event and a key listener.
 */
export function useFullscreen() {
  const [fs, setFs] = useState(false);

  const enter = useCallback(() => {
    setFs(true);
    const el = document.documentElement;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => {});
  }, []);

  const exit = useCallback(() => {
    setFs(false);
    if (document.fullscreenElement && document.exitFullscreen) {
      document.exitFullscreen().catch(() => {});
    }
  }, []);

  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setFs(false);
    };
    const onKey = (e) => {
      if (e.key === "Escape") setFs(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("fullscreenchange", onChange);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  return [fs, enter, exit];
}

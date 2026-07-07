import { useEffect, useState } from "react";

// Ticking "now" used to drive the header clock and to refresh relative wait-time labels.
// Default 1s cadence; pass a larger interval where second-level precision isn't needed.
export function useNow(intervalMs = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

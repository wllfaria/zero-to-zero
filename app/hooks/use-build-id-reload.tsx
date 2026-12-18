import { useEffect } from "react";

// OBS's Browser Source loads this page once and never re-requests it after a
// new deploy. Poll a tiny endpoint for the live build id and force a reload
// when it changes, so the overlay catches up without manual cache-clearing.
const POLL_INTERVAL_MS = 5 * 60 * 1000;

export function useBuildIdReload() {
  useEffect(() => {
    const loadedBuildId = process.env.NEXT_PUBLIC_BUILD_ID;

    const check = async () => {
      try {
        const res = await fetch("/api/build-id", { cache: "no-store" });
        const { buildId } = await res.json();
        if (buildId && buildId !== loadedBuildId) {
          window.location.reload();
        }
      } catch {
        // transient network error - just try again next tick
      }
    };

    const interval = setInterval(check, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, []);
}

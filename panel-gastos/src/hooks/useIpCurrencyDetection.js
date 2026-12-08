import { useEffect } from "react";
import { IP_GEOLOCATION_API_URL, REGION_TO_CURRENCY } from "../constants";

/**
 * On first visit, refines the language-based currency guess with the IP country,
 * since the browser language doesn't always match where the user lives.
 * `onDetected` must be stable (wrap it in useCallback).
 */
export function useIpCurrencyDetection(enabled, onDetected) {
  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    fetch(IP_GEOLOCATION_API_URL)
      .then((res) => res.json())
      .then((d) => {
        const local = d?.success ? REGION_TO_CURRENCY[d.country_code] : null;
        if (local && !cancelled) onDetected(local);
      })
      .catch(() => {
        // Offline or API blocked: keep the browser-language detection.
      });
    return () => { cancelled = true; };
  }, [enabled, onDetected]);
}

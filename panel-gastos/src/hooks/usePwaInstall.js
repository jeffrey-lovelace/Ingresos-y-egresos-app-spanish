import { useState, useEffect } from "react";
import { INSTALL_DISMISSED_KEY } from "../constants";

const isIOS = typeof navigator !== "undefined" && /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.MSStream;
const isStandalone = typeof window !== "undefined"
  && (window.matchMedia?.("(display-mode: standalone)").matches || window.navigator.standalone === true);

/** "Install as app" prompt (Android/desktop) and the iOS instructions banner. */
export function usePwaInstall() {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [bannerDismissed, setBannerDismissed] = useState(() => localStorage.getItem(INSTALL_DISMISSED_KEY) === "1");

  useEffect(() => {
    const handler = (e) => { e.preventDefault(); setInstallPrompt(e); };
    window.addEventListener("beforeinstallprompt", handler);
    return () => window.removeEventListener("beforeinstallprompt", handler);
  }, []);

  const dismissBanner = () => {
    setBannerDismissed(true);
    localStorage.setItem(INSTALL_DISMISSED_KEY, "1");
  };

  const install = async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    setInstallPrompt(null);
    dismissBanner();
  };

  const canInstall = Boolean(installPrompt);

  return {
    isIOS,
    isStandalone,
    canInstall,
    showBanner: !isStandalone && !bannerDismissed && (isIOS || canInstall),
    dismissBanner,
    install,
  };
}

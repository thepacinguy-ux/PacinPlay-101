import { useEffect, useMemo, useState } from "react";
import { Download, ExternalLink, RefreshCw, Share, X } from "lucide-react";

export const PACINGAME_PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.pacinguy.universe";

type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

type InstallMode = "prompt" | "ios" | "desktop" | "store" | "installed";

function isIos() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

function isStandalone() {
  return window.matchMedia?.("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
}

function dispatchInstallRequest() {
  window.dispatchEvent(new CustomEvent("pacingame:install-app"));
}

export function requestPacinGameInstall() {
  dispatchInstallRequest();
}

export default function PWAInstallManager() {
  const [deferredPrompt, setDeferredPrompt] = useState<InstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(() => window.localStorage.getItem("pacingame:pwa-installed") === "true" || isStandalone());
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<InstallMode>(installed ? "installed" : "store");
  const [updateAvailable, setUpdateAvailable] = useState(false);
  const [registration, setRegistration] = useState<ServiceWorkerRegistration | null>(null);

  const canUsePwa = useMemo(() => window.location.protocol === "https:" || window.location.hostname === "localhost", []);

  useEffect(() => {
    const onBeforeInstall = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as InstallPromptEvent);
      setMode("prompt");
    };
    const onInstalled = () => {
      window.localStorage.setItem("pacingame:pwa-installed", "true");
      setInstalled(true);
      setDeferredPrompt(null);
      setMode("installed");
      setOpen(true);
    };
    const onRequest = () => {
      if (installed || isStandalone()) {
        setInstalled(true);
        setMode("installed");
      } else if (deferredPrompt && canUsePwa) {
        setMode("prompt");
      } else if (isIos()) {
        setMode("ios");
      } else if (canUsePwa) {
        setMode("desktop");
      } else {
        setMode("store");
      }
      setOpen(true);
    };
    window.addEventListener("beforeinstallprompt", onBeforeInstall);
    window.addEventListener("appinstalled", onInstalled);
    window.addEventListener("pacingame:install-app", onRequest);
    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstall);
      window.removeEventListener("appinstalled", onInstalled);
      window.removeEventListener("pacingame:install-app", onRequest);
    };
  }, [canUsePwa, deferredPrompt, installed]);

  useEffect(() => {
    const onControllerChange = () => setUpdateAvailable(true);
    navigator.serviceWorker?.addEventListener("controllerchange", onControllerChange);
    navigator.serviceWorker?.getRegistration().then((current) => {
      if (!current) return;
      setRegistration(current);
      current.addEventListener("updatefound", () => {
        const worker = current.installing;
        worker?.addEventListener("statechange", () => {
          if (worker.state === "installed" && navigator.serviceWorker.controller) setUpdateAvailable(true);
        });
      });
    }).catch(() => undefined);
    return () => navigator.serviceWorker?.removeEventListener("controllerchange", onControllerChange);
  }, []);

  const install = async () => {
    if (mode === "installed") {
      window.location.reload();
      return;
    }
    if (mode === "prompt" && deferredPrompt) {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "dismissed") setOpen(false);
      setDeferredPrompt(null);
      return;
    }
    if (mode === "store") window.open(PACINGAME_PLAY_STORE_URL, "_blank", "noopener,noreferrer");
  };

  const applyUpdate = () => {
    registration?.waiting?.postMessage({ type: "SKIP_WAITING" });
    window.location.reload();
  };

  if (!open && !updateAvailable) return null;
  return (
    <>
      {updateAvailable && <div className="pwa-update-toast" role="status"><span>Update available</span><button type="button" onClick={applyUpdate}><RefreshCw size={14} /> UPDATE</button></div>}
      {open && <div className="pwa-install-overlay" role="presentation" onClick={() => setOpen(false)}>
        <section className="pwa-install-sheet" role="dialog" aria-modal="true" aria-labelledby="pwa-install-title" onClick={(event) => event.stopPropagation()}>
          <button type="button" className="pwa-install-close" onClick={() => setOpen(false)} aria-label="Close install instructions"><X size={18} /></button>
          <div className="pwa-install-icon"><Download size={24} /></div>
          <span className="shell-eyebrow">PACIN GAME · SECURE LOCAL INSTALL</span>
          <h2 id="pwa-install-title">{mode === "installed" ? "PacinGame is installed" : "Install PacinGame"}</h2>
          {mode === "installed" ? <p>PacinGame is installed on this device and can play offline. Tap below to open the installed app.</p> : mode === "prompt" ? <p>Use the browser’s official install prompt. No APK download, unknown-source setting, account, or payment is required.</p> : mode === "ios" ? <div className="pwa-install-steps"><p>On iPhone or iPad, use Safari:</p><ol><li>Tap the <Share size={14} /> Share button.</li><li>Choose <b>Add to Home Screen</b>.</li><li>Tap <b>Add</b>, then launch PacinGame from your Home Screen.</li></ol></div> : mode === "desktop" ? <div className="pwa-install-steps"><p>Your browser did not expose a prompt yet. In Chrome or Edge:</p><ol><li>Open the browser menu <b>⋮</b>.</li><li>Choose <b>Install PacinGame Universe</b> or <b>Install app</b>.</li></ol></div> : <p>This browser cannot install the PWA directly. Use the official Google Play listing instead.</p>}
          <div className="pwa-install-actions">
            {(mode === "prompt" || mode === "installed" || mode === "store") && <button type="button" className="pwa-install-primary" onClick={() => void install()}>{mode === "installed" ? "OPEN APP" : mode === "store" ? "OPEN GOOGLE PLAY" : "INSTALL APP"}</button>}
            {mode === "store" && <a href={PACINGAME_PLAY_STORE_URL} target="_blank" rel="noopener noreferrer" className="pwa-install-secondary"><ExternalLink size={15} /> Official store listing</a>}
          </div>
          <small>Secure install uses HTTPS and the browser or operating system permission dialog only.</small>
        </section>
      </div>}
    </>
  );
}

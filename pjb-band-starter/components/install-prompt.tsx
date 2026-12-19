"use client";

import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Download, Share2, X } from "lucide-react";

const DISMISSED_KEY = "pjb-install-prompt-dismissed";

type BeforeInstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
};

function readInitialDismissed() {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(DISMISSED_KEY) === "1";
  } catch {
    return false;
  }
}

function detectIos() {
  if (typeof window === "undefined") return false;
  return (
    /iPad|iPhone|iPod/.test(window.navigator.userAgent) ||
    (window.navigator.platform === "MacIntel" &&
      window.navigator.maxTouchPoints > 1)
  );
}

function detectStandalone() {
  if (typeof window === "undefined") return false;
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (window.navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

export function InstallPrompt() {
  const pathname = usePathname();
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [isIos] = useState(detectIos);
  const [isStandalone, setIsStandalone] = useState(detectStandalone);
  const [dismissed, setDismissed] = useState(readInitialDismissed);
  const [showInstructions, setShowInstructions] = useState(false);
  const [show, setShow] = useState(false);

  useEffect(() => {
    if (pathname?.startsWith("/admin")) return;

    const standaloneQuery = window.matchMedia("(display-mode: standalone)");

    const onBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsStandalone(true);
      setShow(false);
    };
    const onStandaloneChange = (event: MediaQueryListEvent) => {
      setIsStandalone(event.matches);
      if (event.matches) setShow(false);
    };

    window.addEventListener(
      "beforeinstallprompt",
      onBeforeInstallPrompt as EventListener
    );
    window.addEventListener("appinstalled", onAppInstalled);
    standaloneQuery.addEventListener("change", onStandaloneChange);

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        onBeforeInstallPrompt as EventListener
      );
      window.removeEventListener("appinstalled", onAppInstalled);
      standaloneQuery.removeEventListener("change", onStandaloneChange);
    };
  }, [pathname]);

  const eligible =
    !pathname?.startsWith("/admin") &&
    !dismissed &&
    !isStandalone &&
    Boolean(deferredPrompt || isIos);

  useEffect(() => {
    if (!eligible) return;
    const timer = window.setTimeout(
      () => setShow(true),
      isIos ? 12_000 : 6_000
    );
    return () => window.clearTimeout(timer);
  }, [eligible, isIos]);

  const dismiss = () => {
    setDismissed(true);
    setShow(false);
    try {
      window.localStorage.setItem(DISMISSED_KEY, "1");
    } catch {
    }
  };

  const install = async () => {
    if (isIos) {
      setShowInstructions(true);
      return;
    }
    if (!deferredPrompt) return;

    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice.outcome === "accepted") {
        setDeferredPrompt(null);
        setShow(false);
      } else {
        dismiss();
      }
    } catch {
      dismiss();
    }
  };

  if (!eligible || !show) return null;

  return (
    <div
      className="install-prompt"
      role="dialog"
      aria-label="Install the Prophet Jeremiah Band app"
    >
      <button
        type="button"
        className="install-prompt__close"
        onClick={dismiss}
        aria-label="Dismiss install prompt"
      >
        <X size={16} />
      </button>

      <div className="install-prompt__top">
        <Image
          src="/icon-192x192.png"
          alt=""
          width={48}
          height={48}
          className="install-prompt__icon"
        />
        <div>
          <p className="install-prompt__eyebrow">APP INSTALL</p>
          <h2 className="install-prompt__title">
            {isIos ? "Get the band app" : "Install the app"}
          </h2>
          <p className="install-prompt__text">
            {isIos
              ? "Add Prophet Jeremiah Band to your home screen for quick access."
              : "Install it for quick access and a full-screen app experience."}
          </p>
        </div>
      </div>

      {showInstructions ? (
        <div className="install-prompt__instructions">
          <p>
            <Share2 size={15} /> On iPhone or iPad, open this site in Safari and:
          </p>
          <ol>
            <li>Tap the <strong>Share</strong> button.</li>
            <li>Choose <strong>Add to Home Screen</strong>.</li>
            <li>Tap <strong>Add</strong>.</li>
          </ol>
        </div>
      ) : (
        <div className="install-prompt__actions">
          <button
            type="button"
            className="install-prompt__secondary"
            onClick={dismiss}
          >
            Not now
          </button>
          <button
            type="button"
            className="install-prompt__primary"
            onClick={install}
          >
            {isIos ? "How to install" : "Install app"}
            {isIos ? <Share2 size={15} /> : <Download size={15} />}
          </button>
        </div>
      )}

      {showInstructions && (
        <div className="install-prompt__actions">
          <button
            type="button"
            className="install-prompt__secondary"
            onClick={() => setShowInstructions(false)}
          >
            Back
          </button>
        </div>
      )}
    </div>
  );
}
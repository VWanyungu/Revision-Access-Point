import { useEffect, useState } from "react";

interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

// Captured at module load: Chromium fires this once, often before any component mounts.
let deferred: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferred = e as InstallPromptEvent;
    notify();
  });
  window.addEventListener("appinstalled", () => {
    deferred = null;
    notify();
  });
}

export type Device = "Android" | "iOS" | "Windows" | "Linux" | "Chrome";

const thisDevice = (): Exclude<Device, "Chrome"> | "other" => {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) return "iOS";
  if (/Android/.test(ua)) return "Android";
  if (/Windows/.test(ua)) return "Windows";
  if (/Linux/.test(ua)) return "Linux"; // after Android, whose UA also says Linux
  return "other";
};

const isInstalled = () =>
  window.matchMedia("(display-mode: standalone)").matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;

/** One install flow behind every device button. Returns a message to show when no native prompt can run. */
export const usePwaInstall = () => {
  const [, rerender] = useState(0);
  useEffect(() => {
    const l = () => rerender((n) => n + 1);
    listeners.add(l);
    return () => void listeners.delete(l);
  }, []);

  /** Resolves to a hint for the user, or null when the browser's own install dialog took over. */
  const install = async (device: Device): Promise<string | null> => {
    if (isInstalled()) return "You're already using the installed app.";
    const here = thisDevice();
    // A web page can only install onto the device it is open on.
    if (device !== "Chrome" && device !== here) return `Open this page on your ${device} device to install it there.`;
    if (here === "iOS") return "In Safari, tap Share, then Add to Home Screen.";
    if (!deferred) return "Open this page in Chrome or Edge, then choose Install app from the browser menu.";
    const prompt = deferred;
    deferred = null; // a prompt event can only be used once
    await prompt.prompt();
    const { outcome } = await prompt.userChoice;
    return outcome === "accepted" ? null : "Install cancelled. You can try again any time.";
  };

  return install;
};

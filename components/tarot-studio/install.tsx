"use client";

import { useEffect } from "react";

type StudioNavigator = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string; type?: string };
  standalone?: boolean;
};

function allowDeckDownload() {
  const { connection, standalone } = navigator as StudioNavigator;
  if (connection?.saveData || /^(slow-2g|2g|3g)$/.test(connection?.effectiveType ?? "")) return false;
  return connection?.type !== "cellular" || standalone || matchMedia("(display-mode: standalone)").matches;
}

function runtimeScripts() {
  // The locale bridge can load a script after hydration. Only include scripts
  // from a direct Studio page load, never an earlier route in the same tab.
  const [navigation] = performance.getEntriesByType("navigation");
  if (!navigation || new URL(navigation.name).pathname !== "/tarot-studio") return [];
  const resources = performance.getEntriesByType("resource") as PerformanceResourceTiming[];
  const completed = resources.filter((r) => r.initiatorType === "script").map((r) => r.name);
  const loading = Array.from(document.scripts, (script) => script.src);
  return [...completed, ...loading].filter((url) =>
    url.startsWith(location.origin + "/_next/static/chunks/"),
  );
}

export function StudioInstall() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !window.isSecureContext || !("serviceWorker" in navigator))
      return;

    let disposed = false;
    const prepare = async () => {
      try {
        const registration = await navigator.serviceWorker.register("/tarot-studio/sw.js", {
          scope: "/tarot-studio",
          updateViaCache: "none",
        });
        const ready = await navigator.serviceWorker.ready;
        if (disposed || ready.scope !== registration.scope) return;
        ready.active?.postMessage({
          type: "studio-warm",
          fullDeck: allowDeckDownload(),
          scripts: runtimeScripts(),
        });
      } catch {
        // Private browsing or disabled workers must not block the online table.
      }
    };
    void prepare();
    window.addEventListener("online", prepare);
    return () => {
      disposed = true;
      window.removeEventListener("online", prepare);
    };
  }, []);

  return null;
}

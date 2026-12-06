"use client";

import { useEffect, useState } from "react";
import { useBrowserValue } from "@/lib/useBrowser";

interface InstallPrompt extends Event {
  prompt: () => Promise<void>;
}

/** "Install on this phone" via the browser (works today, before store approval). */
export function InstallButton() {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);
  const ios = useBrowserValue(() => /iphone|ipad|ipod/i.test(navigator.userAgent), false);

  useEffect(() => {
    const onPrompt = (e: Event) => {
      e.preventDefault();
      setPrompt(e as InstallPrompt);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    return () => window.removeEventListener("beforeinstallprompt", onPrompt);
  }, []);

  if (prompt) {
    return (
      <button type="button" onClick={() => prompt.prompt()} className="self-start font-medium text-ink underline">
        Install dabba on this phone now
      </button>
    );
  }
  if (ios) return <span>On iPhone: tap Share, then “Add to Home Screen” to install now.</span>;
  return <span>On Android Chrome: open the menu (⋮) and tap “Install app”.</span>;
}

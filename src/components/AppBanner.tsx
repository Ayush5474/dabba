"use client";

import Link from "next/link";
import { useState } from "react";
import { useBrowserValue } from "@/lib/useBrowser";

const KEY = "dabba-app-banner-dismissed";

function eligible() {
  const installed = window.matchMedia("(display-mode: standalone)").matches || navigator.userAgent.includes("dabba-app");
  let dismissed = false;
  try {
    dismissed = localStorage.getItem(KEY) === "1";
  } catch {}
  return window.matchMedia("(max-width: 767px)").matches && !installed && !dismissed;
}

/** Small "Get the app" bar on phones, hidden inside the installed app and once dismissed. */
export function AppBanner() {
  const canShow = useBrowserValue(eligible, false);
  const [closed, setClosed] = useState(false);

  if (!canShow || closed) return null;
  return (
    <div className="flex items-center gap-3 bg-ink px-4 py-2.5 text-sm text-white">
      <span className="flex-1">Faster on the dabba app: saved designs, share to your printer.</span>
      <Link href="/app" className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-ink">Get app</Link>
      <button
        type="button"
        aria-label="Dismiss"
        className="flex size-8 items-center justify-center"
        onClick={() => {
          try { localStorage.setItem(KEY, "1"); } catch {}
          setClosed(true);
        }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
      </button>
    </div>
  );
}

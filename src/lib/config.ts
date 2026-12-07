/** Public config. Everything optional so the site still runs (in "setup mode") without keys. */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";
export const RAZORPAY_KEY_ID = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? "";
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");

/** Store links: fill in after the apps are published. Empty = "coming soon". */
export const PLAY_STORE_URL = process.env.NEXT_PUBLIC_PLAY_STORE_URL ?? "";
export const APP_STORE_URL = process.env.NEXT_PUBLIC_APP_STORE_URL ?? "";

export const SUPPORT_EMAIL = process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "support@example.com";

export const isAuthConfigured = Boolean(SUPABASE_URL && SUPABASE_KEY);
export const isPaymentConfigured = Boolean(RAZORPAY_KEY_ID);

/** Price of one print-ready design, in paise (₹149). */
export const DESIGN_PRICE_PAISE = 14900;
export const formatINR = (paise: number) => `₹${(paise / 100).toLocaleString("en-IN")}`;

/** Base path when hosted in a sub-folder (GitHub Pages: "/dabba"). */
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
/** Absolute URL of a page on this site, for email links (uses the current origin in the browser). */
export const pageUrl = (path: string) =>
  `${typeof window === "undefined" ? SITE_URL : window.location.origin}${BASE_PATH}${path}`;

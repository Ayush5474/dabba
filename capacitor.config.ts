import type { CapacitorConfig } from "@capacitor/cli";

/**
 * Native app shell for Google Play and the App Store.
 * The app loads the live website (same account, designs and payments) and adds native features.
 * Set CAP_SERVER_URL to your deployed site before `npx cap sync`.
 */
const config: CapacitorConfig = {
  appId: "in.dabba.app",
  appName: "dabba",
  webDir: "mobile/www", // offline fallback page
  server: {
    url: process.env.CAP_SERVER_URL ?? "https://ayush5474.github.io/dabba/",
    errorPath: "index.html",
  },
  appendUserAgent: "dabba-app",
  backgroundColor: "#ffffff",
  android: { allowMixedContent: false },
  ios: { contentInset: "automatic" },
};

export default config;

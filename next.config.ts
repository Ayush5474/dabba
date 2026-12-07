import type { NextConfig } from "next";

/**
 * Static export for GitHub Pages (same setup as Cashlytix).
 * NEXT_PUBLIC_BASE_PATH = "/dabba" for https://<user>.github.io/dabba, or "" on a custom domain.
 */
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

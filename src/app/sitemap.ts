import type { MetadataRoute } from "next";
import { BASE_PATH, SITE_URL } from "@/lib/config";

export const dynamic = "force-static";

const pages = ["", "/create", "/pricing", "/app", "/faq", "/contact", "/printers", "/terms", "/privacy", "/refund-policy", "/delivery-policy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({ url: `${SITE_URL}${BASE_PATH}${p}/` }));
}

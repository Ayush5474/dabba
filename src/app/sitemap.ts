import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/config";

const pages = ["", "/create", "/pricing", "/app", "/faq", "/contact", "/printers", "/terms", "/privacy", "/refund-policy", "/delivery-policy"];

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map((p) => ({ url: `${SITE_URL}${p}` }));
}

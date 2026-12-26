import type { MetadataRoute } from "next";
import { SITE_LIVE, SITE_URL } from "@/brand/brand";
export default function robots(): MetadataRoute.Robots {
  // Before launch, pages carry noindex. Crawling stays open so that crawlers can read it.
  return { rules: { userAgent: "*", allow: "/", disallow: ["/api/"] }, ...(SITE_LIVE ? { sitemap: `${SITE_URL}/sitemap.xml` } : {}) };
}

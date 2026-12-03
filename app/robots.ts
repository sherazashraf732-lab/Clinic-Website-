import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/utils";

/**
 * TODO(content): this is a demonstration site. Switch to noindex before any
 * public launch so fictional clinic content is not indexed as real care.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}

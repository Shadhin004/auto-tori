import type { MetadataRoute } from "next";
import { SITE_DOMAIN } from "@/lib/i18n/config";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/"],
    },
    sitemap: `${SITE_DOMAIN}/sitemap.xml`,
  };
}

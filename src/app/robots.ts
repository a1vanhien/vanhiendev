import type { MetadataRoute } from "next";
import { publicEnv } from "@/lib/env";

/**
 * robots.txt.
 *
 * The admin area, the API and the login page are excluded from crawling.
 */
export default function robots(): MetadataRoute.Robots {
  const baseUrl = publicEnv.siteUrl.replace(/\/$/, "");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/admin/", "/api/", "/login"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
    host: baseUrl,
  };
}

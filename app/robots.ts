import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

// Everything behind sign-in stays out of search indexes; only the public pages are listed.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/docs/"],
    },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}

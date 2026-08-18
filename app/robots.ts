import type { MetadataRoute } from "next";
import { isProductionIndexable, SITE_URL } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  if (!isProductionIndexable()) {
    return {
      rules: {
        userAgent: "*",
        allow: ["/google512f355f4a6e1b7d.html"],
        disallow: "/",
      },
    };
  }

  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/google512f355f4a6e1b7d.html"],
        disallow: ["/api/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: new URL(SITE_URL).host,
  };
}

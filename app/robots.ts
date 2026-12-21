import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        // Public GET catalogs only; personal, AI and commerce APIs stay blocked.
        allow: ["/", "/api/products.json$", "/api/ai-profile.json$"],
        disallow: [
          "/api/",
          "/report/",
          "/work/",
          "/account",
          "/admin",
          "/checkout/",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}

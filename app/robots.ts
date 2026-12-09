import type { MetadataRoute } from "next";
import { absoluteUrl, siteUrl } from "@/lib/seo";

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
          // Side/test apps — not main DestinyPixel product
          "/candy",
          "/candy/",
          "/canddy",
          "/canddy/",
          "/jake",
          "/jake/",
          "/english",
          "/english/",
          "/danci",
          "/danci/",
          "/xiaoshou",
          "/xiaoshou/",
          "/prompt",
          "/prompt/",
          "/juben",
          "/juben/",
          "/daoyan",
          "/daoyan/",
          "/zhenggu",
          "/zhenggu/",
          "/zhongyi1",
          "/zhongyi1/",
          "/zhongyi2",
          "/zhongyi2/",
          "/ruilan",
          "/ruilan/",
          "/mazu",
          "/mazu/",
          "/meizhouma",
          "/meizhouma/",
          "/mv",
          "/mv/",
          "/jiankangbao",
          "/jiankangbao/",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: siteUrl,
  };
}

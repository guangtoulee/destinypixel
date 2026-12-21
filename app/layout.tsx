import type { Metadata, Viewport } from "next";
import { TrustFooter } from "@/components/trust-footer";
import { SiteAnalytics } from "@/components/site-analytics";
import { Suspense } from "react";
import { DocumentLanguage } from "@/components/document-language";
import { DocumentHtml } from "@/components/document-html";
import {
  defaultSeoDescription,
  routeSeo,
  seoKeywordClusters,
  siteName,
  siteUrl,
} from "@/lib/seo";
import { TraditionalChineseBridge } from "@/components/traditional-chinese-bridge";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: siteName,
  title: {
    default: routeSeo.home.title,
    template: `%s | ${siteName}`,
  },
  description: defaultSeoDescription,
  keywords: seoKeywordClusters,
  authors: [{ name: siteName, url: siteUrl }],
  creator: siteName,
  publisher: siteName,
  category: "Lifestyle",
  verification: {
    // Public ownership token; keep it published to retain Search Console access.
    google: [
      "SsYxZaeoaR_5wiEsMJGN1AMLSRBP2bhORlhuhlgWoDQ",
      ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
        ? [process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION]
        : []),
    ],
    other: {
      "baidu-site-verification": "codeva-kXKVQLaVRO",
    },
  },
  openGraph: {
    type: "website",
    url: "/",
    title: routeSeo.home.title,
    description: defaultSeoDescription,
    siteName,
    locale: "en_US",
    alternateLocale: ["zh_CN", "zh_TW", "ru_RU"],
    images: [
      {
        url: "/opengraph-image",
        width: 1200,
        height: 630,
        alt: "DestinyPixel multidimensional birth map",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: routeSeo.home.title,
    description: defaultSeoDescription,
    images: ["/opengraph-image"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <DocumentHtml>
      <body>
        <Suspense fallback={null}><DocumentLanguage /></Suspense>
        <TraditionalChineseBridge />
        {children}
        <TrustFooter />
        <SiteAnalytics />
      </body>
    </DocumentHtml>
  );
}

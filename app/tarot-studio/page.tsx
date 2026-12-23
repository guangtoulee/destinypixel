import type { Metadata, Viewport } from "next";
import { normalizeReportLocale } from "@/lib/report-i18n";
import { journalOgLocales, sectionHref } from "@/lib/locale-links";
import { getStudioGuide } from "@/lib/tarot-studio/guide";
import { studioCopy } from "@/lib/tarot-studio/copy";
import { studioLanguages, studioPath as path } from "@/lib/tarot-studio/entry";
import { StudioInstall } from "@/components/tarot-studio/install";
import { Studio } from "@/components/tarot-studio/Studio";
import "./studio.css";
import "./sheets.css";

type Props = { searchParams: Promise<{ locale?: string | string[] }> };
async function language({ searchParams }: Props) {
  const { locale } = await searchParams;
  const normalized = normalizeReportLocale(typeof locale === "string" ? locale : "en");
  return normalized === "ru" ? "en" : normalized;
}
export const viewport: Viewport = {
  themeColor: "#101e2d",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};
export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await language(props);
  const copy = studioCopy(locale);
  const title = copy.seo + " | DestinyPixel",
    description = copy.description,
    canonical = sectionHref(path, locale);
  const images = [path + "/icon-512.png"];
  return {
    title: { absolute: title },
    description,
    applicationName: copy.title,
    keywords: [copy.seo, copy.album, copy.entry],
    alternates: {
      canonical,
      languages: studioLanguages,
    },
    openGraph: {
      type: "website",
      title,
      description,
      images,
      url: canonical,
      locale: journalOgLocales[locale],
    },
    twitter: { card: "summary", title, description, images },
    appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: copy.title },
    icons: { apple: path + "/icon-192.png", icon: path + "/mark.svg" },
    manifest: sectionHref(path + "/app.webmanifest", locale),
  };
}
export default async function Page(props: Props) {
  const locale = await language(props);
  return (
    <>
      <Studio key={locale} locale={locale} copy={studioCopy(locale)} cards={await getStudioGuide(locale)} />
      <StudioInstall key={"install-" + locale} />
    </>
  );
}

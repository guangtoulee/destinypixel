import type { Metadata } from "next";
import { absoluteUrl } from "@/lib/seo";
import { replayCopy } from "@/lib/replay/copy";
import { replayPaths, replayPath, type ReplayLocale } from "@/lib/replay/paths";
import { YearReview } from "@/components/year-review";

type Props = { searchParams: Promise<{ locale?: string | string[] }> };
async function language(props: Props): Promise<ReplayLocale> {
  const { locale } = await props.searchParams;
  return locale === "zh" || locale === "zh-TW" ? locale : "en";
}
export async function generateMetadata(props: Props): Promise<Metadata> {
  const locale = await language(props);
  const { title, description } = replayCopy(locale);
  const canonical = absoluteUrl(replayPath(locale));
  const languages = Object.fromEntries(Object.entries(replayPaths).map(([key, value]) => [key, absoluteUrl(value)]));
  return {
    title,
    description,
    alternates: { canonical, languages },
    openGraph: { title, description, url: canonical },
  };
}
export default async function Page(props: Props) {
  const locale = await language(props);
  return <YearReview locale={locale} c={replayCopy(locale)} />;
}

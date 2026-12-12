import { ClientEntry } from "./ClientEntry";
import Orbit from "@/components/orbit/orbit";
import { demoOrbitData } from "@/lib/celestial/orbit-data";
import { celestialCopy } from "@/lib/celestial/copy";
import { normalizeReportLocale } from "@/lib/report-i18n";

export default async function XingpanPage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; locale?: string }>;
}) {
  const params = await searchParams;
  if (params.view === "classic") return <ClientEntry />;
  const locale = normalizeReportLocale(params.locale || "zh");
  const copy = celestialCopy(locale);
  return (
    <Orbit
      demo
      locale={locale}
      data={demoOrbitData()}
      signs={copy.signs}
      names={copy.planetNames}
    />
  );
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; locale?: string }>;
}) {
  const { locale, view } = await searchParams;
  if (view === "classic") return {};
  const [title, description] = {
    zh: [
      "星命仪｜八字与星盘合参",
      "点选四柱，看金青双鲤游过黄道，探索十颗星体的落座、宫位与八字五行分布。",
    ],
    "zh-TW": [
      "星命儀｜八字與星盤合參",
      "點選四柱，看金青雙鯉游過黃道，探索十顆星體的星座、宮位與八字五行分布。",
    ],
    en: [
      "Star Loom | BaZi and your natal chart",
      "Explore your Four Pillars, ten planetary placements and Five Phases in an interactive animated chart.",
    ],
    ru: [
      "Звёздный круг | Бацзы и натальная карта",
      "Выберите столп Бацзы, узнайте положение планет в знаках и домах и изучите распределение пяти стихий.",
    ],
  }[normalizeReportLocale(locale || "zh")];
  const social = { title, description, images: ["/orbit-koi.webp"] };
  return {
    title,
    description,
    openGraph: { ...social, type: "website", url: "/xingpan" },
    twitter: { ...social, card: "summary_large_image" },
  };
}

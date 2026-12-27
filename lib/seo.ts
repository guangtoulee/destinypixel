import { replayPath, replayPaths } from "./replay/paths";
import type { Metadata } from "next";
import { normalizeReportLocale, type ReportLocale } from "@/lib/report-i18n";
import { hasLocalizedSeo, localizedSeoCopy } from "@/lib/seo-locales";

export const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
  "https://www.destinypixel.com";

export const siteName = "DestinyPixel";

export const defaultSeoDescription =
  "Free BaZi Day Pillar calculator, 78-card Tarot, Guanyin fortune sticks, I Ching casting, compatibility readings, and five-element bracelet design.";

export const seoKeywordClusters = [
  "birth chart reading",
  "natal chart reading",
  "free birth chart",
  "AI astrology reading",
  "personal astrology report",
  "current transits astrology",
  "tarot reading online",
  "yes no tarot",
  "temple sticks oracle",
  "Guanyin oracle sticks",
  "Guandi oracle sticks",
  "Yuelao love oracle",
  "Wong Tai Sin oracle sticks",
  "AI temple stick interpretation",
  "palm reading online",
  "AI palm reading",
  "face reading online",
  "physiognomy reading",
  "Bazi calculator",
  "Four Pillars of Destiny",
  "Chinese astrology reading",
  "day pillar animal",
  "five elements personality",
  "five elements colors",
  "crystal bracelet",
  "gemstone bracelet",
  "energy bracelet",
  "2026 astrology forecast",
  "2026 fortune reading",
  "compatibility reading",
  "spiritual self discovery",
  "inner guidance",
  "八字排盘",
  "八字流年",
  "大运流年",
  "日柱",
  "五行",
  "五行穿搭",
  "五行颜色",
  "水晶手串",
  "能量手串",
  "星盘",
  "星座运势",
  "塔罗占卜",
  "观音灵签",
  "关帝灵签",
  "月老灵签",
  "财神灵签",
  "黄大仙灵签",
  "AI解签",
  "灵签解签",
  "手相分析",
  "面相分析",
  "六爻起卦",
  "问事占卜",
  "合盘",
  "натальная карта онлайн",
  "астрологический прогноз",
  "таро онлайн",
  "хиромантия онлайн",
  "китайская астрология",
];

export const routeSeo = {
  home: {
    path: "/",
    title: "DestinyPixel: Free BaZi, Tarot & Fortune Sticks",
    description: defaultSeoDescription,
    keywords: [
      "multidimensional birth map",
      "60 Day Pillars",
      "Mountain-Lake Tarot",
      "Chinese fortune sticks",
      "tropical birth chart",
      "Bazi astrology compatibility",
      "六十日柱",
      "山湖塔罗",
      "求签问事",
      "本命星盘",
      "关系合盘",
    ],
  },
  learn: {
    path: "/learn",
    title: "DestinyPixel Beginner Guide | Choose a Tool & Get Started",
    description:
      "Learn how to use birth maps, Birth Totems, palm and face reflection, question oracles, temple sticks, and five-element crystal bracelet design.",
    keywords: [
      "astrology guide",
      "tarot guide",
      "Bazi guide",
      "palm reading guide",
      "玄学搜索",
      "AI命理解读",
    ],
  },
  tools: {
    path: "/tools",
    title: "DestinyPixel Observatory | Birth Maps, Tarot, Fortune Sticks & Compatibility",
    description:
      "Explore 60 Day Pillar cards, natal birth charts, Birth Totems, Mountain-Lake Tarot, I Ching six-line casting, temple fortune sticks, and relationship compatibility.",
    keywords: [
      "DestinyPixel tools",
      "birth chart tools",
      "60 Day Pillars",
      "Birth Totem",
      "Tarot studio",
      "I Ching casting",
      "temple sticks",
      "relationship compatibility",
    ],
  },
  palm: {
    path: "/palm",
    title: "AI Palm Reading Online | DestinyPixel Palm Studio",
    description:
      "Get a symbolic palm reading from the details you confirm; an optional photo stays in your browser as a visual reference.",
    keywords: [
      "AI palm reading",
      "palmistry online",
      "palm lines reading",
      "hand reading",
      "手相分析",
      "掌纹分析",
    ],
  },
  face: {
    path: "/face",
    title: "AI Face Reading Online | DestinyPixel Face Studio",
    description:
      "Reflect on the facial features and expressions you describe; an optional photo stays in your browser and is not analyzed by AI.",
    keywords: [
      "AI face reading",
      "face reading online",
      "physiognomy",
      "facial reading",
      "面相分析",
      "五官面相",
    ],
  },
  oracle: {
    path: "/oracle",
    title: "Question Oracle · Tarot & Liuyao Reading",
    description:
      "Ask one clear question and receive a visual Tarot and hexagram-style reading with direct guidance for love, career, money, timing, and decisions.",
    keywords: [
      "tarot reading online",
      "yes no tarot",
      "love tarot",
      "career tarot",
      "Liuyao oracle",
      "六爻起卦",
      "问事占卜",
    ],
  },
  sticks: {
    path: "/sticks",
    title: "Free Guanyin Fortune Sticks & Kau Cim Online",
    description:
      "Draw a free Guanyin fortune stick or look up a Kau Cim number. Compare five traditions, check the source of the text and explore an optional AI reading.",
    keywords: [
      "temple sticks oracle",
      "Guanyin sticks",
      "Guandi sticks",
      "Yuelao oracle",
      "wealth oracle",
      "Wong Tai Sin sticks",
      "AI stick interpretation",
      "观音灵签",
      "关帝灵签",
      "月老灵签",
      "五路财神灵签",
      "黄大仙灵签",
    ],
  },
  insights: {
    path: "/insights",
    title: "DestinyPixel Insight Studios | Palm, Face & Question Readings",
    description:
      "Choose symbolic palm or face reflection based on details you describe, or explore one question with a Tarot and Liuyao-inspired oracle.",
    keywords: [
      "AI fortune reading",
      "spiritual insight tools",
      "tarot palm face reading",
      "玄学工具",
      "AI占卜",
    ],
  },
  atelier: {
    path: "/atelier",
    title: "Five Elements Crystal Bracelet Builder",
    description:
      "Explore Metal, Wood, Water, Fire & Earth gemstone colors. Arrange a symbolic five-element crystal bracelet bead by bead and download your custom design.",
    keywords: [
      "five elements colors",
      "crystal bracelet builder",
      "gemstone energy bracelet",
      "Bazi colors",
      "五行穿搭",
      "水晶手串定制",
      "能量手串",
      "灵石工坊",
    ],
  },
  tuteng: {
    path: "/tuteng",
    title: "Birth Totem | 本命灵构 · Interactive Bazi Geometry",
    description:
      "Turn your Four Pillars, five elements, polarity, hidden stems, and Ten Gods into a deterministic interactive geometric Birth Totem with plain-language explanations.",
    keywords: [
      "Birth Totem",
      "Totem Matrix",
      "interactive Bazi visualization",
      "Four Pillars geometry",
      "five elements visualization",
      "本命灵构",
      "八字图腾",
      "五行可视化",
      "十神能力",
    ],
  },
  juben: {
    path: "/juben",
    locale: "zh",
    title: "AI 短剧剧本生产台 | 分镜脚本、导演剧本与视频 Prompt",
    description:
      "把一个创意拆成短剧故事圣经、分集大纲、导演剧本、镜头表、分镜 prompt、运镜 prompt、剪辑 prompt 和配音脚本，适合接 Lovart 与 Grok 视频生成。",
    keywords: [
      "AI短剧剧本",
      "短剧分镜脚本",
      "导演剧本生成器",
      "分镜prompt",
      "运镜prompt",
      "剪辑prompt",
      "配音脚本",
      "Lovart storyboard prompt",
      "Grok video prompt",
      "short drama script generator",
      "shot list generator",
    ],
  },
  daoyan: {
    path: "/daoyan",
    locale: "zh",
    title: "AI 导演工作台 | 连续短剧剧本、资产锁定与视频生产包",
    description:
      "从故事立项、人物场景资产锁定和分集因果，到完整单集导演本、连续视频单元、首末帧 Prompt 与生产看板，面向 Lovart、Grok 和 AI 短剧制作。",
    keywords: [
      "AI导演",
      "AI短剧工作流",
      "连续短剧剧本",
      "短剧导演脚本",
      "角色一致性",
      "首尾帧提示词",
      "Lovart prompt",
      "Grok video prompt",
      "AI film production workflow",
      "vertical drama director",
    ],
  },
  prompt: {
    path: "/prompt",
    locale: "zh",
    title: "AI Prompt 雷达 | 图片视频提示词、中文扩写与案例拆解",
    description:
      "面向中文创作者的 AI Prompt 工作台与案例库：智能扩写简单描述，图片反推 Prompt，按主题浏览热门图片、视频与工作流，并查看中文拆解和原始来源。",
    keywords: [
      "AI prompt",
      "提示词",
      "图片提示词",
      "视频提示词",
      "prompt瀑布流",
      "图片反推prompt",
      "AI提示词扩写",
      "X prompt trends",
      "Midjourney prompt",
      "Grok image prompt",
      "Seedance video prompt",
      "Veo prompt",
      "Seedance 2.0 prompt",
      "手机自拍 prompt",
      "AI人像提示词",
      "AI视频运镜提示词",
    ],
  },
};

export function absoluteUrl(path = "/") {
  return new URL(path, siteUrl).toString();
}

// Only advertise Traditional Chinese where the initial HTML is translated.
const traditionalServerPaths = new Set(["/", "/sticks", "/sticks/guanyin", "/atelier", "/tools", "/2027", "/day-pillar"]);

export function languageAlternates(path: string) {
  if (path === "/2026") return replayPaths;
  if (!hasLocalizedSeo(path)) return undefined;
  const hasRussian = "ru" in localizedSeoCopy[path];
  return {
    en: path,
    "zh-Hans": `${path}?locale=zh`,
    ...(traditionalServerPaths.has(path) ? { "zh-Hant": `${path}?locale=zh-TW` } : {}),
    ...(hasRussian ? { ru: `${path}?locale=ru` } : {}),
    "x-default": path,
  };
}

export function canonicalPagePath(path: string, locale = "en") {
  if (path === "/2026") return replayPath(locale === "zh" || locale === "zh-TW" ? locale : "en");
  if (!hasLocalizedSeo(path)) return path;
  const normalized = normalizeReportLocale(locale);
  return normalized !== "en" && normalized in localizedSeoCopy[path]
    ? `${path}?locale=${normalized}`
    : path;
}

export function makePageMetadata({
  path,
  title,
  description,
  keywords = [],
  noindex = false,
  locale = "en",
}: {
  path: string;
  title: string;
  description: string;
  keywords?: string[];
  noindex?: boolean;
  locale?: string;
}): Metadata {
  const normalizedLocale = normalizeReportLocale(locale);
  const localized = hasLocalizedSeo(path)
    ? (localizedSeoCopy[path] as Partial<Record<ReportLocale, readonly [string, string]>>)[normalizedLocale]
    : undefined;
  const pageTitle = localized?.[0] ?? title;
  const pageDescription = localized?.[1] ?? description;
  const brandedTitle = pageTitle.includes(siteName) ? pageTitle : `${pageTitle} | ${siteName}`;
  const canonical = canonicalPagePath(path, locale);
  const language = localized ? normalizedLocale : hasLocalizedSeo(path) ? "en" : normalizedLocale;

  return {
    title: { absolute: brandedTitle },
    description: pageDescription,
    keywords: [siteName, ...keywords],
    alternates: {
      canonical,
      languages: (normalizedLocale === "zh-TW" && !traditionalServerPaths.has(path)) || noindex ? undefined : languageAlternates(path),
    },
    openGraph: {
      type: "website",
      url: canonical,
      title: brandedTitle,
      description: pageDescription,
      siteName,
      locale: language === "zh" ? "zh_CN" : language === "zh-TW" ? "zh_TW" : language === "ru" ? "ru_RU" : "en_US",
      images: [
        {
          url: "/opengraph-image",
          width: 1200,
          height: 630,
          alt: `${siteName} multidimensional birth map`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: brandedTitle,
      description: pageDescription,
      images: ["/opengraph-image"],
    },
    robots: noindex
      ? {
          index: false,
          follow: false,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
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
}

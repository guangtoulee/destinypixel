import { trustPaths, trustMetadata, type TrustPath } from "@/lib/trust-pages";
import { hexagramNumber } from "@/lib/hexagram-learning/identity";
import { hexagramMetadata } from "@/lib/hexagram-learning/metadata";
import { trigramIdFromSlug } from "@/lib/trigram-learning/identity";
import { trigramMetadata } from "@/lib/trigram-learning/metadata";
import { ichingHref } from "@/lib/iching/paths";
import { productFactsHref } from "./product-facts";
import { compatibilityHref } from "./compatibility/copy";
import assert from "node:assert/strict";
import test from "node:test";
import { dreamMetadata } from "./dreams/metadata";
import { dreamLocale } from "./dreams/paths";
import { findDream } from "./dreams/catalog";
import { dreamSlugs } from "@/lib/dreams/types";
import sitemap from "@/app/sitemap";
import { discoveryHref } from "@/lib/discovery";
import { celestialHref } from "@/lib/celestial/copy";
import { studioEntry, studioPath } from "@/lib/tarot-studio/entry";
import { normalizeReportLocale } from "@/lib/report-i18n";
import promptSitemap from "@/app/prompt/sitemap";
import { getIndexablePromptItems, promptItemHref } from "@/lib/prompt-library";
import { absoluteUrl, canonicalPagePath, languageAlternates, makePageMetadata, routeSeo } from "@/lib/seo";
import { getJournalArticle, journalMetadata, dayPillarLibraryMetadata, normalizeJournalLocale } from "@/lib/journal";
import { tarotLearningId } from "@/lib/tarot-learning/paths";
import { tarotLearningMetadata } from "@/lib/tarot-learning/metadata";

test("translated landing pages keep their own canonical and translated search text", () => {
  const zh = makePageMetadata({ ...routeSeo.home, locale: "zh" });
  const ru = makePageMetadata({ ...routeSeo.tuteng, locale: "ru" });
  assert.equal(zh.alternates?.canonical, "/?locale=zh");
  assert.match(JSON.stringify(zh.title), /六十日柱、塔罗、灵签、本命星盘与关系合盘/);
  assert.match(zh.description ?? "", /六十篇完整画像/);
  assert.equal(ru.alternates?.canonical, "/tuteng?locale=ru");
  assert.match(JSON.stringify(ru.title), /Тотем/);
  assert.equal(zh.openGraph?.url, "/?locale=zh");
});

test("English and invalid locale aliases do not create duplicate canonical URLs", () => {
  assert.equal(canonicalPagePath("/palm", "en"), "/palm");
  assert.equal(canonicalPagePath("/palm", "unknown"), "/palm");
  assert.equal(canonicalPagePath("/palm", "cn"), "/palm?locale=zh");
  assert.equal(canonicalPagePath("/tools", "ru"), "/tools?locale=ru");
  assert.equal(canonicalPagePath("/tools", "zh-TW"), "/tools?locale=zh-TW");
  assert.equal(canonicalPagePath("/tools", "invalid"), "/tools");
  assert.equal(canonicalPagePath("/2027", "ru"), "/2027?locale=ru");
});

test("language alternates only claim translations that exist in initial HTML", () => {
  for (const path of ["/learn", "/daoyan", "/juben", "/prompt", "/xingpan", "/ultra", "/english"]) {
    assert.equal(languageAlternates(path), undefined, path);
  }
  assert.deepEqual(languageAlternates("/tools"), {
    en: "/tools",
    "zh-Hans": "/tools?locale=zh",
    "zh-Hant": "/tools?locale=zh-TW",
    ru: "/tools?locale=ru",
    "x-default": "/tools",
  });
  const traditional = makePageMetadata({ ...routeSeo.home, locale: "zh-TW" });
  assert.equal(traditional.alternates?.canonical, "/?locale=zh-TW");
  assert.equal(traditional.alternates?.languages?.["zh-Hant"], "/?locale=zh-TW");
});

test("standalone tools never inherit a homepage canonical or unrelated keywords", () => {
  const metadata = makePageMetadata({ path: "/english", title: "Bright Steps English | DestinyPixel", description: "English practice", keywords: ["English learning"] });
  assert.equal(metadata.alternates?.canonical, "/english");
  assert.equal(metadata.alternates?.languages, undefined);
  assert.deepEqual(metadata.title, { absolute: "Bright Steps English | DestinyPixel" });
  assert.deepEqual(metadata.keywords, ["DestinyPixel", "English learning"]);
});

test("every advertised language variant has a reciprocal canonical sitemap entry", () => {
  const entries = sitemap();
  const byUrl = new Map(entries.map((entry) => [entry.url, entry]));
  assert.equal(byUrl.size, entries.length, "sitemap URLs must be unique");
  for (const entry of entries) {
    for (const variant of Object.values(entry.alternates?.languages ?? {})) {
      assert.ok(variant);
      const target = byUrl.get(variant);
      assert.ok(target, `${variant} needs its own sitemap entry`);
      assert.deepEqual(target.alternates, entry.alternates);
      const url = new URL(variant);
      const canonical = url.pathname === "/journal/day-pillars"
        ? dayPillarLibraryMetadata(normalizeJournalLocale(url.searchParams.get("locale") ?? undefined)).alternates?.canonical
        : url.pathname === "/journal/hexagrams" || hexagramNumber(url.pathname.split("/")[2] ?? "")
        ? hexagramMetadata(normalizeJournalLocale(url.searchParams.get("locale") ?? undefined),hexagramNumber(url.pathname.split("/")[2] ?? "")).alternates?.canonical
        : url.pathname === "/journal/tarot-cards" || tarotLearningId(url.pathname.split("/")[2] ?? "")
        ? tarotLearningMetadata(normalizeJournalLocale(url.searchParams.get("locale") ?? undefined), tarotLearningId(url.pathname.split("/")[2] ?? "")).alternates?.canonical
        : url.pathname === "/journal/trigrams" || trigramIdFromSlug(url.pathname.split("/")[2] ?? "")
        ? trigramMetadata(normalizeJournalLocale(url.searchParams.get("locale") ?? undefined),trigramIdFromSlug(url.pathname.split("/")[2] ?? "")).alternates?.canonical
        : url.pathname === "/journal" || url.pathname.startsWith("/journal/")
        ? journalMetadata(normalizeJournalLocale(url.searchParams.get("locale") ?? undefined), getJournalArticle(url.pathname.split("/")[2])).alternates?.canonical
        : trustPaths.some(path => path === url.pathname) ? trustMetadata(url.pathname as TrustPath, normalizeReportLocale(url.searchParams.get("locale") ?? "en")).alternates?.canonical
        : url.pathname === "/product-facts" ? productFactsHref(normalizeReportLocale(url.searchParams.get("locale") ?? "en"))
        : url.pathname === "/compatibility" ? compatibilityHref(normalizeReportLocale(url.searchParams.get("locale") ?? "en"))
        : url.pathname === "/dreams" || url.pathname.startsWith("/dreams/")
        ? dreamMetadata(dreamLocale(url.searchParams.get("locale") ?? undefined), findDream(url.pathname.split("/")[2])).alternates?.canonical
        : url.pathname === "/discover" ? discoveryHref(normalizeReportLocale(url.searchParams.get("locale") ?? "en"))
        : url.pathname === studioPath ? studioEntry(normalizeReportLocale(url.searchParams.get("locale") ?? "en")).href
        : url.pathname === "/astrology" || url.pathname === "/tarot" ? celestialHref(url.pathname, normalizeReportLocale(url.searchParams.get("locale") ?? "en"))
        : url.pathname === "/iching" ? ichingHref(normalizeReportLocale(url.searchParams.get("locale") ?? "en"))
        : canonicalPagePath(url.pathname, url.searchParams.get("locale") ?? "en");
      assert.equal(absoluteUrl(String(canonical)), variant);
    }
  }
  const reviewAlternates = {en: absoluteUrl("/2026"), "x-default": absoluteUrl("/2026"),
    "zh-Hans": absoluteUrl("/2026?locale=zh"), "zh-Hant": absoluteUrl("/2026?locale=zh-TW")};
  for (const url of new Set(Object.values(reviewAlternates))) {
    assert.deepEqual(byUrl.get(url)?.alternates?.languages, reviewAlternates);
  }
  assert.ok(!byUrl.has(absoluteUrl("/2026?locale=ru")));
  const studioAlternates = {
    en: absoluteUrl("/tarot-studio"),
    "zh-Hans": absoluteUrl("/tarot-studio?locale=zh"),
    "zh-Hant": absoluteUrl("/tarot-studio?locale=zh-TW"),
    "x-default": absoluteUrl("/tarot-studio"),
  };
  for (const url of new Set(Object.values(studioAlternates))) {
    assert.deepEqual(byUrl.get(url)?.alternates?.languages, studioAlternates);
  }
  assert.ok(!byUrl.has(absoluteUrl("/tarot-studio?locale=ru")));
  for (const path of ["/tools", "/tools?locale=zh", "/tools?locale=zh-TW", "/tools?locale=ru"]) {
    assert.ok(byUrl.has(absoluteUrl(path)), path);
  }
  assert.ok(byUrl.has(absoluteUrl("/atelier")));
  const traditionalEntries = entries.filter((entry) => entry.url.includes("locale=zh-TW"));
  assert.ok(traditionalEntries.length > 0);
  assert.ok(traditionalEntries.every((entry) => (new URL(entry.url).pathname.startsWith("/journal") || ["/dreams", ...dreamSlugs.map(slug => "/dreams/" + slug), "/", "/tools", "/discover", "/compatibility", "/sticks", "/atelier", "/astrology", "/tarot", "/tarot-studio", "/iching", "/product-facts", "/2026", "/2027", "/day-pillar", "/about", "/contact", "/privacy", "/terms", "/sticks/guanyin"].includes(new URL(entry.url).pathname))));
});

test("day pillar sitemap lists all four reciprocal language pages, never personal or shared-card variants", () => {
  const entries = sitemap().filter((entry) => new URL(entry.url).pathname === "/day-pillar");
  const expected = {
    en: absoluteUrl("/day-pillar"),
    "zh-Hans": absoluteUrl("/day-pillar?locale=zh"),
    "zh-Hant": absoluteUrl("/day-pillar?locale=zh-TW"),
    ru: absoluteUrl("/day-pillar?locale=ru"),
    "x-default": absoluteUrl("/day-pillar"),
  };
  assert.deepEqual(entries.map((entry) => entry.url).sort(), [...new Set(Object.values(expected))].sort());
  for (const entry of entries) {
    assert.deepEqual(entry.alternates?.languages, expected);
    assert.deepEqual([...new URL(entry.url).searchParams.keys()].filter((key) => key !== "locale"), []);
  }
});

test("sitemap modification dates describe content rather than request time", () => {
  const entries = sitemap();
  const promptEntries = promptSitemap();
  assert.equal(entries.find((entry) => entry.url === absoluteUrl("/"))?.lastModified, "2026-12-21");
  assert.equal(promptEntries.find((entry) => entry.url === absoluteUrl("/prompt/about"))?.lastModified, undefined);
  for (const entry of promptEntries.filter((entry) => /\/prompt\/(case|article)\//.test(entry.url))) {
    assert.ok(entry.lastModified instanceof Date);
    assert.ok(Number.isFinite(entry.lastModified.getTime()));
  }
  assert.deepEqual(sitemap(), entries);
});

test("the metaphysics sitemap excludes experiments while Prompt keeps its own inventory", () => {
  const unrelated = ["/ultra", "/xingpan", "/prompt", "/juben", "/daoyan", "/image", "/english", "/danci"];
  for (const entry of sitemap()) {
    const path = new URL(entry.url).pathname;
    assert.ok(!unrelated.some((prefix) => path === prefix || path.startsWith(`${prefix}/`)), path);
  }
  const promptUrls = new Set(promptSitemap().map((entry) => entry.url));
  assert.ok(promptUrls.has(absoluteUrl("/prompt")));
  assert.ok(promptUrls.has(absoluteUrl("/prompt/articles")));
  assert.ok([...promptUrls].every((url) => new URL(url).pathname.startsWith("/prompt")));
  for (const item of getIndexablePromptItems()) {
    assert.ok(promptUrls.has(absoluteUrl(promptItemHref(item))), item.id);
  }
});


test("fortune sticks advertises four reciprocal server-rendered languages", () => {
  const languages = languageAlternates("/sticks");
  assert.equal(languages?.["zh-Hant"], "/sticks?locale=zh-TW");
  for (const locale of ["en", "zh", "zh-TW", "ru"]) {
    const metadata = makePageMetadata({ ...routeSeo.sticks, locale });
    assert.deepEqual(metadata.alternates?.languages, languages);
  }
  assert.equal(sitemap().filter(entry => new URL(entry.url).pathname === "/sticks").length, 4);
});

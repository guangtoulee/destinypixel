import assert from "node:assert/strict";
import { createRequire } from "node:module";
import test from "node:test";
import { Children, isValidElement, type ReactNode } from "react";
import {
  analyticsPage,
  isMainSitePath,
  sanitizeAnalyticsUrl,
  toolForForm,
  trackToolEvent,
} from "../analytics";
import { findItems } from "../directory-search";
import { absoluteUrl } from "../seo";
import { dreamTools } from "./contract";
import { dreamHref, dreamLocale, libraryLabel } from "./paths";
import { findDreams } from "./search";
import { dreamLocales, dreamSlugs, type DreamSlug } from "./types";

// Load the server modules in a plain tsx test, without Next's CSS loader or client components.
// Leave the actual home links, directory data, locale helpers and sitemap in place.
function loadSite() {
  const require = createRequire(import.meta.url);
  const modules = require("node:module") as {
    _load: (key: string, parent: unknown, main: boolean) => unknown;
  };
  const original = modules._load;
  const stubs = new Set([
    "server-only",
    "lucide-react",
    "@/components/orbit/entry",
    "@/components/v2/observatory-plate",
    "@/components/v2/site-chrome",
    "@/components/v2/home-hero-interactive",
  ]);
  modules._load = (name, parent, main) =>
    stubs.has(name) || name.endsWith(".css") ? {} : original(name, parent, main);
  try {
    return {
      catalog: require("./catalog") as typeof import("./catalog"),
      copy: require("./copy") as typeof import("./copy"),
      metadata: require("./metadata") as typeof import("./metadata"),
      sitemap: (require("../../app/sitemap") as typeof import("../../app/sitemap")).default,
      home: (require("../../components/home-gateway") as typeof import("../../components/home-gateway"))
        .default,
      tools: require("../tool-directory") as typeof import("../tool-directory"),
      directory: require("../directory-index") as typeof import("../directory-index"),
    };
  } finally {
    modules._load = original;
  }
}

const { catalog, copy, metadata, sitemap, home, tools, directory } = loadSite();
const { article, canPublish, findDream, publishedDreams, relatedDreams, searchIndex } = catalog;
const locales = ["en", "zh", "zh-TW"] as const;
const lang = { en: "en", zh: "zh-Hans", "zh-TW": "zh-Hant" };
const og = { en: "en_US", zh: "zh_CN", "zh-TW": "zh_TW" };

test("every published dream has a unique slug, valid dates and working related links", () => {
  assert.deepEqual([...dreamLocales].sort(), [...locales].sort());
  assert.equal(dreamLocale("ru"), "en");
  assert.equal(findDream("unknown"), undefined);
  assert.equal(new Set(dreamSlugs).size, dreamSlugs.length);
  assert.deepEqual(publishedDreams.map((e) => e.slug).sort(), [...dreamSlugs].sort());
  for (const e of publishedDreams) {
    assert.match(e.slug, /^[a-z]+(?:-[a-z]+)*$/);
    assert.equal(findDream(e.slug), e);
    assert.ok(Date.parse(e.datePublished) <= Date.parse(e.dateModified), e.slug);
    assert.ok(dreamTools.includes(e.relatedTool));
    assert.ok(e.relatedSlugs.length >= 3 && !e.relatedSlugs.includes(e.slug), e.slug);
    assert.deepEqual(
      relatedDreams(e.relatedSlugs).map((link) => link.slug),
      [...new Set(e.relatedSlugs)],
    );
  }
});

test("drafts and incomplete translations cannot go live", () => {
  const e = publishedDreams[0];
  assert.equal(canPublish({ ...e, published: false }), false);
  assert.equal(canPublish({ ...e, dateModified: "invalid" }), false);
  for (const locale of ["en", "zh-TW"] as const) {
    const t = e[locale];
    for (const bad of [
      { summary: " " },
      { source: { ...t.source, url: "" } },
      { reflectionPrompts: ["One?"] },
      { variations: t.variations.slice(0, 2) },
      { faqs: t.faqs.slice(0, 3) },
      { variations: [...t.variations, t.variations[0]] },
      { faqs: [...t.faqs, t.faqs[0]] },
    ]) {
      assert.equal(canPublish({ ...e, [locale]: { ...t, ...bad } }), false, locale);
    }
  }
});

for (const locale of locales) {
  test(`published ${locale} entries have distinct passages, scenarios, questions and traceable sources`, () => {
    const passages = new Set<string>();
    const c = copy.dreamCopy(locale);
    for (const e of publishedDreams) {
      const t = article(e, locale);
      const context = `${locale}/${e.slug}`;
      assert.match(t.title, { en: /[a-z]/i, zh: /梦/, "zh-TW": /夢/ }[locale], context);
      assert.equal(new URL(t.source.url).protocol, "https:", context);
      assert.equal(t.source.url, e.en.source.url, "localization must preserve citation paths and fragments");
      assert.ok(
        t.source.label && t.fiveElementsLink.element && c.tools[e.relatedTool] && c.browse.hints[e.slug],
        context,
      );
      assert.ok(
        t.keywords.length && t.synonyms.length && [...t.keywords, ...t.synonyms].every((s) => s.trim()),
        context,
      );
      assert.ok(t.variations.length >= 4 && t.faqs.length >= 4 && t.reflectionPrompts.length >= 2, context);
      for (const value of [
        t.title,
        t.heading,
        t.description,
        t.summary,
        t.traditionalMeaning,
        t.psychologicalAngle,
        t.fiveElementsLink.note,
        t.toolReason,
        ...t.reflectionPrompts,
        ...t.variations.flatMap((v) => [v.title, v.description]),
        ...t.faqs.flatMap((f) => [f.question, f.answer]),
      ]) {
        const text = value.trim();
        assert.ok(text && !passages.has(text), `${context} missing or repeated text: ${text.slice(0, 60)}`);
        passages.add(text);
      }
    }
  });

  test(`${locale} search accepts aliases across languages and leaves unknown dreams unmatched`, () => {
    const index = searchIndex(locale);
    assert.deepEqual(index.map((i) => i.slug).sort(), [...dreamSlugs].sort());
    for (const e of publishedDreams) {
      const title = article(e, locale).title;
      const match = findDreams(index, title)[0];
      assert.equal(match?.slug, e.slug, title);
      assert.equal(match.title, title);
    }
    const examples: [string, DreamSlug][] = [
      ["What does it mean to dream of a COBRA?", "snake"],
      ["sanke", "snake"],
      ["夢見被蛇追", "snake"],
      ["周公解梦梦见被蛇追是什么意思", "snake"],
      ["發夢甩牙", "teeth-falling-out"],
      ["梦到牙齿掉了", "teeth-falling-out"],
      ["I dreamed I was being chased", "being-chased"],
      ["梦到自己会飞", "flying"],
      ["前女友", "ex-partner"],
      ["kitten", "cat"],
      ["puppy", "dog"],
    ];
    for (const [term, slug] of examples) assert.equal(findDreams(index, term)[0]?.slug, slug, term);
    assert.deepEqual(findDreams(index, "  "), index);
    assert.deepEqual(findDreams(index, "a purple typewriter"), []);
    assert.deepEqual(findDreams(index, "夢見大象彈鋼琴"), []);
  });
}

test("hub and guides have reciprocal three-language metadata, sitemap entries and matching FAQ schema", () => {
  const routes = sitemap().filter((row) => /^\/dreams(?:\/|$)/.test(new URL(row.url).pathname));
  const byUrl = new Map(routes.map((row) => [row.url, row]));
  assert.equal(routes.length, (publishedDreams.length + 1) * locales.length);
  assert.equal(byUrl.size, routes.length);
  const titles = new Set<string>();
  for (const e of [undefined, ...publishedDreams]) {
    const base = e ? "/dreams/" + e.slug : "/dreams";
    const languages = {
      en: base,
      "zh-Hans": base + "?locale=zh",
      "zh-Hant": base + "?locale=zh-TW",
      "x-default": base,
    };
    for (const locale of locales) {
      const c = copy.dreamCopy(locale);
      const t = e && article(e, locale);
      const suffix = locale === "en" ? "" : "?locale=" + locale;
      const canonical = base + suffix;
      const url = absoluteUrl(canonical);
      const meta = metadata.dreamMetadata(locale, e);
      assert.equal(dreamHref(locale, e?.slug), canonical);
      assert.deepEqual(meta.alternates, { canonical, languages });
      assert.equal(meta.openGraph?.url, canonical);
      assert.equal(meta.openGraph?.locale, og[locale]);
      assert.equal(meta.description, t?.description ?? c.description);
      assert.equal(meta.openGraph?.description, meta.description);
      assert.equal(meta.twitter?.description, meta.description);
      assert.ok(meta.title && typeof meta.title === "object" && "absolute" in meta.title);
      const title = meta.title.absolute;
      assert.ok(title && title.includes(t?.title ?? c.title) && !titles.has(title), canonical);
      titles.add(title);
      const route = byUrl.get(url);
      assert.ok(route, url);
      assert.deepEqual(
        route.alternates?.languages,
        Object.fromEntries(Object.entries(languages).map(([key, path]) => [key, absoluteUrl(path)])),
      );
      if (e) assert.equal(route.lastModified, e.dateModified);

      const schema = metadata.dreamSchema(locale, e);
      assert.equal(schema["@context"], "https://schema.org");
      const graph = schema["@graph"];
      const page = graph.find((n) => n["@type"] === (e ? "Article" : "WebApplication"));
      assert.ok(page && "url" in page);
      assert.equal(page.url, url);
      assert.equal(page.inLanguage, lang[locale]);
      assert.equal(page.description, meta.description);
      if (e && t) {
        assert.ok("headline" in page);
        assert.equal(page.headline, t.heading);
        assert.equal(page.citation, t.source.url);
        assert.equal(page.mainEntityOfPage, url);
        assert.equal(page.datePublished, e.datePublished);
        assert.equal(page.dateModified, e.dateModified);
      }
      const trail = graph.find((n) => n["@type"] === "BreadcrumbList");
      const paths = ["/" + suffix, "/dreams" + suffix, ...(e ? [canonical] : [])];
      assert.deepEqual(
        trail?.itemListElement?.map((x) => x.item),
        paths.map((path) => absoluteUrl(path)),
      );
      const faq = graph.find((n) => n["@type"] === "FAQPage");
      assert.deepEqual(
        faq?.mainEntity,
        (t?.faqs ?? c.faqs).map((f) => ({
          "@type": "Question",
          name: f.question,
          acceptedAnswer: { "@type": "Answer", text: f.answer },
        })),
        url,
      );
    }
  }
});

test("home navigation, tool cards and directory search offer dreams only in supported locales", () => {
  for (const locale of [...locales, "ru"] as const) {
    const expected = locale === "ru" ? [] : [dreamHref(locale)];
    const links: string[] = [];
    function visit(node: ReactNode) {
      Children.forEach(node, (item) => {
        if (!isValidElement<{ children?: ReactNode; href?: string }>(item)) return;
        const href = item.props.href;
        if (item.type === "a" && href?.startsWith("/dreams")) links.push(href);
        visit(item.props.children);
      });
    }
    visit(home({ locale, reportOffer: { available: false, amount: null, currency: "USD" }, children: null }));
    assert.deepEqual(links, expected.flatMap((href) => [href, href + "#interpret"]), locale);
    const cards = tools.browseDirectory(locale).filter((tool) => tool.key === "dreams");
    assert.deepEqual(
      cards.map((card) => card.href),
      expected,
    );
    if (locale !== "ru") assert.equal(cards[0].name, libraryLabel[locale]);
    const index = directory.publicSearchIndex(locale);
    assert.deepEqual(
      index.filter((i) => i.tool === "dreams").map((i) => i.href),
      expected,
    );
    for (const term of ["dream dictionary", "周公解梦", "周公解夢"]) {
      assert.deepEqual(
        findItems(index, term, "tools")
          .filter((i) => i.tool === "dreams")
          .map((i) => i.href),
        expected,
      );
    }
  }
});

test("dream analytics discard private text, query, fragment and API paths", () => {
  assert.equal(toolForForm("dreams"), "dreams");
  assert.equal(toolForForm("private dream"), null);
  for (const path of ["/dreams", "/dreams/ex-partner"]) {
    assert.equal(isMainSitePath(path), true);
    assert.equal(analyticsPage(path), path === "/dreams" ? "/dreams" : "/dreams/[slug]");
    const url = "https://site.example.test" + path + "?locale=zh-TW";
    const fields =
      "&q=private&prompt=private&dreamText=private&question=private&requestId=private#reading=private";
    assert.equal(sanitizeAnalyticsUrl(url + fields), url);
  }
  assert.equal(sanitizeAnalyticsUrl("https://site.example.test/dreams/private"), null);
  assert.equal(sanitizeAnalyticsUrl("https://site.example.test/api/dreams?prompt=private"), null);
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const fake = {} as Window;
  Object.defineProperty(globalThis, "window", { configurable: true, value: fake });
  try {
    trackToolEvent("tool_success", "dreams", "invalid-date-time", "date");
    assert.deepEqual(fake.vaq?.[1][1], {
      name: "tool_success",
      data: { tool: "dreams", area: "main" },
      options: undefined,
    });
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

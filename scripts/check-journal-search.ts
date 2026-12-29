import { editorialModifiedAt } from "../lib/editorial-updates";
import assert from "node:assert/strict";
import { journalArticles, journalArticleLocales, journalHref, journalLocales, journalLanguageTags } from "../lib/journal";

// Read-only HTTP smoke check; accepts localhost for a production-build preview.
const base = process.argv[2] ?? "https://www.destinypixel.com";
// An existing article rewrite can be checked by slug without crawling unrelated pages.
const selected = process.argv[3] ? journalArticles.filter(a => a.publishedAt === process.argv[3] || a.slug === process.argv[3]) : journalArticles;
assert.ok(selected.length, "No articles matched the requested publication date or slug");
const origin = "https://www.destinypixel.com";
const decode = (s: string) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">");
const attrs = (tag: string) => Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map(m => [m[1], decode(m[2])]));
async function html(path: string) {
  const response = await fetch(new URL(path, base), { signal: AbortSignal.timeout(20000) });
  assert.equal(response.status, 200, `${path}: status ${response.status}`);
  return response.text();
}
async function main() {
  const sitemap = await html("/sitemap.xml");
  const checks = selected.flatMap(article => journalArticleLocales(article).map(locale => ({article,locale})));
  for (let start = 0; start < checks.length; start += 4) {
    await Promise.all(checks.slice(start, start + 4).map(async ({article,locale}) => {
      const path = journalHref(locale, article.slug);
      const page = await html(path);
      assert.equal((page.match(/<h1[ >]/g) ?? []).length, 1, `${path}: expected one H1`);
      assert.ok(decode(page).includes(article.translations[locale].title), `${path}: translated title missing`);
      const renderedArticle = decode((page.match(/<article>[\s\S]*?<\/article>/)?.[0] ?? "").replace(/<[^>]+>/g, ""));
      const copy = article.translations[locale];
      if (article.slug === "how-to-connect-three-tarot-cards") {
        const practice = page.match(/<div id="three-card-practice">([\s\S]*?)<\/div>/)?.[1];
        if (locale === "ru") {
          assert.equal(practice, undefined, "the Russian edition retains its original exercise");
        } else {
          assert.ok(practice, `${path}: three-card exercise missing`);
          assert.equal((practice.match(/<li>/g) ?? []).length, 3, `${path}: expected three positions`);
          const table = locale === "en" ? "/tarot#table" : `/tarot?locale=${locale}#table`;
          assert.ok(decode(practice).includes(`href="${table}"`), `${path}: localized table link missing`);
        }
      }
      for (const paragraph of [copy.introduction, ...(copy.openingParagraphs ?? []), ...(copy.takeaway ? [copy.takeaway] : []), ...copy.sections.flatMap(section => section.paragraphs)]) {
        assert.ok(renderedArticle.includes(paragraph), `${path}: rendered paragraph missing: ${paragraph.slice(0, 55)}`);
      }
      const links = [...page.matchAll(/<link\b[^>]*>/g)].map(m => attrs(m[0]));
      assert.equal(links.find(l => l.rel === "canonical")?.href, origin + path, `${path}: canonical`);
      const alternates = links.filter(l => l.rel === "alternate" && l.hrefLang);
      for (const other of journalArticleLocales(article)) {
        assert.ok(alternates.some(l => l.hrefLang === journalLanguageTags[other] && l.href === origin + journalHref(other,article.slug)), `${path}: missing language ${other}`);
      }
      assert.ok(alternates.some(l => l.hrefLang === "x-default" && l.href === origin + journalHref("en",article.slug)), `${path}: missing x-default`);
      assert.ok(decode(sitemap).includes(`<loc>${origin + path}</loc>`), `${path}: sitemap missing`);
      const schemas = [...page.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(m => JSON.parse(m[1]));
      const schema = schemas.find(s => s["@type"] === "Article" && s.inLanguage === journalLanguageTags[locale]);
      assert.ok(schema, `${path}: Article schema`);
      assert.equal(schema.datePublished, article.publishedAt, `${path}: original publication date`);
      const modifiedAt = editorialModifiedAt(article.slug, locale, article.updatedAt);
      assert.equal(schema.dateModified, modifiedAt, `${path}: actual revision date`);
      const sitemapEntry = [...decode(sitemap).matchAll(/<url>([\s\S]*?)<\/url>/g)].find(m => m[1].includes(`<loc>${origin + path}</loc>`))?.[1];
      assert.ok(sitemapEntry?.includes(`<lastmod>${modifiedAt}`), `${path}: sitemap revision date`);
      assert.doesNotMatch(page.match(/<meta name="robots"[^>]*>/)?.[0] ?? "", /noindex/, `${path}: noindex`);
      console.log(`PASS ${path}`);
    }));
  }
  for (const product of ["compatibility","sticks","tarot"]) {
    const target = selected.filter(a => product === "compatibility" ? /bazi-vs|without-birth|five-elements-relationship/.test(a.slug) : product === "tarot" ? ["how-to-read-three-card-tarot", "five-card-tarot-spreads"].includes(a.slug) : /fortune/.test(a.slug));
    for (const locale of journalLocales) {
      const page = await html(`/${product}?locale=${locale}`);
      for (const article of target) assert.ok(decode(page).includes(`href="${journalHref(locale,article.slug)}"`), `${product}/${locale}: article link missing`);
    }
  }
  console.log(`Verified ${checks.length} article editions, sitemap/metadata and product links.`);
}
main().catch(error => { console.error(error.message); process.exitCode = 1; });

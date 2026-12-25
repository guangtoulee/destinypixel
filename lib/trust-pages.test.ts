import assert from "node:assert/strict";
import test from "node:test";
import { journalLanguageTags, journalLocales, sectionHref } from "./locale-links";
import { absoluteUrl } from "./seo";
import { trustCopy } from "./trust-copy";
import { footerLocale, footerMode, trustLinks } from "./trust-navigation";
import { brandMailbox, reviewDate, trustMetadata, trustPaths, trustSchema, trustSitemap } from "./trust-pages";

test("all four trust pages have four reciprocal variants, matching canonicals and schema", () => {
  const sitemap = trustSitemap();
  assert.equal(sitemap.length, 16);
  assert.equal(new Set(sitemap.map(row => row.url)).size, 16);
  for (const path of trustPaths) {
    const expectedLinks = Object.fromEntries(journalLocales.map(locale =>
      [journalLanguageTags[locale], absoluteUrl(sectionHref(path, locale))]));
    expectedLinks["x-default"] = absoluteUrl(path);
    const titles = new Set<string>();
    for (const locale of journalLocales) {
      const href = sectionHref(path, locale);
      const meta = trustMetadata(path, locale);
      const copy = trustCopy[locale][path];
      const entry = sitemap.find(row => row.url === absoluteUrl(href));
      const [page, breadcrumbs] = trustSchema(path, locale);
      assert.deepEqual(meta.alternates, { canonical: href, languages: expectedLinks });
      assert.deepEqual(entry?.alternates?.languages, expectedLinks);
      assert.equal(entry?.lastModified, reviewDate(path));
      assert.equal(meta.description, copy.description);
      assert.equal(page.url, absoluteUrl(href));
      assert.equal(page.name, copy.title);
      assert.equal(page.dateModified, reviewDate(path));
      assert.equal(page.inLanguage, journalLanguageTags[locale]);
      assert.equal(breadcrumbs["@type"], "BreadcrumbList");
      assert.equal(breadcrumbs.itemListElement?.[1].item, absoluteUrl(href));
      assert.doesNotMatch(JSON.stringify([page, meta, copy]), /@gmail\.com/i);
      assert.ok(copy.sections.length >= 3);
      const body = copy.sections.flat().join(" ");
      if (path === "/privacy") {
        for (const disclosure of ["DeepSeek", "PayPal", "Supabase", "Resend", "HttpOnly", "15"]) {
          assert.ok(body.includes(disclosure), locale + " missing " + disclosure);
        }
      }
      if (path === "/terms") assert.match(body, /PayPal/);
      titles.add(copy.title);
    }
    assert.equal(titles.size, 4);
  }
});

test("the public mailbox accepts only an explicitly configured first-party address", () => {
  assert.equal(brandMailbox(" support@destinypixel.com "), "support@destinypixel.com");
  for (const invalid of [undefined, "", "name@example.com", "test@destinypixel.com.example", "a@destinypixel.com?subject=title",
    "x@destinypixel.com\r\nBcc: a@destinypixel.com", "a..b@destinypixel.com", "a,b@destinypixel.com"]) {
    assert.equal(brandMailbox(invalid), undefined);
  }
});

test("the footer localizes public site links and skips unrelated projects", () => {
  for (const locale of journalLocales) {
    const links = trustLinks(locale);
    assert.deepEqual(links.map(link => link.path), ["/about", "/product-facts", "/privacy", "/terms", "/contact"]);
    for (const { path, href } of links) {
      assert.equal(href, sectionHref(path, locale));
      assert.equal(footerMode(path), "localized");
      assert.equal(footerLocale(path, [locale]), locale);
    }
  }
  for (const path of ["/", "/2027", "/day-pillar", "/tarot", "/journal/a", "/sticks/guanyin"]) {
    assert.equal(footerMode(path), "localized");
  }
  for (const path of ["/learn", "/learn/a", "/insights/a", "/sticks/guanyin/1", "/sticks/guanyin/100"]) assert.equal(footerMode(path), "english");
  for (const path of ["/prompt", "/jake", "/juben", "/english", "/admin", "/daoyan", "/other", "/sticks/guanyin/101"]) {
    assert.equal(footerMode(path), null);
  }
});

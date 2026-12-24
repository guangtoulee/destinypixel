import { chineseReading, folkReading } from "../lib/hexagram-learning/annotations";
import { fullName } from "../lib/hexagram-learning/names";
import { readingEdition } from "../lib/hexagram-learning/reading-edition";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Markdown from "react-markdown";
const base = process.argv[2] ?? "http://127.0.0.1:3024",
  origin = "https://www.destinypixel.com";
const locales = ["en", "zh", "zh-TW", "ru"] as const,
  tags = { en: "en", zh: "zh-Hans", "zh-TW": "zh-Hant", ru: "ru" };
const catalog = JSON.parse(readFileSync("lib/hexagram-learning/catalog.json", "utf8"));
const sources = JSON.parse(readFileSync("content/hexagrams/sources.json", "utf8"));
const href = (id: string | undefined, locale: string) =>
  `/journal/${id ?? "hexagrams"}${locale === "en" ? "" : `?locale=${locale}`}`;
const decode = (s: string) =>
  s
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
const text = (s: string) =>
  decode(s.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
const attrs = (tag: string) =>
  Object.fromEntries([...tag.matchAll(/([\w-]+)="([^"]*)"/g)].map((m) => [m[1], decode(m[2])]));
async function get(path: string) {
  const r = await fetch(new URL(path, base), { signal: AbortSignal.timeout(30000) });
  assert.equal(r.status, 200, path);
  return r.text();
}
function metadata(page: string, id: string | undefined, locale: (typeof locales)[number], sitemap: string) {
  const links = [...page.matchAll(/<link\b[^>]*>/g)].map((m) => attrs(m[0]));
  assert.equal(links.find((l) => l.rel === "canonical")?.href, origin + href(id, locale));
  for (const l of locales)
    assert.ok(
      links.some((a) => a.rel === "alternate" && a.hrefLang === tags[l] && a.href === origin + href(id, l)),
    );
  assert.ok(links.some((a) => a.hrefLang === "x-default" && a.href === origin + href(id, "en")));
  assert.ok(decode(sitemap).includes(`<loc>${origin + href(id, locale)}</loc>`));
  assert.equal((page.match(/<h1[ >]/g) ?? []).length, 1);
  const headline = text(page.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "");
  assert.equal(text(page.match(/<title>([\s\S]*?)<\/title>/)?.[1] ?? ""), `${headline} | DestinyPixel`);
  assert.ok(!/<meta[^>]*name="robots"[^>]*content="[^"]*noindex/.test(page));
  return [...page.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)].flatMap(
    (m) => JSON.parse(m[1]),
  );
}
async function main() {
  const sitemap = await get("/sitemap.xml");
  let count = 0;
  for (const locale of locales) {
    const directory = await get(href(undefined, locale)),
      schema = metadata(directory, undefined, locale, sitemap).find((s) => s["@type"] === "CollectionPage");
    assert.equal(schema.mainEntity.numberOfItems, 64);
    for (const c of catalog[locale]) assert.ok(decode(directory).includes(`href="${href(c.id, locale)}"`));
    assert.equal((directory.match(/<div[^>]*data-hexagram-diagram/g) ?? []).length, 64);
    console.log(`PASS ${locale} directory: 64 complete links, accessible diagrams, metadata and ItemList`);
    for (let start = 0; start < 64; start += 4)
      await Promise.all(
        catalog[locale].slice(start, start + 4).map(async ({ id }: { id: string }) => {
          const a = readingEdition(
              JSON.parse(readFileSync(`content/hexagrams/${locale}/${id}.json`, "utf8")),
              locale,
            ),
            page = await get(href(id, locale));
          const schema = metadata(page, id, locale, sitemap).find((s) => s["@type"] === "Article");
          assert.equal(schema.inLanguage, tags[locale]);
          if (locale !== "ru") {
            const f = folkReading(id, locale);
            const section = text(
              page.match(/<section[^>]*data-folk-reading[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "",
            );
            for (const part of [f.image, f.scene, ...f.verse, f.meaning])
              assert.ok(section.includes(part), locale + id + part);
            assert.doesNotMatch(section, /(?:上上|上中|下下|中吉|下平)卦/);
            assert.equal(
              schema.citation.at(-1).pagination,
              a.kingWenNumber * 2 - 1 + "–" + a.kingWenNumber * 2,
            );
          }
          if (locale === "zh" || locale === "zh-TW") {
            const n = chineseReading(a, locale);
            const name = fullName(a.displayName, a.linesBottomUp, locale);
            assert.equal(schema.headline, "第" + a.kingWenNumber + "卦 " + name);
            assert.deepEqual(schema.citation.slice(0, -1), [n.classicUrl, n.benyiUrl]);
            assert.doesNotMatch(page, /legge|理雅各/i);
            const visible = text(
              page.match(/<article data-hexagram-learning[^>]*>([\s\S]*?)<\/article>/)?.[1] ?? "",
            );
            for (const t of [
              a.plainSummary,
              ...a.introduction,
              a.guaci.classical,
              n.judgment,
              n.image,
              n.plainImage,
              n.commentary,
              ...a.modernExample.paragraphs,
              a.closing,
            ]) {
              assert.ok(visible.includes(t), locale + id + " " + t);
            }
            const draw = [...page.matchAll(/<a [^>]*data-position="(\d)" data-yang="(true|false)"/g)];
            assert.equal(draw.length, 6);
            for (const line of n.lines) {
              const pos = line.position;
              assert.equal(draw[6 - pos][1], String(pos));
              assert.equal(draw[6 - pos][2], String(a.linesBottomUp[pos - 1] === 1));
              assert.ok(page.includes('href="#line-' + pos + '"') && page.includes('id="line-' + pos + '"'));
              for (const t of [line.classical, line.plain, line.label, line.xiang])
                assert.ok(visible.includes(t), locale + id + " " + t);
            }
            if (n.special)
              for (const t of [n.special.classical, n.special.xiang, n.special.plain])
                assert.ok(visible.includes(t), locale + id + t);
            assert.ok(page.includes('href="/iching?locale=' + locale + '"'));
            count++;
            return;
          }
          assert.equal(schema.headline, a.title);
          assert.deepEqual(
            locale === "ru" ? schema.citation : schema.citation.slice(0, -1),
            sources
              .filter((s: { id: string }) => a.sourceIds.includes(s.id))
              .map((s: { url: string }) => s.url),
          );
          const body = page.match(/<div[^>]*data-full-manuscript[^>]*>([\s\S]*?)<\/div>/)?.[1];
          assert.ok(body, `${id}: missing manuscript`);
          const opening = page.match(
            /<div[^>]*data-manuscript-opening[^>]*>([\s\S]*?)<\/div>(?=<(?:p|a)\b)/,
          )?.[1];
          assert.ok(opening);
          assert.ok(page.indexOf("data-manuscript-opening") < page.indexOf('class="journal_contents'));
          const h1 = page.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/)?.[0];
          assert.equal(text(h1 ?? ""), a.title, locale + id);
          const subtitle = a.subtitle
            ? page.match(/<p[^>]*class="[^"]*subtitle[^"]*"[^>]*>[\s\S]*?<\/p>/)?.[0]
            : "";
          if (a.subtitle) assert.equal(text(subtitle ?? ""), a.subtitle, locale + id);
          const actual = text([h1, subtitle, opening, body].join("")),
            expected = text(renderToStaticMarkup(<Markdown>{a.articleMarkdown}</Markdown>));
          assert.equal(actual, expected, `${locale}/${id}: full manuscript differs`);
          for (const line of a.lineNotes) {
            assert.ok(actual.includes(line.classical));
            assert.ok(actual.includes(line.label));
            for (const paragraph of line.paragraphs)
              assert.ok(
                actual.includes(text(renderToStaticMarkup(<Markdown>{paragraph}</Markdown>))),
                locale + id + line.label + " " + paragraph.slice(0, 75),
              );
          }
          const pre = body.match(/<pre\b([^>]*)>([\s\S]*?)<\/pre>/);
          assert.ok(pre, locale + id + " missing diagram in " + body.slice(0, 96));
          assert.equal(attrs(pre[1]).role, "img");
          assert.ok(attrs(pre[1])["aria-label"]);
          const strokes = decode(pre[2].replace(/<[^>]*>/g, ""))
            .trim()
            .split("\n");
          assert.equal(strokes.length, 6);
          for (const [i, line] of [...a.lineNotes].reverse().entries()) {
            assert.ok(strokes[i].endsWith(line.label));
            assert.equal(
              strokes[i].slice(0, strokes[i].lastIndexOf(line.label)).trim().includes(" "),
              line.polarity === "yin",
            );
          }
          const sections = [...body.matchAll(/<h2 id="(section-\d+)"/g)].map((m) => m[1]);
          assert.equal(new Set(sections).size, sections.length);
          for (const s of sections) assert.ok(page.includes(`href="#${s}"`));
          assert.ok(page.includes(`href="/iching${locale === "en" ? "" : `?locale=${locale}`}"`));
          count++;
        }),
      );
    console.log(
      `PASS ${locale}: 64 reader editions, all classical quotes/line explanations, six-line diagrams, metadata and sources`,
    );
  }
  for (const missing of ["hexagram-00", "hexagram-65", "hexagram-1", "hexagram-11-extra"]) {
    const r = await fetch(new URL("/journal/" + missing, base));
    assert.equal(r.status, 404);
  }
  console.log(`PASS ${count}/256 complete article editions + 4 directories; invalid IDs return 404`);
}
main().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

// Read-only HTML checks. Never submit a form or send a search phrase to the server.
import assert from "node:assert/strict";
import { findItems, type SearchItem } from "../lib/directory-search";
import { browseDirectory, type DirectoryLocale } from "../lib/tool-directory";

const base = process.argv[2] || "http://localhost:3002";
const routes = ["/", "/tools", "/journal", "/tarot", "/sticks", "/compatibility", "/astrology",
  "/discover", "/iching", "/atelier", "/collection", "/motion", "/product-facts", "/palm", "/face", "/oracle", "/tuteng"];
const localeCases = [
  ["en", "en", "rising sign", "hexagram 1"],
  ["zh", "zh-Hans", "上升星座", "第一卦"],
  ["zh-TW", "zh-Hant", "星盤", "易經第1卦"],
  ["ru", "ru", "Асцендент", "Гексаграмма 1"],
] as const;

async function get(path: string) {
  const response = await fetch(new URL(path, base), {signal:AbortSignal.timeout(30000), redirect:"manual"});
  assert.equal(response.status, 200, path);
  return response;
}

async function checkPage(route: string, locale: DirectoryLocale, tag: string) {
  const path = locale === "en" ? route : `${route}?locale=${locale}`;
  const raw = await (await get(path)).text();
  const html = raw.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, "").replaceAll("&amp;", "&");
  assert.equal((html.match(/\bdata-realms-bar\b/g) ?? []).length, 1, path);
  assert.ok(html.includes("data-language-toggle") && html.includes("data-realm-toggle"), path);
  const head = html.match(/<header\b[^>]*>[\s\S]*?<\/header>/i)?.[0];
  assert.ok(head?.includes('data-finder="all"'), path);
  if (route === "/") {
    assert.equal((html.match(/role="tab"/g) ?? []).length, 3, path);
    assert.ok(html.includes('id="home-tab-birth"') && html.includes('id="report"'), path);
  }
  if (route === "/" || route === "/discover") {
    const form = html.match(/<form\b[^>]*data-analytics-form="day_pillar"[^>]*>[\s\S]*?<\/form>/)?.[0];
    assert.ok(form && form.includes('type="date"'), path);
    assert.doesNotMatch(form, /<input\b[^>]*\bname=/, path);
  }
  if (["/astrology", "/tarot", "/sticks", "/compatibility", "/discover"].includes(route)) {
    const reading = html.match(/<section\b[^>]*data-section-reading[^>]*>[\s\S]*?<\/section>/g);
    assert.equal(reading?.length, 1, path);
    const links = [...reading![0].matchAll(/<a\b[^>]*href="([^"]+)"/g)].map(m => m[1]);
    assert.ok(links.some(link => link.startsWith("/journal/")), path);
    assert.equal(new Set(links).size, links.length, path);
    const guide = html.match(/<section\b[^>]*data-product="[^"]+"[^>]*>[\s\S]*?<\/section>/)?.[0];
    assert.ok(guide && (guide.match(/<details\b/g) ?? []).length >= 2, path);
    assert.equal((guide.match(/<summary\b/g) ?? []).length, (guide.match(/<details\b/g) ?? []).length, path);
    if (route === "/astrology" || route === "/tarot") assert.ok(guide.includes("data-celestial-guide"), path);
  }
  if (route === "/tools") {
    assert.ok(html.includes(`lang="${tag}"`) && html.includes('data-finder="tools"'), path);
    assert.ok(html.includes(`rel="canonical" href="https://www.destinypixel.com${path}"`), path);
    for (const tool of browseDirectory(locale)) {
      assert.ok(html.includes(`href="${tool.href}"`), `${path}: ${tool.href}`);
      assert.ok(html.includes(`data-tool="${tool.key}"`), `${path}: ${tool.key}`);
    }
  }
  if (route === "/journal") assert.ok(html.includes('data-finder="journal"'), path);
}

async function check() {
  for (const [locale,tag,chart,number] of localeCases) {
    const source = await get(`/search-index/${locale}`);
    assert.match(source.headers.get("x-robots-tag") ?? "", /noindex/);
    const index = await source.json() as SearchItem[];
    assert.equal(new Set(index.map(item => item.href)).size,index.length);
    for (const item of index) {
      assert.ok(item.title.trim() && item.section.trim() && /^\/(?!\/)/.test(item.href),item.href);
      assert.doesNotMatch(item.href,/^\/(admin|account|api|english|juben|prompt|daoyan)([/?#]|$)/i);
      for (const param of new URL(item.href,base).searchParams.keys()) assert.ok(["locale","type"].includes(param), item.href);
    }
    assert.equal(findItems(index,chart,"all")[0]?.tool, "astrology", chart);
    assert.equal(findItems(index,"tarot","all")[0]?.tool, "tarot");
    assert.equal(findItems(index,"月老籤","tools")[0]?.href.includes("type=yuelao"), true);
    assert.equal(index.filter(a => /\/hexagram-\d\d\b/.test(a.href)).length,64);
    const result = findItems(index,number,"journal");
    assert.equal(result.length,1);
    assert.equal(result[0].href.split("?")[0],"/journal/hexagram-01");
    for (let i = 0; i < routes.length; i += 2) {
      await Promise.all(routes.slice(i,i+2).map(route => checkPage(route,locale,tag)));
    }
    console.log(`${locale}: ${routes.length} pages, ${index.length} public destinations`);
  }
}

check().catch(error => { console.error(error); process.exitCode = 1; });

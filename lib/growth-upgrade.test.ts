import assert from "node:assert/strict";
import test from "node:test";
import robots from "@/app/robots";
import sitemap from "@/app/sitemap";
import { GET as getLlmsTxt } from "@/app/llms.txt/route";
import { celestialCopy } from "@/lib/celestial/copy";
import { celestialSearchContent } from "@/lib/celestial/search-content";
import { compatibilityCopy } from "@/lib/compatibility/copy";
import {
  compatibilityHandoffKey,
  offerCompatibilityHandoff,
  takeCompatibilityHandoff,
} from "@/lib/compatibility/handoff";
import { getProductSearchContent } from "@/lib/product-search-content";

function createMemoryStorage() {
  const store = new Map<string, string>();
  return {
    store,
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
  };
}

test("Traditional Chinese (zh-TW) tool metadata and search guides use native Taiwan/HK idioms without 在線", () => {
  const astroTw = celestialCopy("zh-TW");
  assert.match(astroTw.astroTitle, /免費個人星盤查詢/);
  assert.match(astroTw.astroDescription, /免註冊/);
  assert.match(astroTw.tarotTitle, /免費線上塔羅牌占卜/);

  const tarotSearchTw = celestialSearchContent("tarot", "zh-TW");
  const astroSearchTw = celestialSearchContent("astrology", "zh-TW");
  const sticksSearchTw = getProductSearchContent("sticks", "zh-TW");
  const compatTw = compatibilityCopy("zh-TW");

  assert.doesNotMatch(JSON.stringify(tarotSearchTw), /在線/);
  assert.doesNotMatch(JSON.stringify(astroSearchTw), /在線/);
  assert.doesNotMatch(JSON.stringify(sticksSearchTw), /在線/);
  assert.match(tarotSearchTw.title, /線上塔羅/);
  assert.match(sticksSearchTw.title, /線上抽籤/);
  assert.match(compatTw.title, /免費八字合盤與星盤配對/);
  assert.match(compatTw.description, /不知道出生時間也能測/);
});

test("sitemap removes /xingpan experiment and side applications use response headers instead of a public directory", async () => {
  const urls = sitemap().map((e) => new URL(e.url).pathname);
  assert.ok(!urls.includes("/xingpan"));
  assert.ok(urls.includes("/astrology"));

  const rule = (robots().rules as Array<{ allow: string[]; disallow: string[] }>)[0];
  const headers = await (await import("../next.config")).default.headers!();
  for (const slug of "candy canddy jake english danci xiaoshou prompt juben daoyan zhenggu zhongyi1 zhongyi2 ruilan mazu meizhouma mv jiankangbao".split(" ")) {
    assert.ok(!rule.disallow.some(path => path === "/" + slug || path.startsWith("/" + slug + "/")));
    assert.ok(headers.some(h => h.source === "/" + slug + "/:path*" &&
      h.headers.some(v => v.key === "X-Robots-Tag" && v.value === "noindex, nofollow")), slug);
  }
});

test("dynamic llms.txt includes money fortune sticks, twelve houses astrology guide, and I Ching", async () => {
  const res = await getLlmsTxt();
  assert.equal(res.status, 200);
  const body = await res.text();
  assert.match(body, /\/journal\/chinese-fortune-sticks-money-meaning/);
  assert.match(body, /\/journal\/sun-moon-rising-signs-explained/);
  assert.match(body, /\/iching/);
  assert.match(body, /\?locale=zh-TW/);
});

test("compatibility handoff is one-use, validates ISO dates, and expires after 15 minutes", () => {
  const mem = createMemoryStorage();
  const t0 = 1_700_000_000_000;

  offerCompatibilityHandoff(
    mem,
    { date0: "1995-08-16", date1: "not-a-date", unknown0: true, unknown1: true },
    t0,
  );
  assert.ok(mem.store.has(compatibilityHandoffKey));

  const taken = takeCompatibilityHandoff(mem, t0 + 1000);
  assert.deepEqual(taken, {
    date0: "1995-08-16",
    unknown0: true,
    unknown1: true,
  });
  // One-use: second read returns null
  assert.equal(takeCompatibilityHandoff(mem, t0 + 2000), null);

  // Expired after 15m
  offerCompatibilityHandoff(mem, { date0: "1995-08-16", date1: "1996-02-14", unknown0: false, unknown1: true }, t0);
  assert.equal(takeCompatibilityHandoff(mem, t0 + 16 * 60 * 1000), null);
});

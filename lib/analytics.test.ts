import assert from "node:assert/strict";
import test from "node:test";
import { analyticsPage, annualAnalyticsEntry, isAnalyticsTestVisit, isMainSitePath, sanitizeAnalyticsUrl, toolForForm, trackToolEvent, type AnalyticsTool, type ToolEvent } from "./analytics";

test("the metaphysics funnel includes bracelets and excludes standalone experiments", () => {
  for (const path of ["/", "/tuteng", "/atelier", "/oracle", "/palm", "/face", "/sticks", "/compatibility", "/tools", "/learn", "/learn/what-is-bazi-birth-chart", "/insights/bazi-love-compatibility", "/report/example", "/day-pillar", "/journal", "/journal/prepare-birth-date-time-place"]) {
    assert.equal(isMainSitePath(path), true, path);
  }
  for (const path of ["/prompt", "/prompt/case/example", "/juben", "/daoyan", "/image", "/english", "/danci", "/candy", "/jake", "/journalism", "/day-pillar-extra", "/compatibility-private", "/learning", "/insights-private"]) {
    assert.equal(isMainSitePath(path), false, path);
  }
});

test("analytics never receives report ids, birth data, questions, or totem fragments", () => {
  const raw = "https://www.destinypixel.com/report/private-id?name=Alice&birthDate=1990-01-01&city=Shanghai&question=private&locale=zh#totem=secret";
  assert.equal(sanitizeAnalyticsUrl(raw), "https://www.destinypixel.com/report/[id]?locale=zh");
  assert.equal(analyticsPage("/report/private-id"), "/report/[id]");
  assert.equal(analyticsPage("/unexpected/private-id"), "other");
});

test("annual handoffs use only fixed entry labels within the existing funnel", () => {
  assert.equal(analyticsPage("/taisui"), "/taisui");
  assert.equal(isMainSitePath("/taisui"), true);
  assert.equal(annualAnalyticsEntry("/taisui", ""), "taisui_peace");
  assert.equal(annualAnalyticsEntry("/journal/ben-ming-nian-tai-sui", ""), "taisui_guide");
  assert.equal(annualAnalyticsEntry("/2027", "#your-year"), "year_2027_personal");
  assert.equal(annualAnalyticsEntry("/2027", "#zodiac-ranking"), "year_2027_ranking");
  assert.equal(annualAnalyticsEntry("/2027", "#private-wish", "private wish"), undefined);
  assert.equal(annualAnalyticsEntry("/taisui", "", undefined, "/taisui"), undefined, "language switch is not a new entry");
  assert.equal(annualAnalyticsEntry("/journal/ben-ming-nian-tai-sui", "#five-terms", undefined, "/journal/ben-ming-nian-tai-sui"), undefined);
  assert.equal(annualAnalyticsEntry("/2027", "#your-year", undefined, "/2027"), "year_2027_personal");
});

test("the yearly review records only the three matching public placements", () => {
  assert.equal(isMainSitePath("/2026"), true);
  assert.equal(analyticsPage("/2026"), "/2026");
  for (const [path, entry] of [["/", "year_2026_home"], ["/tarot", "year_2026_tarot"], ["/astrology", "year_2026_astrology"]]) {
    assert.equal(annualAnalyticsEntry("/2026", "", entry, path), entry);
    assert.equal(annualAnalyticsEntry("/2026", "", entry, "/2026"), undefined);
    assert.equal(annualAnalyticsEntry("/2026", "#result=PRIVATE", entry, path), undefined);
    assert.equal(annualAnalyticsEntry("/2026", "", "private question", path), undefined);
    assert.equal(annualAnalyticsEntry("/2027", "", entry, path), undefined);
  }
  assert.equal(annualAnalyticsEntry("/2026", "", "year_2026_tarot", "/astrology"), undefined);
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/2026?locale=zh-TW&birthDate=2000-01-01&city=London&question=PRIVATE#chart"),
    "https://www.destinypixel.com/2026?locale=zh-TW");
});

test("only controlled campaign labels survive URL sanitization", () => {
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/tuteng?utm_source=xiaohongshu&utm_medium=social&utm_campaign=totem_demo&email=private#totem=private"),
    "https://www.destinypixel.com/tuteng?utm_source=xiaohongshu&utm_medium=social&utm_campaign=totem_demo");
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/?utm_source=private-person&locale=unknown"), "https://www.destinypixel.com/");
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/api/private?secret=1"), null);
  assert.equal(sanitizeAnalyticsUrl("invalid"), null);
});

test("explicit QA visits suppress events and pageviews across same-tab navigation", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const storage = new Map<string, string>();
  const fakeWindow = { location: { search: "?locale=zh&analytics_test=1" }, sessionStorage: {
    setItem: (key: string, value: string) => storage.set(key, value), getItem: (key: string) => storage.get(key) ?? null,
  }, vaq: [] };
  Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
  try {
    assert.equal(isAnalyticsTestVisit(), true);
    fakeWindow.location.search = "?locale=zh";
    trackToolEvent("tool_start", "tarot");
    assert.deepEqual(fakeWindow.vaq, []);
    assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/astrology?locale=zh"), null);
    assert.deepEqual([...storage], [["destinypixel:analytics-test", "1"]]);
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("QA flag is excluded even without browser storage", () => {
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/tarot?analytics_test=1"), null);
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const fakeWindow = { location: { search: "?analytics_test=1" }, get sessionStorage() { throw new Error("Storage unavailable"); }, vaq: [] };
  Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
  try {
    trackToolEvent("tool_start", "day_pillar");
    fakeWindow.location.search = "?pillar=public-card";
    trackToolEvent("tool_success", "day_pillar");
    assert.deepEqual(fakeWindow.vaq, []);
    assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/discover?pillar=public-card"), null);
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("account and checkout analytics remove credentials and payment identifiers",()=>{
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/account?reset=PRIVATE&returnTo=%2Freport%2FPRIVATE&email=PRIVATE&locale=zh"),"https://www.destinypixel.com/account?locale=zh");
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/checkout/paypal/return?order=PRIVATE&token=PRIVATE&PayerID=PRIVATE"),"https://www.destinypixel.com/checkout/paypal/return");
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/admin"),null);
});

test("form event names are from the product allowlist", () => {
  assert.equal(toolForForm("year_2027"), "year_2027");
  assert.equal(toolForForm("totem"), "totem");
  assert.equal(toolForForm("day_pillar"), "day_pillar");
  assert.equal(toolForForm("compatibility"), "compatibility");
  assert.equal(toolForForm("temple_sticks"), "temple_sticks");
  assert.equal(toolForForm("prompt_expand"), "prompt_expand");
  assert.equal(toolForForm("user supplied text"), null);
});

test("annual guide events and URLs never carry birth fields", () => {
  assert.equal(isMainSitePath("/2027"), true);
  assert.equal(analyticsPage("/2027"), "/2027");
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/2027?locale=zh&birthDate=1990-02-03&birthTime=09:30&city=London#result=PRIVATE"), "https://www.destinypixel.com/2027?locale=zh");
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const fakeWindow = {} as Window;
  Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
  try {
    trackToolEvent("tool_success", "year_2027");
    assert.deepEqual(fakeWindow.vaq?.[1][1], { name: "tool_success", data: { tool: "year_2027", area: "main" }, options: undefined });
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("day cards keep campaign attribution without birth dates, names or shared archetypes", () => {
  const raw = "https://www.destinypixel.com/day-pillar?locale=zh&utm_source=wechat&utm_medium=social&utm_campaign=day_card&date=1990-01-01&birthDate=1990-01-01&name=Alice&pillar=jia-yin&cardType=tiger#birthday=1990-01-01";
  assert.equal(sanitizeAnalyticsUrl(raw), "https://www.destinypixel.com/day-pillar?locale=zh&utm_source=wechat&utm_medium=social&utm_campaign=day_card");
  assert.equal(analyticsPage("/day-pillar"), "/day-pillar");
  assert.equal(analyticsPage("/journal"), "/journal");
  assert.equal(analyticsPage("/journal/prepare-birth-date-time-place"), "/journal/[slug]");
  assert.equal(analyticsPage("/prompt/case/example"), "/prompt/case/[id]");
});

test("day pillar events contain only the fixed tool and main-site area", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const fakeWindow = {} as Window;
  Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
  try {
    trackToolEvent("tool_success", "day_pillar");
    assert.deepEqual(fakeWindow.vaq?.[1][1], { name: "tool_success", data: { tool: "day_pillar", area: "main" }, options: undefined });
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("events before the SDK mounts are queued after URL redaction is configured", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const fakeWindow = {} as Window;
  Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
  try {
    trackToolEvent("tool_start", "birth_report");
    assert.equal(fakeWindow.vaq?.[0][0], "beforeSend");
    assert.equal(fakeWindow.vaq?.[1][0], "event");
    assert.deepEqual(fakeWindow.vaq?.[1][1], { name: "tool_start", data: { tool: "birth_report", area: "main" }, options: undefined });
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});


test("discovery campaigns stay measurable without private birthday fields", () => {
  assert.equal(isMainSitePath("/discover"), true);
  assert.equal(analyticsPage("/discover"), "/discover");
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/discover?utm_source=instagram&utm_medium=social&utm_campaign=day_card&birthday=2003-02-20&email=private"), "https://www.destinypixel.com/discover?utm_source=instagram&utm_medium=social&utm_campaign=day_card");
});

test("relationship and oracle campaigns preserve attribution without either person's data or question", () => {
  const privateFields = "&name=Alice&partnerName=Bob&birthDate=1990-01-01&partnerBirthDate=1991-02-02&birthTime=09%3A30&birthCity=Shanghai&question=Will+we+stay+together&topic=love&score=87#result=PRIVATE";
  for (const [path, campaign] of [["/compatibility", "love_compatibility"], ["/sticks", "temple_sticks"]]) {
    for (const source of ["reddit", "quora", "threads", "pinterest", "tiktok"]) {
      const clean = `https://www.destinypixel.com${path}?locale=zh-TW&utm_source=${source}&utm_medium=social&utm_campaign=${campaign}`;
      assert.equal(sanitizeAnalyticsUrl(clean + privateFields), clean);
    }
    assert.equal(analyticsPage(path), path);
  }
  assert.equal(sanitizeAnalyticsUrl("https://www.destinypixel.com/sticks?utm_source=Alice&utm_campaign=Will+we+stay+together&utm_content=1990-01-01&question=PRIVATE"), "https://www.destinypixel.com/sticks");
});

test("public educational pages are grouped separately from tools and private reports", () => {
  assert.equal(analyticsPage("/learn/what-is-bazi-birth-chart"), "/learn/[slug]");
  assert.equal(analyticsPage("/insights/bazi-love-compatibility"), "/insights/[slug]");
  assert.equal(analyticsPage("/sticks/guanyin/100"), "/sticks/guanyin/[number]");
  assert.equal(analyticsPage("/sticks/guanyin/private"), "other");
  assert.equal(analyticsPage("/insights/guanyin-fortune-sticks"), "/insights/[slug]");
  assert.equal(analyticsPage("/insights-private"), "other");
});

test("relationship and oracle events contain only controlled identifiers, with no runtime escape hatch", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const fakeWindow = {} as Window;
  Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
  try {
    trackToolEvent("tool_start", "compatibility");
    trackToolEvent("tool_success", "temple_sticks");
    trackToolEvent("Alice 1990-01-01" as ToolEvent, "compatibility");
    trackToolEvent("tool_error", "Will we stay together?" as AnalyticsTool);
    assert.equal(fakeWindow.vaq?.length, 3);
    assert.deepEqual(fakeWindow.vaq?.[1][1], { name: "tool_start", data: { tool: "compatibility", area: "main" }, options: undefined });
    assert.deepEqual(fakeWindow.vaq?.[2][1], { name: "tool_success", data: { tool: "temple_sticks", area: "main" }, options: undefined });
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("only fixed astrology failure codes reach analytics, never arbitrary details", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const fakeWindow = {} as Window;
  Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
  try {
    trackToolEvent("tool_error", "astrology", "invalid-timezone");
    trackToolEvent("tool_error", "astrology", "private input" as never);
    trackToolEvent("tool_success", "astrology", "network");
    trackToolEvent("tool_error", "tarot", "timeout");
    const base = { tool: "astrology", area: "main" };
    assert.deepEqual(fakeWindow.vaq?.slice(1).map(([, event]) => (event as { data: unknown }).data), [
      { ...base, reason: "invalid-timezone" }, base, base, { ...base, tool: "tarot" },
    ]);
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

test("tarot fallback reasons and astrology input categories stay fixed and scoped", () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  const fakeWindow = {} as Window;
  Object.defineProperty(globalThis, "window", { configurable: true, value: fakeWindow });
  try {
    trackToolEvent("tool_fallback", "tarot", "upstream_rate_limit");
    trackToolEvent("tool_fallback", "tarot", "parse_error");
    trackToolEvent("tool_fallback", "tarot", "invalid-date-time");
    trackToolEvent("tool_fallback", "tarot", "private text" as never);
    trackToolEvent("tool_success", "tarot", "timeout", "meridiem");
    trackToolEvent("tool_error", "astrology", "invalid-date-time", "time");
    trackToolEvent("tool_error", "astrology", "invalid-date-time", "09:30" as never);
    trackToolEvent("tool_success", "astrology", undefined, "short_hour");
    trackToolEvent("tool_success", "astrology", undefined, "2000-01-01" as never);
    const tarot = { tool: "tarot", area: "main" };
    const astro = { tool: "astrology", area: "main" };
    assert.deepEqual(fakeWindow.vaq?.slice(1).map(([, event]) => (event as { data: unknown }).data), [
      { ...tarot, reason: "upstream_rate_limit" }, { ...tarot, reason: "parse_error" }, tarot, tarot, tarot,
      { ...astro, reason: "invalid-date-time", inputKind: "time" },
      { ...astro, reason: "invalid-date-time" }, { ...astro, inputKind: "short_hour" }, astro,
    ]);
  } finally {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  }
});

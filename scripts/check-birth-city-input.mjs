// NODE_PATH=<Playwright modules> CHROMIUM_PATH=<Chrome> node scripts/check-birth-city-input.mjs [base] [chromium|webkit]
// Fresh touch contexts. Never forward birth data, analytics or a form submission.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium, webkit, devices, expect } = createRequire(import.meta.url)("playwright/test");
const base = new URL(process.argv[2] ?? "http://127.0.0.1:3002");
const safari = process.argv[3] === "webkit";
const browser = await (safari ? webkit : chromium).launch({
  executablePath: safari ? undefined : process.env.CHROMIUM_PATH || undefined,
});
const device = devices[safari ? "iPhone 14" : "Pixel 7"];
const cases = [
  ["/", "zh", "石家", "石家庄"],
  ["/astrology", "zh", "shijia", "石家庄"],
  ["/astrology", "ru", "Лон", "Лондон"],
  ["/astrology", "zh-TW", "廣", "廣州"],
  ["/astrology", "en", "New Y", "New York, United States"],
  ["/compatibility", "zh", "北", "北京"],
  ["/tuteng", "zh", "成", "成都"],
  ["/2027", "en", "Par", "Paris, France"],
  ["/ultra", "zh", "廣", "广州"],
];

try {
  for (const [path, locale, fragment, city] of cases) {
    const context = await browser.newContext({ ...device, reducedMotion: "reduce", serviceWorkers: "block" });
    const page = await context.newPage();
    page.setDefaultTimeout(8000);
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.route("**/*", route => {
      const url = new URL(route.request().url());
      if (url.origin !== base.origin || url.pathname.startsWith("/_vercel/")) return route.abort();
      if (route.request().method() !== "GET") {
        errors.push("Unexpected submission while editing");
        return route.abort();
      }
      return route.continue();
    });
    const url = new URL(path, base);
    url.searchParams.set("locale", locale);
    if (path === "/") url.hash = "report";
    await page.goto(url.href, { timeout: 30000 });
    const field = page.locator('form input[role="combobox"]').first();
    await expect(field).toBeVisible();
    assert.ok(await field.evaluate(el => el.type === "text" && !el.list && !el.readOnly));
    await field.tap();
    await expect(field).toHaveAttribute("aria-expanded", "true");
    await expect(field).toBeFocused();
    const before = await field.elementHandle();
    if (!safari && path === "/astrology" && locale === "zh") {
      // Exercise Chrome's composition path as the keyboard changes the viewport.
      const client = await context.newCDPSession(page);
      await field.evaluate(el => {
        el.addEventListener("blur", () => { el.dataset.lostFocus = "true"; }, { once: true });
      });
      for (const text of ["s", "shi", "shijia", "shijiazhuang"]) {
        await client.send("Input.imeSetComposition", { text, selectionStart: text.length, selectionEnd: text.length });
        if (text === "shi") await page.setViewportSize({ width: device.viewport.width, height: 440 });
      }
      await client.send("Input.insertText", { text: city + "市" });
      await expect(field).toHaveValue(city + "市");
      await expect(field).toHaveAttribute("aria-expanded", "false");
      await expect(field).toBeFocused();
      assert.equal(await before.getAttribute("data-lost-focus"), null);
      await client.detach();
    }
    await field.fill("");
    await page.setViewportSize({ width: device.viewport.width, height: 410 });
    await field.evaluate(el => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await expect(field).toBeFocused();
    assert.ok(await before.evaluate(el => el === document.activeElement), "Keyboard resize must not replace the focused input");

    await page.keyboard.insertText(fragment);
    await expect(field).toHaveValue(fragment);
    assert.equal(await field.evaluate(el => el.validity.valid), false);
    const choice = page.getByRole("listbox").getByRole("option").filter({ hasText: city }).first();
    await expect(choice).toBeVisible();
    // The keyboard can trigger a second layout pass after the resize event.
    // A visible list can still sit directly on top of the insertion caret.
    await expect.poll(() => field.evaluate(el => {
      const r = el.getBoundingClientRect();
      const pop = document.getElementById(el.getAttribute("aria-controls")).parentElement.getBoundingClientRect();
      const gap = Math.max(pop.top - r.bottom, r.top - pop.bottom);
      return gap >= 4 && gap <= 8 && pop.top >= 0 && pop.bottom <= window.innerHeight + 1;
    }), { message: "Suggestions must remain next to the input after keyboard resize" }).toBe(true);
    await field.dispatchEvent("compositionstart", { data: fragment });
    await field.press("ArrowDown");
    assert.equal(await field.getAttribute("aria-activedescendant"), null);
    await field.dispatchEvent("compositionend", { data: fragment });
    await expect(field).toBeFocused();
    await choice.tap();
    await expect(field).toHaveValue(city);
    await expect(field).toHaveAttribute("aria-expanded", "false");
    assert.ok(await field.evaluate(el => el.validity.valid));
    await page.setViewportSize(device.viewport);
    await field.fill("Shang");
    assert.equal(await field.evaluate(el => el.validity.valid), false, "Editing clears a previous match");
    await expect(page.getByRole("listbox").getByRole("option").filter({ hasText: /上海|Shanghai|Шанхай/ }).first()).toBeVisible();
    await field.press("ArrowDown");
    await expect(field).toHaveAttribute("aria-activedescendant", /.+/);
    await field.press("Enter");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    await field.fill("上海市");
    await expect(field).toHaveAttribute("aria-expanded", "false");
    assert.ok(await field.evaluate(el => el.validity.valid), "Full aliases need no second tap");
    if (path === "/compatibility") {
      const second = page.locator('input[name="city1"]');
      await expect(second).toHaveValue("");
      await second.fill("NYC");
      await expect(field).toHaveValue("上海市");
      await expect.poll(() => second.evaluate(el => el.validity.valid)).toBe(true);
    }
    if (path === "/astrology" || path === "/2027") {
      await field.fill("Unknown city");
      await page.locator('[role="option"][data-manual]').tap();
      const zone = page.locator('form input[role="combobox"]').nth(1);
      await zone.fill("Asia/Shang");
      await page.getByRole("listbox").getByRole("option").filter({ hasText: "Asia/Shanghai" }).tap();
      await expect(zone).toHaveValue("Asia/Shanghai");
      await field.fill("NYC");
      await expect(zone).toHaveCount(0);
    }
    const selection = page.locator("form [data-place-match]").first();
    const chooseRegion = async (query, area, zone) => {
      await field.fill(query);
      const option = page.getByRole("listbox").getByRole("option").filter({ hasText: area }).first();
      await expect(option).toBeVisible();
      assert.equal(await field.evaluate(el => el.validity.valid), false);
      await option.tap();
      await expect(selection).toContainText(zone);
    };
    if (path === "/") {
      const id = page.locator('input[name="birthCityId"]');
      await field.fill("河北省邯郸市馆陶县");
      await expect(id).toHaveValue("gn-1800047");
      await expect(selection).toContainText("115.2813°");
      await field.fill("深圳");
      await expect(id).toHaveValue("");
      await chooseRegion("深圳", "广东", "Asia/Shanghai");
      await expect(id).toHaveValue("gn-1795565");
    } else if (path === "/astrology" && locale === "zh") {
      await chooseRegion("长安区", "石家庄", "Asia/Shanghai");
      await expect(selection).toContainText("河北");
    } else if (path === "/compatibility") {
      await chooseRegion("London", "加拿大", "America/Toronto");
      await page.locator('input[name="city1"]').fill("Kathmandu");
      await expect(page.locator("form [data-place-match]").nth(1)).toContainText("Asia/Kathmandu");
      await expect(selection).toContainText("America/Toronto");
    } else if (path === "/ultra") {
      await chooseRegion("乌鲁木齐市", "新疆时间", "Asia/Urumqi");
    } else {
      const [query, zone] = locale === "ru" ? ["Уфа", "Asia/Yekaterinburg"]
        : locale === "zh-TW" ? ["臺中市", "Asia/Taipei"]
        : path === "/2027" ? ["Sydney, Australia", "Australia/Sydney"]
        : path === "/tuteng" ? ["São Paulo, Brazil", "America/Sao_Paulo"]
        : ["Nairobi", "Africa/Nairobi"];
      await field.fill(query);
      await expect(selection).toContainText(zone);
    }
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    assert.deepEqual(errors, [], path);
    await context.close();
    console.log("PASS", path, locale, "typing, viewport, IME guard, tap, keyboard, validation, worldwide match");
  }
  // Simulate a late first lookup and a transient failure without forwarding
  // any example form submissions. Only numbered same-origin shards are fetched.
  const context = await browser.newContext({ ...device, reducedMotion: "reduce", serviceWorkers: "block" });
  const page = await context.newPage();
  const errors = [];
  const requests = [];
  page.on("pageerror", error => errors.push(error.message));
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  let failNext = false;
  await page.route("**/*", async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== base.origin || url.pathname.startsWith("/_vercel/")) return route.abort();
    if (req.method() !== "GET") { errors.push("Unexpected request"); return route.abort(); }
    if (url.pathname.startsWith("/places/")) {
      if (!/^\/places\/[a-f0-9]{12}\/\d+\.json$/.test(url.pathname) || url.search ||
        req.headers()["referer"] || req.headers()["cookie"]) errors.push("Invalid location request");
      requests.push(url.pathname);
      if (requests.length === 1) await gate;
      if (failNext) {
        failNext = false;
        return route.fulfill({ status: 503, body: "Simulated failure" });
      }
    }
    return route.continue();
  });
  await page.goto(new URL("/?locale=zh#report", base).href, { timeout: 30000 });
  const field = page.locator('input[name="birthPlace"]');
  const id = page.locator('input[name="birthCityId"]');
  await field.tap();
  await expect(field).toHaveAttribute("aria-expanded", "true");
  await field.fill("深圳市");
  await expect.poll(() => requests.length).toBe(1);
  await field.fill("Seattle");
  await expect(id).toHaveValue("gn-5809844");
  const late = page.waitForResponse(r => new URL(r.url()).pathname === requests[0]);
  release();
  await (await late).finished();
  await page.evaluate(() => new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done))));
  await expect(id).toHaveValue("gn-5809844");
  failNext = true;
  await field.fill("馆陶");
  await expect(page.getByRole("button", { name: /点此重试/ })).toBeVisible();
  await expect(id).toHaveValue("");
  await page.getByRole("button", { name: /点此重试/ }).tap();
  await expect(id).toHaveValue("gn-1800047");
  await expect(field).toBeFocused();
  await field.fill("NoSuchCityTest656157");
  await expect(page.getByText(/未找到地点/).first()).toBeVisible();
  await expect(id).toHaveValue("");
  await expect(field).toBeFocused();
  assert.deepEqual(errors, []);
  await context.close();
  console.log("PASS late-response guard, retry, missing place and private shard URLs");
} finally {
  await browser.close();
}

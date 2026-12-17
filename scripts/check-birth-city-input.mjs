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
    await field.fill("");
    const before = await field.elementHandle();
    await page.setViewportSize({ width: device.viewport.width, height: 410 });
    await field.scrollIntoViewIfNeeded();
    await expect(field).toBeFocused();
    assert.ok(await before.evaluate(el => el === document.activeElement), "Keyboard resize must not replace the focused input");

    await page.keyboard.insertText(fragment);
    await expect(field).toHaveValue(fragment);
    assert.equal(await field.evaluate(el => el.validity.valid), false);
    const choice = page.getByRole("listbox").getByRole("option").filter({ hasText: city }).first();
    await expect(choice).toBeVisible();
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
      assert.ok(await second.evaluate(el => el.validity.valid));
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
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    assert.deepEqual(errors, [], path);
    await context.close();
    console.log("PASS", path, locale, "typing, viewport, IME guard, tap, keyboard, validation");
  }
} finally {
  await browser.close();
}

// NODE_PATH=<Playwright modules> [CHROMIUM_PATH=...] node scripts/check-contact-dock.mjs [base URL] [webkit]
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium, webkit, expect } = createRequire(import.meta.url)("playwright/test");
const origin = new URL(process.argv[2] || "http://127.0.0.1:3096").origin;
const browser = process.argv[3] === "webkit" ? await webkit.launch()
  : await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });

async function check(locale, name, width, height) {
  const suffix = locale === "en" ? "" : "?locale=" + locale;
  const touch = width < 900;
  const ctx = await browser.newContext({
    viewport: { width, height }, isMobile: touch, hasTouch: touch,
    reducedMotion: "reduce", serviceWorkers: "block",
  });
  const page = await ctx.newPage();
  const errors = [], messages = [];
  // Reproduce a cold desktop load. The tab must not accept a click before
  // the client bundle is ready. The footer still links to the contact page.
  let release;
  const scripts = new Promise(resolve => { release = resolve; });
  page.on("pageerror", error => errors.push(error.message));
  await ctx.route("**/*", async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    // Never send test messages or analytics, including when checking production.
    if (request.method() === "POST" && url.pathname === "/api/contact") {
      messages.push(request.postDataJSON());
      return route.fulfill(messages.length === 1 ? { status: 429, json: { code: "LIMITED" } } : { json: { ok: true } });
    }
    if (request.method() !== "GET" || /^\/(api|_vercel)\//.test(url.pathname) ||
        ["image", "media", "font"].includes(request.resourceType())) return route.abort();
    if (!touch && request.resourceType() === "script") await scripts;
    return route.continue();
  });
  const visit = async path => assert.equal((await page.goto(origin + path, {waitUntil: "domcontentloaded"})).status(), 200);
  const activate = el => touch ? el.tap() : el.click();
  const trigger = page.locator("[data-contact-trigger]");
  if (!touch) {
    try {
      assert.equal((await page.goto(origin + "/", { waitUntil: "commit" })).status(), 200);
      await expect(trigger).toHaveCount(1);
      await expect(page.locator('[data-trust-footer] a[href="/contact"]:visible')).toHaveCount(1);
      await expect(trigger).toBeHidden();
    } finally {
      release();
    }
  } else {
    await visit("/" + suffix);
  }
  const panel = page.locator("dialog[data-compose]");
  await expect(trigger).toHaveCount(1);
  await expect(trigger).toHaveAccessibleName(name);
  await expect(trigger).toBeVisible();
  const box = await trigger.boundingBox();
  assert(box.width >= 44 && box.height >= 44 && Math.abs(box.x + box.width - width) < 1);
  const birth = page.locator('#home-birth input[type="date"]');
  await birth.focus();
  await expect(trigger).toBeHidden();
  await birth.blur();
  await expect(trigger).toBeVisible();
  if (width === 390) {
    const menu = page.locator("[data-v2-header] [data-directory] > summary");
    await activate(menu);
    await expect(trigger).toBeHidden();
    await activate(menu);
    await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));
    await expect(trigger).toHaveAttribute("data-tucked", "");
    await expect(trigger.locator("svg")).toBeHidden();
    assert.deepEqual(await trigger.boundingBox(), box);
    await activate(trigger);
    await expect(panel).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await page.evaluate(() => window.scrollTo({ top: 500, behavior: "instant" }));
    await expect(trigger).not.toHaveAttribute("data-tucked", "");
    await expect(trigger.locator("svg")).toBeVisible();
  }
  const scroll = await page.evaluate(() => window.scrollY);
  const contentX = await page.locator("h1").first().evaluate(el => el.getBoundingClientRect().x);
  await activate(trigger);
  await expect(panel).toBeVisible();
  await expect(panel).toHaveAccessibleName(name);
  assert.equal(await page.locator("h1").first().evaluate(el => el.getBoundingClientRect().x), contentX);
  const chat = panel.locator('a[href^="https://t.me/"]');
  await expect(chat).toHaveAttribute("href", "https://t.me/+19413335526");
  await expect(chat).toHaveAttribute("rel", /noreferrer/);
  await expect(panel.locator('a[href^="/contact"]')).toHaveAttribute("href", "/contact" + suffix);
  const write = panel.locator('button[type=button]:not([aria-label])');
  await activate(write);
  const form = panel.locator('form[action="/api/contact"]');
  await expect(form).toBeVisible();
  await expect(form.locator("a")).toHaveAttribute("href", "/privacy" + suffix);
  assert(await panel.evaluate(el => el.scrollWidth <= el.clientWidth && el.getBoundingClientRect().bottom <= innerHeight + 1));
  const email = form.locator('[name="email"]'), message = form.locator("textarea");
  await email.fill("test@example.invalid");
  await message.fill("Draft");
  await expect(email).toHaveValue("test@example.invalid");
  await activate(panel.locator('button[aria-label]').first());
  await expect(write).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(trigger).toBeFocused();
  assert.equal(await page.evaluate(() => window.scrollY), scroll);
  await activate(trigger);
  await activate(write);
  await expect(email).toHaveValue("test@example.invalid");
  await expect(message).toHaveValue("Draft");
  assert.equal(messages.length, 0);
  const submit = form.locator('[type="submit"]');
  await activate(submit);
  await expect(form.locator('[role="status"]')).toContainText("Telegram");
  await expect(message).toHaveValue("Draft");
  await activate(submit);
  await expect(message).toHaveValue("");
  assert.equal(messages.length, 2);
  assert.deepEqual(messages[0], { email: "test@example.invalid", message: "Draft", website: "" });
  await activate(panel.locator("button[aria-label]").last());
  await expect(trigger).toBeVisible();
  await activate(trigger);
  await expect(panel).toBeVisible();
  await page.mouse.click(6, 8);
  await expect(panel).not.toBeVisible();
  await visit("/contact" + suffix);
  await expect(trigger).toHaveCount(0);
  await expect(page.locator('form[action="/api/contact"]')).toHaveCount(1);
  assert.deepEqual(errors, []);
  console.log("PASS", browser.browserType().name(), width, height, locale);
  await ctx.close();
}

try {
  for (const args of [["zh", "联系我们", 390, 844], ["en", "Get in touch", 1440, 900],
    ["zh-TW", "聯絡我們", 320, 568], ["ru", "Связаться с нами", 844, 390]]) await check(...args);
} finally {
  await browser.close();
}

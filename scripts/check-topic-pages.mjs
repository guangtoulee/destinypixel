// Read-only topic/workflow QA. Install Playwright separately or provide NODE_PATH.
// CHROMIUM_PATH=/usr/bin/chromium node scripts/check-topic-pages.mjs http://localhost:3002
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
const { chromium, expect } = createRequire(import.meta.url)("playwright/test");
const base = process.argv[2] || "http://localhost:3002";
const evidence = process.env.QA_EVIDENCE_DIR;
if (evidence) await mkdir(evidence, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true, args: ["--no-sandbox"] });
const topics = ["discover", "sticks", "compatibility", "atelier", "tarot", "astrology"];
const functionPaths = ["/discover", "/astrology", "/tarot", "/compatibility", "/", "/tuteng", "/day-pillar", "/oracle", "/sticks", "/palm", "/face", "/iching", "/2027"];
const href = (path, locale) => path + (locale === "en" ? "" : `?locale=${locale}`);
let count = 0;
const checked = new Set();
try {
  for (const locale of ["en", "zh", "zh-TW", "ru"]) {
    for (const width of [320, 390, 430, 1440]) {
      const page = await browser.newPage({ viewport: { width, height: 900 }, reducedMotion: "reduce" });
      page.setDefaultTimeout(6000);
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("dialog", dialog => dialog.accept());
      // Only local chart calculations may POST. AI, accounts and payment writes are blocked.
      await page.route("**/*", route => {
        const request = route.request();
        if (["GET", "HEAD"].includes(request.method())) return route.continue();
        if (new URL(request.url()).origin === new URL(base).origin && new URL(request.url()).pathname === "/api/astrology") {
          const payload = request.postDataJSON();
          if (!payload.mode || payload.mode === "calculate") return route.continue();
        }
        return route.abort();
      });
      for (const kind of ["tarot", "astrology"]) {
        await page.goto(new URL(href(`/${kind}`, locale), base).href);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("[data-section-navigation] [data-directory] a[aria-current=page]")).toHaveAttribute("href", href(`/${kind}`, locale));
        for (const topic of topics) await expect(page.locator(`[data-section-navigation] [data-directory] a[href="${href(`/${topic}`, locale)}"]`)).toHaveCount(1);
        const guides = page.locator("[data-section-reading] nav").first().locator("a");
        await expect(guides).toHaveCount(kind === "tarot" ? 4 : 3);
        await page.locator(".tarot-other-themes > summary").click();
        await expect(page.locator("[data-site-functions] nav a")).toHaveCount(functionPaths.length - 1);
        const urls = await page.locator("[data-site-functions] nav a").evaluateAll(links => links.map(a => a.getAttribute("href")));
        assert.deepEqual(urls.map(url => new URL(url, base).pathname).sort(), functionPaths.filter(path => path !== `/${kind}`).sort());
        for (const url of urls) {
          const target = new URL(url, base);
          const lang = ["/2027", "/day-pillar"].includes(target.pathname) ? (locale.startsWith("zh") ? "zh" : "en") : locale;
          assert.equal(target.searchParams.get("locale"), lang === "en" ? null : lang);
        }
        assert.ok(urls.includes(href("/", locale) + "#report"));
        const guideBox = await page.locator("[data-section-reading]").boundingBox();
        const linksBox = await page.locator("[data-site-functions]").boundingBox();
        assert.ok(linksBox.y >= guideBox.y + guideBox.height - 1, "all-function links follow guides");
        await page.locator("#topic-tool").scrollIntoViewIfNeeded();
        await expect(page.locator("#topic-tool")).toBeInViewport();
        if (kind === "tarot") {
          const select = page.locator(".tarot-spread-picker select");
          const choose = async value => {
            if (await select.isVisible()) await select.selectOption(value);
            else await page.locator(`.tarot-spread-pills [role=tab][id$="-${value}"]`).click();
          };
          const board = page.locator("#tarot-board");
          await choose("single");
          await expect(board.locator("[data-drop-slot]")).toHaveCount(1);
          await page.locator(".tarot-shuffle-btn").first().click();
          await expect(page.locator(".tarot-arc-card").first()).toBeEnabled();
          await page.locator(".tarot-arc-card").first().press("Enter");
          await page.locator(".tarot-toolbar-actions .cel-button-soft[title]").first().click();
          await expect(board.locator("img")).toHaveCount(1);
          await page.locator(".tarot-toolbar-actions .cel-button-soft[title]").first().click();
          await expect(page.getByRole("dialog")).toBeVisible();
          await page.keyboard.press("Escape");
          await expect(page.getByRole("dialog")).toHaveCount(0);
          await page.locator(".tarot-toolbar-actions .cel-button-soft[title]").last().click();
          await expect(board.locator("img")).toHaveCount(0);
          await page.locator(".tarot-reset-inline").click();
          await expect(board).toHaveClass(/tarot-spread-single/);
          // Native history restoration must not desynchronize the select and board.
          await page.goto(new URL(href("/astrology", locale), base).href);
          await page.goBack();
          await expect(select).toHaveValue("three");
          await expect(board.locator("[data-drop-slot]")).toHaveCount(3);
          await choose("choice");
          await expect(board.locator("[data-drop-slot]")).toHaveCount(5);
        } else {
          await page.locator('input[name="date"]').fill("1990-05-15");
          await page.locator('input[name="time"]').fill("12:00");
          await page.locator('form input[role="combobox"]').first().fill("London, Ontario");
          await expect(page.locator("form [data-place-match]")).toContainText("America/Toronto");
          const response = page.waitForResponse(response => response.url().endsWith("/api/astrology") && response.request().method() === "POST");
          await page.locator("form button.cel-button").click();
          const result = await response;
          assert.equal(result.status(), 200);
          const { chart } = await result.json();
          assert.equal(chart.placements.length, 10);
          assert.equal(chart.timezone, "America/Toronto");
          for (const tab of ["houses", "aspects", "planets"]) {
            await page.locator(`#tab-${tab}:visible`).click();
            await expect(page.locator(`#tab-${tab}:visible`)).toHaveAttribute("aria-selected", "true");
          }
          await page.locator(".cel-detail-list:visible button").nth(1).click();
          await expect(page.locator(".cel-detail-list:visible button").nth(1)).toHaveClass(/is-active/);
        }
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), `${kind}/${locale}/${width}: horizontal overflow`);
        assert.equal(await page.locator("[data-nextjs-dialog], .vite-error-overlay").count(), 0);
        if (evidence && [320, 1440].includes(width)) {
          await page.screenshot({ path: `${evidence}/${kind}-${locale}-${width}.png`, fullPage: true });
          await page.locator("[data-site-functions]").screenshot({ path: `${evidence}/${kind}-${locale}-${width}-links.png` });
        }
        // Follow the actual cross-topic link; verify the destination's active navigation.
        const other = kind === "tarot" ? "astrology" : "tarot";
        await page.locator("[data-realm-toggle]").click();
        await page.locator(`[data-section-navigation] [data-directory] a[href="${href(`/${other}`, locale)}"]`).click();
        await expect(page.locator("[data-section-navigation] [data-directory] a[aria-current=page]")).toHaveAttribute("href", href(`/${other}`, locale));
        for (const path of [...urls, ...await page.locator("[data-section-reading] a").evaluateAll(links => links.map(a => a.getAttribute("href")))]) {
          if (checked.has(path)) continue;
          const response = await page.request.get(new URL(path, base).href);
          assert.equal(response.status(), 200, path);
          checked.add(path);
        }
        count++;
        console.log(`PASS ${kind}/${locale}/${width}: navigation, guides, functions, workflow, overflow`);
      }
      assert.deepEqual(errors, [], `${locale}/${width}: runtime errors`);
      await page.goto(new URL(href("/", locale), base).href);
      const hasDreams = locale !== "ru";
      await expect(page.locator("[data-home-path]")).toHaveCount(hasDreams ? 11 : 10);
      const studio = href("/tarot-studio", locale === "ru" ? "en" : locale);
      await expect(page.locator("[data-studio-entry]")).toHaveAttribute("href", studio);
      await expect(page.locator("[data-studio-entry]")).toBeInViewport();
      await expect(page.locator("[data-home-path=tarot-studio]")).toHaveAttribute("href", studio);
      await expect(page.locator("[data-section-navigation] [data-directory] a")).toHaveCount(hasDreams ? 16 : 15);
      const section = page.locator('section[aria-labelledby="dreams-heading"]');
      const nav = page.locator("[data-section-navigation]");
      await expect(section).toHaveCount(hasDreams ? 1 : 0);
      await expect(nav.locator('a[href^="/dreams"]')).toHaveCount(hasDreams ? 2 : 0);
      if (hasDreams) {
        const dreams = href("/dreams", locale);
        await expect(section.locator("[data-home-path=dreams]")).toHaveAttribute("href", dreams);
        await expect(section.locator('a[href$="#interpret"]')).toHaveAttribute("href", dreams + "#interpret");
        const toggle = nav.locator("[data-realm-toggle]");
        if (width <= 980) await toggle.click();
        await expect(nav.locator(`a[href="${dreams}"]:visible`)).toHaveCount(1);
      }
      await expect(page.locator(`[data-directory] a[href="${studio}"]`)).toHaveCount(1);
      await page.close();
    }
  }
  console.log(`PASS ${count} topic/locale/viewport cases; 16 focused-homepage checks; ${checked.size} unique linked destinations`);
} finally { await browser.close(); }

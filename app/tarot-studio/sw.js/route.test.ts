import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { defaultTarotDeck } from "@/lib/celestial/tarot-decks";
import { GET as manifest } from "../app.webmanifest/route";
import { GET as worker } from "./route";

const origin = "https://studio.test";
const base = "/tarot-studio";

test("Studio installs into its own scope and opens the requested language", async () => {
  for (const [locale, suffix] of [
    ["zh", "?locale=zh"],
    ["zh-TW", "?locale=zh-TW"],
    ["en", ""],
    ["ru", ""],
  ]) {
    const response = manifest(new Request(origin + base + "/app.webmanifest?locale=" + locale));
    const body = await response.json();
    assert.match(response.headers.get("content-type") ?? "", /manifest\+json/);
    assert.equal(body.scope, base);
    assert.equal(body.start_url, base + suffix);
    assert.equal(body.display, "standalone");
    assert.deepEqual(
      body.icons.map((icon: { sizes: string }) => icon.sizes),
      ["192x192", "512x512"],
    );
  }
  assert.equal(worker().headers.get("service-worker-allowed"), base);
});

test("worker caches anonymous Studio dependencies and the licensed deck, never other pages or API calls", async () => {
  const handlers = new Map<string, (event: object) => void>();
  const data = new Map<string, Response>();
  const downloads: string[] = [];
  const cache = {
    match: (path: string) => data.get(path)?.clone(),
    put: (path: string, response: Response) => data.set(path, response),
  };
  const frame = {
    location: { origin },
    addEventListener: (name: string, handler: (event: object) => void) => handlers.set(name, handler),
  };
  const bootstrap = await worker().text();
  const source = readFileSync("public/tarot-studio/offline.js", "utf8");
  const shell =
    '<link rel="manifest" href="/tarot-studio/app.webmanifest?locale=zh">' +
    '<script src="/_next/static/chunks/app/tarot-studio/page-123.js"></script>' +
    '<link href="/_next/static/css/abc.css"><a href="/tarot"><script src="/_vercel/insights/script.js"></script>';
  runInNewContext(bootstrap + "\n" + source, {
    self: frame,
    URL,
    Response,
    importScripts() {},
    caches: { open: () => cache },
    fetch: async (path: string | Request, options: RequestInit) => {
      if (typeof path !== "string") throw new Error("offline navigation");
      assert.equal(options.credentials, "omit");
      downloads.push(path);
      if (path === base + "?locale=zh")
        return new Response(shell, { headers: { "Content-Type": "text/html" } });
      if (path.endsWith(".css")) return new Response('body{background:url("/tarot-studio/lake.webp")}');
      return new Response(path);
    },
  });

  const warm = (fullDeck: boolean, page = base + "?locale=zh&private=skip") =>
    new Promise<void>((resolve) => {
      handlers.get("message")!({
        source: { url: origin + page },
        data: { type: "studio-warm", fullDeck, scripts: ["/_next/static/chunks/lang.js", "/api/private"] },
        waitUntil: resolve,
      });
      resolve();
    });
  function request(path: string, mode = "navigate") {
    let handled: Promise<Response> | undefined;
    handlers.get("fetch")!({
      request: { method: "GET", url: origin + path, mode, headers: new Headers() },
      respondWith: (result: Promise<Response>) => {
        handled = result;
      },
    });
    return handled;
  }

  await warm(true, "/tarot");
  assert.equal(downloads.length, 0);
  await warm(false);
  assert.ok(data.has(base + "/lake.webp"));
  assert.ok(data.has("/_next/static/chunks/lang.js"));
  assert.equal(
    downloads.some((path) => /private|_vercel|\/tarot\//.test(path)),
    false,
  );
  for (const path of ["/tarot", "/tarot-studio-other", "/account"]) assert.equal(request(path), undefined);
  for (const path of ["/api/cards", "/_vercel/insights/view", "/tarot-studio?_rsc=abc"]) {
    assert.equal(request(path, "cors"), undefined);
  }
  const faces = Object.values(defaultTarotDeck.faces);
  assert.equal(await (await request(faces[0], "no-cors"))?.text(), faces[0]);
  await warm(true);
  await warm(true);
  assert.equal(downloads.filter((path) => path.startsWith("/tarot/rws/")).length, 78);
  assert.ok(faces.every((path) => data.has(path)));
  assert.equal(await (await request(base + "?locale=zh"))?.text(), shell);
});

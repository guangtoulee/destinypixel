// Classic worker loaded by /tarot-studio/sw.js, which supplies the deck manifest.
const base = "/tarot-studio";
const prefix = "dp-tarot-studio-";
const shell = prefix + "shell-v1";
const deck = prefix + "rws-v1";
const faces = new Set(self.STUDIO_FACES);
const pending = new Map();
const origin = self.location.origin;
const nextFile = /^\/_next\/static\/(?:chunks|css|media)\/[\w./%()[\]@+-]+\.(?:js|css|woff2?)$/;
const art = /^\/tarot-studio\/[\w-]+\.(?:png|webp|svg|woff2?)$/;

function studioURL(url) {
  return url.origin === origin && url.pathname === base;
}

function canonical(url) {
  const locales = url.searchParams.getAll("locale");
  const locale = locales.length === 1 ? locales[0] : "en";
  if (locale === "zh" || locale === "cn") return base + "?locale=zh";
  if (["zh-TW", "tw", "zh-Hant"].includes(locale)) return base + "?locale=zh-TW";
  return base;
}

function asset(url) {
  if (url.origin !== origin) return false;
  if (nextFile.test(url.pathname)) return !url.search || /^\?dpl=[\w-]+$/.test(url.search);
  if (art.test(url.pathname)) return !url.search;
  return url.pathname === base + "/app.webmanifest" && /^(\?locale=(en|zh|zh-TW))?$/.test(url.search);
}

function cached(cache, path) {
  return cache.match(path, { ignoreVary: true });
}

// Only anonymous, same-origin, allowlisted requests can populate either cache.
// Do not save an authenticated navigation, an RSC response or a login redirect.
async function download(path) {
  const response = await fetch(path, { credentials: "omit", redirect: "error", priority: "low" });
  if (!response.ok || response.redirected) throw new Error("Studio asset unavailable");
  return response;
}

function store(cache, path, refresh = false) {
  if (!pending.has(path)) {
    const task = (async () => {
      if (!refresh && (await cached(cache, path))) return;
      const response = await download(path);
      if (response.headers.get("content-type")?.includes("text/html")) throw new Error("Unexpected document");
      await cache.put(path, response);
    })();
    pending.set(
      path,
      task.finally(() => pending.delete(path)),
    );
  }
  return pending.get(path);
}

async function warmShell(page, scripts) {
  const cache = await caches.open(shell);
  const document = await download(page);
  if (!document.headers.get("content-type")?.includes("text/html")) return;
  const html = await document.clone().text();
  if (!html.includes(base + "/app.webmanifest")) return;
  const paths = new Set([base + "/icon-192.png", base + "/icon-512.png", base + "/back.svg"]);
  // The first visit is uncontrolled. Read the production document's own
  // hashed scripts, styles and fonts rather than precaching the whole site.
  for (const [, href] of html.matchAll(/\b(?:src|href)="([^"]+)"/g)) {
    const url = new URL(href, origin);
    if (asset(url)) paths.add(url.pathname + url.search);
  }
  if (![...paths].some((path) => path.includes(".js"))) return;
  for (const src of scripts ?? []) {
    const url = new URL(src, origin);
    if (asset(url) && url.pathname.endsWith(".js")) paths.add(url.pathname + url.search);
  }
  await Promise.all(
    [...paths].map(async (path) => {
      // Revalidate unversioned artwork/manifest on visits. Reuse hashed bundles.
      await store(cache, path, path.startsWith(base + "/"));
      if (!path.includes(".css")) return;
      const css = await (await cached(cache, path)).text();
      for (const [, file] of css.matchAll(/url\(["']?(\/tarot-studio\/[\w.-]+)["']?\)/g)) {
        if (art.test(file) && !paths.has(file)) await store(cache, file, true);
      }
    }),
  );
  // A partial update must never replace a working offline document.
  await cache.put(page, document);
}

let preparing;
async function warmDeck() {
  const cache = await caches.open(deck);
  const queue = [...faces];
  async function next() {
    while (queue.length) {
      const path = queue.shift();
      try {
        await store(cache, path);
      } catch {
        return;
      }
    }
  }
  await Promise.all([next(), next()]);
}

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      for (const key of await caches.keys()) {
        if (key.startsWith(prefix) && key !== shell && key !== deck) await caches.delete(key);
      }
    })(),
  );
});

self.addEventListener("message", (event) => {
  if (event.data?.type !== "studio-warm" || !event.source?.url) return;
  const url = new URL(event.source.url);
  if (!studioURL(url)) return;
  event.waitUntil(
    (async () => {
      await warmShell(canonical(url), event.data.scripts);
      if (event.data.fullDeck === true) {
        preparing ??= warmDeck().finally(() => {
          preparing = undefined;
        });
        await preparing;
      }
    })().catch(() => {}),
  ); // Offline, quota denied or protected preview.
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || request.headers.has("range")) return;
  const url = new URL(request.url);
  if (url.origin !== origin) return;
  if (request.mode === "navigate") {
    if (studioURL(url)) {
      event.respondWith(
        fetch(request).catch(
          async () => (await cached(await caches.open(shell), canonical(url))) || Response.error(),
        ),
      );
    }
    return;
  }
  const face = faces.has(url.pathname) && !url.search;
  if (!face && !asset(url)) return;
  // On constrained connections, keep just the cards the reader actually opens.
  event.respondWith(
    (async () => {
      try {
        const cache = await caches.open(face ? deck : shell);
        const path = url.pathname + url.search;
        if (face) await store(cache, path);
        const match = await cached(cache, path);
        if (match) return match;
      } catch {
        /* Keep the online request working if storage is unavailable. */
      }
      return fetch(request);
    })(),
  );
});

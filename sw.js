// A change to this file is what tells installed copies that a new version exists.
const version = "0.5.0";
const cache = "samvaad-app-" + version;
const assets = [
  "./",
  "index.html",
  "guide.html",
  "style.css",
  "version.js",
  "peer.js",
  "icons.js",
  "words.js",
  "media.js",
  "app.js",
  "updates.js",
  "icon.png",
  "icon-192.png",
  "icon-maskable.png",
  "app.webmanifest",
];

// Caches are shared by every site on this origin, so look only at our own entries.
async function oldCaches() {
  const found = [];
  for (const name of await caches.keys()) {
    if (!name.startsWith("samvaad-") || name === cache) continue;
    const store = await caches.open(name);
    const mine = (await store.keys()).filter((r) => r.url.startsWith(self.registration.scope));
    if (mine.length) found.push({ name, store, mine });
  }
  return found;
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const store = await caches.open(cache);
      // "reload" skips the HTTP cache, so files of two versions never mix.
      await store.addAll(assets.map((path) => new Request(path, { cache: "reload" })));
      // Versions up to 0.4 have no update button. Switch those over directly:
      // their open pages keep running and the next launch is the new version.
      const old = await oldCaches();
      if (old.some((c) => !c.name.startsWith("samvaad-app-"))) await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      for (const { name, store, mine } of await oldCaches()) {
        await Promise.all(mine.map((request) => store.delete(request)));
        if (!(await store.keys()).length) await caches.delete(name);
      }
      await self.clients.claim();
    })(),
  );
});

// Sent by the Update button.
self.addEventListener("message", (event) => {
  if (event.data === "update") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET" || !request.url.startsWith(self.registration.scope)) return;
  event.respondWith(
    (async () => {
      const store = await caches.open(cache);
      const hit = await store.match(request, { ignoreSearch: request.mode === "navigate" });
      return hit || fetch(request);
    })(),
  );
});

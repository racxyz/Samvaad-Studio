// Replaces the service worker of the old address, which kept serving a stored old copy.
self.addEventListener("install", (event) => event.waitUntil(self.skipWaiting()));
self.addEventListener("activate", (event) =>
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (!name.startsWith("samvaad-")) continue;
        const store = await caches.open(name);
        for (const request of await store.keys())
          if (request.url.startsWith(self.registration.scope)) await store.delete(request);
      }
      await self.registration.unregister();
    })(),
  ),
);

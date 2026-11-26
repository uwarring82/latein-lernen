// Change the release when changing any file in the offline bundle.
const prefix = "latein-lernen:" + self.registration.scope + ":";
const cacheName = prefix + "3.0.1";
const files = ["./index.html", "./style.css?v=3.1", "./app.js?v=3.1", "./training.js?v=3", "./vocabulary.js?v=3",
  "./scenes.js?v=3", "./scenes/ladentuer.svg", "./scenes/zeitstrahl.svg", "./scenes/gemeinsam-tragen.svg",
  "./manifest.webmanifest", "./icons/app-192.png", "./icons/app-512.png"];
const urls = files.map(path => new URL(path, self.registration.scope).href);

self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(urls.map(url => new Request(url, { cache: "reload" })))));
});
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of await caches.keys()) {
      if (name.startsWith(prefix) && name !== cacheName) await caches.delete(name);
    }
    await self.clients.claim();
  })());
});
self.addEventListener("fetch", event => {
  if (event.request.method !== "GET") return;
  const url = new URL(event.request.url);
  const home = new URL(self.registration.scope);
  const homePath = url.origin === home.origin && (url.pathname === home.pathname || url.pathname === home.pathname + "index.html");
  const key = event.request.mode === "navigate" && homePath ? urls[0] : url.href;
  if (!urls.includes(key)) return;
  event.respondWith((async () => (await (await caches.open(cacheName)).match(key)) || fetch(event.request))());
});

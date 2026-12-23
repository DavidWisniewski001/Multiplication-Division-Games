// Keeps a copy of the game on the device, so it opens with no internet. Built from source/sw.js.
const CACHE = "mango-market-ebc3b223aa";
const FILES = ["./", "index.html", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-mask.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: "reload" })))).then(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  // only this game's old copies: other games on the same site have their own
  e.waitUntil(caches.keys().then((all) => Promise.all(all.filter((k) => k.startsWith("mango-market-") && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET" || new URL(e.request.url).origin !== location.origin) return;
  // the saved copy opens at once; a newer version is picked up by the browser and used next time
  e.respondWith(caches.open(CACHE).then((c) => c.match(e.request, { ignoreSearch: true })).then((hit) => hit || fetch(e.request)));
});

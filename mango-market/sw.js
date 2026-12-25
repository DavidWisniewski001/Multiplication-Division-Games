// Keeps a copy of the game on the device, so it opens with no internet. Change VERSION whenever a game file changes.
const VERSION = "3d-1", CACHE = "mango-market-" + VERSION;
const FILES = ["./", "index.html", "fonts.css", "three.min.js", "lang.js", "math.js", "world.js", "town.js", "game.js", "manifest.webmanifest", "icon-180.png", "icon-192.png", "icon-512.png", "icon-mask.png", "classic/index.html"];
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

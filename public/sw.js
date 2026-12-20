// Keeps the app shell and artwork on the phone. Pages come from the network first, so updates show at once.
// Map tiles are left to the browser's own cache.
const CACHE = "yalsa-v1";
self.addEventListener("install", (e) => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/en/"]))); });
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => /^(fayy|liwan|yalsa)-/.test(x) && x !== CACHE).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const keep = (r) => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return r; };
  const fixed = url.pathname.startsWith("/_next/static/");
  e.respondWith(fixed ? caches.match(e.request).then((hit) => hit ?? fetch(e.request).then(keep)) : fetch(e.request).then(keep).catch(() => caches.match(e.request).then((hit) => hit ?? Response.error())));
});

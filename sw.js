// Damit die Website auch ohne Internet funktioniert.
// Seite und Texte: immer zuerst aus dem Netz, sonst die gespeicherte Fassung. Bilder und Karte: zuerst aus dem Speicher.
// Wenn sich ein vorhandenes Bild oder ein Kartenteil ändert, MEDIA hier und in extras.js hochzählen.
const SHELL = "reise-seite-16", MEDIA = "reise-bilder-4";
const FILES = ["./", "style.css", "schrift/schrift.css", "manifest.webmanifest", ...["daten", "neapel", "barcelona", "lage", "wege", "viertel", "alben", "ausfluege", "ideen", "wissen", "bahn", "aktuell", "bildnachweise", "karte", "quiz", "app", "start", "blatt", "tour", "regen", "alltag-orte", "zugang", "alltag", "extras"].map(f => f + ".js"),
  "schrift/figtree-latin.woff2", "schrift/figtree-latin-ext.woff2", "schrift/youngserif-latin.woff2", "schrift/youngserif-latin-ext.woff2"];

self.addEventListener("install", e => e.waitUntil(caches.open(SHELL).then(c => c.addAll(FILES.map(f => new Request(f, { cache: "no-cache" })))).then(() => self.skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(caches.keys().then(L => Promise.all(L.filter(k => k.startsWith("reise-") && k !== SHELL && k !== MEDIA).map(k => caches.delete(k)))).then(() => self.clients.claim())));

async function fromNet(req) {
  const store = await caches.open(SHELL), key = req.mode === "navigate" ? "./" : req;
  const net = fetch(req.mode === "navigate" ? req : new Request(req, { cache: "no-cache" })).then(r => { if (r.ok) store.put(key, r.clone()); return r; });
  net.catch(() => {});
  const saved = await store.match(key, { ignoreSearch: true });
  if (!saved) return net;
  return Promise.race([net.catch(() => saved), new Promise(ok => setTimeout(() => ok(saved), 5000))]); // sehr langsames Netz: gespeicherte Fassung
}
async function fromStore(req) {
  const store = await caches.open(MEDIA), saved = await store.match(req);
  if (saved) return saved;
  const gross = req.url.replace("/klein/", "/bilder/"), klein = req.url.replace("/bilder/", "/klein/");
  const big = gross !== req.url && await store.match(gross); // Stadt ist gespeichert: das große Foto reicht
  if (big) return big;
  let r;
  try { r = await fetch(req); } catch (e) { const other = await store.match(klein); if (other) return other; throw e; }
  if (r.status === 200) store.put(req, r.clone()).catch(() => {});
  return r;
}
self.addEventListener("fetch", e => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || !u.href.startsWith(self.registration.scope) || e.request.headers.has("range")) return;
  if (/\/album-\d+\.json$/.test(u.pathname)) return; // große Fotoalben nicht dauerhaft speichern
  e.respondWith(/\/(bilder|klein|karte|maplibre|start)\//.test(u.pathname) ? fromStore(e.request) : fromNet(e.request));
});

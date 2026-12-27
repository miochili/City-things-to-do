// Was nur eine richtige Website kann: Teilen, Standort, größere Schrift, App auf dem Startbildschirm, ohne Internet nutzen
function toast(text) { // kurze Meldung am unteren Rand
  let el = $("toast");
  if (!el) { el = document.createElement("p"); el.id = "toast"; el.setAttribute("role", "status"); }
  ([...document.querySelectorAll("dialog[open]")].at(-1) || document.body).append(el); // über einem offenen Fenster
  el.textContent = text; el.className = "on";
  clearTimeout(toast.t); toast.t = setTimeout(() => { el.className = ""; }, 4000);
}

// Teilen: Menü des Handys, am PC wird der Link kopiert
const shareBtn = (hash, title, label) => `<button class="btn line" data-share="${hash}" data-title="${esc(title)}">${svg(ICON.share)}${label || T("share")}</button>`;
async function share(hash, title) {
  const link = location.href.split("#")[0] + hash;
  if (navigator.share && matchMedia("(pointer:coarse)").matches) {
    try { await navigator.share({ title, url: link }); return; } catch (e) { if (e.name === "AbortError") return; }
  }
  try { await navigator.clipboard.writeText(link); toast(T("copied")); } catch { prompt(T("copyThis"), link); }
}
const listHash = L => `#${city}-liste-${L.map(short).join("-")}`;

// Standort: nur auf Wunsch, bleibt im Gerät
let here = null;
const distance = k => { const [a, b] = GEO[k], r = Math.PI / 180; return 6371 * Math.hypot((a - here[0]) * r, (b - here[1]) * r * Math.cos(a * r)); };
const distText = k => { const d = distance(k); return d < 1 ? Math.max(10, Math.round(d * 100) * 10) + " m" : num(d < 20 ? d.toFixed(1) : String(Math.round(d))) + " km"; };
function locate() {
  return new Promise((ok, no) => {
    if (!navigator.geolocation) return no();
    navigator.geolocation.getCurrentPosition(p => { here = [p.coords.latitude, p.coords.longitude]; ok(); }, no, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  });
}

// Größere Schrift
let gross = load("reise-schrift") === "1";
function setGross(on) {
  gross = on; save("reise-schrift", on ? "1" : "0");
  document.documentElement.classList.toggle("gross", on);
  for (const b of document.querySelectorAll("[data-gross]")) b.setAttribute("aria-pressed", on);
}

// Als App installieren
let installer = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); installer = e; const b = $("install"); if (b) b.hidden = false; });
const asApp = () => matchMedia("(display-mode:standalone)").matches || navigator.standalone;
const ios = () => /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// Eine Stadt mit Bildern und Karte auf dem Gerät speichern
const MEDIA = "reise-bilder-4"; // gleicher Name wie in sw.js
const MB = { neapel: 43, barcelona: 26 };
const canOffline = "caches" in window && "serviceWorker" in navigator;
let saving = "";
async function saveCity(c) {
  if (saving) return;
  saving = c;
  const S = CITIES[c], k = c === "neapel" ? "n" : "b", hero = c === "neapel" ? "hero" : "b-hero";
  const files = [...[...S.places, ...S.food, ...S.trips, ...S.areas].map(x => x[0]).filter(x => !NOPHOTO.includes(x)).map(x => LEIHBILD[x] || x).filter((x, i, L) => L.indexOf(x) === i), hero, hero + "-klein"].map(x => `bilder/${x}.jpg`)
    .concat(KARTENTEILE[k].split(" ").map(x => `karte/${k}-${x}.json`), "maplibre/maplibre-gl.js", "maplibre/maplibre-gl.css", `start/${c}.json`);
  const show = text => { const el = $("offstate"); if (el) el.textContent = text; };
  let done = 0, bad = 0;
  try {
    const store = await caches.open(MEDIA), todo = [...files];
    navigator.storage?.persist?.().catch(() => {});
    await Promise.all([...Array(6)].map(async () => {
      for (let f; (f = todo.shift());) {
        try { if (!await store.match(f)) { const r = await fetch(f); if (!r.ok) throw 0; await store.put(f, r); } } catch { bad++; }
        show(T("offWork").replace("{}", Math.round(++done / files.length * 100)));
      }
    }));
  } catch { bad = files.length; }
  saving = "";
  if (!bad) save("reise-offline-" + c, MEDIA);
  if (route.page === "mehr") page(true);
  toast(T(bad ? "offBad" : "offDone"));
}

// Schwarz ist der Standard, hell nur auf Wunsch
let hell = load("reise-hell") === "1";
function setHell(on) {
  hell = on; save("reise-hell", on ? "1" : "0");
  document.documentElement.dataset.theme = on ? "light" : "dark"; // die Karte reagiert darauf von selbst
  $("farbe").content = on ? "#ffffff" : "#000000";
  for (const b of document.querySelectorAll("[data-hell]")) b.textContent = T(on ? "darkB" : "lightB");
}

// Abschnitt auf der Seite "Mehr"
const extrasHtml = () => `<section class="band soft"><div class="head"><h2>${T("hPhone")}</h2></div><div class="tools2">
  <article><h3>${T("bigText")}</h3><p>${T("bigTextP")}</p><button class="btn line" data-gross aria-pressed="${gross}">${T("bigTextB")}</button></article>
  <article><h3>${T("look")}</h3><p>${T("lookP")}</p><button class="btn line" data-hell>${T(hell ? "darkB" : "lightB")}</button></article>
  ${asApp() ? "" : `<article><h3>${T("app")}</h3><p>${T(ios() ? "appIos" : "appP")}</p><button class="btn" id="install"${installer ? "" : " hidden"}>${T("appB")}</button></article>`}
  ${canOffline ? `<article><h3>${T("off")}</h3><p id="offstate" role="status">${load("reise-offline-" + city) === MEDIA ? T("offReady").replace("{}", t(C().name)) : T("offP").replace("{}", t(C().name)).replace("{}", MB[city])}</p><button class="btn line" id="offsave"${load("reise-offline-" + city) === MEDIA ? " hidden" : ""}>${T("offB")}</button></article>` : ""}
  <article><h3>${T("tell")}</h3><p>${T("tellP")}</p>${shareBtn("", t(C().title))}</article></div></section>`;

document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  if ("share" in b.dataset) share(b.dataset.share, b.dataset.title);
  else if ("gross" in b.dataset) setGross(!gross);
  else if ("hell" in b.dataset) setHell(!hell);
  else if (b.id === "install" && installer) { installer.prompt(); installer = null; b.hidden = true; }
  else if (b.id === "offsave") { b.hidden = true; saveCity(city); }
  else if (b.dataset.take) { setPicked([...new Set([...picked[city], ...b.dataset.take.split(" ")])]); location.hash = url("merkliste"); }
});
document.documentElement.classList.toggle("gross", gross);
if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

go(); // erste Seite zeigen

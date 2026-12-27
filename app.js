// Grundlagen, Seiten und Navigation. Jede Seite hat eine eigene Adresse: #stadt-seite oder #stadt-seite-zusatz,
// zum Beispiel #neapel-karte, #neapel-ort-sansevero oder #barcelona-tour-gotic.
const LANGS = ["de","en","es"];
const CITIES = { neapel: NEAPEL, barcelona: BARCELONA };
const FIRST = 4; // so viele Orte je Gegend sind vor "Alle anzeigen" zu sehen
const $ = id => document.getElementById(id);
const esc = s => String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const load = k => { try { return localStorage.getItem(k); } catch { return null; } };
const save = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

// Sprache des Geräts übernehmen, sonst Deutsch
const wanted = (navigator.languages?.length ? navigator.languages : [navigator.language || "de"])
  .map(l => l.toLowerCase().split("-")[0].replace("gsw", "de"));
let lang = [load("reise-sprache")].find(l => LANGS.includes(l)) || wanted.find(l => LANGS.includes(l)) || "de";
let city = CITIES[load("reise-stadt")] ? load("reise-stadt") : "neapel";
let route = { page: "start", arg: "" };
let cat = "alle", query = "", sort = 0;
let open_ = new Set(); // aufgeklappte Gegenden
const picked = {}, gesehen = {}; // Merkliste und was davon schon besucht ist
let geleert = []; // zuletzt geleerte Liste, zum Zurückholen
for (const c in CITIES) {
  try { picked[c] = JSON.parse(load("reise-merkliste-" + c)) || []; } catch { picked[c] = []; }
  try { gesehen[c] = JSON.parse(load("reise-besucht-" + c)) || []; } catch { gesehen[c] = []; }
  picked[c] = picked[c].filter(k => CITIES[c].places.some(p => p[0] === k));
}

const C = () => CITIES[city];
const t = a => Array.isArray(a) ? a[LANGS.indexOf(lang)] : a;
const T = k => t(TEXT[k]);
const num = s => lang === "en" ? String(s).replace(/,/g, ".") : String(s).replace(".", ",");
const place = k => C().places.find(p => p[0] === k);
const regionOf = k => C().regions.find(r => r[3].split(" ").includes(k));
const short = k => k.replace(/^b-/, ""), full = k => city === "barcelona" ? "b-" + k : k;
const url = (page, arg) => `#${city}${page === "start" ? "" : "-" + page}${arg ? "-" + short(arg) : ""}`;
const svg = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const ICON = { flag: '<path d="M6 3h12v18l-6-4.500L6 21z"/>', back: '<path d="M15 5l-7 7 7 7"/>', next: '<path d="M9 5l7 7-7 7"/>', x: '<path d="M6 6l12 12M18 6L6 18"/>', share: '<path d="M12 15V4M8 7.500 12 3.500l4 4M6 11v9h12v-9"/>', map: '<path d="M9 4 3 6.500V20l6-2.500 6 2.500 6-2.500V4l-6 2.500zM9 4v13.500M15 6.500V20"/>' };
// Einträge ohne Foto bekommen eine ruhige Farbfläche mit Symbol
const LAND = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#0b5f7d" d="M0 0h400v300H0z"/><circle cx="292" cy="92" r="34" fill="#ffd94a"/><path fill="#07435a" d="M0 206c60-8 92-34 124-74 10-12 20-12 30-4 8 6 14 4 22-4 10-10 22-8 32 6 34 48 82 70 192 78v92H0z"/><path fill="#0e7396" d="M0 218c50-12 90 10 140 0s90-10 140 0 80 8 120-2v84H0z"/><path fill="#1588ae" d="M0 252c50-12 90 10 140 0s90-10 140 0 80 8 120-2v50H0z"/></svg>';
const DISH = '<svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path fill="#0b5f7d" d="M0 0h400v300H0z"/><circle cx="200" cy="150" r="92" fill="#fff"/><circle cx="200" cy="150" r="62" fill="none" stroke="#d5e3e8" stroke-width="4"/><path fill="none" stroke="#ffd94a" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" d="M66 72v52a16 16 0 0 0 32 0V72M82 72v156M334 228V72c-22 12-30 44-30 84h30"/></svg>';
// 560w statt 480w: Handys mit feinem Bildschirm nehmen so in Listen das kleine Foto und sparen Daten
const FOKUS = { sansevero: "12% 60%", aram: "50% 75%" }, KLEIN = "(max-width:700px) 45vw, 220px"; // Bildausschnitt, wenn die Mitte nicht passt
// w: Breite im Layout. Der Browser nimmt damit das kleine oder das große Foto
const pic = (k, alt, eager, w = "(max-width:700px) 92vw, 420px") => NOPHOTO.includes(k) ? `<span class="nopic"${alt ? ` role="img" aria-label="${esc(alt)}"` : ""}>${C().food.some(f => f[0] === k) || place(k)?.[1].includes("lokal") ? DISH : LAND}</span>` : `<img src="bilder/${k}.jpg" srcset="klein/${k}.jpg 560w, bilder/${k}.jpg 900w" sizes="${eager ? w : "auto, " + w}" alt="${esc(alt)}"${eager ? "" : ' loading="lazy"'} decoding="async"${FOKUS[k] ? ` style="object-position:${FOKUS[k]}"` : ""}>`;
const dateText = s => new Intl.DateTimeFormat(lang, { day: "numeric", month: "long", year: "numeric" }).format(new Date(s + "T12:00"));
const notice = k => gilt(AKTUELL[k]) ? `<div class="hinweis${shut(k) ? " zu_" : ""}"><b>${T(shut(k) ? "zu" : "hint")}</b><p>${esc(t(AKTUELL[k].x))}</p><small>${T("stand").replace("{}", dateText(STAND))}</small></div>` : "";
function notices() { // Übersicht auf der Startseite: gleiche Hinweise nur einmal
  const G = new Map();
  for (const g of GESPERRT[city]) if (gilt(g)) G.set(g.x, []);
  for (const k in AKTUELL) if (gilt(AKTUELL[k]) && (place(k) || trip(k))) { const h = AKTUELL[k]; G.has(h.x) ? G.get(h.x).push(k) : G.set(h.x, [k]); }
  if (!G.size) return "";
  const a = k => place(k) ? `<a href="${url("ort", k)}">${esc(place(k)[2])}</a>` : `<a href="${url("ausflug", k)}">${t(trip(k)[1])}</a>`;
  return `<details class="jetzt"><summary><b>${T("nNow").replace("{}", G.size)}</b><span>${T("pNow")}</span></summary><ul>${[...G].map(([x, L]) => `<li>${L.length ? `<b>${L.map(a).join(", ")}</b> ` : ""}${esc(t(x))}</li>`).join("")}</ul><small>${T("stand").replace("{}", dateText(STAND))}</small></details>`;
}
const thumbs = k => { const n = PHOTOS[k] || 1; return n > 1 ? `<div class="thumbs" role="group" aria-label="${T("hGallery")}">${[...Array(n)].map((_, i) => { const f = i ? k + "-" + (i + 1) : k; return `<button data-pic="${f}" aria-pressed="${!i}" aria-label="${T("photo")} ${i + 1}">${i ? `<img data-alb="${f}" alt="">` : pic(f, "", true, "84px")}</button>`; }).join("")}</div>` : ""; };
const von = () => hotel() ? "&origin=" + hotel().p.join(",") : ""; // eingetragene Unterkunft oder Straße
const transit = n => "https://www.google.com/maps/dir/?api=1&travelmode=transit" + von() + "&destination=" + encodeURIComponent(n[0] + (city === "neapel" ? ", Campania" : ", Catalunya"));
const price = p => p === null ? "" : p === 0 ? T("free") : p === "var" ? T("varies") : T("about").replace("{}", num(p % 1 ? p.toFixed(2) : p));
const dur = h => T("hours").replace("{}", num(h));
const maps = p => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p[2] + ", " + p[3] + ", " + C().map);
const has = (p, c) => c === "alle" || (c === "gratis" ? p[8] === 0 : p[1].split(" ").includes(c));
const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "");
const closedToday = p => ruht(p);
const isPicked = k => picked[city].includes(k);
const pickBtn = (k, n) => `<button class="pick" data-pick="${k}" aria-pressed="${isPicked(k)}" aria-label="${T(isPicked(k) ? "added" : "add")}: ${esc(n)}">${svg(ICON.flag)}<span>${T(isPicked(k) ? "added" : "add")}</span></button>`;

// Wege: Luftlinie mal 1,3, Tempo 4,5 km/h
const km = (a, b) => {
  const [p, q] = [GEO[a], GEO[b]], r = Math.PI / 180;
  return 1.3 * 6371 * Math.hypot((p[0] - q[0]) * r, (p[1] - q[1]) * r * Math.cos(p[0] * r));
};
const mins = d => Math.max(1, Math.round(d / 4.5 * 60));
const length = L => L.slice(1).reduce((s, k, i) => s + km(L[i], k), 0);
// Kürzeste Reihenfolge: von jedem Ort aus immer zum nächsten, dann Teilstücke umdrehen, solange es kürzer wird
function bestOrder(L) {
  let best = L;
  for (const first of L.length > 12 ? L.slice(0, 5) : L) {
    const rest = L.filter(k => k !== first), way = [first];
    while (rest.length) way.push(rest.splice(rest.reduce((m, k, i) => km(way.at(-1), k) < km(way.at(-1), rest[m]) ? i : m, 0), 1)[0]);
    const d = (a, b) => a === undefined || b === undefined ? 0 : km(a, b);
    for (let again = true; again;) {
      again = false;
      for (let i = 0; i < way.length; i++) for (let n = i + 1; n < way.length; n++) {
        if (d(way[i - 1], way[n]) + d(way[i], way[n + 1]) < d(way[i - 1], way[i]) + d(way[n], way[n + 1]) - 1e-9) { way.splice(i, n - i + 1, ...way.slice(i, n + 1).reverse()); again = true; }
      }
    }
    if (length(way) < length(best) - 1e-9) best = way;
  }
  return best;
}
const offenGemerkt = () => picked[city].filter(k => !gesehen[city].includes(k));
const myOrder = () => hotel() ? fromStart(offenGemerkt()) : bestOrder(offenGemerkt()); // Merkliste ohne Besuchtes, wenn möglich ab der Unterkunft
function tage(L) { // in Tage teilen: höchstens 9 Stopps und etwa siebeneinhalb Stunden
  const D = []; let d = [], h = 0;
  for (const k of L) {
    const x = hoursOf(place(k)), w = d.length ? mins(km(d.at(-1), k)) / 60 : 0;
    if (d.length && (h + x + w > 7.5 || d.length >= 9)) { D.push(d); d = []; h = 0; }
    h += x + (d.length ? w : 0); d.push(k);
  }
  return d.length ? [...D, d] : D;
}
const fotos = k => NOPHOTO.includes(k) ? `<p class="fotos">${ext("https://www.google.com/search?udm=2&q=" + stop(k), T("seePics"), "")}</p>` : "";
// Ab der Unterkunft; ist keine eingetragen, nimmt Google Maps den eigenen Standort. Weite Einzelziele mit Bus und Bahn
const stop = k => { const p = place(k); return encodeURIComponent(p[2] + ", " + p[3] + ", " + C().map); };
const routeUrl = L => L.length ? "https://www.google.com/maps/dir/?api=1&travelmode=" + (L.length > 1 || way(base().p, GEO[L[0]], L[0]).walk ? "walking" : "transit") + von() + "&destination=" + stop(L.at(-1)) + (L.length > 1 ? "&waypoints=" + L.slice(0, -1).map(stop).join("%7C") : "") : "#";

// Bausteine
const ext = (href, text, cls = "btn line") => `<a class="${cls}" href="${esc(href)}" target="_blank" rel="noopener">${text}</a>`;
const head = (h, p, id = "") => `<div class="head"><h1 ${id}>${h}</h1>${p ? `<p>${p}</p>` : ""}</div>`;
const card = p => `<article class="card"><figure>${pic(p[0], p[2], false, "(max-width:700px) 120px, 420px")}${shut(p[0]) ? `<small class="secret dicht">${T("zu")}</small>` : p[1].includes("streng") ? `<small class="secret">${T("secret")}</small>` : ""}</figure><div class="body"><h3><a href="${url("ort", p[0])}">${esc(p[2])}</a></h3><p>${esc(t(p[10]))}</p><div class="meta">${sort === 5 && here ? `<span><b>${distText(p[0])}</b></span>` : ""}<span>${dur(p[7])}</span><span>${closedToday(p) ? `<em class="zu">${T("today")}</em>` : price(p[8])}</span>${pickBtn(p[0], p[2])}</div></div></article>`;
const tourKm = k => WEGE[k].m.reduce((a, b) => a + b, 0) / 1000;
const tourStops = k => { const { q, rev } = toursNear().find(z => z.q[0] === k), S = q[3].split(" "); return rev ? S.reverse() : S; }; // am näheren Ende beginnen
const tourStat = k => T("tourStat").replace("{}", num(tourKm(k).toFixed(1))).replace("{}", mins(tourKm(k)));
const tourCard = ([k, n, x, L]) => { const S = L.split(" "), F = S.filter(s => !NOPHOTO.includes(s)); return `<article class="tour"><figure>${F.slice(0, 3).map((s, i) => pic(s, "", false, i ? "120px" : "(max-width:700px) 62vw, 280px")).join("")}</figure><h3><a href="#${city}-tour-${k}">${t(n)}</a></h3><p class="stat">${T("stops").replace("{}", S.length)}, ${tourStat(k)}</p><p>${t(x)}</p></article>`; };
const offen = L => L.split(" ").filter(k => !shut(k));
const ideaCard = ([k, n, x, L]) => { const S = offen(L), F = S.filter(s => !NOPHOTO.includes(s)); return `<article class="tour"><figure>${F.slice(0, 3).map((s, i) => pic(s, "", false, i ? "120px" : "(max-width:700px) 62vw, 280px")).join("")}</figure><h3><a href="#${city}-idee-${k}">${t(n)}</a></h3><p>${t(x)}</p></article>`; };
const tile = ([k, n, , x, a, b]) => `<a class="tile" href="${url(k)}">${pic(city === "neapel" ? a : b, "", false, "120px")}<span><b>${t(n)}</b>${t(x)}</span></a>`;

// ---------- Seiten ----------
const under = () => { // Startseite: Katakomben als eigener Abschnitt
  const [k, n, x, L] = IDEEN[city][0];
  return `<section class="tief">${pic(offen(L).find(k => !NOPHOTO.includes(k)), "")}<div><h2>${t(n)}</h2><p>${t(x)}</p><a class="btn ghost" href="#${city}-idee-${k}">${T("bUnder")}</a></div></section>`;
};
const sharedList = arg => [...new Set(arg.split("-").map(full))].filter(place).slice(0, 60);
const PAGES = {
  start() {
    const c = C(), h = city === "neapel" ? "hero" : "b-hero", day = Math.floor(Date.now() / 864e5), F = c.places.filter(p => !NOPHOTO.includes(p[0]) && !SYMBOL.includes(p[0]) && !shut(p[0])), p = F[day * 37 % F.length];
    return `<section class="hero"><picture><source media="(max-width:700px)" srcset="bilder/${h}-klein.jpg"><img src="bilder/${h}.jpg" alt="${esc(t(c.heroAlt))}" fetchpriority="high"></picture>
    <div class="herotext"><h1>${t(c.title)}</h1><p>${t(c.intro)}</p><div class="cta"><a class="btn" href="${url("sehen")}">${T("ctaA")}</a><a class="btn ghost" href="${url("karte")}">${T("ctaB")}</a></div></div></section>
    <form class="find" id="find" role="search"><input type="search" id="findq" autocomplete="off" placeholder="${T("findAll")}" aria-label="${T("search")}"><button class="btn">${T("find")}</button></form>
    <section class="facts">${c.facts.map(([a, b]) => `<div><b>${t(a)}</b><span>${t(b)}</span></div>`).join("")}</section>
    ${hotel() ? "" : `<section class="teaser"><div><h2>${T("hStartTeaser")}</h2><p>${T("pStartTeaser")}</p></div><a class="btn" href="${url("plan")}">${T("bStart")}</a></section>`}${notices()}
    <section class="band"><div class="head"><h2>${T("hTop")}</h2><p>${T("pTop")}</p></div><div class="top8">${c.top.map(place).map(p => `<a class="big" href="${url("ort", p[0])}">${pic(p[0], "", false, "(max-width:700px) 45vw, 300px")}<span><b>${esc(p[2])}</b>${[dur(p[7]), price(p[8])].filter(Boolean).join(", ")}</span></a>`).join("")}</div></section>
    ${under()}
    <section class="band mood"><div class="head"><h2>${T("hMood")}</h2><p>${T("pIdeen")}</p></div><p class="pills">${IDEEN[city].map(([k, n]) => `<a href="#${city}-idee-${k}">${t(n)}</a>`).join("")}</p></section>
    <section class="band soft"><div class="head"><h2>${T("hMore")}</h2></div><div class="tiles">${NAV.filter(n => n[3] && !["ideen", "plan"].includes(n[0])).map(tile).join("")}</div></section>
    <section class="band"><article class="day1"><figure>${pic(p[0], p[2])}</figure><div><h2>${T("hDay")}</h2><h3>${esc(p[2])}</h3><p>${esc(t(p[10]))}</p><p><b>${T("tip")}:</b> ${esc(t(p[11]))}</p><div class="cta"><a class="btn" href="${url("ort", p[0])}">${T("details")}</a></div></div></article></section>`;
  },
  ideen() { return `<section class="band">${head(T("hIdeen"), T("pIdeen"))}<div class="tours">${IDEEN[city].map(ideaCard).join("")}</div></section>`; },
  idee(k) {
    const I = IDEEN[city], i = I.findIndex(x => x[0] === k), [, n, x, L] = I[i], S = bestOrder(offen(L));
    const pn = (y, cls, label) => y ? `<a class="${cls}" href="#${city}-idee-${y[0]}"><small>${T(label)}</small><b>${t(y[1])}</b></a>` : "<span></span>";
    return `<section class="band tpage"><nav class="crumb"><button id="back">${svg(ICON.back)}${T("back")}</button><a href="${url("ideen")}">${T("hIdeen")}</a></nav>${head(t(n), t(x))}
    <div class="tact"><p class="stat">${T("rMany").replace("{}", S.length)}</p><button class="btn" data-saveall="${S.join(" ")}">${T("rSave")}</button>${shareBtn(`#${city}-idee-${k}`, t(n))}</div>
    <div class="cards">${offen(L).map(place).map(card).join("")}</div>
    <h2 class="h3 mt">${T("hMap")}</h2><div class="minimap" id="slot"></div><nav class="pn">${pn(I[i - 1], "pv", "prevI")}${pn(I[i + 1], "nx", "nextI")}</nav></section>`;
  },
  sehen() {
    return `<section class="band">${head(T("hPlaces"), T("pPlaces").replace("{}", C().places.length))}
    <div class="tools"><input type="search" id="q" autocomplete="off" placeholder="${T("search")}" aria-label="${T("search")}" value="${esc(query)}"><label class="sort"><span>${T("sort")}</span><select id="sort">${TEXT.sorts.map((s, i) => `<option value="${i}"${i === sort ? " selected" : ""}>${t(s)}</option>`).join("")}</select></label></div>
    <div class="chips" id="chips" role="group" aria-label="${T("filter")}"></div><div id="places"></div></section>`;
  },
  ort(k) {
    const p = place(k), r = regionOf(k), L = r[3].split(" "), i = L.indexOf(k);
    const open = shut(k) ? T("zu") : [p[5] === "immer" ? T("always") : p[5] ? t(p[5]) : p[6] ? "" : T("see"), p[6] ? T("closed").replace("{}", DAYS[LANGS.indexOf(lang)][p[6] - 1]) : ""].filter(Boolean).join(", ");
    const rows = [["address", p[3]], ["stop", p[4] ? t(p[4]) : ""], ["open", open[0].toUpperCase() + open.slice(1)], ["time", dur(p[7])], ["price", price(p[8])]];
    const near = C().places.filter(x => x[0] !== k).sort((a, b) => km(k, a[0]) - km(k, b[0])).slice(0, 6), tours = C().touren.filter(x => x[3].split(" ").includes(k));
    const pn = (j, cls, label) => L[j] ? `<a class="${cls}" href="${url("ort", L[j])}"><small>${T(label)}</small><b>${esc(place(L[j])[2])}</b></a>` : "<span></span>";
    return `<article class="ort"><nav class="crumb"><button id="back">${svg(ICON.back)}${T("back")}</button><a href="${url("sehen")}">${t(r[1])}</a></nav>
    <div class="ortgrid"><div class="gal"><figure class="gbig">${pic(k, p[2], true, "(max-width:1020px) 100vw, 700px")}${SYMBOL.includes(k) ? `<small class="sym">${T("symbol")}</small>` : ""}</figure>${thumbs(k)}${fotos(k)}</div>
    <div class="otext"><h1>${esc(p[2])}</h1><p class="tags">${p[1].split(" ").map(x => CATS.find(c => c[0] === x)).filter(Boolean).map(c => `<a href="${url("sehen")}-${c[0]}">${t(c[1])}</a>`).join("")}</p><p class="lead">${esc(t(p[10]))}</p>${closedToday(p) && !shut(k) ? `<p class="zu">${T("today")}</p>` : ""}${notice(k)}
    <div class="dact"><a class="btn" href="${routeUrl([k])}" target="_blank" rel="noopener">${T("goThere")}</a>${pickBtn(k, p[2])}${shareBtn(url("ort", k), p[2])}${p[9] ? ext(p[9], T("site")) : ""}</div>
    <dl>${rows.filter(r => r[1]).map(([a, b]) => `<div><dt>${T(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
    </div><div class="onote"><div class="tipbox"><b>${T("tip")}</b><p>${esc(t(p[11]))}</p></div>${WISSEN[k] ? `<div class="know"><b>${T("know")}</b><p>${esc(t(WISSEN[k]))}</p></div>` : ""}</div></div>
    <div class="duo">${wayHtml(k, stop(k))}
    <section class="omap"><div class="minimap" id="slot"></div><a class="btn line" href="${url("karte", k)}">${svg(ICON.map)}${T("bigMap")}</a></section></div>
    ${tours.length ? `<section class="osec"><h2>${T("inTour")}</h2><div class="tours">${tours.map(tourCard).join("")}</div></section>` : ""}
    <section class="osec"><h2>${T("near")}</h2><div class="near">${near.map(x => `<a href="${url("ort", x[0])}">${pic(x[0], "", false, KLEIN)}<b>${esc(x[2])}</b><span>${T("walk").replace("{}", mins(km(k, x[0])))}</span></a>`).join("")}</div></section>
    <nav class="pn">${pn(i - 1, "pv", "prev")}${pn(i + 1, "nx", "nextP")}</nav></article>`;
  },
  ausflug(k) {
    const L = C().trips, i = L.findIndex(x => x[0] === k), [, n, g, x] = L[i], [top, tip] = AUSFLUG[k], near = L.filter(y => y[0] !== k).sort((a, b) => km(k, a[0]) - km(k, b[0])).slice(0, 4);
    const pn = (y, cls, label) => y ? `<a class="${cls}" href="${url("ausflug", y[0])}"><small>${T(label)}</small><b>${t(y[1])}</b></a>` : "<span></span>";
    return `<article class="ort"><nav class="crumb"><button id="back">${svg(ICON.back)}${T("back")}</button><a href="${url("ausfluege")}">${T("hTrips")}</a></nav>
    <div class="ortgrid"><div class="gal"><figure class="gbig">${pic(k, t(n), true, "(max-width:1020px) 100vw, 700px")}</figure>${thumbs(k)}</div>
    <div class="otext"><h1>${t(n)}</h1><p class="lead">${t(x)}</p>${notice(k)}
    <div class="dact"><a class="btn" href="${esc(transit(n))}" target="_blank" rel="noopener">${T("transit")}</a>${shareBtn(url("ausflug", k), t(n))}</div>
    <dl><div><dt>${T("way")}</dt><dd>${t(g)}</dd></div><div><dt>${T("best")}</dt><dd>${t(top)}</dd></div></dl>
    </div><div class="onote"><div class="tipbox"><b>${T("tip")}</b><p>${t(tip)}</p></div></div></div>
    <section class="omap"><div class="minimap" id="slot"></div><a class="btn line" href="${url("karte", "ausfluege")}">${svg(ICON.map)}${T("bigMap")}</a></section>
    <section class="osec"><h2>${T("moreTrips")}</h2><div class="near">${near.map(y => `<a href="${url("ausflug", y[0])}">${pic(y[0], "")}<b>${t(y[1])}</b><span>${t(y[2])}</span></a>`).join("")}</div></section>
    <nav class="pn">${pn(L[i - 1], "pv", "prevT")}${pn(L[i + 1], "nx", "nextT")}</nav></article>`;
  },
  karte() {
    return `<section class="kpage"><h1 class="vh">${T("hMap")}</h1><div class="ktop"><div class="seg" id="kmodes" role="group">${TEXT.mapModes.map((m, i) => `<button data-km="${i}" id="km-${i}">${t(m)}</button>`).join("")}</div><div class="chips" id="kchips" role="group" aria-label="${T("filter")}"></div></div>
    <aside class="kside"><p id="kcount" role="status"></p><div id="klist"></div></aside><div class="kmap" id="slot"></div><div class="kcard" id="kcard" hidden></div></section>`;
  },
  essen() {
    const L = C().regions.find(r => r[0] === "lokal")[3].split(" ").map(place);
    return `<section class="band yellow">${head(T("hFood"), T("pFood"))}<div class="dishes">${C().food.map(([k, n, x, w]) => `<article><figure>${pic(k, t(n))}</figure><h3>${t(n)}</h3><p>${t(x)}</p><p>${esc(Array.isArray(w) ? t(w) : w)}</p></article>`).join("")}</div></section>
    <section class="band"><div class="head"><h2>${T("hEat")}</h2><p>${t(C().regions.find(r => r[0] === "lokal")[2])}</p></div><div class="cards">${L.map(card).join("")}</div></section>`;
  },
  touren() {
    return `<section class="band">${head(T("hTours"), T("pTours"))}<div class="tours">${(hotel() ? toursNear().map(x => x.q) : C().touren).map(tourCard).join("")}</div></section>
    <section class="band soft"><div class="head"><h2>${t(C().hPlan)}</h2><p>${t(C().pPlan)}</p></div><div class="days">${C().plan.map(([d, l]) => `<article class="day"><h3>${t(d)}</h3><ol>${l.map(([h, a, b]) => `<li><time>${h}</time><div><b>${t(a)}</b><span>${t(b)}</span></div></li>`).join("")}</ol></article>`).join("")}</div></section>`;
  },
  tour(k) {
    const { q: [, n, x, L], rev } = toursNear().find(z => z.q[0] === k), S = L.split(" "), m = [...WEGE[k].m]; if (rev) { S.reverse(); m.reverse(); } // am näheren Ende beginnen
    return `<section class="band tpage"><nav class="crumb"><button id="back">${svg(ICON.back)}${T("back")}</button><a href="${url("touren")}">${T("hTours")}</a></nav>${head(t(n), t(x))}
    <div class="tact"><p class="stat">${T("stops").replace("{}", S.length)}, ${tourStat(k)}</p><a class="btn" href="${routeUrl(S)}" target="_blank" rel="noopener">${T("route")}</a><button class="btn line" data-saveall="${S.join(" ")}">${T("rSave")}</button><button class="btn line" data-voll>${svg(ICON.map)}${T("bigMap")}</button>${shareBtn(`#${city}-tour-${k}`, t(n))}</div><p class="tstart">${T("tStart").replace("{}", esc(baseName())).replace("{}", wayText(S[0]))} <a href="${url("plan")}">${T(hotel() ? "wChange" : "wSet")}</a></p>
    <div class="tgrid"><div class="minimap tall" id="slot"></div><div><h2 class="h3">${T("hStops")}</h2><p class="note">${T("tapStop")}</p><ol class="stops">${S.map((s, i) => { const p = place(s); return `${i ? `<li class="legs">${T("walk").replace("{}", mins(m[i - 1] / 1000))}</li>` : ""}<li><i>${i + 1}</i>${pic(s, "", false, "80px")}<div><a href="${url("ort", s)}"><b>${esc(p[2])}</b></a><span>${[dur(p[7]), price(p[8])].filter(Boolean).join(", ")}</span></div></li>`; }).join("")}</ol></div></div></section>`;
  },
  ausfluege() {
    return `<section class="band blue"><div class="thead"><div>${head(T("hTrips"), T("pTrips"))}<a class="btn ghost" href="#${city}-karte-ausfluege">${T("bigMap")}</a></div><div class="minimap" id="slot"></div></div><div class="trips">${C().trips.map(([k, n, g, x]) => `<article class="trip"><a class="tfoto" href="${url("ausflug", k)}" tabindex="-1" aria-hidden="true">${pic(k, "")}</a><div><h2 class="h3"><a href="${url("ausflug", k)}">${t(n)}</a></h2><p class="go">${t(g)}</p><p>${t(x)}</p><p><a href="${url("ausflug", k)}">${T("details")}</a> ${ext(transit(n), T("transit"), "")}</p></div></article>`).join("")}</div></section>`;
  },
  quiz() { return `<section class="band soft">${head(T("hIdeas"), T("pIdeas"))}<div class="rnum mode" id="mode" role="group"></div><div id="quizbox"></div></section>`; },
  viertel(k) {
    if (k) return viertelSeite(k);
    return `<section class="band">${head(T("hAreas"), T("pAreas"))}<div class="areas">${C().areas.map(([k, n, x]) => `<article class="area">${pic(k, "")}<div><h2 class="h3"><a href="${url("viertel", k)}">${n}</a></h2><p>${t(x)}</p></div></article>`).join("")}</div></section>`;
  },
  feste() {
    const now = new Date().getMonth() + 1, F = C().feste.map((f, i) => [f, (f[0] - now + 12) % 12, i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(x => x[0]);
    return `<section class="band">${head(T("hFeste"), T("pFeste"))}<div class="feste">${F.map(([, n, w, x, k], i) => `<article class="${i ? "" : "first"}"><figure>${pic(k, "")}</figure><div>${i ? "" : `<small>${T("next")}</small>`}<p class="when">${t(w)}</p><h2 class="h3">${t(n)}</h2><p>${t(x)}</p>${place(k) ? `<p><a href="${url("ort", k)}">${esc(place(k)[2])}</a></p>` : ""}</div></article>`).join("")}</div></section>`;
  },
  tipps() {
    const c = C(), mon = new Intl.DateTimeFormat(lang, { month: "narrow" });
    return `<section class="band">${head(T("hTips"))}<div class="tips">${c.tips.map(([a, b]) => `<div><h2 class="h3">${t(a)}</h2><p>${t(b)}</p></div>`).join("")}</div></section><section class="band soft"><div class="two">
    <div><h2 class="h3">${T("hClimate")}</h2><p>${t(c.pClimate)}</p><div class="climate">${c.temps.map((d, m) => `<div class="${c.best.includes(m) ? "best" : ""}"><b>${d}</b><i style="--h:${d / 30 * 100}%"></i><span>${mon.format(new Date(2026, m, 15))}</span></div>`).join("")}</div><h2 class="h3 mt">${T("links")}</h2><p class="links">${c.links.map(([n, u]) => ext(u, n, "")).join("")}</p></div>
    <div><h2 class="h3">${t(c.hWords)}</h2><dl class="words">${c.words.map(([a, b]) => `<div><dt lang="${c.wordLang}">${a}</dt><dd>${t(b)}</dd></div>`).join("")}</dl></div></div></section>`;
  },
  merkliste() {
    const L = myOrder(), D = tage(L), G = gesehen[city].filter(isPicked);
    if (!picked[city].length) return `<section class="band">${head(T("hSaved"), T("savedNone"))}<div class="tact"><a class="btn" href="${url("sehen")}">${T("ctaA")}</a>${geleert.length ? `<button class="btn line" id="undo">${T("undo")}</button>` : ""}<button class="btn line" data-saveall="${C().top.join(" ")}">${T("saveTop")}</button></div></section>`;
    const way = length(L), h = L.reduce((s, k) => s + hoursOf(place(k)), 0), geld = L.reduce((s, k) => s + (+place(k)[8] || 0), 0); let nr = 0;
    const zeile = (s, i, weg, alt) => { const p = place(s); return `${weg ? `<li class="legs">${T("walk").replace("{}", mins(weg))}</li>` : ""}<li${alt ? ' class="alt"' : ""}>${alt ? "" : `<i>${i}</i>`}${pic(s, "", false, "100px")}<div><a href="${url("ort", s)}"><b>${esc(p[2])}</b></a><span>${[dur(p[7]), closedToday(p) ? T("today") : price(p[8])].filter(Boolean).join(", ")}</span></div><button class="rm" data-seen="${s}" aria-pressed="${!!alt}" title="${T("seen")}" aria-label="${T("seen")}: ${esc(p[2])}">${svg('<path d="M4 12.500 9.500 18 20 6.500"/>')}</button><button class="rm" data-rm="${s}" title="${T("remove")}" aria-label="${T("remove")}: ${esc(p[2])}">${svg(ICON.x)}</button></li>`; };
    return `<section class="band tpage">${head(T("hSaved"), T("pSaved"))}${L.length ? `<div class="tact"><p class="stat">${L.length === 1 ? T("one1") : T("stops").replace("{}", L.length)}${L.length > 1 ? ", " + (mins(way) < 90 ? T("tourStat").replace("{}", num(way.toFixed(1))).replace("{}", mins(way)) : T("walkH").replace("{}", num(way.toFixed(1))).replace("{}", num(String(Math.round(mins(way) / 30) / 2)))) : ""}<br>${T("sumTime").replace("{}", num(String(Math.round(h * 2) / 2)))}${geld ? ", " + T("sumCost").replace("{}", Math.round(geld)) : ""}</p>${D.length === 1 ? `<a class="btn" href="${esc(routeUrl(L))}" target="_blank" rel="noopener">${T("route")}</a>` : ""}<button class="btn${D.length === 1 ? " line" : ""}" data-voll>${svg(ICON.map)}${T("openMap")}</button>${shareBtn(listHash(L), T("listTitle").replace("{}", t(C().name)), T("shareList"))}<button class="btn line" id="clear">${T("clear")}</button></div>
    <p class="tstart">${T("tStart").replace("{}", esc(baseName())).replace("{}", wayText(L[0]))} <a href="${url("plan")}">${T(hotel() ? "wChange" : "wSet")}</a></p>` : `<p class="stat">${T("allSeen")}</p>`}${D.length > 1 ? `<p class="note">${T("daySplit").replace("{}", D.length)}</p>` : ""}
    <div class="${L.length ? "tgrid" : ""}">${L.length ? `<div class="minimap tall" id="slot"></div>` : ""}<div class="tage">${D.map((X, i) => `${D.length > 1 ? `<div class="tagkopf"><h2 class="h3">${T("dayN").replace("{}", i + 1)}</h2>${ext(routeUrl(X), T("route"), "btn")}</div>` : ""}<ol class="stops">${X.map((s, j) => zeile(s, ++nr, j ? km(X[j - 1], s) : 0)).join("")}</ol>`).join("")}
    ${G.length ? `<h2 class="h3 mt">${T("hSeen")}</h2><ol class="stops">${G.map(s => zeile(s, 0, 0, 1)).join("")}</ol>` : ""}</div></div></section>`;
  },
  liste(arg) { // von jemandem geteilte Liste
    const S = sharedList(arg), way = length(S);
    if (!S.length) return PAGES.merkliste();
    return `<section class="band tpage">${head(T("listTitle").replace("{}", t(C().name)), T("listP"))}<div class="tact"><p class="stat">${S.length === 1 ? T("one1") : T("stops").replace("{}", S.length)}${S.length > 1 ? ", " + T("tourStat").replace("{}", num(way.toFixed(1))).replace("{}", mins(way)) : ""}</p><button class="btn" data-take="${S.join(" ")}">${T("take")}</button>${S.length <= 10 ? `<a class="btn line" href="${routeUrl(S)}" target="_blank" rel="noopener">${T("route")}</a>` : ""}</div>
    <div class="tgrid"><div class="minimap tall" id="slot"></div><div class="near two">${S.map(k => `<a href="${url("ort", k)}">${pic(k, "")}<b>${esc(place(k)[2])}</b><span>${[dur(place(k)[7]), price(place(k)[8])].filter(Boolean).join(", ")}</span></a>`).join("")}</div></div></section>`;
  },
  mehr() { return `<section class="band">${head(T("menu"))}<div class="tiles">${NAV.filter(n => n[3]).map(tile).join("")}</div><p class="links"><a href="${url("merkliste")}">${T("hSaved")}</a><a href="${url("bilder")}">${T("credits")}</a></p></section>${extrasHtml()}`; },
  bilder() { return `<section class="band">${head(T("credits"), T("pCredits"))}<p class="note">${T("mapCredit")}</p><ul id="credits">${CREDITS.map(c => `<li>${ext(c.url, esc(c.title), "")}, ${esc(c.author)}, ${esc(c.license)}</li>`).join("")}</ul></section>`; }
};

// ---------- nach dem Einsetzen der Seite ----------
// Weitere Bilder liegen zu mehreren Orten gebündelt in Alben und werden erst auf der Ortsseite geladen
const alben = {};
function album(k) {
  const i = ALBEN.findIndex(a => a.split(" ").includes(k));
  if (i < 0) return Promise.resolve({});
  return alben[i] ??= fetch(`bilder/album-${i}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); })
    .then(a => Object.fromEntries(Object.entries(a).map(([n, d]) => [n, "data:image/jpeg;base64," + d])))
    .catch(e => { delete alben[i]; throw e; });
}
const gallery = k => album(k).then(a => { for (const x of document.querySelectorAll("[data-alb]")) if (a[x.dataset.alb]) x.src = a[x.dataset.alb]; }).catch(() => { const g = document.querySelector(".thumbs"); if (g && route.arg === k) g.hidden = true; });
// Alle Orte eines Viertels: was etwa eine Viertelstunde zu Fuß um die Mitte liegt
const rund = (k, lokal) => C().places.filter(p => !shut(p[0]) && p[1].includes("lokal") === lokal).map(p => [mins(km(k, p[0])), p]).sort((a, b) => a[0] - b[0]).filter((x, i) => x[0] <= 16 || (i < (lokal ? 2 : 8) && x[0] <= 40));
function viertelSeite(k) {
  const L = C().areas, i = L.findIndex(a => a[0] === k), [, n, x] = L[i], V = VIERTEL[k], sehen = rund(k, false), essen = rund(k, true).slice(0, 4);
  const wichtig = z => z[0] <= 12 && C().top.includes(z[1][0]), top = [...sehen].sort((a, b) => wichtig(b) - wichtig(a)).slice(0, 8), touren = C().touren.map(q => [Math.min(...q[3].split(" ").map(s => mins(km(k, s)))), q]).filter(z => z[0] <= 8).sort((a, b) => a[0] - b[0]).slice(0, 3);
  const halt = net().N.map(z => [foot(V.p, z.p), z.s]).sort((a, b) => a[0] - b[0])[0];
  const row = R => `<div class="near vier">${R.map(([m, p]) => `<a href="${url("ort", p[0])}">${pic(p[0], "", false, "(max-width:700px) 45vw, 220px")}<b>${esc(p[2])}</b><span>${T("walk").replace("{}", m)}</span></a>`).join("")}</div>`;
  const pn = (a, cls, label) => a ? `<a class="${cls}" href="${url("viertel", a[0])}"><small>${T(label)}</small><b>${a[1]}</b></a>` : "<span></span>";
  return `<article class="ort"><nav class="crumb"><button id="back">${svg(ICON.back)}${T("back")}</button><a href="${url("viertel")}">${T("hAreas")}</a></nav>
    <div class="ortgrid"><div class="gal"><figure class="gbig">${pic(k, n, true, "(max-width:1020px) 100vw, 700px")}</figure></div>
    <div class="otext"><h1>${n}</h1><p class="lead">${t(x)}</p><dl class="vdl">${TEXT.vRows.map((r, j) => `<div><dt>${t(r)}</dt><dd>${t(V.x[j])}</dd></div>`).join("")}<div><dt>${T("stop")}</dt><dd>${esc(halt[1])}, ${T("walk").replace("{}", Math.max(5, Math.round(halt[0] / 5) * 5))}</dd></div></dl>
    <div class="dact">${hotel() ? "" : `<button class="btn" data-wohnen="${k}">${T("vHere")}</button>`}${shareBtn(url("viertel", k), n)}</div>${hotel() ? "" : `<p class="note">${T("vHereP")}</p>`}</div></div>
    <section class="osec"><h2>${T("vSee")}</h2>${row(top)}</section>
    ${essen.length ? `<section class="osec"><h2>${T("vEat")}</h2>${row(essen)}</section>` : ""}
    <section class="omap osec"><h2>${T("vMap").replace("{}", sehen.length)}</h2><div class="minimap" id="slot"></div></section>
    ${touren.length ? `<section class="osec"><h2>${T("vWalks")}</h2><div class="tours">${touren.map(z => tourCard(z[1])).join("")}</div></section>` : ""}
    <nav class="pn">${pn(L[i - 1], "pv", "vPrev")}${pn(L[i + 1], "nx", "vNext")}</nav></article>`;
}
const AFTER = {
  viertel(k) { if (k) Karte.show($("slot"), { city, points: [...rund(k, false), ...rund(k, true)].map(z => z[1][0]) }); },
  ausflug(k) { gallery(k); Karte.show($("slot"), { city, points: C().trips.map(x => x[0]), sel: k, center: k, zoom: 10 }); },
  sehen: places,
  idee(k) { Karte.show($("slot"), { city, points: offen(IDEEN[city].find(x => x[0] === k)[3]) }); },
  ort(k) {
    gallery(k);
    Karte.show($("slot"), { city, points: C().places.map(p => p[0]), sel: k, center: k, zoom: 15.6 });
  },
  tour(k) { const { q, rev } = toursNear().find(z => z.q[0] === k), S = q[3].split(" "); if (rev) S.reverse(); Karte.show($("slot"), { city, stops: S, line: WEGE[k].l, home: true }); },
  ausfluege() { Karte.show($("slot"), { city, points: C().trips.map(x => x[0]), live: false }); },
  merkliste() { if (offenGemerkt().length) Karte.show($("slot"), { city, stops: myOrder(), home: true }); },
  liste(arg) { const S = sharedList(arg); if (S.length) Karte.show($("slot"), { city, stops: S }); else AFTER.merkliste(); },
  quiz: () => quizView(),
  karte: mapPage
};

// Alle Orte: nach Gegend oder gefiltert
function places() {
  const P = C().places;
  $("chips").innerHTML = CATS.map(([k, n]) => [k, n, P.filter(p => has(p, k)).length]).filter(x => x[2])
    .map(([k, n, z]) => `<button id="chip-${k}" data-c="${k}" aria-pressed="${k === cat}">${t(n)}<small>${z}</small></button>`).join("");
  const on = $("chip-" + cat); // gewähltes Thema auf dem Handy in die Mitte der Leiste
  if (on) $("chips").scrollLeft = on.offsetLeft - ($("chips").clientWidth - on.offsetWidth) / 2;
  const q = plain(query.trim());
  const words = p => [p[2], p[3], p[4] ? t(p[4]) : "", t(p[10]), ...p[1].split(" ").map(c => SUCHWORTE[c] || ""), ...SUCHWORTE.orte.filter(x => x[1].split(" ").includes(p[0])).map(x => x[0])].join(" ");
  const list = P.filter(p => has(p, cat) && (!q || plain(words(p)).includes(q)));
  if (q) list.sort((a, b) => plain(b[2]).includes(q) - plain(a[2]).includes(q)); // Treffer im Namen zuerst
  const hours = p => parseFloat(p[7].replace(",", ".")), cost = p => p[8] === null || p[8] === "var" ? 999 : p[8];
  const order = C().top.concat(C().regions.flatMap(r => r[3].split(" ")));
  if (sort) list.sort([null, (a, b) => order.indexOf(a[0]) - order.indexOf(b[0]), (a, b) => a[2].localeCompare(b[2], lang), (a, b) => cost(a) - cost(b), (a, b) => hours(a) - hours(b), (a, b) => here ? distance(a[0]) - distance(b[0]) : 0][sort]);
  if (cat !== "alle" || q || sort) { // Filter, Suche oder Sortierung: eine einfache Liste
    const hit = (...a) => q.length > 2 && plain(a.join(" ")).includes(q); // auch Gerichte und Ausflüge finden
    const also = [...C().trips.filter(x => hit(t(x[1]), t(x[3]))).map(x => [url("ausflug", x[0]), x[0], t(x[1]), t(x[2])]), ...C().food.filter(x => hit(t(x[1]), t(x[2]), x[3])).map(x => [url("essen"), x[0], t(x[1]), Array.isArray(x[3]) ? t(x[3]) : x[3]])];
    $("places").innerHTML = (list.length ? `<div class="cards">${list.map(card).join("")}</div>` : also.length ? "" : `<p class="none">${T("none")}</p>`)
      + (also.length ? `<h2 class="h3 mt">${T("also")}</h2><div class="near">${also.map(([u, k, n, x]) => `<a href="${u}">${pic(k, "")}<b>${n}</b><span>${x}</span></a>`).join("")}</div>` : "");
    return;
  }
  $("places").innerHTML = `<div class="jump">${C().regions.map(([k, n, , ks]) => `<button data-jump="g-${k}">${t(n)} <small>${ks.split(" ").length}</small></button>`).join("")}</div>` + C().regions.map(([k, n, x, ks]) => {
    const L = ks.split(" ").map(place).sort((a, b) => NOPHOTO.includes(a[0]) - NOPHOTO.includes(b[0])), all = open_.has(k);
    return `<section class="region" id="g-${k}"><div class="rhead"><h2>${t(n)}</h2><p>${t(x)}</p></div><div class="cards">${(all ? L : L.slice(0, FIRST)).map(card).join("")}</div>${L.length > FIRST ? `<button class="more" id="more-${k}" data-more="${k}">${all ? T("less") : T("all").replace("{}", L.length)}</button>` : ""}</section>`;
  }).join("");
}

// Große Karte
let km_ = { mode: 0, cat: "alle", tour: "", sel: null };
const wide = () => matchMedia("(min-width:900px)").matches;
function mapPage(arg) {
  if (arg.startsWith("tour-")) km_ = { ...km_, mode: 1, tour: arg.slice(5), sel: null };
  else if (arg === "ausfluege") km_ = { ...km_, mode: 2, sel: null };
  else if (arg === "merkliste") km_ = { ...km_, mode: 3, sel: null };
  else if (arg && place(full(arg))) km_ = { mode: 0, cat: "alle", tour: "", sel: full(arg) };
  else km_ = { ...km_, sel: null };
  mapView(true);
}
function mapData() {
  const M = km_.mode, tour = C().touren.find(q => q[0] === km_.tour);
  if (M === 0) return { points: C().places.filter(p => has(p, km_.cat)).map(p => p[0]), stops: null, line: null, fit: km_.cat === "alle" ? C().top : null };
  if (M === 1) return tour ? { points: null, stops: tourStops(tour[0]), line: WEGE[tour[0]].l, fit: null, home: true } : { points: C().touren.map(q => q[3].split(" ")[0]), stops: null, line: null, fit: null };
  if (M === 2) return { points: C().trips.map(x => x[0]), stops: null, line: null, fit: null };
  return { points: null, stops: myOrder(), line: null, fit: offenGemerkt().length ? null : C().top, home: true };
}
function mapView(first) {
  const chip = (k, n, on, z) => `<button data-kc="${k}" id="kc-${k}" aria-pressed="${on}">${n}${z ? `<small>${z}</small>` : ""}</button>`;
  for (const b of $("kmodes").children) b.setAttribute("aria-pressed", +b.dataset.km === km_.mode);
  if (km_.mode === 1 && !km_.tour) km_.tour = C().touren[0][0];
  $("kchips").innerHTML = km_.mode === 0 ? CATS.filter(([k]) => C().places.some(p => has(p, k))).map(([k, n]) => chip(k, t(n), k === km_.cat)).join("") : km_.mode === 1 ? C().touren.map(q => chip(q[0], t(q[1]), q[0] === km_.tour)).join("") : "";
  $("kchips").hidden = km_.mode > 1;
  const on = $("kchips").querySelector("[aria-pressed=true]");
  if (on) $("kchips").scrollLeft = on.offsetLeft - $("kchips").offsetLeft - 60;
  const sel = km_.sel, pad = wide() ? { top: 70, bottom: 70, left: 60, right: 60 } : { top: 50, bottom: km_.mode === 1 || km_.mode === 3 ? 170 : 50, left: 40, right: 40 };
  const v = { ...mapData(), offset: wide() ? [0, 0] : [0, -100], sel, center: sel, zoom: 16, city, live: true, pick, move: listView, pad };
  if (first) Karte.show($("slot"), v).then(() => listView()); else Karte.update({ ...v, center: null, refit: true });
  listView(); cardView();
}
function pick(k) { km_.sel = k; Karte.update({ sel: k }); cardView(); listView(); }
const trip = k => C().trips.find(x => x[0] === k);
function listView() { // Liste neben der Karte (PC)
  if (route.page !== "karte") return;
  const M = km_.mode, row = (k, i) => { const p = place(k), n = p ? p[2] : t(trip(k)[1]); return `<button class="krow" data-k="${k}" aria-pressed="${k === km_.sel}">${pic(k, "", false, "80px")}<span><b>${i ? i + ". " : ""}${esc(n)}</b><small>${p ? [dur(p[7]), price(p[8])].filter(Boolean).join(", ") : t(trip(k)[2])}</small></span></button>`; };
  let L, text;
  if (M === 0) {
    const c = Karte.center(), d = k => c ? Math.hypot(GEO[k][0] - c[0], (GEO[k][1] - c[1]) * .75) : 0;
    L = C().places.filter(p => has(p, km_.cat) && Karte.inView(p[0])).map(p => p[0]).sort((a, b) => d(a) - d(b));
    text = T("inView").replace("{}", L.length);
    L = L.slice(0, 40);
  } else if (M === 1) { const q = C().touren.find(q => q[0] === km_.tour); L = tourStops(q[0]); text = tourStat(q[0]); }
  else if (M === 2) { L = C().trips.map(x => x[0]); text = T("pTrips"); }
  else { L = myOrder(); text = L.length ? (L.length === 1 ? T("one") : T("many").replace("{}", L.length)) : T("savedNone"); }
  $("kcount").textContent = text;
  $("klist").innerHTML = L.map((k, i) => row(k, M === 1 || M === 3 ? i + 1 : 0)).join("") + (M === 1 ? `<a class="btn" href="#${city}-tour-${km_.tour}">${T("openTour")}</a>` : M === 3 && L.length ? `<a class="btn" href="${url("merkliste")}">${T("hSaved")}</a>` : M === 0 ? `<p class="note">${T("moreIn")}</p>` : "");
}
function cardView() { // Karte zum gewählten Ort, auf dem Handy auch zur Tour
  const k = km_.sel, b = $("kcard"), q = km_.mode === 1 && C().touren.find(q => q[0] === km_.tour);
  const x = `<button class="x" id="kx" aria-label="${T("close")}">${svg(ICON.x)}</button>`;
  b.hidden = !k && !q && !(km_.mode === 3);
  b.classList.toggle("sum", !k);
  if (k) {
    const p = place(k), z = trip(k);
    b.innerHTML = p ? `${pic(k, "")}<div><h2 class="h3"><a href="${url("ort", k)}">${esc(p[2])}</a></h2><p>${esc(t(p[10]))}</p><div class="meta"><span>${dur(p[7])}</span><span>${shut(k) ? `<em class="zu">${T("zu")}</em>` : price(p[8])}</span></div><div class="kact"><a class="btn" href="${url("ort", k)}">${T("details")}</a>${pickBtn(k, p[2])}${ext(routeUrl([k]), T("goThere"), "klink")}</div></div>${x}`
      : `${pic(k, "")}<div><h2 class="h3">${t(z[1])}</h2><p>${t(z[3])}</p><div class="meta"><span>${t(z[2])}</span></div><div class="kact"><a class="btn" href="${url("ausflug", k)}">${T("details")}</a></div></div>${x}`;
  } else if (q) b.innerHTML = `<div><h2 class="h3">${t(q[1])}</h2><p>${T("stops").replace("{}", q[3].split(" ").length)}, ${tourStat(q[0])}</p><div class="kact"><a class="btn" href="#${city}-tour-${q[0]}">${T("openTour")}</a>${ext(routeUrl(tourStops(q[0])), "Google Maps", "klink")}</div></div>`;
  else if (km_.mode === 3) { const M = myOrder(), n = M.length, D1 = tage(M); b.innerHTML = `<div><p>${n ? (n === 1 ? T("one") : T("many").replace("{}", n)) : T("savedNone")}</p>${n ? `<div class="kact"><a class="btn" href="${url("merkliste")}">${T("hSaved")}</a>${ext(routeUrl(D1[0]), D1.length > 1 ? T("dayN").replace("{}", 1) + ", Google Maps" : "Google Maps", "klink")}</div>` : ""}</div>`; }
}

// ---------- Merken ----------
function setPicked(list) {
  picked[city] = list;
  save("reise-merkliste-" + city, JSON.stringify(list));
  for (const b of document.querySelectorAll("[data-pick]")) { // nur die Knöpfe ändern, Seite und Scrollposition bleiben
    const on = isPicked(b.dataset.pick), n = place(b.dataset.pick)[2];
    b.setAttribute("aria-pressed", on); b.setAttribute("aria-label", T(on ? "added" : "add") + ": " + n); b.querySelector("span").textContent = T(on ? "added" : "add");
  }
  count();
  if (route.page === "merkliste") page(true);
  if (route.page === "karte") { if (km_.mode === 3) mapView(); else Karte.update({}); }
}
function count() {
  const n = picked[city].length;
  $("saved").href = url("merkliste");
  $("saved").innerHTML = `${svg(ICON.flag)}<span>${T("hSaved")}</span><b${n ? "" : " hidden"}>${n}</b>`;
  $("saved").setAttribute("aria-label", T("hSaved") + ": " + (n === 1 ? T("one") : T("many").replace("{}", n)));
}

// ---------- Navigation ----------
function parse() {
  const [c, p, ...rest] = location.hash.slice(1).split("-"), arg = rest.join("-");
  if (!(c in CITIES)) return { city, page: "start", arg: "" };
  if (p === "ort") { const k = c === "barcelona" ? "b-" + arg : arg; return CITIES[c].places.some(x => x[0] === k) ? { city: c, page: "ort", arg: k } : { city: c, page: "sehen", arg: "" }; }
  if (p === "ausflug") { const k = c === "barcelona" ? "b-" + arg : arg; return CITIES[c].trips.some(x => x[0] === k) ? { city: c, page: "ausflug", arg: k } : { city: c, page: "ausfluege", arg: "" }; }
  if (p === "viertel" && arg) { const k = c === "barcelona" ? "b-" + arg : arg; return { city: c, page: "viertel", arg: VIERTEL[k] && CITIES[c].areas.some(x => x[0] === k) ? k : "" }; }
  if (p === "tour") return CITIES[c].touren.some(x => x[0] === arg) ? { city: c, page: "tour", arg } : { city: c, page: "touren", arg: "" };
  if (p === "idee") return IDEEN[c].some(x => x[0] === arg) ? { city: c, page: "idee", arg } : { city: c, page: "ideen", arg: "" };
  return { city: c, page: p in PAGES ? p : "start", arg: p in PAGES ? arg : "" };
}
const scrolls = new Map();
let current = null, fresh = true; // fresh: über einen Link geöffnet, also oben beginnen
function page(stay) {
  const y = scrollY;
  Blatt.vorSeite();
  Karte.park();
  document.body.dataset.page = route.page;
  $("page").innerHTML = PAGES[route.page](route.arg);
  AFTER[route.page]?.(route.arg);
  const n = NAV.find(n => n[0] === route.page), title = { ort: () => place(route.arg)[2], viertel: () => route.arg ? C().areas.find(a => a[0] === route.arg)[1] : T("hAreas"), ausflug: () => t(trip(route.arg)[1]), tour: () => t(C().touren.find(q => q[0] === route.arg)[1]), idee: () => t(IDEEN[city].find(q => q[0] === route.arg)[1]), merkliste: () => T("hSaved"), liste: () => T("listTitle").replace("{}", t(C().name)), bilder: () => T("credits"), mehr: () => T("menu") }[route.page]?.() || (route.page === "start" ? "" : t(n[1]));
  document.title = title ? `${title}, ${t(C().name)}` : t(C().title);
  if (stay) scrollTo({ top: y, behavior: "instant" });
  frame();
  Blatt.nachSeite();
}
function go() {
  const r = parse(), key = location.hash || "#";
  if (current !== null) scrolls.set(current, lastY);
  if (r.city !== city) { city = r.city; save("reise-stadt", city); cat = "alle"; query = ""; open_ = new Set(); rand = { cat: "alle", reg: "", n: rand.n, list: [] }; quiz = quiz && newQuiz(quiz.mode); setBase(); planDay = 0; km_ = { mode: 0, cat: "alle", tour: "", sel: null }; }
  if (r.page === "sehen" && r.arg && CATS.some(c => c[0] === r.arg)) { cat = r.arg; query = ""; }
  route = r;
  page();
  const first = current === null;
  scrollTo({ top: fresh ? 0 : scrolls.get(key) || 0, behavior: "instant" });
  if (!first) $("page").focus({ preventScroll: true });
  current = key; fresh = false; lastY = scrollY;
}
let lastY = 0;
addEventListener("scroll", () => { lastY = scrollY; }, { passive: true });
addEventListener("hashchange", go);
if ("scrollRestoration" in history) history.scrollRestoration = "manual";

function frame() { // Kopf, Menüs und Fuß
  document.documentElement.lang = lang;
  $("aa").setAttribute("aria-label", T("bigTextB")); $("aa").title = T("bigTextB"); $("aa").setAttribute("aria-pressed", gross);
  $("skip").textContent = T("skip");
  $("lang").value = lang;
  $("lang").setAttribute("aria-label", T("language"));
  $("cities").setAttribute("aria-label", T("city"));
  const same = { ort: "sehen", tour: "touren", idee: "ideen", ausflug: "ausfluege", liste: "merkliste", start: "" }[route.page] ?? route.page;
  for (const a of $("cities").children) { a.textContent = t(CITIES[a.dataset.c].name); a.href = "#" + a.dataset.c + (same ? "-" + same : ""); if (a.dataset.c === city) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current"); }
  const at = { ort: "sehen", tour: "touren", idee: "ideen", ausflug: "ausfluege" }[route.page] || route.page, on = k => k === at ? ' aria-current="page"' : "", nav = k => NAV.find(n => n[0] === k);
  $("nav").innerHTML = HAUPT.map(nav).map(([k, n]) => `<a href="${url(k)}"${on(k)}>${t(n)}</a>`).join("");
  $("tabbar").innerHTML = TABS.map(nav).map(([k, n, i]) => `<a href="${url(k)}"${on(k)}>${svg(i)}${t(n)}</a>`).join("") + `<a href="${url("mehr")}"${TABS.includes(at) ? "" : ' aria-current="page"'}>${svg(MEHR[1])}${t(MEHR[0])}</a>`;
  $("flinks").innerHTML = NAV.map(([k, n]) => `<a href="${url(k)}">${t(n)}</a>`).join("") + `<a href="${url("merkliste")}">${T("hSaved")}</a><a href="${url("bilder")}">${T("credits")}</a>`;
  $("note").textContent = T("note");
  count();
}

document.addEventListener("click", e => {
  const a = e.target.closest('a[href^="#"]');
  if (a) { fresh = true; if (a.getAttribute("href") === (location.hash || "#")) scrollTo({ top: 0 }); return; }
  const b = e.target.closest("button");
  if (!b) return;
  const d = b.dataset;
  if (d.pick) setPicked(isPicked(d.pick) ? picked[city].filter(x => x !== d.pick) : [...picked[city], d.pick]);
  else if (d.saveall) setPicked([...new Set([...picked[city], ...d.saveall.split(" ")])]);
  else if (d.rm) setPicked(picked[city].filter(x => x !== d.rm));
  else if (b.id === "clear") { geleert = picked[city]; setPicked([]); }
  else if (b.id === "undo") { setPicked(geleert); geleert = []; }
  else if (d.seen) { const G = gesehen[city]; gesehen[city] = G.includes(d.seen) ? G.filter(x => x !== d.seen) : [...G, d.seen]; save("reise-besucht-" + city, JSON.stringify(gesehen[city])); page(true); }
  else if (b.id === "back") { if (scrolls.size) history.back(); else { fresh = true; location.hash = url({ tour: "touren", ausflug: "ausfluege", viertel: "viertel" }[route.page] || "sehen"); } }
  else if (d.jump) $(d.jump).scrollIntoView();
  else if (d.more) {
    const k = d.more, was = open_.has(k);
    if (was) open_.delete(k); else open_.add(k);
    places();
    if (was) $("g-" + k).scrollIntoView(); else $("more-" + k).focus({ preventScroll: true });
  } else if (d.c) {
    const left = $("chips").scrollLeft;
    cat = d.c; places();
    $("chips").scrollLeft = left;
    $("chip-" + cat).focus({ preventScroll: true });
  } else if (d.pic) { // weitere Bilder eines Ortes
    const src = b.querySelector("img").getAttribute("src");
    if (!src) return; // Album lädt noch
    const g = document.querySelector(".gbig img"); g.removeAttribute("srcset"); g.style.objectPosition = ""; g.src = src;
    for (const x of document.querySelectorAll("[data-pic]")) x.setAttribute("aria-pressed", x === b);
  } else if (d.km) { km_ = { ...km_, mode: +d.km, sel: null }; mapView(); }
  else if (d.kc) {
    if (km_.mode) km_.tour = d.kc; else km_.cat = d.kc;
    km_.sel = null; mapView();
    $("kc-" + d.kc).focus({ preventScroll: true });
  } else if (d.k) { pick(d.k); Karte.fly(d.k, trip(d.k) ? 9.5 : 16); }
  else if (b.id === "kx") pick(null);
});
document.addEventListener("submit", e => { if (e.target.id === "find") { e.preventDefault(); query = $("findq").value; cat = "alle"; sort = 0; scrolls.delete(url("sehen")); location.hash = url("sehen").slice(1); } });
document.addEventListener("input", e => { if (e.target.id === "q") { query = e.target.value; places(); } });
document.addEventListener("change", e => {
  if (e.target.id === "sort") {
    sort = +e.target.value; places();
    if (sort === 5) { toast(T("locating")); locate().then(() => { toast(Math.min(...C().places.map(p => distance(p[0]))) > 30 ? T("farAway").replace("{}", t(C().name)) : T("located")); if (route.page === "sehen") places(); }, () => { toast(T("noPlace")); sort = 0; if ($("sort")) { $("sort").value = "0"; places(); } }); }
  }
  if (e.target.id === "lang") { lang = e.target.value; save("reise-sprache", lang); page(true); }
});

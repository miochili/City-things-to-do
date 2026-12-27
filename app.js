{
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
let city = [location.hash.slice(1), load("reise-stadt")].find(c => c in CITIES) || "neapel";
let cat = "alle", query = "", sort = 0;
let open_ = new Set(); // aufgeklappte Gegenden
const picked = {};
for (const c in CITIES) {
  try { picked[c] = JSON.parse(load("reise-merkliste-" + c)) || []; } catch { picked[c] = []; }
  picked[c] = picked[c].filter(k => CITIES[c].places.some(p => p[0] === k));
}

const C = () => CITIES[city];
const t = a => Array.isArray(a) ? a[LANGS.indexOf(lang)] : a;
const T = k => t(TEXT[k]);
const num = s => lang === "en" ? String(s).replace(/,/g, ".") : String(s).replace(".", ",");
// Einträge ohne Foto bekommen eine ruhige Farbfläche mit Symbol
const pic = (k, alt) => NOPHOTO.includes(k) ? `<span class="nopic"${alt ? ` role="img" aria-label="${esc(alt)}"` : ""}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg></span>` : `<img src="bilder/${k}.jpg" alt="${esc(alt)}" loading="lazy" decoding="async">`;
const price = p => p === null ? "" : p === 0 ? T("free") : p === "var" ? T("varies") : T("about").replace("{}", num(p === 1.5 ? "1.50" : p));
const dur = h => T("hours").replace("{}", num(h));
const maps = p => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(p[2] + ", " + p[3] + ", " + C().map);
const has = (p, c) => c === "alle" || (c === "gratis" ? p[8] === 0 : p[1].split(" ").includes(c));
const plain = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, "");
const isPicked = k => picked[city].includes(k);
const flag = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3h12v18l-6-4.5L6 21z"/></svg>';
const pickBtn = (k, n, id) => `<button class="pick" id="${id}-${k}" data-pick="${k}" aria-pressed="${isPicked(k)}" aria-label="${T(isPicked(k) ? "added" : "add")}: ${esc(n)}">${flag}${T(isPicked(k) ? "added" : "add")}</button>`;

function places() {
  const P = C().places;
  $("chips").setAttribute("aria-label", T("filter"));
  $("chips").innerHTML = CATS.map(([k, n]) => [k, n, P.filter(p => has(p, k)).length]).filter(x => x[2])
    .map(([k, n, z]) => `<button id="chip-${k}" data-c="${k}" aria-pressed="${k === cat}">${t(n)}<small>${z}</small></button>`).join("");
  const q = plain(query.trim());
  const card = p => `<article class="card"><button class="open" data-open="${p[0]}" aria-label="${T("details")}: ${esc(p[2])}"><figure>${pic(p[0], p[2])}</figure></button><div class="body"><h3><button class="open" data-open="${p[0]}">${esc(p[2])}</button></h3><p>${esc(t(p[10]))}</p><div class="meta"><span>${dur(p[7])}</span><span>${price(p[8])}</span>${pickBtn(p[0], p[2], "pick")}</div></div></article>`;
  const list = P.filter(p => has(p, cat) && (!q || plain([p[2], p[3], p[4] ? t(p[4]) : "", t(p[10])].join(" ")).includes(q)));
  const hours = p => parseFloat(p[7].replace(",", ".")), cost = p => p[8] === null || p[8] === "var" ? 999 : p[8];
  const order = C().top.concat(C().regions.flatMap(r => r[3].split(" ")));
  if (sort) list.sort([null, (a, b) => order.indexOf(a[0]) - order.indexOf(b[0]), (a, b) => a[2].localeCompare(b[2], lang), (a, b) => cost(a) - cost(b), (a, b) => hours(a) - hours(b)][sort]);
  if (cat !== "alle" || q || sort) { // Filter, Suche oder Sortierung: eine einfache Liste
    $("places").innerHTML = list.length ? `<div class="cards">${list.map(card).join("")}</div>` : `<p class="none">${T("none")}</p>`;
    return;
  }
  $("places").innerHTML = `<div class="jump">${C().regions.map(([k, n, , ks]) => `<a href="#g-${k}">${t(n)} <small>${ks.split(" ").length}</small></a>`).join("")}</div>` + C().regions.map(([k, n, x, ks]) => {
    const L = ks.split(" ").map(id => P.find(p => p[0] === id)).sort((a, b) => NOPHOTO.includes(a[0]) - NOPHOTO.includes(b[0])), full = open_.has(k);
    return `<section class="region" id="g-${k}"><div class="rhead"><h3>${t(n)}</h3><p>${t(x)}</p></div><div class="cards">${(full ? L : L.slice(0, FIRST)).map(card).join("")}</div>${L.length > FIRST ? `<button class="more" id="more-${k}" data-more="${k}">${full ? T("less") : T("all").replace("{}", L.length)}</button>` : ""}</section>`;
  }).join("");
}
$("places").addEventListener("click", e => {
  const k = e.target.dataset.more;
  if (!k) return;
  const was = open_.has(k);
  if (was) open_.delete(k); else open_.add(k);
  places();
  if (was) $("g-" + k).scrollIntoView(); else $("more-" + k).focus({ preventScroll: true });
});

// Detailansicht
$("detail").addEventListener("click", e => { // weitere Bilder eines Ortes
  const b = e.target.closest("[data-pic]");
  if (!b) return;
  $("detail").querySelector(".dpic img").src = `bilder/${b.dataset.pic}.jpg`;
  $("detail").querySelectorAll("[data-pic]").forEach(x => x.setAttribute("aria-pressed", x === b));
});
let shown = null;
function detail(k) {
  const p = C().places.find(x => x[0] === k);
  if (!p) return;
  shown = k;
  const n = PHOTOS[k] || 1;
  const open = [p[5] === "immer" ? T("always") : p[5] ? t(p[5]) : p[6] ? "" : T("see"), p[6] ? T("closed").replace("{}", DAYS[LANGS.indexOf(lang)][p[6] - 1]) : ""].filter(Boolean).join(", ");
  const rows = [["address", p[3]], ["stop", p[4] ? t(p[4]) : ""], ["open", open[0].toUpperCase() + open.slice(1)], ["time", dur(p[7])], ["price", price(p[8])]];
  $("detail").innerHTML = `<div class="dpic">${pic(k, p[2])}<button class="x" id="dclose" aria-label="${T("close")}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${SYMBOL.includes(k) ? `<small class="sym">${T("symbol")}</small>` : ""}</div>
  ${n > 1 ? `<div class="thumbs" role="group" aria-label="${T("hGallery")}">${[...Array(n)].map((_, i) => { const f = i ? k + "-" + (i + 1) : k; return `<button data-pic="${f}" aria-pressed="${!i}" aria-label="${T("photo")} ${i + 1}">${pic(f, "")}</button>`; }).join("")}</div>` : ""}<div class="dtext"><h2 id="dname">${esc(p[2])}</h2><p>${esc(t(p[10]))}</p>
  <dl>${rows.filter(r => r[1]).map(([a, b]) => `<div><dt>${T(a)}</dt><dd>${esc(b)}</dd></div>`).join("")}</dl>
  <div class="tipbox"><b>${T("tip")}</b><p>${esc(t(p[11]))}</p></div>
  <div class="dact">${pickBtn(k, p[2], "dpick")}<a class="btn" href="${routeUrl([k])}" target="_blank" rel="noopener">${T("goThere")}</a><a class="btn line" href="${maps(p)}" target="_blank" rel="noopener">${T("map")}</a>${p[9] ? `<a class="btn line" href="${p[9]}" target="_blank" rel="noopener">${T("site")}</a>` : ""}</div>
  <h3>${T("near")}</h3><div class="near">${C().places.filter(x => x[0] !== k).sort((a, b) => km(k, a[0]) - km(k, b[0])).slice(0, 3).map(x => `<button data-open="${x[0]}">${pic(x[0], "")}<b>${esc(x[2])}</b><span>${T("walk").replace("{}", mins(km(k, x[0])))}</span></button>`).join("")}</div></div>`;
  if (!$("detail").open) $("detail").showModal();
  $("detail").scrollTop = 0;
}
$("detail").addEventListener("click", e => {
  if (e.target === $("detail") || e.target.closest("#dclose")) $("detail").close();
});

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
  for (const first of L) {
    const rest = L.filter(k => k !== first), way = [first];
    while (rest.length) way.push(rest.splice(rest.reduce((m, k, i) => km(way.at(-1), k) < km(way.at(-1), rest[m]) ? i : m, 0), 1)[0]);
    for (let again = true; again;) {
      again = false;
      for (let i = 0; i < way.length; i++) for (let n = i + 1; n < way.length; n++) {
        const w = [...way.slice(0, i), ...way.slice(i, n + 1).reverse(), ...way.slice(n + 1)];
        if (length(w) < length(way) - 1e-9) { way.splice(0, way.length, ...w); again = true; }
      }
    }
    if (length(way) < length(best) - 1e-9) best = way;
  }
  return best;
}
// Ohne Startpunkt nimmt Google Maps automatisch den eigenen Standort
const stop = k => { const p = C().places.find(x => x[0] === k); return encodeURIComponent(p[2] + ", " + p[3] + ", " + C().map); };
const routeUrl = L => L.length ? "https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=" + stop(L.at(-1)) + (L.length > 1 ? "&waypoints=" + L.slice(0, -1).map(stop).join("%7C") : "") : "#";

// Zufallsfinder
let rand = { cat: "alle", reg: "", n: 3, list: [] };
function roll() {
  const reg = C().regions.find(r => r[0] === rand.reg);
  const pool = C().places.filter(p => has(p, rand.cat) && (!reg || reg[3].split(" ").includes(p[0]))).map(p => p[0]);
  const any = L => L[Math.floor(Math.random() * L.length)];
  const around = k => Math.min(rand.n, pool.filter(x => km(k, x) < 1.9).length), most = Math.max(0, ...pool.map(around));
  const good = pool.filter(k => around(k) === most), fresh = good.filter(k => !rand.list.includes(k)), start = any(fresh.length ? fresh : good);
  const got = start ? [start] : [];
  while (got.length < rand.n) { // zufällig aus den nächsten Nachbarn, höchstens rund 25 Minuten vom Start
    const near = pool.filter(k => !got.includes(k) && km(start, k) < 1.9).sort((a, b) => km(start, a) - km(start, b)).slice(0, 9);
    if (!near.length) break;
    got.push(any(near));
  }
  rand.list = bestOrder(got);
  randomView();
}
function randomView() {
  $("rcat").innerHTML = CATS.filter(([k]) => C().places.some(p => has(p, k))).map(([k, n]) => `<option value="${k}">${k === "alle" ? T("rAll") : t(n)}</option>`).join("");
  $("rcat").value = rand.cat;
  $("rreg").innerHTML = `<option value="">${T("rAny")}</option>` + C().regions.map(r => `<option value="${r[0]}">${t(r[1])}</option>`).join("");
  $("rreg").value = rand.reg;
  $("rnum").setAttribute("aria-label", T("rNum"));
  $("rnum").innerHTML = [1, 3, 5].map(n => `<button id="rn-${n}" data-rn="${n}" aria-pressed="${n === rand.n}">${n === 1 ? T("rOne") : T("rMany").replace("{}", n)}</button>`).join("");
  $("rres").innerHTML = result(rand.list, rand.n);
}
// Ergebnis von Quiz und Zufall: Orte in Wegreihenfolge mit Gehzeiten und Route
function result(L, n, match) {
  if (!L.length) return `<p class="none">${T("rNone")}</p>`;
  const way = length(L);
  return `<ol class="n${L.length < 3 ? 3 : L.length}">${L.map((k, i) => {
    const p = C().places.find(x => x[0] === k), r = C().regions.find(x => x[3].split(" ").includes(k));
    return `<li>${i ? `<span class="leg">${T("walk").replace("{}", mins(km(L[i - 1], k)))}</span>` : ""}<button class="rcard" data-open="${k}">${pic(k, "")}<span>${match ? `<i>${T("qMatch").replace("{}", match[k])}</i>` : ""}<b>${esc(p[2])}</b><small>${[t(r[1]), dur(p[7]), price(p[8])].filter(Boolean).join(", ")}</small><em>${esc(t(p[10]))}</em></span></button></li>`;
  }).join("")}</ol>
  <div class="rfoot"><p>${L.length > 1 ? T("total").replace("{}", num(way.toFixed(1))).replace("{}", mins(way)) : ""}${L.length < n ? " " + T("rFew") : ""}</p>${match ? `<button class="btn line" id="qagain">${T("qAgain")}</button>` : ""}<button class="btn line" data-saveall="${L.join(" ")}">${T("rSave")}</button><a class="btn" href="${routeUrl(L)}" target="_blank" rel="noopener">${T(L.length > 1 ? "rMap" : "goThere")}</a></div>`;
}

// Quiz
let quiz = { mode: 0, ans: [], list: null, match: null };
function quizScore(p) { // Prozent, wie gut ein Ort zu den Antworten passt
  const [topic, fame, who, budget, time] = quiz.ans, tag = x => p[1].split(" ").includes(x), some = (...x) => x.some(tag);
  if (budget === "0" && p[8] !== 0 || budget === "12" && (p[8] > 12 || p[8] === "var")) return 0;
  const order = C().top.concat(C().regions.map(r => r[3].split(" ").slice(0, 4)).flat()), known = order.includes(p[0]) && !tag("geheim");
  const a = { alt: some("kirche", "burg", "unter"), kunst: some("kunst", "gaudi"), blick: some("blick", "natur"), leben: some("platz", "lokal") }[topic];
  const b = { top: C().top.includes(p[0]) ? 1 : known ? .8 : tag("geheim") ? 0 : .4, geheim: tag("geheim") ? 1 : 0, mix: .8 }[fame];
  const c = { familie: tag("familie") ? 1 : some("unter", "natur") ? .7 : some("lokal", "blick") ? .5 : .1, paar: some("blick", "natur") ? 1 : tag("geheim") ? .8 : .4, freunde: some("lokal", "platz") ? 1 : some("unter", "blick") ? .8 : .4, allein: some("kunst", "kirche") ? 1 : tag("geheim") ? .9 : .5 }[who];
  return Math.round(100 * (.45 * (a ? 1 : .1) + .3 * b + .25 * c));
}
function quizResult() {
  const max = +quiz.ans[4], hours = p => { const x = p[7].split("–").map(v => parseFloat(v.replace(",", "."))); return (x[0] + x.at(-1)) / 2; };
  const all = C().places.map(p => ({ k: p[0], s: quizScore(p), h: hours(p) })).filter(x => x.s >= 35).sort((a, b) => b.s - a.s);
  let best = { sum: 0, L: [] };
  for (const start of all.slice(0, 30)) { // vom besten Startpunkt aus füllen, bis die Zeit verbraucht ist
    let left = max - start.h, sum = start.s, L = [start.k];
    if (left < -.5) continue;
    for (const x of all.filter(x => x !== start && km(start.k, x.k) < 1.7)) if (L.length < 6 && x.h + .2 <= left) { L.push(x.k); left -= x.h + .2; sum += x.s; }
    const value = sum / L.length + 4 * L.length;
    if (value > best.sum) best = { sum: value, L };
  }
  quiz.list = bestOrder(best.L);
  quiz.match = Object.fromEntries(all.map(x => [x.k, x.s]));
}
function quizView() {
  $("mode").innerHTML = TEXT.modes.map((m, i) => `<button id="mode-${i}" data-mode="${i}" aria-pressed="${i === quiz.mode}">${t(m)}</button>`).join("");
  $("quizbox").hidden = quiz.mode !== 0;
  $("randombox").hidden = quiz.mode !== 1;
  const i = quiz.ans.length;
  if (quiz.list) { $("quizbox").innerHTML = `<div class="rres"><h3 id="qtitle" tabindex="-1">${T("qResult")}</h3>${result(quiz.list, 0, quiz.match)}</div>`; return; }
  const [q, A] = QUIZ[i];
  $("quizbox").innerHTML = `<div class="qbox"><div class="qtop"><span>${T("qStep").replace("{}", i + 1).replace("{}", QUIZ.length)}</span>${i ? `<button id="qback">${T("qBack")}</button>` : ""}</div><progress max="${QUIZ.length}" value="${i + 1}" aria-hidden="true"></progress><h3 id="qtitle" tabindex="-1">${t(q)}</h3><div class="qans">${A.map(([k, a, x]) => `<button data-ans="${k}"><b>${t(a)}</b><span>${t(x)}</span></button>`).join("")}</div></div>`;
}
$("mode").addEventListener("click", e => { if (e.target.dataset.mode) { quiz.mode = +e.target.dataset.mode; quizView(); $("mode-" + quiz.mode).focus(); } });
$("quizbox").addEventListener("click", e => {
  const a = e.target.closest("[data-ans]");
  if (a) { quiz.ans.push(a.dataset.ans); if (quiz.ans.length === QUIZ.length) quizResult(); }
  else if (e.target.id === "qback") quiz.ans.pop();
  else if (e.target.id === "qagain") quiz = { mode: 0, ans: [], list: null, match: null };
  else return;
  quizView();
  $("qtitle").focus({ preventScroll: true });
  if ($("qtitle").getBoundingClientRect().top < 70) $("quiz").scrollIntoView();
});
document.addEventListener("click", e => { const b = e.target.closest("[data-saveall]"); if (b) setPicked([...new Set([...picked[city], ...b.dataset.saveall.split(" ")])].slice(-10)); });
$("rgo").addEventListener("click", roll);
$("rcat").addEventListener("change", e => { rand.cat = e.target.value; roll(); });
$("rreg").addEventListener("change", e => { rand.reg = e.target.value; roll(); });
$("rnum").addEventListener("click", e => { if (!e.target.dataset.rn) return; rand.n = +e.target.dataset.rn; roll(); $("rn-" + rand.n).focus(); });
$("sort").addEventListener("change", e => { sort = +e.target.value; places(); });

// Merkliste: höchstens 10 Orte, weil Google Maps nicht mehr Stopps annimmt
function pickbar() {
  const L = picked[city];
  $("picked").hidden = !L.length;
  $("pickedtext").textContent = L.length === 1 ? T("one") : T("many").replace("{}", L.length);
  $("pickedroute").href = routeUrl(bestOrder(L));
}
function setPicked(list) {
  picked[city] = list;
  save("reise-merkliste-" + city, JSON.stringify(list));
  places();
  pickbar();
}
document.addEventListener("click", e => {
  const b = e.target.closest("[data-pick]"), o = e.target.closest("[data-open]") || !b && e.target.closest(".card")?.querySelector("[data-open]");
  if (o) detail(o.dataset.open);
  if (!b) return;
  const k = b.dataset.pick, id = b.id;
  setPicked(isPicked(k) ? picked[city].filter(x => x !== k) : [...picked[city], k].slice(-10));
  if (id.startsWith("dpick")) detail(k);
  $(id)?.focus({ preventScroll: true });
});
$("pickedclear").addEventListener("click", () => setPicked([]));

function render() {
  const c = C();
  document.documentElement.lang = lang;
  document.title = t(c.title);
  for (const e of document.querySelectorAll("[data-t]")) e.textContent = T(e.dataset.t);
  for (const e of document.querySelectorAll("[data-n]")) e.textContent = t(c[e.dataset.n]);
  $("lang").value = lang;
  $("lang").setAttribute("aria-label", T("language"));
  $("cities").setAttribute("aria-label", T("city"));
  for (const b of $("cities").children) { b.textContent = t(CITIES[b.dataset.c].name); b.setAttribute("aria-pressed", b.dataset.c === city); }
  const h = city === "neapel" ? "hero" : "b-hero";
  $("heroS").srcset = `bilder/${h}-klein.jpg`;
  $("heroL").src = `bilder/${h}.jpg`;
  $("heroL").alt = t(c.heroAlt);
  $("nav").innerHTML = NAV.map(([k, n]) => `<a href="#${k}">${t(n)}</a>`).join("");
  $("tabbar").innerHTML = NAV.filter(n => n[0] !== "tipps").map(([k, n, i]) => `<a href="#${k}"><svg viewBox="0 0 24 24" aria-hidden="true">${i}</svg>${t(n)}</a>`).join("");
  $("facts").innerHTML = c.facts.map(([a, b]) => `<div><b>${t(a)}</b><span>${t(b)}</span></div>`).join("");
  $("q").placeholder = T("search");
  $("q").setAttribute("aria-label", T("search"));
  $("top8").innerHTML = c.top.map(k => c.places.find(p => p[0] === k)).map(p => `<button class="big" data-open="${p[0]}">${pic(p[0], "")}<span><b>${esc(p[2])}</b>${[dur(p[7]), price(p[8])].filter(Boolean).join(", ")}</span></button>`).join("");
  $("sort").innerHTML = TEXT.sorts.map((s, i) => `<option value="${i}">${t(s)}</option>`).join("");
  $("sort").value = sort;
  quizView();
  if (rand.list.every(k => c.places.some(p => p[0] === k)) && rand.list.length) randomView(); else roll();
  places();
  $("food").innerHTML = c.food.map(([k, n, x, w]) => `<article><figure>${pic(k, t(n))}</figure><h3>${t(n)}</h3><p>${t(x)}</p><p>${esc(w)}</p></article>`).join("");
  $("areas").innerHTML = c.areas.map(([k, n, x]) => `<article class="area">${pic(k, "")}<div><h3>${n}</h3><p>${t(x)}</p></div></article>`).join("");
  $("trips").innerHTML = c.trips.map(([k, n, g, x]) => `<article class="trip"><figure>${pic(k, t(n))}</figure><div><h3>${t(n)}</h3><p class="go">${t(g)}</p><p>${t(x)}</p></div></article>`).join("");
  $("days").innerHTML = c.plan.map(([d, l]) => `<article class="day"><h3>${t(d)}</h3><ol>${l.map(([h, a, b]) => `<li><time>${h}</time><div><b>${t(a)}</b><span>${t(b)}</span></div></li>`).join("")}</ol></article>`).join("");
  $("tips").innerHTML = c.tips.map(([a, b]) => `<div><h3>${t(a)}</h3><p>${t(b)}</p></div>`).join("");
  const mon = new Intl.DateTimeFormat(lang, { month: "narrow" });
  $("climate").innerHTML = c.temps.map((d, m) => `<div class="${c.best.includes(m) ? "best" : ""}"><b>${d}</b><i style="--h:${d / 30 * 100}%"></i><span>${mon.format(new Date(2026, m, 15))}</span></div>`).join("");
  $("words").innerHTML = c.words.map(([a, b]) => `<div><dt lang="${c.wordLang}">${a}</dt><dd>${t(b)}</dd></div>`).join("");
  $("links").innerHTML = c.links.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${n}</a>`).join("");
  pickbar();
  mark();
}

function setCity(c) {
  if (c === city) return;
  city = c;
  cat = "alle"; query = ""; open_ = new Set(); rand = { cat: "alle", reg: "", n: rand.n, list: [] }; quiz = { mode: quiz.mode, ans: [], list: null, match: null }; $("q").value = "";
  save("reise-stadt", c);
  render();
}
$("cities").addEventListener("click", e => {
  const c = e.target.dataset.c;
  if (!c) return;
  setCity(c);
  history.replaceState(null, "", "#" + c);
  scrollTo({ top: 0, behavior: "instant" });
});
addEventListener("hashchange", () => {
  const c = location.hash.slice(1);
  if (c in CITIES) { setCity(c); scrollTo(0, 0); }
});
$("lang").addEventListener("change", e => { lang = e.target.value; save("reise-sprache", lang); render(); });
$("chips").addEventListener("click", e => {
  const b = e.target.closest("button");
  if (!b) return;
  const left = $("chips").scrollLeft;
  cat = b.dataset.c;
  places();
  $("chips").scrollLeft = left;
  $("chip-" + cat).focus({ preventScroll: true });
});
$("q").addEventListener("input", e => { query = e.target.value; places(); });

// Aktuellen Abschnitt in der Navigation markieren
let current = "";
function mark() {
  for (const a of document.querySelectorAll("#nav a,#tabbar a")) {
    if (a.hash === "#" + current) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
  }
}
const spy = new IntersectionObserver(es => {
  for (const e of es) if (e.isIntersecting) { current = e.target.id; mark(); }
}, { rootMargin: "-45% 0px -50%" });
for (const s of document.querySelectorAll("main section[id]")) spy.observe(s);

$("credits").innerHTML = CREDITS.map(c => `<li><a href="${esc(c.url)}" target="_blank" rel="noopener">${esc(c.title)}</a>, ${esc(c.author)}, ${esc(c.license)}</li>`).join("");
$("creditbox").hidden = !CREDITS.length;

const start = d => {
  if (d?.city in CITIES) { city = d.city; cat = d.cat; query = $("q").value = d.query; open_ = new Set(d.open); sort = d.sort || 0; if (d.rand) rand = d.rand; if (d.quiz) quiz = d.quiz; }
  render();
};
window.claude?.hot?.snapshot(() => ({ city, cat, query, open: [...open_], sort, rand, quiz }));
if (window.claude?.hot?.ready) window.claude.hot.ready(start); else start();
}

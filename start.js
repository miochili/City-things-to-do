// Unterkunft oder Startpunkt, Anreise zu jedem Ort und der persönliche Plan (Seite „plan“).
// Die Listen der Unterkünfte und Straßen liegen in start/, die Eingabe verlässt das Gerät nie.
const BASIS = { // Start, solange nichts eingetragen ist
  neapel: { n: ["Hauptbahnhof (Napoli Centrale)","Central station (Napoli Centrale)","Estación central (Napoli Centrale)"], p: [40.8527, 14.2725] },
  barcelona: { n: ["Plaça de Catalunya","Plaça de Catalunya","Plaça de Catalunya"], p: [41.3870, 2.1701] }
};
const SCHNELL = { // Knöpfe unter der Eingabe
  neapel: [BASIS.neapel, { n: ["Hafen (Molo Beverello)","Port (Molo Beverello)","Puerto (Molo Beverello)"], p: [40.8379, 14.2556] }, { n: ["Altstadt (Piazza Dante)","Old town (Piazza Dante)","Centro histórico (Piazza Dante)"], p: [40.8491, 14.2500] }, { n: ["Vomero (Piazza Vanvitelli)","Vomero (Piazza Vanvitelli)","Vomero (Piazza Vanvitelli)"], p: [40.8440, 14.2314] }, { n: ["Chiaia (Piazza Amedeo)","Chiaia (Piazza Amedeo)","Chiaia (Piazza Amedeo)"], p: [40.8372, 14.2344] }],
  barcelona: [BASIS.barcelona, { n: ["Bahnhof Sants","Sants station","Estación de Sants"], p: [41.3790, 2.1400] }, { n: ["Barri Gòtic (Jaume I)","Barri Gòtic (Jaume I)","Barri Gòtic (Jaume I)"], p: [41.3839, 2.1785] }, { n: ["Gràcia (Fontana)","Gràcia (Fontana)","Gràcia (Fontana)"], p: [41.4024, 2.1524] }, { n: ["Barceloneta","Barceloneta","Barceloneta"], p: [41.3818, 2.1853] }]
};
const hotels = {};
for (const c in CITIES) { try { const h = JSON.parse(load("reise-start-" + c)); hotels[c] = h?.n && h.p?.length === 2 && h.p.every(Number.isFinite) ? h : null; } catch { hotels[c] = null; } }
const hotel = () => hotels[city];
const base = () => hotel() || BASIS[city];
function setBase() { GEO.start = base().p; } // damit km() und die Karte den Startpunkt kennen
function setHotel(h) { hotels[city] = h; save("reise-start-" + city, JSON.stringify(h)); setBase(); }
const baseName = () => t(base().n);
const meters = (p, q) => { const r = Math.PI / 180; return 1300 * 6371 * Math.hypot((p[0] - q[0]) * r, (p[1] - q[1]) * r * Math.cos(p[0] * r)); };
const foot = (p, q) => meters(p, q) / 75; // Minuten zu Fuß, 4,5 km/h

// ---------- schnellster Weg zu Fuß oder mit der Bahn ----------
const nets = {};
function net() {
  if (nets[city]) return nets[city];
  const B = BAHN[city], N = [], at = {};
  B.l.forEach((l, i) => served(city, l).forEach((s, j) => { (at[s] ??= []).push(N.length); N.push({ s, l: i, j, p: B.s[s], e: [] }); }));
  N.forEach((a, i) => N.forEach((b, k) => {
    if (i === k) return;
    if (a.l === b.l) { if (Math.abs(a.j - b.j) === 1) a.e.push([k, B.l[a.l][3], 0]); }
    else { const w = a.s === b.s ? 3 : foot(a.p, b.p) + 1; if (w <= 8) a.e.push([k, w + B.l[b.l][2], 1]); }
  }));
  return nets[city] = { N, B };
}
function way(from, to, k) { // { min, walk } oder { min, legs: [{ line, col, from, to, stops }], first, last }
  const direct = foot(from, to), { N, B } = net(), D = N.map(() => 1e9), prev = N.map(() => -1), todo = new Set();
  N.forEach((n, i) => { const w = foot(from, n.p); if (w <= 25) { D[i] = w + B.l[n.l][2]; todo.add(i); } });
  while (todo.size) {
    let i = -1;
    for (const x of todo) if (i < 0 || D[x] < D[i]) i = x;
    todo.delete(i);
    for (const [k, w] of N[i].e) if (D[i] + w < D[k] - 1e-9) { D[k] = D[i] + w; prev[k] = i; todo.add(k); }
  }
  // die beim Ort genannte Haltestelle bekommt Vorrang: Berge und Treppen kennt die Rechnung nicht
  const own = place(k)?.[4] ? t(place(k)[4]) : "", name = own.replace(/ \(.*/, "");
  let best = -1, min = 1e9, score = 1e9;
  N.forEach((n, i) => { const x = D[i] + ride(foot(n.p, to)), y = x - (own && (own.includes(n.s) || n.s.includes(name)) ? 22 : 0); if (y < score) { score = y; min = x; best = i; } });
  if (direct <= 18 || direct <= min + 4) return { min: direct, walk: true };
  if (best < 0 || ride(direct) + 10 < score) return { min: ride(direct), bus: true, legs: [] };
  const path = [];
  for (let i = best; i >= 0; i = prev[i]) path.unshift(N[i]);
  const legs = [];
  for (const n of path) { const g = legs.at(-1); if (g && g.l === n.l) { g.to = n.s; g.stops++; } else legs.push({ l: n.l, line: B.l[n.l][0], col: B.l[n.l][1], from: n.s, to: n.s, stops: 0 }); }
  const L = legs.filter(g => g.stops);
  if (!L.length) return direct <= 25 ? { min: direct, walk: true } : { min: ride(direct), bus: true, legs: [] };
  return { min, legs: L, first: foot(from, B.s[L[0].from]), last: foot(B.s[L.at(-1).to], to) };
}
const ride = m => m <= 25 ? m : 15 + m / 4; // längere Stücke mit Bus oder Taxi: warten, dann etwa 18 km/h
const five = m => m < 12 ? Math.max(1, Math.round(m)) : Math.round(m / 5) * 5;
const pill = g => `<b class="lpill" style="--c:${g.col}">${esc(g.line)}</b>`;
const baseUrl = (dest, mode) => `https://www.google.com/maps/dir/?api=1&travelmode=${mode}&origin=${base().p.join(",")}&destination=${dest}`;
function wayText(k) { // eine Zeile für Listen
  const w = way(base().p, GEO[k], k);
  return w.walk ? T("walk").replace("{}", five(w.min)) : `${T("ca").replace("{}", five(w.min))} ${T("withX").replace("{}", [...w.legs.map(g => g.line), ...(w.bus || w.last > 25 ? [T("wBus")] : [])].join(" + "))}`;
}
function wayHtml(k, dest) { // Abschnitt „So kommst du hin“ auf jeder Ortsseite
  const w = way(base().p, GEO[k], k), far = w.bus || w.last > 25, bus = m => li(svg(BUS), `<b>${T("wBus")}</b> ${T("ca").replace("{}", five(m))}`), li = (a, b) => `<li><span>${a}</span><div>${b}</div></li>`, W = m => T("wWalk").replace("{}", five(m));
  const steps = w.walk ? li(svg(WALK), `<b>${W(w.min)}</b>`) : w.bus ? bus(w.min) : [
    w.first >= .7 ? li(svg(WALK), `<b>${W(w.first)}</b> ${T("wTo").replace("{}", esc(w.legs[0].from))}`) : "",
    ...w.legs.map((g, i) => li(pill(g), `<b>${T("wRide").replace("{}", esc(g.from)).replace("{}", esc(g.to))}</b> ${g.stops === 1 ? T("wStop") : T("wStops").replace("{}", g.stops)}`)),
    w.last > 25 ? bus(ride(w.last)) : w.last >= .7 ? li(svg(WALK), `<b>${W(w.last)}</b> ${T("wGoal")}`) : ""].join("");
  return `<section class="osec hin"><h2>${T("hWay")}</h2><p class="from">${T("wFrom")} <b>${esc(baseName())}</b>${hotel() ? "" : ` <a href="${url("plan")}">${T("wSet")}</a>`}</p>
  <p class="total">${T("wTotal").replace("{}", five(w.min))}</p><ol class="way">${steps}</ol>${far ? `<p class="note">${T("wFar")}</p>` : ""}
  <div class="dact">${ext(baseUrl(dest, "transit"), T("wTransit"), "btn")}${ext(baseUrl(dest, "walking"), T("wFoot"))}</div><p class="note">${T("wNote")}</p></section>`;
}
const BUS = '<rect x="4" y="4" width="16" height="14" rx="2.500"/><path d="M4 12h16M7 18v2M17 18v2M8 15h.01M16 15h.01"/>';
const WALK = '<circle cx="13" cy="4" r="1.800"/><path d="M12.500 8.500 10 14l3 3v5M10 14l-2 7M12.500 8.500 16 12h3M12.500 8.500 8.500 10 7.500 13"/>';

const CUTLERY = '<path d="M7 3v18M4 3v5a3 3 0 0 0 6 0V3M17 21V3c-2.500 1-4 4-4 8h4"/>';

// ---------- Eingabe ----------
const suchform = s => plain(s.replace(/[’'`´]/g, " ")).replace(/[^a-z0-9]+/g, " ").trim(); // „dell’Amore“ wird zu „dell amore“
let places_ = {}, hits = [];
const startList = () => places_[city] ??= fetch(`start/${city}.json`).then(r => { if (!r.ok) throw Error(r.status); return r.json(); })
  .then(d => [...d.h.map(x => ({ n: x[0], p: [x[1], x[2]], h: 1 })), ...d.s.map(x => ({ n: x[0], p: [x[1], x[2]] }))].map(x => ({ ...x, f: suchform(x.n) }))).catch(e => { delete places_[city]; throw e; });
const LEER = "hotel b bb bnb in neapel napoli naples barcelona".split(" "), KLEINWORT = "la il lo le l i de di da del dell della dei degli the and e y el via".split(" ");
function abstand(a, b) { // Tippfehler zwischen zwei Wörtern, vertauschte Nachbarn zählen einmal
  const D = [...Array(a.length + 1)].map((_, i) => [i]); for (let j = 1; j <= b.length; j++) D[0][j] = j;
  for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) {
    D[i][j] = Math.min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) D[i][j] = Math.min(D[i][j], D[i - 2][j - 2] + 1);
  }
  return D[a.length][b.length];
}
function aehnlich(w, v) { // 0 bis 1; das getippte Wort darf auch nur der Anfang sein
  const max = w.length < 4 ? 0 : w.length < 7 ? 1 : 2, d = Math.min(abstand(w, v), v.length > w.length ? abstand(w, v.slice(0, w.length)) + .3 : 9);
  return d <= max + .3 ? 1 - d / (w.length + 1) : 0;
}
function findStart(q, L) { // jedes Wort muss vorkommen; sonst ähnlich geschriebene Namen
  const words = suchform(q).replace(/ \d+[a-z]?$/, "").split(" ").filter(Boolean), W = words.filter(w => !LEER.includes(w)), all = W.length ? W : words;
  if (!all.length) return [];
  const own = SCHNELL[city].map(x => ({ n: t(x.n), p: x.p, f: suchform(x.n.join(" ")), own: x })), A = [...own, ...L];
  const score = x => all.reduce((s, w) => s + ((" " + x.f).includes(" " + w) ? 3 : 1), 0) + (x.f === all.join(" ") ? 5 : 0) + (x.f.startsWith(all[0]) ? 2 : 0) + (x.own ? 3 : 0) + (x.h ? .5 : 0) - x.f.length / 60;
  const top = X => X.sort((a, b) => b[0] - a[0]).slice(0, 8).map(x => x[1]), exakt = A.filter(x => all.every(w => x.f.includes(w)));
  if (exakt.length) return top(exakt.map(x => [score(x), x]));
  const K = all.filter(w => !KLEINWORT.includes(w) && w.length > 2), must = Math.ceil(K.length * .6);
  return top(A.map(x => { const V = x.f.split(" "), S = K.map(w => Math.max(0, ...V.map(v => aehnlich(w, v)))), n = S.filter(Boolean).length; return [n && n >= must ? S.reduce((a, b) => a + b, 0) - V.length / 40 + (!x.h === /^(via|vico|piazza|corso|carrer|calle|avinguda)$/.test(words[0]) ? .3 : 0) : 0, x]; }).filter(x => x[0] > 0));
}
async function suggest() {
  const q = $("hq")?.value.trim() || "", box = $("hlist");
  if (!box) return;
  if (q.length < 2) { box.innerHTML = ""; hits = []; return; }
  let L;
  try { L = await startList(); } catch { box.innerHTML = `<p class="note">${T("hNoList")}</p>`; return; }
  if ($("hq")?.value.trim() !== q) return; // inzwischen weitergetippt
  hits = findStart(q, L);
  box.innerHTML = hits.length ? hits.map((x, i) => `<button type="button" data-hit="${i}"><b>${esc(x.n)}</b><small>${T(x.h ? "hHotel" : x.own ? "hSpot" : "hStreet")}</small></button>`).join("") : `<p class="note">${T("hNone")}</p>`;
}

// ---------- persönlicher Plan ----------
const WISH = ["kirche", "kunst", "burg", "gaudi", "blick", "natur", "platz", "unter", "kata", "familie", "geheim", "gratis"];
let plan = { d: 2, pace: 1, wish: [], date: "", mix: 0, regen: [] }, planDay = 0;
const iso = d => `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
const asDate = s => new Date(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), 12);
const planHash = () => `#${city}-plan-${plan.d}-${plan.pace}-${plan.wish.join(".") || "alles"}-${plan.date}-${plan.mix}${plan.regen.length ? "-r" + plan.regen.map(i => i + 1).join("") : ""}`;
function readPlan(arg) {
  const [d, pace, wish, date, mix, regen] = arg.split("-");
  if (/^[1-7]$/.test(d)) plan = { d: +d, pace: /^[012]$/.test(pace) ? +pace : 1, wish: (wish || "").split(".").filter(w => WISH.includes(w)), date: /^\d{8}$/.test(date) && !isNaN(asDate(date)) ? date : iso(new Date()), mix: Math.min(99, +mix || 0), regen: /^r[1-7]+$/.test(regen) ? [...new Set(regen.slice(1))].map(i => i - 1).filter(i => i < +d) : [] };
  if (!plan.date) plan.date = iso(new Date());
}
const NASCHEN = "chaletciro carraturo mennella gambrinus mexico scaturchio professore intramoenia pintauro attanasio poppella gayodin cuori casainfante b-viader b-opera b-marsella b-dulcinea b-gelaaati b-delacrem b-sirvent b-escriba b-hofmann b-colmena".split(" "); // Cafés und Konditoreien, nicht als Mittagessen
const hoursOf = p => { const x = p[7].split("–").map(v => parseFloat(v.replace(",", "."))); return (x[0] + x.at(-1)) / 2; };
const special = p => p[1].split(" ").includes("abend") || Array.isArray(p[5]) && /einzelnen Tagen|bestimmten Abenden|einigen Tagen|Anmeldung|Terminen|Konzerten|Veranstaltungen|Nur von außen|^Je nach Saison|Meist Sa|Vorstellungen|Badesaison|warmen Zeit/.test(p[5][0]); // nur an einzelnen Tagen offen: nicht fest einplanen
function noise(k) { let h = plan.mix * 7919 + 17; for (const c of k) h = (h * 31 + c.charCodeAt(0)) % 100003; return plan.mix ? h / 100003 * 5 : 0; }
function makePlan() {
  const c = C(), lokal = c.regions.find(r => r[0] === "lokal")[3].split(" "), used = new Set(), days = [], beach = SUCHWORTE.orte.find(x => x[0].startsWith("strand"))[1].split(" "), budget = [4.5, 6.5, 8.5][plan.pace], most = [5, 8, 10][plan.pace];
  const inTours = {}; for (const q of c.touren) for (const k of q[3].split(" ")) inTours[k] = (inTours[k] || 0) + 1;
  const only = plan.wish.includes("gratis"), W = plan.wish.filter(w => w !== "gratis");
  const pool = c.places.filter(p => !lokal.includes(p[0]) && !special(p) && !NOPHOTO.includes(p[0]) && (!only || p[8] === 0));
  const worth = p => (c.top.includes(p[0]) ? 9 - c.top.indexOf(p[0]) * .5 : 0) + Math.min(3, inTours[p[0]] || 0) + (W.length ? (W.some(w => has(p, w)) ? 7 : -3) : 0) + (plan.wish.length === 0 && p[1].includes("geheim") ? -.5 : 0) + noise(p[0]);
  const tag = (i, regen) => { // regen: nur Orte mit Dach, dafür kürzere Wege
    const date = asDate(plan.date); date.setDate(date.getDate() + i);
    const wd = date.getDay() || 7, open = pool.filter(p => (!regen || DRINNEN.has(p[0])) && !used.has(p[0]) && !shut(p[0], date) && !ruht(p, date) && !(beach.includes(p[0]) && [0, 1, 2, 3, 10, 11].includes(date.getMonth()))); // Strände nur in der warmen Zeit
    // Tagesmitte: lohnendster Ort, weit entfernte Orte zählen etwas weniger
    const anchor = open.map(p => [worth(p) + (open.filter(x => x !== p && km(p[0], x[0]) < 1).map(worth).sort((a, b) => b - a).slice(0, 4).reduce((a, b) => a + b, 0)) * .2 - Math.min(6, km("start", p[0]) * .7), p]).sort((a, b) => b[0] - a[0])[0]?.[1];
    if (!anchor) return null;
    const L = [anchor[0]];
    let time = hoursOf(anchor);
    while (L.length < most) {
      const next = open.filter(p => !L.includes(p[0])).map(p => { const d = Math.min(...L.map(k => km(k, p[0]))); return [worth(p) - d * (regen ? 5 : 3.5), p, d]; }).filter(x => x[2] < (regen ? 1.2 : L.length < 4 ? 3 : 1.7) && time + hoursOf(x[1]) + x[2] / 4.5 <= budget).sort((a, b) => b[0] - a[0])[0];
      if (!next || next[0] < (L.length < 4 ? -8 : -2.5)) break;
      L.push(next[1][0]); time += hoursOf(next[1]) + next[2] / 4.5;
    }
    const S = fromStart(L);
    S.forEach(k => used.add(k));
    // Uhrzeiten: los um 9:30, Pause gegen 13 Uhr
    let now = 9.5 + Math.min(60, way(base().p, GEO[S[0]], S[0]).min) / 60, food = null;
    const rows = [];
    S.forEach((k, n) => {
      if (n) now += Math.max(1, mins(km(S[n - 1], k))) / 60;
      if (!food && now >= 12.4) { const near = n ? S[n - 1] : k; const f = lokal.filter(x => !used.has(x) && !NASCHEN.includes(x) && place(x)[6] !== wd).sort((a, b) => km(near, a) - km(near, b))[0]; food = { k: f && km(near, f) < 1.2 ? f : null, at: now }; if (food.k) used.add(food.k); rows.push({ food: 1, k: food.k, at: now }); now += 1; }
      rows.push({ k, at: now }); now += hoursOf(place(k));
    });
    return { date, S, rows, end: now };
  };
  for (let i = 0; i < plan.d; i++) { const x = tag(i); if (!x) break; days.push(x); }
  for (const i of plan.regen) if (days[i]) { // Regentage neu füllen, die anderen Tage bleiben, wie sie sind
    used.clear(); days.forEach((x, n) => n !== i && x.rows.forEach(r => r.k && used.add(r.k)));
    const x = tag(i, 1); if (x) days[i] = { ...x, regen: 1 };
  }
  return days;
}
// Reihenfolge: beim Startpunkt beginnen und möglichst nahe wieder ankommen
function fromStart(L) {
  if (L.length < 2) return L;
  const total = X => km("start", X[0]) * 1.1 + length(X) + km("start", X.at(-1)) * .8;
  let best = bestOrder(L);
  if (total([...best].reverse()) < total(best)) best = [...best].reverse();
  for (let again = true; again;) {
    again = false;
    for (let i = 0; i < best.length - 1; i++) for (let n = i + 1; n < best.length; n++) {
      const x = [...best.slice(0, i), ...best.slice(i, n + 1).reverse(), ...best.slice(n + 1)];
      if (total(x) < total(best) - 1e-9) { best = x; again = true; }
    }
  }
  return best;
}
const dayUrl = L => `https://www.google.com/maps/dir/?api=1&travelmode=walking&origin=${base().p.join(",")}&destination=${stop(L.at(-1))}${L.length > 1 ? "&waypoints=" + L.slice(0, -1).map(stop).join("%7C") : ""}`;
const clock = h => { const m = Math.round(h * 12) * 5; return `${String(Math.floor(m / 60) % 24).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`; };
const toursNear = () => C().touren.map(q => { const S = q[3].split(" "), a = foot(base().p, GEO[S[0]]), b = foot(base().p, GEO[S.at(-1)]); return { q, rev: b < a - 3 && !q[4].includes("fest"), m: Math.min(a, b) }; }).sort((a, b) => a.m - b.m);

let days_ = [];
PAGES.plan = arg => {
  readPlan(arg || "");
  days_ = makePlan(); planDay = Math.min(planDay, days_.length - 1);
  const h = hotel(), day = new Intl.DateTimeFormat(lang, { weekday: "short", day: "numeric", month: "short" }), D = days_[planDay], seg = (id, cur, L, label) => `<div class="field"><span id="l-${id}">${label}</span><div class="rnum" role="group" aria-labelledby="l-${id}">${L.map(([v, n]) => `<button data-pl="${id}:${v}" id="pl-${id}-${v}" aria-pressed="${v === cur}">${n}</button>`).join("")}</div></div>`;
  const near = h ? C().places.filter(p => !shut(p[0])).map(p => [foot(h.p, GEO[p[0]]), p]).sort((a, b) => a[0] - b[0]) : [], spots = near.filter(x => !x[1][1].includes("lokal")).slice(0, 4), eat = near.filter(x => x[1][1].includes("lokal")).slice(0, 2), tours = toursNear().slice(0, 3);
  const st = h && net().N.map(x => [foot(h.p, x.p), x.s]).sort((a, b) => a[0] - b[0])[0];
  return `<section class="band soft plan${h ? " mit" : ""}">${head(T(h ? "hYour" : "hPlan2"), T(h ? "pPlan3" : "pPlan2"))}
  ${h ? `<p class="hline">${T("hLine").replace("{}", `<b>${esc(t(h.n))}</b>`)}${st ? ` ${T("hStation").replace("{}", esc(st[1])).replace("{}", five(st[0]))}.` : ""} <button id="hdel">${T("wChange")}</button></p>` : `<div class="hbox"><h2 class="h3">${T("hWhere")}</h2><form id="hform" autocomplete="off"><input type="search" id="hq" autocomplete="off" placeholder="${T("hAsk")}" aria-label="${T("hAskL")}" aria-controls="hlist"><button class="btn">${T("find")}</button></form><div id="hlist" class="hlist" aria-live="polite"></div>
  <p class="pills quick"><button id="hme">${T("hMe")}</button>${SCHNELL[city].map((x, i) => `<button data-quick="${i}">${esc(t(x.n))}</button>`).join("")}</p><p class="note">${T("hPrivate")}</p></div>`}
  <div class="pbox"><h2 class="h3">${T("hWish")}</h2>${seg("d", plan.d, [1, 2, 3, 4, 5].map(n => [n, n]), T("pDays"))}${seg("pace", plan.pace, TEXT.paces.map((x, i) => [i, t(x)]), T("pPace"))}
  <div class="field"><label for="pdate">${T("pDate")}</label><input type="date" id="pdate" value="${plan.date.replace(/(\d{4})(\d\d)(\d\d)/, "$1-$2-$3")}"></div>
  <div class="field wide"><span id="l-wish">${T("pWish")}</span><div class="chips wrap" role="group" aria-labelledby="l-wish">${WISH.filter(w => C().places.some(p => has(p, w))).map(w => `<button data-wish="${w}" id="w-${w}" aria-pressed="${plan.wish.includes(w)}">${t(CATS.find(x => x[0] === w)[1])}</button>`).join("")}</div></div></div></section>
  <section class="band tpage" id="planres"><div class="head"><h2>${T(h ? "hDays" : "hYour")}</h2><p>${T("fromX").replace("{}", esc(baseName()))}</p></div>${D ? `
  <div class="chips wrap days_" role="group" aria-label="${T("pDays")}">${days_.map((x, i) => `<button data-day="${i}" id="day-${i}" aria-pressed="${i === planDay}">${T("dayN").replace("{}", i + 1)}<small>${day.format(x.date)}${x.regen ? ", " + T("regenW") : ""}</small><em data-wetter="${iso(x.date)}"></em></button>`).join("")}</div>
  <div data-wetter="plan"></div><p class="rschalter"><button id="pregen" class="btn line" aria-pressed="${!!D.regen}">${svg(NAV.find(n => n[0] === "regen")[2])}${T("regenTag")}</button>${D.regen ? `<span>${T("regenAn")}</span>` : ""}</p>
  <div class="tact"><p class="stat">${T("stops").replace("{}", D.S.length)}, ${T("tourStat").replace("{}", num(length(D.S).toFixed(1))).replace("{}", mins(length(D.S)))}</p><button class="btn" data-los="" data-titel="${T("dayN").replace("{}", planDay + 1)}" data-stops="${D.S.join(" ")}">${T("losTour")}</button>${ext(dayUrl(D.S), T("rMap"))}<button class="btn line" data-saveall="${D.S.join(" ")}">${T("rSave")}</button>${shareBtn(planHash(), T("hYour"))}<button class="btn line" id="pmix">${T("pMix")}</button></div>
  <div class="tgrid"><div class="minimap tall" id="slot"></div><ol class="stops timed"><li class="legs">${T("fromX").replace("{}", esc(baseName()))}: ${wayText(D.S[0])}</li>${(() => { let i = 0; return D.rows.map(r => { const p = r.k && place(r.k); return r.food ? `<li class="eat"><i>${svg(CUTLERY)}</i>${p ? pic(r.k, "") : ""}<div><time>${clock(r.at)}</time><b>${T("lunch")}</b><span>${p ? `<a href="${url("ort", r.k)}">${esc(p[2])}</a>` : T("lunchFree")}</span></div></li>` : `${i ? `<li class="legs">${T("walk").replace("{}", mins(km(D.S[i - 1], r.k)))}</li>` : ""}<li><i>${++i}</i>${pic(r.k, "")}<div><time>${clock(r.at)}</time><a href="${url("ort", r.k)}"><b>${esc(p[2])}</b></a><span>${[dur(p[7]), price(p[8])].filter(Boolean).join(", ")}</span></div></li>`; }).join(""); })()}<li class="legs">${T("backX").replace("{}", clock(D.end))}: ${wayText(D.S.at(-1))}</li></ol></div><p class="note">${T("planNote")}</p>` : `<p class="none">${T("rNone")}</p>`}</section>
  <section class="band soft"><div class="head"><h2>${T(h ? "hToursH" : "hTours")}</h2></div><div class="tours">${tours.map(x => tourCard(x.q)).join("")}</div></section>
  ${h ? `<section class="band"><div class="head"><h2>${T("hNearH")}</h2></div><div class="near">${[...spots, ...eat].map(([m, x]) => `<a href="${url("ort", x[0])}">${pic(x[0], "", false, KLEIN)}<b>${esc(x[2])}</b><span>${T("walk").replace("{}", five(m))}</span></a>`).join("")}</div></section>` : ""}`;
};
AFTER.plan = () => { const D = days_[planDay]; if (D && $("slot")) Karte.show($("slot"), { city, stops: D.S, home: true }); };
function replan(focus) { // Seite neu aufbauen, ohne nach oben zu springen
  history.replaceState(null, "", planHash()); current = planHash(); route.arg = planHash().split("-").slice(2).join("-");
  page(true);
  if (focus) $(focus)?.focus({ preventScroll: true });
}
function chosen(h) { setHotel(h); planDay = 0; replan("hdel"); toast(T("hDone")); }
document.addEventListener("input", e => { if (e.target.id === "hq") suggest(); });
document.addEventListener("submit", e => { if (e.target.id !== "hform") return; e.preventDefault(); suggest().then(() => { if (hits.length === 1) chosen({ n: hits[0].n, p: hits[0].p }); else document.querySelector("[data-hit]")?.focus(); }); });
document.addEventListener("change", e => { if (e.target.id === "pdate" && e.target.value) { plan.date = e.target.value.replace(/-/g, ""); replan("pdate"); } });
document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if (b?.dataset.wohnen) { const k = b.dataset.wohnen, n = C().areas.find(a => a[0] === k)[1]; setHotel({ n: [n, n, n], p: VIERTEL[k].p }); planDay = 0; fresh = true; location.hash = url("plan"); toast(T("hDone")); return; }
  if (!b || route.page !== "plan") return;
  const d = b.dataset;
  if (d.hit) { const x = hits[d.hit]; chosen(x.own ? { n: x.own.n, p: x.p } : { n: x.n, p: x.p }); }
  else if (d.quick) { const x = SCHNELL[city][d.quick]; chosen({ n: x.n, p: x.p }); }
  else if (b.id === "hme") { toast(T("locating")); locate().then(() => { if (route.page !== "plan") return; if (distance("start") > 40) return toast(T("farAway").replace("{}", t(C().name))); chosen({ n: TEXT.hMine, p: here }); }, () => toast(T("noPlace"))); }
  else if (b.id === "hdel") { setHotel(null); replan("hq"); }
  else if (d.pl) { const [k, v] = d.pl.split(":"); plan[k] = +v; plan.regen = plan.regen.filter(i => i < plan.d); planDay = 0; replan(b.id); }
  else if (d.wish) { plan.wish = plan.wish.includes(d.wish) ? plan.wish.filter(x => x !== d.wish) : [...plan.wish, d.wish]; planDay = 0; replan(b.id); }
  else if (d.day) { planDay = +d.day; replan(b.id); }
  else if (b.id === "pmix") { plan.mix = (plan.mix + 1) % 100; replan("pmix"); }
});
setBase();

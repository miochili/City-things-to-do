// Spaziergänge: Übersicht mit Themen, Tourseite mit Zeiten und die Begleitung Schritt für Schritt
const THEMEN = [["kurz", ["Kurz", "Short", "Cortos"]], ["klassik", ["Klassiker", "Classics", "Clásicos"]], ["geheim", ["Geheimtipps", "Hidden gems", "Secretos"]], ["unter", ["Unterwelt", "Underground", "Subsuelo"]], ["meer", ["Meer und Aussicht", "Sea and views", "Mar y vistas"]], ["kunst", ["Kunst", "Art", "Arte"]], ["natur", ["Natur", "Nature", "Naturaleza"]], ["gaudi", ["Gaudí", "Gaudí", "Gaudí"]], ["burg", ["Burgen und Paläste", "Castles and palaces", "Castillos y palacios"]], ["familie", ["Mit Kindern", "With children", "Con niños"]], ["essen", ["Essen", "Food", "Comida"]], ["abend", ["Am Abend", "Evening", "Por la noche"]], ["regen", ["Bei Regen", "Rainy day", "Con lluvia"]]];
let thema = "alle", alleTouren = false, los = null; // los: Startzeit in Stunden
const ohne = {}; // ausgelassene Stopps je Tour
const tourVon = k => C().touren.find(q => q[0] === k);

// Stück einer Linie zwischen zwei Metern (a, b) bei einer Gesamtlänge von g Metern
function stueck(l, a, b, g) {
  const d = l.slice(1).map((p, i) => Math.hypot((p[0] - l[i][0]) * Math.cos(p[1] * Math.PI / 180), p[1] - l[i][1])), f = d.reduce((x, y) => x + y, 0) / (g || 1), R = [];
  let s = 0;
  const at = (i, r) => [l[i][0] + (l[i + 1][0] - l[i][0]) * r, l[i][1] + (l[i + 1][1] - l[i][1]) * r];
  for (let i = 0; i < d.length; i++) {
    const e = s + d[i];
    if (e >= a * f && s <= b * f && d[i]) { if (!R.length) R.push(at(i, Math.max(0, (a * f - s) / d[i]))); R.push(at(i, Math.min(1, (b * f - s) / d[i]))); }
    s = e;
  }
  return R.length > 1 ? R : l;
}
// Tour, wie sie gelaufen wird: am näheren Ende beginnen, ausgelassene Stopps überspringen
function tourWeg(k) {
  const { q, rev } = toursNear().find(z => z.q[0] === k);
  let A = q[3].split(" "), m = [...WEGE[k].m], l = WEGE[k].l;
  if (rev) { A.reverse(); m.reverse(); l = [...l].reverse(); }
  const an = [0]; for (const x of m) an.push(an.at(-1) + x);
  const I = A.map((s, i) => i).filter(i => !(ohne[k] || []).includes(A[i])), S = I.map(i => A[i]), P = I.map(i => an[i]);
  const teil = i => stueck(l, P[i - 1], P[i], an.at(-1));
  return { S, m: P.slice(1).map((p, i) => p - P[i]), l: S.length < A.length ? stueck(l, P[0], P.at(-1), an.at(-1)) : l, teil };
}
const tourStops = k => tourWeg(k).S;
const halb = h => num(String(Math.max(.5, Math.round(h * 2) / 2)));
function tourZahlen(k) {
  const { S, m } = tourWeg(k), weit = m.reduce((a, b) => a + b, 0) / 1000;
  return { n: S.length, weit, geh: weit ? mins(weit) : 0, h: S.reduce((s, x) => s + hoursOf(place(x)), 0) + weit / 4.5, geld: S.reduce((s, x) => s + (+place(x)[8] || 0), 0) };
}
const tourStat = k => { const z = tourZahlen(k); return T("tourKurz").replace("{}", z.n).replace("{}", num(z.weit.toFixed(1))).replace("{}", halb(z.h)); };
const tourCard = ([k, n, x, L, tags = ""]) => {
  const F = L.split(" ").filter(s => !NOPHOTO.includes(s)), m = THEMEN.find(z => tags.split(" ")[0] === z[0]);
  return `<article class="tour"><figure>${F.slice(0, 3).map((s, i) => pic(s, "", false, i ? "120px" : "(max-width:700px) 62vw, 280px")).join("")}${m ? `<small class="marke">${t(m[1])}</small>` : ""}</figure><h3><a href="#${city}-tour-${k}">${t(n)}</a></h3><p class="stat">${tourStat(k)}</p><p>${t(x)}</p></article>`;
};
const tourPasst = (q, th) => th === "alle" || (th === "kurz" ? tourZahlen(q[0]).h <= 4 : q[4].split(" ").includes(th));

PAGES.touren = () => {
  const alle = hotel() ? toursNear().map(x => x.q) : C().touren, L = alle.filter(q => tourPasst(q, thema)), kurz = thema === "alle" && !alleTouren ? L.slice(0, 9) : L;
  const chip = (k, n, z) => `<button data-thema="${k}" id="th-${k}" aria-pressed="${k === thema}">${n}<small>${z}</small></button>`;
  return `<section class="band">${head(T("hTours"), T("pTours"))}${Lauf.leiste()}<div class="chips wrap" role="group" aria-label="${T("filter")}">${chip("alle", T("alleT"), alle.length)}${THEMEN.map(([k, n]) => [k, t(n), alle.filter(q => tourPasst(q, k)).length]).filter(x => x[2]).map(x => chip(...x)).join("")}</div>
  <div class="tours">${kurz.map(tourCard).join("")}</div>${kurz.length < L.length ? `<p class="mehr"><button class="btn line" data-alletouren>${T("all").replace("{}", L.length)}</button></p>` : ""}</section>
  <section class="band soft"><div class="head"><h2>${t(C().hPlan)}</h2><p>${t(C().pPlan)}</p></div><div class="days">${C().plan.map(([d, l]) => `<article class="day"><h3>${t(d)}</h3><ol>${l.map(([h, a, b]) => `<li><time>${h}</time><div><b>${t(a)}</b><span>${t(b)}</span></div></li>`).join("")}</ol></article>`).join("")}</div></section>`;
};

const startzeit = tags => los ?? (tags.includes("abend") ? 18 : 9.5);
PAGES.tour = k => {
  const [, n, x, L, tags, tipp] = tourVon(k), { S, m } = tourWeg(k), z = tourZahlen(k), W = (ohne[k] || []);
  const essen = C().regions.find(r => r[0] === "lokal")[3].split(" ").filter(e => !L.split(" ").includes(e) && !shut(e) && !closedToday(place(e))).map(e => [Math.min(...S.map(s => km(s, e))), e]).filter(e => e[0] < .6).sort((a, b) => a[0] - b[0]).slice(0, 4);
  const danach = C().touren.filter(q => q[0] !== k).map(q => [km(S.at(-1), tourStops(q[0])[0]), q]).sort((a, b) => a[0] - b[0]).slice(0, 3);
  let jetzt = startzeit(tags); const wert = clock(jetzt), zeit = S.map((s, i) => { if (i) jetzt += m[i - 1] / 4500; const da = jetzt; jetzt += hoursOf(place(s)); return clock(da); });
  const laeuft = Lauf.stand(k);
  return `<section class="band tpage"><nav class="crumb"><button id="back">${svg(ICON.back)}${T("back")}</button><a href="${url("touren")}">${T("hTours")}</a></nav>${head(t(n), t(x))}
  <dl class="tzahl"><div><dt>${T("time")}</dt><dd>${T("caStd").replace("{}", halb(z.h))}</dd><dd>${T("davon").replace("{}", z.geh)}</dd></div><div><dt>${T("weg")}</dt><dd>${num(z.weit.toFixed(1))} km</dd><dd>${T("stops").replace("{}", z.n)}</dd></div><div><dt>${T("price")}</dt><dd>${z.geld ? T("about").replace("{}", Math.round(z.geld)) : T("free")}</dd><dd>${T("proP")}</dd></div></dl>
  <div class="tact"><button class="btn gross_" data-los="${k}">${T(laeuft ? "losWeiter" : "losTour").replace("{}", laeuft)}</button><a class="btn line" href="${esc(routeUrl(S))}" target="_blank" rel="noopener">${T("route")}</a><button class="btn line" data-voll>${svg(ICON.map)}${T("openMap")}</button><button class="btn line" data-saveall="${S.join(" ")}">${T("rSave")}</button>${shareBtn(`#${city}-tour-${k}`, t(n))}</div>
  <p class="tstart"><b>${T("besteZeit")}:</b> ${t(tipp)}<br>${T("tStart").replace("{}", esc(baseName())).replace("{}", wayText(S[0]))} <a href="${url("plan")}">${T(hotel() ? "wChange" : "wSet")}</a></p>
  <div class="tgrid"><div class="minimap tall" id="slot"></div><div><div class="zkopf"><h2 class="h3">${T("hStops")}</h2><label>${T("losUm")} <input type="time" id="loszeit" value="${wert}" step="900"></label></div><p class="note">${T("tapStop")}</p>
  <ol class="stops timed">${S.map((s, i) => { const p = place(s); return `${i ? `<li class="legs">${T("walk").replace("{}", mins(m[i - 1] / 1000))}</li>` : ""}<li><i>${i + 1}</i>${pic(s, "", false, "100px")}<div><time>${zeit[i]}</time><a href="${url("ort", s)}"><b>${esc(p[2])}</b></a><span>${shut(s) ? `<em class="zu">${T("zu")}</em>` : [dur(p[7]), closedToday(p) ? `<em class="zu">${T("today")}</em>` : price(p[8])].filter(Boolean).join(", ")}</span></div>${S.length > 2 ? `<button class="rm" data-ohne="${s}" title="${T("skipS")}" aria-label="${T("skipS")}: ${esc(p[2])}">${svg(ICON.x)}</button>` : ""}</li>`; }).join("")}<li class="legs">${T("fertigUm").replace("{}", clock(jetzt))}</li></ol>
  ${W.length ? `<p class="note">${T("ausgelassen")}: ${W.map(s => esc(place(s)[2])).join(", ")}. <button class="blink" data-ohne="">${T("alleRein")}</button></p>` : ""}</div></div>
  ${essen.length ? `<section class="osec"><h2>${T("essenWeg")}</h2><div class="near vier hierauf">${essen.map(([d, e]) => `<a href="${url("ort", e)}">${pic(e, "", false, KLEIN)}<b>${esc(place(e)[2])}</b><span>${T("vomWeg").replace("{}", mins(d))}</span></a>`).join("")}</div></section>` : ""}
  <section class="osec"><h2>${T("danach")}</h2><div class="tours">${danach.map(d => tourCard(d[1])).join("")}</div></section></section>`;
};
AFTER.tour = k => { const w = tourWeg(k); Karte.show($("slot"), { city, stops: w.S, line: w.l, home: true }); };

// ---------- Begleitung: ein Stopp nach dem anderen ----------
const Lauf = (() => {
  let D = null, X = null, wo = null, wach = null, punkt = null, vorher = null;
  try { X = JSON.parse(load("reise-lauf")); if (!X?.S?.every(k => CITIES[X.c].places.some(p => p[0] === k))) X = null; } catch { X = null; }
  const merken = () => save("reise-lauf", X ? JSON.stringify(X) : "");
  const titel = () => X.k && tourVon(X.k) ? t(tourVon(X.k)[1]) : X.n || T("hSaved");
  const hier = () => X && X.c === city;
  const offen_ = () => !!D?.open;
  const meter = (a, b) => 111320 * Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180));

  function linie(i) { // Weg zum Stopp i, bei fertigen Touren entlang der Straße
    if (!X.L) return i ? [X.S[i - 1], X.S[i]].map(k => [GEO[k][1], GEO[k][0]]) : null;
    const g = X.m.reduce((a, b) => a + b, 0), an = X.m.slice(0, i - 1).reduce((a, b) => a + b, 0);
    return i ? stueck(X.L, an, an + X.m[i - 1], g) : X.L;
  }
  const strecke = i => i ? X.m ? X.m[i - 1] / 1000 : km(X.S[i - 1], X.S[i]) : 0;
  const ansicht = () => { const i = Math.min(X.i, X.S.length - 1), fertig = X.i >= X.S.length; return { stops: X.S, line: fertig ? X.L || null : linie(i), sel: fertig ? null : X.S[i], fit: i && !fertig ? [X.S[i - 1], X.S[i]] : X.S, home: !i }; };

  function zeichnen() {
    const n = X.S.length, i = X.i, fertig = i >= n, k = X.S[i], p = !fertig && place(k);
    D.querySelector(".lkopf b").textContent = titel();
    D.querySelector(".lkopf small").textContent = fertig ? T("geschafft") : T("stopX").replace("{}", i + 1).replace("{}", n);
    D.querySelector(".lbalken").innerHTML = X.S.map((s, j) => `<i class="${j < i ? "da" : j === i ? "akt" : ""}"></i>`).join("");
    const zurHaus = hotel() && `https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=${hotel().p.join(",")}`;
    const essen = fertig && C().regions.find(r => r[0] === "lokal")[3].split(" ").filter(e => !shut(e) && !closedToday(place(e))).map(e => [km(X.S.at(-1), e), e]).sort((a, b) => a[0] - b[0]).slice(0, 2);
    D.querySelector(".lkarte").innerHTML = fertig
      ? `<h2>${T("geschafft")}</h2><p>${T("geschafftP").replace("{}", n)}</p><p class="bmeta">${T("essenNah")}</p><div class="near two">${essen.map(([d, e]) => `<a href="${url("ort", e)}" data-stopp="${e}">${pic(e, "", false, KLEIN)}<b>${esc(place(e)[2])}</b><span>${T("walk").replace("{}", mins(d))}</span></a>`).join("")}</div><div class="lknopf">${zurHaus ? ext(zurHaus, T("heim"), "btn line") : ""}<button class="btn" data-lauf="ende">${T("beenden")}</button></div>`
      : `<p class="lweg" role="status" id="lweg"></p><button class="lort" data-stopp="${k}">${pic(k, "", true, "120px")}<span><b>${esc(p[2])}</b><small>${[dur(p[7]), shut(k) ? T("zu") : closedToday(p) ? T("today") : price(p[8])].filter(Boolean).join(", ")}</small><small class="info">${T("showInfo")}</small></span></button>
        <p class="ltext">${esc(t(p[10]))}</p><p class="ltext"><b>${T("tip")}:</b> ${esc(t(p[11]))}</p>
        <div class="lknopf"><a class="btn" href="https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${stop(k)}" target="_blank" rel="noopener">${T("hinf")}</a><button class="btn line" data-lauf="weiter">${T(i === n - 1 ? "letzter" : "weiterS")}</button></div>
        <p class="lklein">${i ? `<button class="blink" data-lauf="zurueck">${T("prevS")}</button>` : ""}${wo === null ? `<button class="blink" data-lauf="wo">${T("liveWeg")}</button>` : ""}<button class="blink" data-lauf="ende">${T("beenden")}</button></p>`;
    D.querySelector(".lkarte").scrollTop = 0;
    entfernung();
  }
  function entfernung() {
    const el = $("lweg"); if (!el || !X || X.i >= X.S.length) return;
    const k = X.S[X.i], live = here && wo !== null && meter(here, GEO[k]);
    if (live && live < 20000) { el.textContent = live < 45 ? T("duBistDa") : T("nochWeit").replace("{}", live < 950 ? Math.round(live * 1.25 / 10) * 10 + " m" : num((live * 1.25 / 1000).toFixed(1)) + " km"); el.classList.toggle("da", live < 45); return; }
    const w = strecke(X.i); el.classList.remove("da");
    el.textContent = X.i ? T("legW").replace("{}", mins(w)).replace("{}", w < 1 ? Math.max(10, Math.round(w * 100) * 10) + " m" : num(w.toFixed(1)) + " km") : `${T("fromX").replace("{}", baseName())}: ${wayText(k)}`;
  }
  function ort() { // eigener Punkt auf der Karte
    if (!here || !Karte.map || !offen_()) return;
    if (!punkt) { const e = document.createElement("div"); e.className = "ich"; punkt = new maplibregl.Marker({ element: e }); }
    punkt.setLngLat([here[1], here[0]]).addTo(Karte.map); entfernung();
  }
  function verfolgen() {
    if (wo !== null || !navigator.geolocation) return;
    wo = navigator.geolocation.watchPosition(p => { here = [p.coords.latitude, p.coords.longitude]; ort(); }, e => { stopp(); if (e.code === 1) toast(T("noPlace")); if (offen_()) zeichnen(); }, { enableHighAccuracy: true, maximumAge: 5000 });
  }
  function stopp() { if (wo !== null) navigator.geolocation.clearWatch(wo); wo = null; punkt?.remove(); punkt = null; }

  function auf(ausVerlauf) {
    if (!hier() || offen_()) return;
    if (!D) {
      D = document.createElement("dialog"); D.id = "lauf"; document.body.append(D);
      D.addEventListener("cancel", e => { e.preventDefault(); history.back(); });
    }
    D.setAttribute("aria-label", titel());
    D.innerHTML = `<div class="lkopf"><div><b></b><small aria-live="polite"></small></div><button class="zux" data-lauf="zu" aria-label="${T("close")}">${svg(ICON.x)}</button></div><div class="lbalken" aria-hidden="true"></div><div class="lslot"></div><div class="lkarte" tabindex="-1"></div>`;
    vorher = Karte.view; document.body.classList.add("offen"); D.showModal();
    if (!ausVerlauf) history.pushState({ ...history.state, lauf: 1 }, "");
    zeichnen();
    Karte.show(D.querySelector(".lslot"), { city, ...ansicht(), live: true, pad: { top: 46, bottom: 46, left: 46, right: 60 }, pick: k => k && place(k) && Blatt.infos(k, X.S) }).then(ort);
    navigator.permissions?.query({ name: "geolocation" }).then(r => { if (r.state === "granted" && offen_()) { verfolgen(); zeichnen(); } }).catch(() => {});
    navigator.wakeLock?.request("screen").then(w => { if (offen_()) wach = w; else w.release(); }).catch(() => {}); // Bildschirm bleibt an
  }
  function zu(neu) {
    if (!offen_()) return;
    stopp(); wach?.release().catch(() => {}); wach = null;
    D.close(); D.innerHTML = ""; document.body.classList.remove("offen");
    if (!neu) { Karte.park(); page(true); }
    vorher = null;
  }
  function start(k, n, S) {
    const w = k && tourWeg(k), neu = w ? w.S : S;
    if (!(hier() && X.k === k && X.S.join() === neu.join() && X.i < neu.length)) X = { c: city, k, n, S: neu, i: 0, ...(w ? { m: w.m, L: w.l } : {}) };
    merken(); auf();
  }
  function schritt(d) {
    if (d > 0 && isPicked(X.S[X.i]) && !gesehen[city].includes(X.S[X.i])) { gesehen[city].push(X.S[X.i]); save("reise-besucht-" + city, JSON.stringify(gesehen[city])); }
    X.i = Math.max(0, X.i + d); merken(); zeichnen();
    Karte.update({ ...ansicht(), refit: true }); D.querySelector(".lkarte").focus({ preventScroll: true });
  }
  addEventListener("popstate", () => { if (!history.state?.lauf) zu(); });
  document.addEventListener("click", e => {
    const b = e.target.closest("button"); if (!b) return;
    const d = b.dataset;
    if (d.los !== undefined) d.los ? start(d.los) : start("", d.titel, d.stops.split(" "));
    else if (d.lauf === "weiter") schritt(1);
    else if (d.lauf === "zurueck") schritt(-1);
    else if (d.lauf === "zu") history.back();
    else if (d.lauf === "wo") { verfolgen(); zeichnen(); }
    else if (d.lauf === "auf") auf();
    else if (d.lauf === "ende") { X = null; merken(); if (offen_()) history.back(); else page(true); }
    else if (d.thema) { thema = d.thema; page(true); $("th-" + thema)?.focus({ preventScroll: true }); const c = $("th-" + thema); if (c) c.parentElement.scrollLeft = c.offsetLeft - (c.parentElement.clientWidth - c.offsetWidth) / 2; }
    else if ("alletouren" in d) { alleTouren = true; page(true); }
    else if (d.ohne !== undefined) { const k = route.arg; ohne[k] = d.ohne ? [...(ohne[k] || []), d.ohne] : []; page(true); }
  });
  document.addEventListener("change", e => { if (e.target.id === "loszeit" && e.target.value) { const [h, m] = e.target.value.split(":").map(Number); los = h + m / 60; page(true); } });
  return {
    zu, get stops() { return offen_() && X ? X.S : null; },
    stand: k => hier() && X.k === k && X.i > 0 && X.i < X.S.length ? X.i + 1 : 0,
    leiste: () => hier() && X.i < X.S.length ? `<aside class="laeuft"><p><b>${esc(titel())}</b><span>${T("stopX").replace("{}", X.i + 1).replace("{}", X.S.length)}: ${esc(place(X.S[X.i])[2])}</span></p><button class="btn" data-lauf="auf">${T("weiterT")}</button><button class="blink" data-lauf="ende">${T("beenden")}</button></aside>` : "",
    vorSeite() { zu(true); },
    nachSeite() { if (history.state?.lauf) auf(true); }
  };
})();

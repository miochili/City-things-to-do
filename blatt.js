// Infos zu einem Stopp und die große Karte öffnen sich über der Seite. Schließen, „Zurück“ am Handy
// oder Esc führen genau dorthin zurück, wo man war. history.state: { karte, blatt }
const Blatt = (() => {
  const neu = (id, label) => { const d = document.createElement("dialog"); d.id = id; d.setAttribute("aria-label", T(label)); document.body.append(d); d.addEventListener("cancel", e => { e.preventDefault(); history.back(); }); return d; };
  let B = null, V = null, liste = null, ansicht = null, warten = 0;
  const x = id => `<button class="zux" id="${id}" aria-label="${T("close")}">${svg(ICON.x)}</button>`;

  // ---------- Infos zu einem Ort ----------
  function zeigen(k) {
    const p = place(k), i = liste ? liste.indexOf(k) : -1, pn = (j, n, l) => liste?.[j] ? `<button class="btn line" data-blatt="${liste[j]}" aria-label="${T(n)}: ${esc(place(liste[j])[2])}">${l}</button>` : "<span></span>";
    const zeit = shut(k) ? T("zu") : p[5] === "immer" ? T("always") : p[5] ? t(p[5]) : "";
    B.innerHTML = `<div class="bkopf"><span>${i >= 0 && liste.length > 1 ? T("stopX").replace("{}", i + 1).replace("{}", liste.length) : ""}</span>${x("bzu")}</div>
    <div class="binhalt" tabindex="-1"><figure class="gbig">${pic(k, p[2], true, "(max-width:700px) 100vw, 640px")}${SYMBOL.includes(k) ? `<small class="sym">${T("symbol")}</small>` : ""}</figure>${thumbs(k)}${fotos(k)}
    <h2>${esc(p[2])}</h2><p class="bmeta">${[dur(p[7]), price(p[8]), zeit].filter(Boolean).map(esc).join(" · ")}</p>${closedToday(p) && !shut(k) ? `<p class="zu">${T("today")}</p>` : ""}
    <p class="lead">${esc(t(p[10]))}</p>${notice(k)}<p><b>${T("tip")}:</b> ${esc(t(p[11]))}</p>${WISSEN[k] ? `<p><b>${T("know")}</b> ${esc(t(WISSEN[k]))}</p>` : ""}
    <p class="bweg">${esc(p[3])}<br>${T("fromX").replace("{}", esc(baseName()))}: ${wayText(k)}</p>
    <div class="dact"><a class="btn" href="${esc(routeUrl([k]))}" target="_blank" rel="noopener">${T("goThere")}</a>${pickBtn(k, p[2])}<a class="btn line" href="${url("ort", k)}">${T("allInfo")}</a></div></div>
    ${i >= 0 && liste.length > 1 ? `<div class="bfuss">${pn(i - 1, "prev", T("prevS"))}${pn(i + 1, "nextP", T("nextS"))}</div>` : ""}`;
    gallery(k);
    B.querySelector(".binhalt").scrollTop = 0;
  }
  function infos(k, L) {
    B ||= neu("blatt", "details");
    liste = L?.includes(k) ? L : null;
    zeigen(k);
    if (!B.open) { B.showModal(); history.pushState({ ...history.state, blatt: 1 }, ""); }
    B.querySelector(".binhalt").focus({ preventScroll: true });
  }

  // ---------- große Karte ----------
  function karte(ausVerlauf) {
    const v = Karte.view;
    if (!v || V?.open) return;
    V ||= neu("voll", "hMap");
    const S = v.stops;
    const R = !S?.length ? [] : route.page === "merkliste" ? tage(S) : S.length < 11 ? [S] : [];
    V.innerHTML = `<div class="vkopf">${x("vzu")}${R.length ? `<div>${R.map((L, i) => `<a class="btn" href="${esc(route.page === "plan" ? dayUrl(L) : routeUrl(L))}" target="_blank" rel="noopener">${R.length > 1 ? T("dayN").replace("{}", i + 1) + ", " : ""}Google Maps</a>`).join("")}</div>` : ""}</div><div class="vslot"></div>
    ${S?.length ? `<div class="vleiste">${S.map((k, i) => `<button data-stopp="${k}"><i>${i + 1}</i>${pic(k, "", false, "80px")}<span><b>${esc(place(k)[2])}</b><small>${[dur(place(k)[7]), price(place(k)[8])].filter(Boolean).join(", ")}</small><small class="info">${T("showInfo")}</small></span></button>`).join("")}</div>` : ""}`;
    ansicht = v; document.body.classList.add("offen");
    V.showModal();
    if (!ausVerlauf) history.pushState({ ...history.state, karte: 1 }, "");
    const hoch = innerWidth < 900;
    Karte.show(V.querySelector(".vslot"), { ...v, live: true, home: true, offset: [0, 0], pad: { top: 90, bottom: S?.length ? 170 : 60, left: hoch ? 40 : 80, right: hoch ? 50 : 80 }, pick: k => { if (!k) return; if (place(k)) infos(k, S); else hin(url("ausflug", k)); } });
    V.querySelector(".vleiste")?.addEventListener("scroll", e => { // die Karte folgt dem Wischen
      const l = e.currentTarget; clearTimeout(warten);
      warten = setTimeout(() => { if (!V.open) return; const m = l.getBoundingClientRect().left + 40, b = [...l.children].reduce((a, c) => Math.abs(c.getBoundingClientRect().left - m) < Math.abs(a.getBoundingClientRect().left - m) ? c : a); Karte.update({ sel: b.dataset.stopp }); Karte.fly(b.dataset.stopp, 15); }, 160);
    }, { passive: true });
  }
  function zuKarte(neuGebaut) {
    if (!V?.open) return;
    V.close(); V.innerHTML = ""; document.body.classList.remove("offen");
    if (!neuGebaut && $("slot")) Karte.show($("slot"), ansicht);
    ansicht = null;
  }
  // Von hier auf eine andere Seite: ersetzt diesen Eintrag im Verlauf, „Zurück“ führt also zur Tour
  function hin(h) { B?.open && B.close(); zuKarte(true); Lauf.zu(true); fresh = true; history.replaceState(null, "", h); go(); }

  addEventListener("popstate", () => { const s = history.state || {}; if (!s.blatt && B?.open) B.close(); if (!s.karte && V?.open) zuKarte(); });
  document.addEventListener("click", e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    const el = e.target, halt = () => { e.preventDefault(); e.stopPropagation(); };
    const a = el.closest('#blatt a[href^="#"], #voll a[href^="#"]');
    if (a) { halt(); return hin(a.getAttribute("href")); }
    if (el === B || el === V || el.closest("#bzu, #vzu")) { halt(); return history.back(); }
    const n = el.closest("[data-blatt]");
    if (n) { halt(); zeigen(n.dataset.blatt); return B.querySelector(".binhalt").focus({ preventScroll: true }); }
    const s = el.closest("[data-stopp]");
    if (s) { halt(); return infos(s.dataset.stopp, ansicht?.stops || Lauf.stops); }
    if (el.closest("[data-voll]") || (el.closest(".minimap") && !el.closest("a, button"))) { halt(); return karte(); }
    const l = el.closest(".stops li, .near.two a, .near.hierauf a, #quizbox .near a"), o = l && !el.closest("button") && (l.matches("a") ? l : l.querySelector('a[href*="-ort-"]'));
    if (o) { halt(); const box = l.closest(".stops, .near") , alle = [...box.closest(".tage, .stops, .near").querySelectorAll('a[href*="-ort-"]')].map(y => full(y.getAttribute("href").split("-ort-")[1])); infos(full(o.getAttribute("href").split("-ort-")[1]), alle); }
  }, true);
  if (history.state) history.replaceState(null, ""); // nach Neuladen ist nichts offen
  return {
    infos,
    vorSeite() { if (V?.open) zuKarte(true); },
    nachSeite() { if (history.state?.karte && $("slot") && Karte.view) karte(true); else if (B?.open && !history.state?.blatt) B.close(); }
  };
})();

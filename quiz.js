// Quiz und Zufallsfinder (Seite „quiz“)
let quiz = null; // wird beim ersten Öffnen angelegt
let rand = { cat: "alle", reg: "", n: 3, list: [] };
function roll() {
  const reg = C().regions.find(r => r[0] === rand.reg);
  const pool = C().places.filter(p => !shut(p[0]) && has(p, rand.cat) && (rand.cat === "abend" || !p[1].split(" ").includes("abend")) && (!reg || reg[3].split(" ").includes(p[0]))).map(p => p[0]);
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
}
// Ergebnis des Zufalls: Orte in Wegreihenfolge mit Gehzeiten und Route
function result(L, n) {
  if (!L.length) return `<p class="none">${T("rNone")}</p>`;
  const way = length(L);
  return `<ol class="n${L.length < 3 ? 3 : L.length}">${L.map((k, i) => {
    const p = place(k), r = regionOf(k);
    return `<li>${i ? `<span class="leg">${T("walk").replace("{}", mins(km(L[i - 1], k)))}</span>` : ""}<a class="rcard" href="${url("ort", k)}">${pic(k, "")}<span><b>${esc(p[2])}</b><small>${[t(r[1]), dur(p[7]), price(p[8])].filter(Boolean).join(", ")}</small><em>${esc(t(p[10]))}</em></span></a></li>`;
  }).join("")}</ol>
  <div class="rfoot"><p>${L.length > 1 ? T("total").replace("{}", num(way.toFixed(1))).replace("{}", mins(way)) : ""}${L.length < n ? " " + T("rFew") : ""}</p><button class="btn line" data-saveall="${L.join(" ")}">${T("rSave")}</button><a class="btn" href="${routeUrl(L)}" target="_blank" rel="noopener">${T(L.length > 1 ? "rMap" : "goThere")}</a></div><div class="minimap" id="qmap"></div>`;
}
// Das Quiz siebt mit jeder Antwort Orte aus, dann entscheiden bis zu drei Bilderpaare. Übrig bleibt genau ein Ort.
const lokal_ = k => C().regions.find(r => r[0] === "lokal")[3].split(" ").includes(k);
const newQuiz = mode => ({ mode, ans: {}, order: [], pools: [C().places.filter(p => !shut(p[0]) && !ruht(p) && !p[1].split(" ").includes("abend")).map(p => p[0])], duel: null, won: [], out: [], best: null });
const fragen = () => QUIZ.filter(q => !(quiz.ans.lust === "essen" && ["preis", "zeit", "wetter"].includes(q[0]))); // beim Essen zählen Eintritt, Dauer und Wetter nicht
function fits(p, i, a) { // 0 bis 1: wie gut ein Ort zu Antwort a auf Frage i passt
  const tag = x => p[1].split(" ").includes(x), some = (...x) => x.some(tag), food = lokal_(p[0]);
  if (a === "egal") return 1;
  if (i === "lust") return +({ alt: some("kirche", "burg"), unter: some("unter", "kata"), kunst: some("kunst", "gaudi"), blick: some("blick", "natur"), leben: tag("platz"), essen: food || a === "essen" && /pignasecca|boqueria|caterina|santantoni/.test(p[0]) }[a] && (a === "essen" || !food));
  if (i === "art") { const known = C().top.includes(p[0]) || C().regions.some(r => r[3].split(" ").slice(0, 6).includes(p[0])) && !tag("geheim"); return a === "top" ? (C().top.includes(p[0]) ? 1 : known ? .8 : 0) : tag("streng") ? 1 : tag("geheim") ? .9 : food && !known ? .8 : 0; }
  if (i === "wetter") { const dach = some("kunst", "kirche", "unter", "burg", "lokal"), frei = some("blick", "natur", "platz"); return a === "sonne" ? (frei ? 1 : .5) : a === "regen" ? (dach ? (frei ? .6 : 1) : 0) : some("unter", "kirche") ? 1 : tag("natur") ? .9 : some("kunst") && !frei ? .8 : .2; }
  if (i === "mit") return { familie: tag("familie") ? 1 : some("unter", "natur", "platz") ? .7 : .3, paar: some("blick", "natur") ? 1 : some("geheim", "burg", "gaudi") ? .7 : .5, freunde: some("lokal", "platz") ? 1 : some("unter", "blick") ? .8 : .5, allein: some("kunst", "kirche") ? 1 : some("geheim", "natur") ? .8 : .5 }[a];
  if (i === "preis") return a === "0" ? +(p[8] === 0) : +(p[8] !== "var" && p[8] <= 12);
  if (i === "zeit") { const h = hoursOf(p); return a === "kurz" ? +(h <= .5) : a === "mittel" ? +(h >= .5 && h <= 1.25) : +(h >= 1); }
  const m = way(base().p, GEO[p[0]], p[0]).min; return a === "nah" ? (m <= 15 ? 1 : m <= 25 ? .6 : 0) : +(m <= 40);
}
const passt = k => { const p = place(k), A = quiz.order.filter(i => quiz.ans[i] !== "egal"); return A.length ? A.reduce((s, i) => s + fits(p, i, quiz.ans[i]), 0) / A.length : .8; };
const total_ = k => passt(k) + (NOPHOTO.includes(k) ? -.2 : 0) + (special(place(k)) ? -.12 : 0) + (C().top.includes(k) && quiz.ans.art !== "geheim" ? .05 : 0);
function answer(a) {
  const i = fragen()[quiz.order.length][0], pool = quiz.pools.at(-1);
  quiz.ans[i] = a; quiz.order.push(i);
  let next = a === "egal" ? pool : pool.filter(k => fits(place(k), i, a) >= .5);
  const streng = (...F) => quiz.pools[0].filter(k => F.every(x => !quiz.ans[x] || fits(place(k), x, quiz.ans[x]))), fest = streng("lust", "preis"); // Thema und Preis gelten immer
  if (next.length < 3) next = [...new Set([...next, ...(fest.length ? fest : streng("preis")).sort((x, y) => total_(y) - total_(x))])].slice(0, 6); // zu wenig übrig: die besten aus allen
  quiz.pools.push(next);
  if (quiz.order.length === fragen().length || next.length <= 4) duels();
}
function duels() { // vier starke Kandidaten, etwas gemischt, damit nicht immer dieselben kommen
  const L = quiz.pools.at(-1).filter(k => !quiz.out.includes(k)).map(k => [total_(k) + Math.random() * .12, k]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1]);
  quiz.duel = L.length > 2 ? [L[0], L[3] || null, L[1], L[2]].filter(Boolean) : L; quiz.won = [];
  if (quiz.duel.length === 1) quiz.best = quiz.duel[0];
}
function choose(k) {
  quiz.won.push(k); quiz.duel = quiz.duel.slice(2);
  if (quiz.duel.length < 2) { quiz.duel = [...quiz.won, ...quiz.duel]; quiz.won = []; if (quiz.duel.length === 1) quiz.best = quiz.duel[0]; }
}
const canSkip = () => quiz.pools.at(-1).filter(k => !quiz.out.includes(k)).length > 4;
// Für das Ergebnis: weitere passende Orte und eine kleine Runde rund um den Sieger
const auch = k => [...quiz.pools.at(-1), ...quiz.pools[0].filter(x => (!quiz.ans.lust || fits(place(x), "lust", quiz.ans.lust)) && (!quiz.ans.preis || fits(place(x), "preis", quiz.ans.preis))).sort((a, b) => total_(b) - total_(a))].filter((x, i, L) => x !== k && L.indexOf(x) === i && !NOPHOTO.includes(x)).slice(0, 3);
function runde(k) {
  const N = quiz.pools[0].filter(x => x !== k && !NOPHOTO.includes(x) && !special(place(x)) && km(k, x) < 1.2).sort((a, b) => km(k, a) - km(k, b)), food = lokal_(k);
  return [...N.filter(x => !lokal_(x)).slice(0, food ? 3 : 2), ...N.filter(lokal_).slice(0, food ? 0 : 1)];
}
const karten = L => `<div class="near">${L.map(k => { const p = place(k); return `<a href="${url("ort", k)}">${pic(k, "", false, KLEIN)}<b>${esc(p[2])}</b><span>${[dur(p[7]), price(p[8])].filter(Boolean).join(", ")}</span></a>`; }).join("")}</div>`;
function winner(k) {
  const p = place(k), W = WISSEN[k], n = Math.max(60, Math.min(99, Math.round(100 * passt(k)))), N = runde(k), R = N.length ? [k, ...bestOrder([k, ...N]).filter(x => x !== k)] : [k], G = auch(k).filter(x => !N.includes(x));
  const why = quiz.order.filter(i => quiz.ans[i] !== "egal" && fits(p, i, quiz.ans[i]) >= .7).map(i => i === "preis" && quiz.ans[i] === "0" ? T("free") : t(QUIZ.find(q => q[0] === i)[2].find(a => a[0] === quiz.ans[i])[1]));
  return `<div class="won"><figure>${pic(k, p[2], true)}</figure><div><p class="stat">${T("qOne")}, ${T("qMatch").replace("{}", n)}</p><h2 id="qtitle" tabindex="-1">${esc(p[2])}</h2><p class="lead">${esc(t(p[10]))}</p>
  ${why.length ? `<p class="why"><b>${T("qWhy")}</b></p><ul class="why">${why.map(x => `<li>${esc(x)}</li>`).join("")}</ul>` : ""}${W ? `<p><b>${T("know")}</b> ${esc(t(W))}</p>` : ""}<p><b>${T("tip")}:</b> ${esc(t(p[11]))}</p>
  <p class="meta"><span>${wayText(k)} (${T("wFrom")} ${esc(baseName())})</span><span>${dur(p[7])}</span><span>${price(p[8])}</span></p>
  <div class="dact"><a class="btn" href="${url("ort", k)}">${T("details")}</a>${ext(baseUrl(stop(k), "transit"), T("goThere"))}${pickBtn(k, p[2])}<button class="btn line" id="qagain">${T("qAgain")}</button></div></div></div>
  ${N.length ? `<section class="qmore"><h3>${T("qRound")}</h3><p>${T("qRoundP").replace("{}", five(mins(length(R))))}</p>${karten(R.slice(1))}<p class="dact">${ext(routeUrl(R), T("qRoute"))}</p></section>` : ""}<div class="minimap" id="qmap" data-r="${R.join(" ")}"></div>
  ${G.length ? `<section class="qmore"><h3>${T("qAlso")}</h3>${karten(G)}</section>` : ""}`;
}
function quizHtml() {
  if (quiz.mode === 1) {
    if (!rand.list.length) roll();
    const opt = (v, n, on) => `<option value="${v}"${on ? " selected" : ""}>${n}</option>`;
    return `<div class="rbar"><label><span>${T("rWhat")}</span><select id="rcat">${CATS.filter(([k]) => C().places.some(p => has(p, k))).map(([k, n]) => opt(k, k === "alle" ? T("rAll") : t(n), k === rand.cat)).join("")}</select></label>
    <label><span>${T("rWhere")}</span><select id="rreg">${opt("", T("rAny"), !rand.reg)}${C().regions.map(r => opt(r[0], t(r[1]), r[0] === rand.reg)).join("")}</select></label>
    <div class="rnum" role="group" aria-label="${T("rNum")}">${[1, 3, 5].map(n => `<button id="rn-${n}" data-rn="${n}" aria-pressed="${n === rand.n}">${n === 1 ? T("rOne") : T("rMany").replace("{}", n)}</button>`).join("")}</div>
    <button class="btn" id="rgo">${T("rGo")}</button></div><div class="rres" id="rres" aria-live="polite">${result(rand.list, rand.n)}</div>`;
  }
  if (quiz.best) return winner(quiz.best);
  const left = quiz.pools.at(-1), n = left.length, faces = left.filter(k => !NOPHOTO.includes(k)), step = Math.max(1, Math.floor(faces.length / 6));
  if (quiz.duel) return `<div class="qbox duel"><div class="qtop"><span>${T("qDuel")}</span><button id="qback">${T("qBack")}</button></div><h2 id="qtitle" tabindex="-1">${T("qWhich")}</h2><div class="pair">${quiz.duel.slice(0, 2).map(k => `<button data-win="${k}">${pic(k, "", true)}<span><b>${esc(place(k)[2])}</b>${esc(t(place(k)[10]))}</span></button>`).join("")}</div>${canSkip() ? `<button class="qskip" id="qnone">${T("qNone")}</button>` : ""}</div>`;
  const F = fragen(), i = quiz.order.length, [key, q, A] = F[i], bild = key === "lust" && QUIZBILD[city];
  return `<div class="qbox breit"><div class="qtop"><span>${T("qStep").replace("{}", i + 1).replace("{}", F.length)}</span>${i ? `<button id="qback">${T("qBack")}</button>` : ""}</div><progress max="${F.length}" value="${i + 1}" aria-hidden="true"></progress><h2 id="qtitle" tabindex="-1">${t(q)}</h2><div class="qans${bild ? " bild" : ""}">${A.map(([k, a, x]) => `<button data-ans="${k}">${bild ? pic(bild[k], "", true, "(max-width:700px) 45vw, 260px") : ""}<b>${t(a)}</b><span>${t(x)}</span></button>`).join("")}</div><button class="qskip" data-ans="egal">${T("qSkip")}</button>
  ${bild ? "" : `<div class="qleft"><p role="status">${T("qLeft").replace("{}", n)}</p><div>${[...Array(Math.min(6, faces.length))].map((_, j) => pic(faces[j * step], "", false, "(max-width:700px) 30vw, 220px")).join("")}</div></div>`}</div>`;
}
function quizView(focus) {
  quiz ||= newQuiz(0);
  Karte.park();
  $("mode").innerHTML = TEXT.modes.map((m, i) => `<button id="mode-${i}" data-mode="${i}" aria-pressed="${i === quiz.mode}">${t(m)}</button>`).join("");
  $("quizbox").innerHTML = quizHtml();
  if ($("qmap")) { if (quiz.mode) { if (rand.list.length) Karte.show($("qmap"), { city, stops: rand.list }); } else Karte.show($("qmap"), { city, stops: $("qmap").dataset.r.split(" ") }); }
  if (focus) $(focus)?.focus({ preventScroll: true });
}
document.addEventListener("click", e => {
  if (route.page !== "quiz") return;
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.mode) { quiz.mode = +b.dataset.mode; quizView("mode-" + quiz.mode); }
  else if (b.dataset.rn) { rand.n = +b.dataset.rn; roll(); quizView("rn-" + rand.n); }
  else if (b.id === "rgo") { roll(); quizView("rgo"); }
  else if (b.dataset.ans || b.dataset.win || b.id === "qnone" || b.id === "qback" || b.id === "qagain") {
    if (b.dataset.ans) answer(b.dataset.ans);
    else if (b.dataset.win) choose(b.dataset.win);
    else if (b.id === "qnone") { quiz.out.push(...quiz.duel.slice(0, 2)); duels(); }
    else if (b.id === "qback") { quiz.duel = null; quiz.won = []; quiz.out = []; delete quiz.ans[quiz.order.pop()]; quiz.pools.pop(); }
    else quiz = newQuiz(0);
    quizView("qtitle");
    if ($("qtitle").getBoundingClientRect().top < 70) $("mode").scrollIntoView();
  }
});
document.addEventListener("change", e => {
  if (e.target.id === "rcat") rand.cat = e.target.value; else if (e.target.id === "rreg") rand.reg = e.target.value; else return;
  roll(); quizView(e.target.id);
});

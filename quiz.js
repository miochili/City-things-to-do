// Quiz und Zufallsfinder (Seite „quiz“)
let quiz = null; // wird beim ersten Öffnen angelegt
let rand = { cat: "alle", reg: "", n: 3, list: [] };
function roll() {
  const reg = C().regions.find(r => r[0] === rand.reg);
  const pool = C().places.filter(p => !shut(p[0]) && has(p, rand.cat) && (!reg || reg[3].split(" ").includes(p[0]))).map(p => p[0]);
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
const newQuiz = mode => ({ mode, ans: [], pools: [C().places.map(p => p[0]).filter(k => !shut(k))], duel: null, won: [], best: null });
function fits(p, i, a) { // 0 bis 1: wie gut ein Ort zu Antwort a auf Frage i passt
  const tag = x => p[1].split(" ").includes(x), some = (...x) => x.some(tag);
  if (i === 0) return ({ alt: some("kirche", "burg", "unter"), kunst: some("kunst", "gaudi"), blick: some("blick", "natur"), leben: some("platz", "lokal") }[a]) ? 1 : 0;
  if (i === 1) { const known = C().top.includes(p[0]) || C().regions.some(r => r[3].split(" ").slice(0, 6).includes(p[0])) && !tag("geheim"); return { top: C().top.includes(p[0]) ? 1 : known ? .7 : 0, geheim: tag("streng") ? 1 : tag("geheim") ? .8 : 0, mix: known || tag("geheim") ? .8 : .5 }[a]; }
  if (i === 2) return { familie: tag("familie") ? 1 : some("unter", "natur", "platz") ? .7 : .2, paar: some("blick", "natur") ? 1 : some("geheim", "burg", "gaudi") ? .7 : .4, freunde: some("lokal", "platz") ? 1 : some("unter", "blick") ? .8 : .4, allein: some("kunst", "kirche") ? 1 : some("geheim", "natur") ? .8 : .5 }[a];
  if (i === 3) return a === "0" ? +(p[8] === 0) : a === "12" ? +(p[8] !== "var" && p[8] <= 12) : 1;
  if (i === 4) { const h = hoursOf(p); return a === "kurz" ? +(h <= .5) : a === "mittel" ? (h >= .5 && h <= 1.25 ? 1 : 0) : +(h >= 1); }
  const m = way(base().p, GEO[p[0]], p[0]).min; return a === "nah" ? (m <= 15 ? 1 : m <= 25 ? .6 : 0) : a === "mittel" ? +(m <= 40) : 1;
}
const total_ = k => { const p = place(k); return quiz.ans.reduce((s, a, i) => s + fits(p, i, a), 0) / Math.max(1, quiz.ans.length) + (NOPHOTO.includes(k) ? -.2 : 0) + (C().top.includes(k) && quiz.ans[1] !== "geheim" ? .05 : 0); };
function answer(a) {
  const i = quiz.ans.length, pool = quiz.pools.at(-1);
  quiz.ans.push(a);
  let next = pool.filter(k => fits(place(k), i, a) >= .5);
  if (i === 3 && !next.length) next = C().places.filter(p => !shut(p[0]) && fits(p, 3, a)).map(p => p[0]).sort((x, y) => total_(y) - total_(x)).slice(0, 4); // der Preis gilt streng
  else if (next.length < 3 && i !== 3) next = [...pool].sort((x, y) => total_(y) - total_(x)).slice(0, 4); // nichts passt ganz: die besten behalten
  quiz.pools.push(next);
  if (next.length <= 4 || quiz.ans.length === QUIZ.length) duels();
}
function duels() { // vier starke Kandidaten, etwas gemischt, damit nicht immer dieselben kommen
  const L = quiz.pools.at(-1).map(k => [total_(k) + Math.random() * .12, k]).sort((a, b) => b[0] - a[0]).slice(0, 4).map(x => x[1]);
  quiz.duel = L.length > 2 ? [L[0], L[3] || null, L[1], L[2]].filter(Boolean) : L; quiz.won = [];
  if (quiz.duel.length === 1) quiz.best = quiz.duel[0];
}
function choose(k) {
  quiz.won.push(k); quiz.duel = quiz.duel.slice(2);
  if (quiz.duel.length < 2) { quiz.duel = [...quiz.won, ...quiz.duel]; quiz.won = []; if (quiz.duel.length === 1) quiz.best = quiz.duel[0]; }
}
function winner(k) {
  const p = place(k), W = WISSEN[k], n = Math.max(60, Math.min(99, Math.round(100 * quiz.ans.reduce((s, a, i) => s + fits(p, i, a), 0) / quiz.ans.length)));
  return `<div class="won"><figure>${pic(k, p[2], true)}</figure><div><p class="stat">${T("qOne")}</p><h2 id="qtitle" tabindex="-1">${esc(p[2])}</h2><p><b>${T("qMatch").replace("{}", n)}</b></p><p class="lead">${esc(t(p[10]))}</p>${W ? `<p><b>${T("know")}</b> ${esc(t(W))}</p>` : ""}<p><b>${T("tip")}:</b> ${esc(t(p[11]))}</p>
  <p class="meta"><span>${wayText(k)} (${T("wFrom")} ${esc(baseName())})</span><span>${dur(p[7])}</span><span>${price(p[8])}</span></p>
  <div class="dact"><a class="btn" href="${url("ort", k)}">${T("details")}</a>${ext(baseUrl(stop(k), "transit"), T("goThere"))}${pickBtn(k, p[2])}<button class="btn line" id="qagain">${T("qAgain")}</button></div></div></div><div class="minimap" id="qmap"></div>`;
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
  if (quiz.duel) return `<div class="qbox duel"><div class="qtop"><span>${T("qDuel")}</span><button id="qback">${T("qBack")}</button></div><h2 id="qtitle" tabindex="-1">${T("qWhich")}</h2><div class="pair">${quiz.duel.slice(0, 2).map(k => `<button data-win="${k}">${pic(k, "", true)}<span><b>${esc(place(k)[2])}</b>${esc(t(place(k)[10]))}</span></button>`).join("")}</div></div>`;
  const i = quiz.ans.length, [q, A] = QUIZ[i];
  return `<div class="qbox breit"><div class="qtop"><span>${T("qStep").replace("{}", i + 1).replace("{}", QUIZ.length)}</span>${i ? `<button id="qback">${T("qBack")}</button>` : ""}</div><progress max="${QUIZ.length}" value="${i + 1}" aria-hidden="true"></progress><h2 id="qtitle" tabindex="-1">${t(q)}</h2><div class="qans">${A.map(([k, a, x]) => `<button data-ans="${k}"><b>${t(a)}</b><span>${t(x)}</span></button>`).join("")}</div>
  <div class="qleft"><p role="status">${T("qLeft").replace("{}", n)}</p><div>${[...Array(Math.min(6, faces.length))].map((_, j) => pic(faces[j * step], "", false, "(max-width:700px) 30vw, 220px")).join("")}</div></div></div>`;
}
function quizView(focus) {
  quiz ||= newQuiz(0);
  Karte.park();
  $("mode").innerHTML = TEXT.modes.map((m, i) => `<button id="mode-${i}" data-mode="${i}" aria-pressed="${i === quiz.mode}">${t(m)}</button>`).join("");
  $("quizbox").innerHTML = quizHtml();
  if ($("qmap")) { if (quiz.mode) { if (rand.list.length) Karte.show($("qmap"), { city, stops: rand.list }); } else Karte.show($("qmap"), { city, points: C().places.map(p => p[0]), sel: quiz.best, center: quiz.best, zoom: 15.2, home: true }); }
  if (focus) $(focus)?.focus({ preventScroll: true });
}
document.addEventListener("click", e => {
  if (route.page !== "quiz") return;
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.mode) { quiz.mode = +b.dataset.mode; quizView("mode-" + quiz.mode); }
  else if (b.dataset.rn) { rand.n = +b.dataset.rn; roll(); quizView("rn-" + rand.n); }
  else if (b.id === "rgo") { roll(); quizView("rgo"); }
  else if (b.dataset.ans || b.dataset.win || b.id === "qback" || b.id === "qagain") {
    if (b.dataset.ans) answer(b.dataset.ans);
    else if (b.dataset.win) choose(b.dataset.win);
    else if (b.id === "qback") { quiz.duel = null; quiz.won = []; quiz.ans.pop(); quiz.pools.pop(); }
    else quiz = newQuiz(0);
    quizView("qtitle");
    if ($("qtitle").getBoundingClientRect().top < 70) $("mode").scrollIntoView();
  }
});
document.addEventListener("change", e => {
  if (e.target.id === "rcat") rand.cat = e.target.value; else if (e.target.id === "rreg") rand.reg = e.target.value; else return;
  roll(); quizView(e.target.id);
});

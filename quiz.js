// Quiz und Zufallsfinder (Seite „quiz“)
let rand = { cat: "alle", reg: "", n: 3, list: [] };
let quiz = { mode: 0, ans: [], list: null, match: null };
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
}
// Ergebnis von Quiz und Zufall: Orte in Wegreihenfolge mit Gehzeiten und Route
function result(L, n, match) {
  if (!L.length) return `<p class="none">${T("rNone")}</p>`;
  const way = length(L);
  return `<ol class="n${L.length < 3 ? 3 : L.length}">${L.map((k, i) => {
    const p = place(k), r = regionOf(k);
    return `<li>${i ? `<span class="leg">${T("walk").replace("{}", mins(km(L[i - 1], k)))}</span>` : ""}<a class="rcard" href="${url("ort", k)}">${pic(k, "")}<span>${match ? `<i>${T("qMatch").replace("{}", match[k])}</i>` : ""}<b>${esc(p[2])}</b><small>${[t(r[1]), dur(p[7]), price(p[8])].filter(Boolean).join(", ")}</small><em>${esc(t(p[10]))}</em></span></a></li>`;
  }).join("")}</ol>
  <div class="rfoot"><p>${L.length > 1 ? T("total").replace("{}", num(way.toFixed(1))).replace("{}", mins(way)) : ""}${L.length < n ? " " + T("rFew") : ""}</p>${match ? `<button class="btn line" id="qagain">${T("qAgain")}</button>` : ""}<button class="btn line" data-saveall="${L.join(" ")}">${T("rSave")}</button><a class="btn" href="${routeUrl(L)}" target="_blank" rel="noopener">${T(L.length > 1 ? "rMap" : "goThere")}</a></div><div class="minimap" id="qmap"></div>`;
}
function quizScore(p) { // Prozent, wie gut ein Ort zu den Antworten passt
  const [topic, fame, who, budget] = quiz.ans, tag = x => p[1].split(" ").includes(x), some = (...x) => x.some(tag);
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
function quizHtml() {
  if (quiz.mode === 1) {
    if (!rand.list.length) roll();
    const opt = (v, n, on) => `<option value="${v}"${on ? " selected" : ""}>${n}</option>`;
    return `<div class="rbar"><label><span>${T("rWhat")}</span><select id="rcat">${CATS.filter(([k]) => C().places.some(p => has(p, k))).map(([k, n]) => opt(k, k === "alle" ? T("rAll") : t(n), k === rand.cat)).join("")}</select></label>
    <label><span>${T("rWhere")}</span><select id="rreg">${opt("", T("rAny"), !rand.reg)}${C().regions.map(r => opt(r[0], t(r[1]), r[0] === rand.reg)).join("")}</select></label>
    <div class="rnum" role="group" aria-label="${T("rNum")}">${[1, 3, 5].map(n => `<button id="rn-${n}" data-rn="${n}" aria-pressed="${n === rand.n}">${n === 1 ? T("rOne") : T("rMany").replace("{}", n)}</button>`).join("")}</div>
    <button class="btn" id="rgo">${T("rGo")}</button></div><div class="rres" id="rres" aria-live="polite">${result(rand.list, rand.n)}</div>`;
  }
  if (quiz.list) return `<div class="rres"><h2 id="qtitle" tabindex="-1">${T("qResult")}</h2>${result(quiz.list, 0, quiz.match)}</div>`;
  const i = quiz.ans.length, [q, A] = QUIZ[i];
  return `<div class="qbox"><div class="qtop"><span>${T("qStep").replace("{}", i + 1).replace("{}", QUIZ.length)}</span>${i ? `<button id="qback">${T("qBack")}</button>` : ""}</div><progress max="${QUIZ.length}" value="${i + 1}" aria-hidden="true"></progress><h2 id="qtitle" tabindex="-1">${t(q)}</h2><div class="qans">${A.map(([k, a, x]) => `<button data-ans="${k}"><b>${t(a)}</b><span>${t(x)}</span></button>`).join("")}</div></div>`;
}
function quizView(focus) {
  Karte.park();
  $("mode").innerHTML = TEXT.modes.map((m, i) => `<button id="mode-${i}" data-mode="${i}" aria-pressed="${i === quiz.mode}">${t(m)}</button>`).join("");
  $("quizbox").innerHTML = quizHtml();
  const L = quiz.mode ? rand.list : quiz.list;
  if ($("qmap") && L.length) Karte.show($("qmap"), { city, stops: L });
  if (focus) $(focus)?.focus({ preventScroll: true });
}
document.addEventListener("click", e => {
  if (route.page !== "quiz") return;
  const b = e.target.closest("button");
  if (!b) return;
  if (b.dataset.mode) { quiz.mode = +b.dataset.mode; quizView("mode-" + quiz.mode); }
  else if (b.dataset.rn) { rand.n = +b.dataset.rn; roll(); quizView("rn-" + rand.n); }
  else if (b.id === "rgo") { roll(); quizView("rgo"); }
  else if (b.dataset.ans || b.id === "qback" || b.id === "qagain") {
    if (b.dataset.ans) { quiz.ans.push(b.dataset.ans); if (quiz.ans.length === QUIZ.length) quizResult(); }
    else if (b.id === "qback") quiz.ans.pop();
    else quiz = { mode: 0, ans: [], list: null, match: null };
    quizView("qtitle");
    if ($("qtitle").getBoundingClientRect().top < 70) $("mode").scrollIntoView();
  }
});
document.addEventListener("change", e => {
  if (e.target.id === "rcat") rand.cat = e.target.value; else if (e.target.id === "rreg") rand.reg = e.target.value; else return;
  roll(); quizView(e.target.id);
});

// Alltag auf der Reise: Wetter, Abende, Toiletten, Wege ohne Stufen, Kosten, Packliste und Sprache
const AT = { // Texte dieser Datei: Deutsch, Englisch, Spanisch
  heute: ["Heute", "Today", "Hoy"], regenW: ["Regen wahrscheinlich", "Rain likely", "Lluvia probable"], trocken: ["meist trocken", "mostly dry", "casi sin lluvia"],
  hWetter: ["Das Wetter in {}", "Weather in {}", "El tiempo en {}"], quelle: ["Vorhersage von Open-Meteo. Sie wird beim Öffnen der Seite dort abgefragt.", "Forecast by Open-Meteo, requested from them when you open the page.", "Previsión de Open-Meteo, consultada al abrir la página."],
  vor: ["Für {} ist Regen angesagt.", "Rain is forecast for {}.", "Se prevé lluvia para {}."], vorB: ["Auf Regenprogramm umstellen", "Switch to the rain plan", "Cambiar al plan de lluvia"], zumPlan: ["Regentag planen", "Plan a rainy day", "Planear un día de lluvia"],
  hAbend: ["Wenn es Abend wird", "When evening comes", "Cuando cae la noche"], pAbend: ["Bars mit Geschichte, Livemusik und schöne Plätze für den Sonnenuntergang.", "Bars with history, live music and lovely spots for sunset.", "Bares con historia, música en directo y buenos sitios para la puesta de sol."],
  hBars: ["Bars und Musik", "Bars and music", "Bares y música"], hSonne: ["Sonnenuntergang", "Sunset", "Puesta de sol"], hWalk: ["Spaziergang am Abend", "Evening walk", "Paseo nocturno"], hHeim: ["Gut zu wissen", "Good to know", "Conviene saber"],
  hPrak: ["Praktisch unterwegs", "Practical help", "Ayuda práctica"], pPrak: ["Toiletten in der Nähe, Wege ohne Stufen, Reisekosten, Packliste und wichtige Sätze.", "Toilets nearby, step-free routes, trip costs, packing list and useful phrases.", "Baños cercanos, rutas sin escalones, gastos, equipaje y frases útiles."],
  wc: ["Toiletten", "Toilets", "Baños"], frei: ["Ohne Stufen", "Step-free", "Sin escalones"], geld: ["Kosten", "Costs", "Gastos"], pack: ["Packliste", "Packing", "Equipaje"], wort: ["Sprache", "Phrases", "Frases"],
  wcH: ["Die nächsten öffentlichen Toiletten", "Nearest public toilets", "Los baños públicos más cercanos"], wcVon: ["Gemessen ab: {}", "Measured from: {}", "Medido desde: {}"], wcHier: ["Von meinem Standort", "From my location", "Desde mi ubicación"], hierW: ["dein Standort", "your location", "tu ubicación"],
  wcBei: ["Bei {}", "Near {}", "Junto a {}"], wcN: ["{} Toiletten und {} Trinkbrunnen auf der Karte", "{} toilets and {} drinking fountains on the map", "{} baños y {} fuentes de agua potable en el mapa"], wasser: ["Trinkwasser", "Drinking water", "Agua potable"], hin_: ["Hinführen", "Take me there", "Llévame"],
  wcStand: ["Standorte aus OpenStreetMap. Öffnungszeiten und Preise sind dort oft nicht eingetragen.", "Locations from OpenStreetMap, which often lacks opening hours and prices.", "Ubicaciones de OpenStreetMap, que a menudo no indica horarios ni precios."], tipps: ["Tipps", "Tips", "Consejos"],
  flach: ["Flach und bequem", "Flat and easy", "Llano y cómodo"], steil: ["Viele Stufen oder steil", "Lots of steps or steep", "Muchos escalones o cuesta"], roll: ["Mit dem Rollstuhl zugänglich", "Wheelchair accessible", "Accesible en silla de ruedas"], rollP: ["Laut OpenStreetMap. Vor dem Besuch am besten kurz anrufen, Aufzüge fallen manchmal aus.", "According to OpenStreetMap. Best to call ahead, lifts are sometimes out of order.", "Según OpenStreetMap. Mejor llamar antes: los ascensores a veces fallan."],
  kP: ["Grobe Schätzung zum Planen. Flug und Kurtaxe fehlen, die Preise kannst du anpassen.", "A rough estimate for planning. Flights and tourist tax are not included, and you can adjust the figures.", "Estimación para planificar. Sin vuelos ni tasa turística; puedes ajustar las cifras."],
  kLeute: ["Personen", "People", "Personas"], kTage: ["Tage", "Days", "Días"], kHotel: ["Hotel pro Nacht und Zimmer, €", "Hotel per night and room, €", "Hotel por noche y habitación, €"], kZimmer: ["Zimmer", "Rooms", "Habitaciones"], kStil: ["Essen und Ausgehen", "Food and going out", "Comer y salir"],
  stile: [["Sparsam", "Budget", "Económico"], ["Normal", "Normal", "Normal"], ["Großzügig", "Generous", "Generoso"]], kEssen: ["Essen und Trinken", "Food and drink", "Comida y bebida"], kFahrt: ["Bus, Metro und Flughafen", "Bus, metro and airport", "Bus, metro y aeropuerto"], kEin: ["Eintritte", "Tickets", "Entradas"], kEinM: ["Eintritte aus deiner Merkliste", "Tickets from your saved list", "Entradas de tu lista"], kNacht: ["Hotel, {} Nächte", "Hotel, {} nights", "Hotel, {} noches"], kSumme: ["Zusammen", "Total", "Total"], kPro: ["pro Person", "per person", "por persona"],
  pP: ["Abhaken, was schon im Koffer ist. Die Liste passt sich dem Monat deiner Reise an und bleibt auf diesem Gerät.", "Tick off what is already packed. The list adapts to the month of your trip and stays on this device.", "Marca lo que ya está en la maleta. La lista se adapta al mes del viaje y se queda en este dispositivo."], pN: ["{} von {} eingepackt", "{} of {} packed", "{} de {} en la maleta"], pLeer: ["Alles zurücksetzen", "Reset all", "Reiniciar"],
  sP: ["Tippe auf den Lautsprecher, um einen Satz zu hören.", "Tap the speaker to hear a phrase.", "Toca el altavoz para escuchar una frase."], hoer: ["Anhören", "Listen", "Escuchar"], mehrW: ["Mehr Sätze zum Anhören", "More phrases to listen to", "Más frases para escuchar"], veg: ["Vegetarisch essen", "Vegetarian food", "Comida vegetariana"]
};
const A_ = (k, ...w) => w.reduce((s, x) => s.replace("{}", x), t(AT[k]));

// ---------- Wetter: Vorhersage für beide Städte, höchstens einmal pro Stunde geladen ----------
const Wetter = (() => {
  const URL_ = c => `https://api.open-meteo.com/v1/forecast?latitude=${c === "neapel" ? "40.85&longitude=14.25" : "41.39&longitude=2.17"}&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,precipitation_probability_max&timezone=Europe%2F${c === "neapel" ? "Rome" : "Madrid"}&forecast_days=14`;
  const store = {}, wait = {}, bad = {};
  const BILD = { sonne: '<circle cx="12" cy="12" r="4.500"/><path d="M12 2.500V5M12 19v2.500M2.500 12H5M19 12h2.500M5.300 5.300 7 7M17 17l1.700 1.700M18.700 5.300 17 7M7 17l-1.700 1.700"/>', wolke: '<path d="M7 18.500a4.500 4.500 0 1 1 .8-8.900 5.500 5.500 0 0 1 10.600 1.700A3.700 3.700 0 0 1 18 18.500z"/>', regen: '<path d="M7 14.500a4 4 0 1 1 .7-7.900 5 5 0 0 1 9.600 1.500 3.300 3.300 0 0 1-.3 6.400zM8 18l-1 2.500M12.500 18l-1 2.500M17 18l-1 2.500"/>' };
  function lesen(c) {
    if (!store[c]) try { const x = JSON.parse(load("reise-wetter-" + c)); if (x?.d?.time) store[c] = x; } catch {}
    return store[c] && Date.now() - store[c].z < 864e5 ? store[c] : null; // älter als ein Tag: nicht mehr zeigen
  }
  async function holen(c) {
    const x = lesen(c);
    if (x && Date.now() - x.z < 36e5 || wait[c] || Date.now() - (bad[c] || 0) < 6e4) return;
    wait[c] = true;
    try {
      const r = await fetch(URL_(c), { signal: AbortSignal.timeout?.(9000), referrerPolicy: "no-referrer", credentials: "omit" });
      const d = r.ok && (await r.json()).daily;
      if (!d?.time?.length) throw 0;
      store[c] = { z: Date.now(), d }; save("reise-wetter-" + c, JSON.stringify(store[c]));
    } catch { bad[c] = Date.now(); }
    wait[c] = false;
    if (c === city) fuellen();
  }
  function tag(s) { // s: JJJJMMTT
    const d = lesen(city)?.d, i = d ? d.time.findIndex(x => x.replace(/-/g, "") === s) : -1;
    if (i < 0 || d.temperature_2m_max[i] == null) return null;
    const mm = d.precipitation_sum[i] || 0, p = d.precipitation_probability_max[i], regen = mm >= 1.5 && (p == null || p >= 45), code = d.weather_code[i];
    return { s, hi: Math.round(d.temperature_2m_max[i]), lo: Math.round(d.temperature_2m_min[i]), regen, p, bild: BILD[regen || code >= 51 && mm >= .5 ? "regen" : code <= 1 ? "sonne" : "wolke"] };
  }
  const ab = n => { const d = new Date(); d.setDate(d.getDate() + n); return iso(d); };
  const woche = n => [...Array(n)].map((_, i) => tag(ab(i))).filter(Boolean);
  const name = (s, w = "short") => s === ab(0) ? A_("heute") : new Intl.DateTimeFormat(lang, { weekday: w }).format(asDate(s));
  const leiste = n => { const W = woche(n); return W.length ? `<ul class="wleiste">${W.map(w => `<li${w.regen ? ' class="nass"' : ""}><b>${name(w.s)}</b>${svg(w.bild)}<span>${w.hi}° <small>${w.lo}°</small></span><em>${w.p == null ? "" : w.p + " %"}</em>${w.regen ? `<span class="vh">${A_("regenW")}</span>` : ""}</li>`).join("")}</ul>` : ""; };
  const plaene = () => [...Array(plan.d)].map((_, i) => { const d = asDate(plan.date); d.setDate(d.getDate() + i); return [i, tag(iso(d))]; }).filter(([i, w]) => w?.regen && !plan.regen.includes(i));
  function fuellen() {
    for (const el of document.querySelectorAll("[data-wetter]")) {
      const art = el.dataset.wetter, W = woche(7);
      if (!W.length) { el.innerHTML = ""; continue; }
      if (art === "start") {
        const h = W[0], n = W.find(w => w.regen);
        el.innerHTML = `<div class="wstart">${svg(h.bild)}<p><b>${name(h.s)} ${h.hi}°</b> <span>${n ? (n === h ? A_("regenW") : A_("vor", name(n.s, "long"))) : A_("trocken")}</span></p>${n ? `<a href="${url("regen")}">${T("regenB")}</a>` : `<a href="${url("regen")}">${A_("hWetter", t(C().name))}</a>`}</div>`;
      } else if (art === "woche") el.innerHTML = `<h2 class="h3">${A_("hWetter", t(C().name))}</h2>${leiste(7)}<p class="note">${A_("quelle")}</p>`;
      else if (art === "plan") {
        const R = plaene();
        el.innerHTML = R.length ? `<div class="wvor">${svg(BILD.regen)}<p>${A_("vor", R.map(([, w]) => name(w.s, "long")).join(", "))}</p><button class="btn" data-wregen="${R.map(x => x[0]).join(",")}">${A_("vorB")}</button></div>` : "";
      } else { const w = tag(art); el.innerHTML = w ? `${svg(w.bild)}${w.hi}°` : ""; }
    }
  }
  return { nachSeite() { if (!document.querySelector("[data-wetter]")) return; fuellen(); holen(city); }, tag, fuellen };
})();

// ---------- Abende ----------
const ABENDTIPPS = {
  neapel: [
    [["Aperitivo", "Aperitivo", "Aperitivo"], ["Ab etwa 18 Uhr gibt es zum Getränk oft kleine Häppchen. Zu Abend essen die meisten erst ab 20 Uhr.", "From around 6 pm, drinks often come with small snacks. Most people have dinner after 8 pm.", "Desde las 18 h, la bebida suele venir con algo de picar. La mayoría cena a partir de las 20 h."]],
    [["Wo etwas los ist", "Where it is lively", "Dónde hay ambiente"], ["Piazza Bellini und die Altstadt sind lässig und günstig, Chiaia ist schicker, in den Quartieri Spagnoli trinkst du auf der Gasse.", "Piazza Bellini and the old town are relaxed and cheap, Chiaia is smarter, and in the Quartieri Spagnoli you drink out in the lanes.", "Piazza Bellini y el centro son informales y baratos, Chiaia es más elegante y en los Quartieri Spagnoli se bebe en la calle."]],
    [["Nach Hause", "Getting home", "Volver"], ["Die Metro fährt meist nur bis etwa 23 Uhr. Danach ein offizielles weißes Taxi nehmen und nach dem Festpreis fragen.", "The metro usually runs only until about 11 pm. After that take an official white taxi and ask for the fixed fare.", "El metro suele funcionar solo hasta las 23 h. Después, toma un taxi blanco oficial y pide la tarifa fija."]]
  ],
  barcelona: [
    [["Spät essen", "Late dinners", "Cenar tarde"], ["Restaurants füllen sich erst ab 21 Uhr. Vorher sind Tapas und ein Wermut genau richtig.", "Restaurants only fill up after 9 pm. Before that, tapas and a vermouth are just right.", "Los restaurantes se llenan a partir de las 21 h. Antes, unas tapas y un vermut."]],
    [["Wo etwas los ist", "Where it is lively", "Dónde hay ambiente"], ["Im Born und in Gràcia sitzt du gemütlich an kleinen Plätzen. Im Raval und im Gotischen Viertel sind die alten Bars und Musikkeller.", "El Born and Gràcia are cosy, with little squares. The old bars and music cellars are in El Raval and the Gothic Quarter.", "El Born y Gràcia son acogedores, con plazas pequeñas. Los bares antiguos y sótanos de música están en el Raval y el Gótico."]],
    [["Nach Hause", "Getting home", "Volver"], ["Die Metro fährt werktags bis Mitternacht, freitags bis 2 Uhr und samstags die ganze Nacht. Sonst helfen Nachtbusse (N) und Taxis.", "The metro runs until midnight on weekdays, until 2 am on Fridays and all night on Saturdays. Otherwise there are night buses (N) and taxis.", "El metro funciona hasta medianoche entre semana, hasta las 2 h los viernes y toda la noche los sábados. Si no, hay autobuses nocturnos (N) y taxis."]],
    [["Auf Taschen achten", "Watch your bags", "Cuidado con el bolso"], ["An der Rambla und in vollen Gassen Handy und Geldbeutel vorne tragen.", "On La Rambla and in crowded lanes keep phone and wallet in front of you.", "En la Rambla y calles llenas, lleva el móvil y la cartera delante."]]
  ]
};
const abendOrte = () => C().places.filter(p => p[1].split(" ").includes("abend") && !shut(p[0]));
const tippBlock = L => `<div class="tips">${L.map(([a, b]) => `<div><h3>${t(a)}</h3><p>${t(b)}</p></div>`).join("")}</div>`;
PAGES.abend = () => {
  const B = abendOrte().sort((a, b) => km("start", a[0]) - km("start", b[0])), S = IDEEN[city].find(x => x[0] === "sonne"), Q = C().touren.filter(q => q[4].split(" ").includes("abend"));
  return `<section class="band">${head(A_("hAbend"), A_("pAbend"))}<h2 class="h3">${A_("hBars")}</h2><div class="cards">${B.map(card).join("")}</div></section>
  ${S ? `<section class="band soft"><div class="head"><h2>${A_("hSonne")}</h2><p>${t(S[2])}</p></div><div class="near vier hierauf">${offen(S[3]).filter(k => !NOPHOTO.includes(k)).slice(0, 4).map(place).map(p => `<a href="${url("ort", p[0])}">${pic(p[0], "", false, KLEIN)}<b>${esc(p[2])}</b><span>${[dur(p[7]), price(p[8])].filter(Boolean).join(", ")}</span></a>`).join("")}</div><p class="tact mt"><a class="btn line" href="#${city}-idee-sonne">${T("all").replace("{}", offen(S[3]).length)}</a></p></section>` : ""}
  ${Q.length ? `<section class="band"><div class="head"><h2>${A_("hWalk")}</h2></div><div class="tours">${Q.map(tourCard).join("")}</div></section>` : ""}
  <section class="band soft"><div class="head"><h2>${A_("hHeim")}</h2></div>${tippBlock(ABENDTIPPS[city])}</section>`;
};

// ---------- Praktisch: fünf Reiter ----------
const REITER = ["wc", "frei", "geld", "pack", "wort"];
const paare = L => { const o = []; for (let i = 0; i < L.length; i += 2) o.push([L[i] / 1e4, L[i + 1] / 1e4]); return o; };
const meter = (a, b) => { const r = Math.PI / 180; return 6371e3 * Math.hypot((a[0] - b[0]) * r, (a[1] - b[1]) * r * Math.cos(a[0] * r)); };
let wcVonHier = false;
const wcStart = () => wcVonHier && here ? here : base().p;
const wcNah = () => { const s = wcStart(); return paare(ALLTAG_ORTE[city].wc).map(p => [meter(s, p) * 1.3, p]).sort((a, b) => a[0] - b[0]).slice(0, 6); };
const WCTIPPS = {
  neapel: [
    [["Im Café", "In a café", "En un café"], ["Am einfachsten: am Tresen einen Kaffee bestellen und nach „il bagno“ fragen.", "The easiest way: order a coffee at the bar and ask for “il bagno”.", "Lo más fácil: pide un café en la barra y pregunta por «il bagno»."]],
    [["Vor dem Bummeln", "Before you stroll", "Antes de pasear"], ["In der Altstadt gibt es wenige öffentliche Toiletten. Nutze die in Museen und am Hauptbahnhof.", "The old town has few public toilets. Use the ones in museums and at the main station.", "En el centro hay pocos baños públicos. Aprovecha los de los museos y la estación central."]],
    [["Immer dabei", "Always carry", "Lleva siempre"], ["Taschentücher und etwas Kleingeld einstecken.", "Take tissues and some change.", "Lleva pañuelos y algo de cambio."]]
  ],
  barcelona: [
    [["Am Strand und im Park", "On the beach and in parks", "En la playa y los parques"], ["An den Stränden und in vielen größeren Parks stehen öffentliche Toiletten.", "There are public toilets on the beaches and in many larger parks.", "Hay baños públicos en las playas y en muchos parques grandes."]],
    [["In Markthallen", "In market halls", "En los mercados"], ["Viele Markthallen und Einkaufszentren wie die Arenas haben Toiletten.", "Many market halls and shopping centres such as Arenas have toilets.", "Muchos mercados y centros comerciales como Arenas tienen baños."]],
    [["Wasser auffüllen", "Refill your bottle", "Rellena la botella"], ["Trinkbrunnen stehen in der ganzen Stadt. Auf der Karte sind sie blau.", "There are drinking fountains all over the city, shown in blue on the map.", "Hay fuentes de agua potable por toda la ciudad, en azul en el mapa."]]
  ]
};
const FREI = {
  neapel: { flach: "lungomare viatoledo comunale plebiscito umberto scarlatti mergellina bovio", steil: "petraio pedamentina sotterranea borbonica", tipps: [
    [["Altstadt", "Old town", "Centro histórico"], ["Die Gassen sind eng und mit unebenem Lavastein gepflastert. Für kleine Kinder ist eine Trage praktischer als der Kinderwagen.", "The lanes are narrow and paved with uneven lava stone. For small children a carrier is handier than a pram.", "Las calles son estrechas y con adoquines de lava irregulares. Para niños pequeños, mejor portabebés que carrito."]],
    [["Auf den Vomero", "Up to Vomero", "Subir al Vomero"], ["Nimm die Funicolare Centrale ab Via Toledo statt der Treppen. Vor dem Einsteigen kurz fragen, ob die Aufzüge laufen.", "Take the Funicolare Centrale from Via Toledo instead of the stairs. Ask first whether the lifts are working.", "Toma el Funicolare Centrale desde Via Toledo en vez de las escaleras. Pregunta antes si funcionan los ascensores."]],
    [["Metro", "Metro", "Metro"], ["Die Stationen liegen sehr tief, und Aufzüge und Rolltreppen fallen öfter aus. Mit Rollstuhl vorher bei ANM nachfragen.", "The stations are very deep, and lifts and escalators are often out of order. With a wheelchair, check with ANM first.", "Las estaciones son muy profundas y los ascensores y escaleras fallan a menudo. Con silla de ruedas, consulta antes a ANM."]],
    [["Museen", "Museums", "Museos"], ["In staatlichen Museen haben Menschen mit Behinderung und eine Begleitperson freien Eintritt. Nachweis mitnehmen.", "State museums are free for visitors with a disability and one companion. Bring proof.", "Los museos estatales son gratis para personas con discapacidad y un acompañante. Lleva el certificado."]]
  ] },
  barcelona: { flach: "b-passeig b-ciutadella b-barceloneta b-triomf b-ramblapoblenou b-ramblamar b-portolimpic b-rambla", steil: "b-bunkers b-guell b-castell b-aigues", tipps: [
    [["Metro", "Metro", "Metro"], ["Fast alle Stationen haben Aufzüge. Laut TMB fehlen sie noch an einigen, zum Beispiel Espanya, Urquinaona, Verdaguer, Plaça de Sants, Maragall und Ciutadella-Vila Olímpica.", "Almost all stations have lifts. According to TMB some still lack them, such as Espanya, Urquinaona, Verdaguer, Plaça de Sants, Maragall and Ciutadella-Vila Olímpica.", "Casi todas las estaciones tienen ascensor. Según TMB aún faltan en algunas, como Espanya, Urquinaona, Verdaguer, Plaça de Sants, Maragall y Ciutadella-Vila Olímpica."]],
    [["Bus", "Bus", "Autobús"], ["Stadtbusse haben einen niedrigen Einstieg und eine Rampe. Mit Kinderwagen oder Rollstuhl oft die einfachste Wahl.", "City buses have low floors and a ramp, often the easiest choice with a pram or wheelchair.", "Los autobuses urbanos tienen piso bajo y rampa: a menudo la mejor opción con carrito o silla de ruedas."]],
    [["Park Güell", "Park Güell", "Park Güell"], ["Der Weg von der Metro ist steil. Bequemer ist der Bus bis zum oberen Eingang.", "The walk from the metro is steep. The bus to the upper entrance is easier.", "El camino desde el metro es empinado. Es más cómodo el autobús hasta la entrada superior."]],
    [["Strand", "Beach", "Playa"], ["Holzstege führen an vielen Stellen bis nahe ans Wasser, und die Promenade ist durchgehend flach.", "Wooden walkways lead close to the water in many places, and the promenade is flat all the way.", "En muchos puntos hay pasarelas de madera hasta cerca del agua, y el paseo es llano."]]
  ] }
};
const KOSTEN = { neapel: { essen: [25, 45, 80], ein: [6, 14, 25], fahrt: 4, flug: 10, hotel: 100 }, barcelona: { essen: [32, 58, 100], ein: [8, 22, 38], fahrt: 6, flug: 15, hotel: 140 } }; // Euro je Person und Tag, grob geschätzt
let kosten = { p: 2, d: 3, z: 1, s: 1, h: {} };
try { kosten = { ...kosten, ...JSON.parse(load("reise-kosten") || "{}") }; } catch {}
function kostenTabelle() {
  const K = KOSTEN[city], { p, d, z, s } = kosten, h = kosten.h?.[city] ?? K.hotel, liste = picked[city].reduce((x, k) => x + (+place(k)?.[8] || 0), 0);
  const R = [[d > 1 ? A_("kNacht", d - 1) : "", h * z * (d - 1)], [A_("kEssen"), K.essen[s] * p * d], [A_("kFahrt"), (K.fahrt * d + K.flug) * p], [A_(liste ? "kEinM" : "kEin"), (liste || K.ein[s] * d) * p]].filter(x => x[0]), sum = R.reduce((a, x) => a + x[1], 0), f = n => new Intl.NumberFormat(lang, { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  return `<dl class="ktab">${R.map(([a, b]) => `<div><dt>${a}</dt><dd>${f(b)}</dd></div>`).join("")}<div class="ksum"><dt>${A_("kSumme")}</dt><dd>${f(sum)}<small>${f(sum / p)} ${A_("kPro")}</small></dd></div></dl>`;
}
// Packliste: [Kürzel, Text, Monate (leer = immer)]
const WARM = [5, 6, 7, 8, 9], KALT = [11, 12, 1, 2, 3], PACKEN = [
  [["Papiere und Geld", "Papers and money", "Documentos y dinero"], [["ausweis", ["Ausweis oder Pass", "ID card or passport", "DNI o pasaporte"]], ["karte", ["Bankkarte und etwas Bargeld", "Bank card and some cash", "Tarjeta y algo de efectivo"]], ["kasse", ["Krankenkassenkarte (EHIC)", "Health insurance card (EHIC)", "Tarjeta sanitaria europea"]], ["tickets", ["Tickets und Buchungen, auch offline gespeichert", "Tickets and bookings, saved offline too", "Entradas y reservas, también sin conexión"]]]],
  [["Kleidung", "Clothes", "Ropa"], [["schuhe", ["Bequeme Schuhe mit fester Sohle", "Comfortable shoes with firm soles", "Zapatos cómodos con suela firme"]], ["tuch", ["Tuch oder leichte Jacke für Kirchen (Schultern bedecken)", "Scarf or light jacket for churches (cover shoulders)", "Pañuelo o chaqueta ligera para iglesias (hombros cubiertos)"]], ["jacke", ["Warme Jacke und Pullover", "Warm jacket and jumper", "Abrigo y jersey"], KALT], ["bade", ["Badesachen und Handtuch", "Swimwear and towel", "Bañador y toalla"], WARM], ["hut", ["Hut oder Kappe", "Hat or cap", "Sombrero o gorra"], [4, 5, 6, 7, 8, 9, 10]]]],
  [["Für unterwegs", "For days out", "Para el día"], [["schirm", ["Regenjacke oder kleiner Schirm", "Rain jacket or small umbrella", "Chubasquero o paraguas"], [9, 10, 11, 12, 1, 2, 3, 4, 5]], ["creme", ["Sonnencreme und Sonnenbrille", "Sunscreen and sunglasses", "Crema solar y gafas de sol"]], ["flasche", ["Trinkflasche zum Auffüllen", "Refillable water bottle", "Botella rellenable"]], ["akku", ["Powerbank und Ladekabel", "Power bank and cable", "Batería externa y cable"]], ["tasche", ["Tasche mit Reißverschluss", "Bag with a zip", "Bolso con cremallera"]], ["taschen", ["Taschentücher und Handgel", "Tissues and hand gel", "Pañuelos y gel de manos"]]]],
  [["Gesundheit", "Health", "Salud"], [["medizin", ["Eigene Medikamente", "Your medication", "Tus medicamentos"]], ["pflaster", ["Blasenpflaster und Schmerzmittel", "Blister plasters and painkillers", "Tiritas para ampollas y analgésicos"]]]],
  [["Technik", "Tech", "Tecnología"], [["adapter", ["Steckdosen: Typ F passt in Spanien, in Italien oft nur schmale Stecker (Adapter mitnehmen)", "Sockets: type F in Spain, Italy often takes only narrow plugs (bring an adapter)", "Enchufes: tipo F en España; en Italia a menudo solo clavijas finas (lleva adaptador)"]], ["offline", ["Stadt in dieser App offline gespeichert", "City saved offline in this app", "Ciudad guardada sin conexión en esta app"]]]]
];
let gepackt = [];
try { gepackt = JSON.parse(load("reise-packen") || "[]"); } catch {}
const packMonat = () => (plan.date ? asDate(plan.date) : new Date()).getMonth() + 1;
const packListe = () => PACKEN.map(([n, L]) => [n, L.filter(x => !x[2] || x[2].includes(packMonat()))]).filter(x => x[1].length);
const packStand = () => { const L = packListe().flatMap(x => x[1]); return A_("pN", L.filter(x => gepackt.includes(x[0])).length, L.length); };
// Sätze: Italienisch, Katalanisch, Spanisch, Deutsch, Englisch
const SAETZE = [
  [["Höflich", "Polite", "Cortesía"], [["Buongiorno", "Bon dia", "Buenos días", "Guten Tag", "Good morning"], ["Buonasera", "Bona tarda", "Buenas tardes", "Guten Abend", "Good evening"], ["Grazie mille", "Moltes gràcies", "Muchas gracias", "Vielen Dank", "Thank you very much"], ["Mi scusi", "Perdoni", "Perdone", "Entschuldigung", "Excuse me"], ["Parla inglese?", "Parla anglès?", "¿Habla inglés?", "Sprechen Sie Englisch?", "Do you speak English?"], ["Non capisco", "No ho entenc", "No entiendo", "Ich verstehe nicht", "I don’t understand"]]],
  [["Essen", "Food", "Comer"], [["Un tavolo per due, per favore", "Una taula per a dos, si us plau", "Una mesa para dos, por favor", "Einen Tisch für zwei, bitte", "A table for two, please"], ["Il menù, per favore", "La carta, si us plau", "La carta, por favor", "Die Karte, bitte", "The menu, please"], ["Sono vegetariano / vegetariana", "Soc vegetarià / vegetariana", "Soy vegetariano / vegetariana", "Ich bin Vegetarier / Vegetarierin", "I’m vegetarian"], ["Sono allergico / allergica a …", "Soc al·lèrgic / al·lèrgica a …", "Soy alérgico / alérgica a …", "Ich bin allergisch gegen …", "I’m allergic to …"], ["Un bicchiere d’acqua del rubinetto", "Un got d’aigua de l’aixeta", "Un vaso de agua del grifo", "Ein Glas Leitungswasser", "A glass of tap water"], ["Il conto, per favore", "El compte, si us plau", "La cuenta, por favor", "Die Rechnung, bitte", "The bill, please"], ["Buonissimo!", "Boníssim!", "¡Buenísimo!", "Sehr lecker!", "Delicious!"]]],
  [["Unterwegs", "Getting around", "En camino"], [["Dov’è il bagno?", "On és el lavabo?", "¿Dónde está el baño?", "Wo ist die Toilette?", "Where is the toilet?"], ["Dov’è la metro?", "On és el metro?", "¿Dónde está el metro?", "Wo ist die Metro?", "Where is the metro?"], ["Due biglietti, per favore", "Dos bitllets, si us plau", "Dos billetes, por favor", "Zwei Fahrkarten, bitte", "Two tickets, please"], ["C’è un ascensore?", "Hi ha ascensor?", "¿Hay ascensor?", "Gibt es einen Aufzug?", "Is there a lift?"], ["A che ora chiude?", "A quina hora tanca?", "¿A qué hora cierra?", "Wann schließt es?", "What time does it close?"], ["È lontano a piedi?", "És lluny a peu?", "¿Está lejos a pie?", "Ist es zu Fuß weit?", "Is it far on foot?"]]],
  [["Einkaufen", "Shopping", "Compras"], [["Quanto costa?", "Quant costa?", "¿Cuánto cuesta?", "Wie viel kostet das?", "How much is it?"], ["Posso pagare con la carta?", "Puc pagar amb targeta?", "¿Puedo pagar con tarjeta?", "Kann ich mit Karte zahlen?", "Can I pay by card?"], ["Do solo un’occhiata", "Només estic mirant", "Solo estoy mirando", "Ich schaue nur", "I’m just looking"]]],
  [["Im Notfall", "Emergency", "Emergencia"], [["Aiuto!", "Ajuda!", "¡Ayuda!", "Hilfe!", "Help!"], ["Ho bisogno di un medico", "Necessito un metge", "Necesito un médico", "Ich brauche einen Arzt", "I need a doctor"], ["Dov’è la farmacia?", "On és la farmàcia?", "¿Dónde está la farmacia?", "Wo ist die Apotheke?", "Where is the pharmacy?"], ["Mi hanno rubato la borsa", "M’han robat la bossa", "Me han robado el bolso", "Mir wurde die Tasche gestohlen", "My bag has been stolen"], ["Chiami il 112, per favore", "Truqui al 112, si us plau", "Llame al 112, por favor", "Rufen Sie bitte die 112 an", "Please call 112"]]]
];
const LAUT = '<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4 4 0 0 1 0 6M18 6.500a7.500 7.500 0 0 1 0 11"/>', kannReden = "speechSynthesis" in window;
function sagen(text) {
  const u = new SpeechSynthesisUtterance(text.split(" / ")[0].replace(/…/g, "")); u.lang = city === "neapel" ? "it-IT" : "es-ES"; u.rate = .85;
  u.voice = speechSynthesis.getVoices().find(v => v.lang.replace("_", "-").startsWith(u.lang)) || null;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
}
const nahKarten = L => `<div class="near vier hierauf">${offen(L).filter(place).map(place).map(p => `<a href="${url("ort", p[0])}">${pic(p[0], "", false, KLEIN)}<b>${esc(p[2])}</b><span>${[dur(p[7]), price(p[8])].filter(Boolean).join(", ")}</span></a>`).join("")}</div>`;
const PRAK = {
  wc() {
    const A = ALLTAG_ORTE[city], von = wcVonHier && here ? A_("hierW") : baseName();
    return `<h2>${A_("wcH")}</h2><p class="from">${A_("wcVon", `<b>${esc(von)}</b>`)}</p><div class="tact"><button class="btn" id="wchier">${A_("wcHier")}</button></div>
    <div class="tgrid"><div class="minimap tall" id="slot"></div><ol class="wcliste">${wcNah().map(([m, p]) => { const n = C().places.filter(x => !/lokal|abend/.test(x[1])).map(x => [meter(p, GEO[x[0]]), x]).sort((a, b) => a[0] - b[0])[0][1]; return `<li><span><b>${A_("wcBei", esc(n[2]))}</b><small>${T("walk").replace("{}", Math.max(1, Math.round(m / 75)))}, ${m < 950 ? Math.round(m / 10) * 10 + " m" : num((m / 1000).toFixed(1)) + " km"}</small></span><a class="btn line" href="https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${p.join(",")}" target="_blank" rel="noopener">${A_("hin_")}</a></li>`; }).join("")}</ol></div>
    <p class="note">${A_("wcN", A.wc.length / 2, A.wasser.length / 2)}. ${A_("wcStand")}</p><h2 class="mt">${A_("tipps")}</h2>${tippBlock(WCTIPPS[city])}`;
  },
  frei() {
    const F = FREI[city], R = C().places.filter(p => has(p, "stufenlos") && !shut(p[0]) && !NOPHOTO.includes(p[0])).sort((a, b) => C().top.includes(b[0]) - C().top.includes(a[0]) || km("start", a[0]) - km("start", b[0]));
    return `<h2>${A_("frei")}</h2>${tippBlock(F.tipps)}${R.length ? `<h2 class="mt">${A_("roll")}</h2><p class="from">${A_("rollP")}</p>${nahKarten(R.slice(0, 8).map(p => p[0]).join(" "))}<p class="tact mt"><a class="btn line" href="${url("sehen", "stufenlos")}">${T("all").replace("{}", C().places.filter(p => has(p, "stufenlos")).length)}</a></p>` : ""}
    <h2 class="mt">${A_("flach")}</h2>${nahKarten(F.flach)}<h2 class="mt">${A_("steil")}</h2>${nahKarten(F.steil)}`;
  },
  geld() {
    const feld = (id, label, v, min, max, step = 1) => `<div class="field"><label for="k-${id}">${label}</label><div class="stufe"><button type="button" data-kst="${id}:${-step}" aria-label="${label} −">−</button><input id="k-${id}" type="number" inputmode="numeric" min="${min}" max="${max}" value="${v}"><button type="button" data-kst="${id}:${step}" aria-label="${label} +">+</button></div></div>`;
    return `<h2>${A_("geld")}</h2><p class="from">${A_("kP")}</p><div class="kbox"><div class="pbox">${feld("p", A_("kLeute"), kosten.p, 1, 12)}${feld("d", A_("kTage"), kosten.d, 1, 21)}${feld("z", A_("kZimmer"), kosten.z, 1, 8)}${feld("h", A_("kHotel"), kosten.h?.[city] ?? KOSTEN[city].hotel, 0, 2000, 10)}
    <div class="field wide"><span id="l-ks">${A_("kStil")}</span><div class="rnum" role="group" aria-labelledby="l-ks">${AT.stile.map((x, i) => `<button data-ks="${i}" aria-pressed="${i === kosten.s}">${t(x)}</button>`).join("")}</div></div></div><div id="ktab" aria-live="polite">${kostenTabelle()}</div></div>`;
  },
  pack() {
    return `<h2>${A_("pack")}</h2><p class="from">${A_("pP")}</p><div class="tact"><p class="stat" id="packn" role="status">${packStand()}</p><button class="btn line" id="packleer">${A_("pLeer")}</button></div><div class="packen">${packListe().map(([n, L]) => `<fieldset><legend>${t(n)}</legend>${L.map(([k, x]) => `<label><input type="checkbox" data-pack="${k}"${gepackt.includes(k) ? " checked" : ""}><span>${t(x)}</span></label>`).join("")}</fieldset>`).join("")}</div>`;
  },
  wort() {
    const n = city === "neapel", L = LANGS.indexOf(lang);
    return `<h2>${A_("wort")}</h2>${kannReden ? `<p class="from">${A_("sP")}</p>` : ""}<div class="saetze">${SAETZE.map(([g, X]) => `<section><h3>${t(g)}</h3>${X.map(([it, ca, es, de, en]) => { const sag = n ? it : es; return `<div class="satz"><p><b lang="${n ? "it" : "es"}">${sag}</b>${n ? "" : `<i lang="ca">${ca}</i>`}${!n && L === 2 ? "" : `<span>${[de, en, es][L]}</span>`}</p>${kannReden ? `<button data-sag="${esc(sag)}" aria-label="${A_("hoer")}: ${esc(sag)}">${svg(LAUT)}</button>` : ""}</div>`; }).join("")}</section>`).join("")}</div>`;
  }
};
PAGES.praktisch = arg => { const r = REITER.includes(arg) ? arg : "wc"; return `<section class="band">${head(A_("hPrak"), A_("pPrak"))}<nav class="chips reiter" aria-label="${A_("hPrak")}">${REITER.map(x => `<a href="${url("praktisch", x)}"${x === r ? ' aria-current="page"' : ""}>${A_(x)}</a>`).join("")}</nav>${PRAK[r]()}</section>`; };
AFTER.praktisch = arg => {
  document.querySelector(".reiter [aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
  if (!$("slot")) return;
  const s = wcStart(), N = wcNah(), A = ALLTAG_ORTE[city];
  Karte.show($("slot"), { city, points: [], home: true, live: true, alltag: { wc: paare(A.wc), wasser: paare(A.wasser) }, rahmen: [s, ...N.slice(0, 4).map(x => x[1])] });
};
const kostenSpeichern = () => { save("reise-kosten", JSON.stringify(kosten)); $("ktab").innerHTML = kostenTabelle(); };
function kostenSetzen(id, v) {
  const el = $("k-" + id), n = Math.min(+el.max, Math.max(+el.min, Math.round(v) || 0));
  if (id === "h") kosten.h = { ...kosten.h, [city]: n }; else kosten[id] = n;
  return n;
}
document.addEventListener("input", e => { const m = /^k-([pdzh])$/.exec(e.target.id); if (m && e.target.value !== "") { kostenSetzen(m[1], +e.target.value); kostenSpeichern(); } });
document.addEventListener("change", e => {
  const m = /^k-([pdzh])$/.exec(e.target.id), k = e.target.dataset?.pack;
  if (m) { e.target.value = kostenSetzen(m[1], +e.target.value); kostenSpeichern(); }
  if (k) { gepackt = e.target.checked ? [...new Set([...gepackt, k])] : gepackt.filter(x => x !== k); save("reise-packen", JSON.stringify(gepackt)); $("packn").textContent = packStand(); }
});
document.addEventListener("click", e => {
  const b = e.target.closest("button"), d = b?.dataset;
  if (!b) return;
  if (d.kst) { const [id, s] = d.kst.split(":"), el = $("k-" + id); el.value = kostenSetzen(id, +el.value + +s); kostenSpeichern(); }
  else if (d.ks) { kosten.s = +d.ks; for (const x of document.querySelectorAll("[data-ks]")) x.setAttribute("aria-pressed", x === b); kostenSpeichern(); }
  else if (d.sag) sagen(d.sag);
  else if (d.wregen) { plan.regen = [...new Set([...plan.regen, ...d.wregen.split(",").map(Number)])].sort(); planDay = +d.wregen.split(",")[0]; replan("pregen"); }
  else if (b.id === "packleer") { gepackt = []; save("reise-packen", "[]"); page(true); }
  else if (b.id === "wchier") { toast(T("locating")); locate().then(() => { if (route.page !== "praktisch") return; if (distance("start") > 40) return toast(T("farAway").replace("{}", t(C().name))); wcVonHier = true; page(true); }, () => toast(T("noPlace"))); }
});
